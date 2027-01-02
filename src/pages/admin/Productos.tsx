import { useState, type FormEvent } from 'react';
import { AlertTriangle, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useApi } from '../../hooks/useApi';
import { formatMoney } from '../../lib/format';
import { ErrorBox, Modal, Spinner } from '../../components/ui';
import { useToast } from '../../components/Toast';

type Producto = {
  id: number;
  nombre: string;
  descripcion: string | null;
  categoria: string;
  proveedor: string | null;
  stock: number;
  precio: number;
  imagen: string | null;
  activo: boolean;
};

const CATEGORIAS = ['Alimentos', 'Farmacia', 'Higiene', 'Juguetes', 'Accesorios'];
const EMPTY: Omit<Producto, 'id'> = { nombre: '', descripcion: '', categoria: 'Alimentos', proveedor: '', stock: 0, precio: 0, imagen: '', activo: true };

function ProductoForm({ producto, onDone }: { producto: Producto | null; onDone: () => void }) {
  const notify = useToast();
  const [form, setForm] = useState<Omit<Producto, 'id'>>(producto ?? EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api(producto ? `/admin/productos/${producto.id}` : '/admin/productos', { method: producto ? 'PATCH' : 'POST', body: form });
      notify(producto ? 'Producto actualizado.' : 'Producto creado.');
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="label" htmlFor="p-nombre">
          Nombre
        </label>
        <input id="p-nombre" className="input" required maxLength={80} value={form.nombre} onChange={(e) => set('nombre', e.target.value)} />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="p-desc">
          Descripción
        </label>
        <textarea id="p-desc" className="input" maxLength={300} value={form.descripcion ?? ''} onChange={(e) => set('descripcion', e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="p-cat">
          Categoría
        </label>
        <select id="p-cat" className="input" value={form.categoria} onChange={(e) => set('categoria', e.target.value)}>
          {[...new Set([...CATEGORIAS, form.categoria])].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="p-prov">
          Proveedor
        </label>
        <input id="p-prov" className="input" maxLength={60} value={form.proveedor ?? ''} onChange={(e) => set('proveedor', e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="p-precio">
          Precio (ARS)
        </label>
        <input id="p-precio" type="number" min={0} step="1" className="input" required value={form.precio} onChange={(e) => set('precio', Number(e.target.value))} />
      </div>
      <div>
        <label className="label" htmlFor="p-stock">
          Stock
        </label>
        <input id="p-stock" type="number" min={0} step="1" className="input" required value={form.stock} onChange={(e) => set('stock', Number(e.target.value))} />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="p-img">
          Imagen <span className="font-normal text-brand-800/50">(URL https o ruta como /img/prod-juguete.webp)</span>
        </label>
        <input id="p-img" className="input" maxLength={300} value={form.imagen ?? ''} onChange={(e) => set('imagen', e.target.value)} />
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold text-brand-900 sm:col-span-2">
        <input type="checkbox" className="size-4 accent-brand-500" checked={form.activo} onChange={(e) => set('activo', e.target.checked)} /> Visible en el pet shop
      </label>
      {error && <p className="text-sm font-semibold text-red-700 sm:col-span-2">{error}</p>}
      <div className="flex justify-end sm:col-span-2">
        <button className="btn-primary" disabled={busy}>
          {busy ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
    </form>
  );
}

export default function AdminProductos() {
  const { data, loading, error, reload } = useApi<Producto[]>('/admin/productos');
  const notify = useToast();
  const [editing, setEditing] = useState<Producto | 'new' | null>(null);
  const [borrando, setBorrando] = useState<Producto | null>(null);

  async function borrar() {
    if (!borrando) return;
    try {
      await api(`/admin/productos/${borrando.id}`, { method: 'DELETE' });
      notify('Producto eliminado.');
      reload();
    } catch (e) {
      notify((e as Error).message, 'error');
    } finally {
      setBorrando(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold text-brand-900">Productos</h1>
        <button className="btn-primary" onClick={() => setEditing('new')}>
          <Plus className="size-4" /> Nuevo producto
        </button>
      </div>
      {loading && <Spinner />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-brand-50 text-left text-xs font-extrabold tracking-wider text-brand-800/70 uppercase">
                <tr>
                  <th className="px-4 py-3">Producto</th>
                  <th className="px-4 py-3">Categoría</th>
                  <th className="px-4 py-3 text-right">Precio</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-100">
                {data.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.imagen && <img src={p.imagen} alt="" className="size-10 rounded-lg bg-brand-50 object-contain p-1" />}
                        <div>
                          <p className="font-bold text-brand-900">{p.nombre}</p>
                          {p.proveedor && <p className="text-xs text-brand-800/60">{p.proveedor}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{p.categoria}</td>
                    <td className="px-4 py-3 text-right font-bold">{formatMoney(p.precio)}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`inline-flex items-center gap-1 font-bold ${p.stock <= 5 ? 'text-amber-700' : 'text-brand-900'}`}>
                        {p.stock <= 5 && <AlertTriangle className="size-3.5" />} {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${p.activo ? 'bg-sage-100 text-sage-700' : 'bg-neutral-100 text-neutral-500'}`}>{p.activo ? 'Visible' : 'Oculto'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button className="rounded-full p-2 text-brand-700 hover:bg-brand-100" onClick={() => setEditing(p)} aria-label={`Editar ${p.nombre}`}>
                          <Pencil className="size-4" />
                        </button>
                        <button className="rounded-full p-2 text-red-600 hover:bg-red-50" onClick={() => setBorrando(p)} aria-label={`Eliminar ${p.nombre}`}>
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Modal open={editing !== null} title={editing === 'new' ? 'Nuevo producto' : 'Editar producto'} onClose={() => setEditing(null)}>
        <ProductoForm
          key={editing === 'new' ? 'new' : editing?.id}
          producto={editing && editing !== 'new' ? editing : null}
          onDone={() => {
            setEditing(null);
            reload();
          }}
        />
      </Modal>
      <Modal open={Boolean(borrando)} title="¿Eliminar producto?" onClose={() => setBorrando(null)}>
        <p className="text-brand-800/80">Se borra {borrando?.nombre} del catálogo. Si solo querés esconderlo, editalo y desmarcá “Visible”.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn-ghost" onClick={() => setBorrando(null)}>
            Volver
          </button>
          <button className="btn-danger" onClick={borrar}>
            Eliminar
          </button>
        </div>
      </Modal>
    </div>
  );
}

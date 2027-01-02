import { useState } from 'react';
import { api } from '../../lib/api';
import { useApi } from '../../hooks/useApi';
import { ErrorBox, Spinner } from '../../components/ui';
import { useToast } from '../../components/Toast';

type Servicio = { id: number; slug: string; nombre: string; descripcion: string; duracion_min: number; precio: number; activo: boolean };

function Fila({ s, onSaved }: { s: Servicio; onSaved: () => void }) {
  const notify = useToast();
  const [form, setForm] = useState(s);
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(s);
  async function save() {
    setBusy(true);
    try {
      await api(`/admin/servicios/${s.id}`, { method: 'PATCH', body: form });
      notify(`Guardamos ${s.nombre}.`);
      onSaved();
    } catch (e) {
      notify((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-sans text-lg font-extrabold text-brand-900">{s.nombre}</h2>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" className="size-4 accent-brand-500" checked={form.activo} onChange={(e) => setForm({ ...form, activo: e.target.checked })} />
          Se puede reservar
        </label>
      </div>
      <textarea className="input mt-3" maxLength={300} value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} aria-label={`Descripción de ${s.nombre}`} />
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="label">Duración (min)</span>
          <input type="number" min={15} max={240} step={15} className="input w-32" value={form.duracion_min} onChange={(e) => setForm({ ...form, duracion_min: Number(e.target.value) })} />
        </label>
        <label className="text-sm">
          <span className="label">Precio desde (ARS)</span>
          <input type="number" min={0} className="input w-40" value={form.precio} onChange={(e) => setForm({ ...form, precio: Number(e.target.value) })} />
        </label>
        <button className="btn-primary ml-auto" disabled={!dirty || busy} onClick={save}>
          {busy ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
    </div>
  );
}

export default function AdminServicios() {
  const { data, loading, error, reload } = useApi<Servicio[]>('/admin/servicios');
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold text-brand-900">Servicios</h1>
        <p className="text-sm text-brand-800/70">Lo que cambies acá se ve en el sitio y en la reserva de turnos.</p>
      </div>
      {loading && <Spinner />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      <div className="grid gap-4 xl:grid-cols-2">{data?.map((s) => <Fila key={`${s.id}-${s.precio}-${s.duracion_min}-${s.activo}-${s.descripcion}`} s={s} onSaved={reload} />)}</div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Search } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import type { Producto } from '../lib/api';
import { formatMoney } from '../lib/format';
import { EmptyState, ErrorBox, SectionTitle, Spinner } from '../components/ui';

export default function Tienda() {
  const { data, error, loading, reload } = useApi<Producto[]>('/productos');
  const [categoria, setCategoria] = useState('Todas');
  const [q, setQ] = useState('');

  const categorias = useMemo(() => ['Todas', ...new Set((data ?? []).map((p) => p.categoria))], [data]);
  const filtrados = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (data ?? []).filter(
      (p) =>
        (categoria === 'Todas' || p.categoria === categoria) &&
        (!term || `${p.nombre} ${p.descripcion ?? ''}`.toLowerCase().includes(term)),
    );
  }, [data, categoria, q]);

  return (
    <div className="container-page pt-12">
      <SectionTitle eyebrow="Pet shop" title="Productos en el local">
        Alimentos, farmacia, juguetes y accesorios. Consultanos por stock y retiralo en la veterinaria.
      </SectionTitle>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Categorías">
          {categorias.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={categoria === c}
              onClick={() => setCategoria(c)}
              className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
                categoria === c ? 'bg-brand-500 text-white' : 'border border-brand-200 bg-white text-brand-800 hover:bg-brand-100'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="relative sm:w-72">
          <span className="sr-only">Buscar productos</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-brand-400" />
          <input className="input pl-9" placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>

      {loading && <Spinner />}
      {error && (
        <div className="mt-6">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      )}
      {data && filtrados.length === 0 && (
        <div className="mt-8">
          <EmptyState title="No encontramos productos">Probá con otra búsqueda o categoría.</EmptyState>
        </div>
      )}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {filtrados.map((p) => (
          <article key={p.id} className="card flex flex-col p-5">
            <div className="grid aspect-square place-items-center rounded-2xl bg-brand-50">
              {p.imagen && <img src={p.imagen} alt="" className="size-2/3 object-contain" loading="lazy" />}
            </div>
            <p className="mt-4 text-xs font-extrabold tracking-wider text-brand-500 uppercase">{p.categoria}</p>
            <h3 className="mt-1 font-sans font-extrabold text-brand-900">{p.nombre}</h3>
            {p.descripcion && <p className="mt-1 line-clamp-2 text-sm text-brand-800/70">{p.descripcion}</p>}
            <div className="mt-auto flex items-center justify-between pt-4">
              <span className="font-display text-xl font-semibold text-brand-800">{formatMoney(p.precio)}</span>
              {p.disponible ? (
                <span className="badge bg-sage-100 text-sage-700">En stock</span>
              ) : (
                <span className="badge bg-neutral-100 text-neutral-500">Sin stock</span>
              )}
            </div>
            <Link to={`/contacto?asunto=${encodeURIComponent(`Consulta por ${p.nombre}`)}`} className="btn-secondary mt-4">
              <MessageCircle className="size-4" /> Consultar
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}

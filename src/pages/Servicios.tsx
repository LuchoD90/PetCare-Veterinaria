import { Link } from 'react-router-dom';
import { CalendarCheck, Clock } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import type { Servicio } from '../lib/api';
import { formatMoney } from '../lib/format';
import { ErrorBox, SectionTitle, ServiceIcon, Spinner } from '../components/ui';

const EXTRAS = [
  { img: '/img/prod-medicina.webp', title: 'Medicinas', text: 'Medicamentos y productos para el cuidado integral de tu mascota.' },
  { img: '/img/prod-juguete.webp', title: 'Juguetes', text: 'Huesos, sonajeros, pelotas y más para jugar todo el día.' },
  { img: '/img/prod-accesorio.webp', title: 'Accesorios', text: 'Camas, cuchas, rascadores, collares y mucho más.' },
];

export default function Servicios() {
  const { data, error, loading, reload } = useApi<Servicio[]>('/servicios');
  return (
    <div className="container-page pt-12">
      <SectionTitle eyebrow="Servicios" title="Todo para el bienestar de tu mascota">
        Atención clínica, estética y diagnóstico con turnos online. Los precios son de referencia y pueden variar según el caso.
      </SectionTitle>

      {loading && <Spinner />}
      {error && (
        <div className="mt-8">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      )}

      <div className="mt-10 space-y-6">
        {data?.map((s, i) => (
          <article key={s.id} className={`card grid overflow-hidden md:grid-cols-5 ${i % 2 ? 'md:[&>div:first-child]:order-2' : ''}`}>
            <div className="md:col-span-2">
              {s.imagen && <img src={s.imagen} alt="" loading="lazy" className="h-56 w-full object-cover md:h-full" />}
            </div>
            <div className="flex flex-col p-6 sm:p-8 md:col-span-3">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-brand-100 text-brand-600">
                  <ServiceIcon name={s.icono} />
                </span>
                <h2 className="text-2xl font-semibold text-brand-900">{s.nombre}</h2>
              </div>
              <p className="mt-4 text-brand-800/80">{s.descripcion}</p>
              {s.detalle && <p className="mt-2 text-sm text-brand-800/65">{s.detalle}</p>}
              <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
                {s.reservable && (
                  <span className="badge bg-brand-100 text-brand-700">
                    <Clock className="size-3.5" /> {s.duracion_min} min
                  </span>
                )}
                <span className="badge bg-sage-100 text-sage-700">{s.precio > 0 ? `Desde ${formatMoney(s.precio)}` : 'Consultá en el local'}</span>
              </div>
              <div className="mt-auto pt-6">
                {s.reservable ? (
                  <Link to={`/reservar?servicio=${s.slug}`} className="btn-primary">
                    <CalendarCheck className="size-4" /> Reservar turno
                  </Link>
                ) : (
                  <Link to="/tienda" className="btn-secondary">
                    Ver productos
                  </Link>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      <section className="mt-20">
        <SectionTitle eyebrow="En el local" title="Además encontrás…" />
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {EXTRAS.map((e) => (
            <Link to="/tienda" key={e.title} className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <img src={e.img} alt="" className="size-16 rounded-2xl bg-brand-50 object-contain p-2" loading="lazy" />
              <div>
                <h3 className="font-sans font-extrabold text-brand-900">{e.title}</h3>
                <p className="text-sm text-brand-800/70">{e.text}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

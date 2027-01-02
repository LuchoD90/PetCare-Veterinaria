import { Link } from 'react-router-dom';
import { AlertTriangle, CalendarCheck, CalendarClock, Mail, PawPrint, Users, Wallet } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import type { Turno } from '../../lib/api';
import { capitalize, ESTADO_CLASS, ESTADO_LABEL, formatDate, formatMoney, formatShortDate } from '../../lib/format';
import { ErrorBox, Spinner } from '../../components/ui';
import { DaysChart, Donut, HBars } from './Charts';

type Resumen = {
  hoy: string;
  kpis: {
    turnos_hoy: number;
    turnos_semana: number;
    por_confirmar: number;
    clientes: number;
    mascotas: number;
    mensajes_nuevos: number;
    stock_bajo: number;
    facturado_mes: number;
  };
  porDia: { fecha: string; turnos: number; cancelados: number }[];
  porServicio: { nombre: string; turnos: number }[];
  porEspecie: { especie: string; cantidad: number }[];
  proximos: Turno[];
};

function Kpi({ icon: Icon, label, value, hint, to, tone = 'brand' }: { icon: typeof Users; label: string; value: string | number; hint?: string; to?: string; tone?: 'brand' | 'alert' }) {
  const body = (
    <div className={`card h-full p-5 transition ${to ? 'hover:-translate-y-0.5 hover:shadow-md' : ''}`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-brand-800/70">{label}</p>
        <span className={`grid size-9 place-items-center rounded-xl ${tone === 'alert' ? 'bg-amber-100 text-amber-700' : 'bg-brand-100 text-brand-600'}`}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-semibold text-brand-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-brand-800/60">{hint}</p>}
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

export default function AdminResumen() {
  const { data, loading, error, reload } = useApi<Resumen>('/admin/resumen');
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorBox message={error ?? 'Sin datos'} onRetry={reload} />;
  const k = data.kpis;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-brand-900">Resumen</h1>
        <p className="text-sm text-brand-800/70">{capitalize(formatDate(data.hoy))}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={CalendarCheck} label="Turnos hoy" value={k.turnos_hoy} hint={`${k.turnos_semana} en los próximos 7 días`} to="/admin/turnos" />
        <Kpi icon={CalendarClock} label="Por confirmar" value={k.por_confirmar} hint="Turnos programados sin confirmar" to="/admin/turnos?estado=programado" tone={k.por_confirmar ? 'alert' : 'brand'} />
        <Kpi icon={Users} label="Clientes" value={k.clientes} hint={`${k.mascotas} mascotas registradas`} to="/admin/usuarios" />
        <Kpi icon={Wallet} label="Facturado del mes" value={formatMoney(k.facturado_mes)} hint="Turnos completados, a precio de lista" />
      </div>

      {(k.mensajes_nuevos > 0 || k.stock_bajo > 0) && (
        <div className="flex flex-wrap gap-3">
          {k.mensajes_nuevos > 0 && (
            <Link to="/admin/mensajes" className="badge bg-brand-500 px-3 py-1.5 text-white">
              <Mail className="size-3.5" /> {k.mensajes_nuevos} {k.mensajes_nuevos === 1 ? 'mensaje nuevo' : 'mensajes nuevos'}
            </Link>
          )}
          {k.stock_bajo > 0 && (
            <Link to="/admin/productos" className="badge bg-amber-100 px-3 py-1.5 text-amber-800">
              <AlertTriangle className="size-3.5" /> {k.stock_bajo} {k.stock_bajo === 1 ? 'producto' : 'productos'} con stock bajo
            </Link>
          )}
        </div>
      )}

      <div className="card p-5 sm:p-6">
        <h2 className="font-sans text-base font-extrabold text-brand-900">Turnos por día</h2>
        <p className="mb-3 text-xs text-brand-800/60">Dos semanas atrás y dos adelante</p>
        <DaysChart data={data.porDia} today={data.hoy} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5 sm:p-6">
          <h2 className="mb-4 font-sans text-base font-extrabold text-brand-900">Servicios más pedidos (30 días)</h2>
          <HBars data={data.porServicio.map((s) => ({ label: s.nombre, value: s.turnos }))} />
        </div>
        <div className="card p-5 sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 font-sans text-base font-extrabold text-brand-900">
            <PawPrint className="size-4 text-brand-500" /> Pacientes por especie
          </h2>
          <Donut data={data.porEspecie.map((e) => ({ label: e.especie, value: e.cantidad }))} />
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-sans text-base font-extrabold text-brand-900">Próximos turnos</h2>
          <Link to="/admin/turnos" className="text-sm font-bold text-brand-600 hover:underline">
            Ver todos
          </Link>
        </div>
        {data.proximos.length === 0 ? (
          <p className="text-sm text-brand-800/60">No hay turnos agendados.</p>
        ) : (
          <ul className="divide-y divide-brand-100">
            {data.proximos.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                <span className="w-28 font-bold text-brand-900">
                  {capitalize(formatShortDate(t.fecha))} {t.hora}
                </span>
                <span className="flex-1">
                  <b>{t.servicio}</b> · {t.mascota} ({t.especie}) · <span className="text-brand-800/70">{t.cliente}</span>
                </span>
                <span className={`badge ${ESTADO_CLASS[t.estado]}`}>{ESTADO_LABEL[t.estado]}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

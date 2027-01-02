import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, CheckCheck, Mail, Phone, X } from 'lucide-react';
import { api, type Turno } from '../../lib/api';
import { useApi } from '../../hooks/useApi';
import { capitalize, ESTADO_CLASS, ESTADO_LABEL, formatShortDate } from '../../lib/format';
import { addDays, ESTADOS_TURNO, nowInBuenosAires } from '../../../shared/schedule';
import { EmptyState, ErrorBox, Spinner } from '../../components/ui';
import { useToast } from '../../components/Toast';

const RANGOS = [
  { id: 'proximos', label: 'Próximos' },
  { id: 'hoy', label: 'Hoy' },
  { id: 'semana', label: '7 días' },
  { id: 'pasados', label: 'Pasados' },
  { id: 'todos', label: 'Todos' },
];

export default function AdminTurnos() {
  const [params, setParams] = useSearchParams();
  const notify = useToast();
  const rango = params.get('rango') ?? 'proximos';
  const estado = params.get('estado') ?? '';
  const [q, setQ] = useState('');
  const hoy = nowInBuenosAires().date;

  const query = useMemo(() => {
    const p = new URLSearchParams();
    if (rango === 'proximos') p.set('desde', hoy);
    if (rango === 'hoy') {
      p.set('desde', hoy);
      p.set('hasta', hoy);
    }
    if (rango === 'semana') {
      p.set('desde', hoy);
      p.set('hasta', addDays(hoy, 6));
    }
    if (rango === 'pasados') p.set('hasta', addDays(hoy, -1));
    if (estado) p.set('estado', estado);
    return `/admin/turnos?${p}`;
  }, [rango, estado, hoy]);

  const { data, loading, error, reload, setData } = useApi<Turno[]>(query);
  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = rango === 'pasados' ? [...(data ?? [])].reverse() : data ?? [];
    return term ? list.filter((t) => `${t.cliente} ${t.mascota} ${t.servicio} ${t.email}`.toLowerCase().includes(term)) : list;
  }, [data, q, rango]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  async function cambiar(t: Turno, nuevo: Turno['estado']) {
    try {
      await api(`/admin/turnos/${t.id}`, { method: 'PATCH', body: { estado: nuevo } });
      setData((list) => list?.map((x) => (x.id === t.id ? { ...x, estado: nuevo } : x)));
      notify(`Turno de ${t.mascota}: ${ESTADO_LABEL[nuevo].toLowerCase()}.`);
    } catch (e) {
      notify((e as Error).message, 'error');
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-semibold text-brand-900">Turnos</h1>
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-2">
          {RANGOS.map((r) => (
            <button
              key={r.id}
              onClick={() => setParam('rango', r.id === 'proximos' ? '' : r.id)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-bold ${rango === r.id ? 'bg-brand-500 text-white' : 'border border-brand-200 bg-white text-brand-800 hover:bg-brand-100'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <select className="input w-40" value={estado} onChange={(e) => setParam('estado', e.target.value)} aria-label="Filtrar por estado">
            <option value="">Todos los estados</option>
            {ESTADOS_TURNO.map((s) => (
              <option key={s} value={s}>
                {ESTADO_LABEL[s]}
              </option>
            ))}
          </select>
          <input className="input w-48" placeholder="Buscar cliente o mascota" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {loading && <Spinner />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && rows.length === 0 && <EmptyState title="No hay turnos con estos filtros" />}

      {rows.length > 0 && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-brand-50 text-left text-xs font-extrabold tracking-wider text-brand-800/70 uppercase">
                <tr>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Servicio</th>
                  <th className="px-4 py-3">Mascota</th>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-100">
                {rows.map((t) => (
                  <tr key={t.id} className={`align-top ${t.fecha === hoy ? 'bg-brand-50/60' : ''}`}>
                    <td className="px-4 py-3 font-bold whitespace-nowrap text-brand-900">
                      {capitalize(formatShortDate(t.fecha))}
                      <span className="block font-normal text-brand-800/70">{t.hora}</span>
                    </td>
                    <td className="px-4 py-3">
                      {t.servicio}
                      {t.notas && <span className="block max-w-56 text-xs text-brand-800/60">“{t.notas}”</span>}
                    </td>
                    <td className="px-4 py-3">
                      {t.mascota}
                      <span className="block text-xs text-brand-800/60">{t.especie}</span>
                    </td>
                    <td className="px-4 py-3">
                      {t.cliente}
                      <span className="flex gap-2 text-xs text-brand-800/60">
                        <a href={`mailto:${t.email}`} className="inline-flex items-center gap-1 hover:text-brand-600" title={t.email}>
                          <Mail className="size-3" /> email
                        </a>
                        {t.phone && (
                          <a href={`tel:${t.phone}`} className="inline-flex items-center gap-1 hover:text-brand-600">
                            <Phone className="size-3" /> {t.phone}
                          </a>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${ESTADO_CLASS[t.estado]}`}>{ESTADO_LABEL[t.estado]}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        {t.estado === 'programado' && (
                          <button className="btn-secondary px-2.5 py-1 text-xs" onClick={() => cambiar(t, 'confirmado')} title="Confirmar">
                            <Check className="size-3.5" /> Confirmar
                          </button>
                        )}
                        {(t.estado === 'programado' || t.estado === 'confirmado') && (
                          <>
                            <button className="btn-secondary px-2.5 py-1 text-xs" onClick={() => cambiar(t, 'completado')} title="Marcar atendido">
                              <CheckCheck className="size-3.5" /> Atendido
                            </button>
                            <button className="btn-danger px-2.5 py-1 text-xs" onClick={() => cambiar(t, 'cancelado')} title="Cancelar">
                              <X className="size-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

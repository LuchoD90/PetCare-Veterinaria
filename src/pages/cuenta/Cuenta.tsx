import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarCheck, CalendarX2, LogOut, PawPrint, Pencil, Plus, Trash2, UserRound } from 'lucide-react';
import { api, type Mascota, type Turno } from '../../lib/api';
import { useApi } from '../../hooks/useApi';
import { signOut, useSession } from '../../lib/auth';
import { capitalize, edad, ESTADO_CLASS, ESTADO_LABEL, formatDate } from '../../lib/format';
import { nowInBuenosAires } from '../../../shared/schedule';
import { EmptyState, ErrorBox, Modal, Spinner } from '../../components/ui';
import MascotaForm from '../../components/MascotaForm';
import { useToast } from '../../components/Toast';

const TABS = [
  { id: 'turnos', label: 'Mis turnos', icon: CalendarCheck },
  { id: 'mascotas', label: 'Mis mascotas', icon: PawPrint },
  { id: 'perfil', label: 'Mis datos', icon: UserRound },
] as const;

function Turnos() {
  const { data, loading, error, reload } = useApi<Turno[]>('/turnos');
  const notify = useToast();
  const [cancelando, setCancelando] = useState<Turno | null>(null);
  const hoy = nowInBuenosAires().date;
  if (loading) return <Spinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  const proximos = (data ?? []).filter((t) => t.fecha >= hoy && (t.estado === 'programado' || t.estado === 'confirmado')).reverse();
  const historial = (data ?? []).filter((t) => !proximos.includes(t));

  async function cancelar() {
    if (!cancelando) return;
    try {
      await api(`/turnos/${cancelando.id}/cancelar`, { method: 'POST' });
      notify('Cancelamos el turno.');
      reload();
    } catch (e) {
      notify((e as Error).message, 'error');
    } finally {
      setCancelando(null);
    }
  }

  const Row = ({ t, canCancel }: { t: Turno; canCancel?: boolean }) => (
    <li className="flex flex-col gap-3 rounded-2xl border border-brand-100 bg-white p-4 sm:flex-row sm:items-center">
      <div className="flex w-20 shrink-0 flex-col items-center rounded-xl bg-brand-50 py-2 text-brand-800">
        <span className="text-[11px] font-bold uppercase">{formatDate(t.fecha, { weekday: 'short' }).replace('.', '')}</span>
        <span className="font-display text-2xl leading-none font-semibold">{Number(t.fecha.slice(8))}</span>
        <span className="text-[11px]">{formatDate(t.fecha, { month: 'short' }).replace('.', '')}</span>
      </div>
      <div className="flex-1">
        <p className="font-extrabold text-brand-900">
          {t.servicio} · {t.hora}
        </p>
        <p className="text-sm text-brand-800/70">
          {t.mascota} ({t.especie}) · {t.duracion_min} min
        </p>
        {t.notas && <p className="mt-1 text-xs text-brand-800/60">“{t.notas}”</p>}
      </div>
      <div className="flex items-center gap-2">
        <span className={`badge ${ESTADO_CLASS[t.estado]}`}>{ESTADO_LABEL[t.estado]}</span>
        {canCancel && (
          <button className="btn-danger px-3 py-1.5 text-xs" onClick={() => setCancelando(t)}>
            <CalendarX2 className="size-3.5" /> Cancelar
          </button>
        )}
      </div>
    </li>
  );

  return (
    <div className="space-y-8">
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-brand-900">Próximos turnos</h2>
          <Link to="/reservar" className="btn-primary px-4 py-2">
            <Plus className="size-4" /> Nuevo turno
          </Link>
        </div>
        {proximos.length === 0 ? (
          <EmptyState icon={<CalendarCheck className="size-6" />} title="No tenés turnos pendientes">
            <Link to="/reservar" className="font-bold text-brand-600 underline">
              Reservá uno
            </Link>{' '}
            en menos de un minuto.
          </EmptyState>
        ) : (
          <ul className="space-y-3">
            {proximos.map((t) => (
              <Row key={t.id} t={t} canCancel />
            ))}
          </ul>
        )}
      </section>
      {historial.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-semibold text-brand-900">Historial</h2>
          <ul className="space-y-3 opacity-90">
            {historial.map((t) => (
              <Row key={t.id} t={t} />
            ))}
          </ul>
        </section>
      )}
      <Modal open={Boolean(cancelando)} title="¿Cancelar el turno?" onClose={() => setCancelando(null)}>
        {cancelando && (
          <p className="text-brand-800/80">
            {cancelando.servicio} para {cancelando.mascota}, el {formatDate(cancelando.fecha)} a las {cancelando.hora}. El horario queda libre para otra persona.
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn-ghost" onClick={() => setCancelando(null)}>
            Volver
          </button>
          <button className="btn-danger" onClick={cancelar}>
            Sí, cancelar
          </button>
        </div>
      </Modal>
    </div>
  );
}

function Mascotas() {
  const { data, loading, error, reload } = useApi<Mascota[]>('/mascotas');
  const notify = useToast();
  const [editing, setEditing] = useState<Mascota | 'new' | null>(null);
  if (loading) return <Spinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  async function borrar(m: Mascota) {
    if (!window.confirm(`¿Borrar a ${m.nombre}? Se borra también su historial de turnos.`)) return;
    try {
      await api(`/mascotas/${m.id}`, { method: 'DELETE' });
      notify(`Borramos a ${m.nombre}.`);
      reload();
    } catch (e) {
      notify((e as Error).message, 'error');
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-brand-900">Mis mascotas</h2>
        <button className="btn-primary px-4 py-2" onClick={() => setEditing('new')}>
          <Plus className="size-4" /> Agregar
        </button>
      </div>
      {data?.length === 0 ? (
        <EmptyState title="Todavía no cargaste mascotas">Agregá a tu compañero para poder reservarle turnos.</EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data?.map((m) => (
            <article key={m.id} className="rounded-2xl border border-brand-100 bg-white p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-12 place-items-center rounded-full bg-brand-100 text-brand-600">
                  <PawPrint className="size-6" />
                </span>
                <div className="flex-1">
                  <h3 className="font-sans text-lg font-extrabold text-brand-900">{m.nombre}</h3>
                  <p className="text-sm text-brand-800/70">
                    {m.especie}
                    {m.raza ? ` · ${m.raza}` : ''}
                    {edad(m.nacimiento) ? ` · ${edad(m.nacimiento)}` : ''}
                  </p>
                </div>
                <button className="rounded-full p-2 text-brand-700 hover:bg-brand-100" onClick={() => setEditing(m)} aria-label={`Editar a ${m.nombre}`}>
                  <Pencil className="size-4" />
                </button>
                <button className="rounded-full p-2 text-red-600 hover:bg-red-50" onClick={() => borrar(m)} aria-label={`Borrar a ${m.nombre}`}>
                  <Trash2 className="size-4" />
                </button>
              </div>
              {m.notas && <p className="mt-3 rounded-xl bg-brand-50 p-3 text-sm text-brand-800/80">{m.notas}</p>}
            </article>
          ))}
        </div>
      )}
      <Modal open={editing !== null} title={editing === 'new' ? 'Nueva mascota' : 'Editar mascota'} onClose={() => setEditing(null)}>
        <MascotaForm
          key={editing === 'new' ? 'new' : editing?.id}
          mascota={editing && editing !== 'new' ? editing : undefined}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            notify('Guardamos los datos de tu mascota.');
            reload();
          }}
        />
      </Modal>
    </div>
  );
}

function Perfil() {
  const { data: session, refetch } = useSession();
  const notify = useToast();
  const [name, setName] = useState(session?.user.name ?? '');
  const [phone, setPhone] = useState(session?.user.phone ?? '');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/perfil', { method: 'PATCH', body: { name, phone } });
      await refetch();
      notify('Actualizamos tus datos.');
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="max-w-md space-y-4">
      <h2 className="text-xl font-semibold text-brand-900">Mis datos</h2>
      <div>
        <label className="label" htmlFor="p-name">
          Nombre y apellido
        </label>
        <input id="p-name" className="input" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="p-email">
          Email
        </label>
        <input id="p-email" className="input bg-brand-50" value={session?.user.email ?? ''} disabled />
      </div>
      <div>
        <label className="label" htmlFor="p-phone">
          Teléfono
        </label>
        <input id="p-phone" type="tel" className="input" maxLength={30} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Para avisarte si hay cambios" />
      </div>
      <button className="btn-primary" disabled={busy}>
        {busy ? 'Guardando…' : 'Guardar'}
      </button>
    </form>
  );
}

export default function Cuenta() {
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'turnos') as (typeof TABS)[number]['id'];
  const { data: session } = useSession();
  const user = session?.user;
  return (
    <div className="container-page pt-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          {user?.image ? (
            <img src={user.image} alt="" className="size-14 rounded-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <span className="grid size-14 place-items-center rounded-full bg-brand-500 font-display text-2xl font-semibold text-white">
              {user?.name.charAt(0).toUpperCase()}
            </span>
          )}
          <div>
            <p className="eyebrow">Mi cuenta</p>
            <h1 className="text-2xl font-semibold text-brand-900 sm:text-3xl">Hola, {capitalize(user?.name.split(' ')[0] ?? '')}</h1>
          </div>
        </div>
        <button className="btn-ghost self-start sm:self-auto" onClick={() => signOut()}>
          <LogOut className="size-4" /> Cerrar sesión
        </button>
      </div>

      <div className="mt-8 flex gap-2 overflow-x-auto border-b border-brand-100" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setParams(t.id === 'turnos' ? {} : { tab: t.id })}
            className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition ${
              tab === t.id ? 'border-brand-500 text-brand-800' : 'border-transparent text-brand-800/60 hover:text-brand-800'
            }`}
          >
            <t.icon className="size-4" /> {t.label}
          </button>
        ))}
      </div>
      <div className="mt-8">
        {tab === 'turnos' && <Turnos />}
        {tab === 'mascotas' && <Mascotas />}
        {tab === 'perfil' && <Perfil />}
      </div>
    </div>
  );
}

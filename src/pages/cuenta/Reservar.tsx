import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Check, Clock, PawPrint, Plus } from 'lucide-react';
import { api, type Mascota, type Servicio } from '../../lib/api';
import { useApi } from '../../hooks/useApi';
import { capitalize, formatDate, formatMoney } from '../../lib/format';
import { addDays, DAY_NAMES, MAX_DAYS_AHEAD, nowInBuenosAires, slotsForDate, weekday, type SlotStatus } from '../../../shared/schedule';
import { ErrorBox, Modal, ServiceIcon, Spinner } from '../../components/ui';
import MascotaForm from '../../components/MascotaForm';
import { useToast } from '../../components/Toast';

const STEPS = ['Servicio', 'Mascota', 'Día y hora', 'Confirmar'];

function Stepper({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-2 text-xs font-bold sm:text-sm">
      {STEPS.map((label, i) => (
        <li key={label} className="flex flex-1 items-center gap-2">
          <span
            className={`grid size-7 shrink-0 place-items-center rounded-full ${
              i < step ? 'bg-sage-500 text-white' : i === step ? 'bg-brand-500 text-white' : 'bg-brand-100 text-brand-700'
            }`}
          >
            {i < step ? <Check className="size-4" /> : i + 1}
          </span>
          <span className={`hidden sm:inline ${i === step ? 'text-brand-900' : 'text-brand-800/60'}`}>{label}</span>
          {i < STEPS.length - 1 && <span className="h-px flex-1 bg-brand-200" />}
        </li>
      ))}
    </ol>
  );
}

export default function Reservar() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const notify = useToast();
  const servicios = useApi<Servicio[]>('/servicios');
  const mascotas = useApi<Mascota[]>('/mascotas');
  const [step, setStep] = useState(0);
  const [servicioId, setServicioId] = useState<number | null>(null);
  const [mascotaId, setMascotaId] = useState<number | null>(null);
  const [fecha, setFecha] = useState<string | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  const [notas, setNotas] = useState('');
  const [horarios, setHorarios] = useState<SlotStatus[] | null>(null);
  const [addPet, setAddPet] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const slug = params.get('servicio');
    if (slug && servicios.data && servicioId === null) {
      const found = servicios.data.find((s) => s.slug === slug && s.reservable);
      if (found) {
        setServicioId(found.id);
        setStep(1);
      }
    }
  }, [params, servicios.data, servicioId]);

  useEffect(() => {
    if (mascotas.data?.length === 1 && mascotaId === null) setMascotaId(mascotas.data[0].id);
  }, [mascotas.data, mascotaId]);

  const dias = useMemo(() => {
    const today = nowInBuenosAires().date;
    return Array.from({ length: MAX_DAYS_AHEAD + 1 }, (_, i) => addDays(today, i)).filter((d) => slotsForDate(d).length > 0);
  }, []);

  useEffect(() => {
    if (!fecha) return;
    setHorarios(null);
    setHora(null);
    api<{ horarios: SlotStatus[] }>(`/disponibilidad?fecha=${fecha}`)
      .then((r) => setHorarios(r.horarios))
      .catch((e: Error) => setError(e.message));
  }, [fecha]);

  const servicio = servicios.data?.find((s) => s.id === servicioId);
  const mascota = mascotas.data?.find((m) => m.id === mascotaId);

  async function confirmar() {
    if (!servicio || !mascota || !fecha || !hora) return;
    setBusy(true);
    setError(null);
    try {
      await api('/turnos', { body: { servicioId: servicio.id, mascotaId: mascota.id, fecha, hora, notas } });
      notify('¡Turno reservado! Te esperamos.');
      navigate('/mi-cuenta?reservado=1');
    } catch (e) {
      setError((e as Error).message);
      if ((e as { status?: number }).status === 409) {
        setStep(2);
        setFecha((f) => (f ? `${f}` : f));
        api<{ horarios: SlotStatus[] }>(`/disponibilidad?fecha=${fecha}`).then((r) => setHorarios(r.horarios));
      }
    } finally {
      setBusy(false);
    }
  }

  if (servicios.loading || mascotas.loading) return <Spinner />;

  return (
    <div className="container-page max-w-4xl pt-10">
      <Link to="/mi-cuenta" className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-500">
        <ArrowLeft className="size-4" /> Mi cuenta
      </Link>
      <h1 className="mt-3 text-3xl font-semibold text-brand-900 sm:text-4xl">Reservar un turno</h1>
      <div className="mt-6">
        <Stepper step={step} />
      </div>

      {(servicios.error || mascotas.error) && (
        <div className="mt-6">
          <ErrorBox message={servicios.error ?? mascotas.error ?? ''} />
        </div>
      )}

      <div className="card mt-6 p-5 sm:p-8">
        {step === 0 && (
          <div>
            <h2 className="text-xl font-semibold text-brand-900">¿Qué necesitás?</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {servicios.data?.filter((s) => s.reservable).map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setServicioId(s.id);
                    setStep(1);
                  }}
                  className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition hover:border-brand-400 hover:bg-brand-50 ${
                    servicioId === s.id ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-200' : 'border-brand-100'
                  }`}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-600">
                    <ServiceIcon name={s.icono} />
                  </span>
                  <span>
                    <span className="block font-extrabold text-brand-900">{s.nombre}</span>
                    <span className="block text-xs text-brand-800/70">
                      {s.duracion_min} min · {s.precio > 0 ? `desde ${formatMoney(s.precio)}` : 'precio en el local'}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 className="text-xl font-semibold text-brand-900">¿Para quién es el turno?</h2>
            {mascotas.data?.length === 0 && <p className="mt-2 text-sm text-brand-800/70">Todavía no cargaste mascotas. Agregá la primera para seguir.</p>}
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {mascotas.data?.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMascotaId(m.id)}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition hover:border-brand-400 ${
                    mascotaId === m.id ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-200' : 'border-brand-100'
                  }`}
                >
                  <span className="grid size-10 place-items-center rounded-full bg-brand-100 text-brand-600">
                    <PawPrint className="size-5" />
                  </span>
                  <span>
                    <span className="block font-extrabold text-brand-900">{m.nombre}</span>
                    <span className="block text-xs text-brand-800/70">
                      {m.especie}
                      {m.raza ? ` · ${m.raza}` : ''}
                    </span>
                  </span>
                </button>
              ))}
              <button
                onClick={() => setAddPet(true)}
                className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-brand-300 p-4 text-sm font-bold text-brand-600 hover:bg-brand-50"
              >
                <Plus className="size-4" /> Agregar mascota
              </button>
            </div>
            <div className="mt-8 flex justify-between">
              <button className="btn-ghost" onClick={() => setStep(0)}>
                Atrás
              </button>
              <button className="btn-primary" disabled={!mascotaId} onClick={() => setStep(2)}>
                Continuar
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-xl font-semibold text-brand-900">Elegí el día y la hora</h2>
            <div className="-mx-1 mt-5 flex snap-x gap-2 overflow-x-auto px-1 pb-2">
              {dias.map((d) => {
                const [, , day] = d.split('-');
                return (
                  <button
                    key={d}
                    onClick={() => setFecha(d)}
                    className={`flex w-16 shrink-0 snap-start flex-col items-center rounded-2xl border py-2.5 transition ${
                      fecha === d ? 'border-brand-500 bg-brand-500 text-white' : 'border-brand-100 bg-white hover:border-brand-300'
                    }`}
                    aria-pressed={fecha === d}
                    aria-label={formatDate(d)}
                  >
                    <span className="text-[11px] font-bold uppercase opacity-80">{DAY_NAMES[weekday(d)].slice(0, 3)}</span>
                    <span className="font-display text-xl font-semibold">{Number(day)}</span>
                    <span className="text-[11px] opacity-80">{formatDate(d, { month: 'short' }).replace('.', '')}</span>
                  </button>
                );
              })}
            </div>
            {!fecha && (
              <p className="mt-6 flex items-center gap-2 text-sm text-brand-800/70">
                <CalendarDays className="size-4" /> Elegí un día para ver los horarios libres.
              </p>
            )}
            {fecha && !horarios && <Spinner label="Buscando horarios…" />}
            {fecha && horarios && (
              <div className="mt-6">
                <p className="mb-3 text-sm font-bold text-brand-900">{capitalize(formatDate(fecha))}</p>
                {horarios.every((h) => !h.libre) ? (
                  <p className="text-sm text-brand-800/70">No quedan horarios libres ese día. Probá con otro.</p>
                ) : (
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {horarios.map((h) => (
                      <button
                        key={h.hora}
                        disabled={!h.libre}
                        onClick={() => setHora(h.hora)}
                        className={`rounded-xl border py-2 text-sm font-bold transition ${
                          hora === h.hora
                            ? 'border-brand-500 bg-brand-500 text-white'
                            : h.libre
                              ? 'border-brand-100 bg-white text-brand-800 hover:border-brand-400'
                              : 'cursor-not-allowed border-transparent bg-neutral-100 text-neutral-400 line-through'
                        }`}
                      >
                        {h.hora}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {error && (
              <div className="mt-4">
                <ErrorBox message={error} />
              </div>
            )}
            <div className="mt-8 flex justify-between">
              <button className="btn-ghost" onClick={() => setStep(1)}>
                Atrás
              </button>
              <button
                className="btn-primary"
                disabled={!fecha || !hora}
                onClick={() => {
                  setError(null);
                  setStep(3);
                }}
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {step === 3 && servicio && mascota && fecha && hora && (
          <div>
            <h2 className="text-xl font-semibold text-brand-900">Revisá tu turno</h2>
            <dl className="mt-5 grid gap-3 rounded-2xl bg-brand-50 p-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-bold text-brand-800/60 uppercase">Servicio</dt>
                <dd className="font-extrabold text-brand-900">{servicio.nombre}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-brand-800/60 uppercase">Mascota</dt>
                <dd className="font-extrabold text-brand-900">
                  {mascota.nombre} ({mascota.especie})
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-brand-800/60 uppercase">Día</dt>
                <dd className="font-extrabold text-brand-900">{capitalize(formatDate(fecha))}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-brand-800/60 uppercase">Hora</dt>
                <dd className="flex items-center gap-1 font-extrabold text-brand-900">
                  <Clock className="size-4" /> {hora} · {servicio.duracion_min} min
                </dd>
              </div>
            </dl>
            <label className="label mt-5" htmlFor="notas">
              ¿Algo que debamos saber? <span className="font-normal text-brand-800/50">(opcional)</span>
            </label>
            <textarea id="notas" className="input min-h-20" maxLength={500} value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Síntomas, vacunas pendientes, si es la primera visita…" />
            <p className="mt-3 text-xs text-brand-800/60">
              {servicio.precio > 0 ? `Precio de referencia: desde ${formatMoney(servicio.precio)}. ` : ''}El pago se hace en la veterinaria. Podés cancelar desde tu cuenta.
            </p>
            {error && (
              <div className="mt-4">
                <ErrorBox message={error} />
              </div>
            )}
            <div className="mt-8 flex justify-between">
              <button className="btn-ghost" onClick={() => setStep(2)}>
                Atrás
              </button>
              <button className="btn-primary px-6" disabled={busy} onClick={confirmar}>
                <Check className="size-4" /> {busy ? 'Reservando…' : 'Confirmar turno'}
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal open={addPet} title="Nueva mascota" onClose={() => setAddPet(false)}>
        <MascotaForm
          onCancel={() => setAddPet(false)}
          onSaved={(id) => {
            setAddPet(false);
            setMascotaId(id);
            mascotas.reload();
          }}
        />
      </Modal>
    </div>
  );
}

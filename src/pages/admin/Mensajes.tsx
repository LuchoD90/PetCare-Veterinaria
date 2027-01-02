import { useState } from 'react';
import { MailOpen, Reply, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useApi } from '../../hooks/useApi';
import { EmptyState, ErrorBox, Spinner } from '../../components/ui';
import { useToast } from '../../components/Toast';

type Mensaje = { id: number; nombre: string; email: string; telefono: string | null; asunto: string; mensaje: string; leido: boolean; created_at: string };

export default function AdminMensajes() {
  const { data, loading, error, reload, setData } = useApi<Mensaje[]>('/admin/mensajes');
  const notify = useToast();
  const [open, setOpen] = useState<number | null>(null);

  async function marcar(m: Mensaje, leido: boolean) {
    await api(`/admin/mensajes/${m.id}`, { method: 'PATCH', body: { leido } }).catch(() => null);
    setData((list) => list?.map((x) => (x.id === m.id ? { ...x, leido } : x)));
  }
  async function borrar(m: Mensaje) {
    try {
      await api(`/admin/mensajes/${m.id}`, { method: 'DELETE' });
      setData((list) => list?.filter((x) => x.id !== m.id));
      notify('Mensaje eliminado.');
    } catch (e) {
      notify((e as Error).message, 'error');
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-semibold text-brand-900">Mensajes</h1>
      {loading && <Spinner />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data?.length === 0 && <EmptyState title="No hay mensajes">Lo que la gente escriba en Contacto aparece acá.</EmptyState>}
      <ul className="space-y-3">
        {data?.map((m) => (
          <li key={m.id} className={`card overflow-hidden ${m.leido ? '' : 'border-brand-300'}`}>
            <button
              className="flex w-full items-center gap-3 p-4 text-left"
              onClick={() => {
                setOpen(open === m.id ? null : m.id);
                if (!m.leido) marcar(m, true);
              }}
              aria-expanded={open === m.id}
            >
              <span className={`size-2.5 shrink-0 rounded-full ${m.leido ? 'bg-transparent' : 'bg-brand-500'}`} aria-label={m.leido ? 'Leído' : 'Nuevo'} />
              <span className="min-w-0 flex-1">
                <span className={`block truncate ${m.leido ? 'text-brand-900' : 'font-extrabold text-brand-900'}`}>{m.asunto}</span>
                <span className="block truncate text-xs text-brand-800/60">
                  {m.nombre} · {m.email}
                </span>
              </span>
              <span className="shrink-0 text-xs text-brand-800/60">{new Date(m.created_at).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })}</span>
            </button>
            {open === m.id && (
              <div className="border-t border-brand-100 bg-brand-50/50 p-4">
                <p className="text-sm whitespace-pre-wrap text-brand-900">{m.mensaje}</p>
                {m.telefono && <p className="mt-2 text-xs text-brand-800/70">Teléfono: {m.telefono}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  <a className="btn-primary px-4 py-2" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.asunto}`)}`}>
                    <Reply className="size-4" /> Responder
                  </a>
                  <button className="btn-secondary px-4 py-2" onClick={() => marcar(m, false)}>
                    <MailOpen className="size-4" /> Marcar como no leído
                  </button>
                  <button className="btn-danger px-4 py-2" onClick={() => borrar(m)}>
                    <Trash2 className="size-4" /> Eliminar
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

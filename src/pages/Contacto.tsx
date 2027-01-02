import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { api } from '../lib/api';
import { useSession } from '../lib/auth';
import { CONTACTO } from '../lib/format';
import { PHOTOS, unsplash } from '../lib/images';
import { SectionTitle } from '../components/ui';

export default function Contacto() {
  const [params] = useSearchParams();
  const { data: session } = useSession();
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    telefono: '',
    asunto: params.get('asunto') ?? '',
    mensaje: '',
    website: '',
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const nombre = form.nombre || session?.user.name || '';
  const email = form.email || session?.user.email || '';

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      await api('/mensajes', { body: { ...form, nombre, email } });
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="container-page pt-12">
      <SectionTitle eyebrow="Contacto" title="¿En qué te podemos ayudar?">
        Escribinos tu consulta y te respondemos dentro del día hábil. Para urgencias, llamanos.
      </SectionTitle>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="card p-6 sm:p-8 lg:col-span-3">
          {sent ? (
            <div className="flex flex-col items-center py-10 text-center" role="status">
              <CheckCircle2 className="size-12 text-sage-500" />
              <h2 className="mt-4 text-2xl font-semibold text-brand-900">¡Recibimos tu mensaje!</h2>
              <p className="mt-2 text-brand-800/70">Te vamos a responder a {email}.</p>
              <button
                className="btn-secondary mt-6"
                onClick={() => {
                  setSent(false);
                  setForm((f) => ({ ...f, asunto: '', mensaje: '' }));
                }}
              >
                Enviar otro mensaje
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate={false}>
              <div>
                <label className="label" htmlFor="nombre">
                  Nombre y apellido
                </label>
                <input id="nombre" className="input" required maxLength={80} value={nombre} onChange={set('nombre')} autoComplete="name" />
              </div>
              <div>
                <label className="label" htmlFor="email">
                  Email
                </label>
                <input id="email" type="email" className="input" required maxLength={120} value={email} onChange={set('email')} autoComplete="email" />
              </div>
              <div>
                <label className="label" htmlFor="telefono">
                  Teléfono <span className="font-normal text-brand-800/50">(opcional)</span>
                </label>
                <input id="telefono" type="tel" className="input" maxLength={30} value={form.telefono} onChange={set('telefono')} autoComplete="tel" />
              </div>
              <div>
                <label className="label" htmlFor="asunto">
                  Asunto
                </label>
                <input id="asunto" className="input" required maxLength={120} value={form.asunto} onChange={set('asunto')} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="mensaje">
                  Mensaje
                </label>
                <textarea id="mensaje" className="input min-h-36" required minLength={10} maxLength={2000} value={form.mensaje} onChange={set('mensaje')} />
              </div>
              <input type="text" name="website" value={form.website} onChange={set('website')} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
              {error && <p className="text-sm font-semibold text-red-700 sm:col-span-2">{error}</p>}
              <div className="sm:col-span-2">
                <button className="btn-primary px-6 py-3" disabled={sending}>
                  <Send className="size-4" /> {sending ? 'Enviando…' : 'Enviar mensaje'}
                </button>
              </div>
            </form>
          )}
        </div>

        <aside className="space-y-4 lg:col-span-2">
          <div className="card space-y-4 p-6">
            <p className="flex gap-3">
              <Phone className="mt-0.5 size-5 text-brand-500" />
              <span>
                <span className="block text-sm font-bold text-brand-900">Teléfono</span>
                {CONTACTO.telefono}
              </span>
            </p>
            <p className="flex gap-3">
              <Mail className="mt-0.5 size-5 text-brand-500" />
              <span>
                <span className="block text-sm font-bold text-brand-900">Email</span>
                <a href={`mailto:${CONTACTO.email}`} className="hover:text-brand-600">
                  {CONTACTO.email}
                </a>
              </span>
            </p>
            <p className="flex gap-3">
              <MapPin className="mt-0.5 size-5 text-brand-500" />
              <span>
                <span className="block text-sm font-bold text-brand-900">Dirección</span>
                {CONTACTO.direccion}
              </span>
            </p>
            <div className="flex gap-3">
              <Clock className="mt-0.5 size-5 text-brand-500" />
              <div>
                <span className="block text-sm font-bold text-brand-900">Horarios</span>
                {CONTACTO.horarios.map((h) => (
                  <p key={h} className="text-sm">
                    {h}
                  </p>
                ))}
              </div>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-3xl">
            <img src={unsplash(PHOTOS.gatoYPerro, 900, 600)} alt="Un gato y un perro descansando juntos" loading="lazy" className="aspect-[3/2] w-full object-cover" />
            <a href={CONTACTO.whatsapp} target="_blank" rel="noreferrer" className="btn absolute right-4 bottom-4 left-4 bg-[#25d366] py-3 text-white shadow-lg hover:bg-[#1fb857]">
              Escribinos por WhatsApp
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}

import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, PawPrint } from 'lucide-react';
import { authErrorMessage, signIn, signUp, useSession } from '../lib/auth';
import { api } from '../lib/api';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.4-1.66 4.1-5.5 4.1-3.3 0-6-2.74-6-6.1s2.7-6.1 6-6.1c1.88 0 3.14.8 3.86 1.49l2.63-2.54C16.8 3.36 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.54 0 9.2-3.9 9.2-9.38 0-.63-.07-1.11-.16-1.6H12z" />
    </svg>
  );
}

export default function Ingresar() {
  const [params] = useSearchParams();
  const next = params.get('next')?.startsWith('/') ? params.get('next')! : '/mi-cuenta';
  const [mode, setMode] = useState<'login' | 'registro'>(params.get('modo') === 'registro' ? 'registro' : 'login');
  const { data: session, isPending } = useSession();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [google, setGoogle] = useState(false);

  useEffect(() => {
    api<{ google: boolean }>('/health')
      .then((h) => setGoogle(h.google))
      .catch(() => setGoogle(false));
  }, []);

  if (!isPending && session) return <Navigate to={next} replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const result =
      mode === 'login'
        ? await signIn.email({ email: form.email, password: form.password })
        : await signUp.email({ name: form.name, email: form.email, password: form.password });
    setBusy(false);
    if (result.error) setError(authErrorMessage(result.error));
  }

  async function withGoogle() {
    setBusy(true);
    const result = await signIn.social({ provider: 'google', callbackURL: next, errorCallbackURL: '/ingresar' });
    if (result?.error) {
      setBusy(false);
      setError(authErrorMessage(result.error));
    }
  }

  return (
    <div className="container-page grid min-h-[70vh] place-items-center py-12">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-brand-100 text-brand-600">
            <PawPrint className="size-6" />
          </div>
          <h1 className="text-2xl font-semibold text-brand-900">{mode === 'login' ? 'Ingresá a tu cuenta' : 'Creá tu cuenta'}</h1>
          <p className="mt-1 text-sm text-brand-800/70">Para reservar turnos y ver el historial de tus mascotas.</p>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-full bg-brand-100 p-1 text-sm font-bold" role="tablist">
          {(['login', 'registro'] as const).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => {
                setMode(m);
                setError(null);
              }}
              className={`rounded-full py-2 transition ${mode === m ? 'bg-white text-brand-800 shadow-sm' : 'text-brand-800/60'}`}
            >
              {m === 'login' ? 'Ingresar' : 'Registrarme'}
            </button>
          ))}
        </div>

        {google && (
          <>
            <button onClick={withGoogle} disabled={busy} className="btn-secondary w-full py-3">
              <GoogleIcon /> Continuar con Google
            </button>
            <div className="my-5 flex items-center gap-3 text-xs font-bold text-brand-800/50">
              <span className="h-px flex-1 bg-brand-100" /> o con tu email <span className="h-px flex-1 bg-brand-100" />
            </div>
          </>
        )}

        <form onSubmit={submit} className="space-y-4">
          {mode === 'registro' && (
            <div>
              <label className="label" htmlFor="name">
                Nombre y apellido
              </label>
              <input id="name" className="input" required maxLength={80} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
          )}
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input id="email" type="email" className="input" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="password">
              Contraseña
            </label>
            <div className="relative">
              <input
                id="password"
                type={show ? 'text' : 'password'}
                className="input pr-10"
                required
                minLength={8}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-brand-700"
                aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {mode === 'registro' && <p className="mt-1 text-xs text-brand-800/60">Mínimo 8 caracteres.</p>}
          </div>
          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700" role="alert">
              {error}
            </p>
          )}
          <button className="btn-primary w-full py-3" disabled={busy}>
            {busy ? 'Un momento…' : mode === 'login' ? 'Ingresar' : 'Crear cuenta'}
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-brand-800/60">
          Al continuar aceptás los <Link to="/terminos" className="underline">términos</Link> y la{' '}
          <Link to="/privacidad" className="underline">política de privacidad</Link>.
        </p>
      </div>
    </div>
  );
}

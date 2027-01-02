import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { CalendarCheck, LayoutDashboard, LogOut, Mail, Menu, Phone, User, X, MapPin, Clock } from 'lucide-react';
import { signOut, useSession } from '../lib/auth';
import { CONTACTO } from '../lib/format';

const NAV = [
  { to: '/', label: 'Inicio' },
  { to: '/servicios', label: 'Servicios' },
  { to: '/tienda', label: 'Pet shop' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/contacto', label: 'Contacto' },
];

export function Logo({ className = 'h-11' }: { className?: string }) {
  return <img src="/img/logo.webp" alt="PetCare Servicios Veterinarios" className={`${className} w-auto`} width={463} height={276} />;
}

function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <img src="/img/icono.png" alt="" className="size-10" width={128} height={128} />
      <span className="leading-none">
        <span className="block font-display text-xl font-semibold text-brand-900">PetCare</span>
        <span className="block text-[10px] font-extrabold tracking-[0.2em] text-brand-500 uppercase">Servicios veterinarios</span>
      </span>
    </span>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { data: session } = useSession();
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const user = session?.user;
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3.5 py-2 text-sm font-bold transition ${isActive ? 'bg-brand-100 text-brand-800' : 'text-brand-900/80 hover:text-brand-600'}`;

  return (
    <header className={`sticky top-0 z-40 transition ${scrolled ? 'bg-white/90 shadow-sm backdrop-blur' : 'bg-brand-50/80 backdrop-blur'}`}>
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" aria-label="PetCare, inicio">
          <Wordmark />
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link to="/admin" className="btn-ghost">
                  <LayoutDashboard className="size-4" /> Panel
                </Link>
              )}
              <Link to="/mi-cuenta" className="btn-secondary">
                <User className="size-4" /> {user.name.split(' ')[0]}
              </Link>
            </>
          ) : (
            <Link to="/ingresar" className="btn-ghost">
              Ingresar
            </Link>
          )}
          <Link to="/reservar" className="btn-primary">
            <CalendarCheck className="size-4" /> Reservar turno
          </Link>
        </div>
        <button className="rounded-full p-2 text-brand-900 hover:bg-brand-100 lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menú" aria-expanded={open}>
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>
      {open && (
        <div className="animate-fade-up border-t border-brand-100 bg-white lg:hidden">
          <nav className="container-page flex flex-col gap-1 py-4" aria-label="Móvil">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-brand-100 pt-4">
              <Link to="/reservar" className="btn-primary">
                <CalendarCheck className="size-4" /> Reservar turno
              </Link>
              {user ? (
                <>
                  <Link to="/mi-cuenta" className="btn-secondary">
                    <User className="size-4" /> Mi cuenta
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="btn-secondary">
                      <LayoutDashboard className="size-4" /> Panel de administración
                    </Link>
                  )}
                  <button className="btn-ghost" onClick={() => signOut()}>
                    <LogOut className="size-4" /> Cerrar sesión
                  </button>
                </>
              ) : (
                <Link to="/ingresar" className="btn-secondary">
                  Ingresar o crear cuenta
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-24 bg-brand-900 text-brand-100">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <div className="inline-block rounded-2xl bg-brand-50 p-3">
            <Logo className="h-12" />
          </div>
          <p className="mt-4 text-sm text-brand-200/80">Porque tu mascota merece lo mejor. Clínica, estética y pet shop en un solo lugar.</p>
        </div>
        <div>
          <h3 className="mb-3 font-sans text-sm font-extrabold tracking-wider text-white uppercase">Atención</h3>
          <ul className="space-y-2 text-sm text-brand-200/90">
            <li className="flex gap-2">
              <Phone className="mt-0.5 size-4 shrink-0" /> {CONTACTO.telefono}
            </li>
            <li className="flex gap-2">
              <Mail className="mt-0.5 size-4 shrink-0" />
              <a href={`mailto:${CONTACTO.email}`} className="hover:text-white">
                {CONTACTO.email}
              </a>
            </li>
            <li className="flex gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0" /> {CONTACTO.direccion}
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-sans text-sm font-extrabold tracking-wider text-white uppercase">Horarios</h3>
          <ul className="space-y-2 text-sm text-brand-200/90">
            {CONTACTO.horarios.map((h) => (
              <li key={h} className="flex gap-2">
                <Clock className="mt-0.5 size-4 shrink-0" /> {h}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-sans text-sm font-extrabold tracking-wider text-white uppercase">Sitio</h3>
          <ul className="grid grid-cols-2 gap-2 text-sm text-brand-200/90 md:grid-cols-1">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/reservar" className="hover:text-white">
                Reservar turno
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-brand-200/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} PetCare. Proyecto de portfolio de Luis Dick: la veterinaria es ficticia.</p>
          <p className="flex gap-4">
            <Link to="/privacidad" className="hover:text-white">
              Privacidad
            </Link>
            <Link to="/terminos" className="hover:text-white">
              Términos
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

function WhatsAppButton() {
  return (
    <a
      href={CONTACTO.whatsapp}
      target="_blank"
      rel="noreferrer"
      className="fixed right-4 bottom-4 z-30 grid size-14 place-items-center rounded-full bg-[#25d366] text-white shadow-lg shadow-black/20 transition hover:scale-105"
      aria-label="Escribinos por WhatsApp"
    >
      <svg viewBox="0 0 24 24" className="size-7 fill-current" aria-hidden>
        <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35zM12.04 21.5h-.01a9.5 9.5 0 0 1-4.84-1.32l-.35-.21-3.6.94.96-3.5-.23-.36a9.46 9.46 0 0 1-1.45-5.05c0-5.24 4.27-9.5 9.52-9.5 2.54 0 4.93.99 6.72 2.79a9.43 9.43 0 0 1 2.78 6.72c0 5.24-4.27 9.5-9.5 9.5zm8.1-17.6A11.37 11.37 0 0 0 12.04.5C5.72.5.58 5.64.58 11.96c0 2.02.53 3.99 1.53 5.73L.5 23.5l5.95-1.56a11.44 11.44 0 0 0 5.58 1.42h.01c6.32 0 11.46-5.14 11.46-11.46 0-3.06-1.19-5.94-3.36-8.1z" />
      </svg>
    </a>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:p-2">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

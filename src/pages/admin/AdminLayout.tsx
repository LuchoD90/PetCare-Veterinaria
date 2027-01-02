import { NavLink, Outlet } from 'react-router-dom';
import { CalendarDays, LayoutDashboard, Mail, Package, Stethoscope, Users } from 'lucide-react';

const LINKS = [
  { to: '/admin', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/admin/turnos', label: 'Turnos', icon: CalendarDays },
  { to: '/admin/productos', label: 'Productos', icon: Package },
  { to: '/admin/servicios', label: 'Servicios', icon: Stethoscope },
  { to: '/admin/usuarios', label: 'Usuarios', icon: Users },
  { to: '/admin/mensajes', label: 'Mensajes', icon: Mail },
];

export default function AdminLayout() {
  return (
    <div className="container-page grid gap-6 pt-8 lg:grid-cols-[220px_1fr]">
      <aside>
        <p className="eyebrow mb-3 px-3">Panel de administración</p>
        <nav className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:pb-0" aria-label="Administración">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                  isActive ? 'bg-brand-500 text-white shadow-sm' : 'text-brand-800 hover:bg-brand-100'
                }`
              }
            >
              <l.icon className="size-4" /> {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <section className="min-w-0">
        <Outlet />
      </section>
    </div>
  );
}

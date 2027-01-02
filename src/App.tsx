import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider, useRouteError, Link } from 'react-router-dom';
import Layout from './components/Layout';
import RequireAuth from './components/RequireAuth';
import { Spinner } from './components/ui';
import Home from './pages/Home';
import Servicios from './pages/Servicios';
import Tienda from './pages/Tienda';
import Nosotros from './pages/Nosotros';
import Contacto from './pages/Contacto';
import Ingresar from './pages/Ingresar';
import NotFound from './pages/NotFound';
import { Privacidad, Terminos } from './pages/info/Legal';
import Cuenta from './pages/cuenta/Cuenta';
import Reservar from './pages/cuenta/Reservar';

const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminResumen = lazy(() => import('./pages/admin/Resumen'));
const AdminTurnos = lazy(() => import('./pages/admin/Turnos'));
const AdminProductos = lazy(() => import('./pages/admin/Productos'));
const AdminServicios = lazy(() => import('./pages/admin/Servicios'));
const AdminUsuarios = lazy(() => import('./pages/admin/Usuarios'));
const AdminMensajes = lazy(() => import('./pages/admin/Mensajes'));

function RouteError() {
  const error = useRouteError() as Error | undefined;
  console.error(error);
  return (
    <div className="container-page grid min-h-[60vh] place-items-center text-center">
      <div>
        <h1 className="text-3xl font-semibold text-brand-900">Algo salió mal</h1>
        <p className="mt-2 text-brand-800/70">Recargá la página o volvé al inicio.</p>
        <Link to="/" className="btn-primary mt-6">
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}

const admin = (el: React.ReactNode) => <Suspense fallback={<Spinner />}>{el}</Suspense>;

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { path: '/', element: <Home /> },
          { path: '/servicios', element: <Servicios /> },
          { path: '/tienda', element: <Tienda /> },
          { path: '/nosotros', element: <Nosotros /> },
          { path: '/contacto', element: <Contacto /> },
          { path: '/ingresar', element: <Ingresar /> },
          { path: '/privacidad', element: <Privacidad /> },
          { path: '/terminos', element: <Terminos /> },
          { path: '/mi-cuenta', element: <RequireAuth><Cuenta /></RequireAuth> },
          { path: '/reservar', element: <RequireAuth><Reservar /></RequireAuth> },
          {
            path: '/admin',
            element: <RequireAuth admin>{admin(<AdminLayout />)}</RequireAuth>,
            children: [
              { index: true, element: admin(<AdminResumen />) },
              { path: 'turnos', element: admin(<AdminTurnos />) },
              { path: 'productos', element: admin(<AdminProductos />) },
              { path: 'servicios', element: admin(<AdminServicios />) },
              { path: 'usuarios', element: admin(<AdminUsuarios />) },
              { path: 'mensajes', element: admin(<AdminMensajes />) },
            ],
          },
          { path: '/demo-reservar', element: <Reservar /> },
          { path: '/demo-panel', element: admin(<AdminLayout />), children: [{ index: true, element: admin(<AdminResumen />) }] },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}

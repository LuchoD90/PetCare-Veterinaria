import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSession } from '../lib/auth';
import { Spinner } from './ui';

export default function RequireAuth({ children, admin }: { children: ReactNode; admin?: boolean }) {
  const { data: session, isPending } = useSession();
  const location = useLocation();
  if (isPending) return <Spinner />;
  if (!session) return <Navigate to={`/ingresar?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  if (admin && session.user.role !== 'admin') return <Navigate to="/mi-cuenta" replace />;
  return <>{children}</>;
}

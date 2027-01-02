import { useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { api } from '../../lib/api';
import { useApi } from '../../hooks/useApi';
import { useSession } from '../../lib/auth';
import { ErrorBox, Spinner } from '../../components/ui';
import { useToast } from '../../components/Toast';

type Usuario = { id: string; name: string; email: string; phone: string | null; role: string; created_at: string; mascotas: number; turnos: number };

export default function AdminUsuarios() {
  const { data, loading, error, reload, setData } = useApi<Usuario[]>('/admin/usuarios');
  const { data: session } = useSession();
  const notify = useToast();
  const [q, setQ] = useState('');
  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (data ?? []).filter((u) => !term || `${u.name} ${u.email}`.toLowerCase().includes(term));
  }, [data, q]);

  async function toggle(u: Usuario) {
    const role = u.role === 'admin' ? 'cliente' : 'admin';
    try {
      await api(`/admin/usuarios/${u.id}`, { method: 'PATCH', body: { role } });
      setData((list) => list?.map((x) => (x.id === u.id ? { ...x, role } : x)));
      notify(role === 'admin' ? `${u.name} ahora es admin.` : `${u.name} ahora es cliente.`);
    } catch (e) {
      notify((e as Error).message, 'error');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold text-brand-900">Usuarios</h1>
        <input className="input w-64" placeholder="Buscar por nombre o email" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {loading && <Spinner />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead className="bg-brand-50 text-left text-xs font-extrabold tracking-wider text-brand-800/70 uppercase">
                <tr>
                  <th className="px-4 py-3">Usuario</th>
                  <th className="px-4 py-3">Alta</th>
                  <th className="px-4 py-3 text-right">Mascotas</th>
                  <th className="px-4 py-3 text-right">Turnos</th>
                  <th className="px-4 py-3">Rol</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-100">
                {rows.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-brand-900">{u.name}</p>
                      <p className="text-xs text-brand-800/60">
                        {u.email}
                        {u.phone ? ` · ${u.phone}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3">{new Date(u.created_at).toLocaleDateString('es-AR')}</td>
                    <td className="px-4 py-3 text-right">{u.mascotas}</td>
                    <td className="px-4 py-3 text-right">{u.turnos}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggle(u)}
                        disabled={u.id === session?.user.id}
                        className={`badge cursor-pointer disabled:cursor-default ${u.role === 'admin' ? 'bg-brand-500 text-white' : 'bg-brand-100 text-brand-700 hover:bg-brand-200'}`}
                        title={u.id === session?.user.id ? 'No podés cambiar tu propio rol' : 'Cambiar rol'}
                      >
                        {u.role === 'admin' && <ShieldCheck className="size-3.5" />}
                        {u.role === 'admin' ? 'Admin' : 'Cliente'}
                      </button>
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

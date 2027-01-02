import { getAuth } from './_lib/auth.js';
import { HttpError, json } from './_lib/http.js';
import { dispatch } from './_lib/routes.js';

/**
 * Una sola función de Vercel atiende toda la API (vercel.json reescribe /api/* acá).
 * /api/auth/* lo maneja Better Auth; el resto, el router propio.
 */
export async function handle(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const forwarded = url.searchParams.get('__path');
  let path = forwarded !== null ? `/${forwarded}` : url.pathname.replace(/^\/api/, '');
  if (forwarded !== null) {
    url.searchParams.delete('__path');
    url.pathname = `/api${path}`;
    request = new Request(url, request);
  }
  path = path.replace(/\/+$/, '') || '/';

  try {
    if (path === '/auth' || path.startsWith('/auth/')) return await getAuth().handler(request);
    return await dispatch(request, path);
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message }, error.status);
    console.error('[api]', request.method, path, error);
    return json({ error: 'Tuvimos un problema. Probá de nuevo en un rato.' }, 500);
  }
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const PUT = handle;
export const DELETE = handle;

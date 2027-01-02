import { getAuth, type SessionUser } from './auth.js';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export async function readJson<T = Record<string, unknown>>(request: Request): Promise<T> {
  try {
    const body = await request.json();
    if (body && typeof body === 'object') return body as T;
  } catch {
    /* cuerpo inválido */
  }
  throw new HttpError(400, 'El cuerpo de la solicitud no es JSON válido.');
}

export async function currentUser(request: Request): Promise<SessionUser | null> {
  const session = await getAuth().api.getSession({ headers: request.headers });
  return (session?.user as SessionUser | undefined) ?? null;
}

export async function requireUser(request: Request): Promise<SessionUser> {
  const user = await currentUser(request);
  if (!user) throw new HttpError(401, 'Tenés que iniciar sesión.');
  return user;
}

export async function requireAdmin(request: Request): Promise<SessionUser> {
  const user = await requireUser(request);
  if (user.role !== 'admin') throw new HttpError(403, 'Solo el equipo de PetCare puede ver esto.');
  return user;
}

/** Texto obligatorio, recortado y con largo máximo. */
export function text(value: unknown, field: string, { max = 200, required = true } = {}): string {
  const v = typeof value === 'string' ? value.trim() : '';
  if (!v && required) throw new HttpError(400, `Falta completar: ${field}.`);
  if (v.length > max) throw new HttpError(400, `${field} puede tener hasta ${max} caracteres.`);
  return v;
}

export function optionalText(value: unknown, field: string, max = 500): string | null {
  const v = text(value, field, { max, required: false });
  return v || null;
}

export function int(value: unknown, field: string, { min = 0, max = 1_000_000 } = {}): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(n) || n < min || n > max) throw new HttpError(400, `${field} no es válido.`);
  return n;
}

export function money(value: unknown, field: string): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 100_000_000) throw new HttpError(400, `${field} no es válido.`);
  return Math.round(n * 100) / 100;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

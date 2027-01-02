export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

import { DEMO } from './demo';

export async function api<T = unknown>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const demo = DEMO[path.split('?')[0]];
  if (demo && !options.body) return demo as T;
  const response = await fetch(`/api${path}`, {
    method: options.method ?? (options.body ? 'POST' : 'GET'),
    headers: options.body ? { 'content-type': 'application/json' } : undefined,
    body: options.body ? JSON.stringify(options.body) : undefined,
    credentials: 'same-origin',
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, (data as { error?: string } | null)?.error ?? 'No pudimos completar la operación.');
  }
  return data as T;
}

export type Servicio = {
  id: number;
  slug: string;
  nombre: string;
  descripcion: string;
  detalle: string | null;
  duracion_min: number;
  precio: number;
  icono: string;
  imagen: string | null;
  reservable: boolean;
};

export type Producto = {
  id: number;
  nombre: string;
  descripcion: string | null;
  categoria: string;
  precio: number;
  imagen: string | null;
  disponible: boolean;
};

export type Mascota = {
  id: number;
  nombre: string;
  especie: string;
  raza: string | null;
  nacimiento: string | null;
  notas: string | null;
};

export type Turno = {
  id: number;
  fecha: string;
  hora: string;
  estado: 'programado' | 'confirmado' | 'completado' | 'cancelado';
  notas: string | null;
  servicio: string;
  servicio_slug: string;
  duracion_min: number;
  precio: number;
  mascota_id: number;
  mascota: string;
  especie: string;
  cliente?: string;
  email?: string;
  phone?: string | null;
};

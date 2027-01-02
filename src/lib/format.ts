const money = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
export const formatMoney = (n: number) => money.format(n);

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) {
  return new Intl.DateTimeFormat('es-AR', { ...opts, timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
}

export const formatShortDate = (iso: string) => formatDate(iso, { weekday: 'short', day: 'numeric', month: 'short' });

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const ESTADO_LABEL: Record<string, string> = {
  programado: 'Programado',
  confirmado: 'Confirmado',
  completado: 'Completado',
  cancelado: 'Cancelado',
};

export const ESTADO_CLASS: Record<string, string> = {
  programado: 'bg-amber-100 text-amber-800',
  confirmado: 'bg-sage-100 text-sage-700',
  completado: 'bg-brand-100 text-brand-700',
  cancelado: 'bg-neutral-100 text-neutral-500 line-through',
};

export function edad(nacimiento: string | null): string | null {
  if (!nacimiento) return null;
  const birth = new Date(`${nacimiento}T12:00:00Z`);
  const now = new Date();
  let months = (now.getUTCFullYear() - birth.getUTCFullYear()) * 12 + now.getUTCMonth() - birth.getUTCMonth();
  if (now.getUTCDate() < birth.getUTCDate()) months -= 1;
  if (months < 1) return 'Menos de 1 mes';
  if (months < 12) return `${months} ${months === 1 ? 'mes' : 'meses'}`;
  const years = Math.floor(months / 12);
  return `${years} ${years === 1 ? 'año' : 'años'}`;
}

export const CONTACTO = {
  telefono: '0800 420 0809',
  email: 'consultas.petcare@gmail.com',
  whatsapp: 'https://wa.link/0vg6rb',
  direccion: 'Nordelta Centro Comercial, Tigre, Buenos Aires',
  mapa: 'https://maps.google.com/maps?q=Nordelta%20Centro%20Comercial&z=15&output=embed',
  horarios: ['Lunes a viernes de 9 a 21', 'Sábados de 9 a 13 y de 17 a 21', 'Domingos cerrado'],
};

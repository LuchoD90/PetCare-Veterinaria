/**
 * Horarios de atención de PetCare y cálculo de turnos disponibles.
 * Lunes a viernes de 9 a 21 y sábados de 9 a 13 y de 17 a 21 (igual que el sitio original).
 * Se usa en el navegador y en las funciones de Vercel.
 */

export const TIME_ZONE = 'America/Argentina/Buenos_Aires';
export const SLOT_MINUTES = 30;
export const MAX_DAYS_AHEAD = 45;

type Range = [start: string, end: string];

/** Rangos por día de la semana (0 = domingo). */
export const OPENING_HOURS: Record<number, Range[]> = {
  0: [],
  1: [['09:00', '21:00']],
  2: [['09:00', '21:00']],
  3: [['09:00', '21:00']],
  4: [['09:00', '21:00']],
  5: [['09:00', '21:00']],
  6: [
    ['09:00', '13:00'],
    ['17:00', '21:00'],
  ],
};

export const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

const toHHMM = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** true si el texto es una fecha real en formato AAAA-MM-DD. */
export function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function isHHMM(value: unknown): value is string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

/** Día de la semana (0 = domingo) de una fecha AAAA-MM-DD, sin depender de la zona horaria. */
export function weekday(isoDate: string): number {
  return new Date(`${isoDate}T12:00:00Z`).getUTCDay();
}

/** Todos los horarios de inicio posibles para una fecha. */
export function slotsForDate(isoDate: string, duration = SLOT_MINUTES): string[] {
  const ranges = OPENING_HOURS[weekday(isoDate)] ?? [];
  const slots: string[] = [];
  for (const [start, end] of ranges) {
    for (let t = toMinutes(start); t + duration <= toMinutes(end); t += SLOT_MINUTES) {
      slots.push(toHHMM(t));
    }
  }
  return slots;
}

/** Fecha y hora actuales en Buenos Aires. */
export function nowInBuenosAires(now: Date = new Date()): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}` };
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export type SlotStatus = { hora: string; libre: boolean };

/**
 * Horarios de una fecha marcando cuáles están libres.
 * `taken` son las horas ya reservadas (HH:MM). Los horarios pasados quedan como no libres.
 */
export function availability(
  isoDate: string,
  taken: Iterable<string>,
  now: Date = new Date(),
): SlotStatus[] {
  const busy = new Set(Array.from(taken, (t) => t.slice(0, 5)));
  const today = nowInBuenosAires(now);
  return slotsForDate(isoDate).map((hora) => {
    const past = isoDate < today.date || (isoDate === today.date && hora <= today.time);
    return { hora, libre: !past && !busy.has(hora) };
  });
}

/** Motivo por el que no se puede reservar un turno, o null si se puede. */
export function bookingError(isoDate: string, hora: string, now: Date = new Date()): string | null {
  if (!isIsoDate(isoDate) || !isHHMM(hora)) return 'La fecha o la hora no son válidas.';
  const today = nowInBuenosAires(now);
  if (isoDate < today.date || (isoDate === today.date && hora <= today.time)) {
    return 'Elegí un horario que todavía no haya pasado.';
  }
  if (isoDate > addDays(today.date, MAX_DAYS_AHEAD)) {
    return `Los turnos se dan con hasta ${MAX_DAYS_AHEAD} días de anticipación.`;
  }
  if (!slotsForDate(isoDate).includes(hora)) return 'Ese horario está fuera de nuestro horario de atención.';
  return null;
}

export const ESTADOS_TURNO = ['programado', 'confirmado', 'completado', 'cancelado'] as const;
export type EstadoTurno = (typeof ESTADOS_TURNO)[number];

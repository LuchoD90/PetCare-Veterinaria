import { describe, expect, it } from 'vitest';
import { availability, bookingError, isIsoDate, slotsForDate, weekday, nowInBuenosAires } from './schedule';

// 2027-01-04 es lunes; 2027-01-09 sábado; 2027-01-10 domingo.
const MONDAY_8AM_BA = new Date('2027-01-04T11:00:00Z'); // 08:00 en Buenos Aires (UTC-3)

describe('schedule', () => {
  it('valida fechas', () => {
    expect(isIsoDate('2027-02-28')).toBe(true);
    expect(isIsoDate('2027-02-30')).toBe(false);
    expect(isIsoDate('hola')).toBe(false);
  });

  it('calcula el día de la semana sin zona horaria', () => {
    expect(weekday('2027-01-04')).toBe(1);
    expect(weekday('2027-01-10')).toBe(0);
  });

  it('da 24 turnos de lunes a viernes y 16 los sábados', () => {
    expect(slotsForDate('2027-01-04')).toHaveLength(24);
    expect(slotsForDate('2027-01-04')[0]).toBe('09:00');
    expect(slotsForDate('2027-01-04').at(-1)).toBe('20:30');
    const sat = slotsForDate('2027-01-09');
    expect(sat).toHaveLength(16);
    expect(sat).toContain('12:30');
    expect(sat).not.toContain('13:00');
    expect(sat).toContain('17:00');
    expect(slotsForDate('2027-01-10')).toEqual([]);
  });

  it('usa la hora de Buenos Aires', () => {
    expect(nowInBuenosAires(MONDAY_8AM_BA)).toEqual({ date: '2027-01-04', time: '08:00' });
  });

  it('marca ocupados y pasados', () => {
    const now = new Date('2027-01-04T13:10:00Z'); // 10:10 BA
    const slots = availability('2027-01-04', ['11:00:00'], now);
    expect(slots.find((s) => s.hora === '10:00')?.libre).toBe(false);
    expect(slots.find((s) => s.hora === '10:30')?.libre).toBe(true);
    expect(slots.find((s) => s.hora === '11:00')?.libre).toBe(false);
  });

  it('explica por qué no se puede reservar', () => {
    expect(bookingError('2027-01-04', '10:00', MONDAY_8AM_BA)).toBeNull();
    expect(bookingError('2027-01-03', '10:00', MONDAY_8AM_BA)).toMatch(/pasado/);
    expect(bookingError('2027-01-10', '10:00', MONDAY_8AM_BA)).toMatch(/fuera/);
    expect(bookingError('2027-01-09', '14:00', MONDAY_8AM_BA)).toMatch(/fuera/);
    expect(bookingError('2027-06-01', '10:00', MONDAY_8AM_BA)).toMatch(/anticipación/);
    expect(bookingError('2027-01-04', '10:15', MONDAY_8AM_BA)).toMatch(/fuera/);
  });
});

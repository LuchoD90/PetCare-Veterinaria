import { useState } from 'react';

type Day = { fecha: string; turnos: number; cancelados: number };

/** Barras por día: 13 días atrás, hoy y 13 adelante. */
export function DaysChart({ data, today }: { data: Day[]; today: string }) {
  const [hover, setHover] = useState<Day | null>(null);
  const max = Math.max(4, ...data.map((d) => d.turnos + d.cancelados));
  const W = 700;
  const H = 200;
  const pad = { l: 28, r: 8, t: 12, b: 26 };
  const bw = (W - pad.l - pad.r) / data.length;
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / max);
  const ticks = [0, Math.round(max / 2), max];
  const active = hover ?? data.find((d) => d.fecha === today) ?? null;
  return (
    <div>
      <div className="mb-2 h-5 text-xs text-brand-800/70">
        {active && (
          <>
            <b className="text-brand-900">{new Date(`${active.fecha}T12:00:00Z`).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })}</b>
            {' · '}
            {active.turnos} turnos{active.cancelados ? ` · ${active.cancelados} cancelados` : ''}
          </>
        )}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Turnos por día" onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="stroke-brand-100" />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="fill-brand-800/50 text-[10px]">
              {t}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = pad.l + i * bw + bw * 0.18;
          const w = bw * 0.64;
          const isToday = d.fecha === today;
          const future = d.fecha > today;
          return (
            <g key={d.fecha} onMouseEnter={() => setHover(d)}>
              <rect x={pad.l + i * bw} y={pad.t} width={bw} height={H - pad.t - pad.b} fill="transparent" />
              {d.cancelados > 0 && <rect x={x} y={y(d.turnos + d.cancelados)} width={w} height={y(d.turnos) - y(d.turnos + d.cancelados)} rx={2} className="fill-neutral-300" />}
              <rect
                x={x}
                y={y(d.turnos)}
                width={w}
                height={Math.max(0, H - pad.b - y(d.turnos))}
                rx={3}
                className={isToday ? 'fill-brand-600' : future ? 'fill-brand-300' : 'fill-brand-500'}
              />
              {(i % 3 === 0 || isToday) && (
                <text x={pad.l + i * bw + bw / 2} y={H - 8} textAnchor="middle" className={`text-[10px] ${isToday ? 'fill-brand-700 font-bold' : 'fill-brand-800/50'}`}>
                  {isToday ? 'Hoy' : Number(d.fecha.slice(8))}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-brand-800/70">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-brand-500" /> Pasados
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-brand-300" /> Agendados
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-neutral-300" /> Cancelados
        </span>
      </div>
    </div>
  );
}

export function HBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-semibold text-brand-900">{d.label}</span>
            <span className="font-bold text-brand-700">{d.value}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-brand-100">
            <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

const DONUT_COLORS = ['#bf7352', '#daa189', '#5f8a68', '#874a33', '#edd5c9', '#3a1c17', '#a3b8a6'];

export function Donut({ data }: { data: { label: string; value: number }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = 42;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 120 120" className="size-32 shrink-0 -rotate-90" role="img" aria-label="Mascotas por especie">
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="16" className="stroke-brand-100" />
        {total > 0 &&
          data.map((d, i) => {
            const len = (d.value / total) * c;
            const el = (
              <circle key={d.label} cx="60" cy="60" r={r} fill="none" strokeWidth="16" stroke={DONUT_COLORS[i % DONUT_COLORS.length]} strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} />
            );
            offset += len;
            return el;
          })}
      </svg>
      <ul className="space-y-1.5 text-sm">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2">
            <span className="size-3 rounded-full" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
            <span className="text-brand-900">{d.label}</span>
            <span className="font-bold text-brand-700">{d.value}</span>
          </li>
        ))}
        {total === 0 && <li className="text-brand-800/60">Sin datos todavía</li>}
      </ul>
    </div>
  );
}

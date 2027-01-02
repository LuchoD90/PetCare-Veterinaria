import { useEffect, type ReactNode } from 'react';
import {
  Bath,
  HeartPulse,
  Loader2,
  PawPrint,
  Pill,
  ScanLine,
  ShoppingBag,
  Stethoscope,
  Syringe,
  X,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  stethoscope: Stethoscope,
  syringe: Syringe,
  bath: Bath,
  scan: ScanLine,
  pill: Pill,
  'shopping-bag': ShoppingBag,
  heart: HeartPulse,
};

export function ServiceIcon({ name, className = 'size-5' }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? PawPrint;
  return <Icon className={className} aria-hidden />;
}

export function Spinner({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm text-brand-700" role="status">
      <Loader2 className="size-5 animate-spin" aria-hidden />
      {label}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
      {message}
      {onRetry && (
        <button onClick={onRetry} className="ml-2 font-bold underline">
          Reintentar
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-brand-200 bg-white/60 px-6 py-12 text-center">
      <div className="mb-3 grid size-12 place-items-center rounded-full bg-brand-100 text-brand-600">
        {icon ?? <PawPrint className="size-6" />}
      </div>
      <p className="font-display text-lg font-semibold text-brand-900">{title}</p>
      {children && <div className="mt-1 max-w-sm text-sm text-brand-800/70">{children}</div>}
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-fade-up max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-3xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold text-brand-900">{title}</h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-brand-700 hover:bg-brand-100" aria-label="Cerrar">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function SectionTitle({ eyebrow, title, children, center }: { eyebrow?: string; title: string; children?: ReactNode; center?: boolean }) {
  return (
    <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <h2 className="text-3xl font-semibold text-brand-900 sm:text-4xl">{title}</h2>
      {children && <p className="mt-3 text-brand-800/75">{children}</p>}
    </div>
  );
}

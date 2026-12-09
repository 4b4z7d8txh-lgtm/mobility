import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Intensity, Light } from '../types';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export { cx };

export function Card({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={cx('rounded-2xl bg-card border border-line p-4', onClick && 'active:scale-[0.99] transition cursor-pointer', className)}>
      {children}
    </div>
  );
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-accent text-ink font-bold active:bg-lime-300',
  secondary: 'bg-card2 text-zinc-100 border border-line active:bg-line',
  ghost: 'text-zinc-300 active:bg-card2',
  danger: 'bg-bad/15 text-red-300 border border-bad/40 active:bg-bad/25',
};

export function Button({
  variant = 'primary', size = 'lg', className, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'md' | 'lg' }) {
  return (
    <button
      {...rest}
      className={cx(
        'rounded-xl transition select-none disabled:opacity-40 inline-flex items-center justify-center gap-2',
        size === 'lg' ? 'min-h-14 px-5 text-base' : 'min-h-11 px-4 text-sm',
        VARIANTS[variant],
        className,
      )}
    />
  );
}

export function LinkButton({ to, children, variant = 'primary', className }: { to: string; children: ReactNode; variant?: Variant; className?: string }) {
  return (
    <Link to={to} className={cx('rounded-xl min-h-14 px-5 inline-flex items-center justify-center gap-2 transition', VARIANTS[variant], className)}>
      {children}
    </Link>
  );
}

export function Chip({ active, children, onClick, className }: { active?: boolean; children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        'min-h-10 px-3.5 rounded-full text-sm border transition whitespace-nowrap',
        active ? 'bg-accent text-ink border-accent font-semibold' : 'bg-card2 border-line text-zinc-300',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Segmented<T extends string | number>({
  options, value, onChange, labels,
}: { options: readonly T[]; value: T; onChange: (v: T) => void; labels?: (v: T) => ReactNode }) {
  return (
    <div className="flex gap-1 rounded-xl bg-card2 p-1 border border-line">
      {options.map((o) => (
        <button
          key={String(o)}
          type="button"
          onClick={() => onChange(o)}
          className={cx('flex-1 min-h-11 rounded-lg text-sm transition', o === value ? 'bg-accent text-ink font-bold' : 'text-zinc-300')}
        >
          {labels ? labels(o) : String(o)}
        </button>
      ))}
    </div>
  );
}

export function Header({ title, back, right }: { title: string; back?: string | boolean; right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 bg-ink/90 backdrop-blur pt-safe">
      <div className="flex items-center gap-2 px-4 h-14">
        {back && (
          <button
            aria-label="Back"
            onClick={() => (typeof back === 'string' ? (location.hash = back) : history.back())}
            className="-ml-2 w-11 h-11 rounded-full grid place-items-center text-2xl active:bg-card2"
          >
            ‹
          </button>
        )}
        <h1 className="text-lg font-bold tracking-tight flex-1 truncate">{title}</h1>
        {right}
      </div>
    </header>
  );
}

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return <main className={cx('px-4 pb-28 space-y-4 max-w-xl mx-auto', className)}>{children}</main>;
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-end justify-between pt-2">
      <h2 className="text-xs uppercase tracking-widest text-muted font-semibold">{children}</h2>
      {right}
    </div>
  );
}

const INT_STYLE: Record<Intensity, string> = {
  gentle: 'text-sky-300 border-sky-400/30',
  moderate: 'text-zinc-200 border-zinc-500/40',
  dynamic: 'text-orange-300 border-orange-400/40',
};
export function IntensityBadge({ intensity }: { intensity: Intensity }) {
  return <span className={cx('text-[11px] uppercase tracking-wide border rounded-full px-2 py-0.5', INT_STYLE[intensity])}>{intensity}</span>;
}

export const LIGHT_STYLE: Record<Light, { bg: string; text: string; dot: string; icon: string; label: string }> = {
  green: { bg: 'bg-ok/10 border-ok/40', text: 'text-green-300', dot: 'bg-ok', icon: '✓', label: 'Green' },
  amber: { bg: 'bg-warn/10 border-warn/50', text: 'text-amber-300', dot: 'bg-warn', icon: '!', label: 'Amber' },
  red: { bg: 'bg-bad/10 border-bad/60', text: 'text-red-300', dot: 'bg-bad', icon: '✕', label: 'Red' },
};

export function LightDot({ light, size = 'md' }: { light: Light; size?: 'sm' | 'md' }) {
  const s = LIGHT_STYLE[light];
  return (
    <span className={cx('rounded-full grid place-items-center font-black text-ink shrink-0', s.dot, size === 'sm' ? 'w-5 h-5 text-[11px]' : 'w-8 h-8 text-sm')} aria-label={s.label}>
      {s.icon}
    </span>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end" role="dialog" aria-modal>
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative bg-card border-t border-line rounded-t-3xl max-h-[88vh] overflow-y-auto pb-safe max-w-xl w-full mx-auto">
        <div className="sticky top-0 bg-card pt-3 pb-2 px-4 z-10">
          <div className="mx-auto w-10 h-1.5 rounded-full bg-line mb-3" />
          {title && (
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">{title}</h3>
              <button onClick={onClose} className="w-11 h-11 -mr-2 rounded-full text-xl active:bg-card2" aria-label="Close">✕</button>
            </div>
          )}
        </div>
        <div className="px-4 pb-6 space-y-4">{children}</div>
      </div>
    </div>
  );
}

export function Stat({ label, value, unit }: { label: string; value: ReactNode; unit?: string }) {
  return (
    <div className="rounded-2xl bg-card border border-line p-3">
      <div className="text-[11px] uppercase tracking-wider text-muted">{label}</div>
      <div className="text-2xl font-black tabular mt-0.5">
        {value}
        {unit && <span className="text-sm font-semibold text-muted ml-1">{unit}</span>}
      </div>
    </div>
  );
}

export function NumberPad({ value, onChange, max = 10, min = 0, colorFor }: { value: number; onChange: (n: number) => void; max?: number; min?: number; colorFor?: (n: number) => string }) {
  return (
    <div className="grid grid-cols-6 gap-2">
      {Array.from({ length: max - min + 1 }, (_, i) => i + min).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className={cx(
            'min-h-12 rounded-xl text-lg font-bold tabular border transition',
            n === value ? (colorFor?.(n) ?? 'bg-accent text-ink border-accent') : 'bg-card2 border-line text-zinc-300',
          )}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

export const severityColor = (n: number) =>
  n >= 6 ? 'bg-bad text-white border-bad' : n >= 3 ? 'bg-warn text-ink border-warn' : n >= 1 ? 'bg-accent text-ink border-accent' : 'bg-zinc-600 text-white border-zinc-500';

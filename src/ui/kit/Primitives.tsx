import type { ReactNode } from 'react';

/** Soporte de la tarjeta: TabernaOS (por defecto), pizarra con tiza o papel de comanda. */
export type CardSkin = 'os' | 'pizarra' | 'comanda';

export function Card({
  title,
  right,
  children,
  className = '',
  bodyClass = '',
  id,
  skin = 'os',
  tuto,
}: {
  title?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClass?: string;
  id?: string;
  skin?: CardSkin;
  /** `data-tuto` de la cabecera, para que el foco de Manolo la señale */
  tuto?: string;
}) {
  const base = skin === 'os' ? 'card' : skin;
  return (
    <section id={id} className={`${base} flex min-w-0 flex-col ${className}`}>
      {(title || right) && (
        <header data-tuto={tuto} className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
          <h2 className="pixel flex min-w-0 items-center gap-2 text-[10px] uppercase leading-[16px] tracking-[0.06em] text-ink-3">{title}</h2>
          {right}
        </header>
      )}
      <div className={`min-w-0 ${bodyClass || 'p-3'}`}>{children}</div>
    </section>
  );
}

export function Badge({ children, tone = 'muted', className = '' }: { children: ReactNode; tone?: 'muted' | 'gold' | 'olive' | 'bad' | 'new'; className?: string }) {
  const t = {
    muted: 'border-line-2 text-ink-3',
    gold: 'border-gold-2/60 text-gold bg-gold-3/40',
    olive: 'border-olive-2/70 text-olive bg-olive-3/40',
    bad: 'border-bad/50 text-bad bg-bad-2/40',
    new: 'border-gold/70 text-gold bg-gold-3/50 animate-glow',
  }[tone];
  return <span className={`pixel inline-flex shrink-0 items-center whitespace-nowrap rounded-[3px] border px-1 py-px text-[9px] uppercase leading-none ${t} ${className}`}>{children}</span>;
}

export { Tip, TIP_MARK } from './Tip';

export function Segmented<T extends string | number>({ value, options, onChange, nombre }: { /** para el lector de pantalla */ nombre: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={nombre} className="inline-flex rounded-[5px] border border-line bg-bg-2 p-[2px]">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`press toque min-h-6 rounded-[3px] px-2 py-[3px] text-[11px] pointer-coarse:min-h-8 pointer-coarse:min-w-11 font-medium ${o.value === value ? 'bg-surface-3 text-ink shadow-[inset_0_0_0_1px_var(--color-line-2)]' : 'text-ink-3 hover:text-ink-2'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Stat({ label, value, sub }: { label: ReactNode; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] text-ink-3">{label}</div>
      <div className="num truncate text-[14px] font-semibold text-ink">{value}</div>
      {sub && <div className="text-[11px] text-ink-4">{sub}</div>}
    </div>
  );
}

export function Stars({ value }: { value: number }) {
  return (
    <span role="img" className="inline-flex gap-[2px]" aria-label={`${value.toFixed(1)} de 5`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const f = Math.max(0, Math.min(1, value - i));
        return (
          <span key={i} className="relative inline-block h-[9px] w-[9px] bg-line-2" style={{ clipPath: STAR }}>
            <span className="absolute inset-y-0 left-0 bg-gold transition-[width] duration-500" style={{ width: `${f * 100}%` }} />
          </span>
        );
      })}
    </span>
  );
}
const STAR = 'polygon(50% 0%, 62% 35%, 100% 38%, 70% 60%, 80% 100%, 50% 78%, 20% 100%, 30% 60%, 0% 38%, 38% 35%)';

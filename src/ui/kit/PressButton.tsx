import { forwardRef, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { burstAt, pulse, PALETTES } from './fx';
import { efecto } from '../../audio/sintes';

type Variant = 'buy' | 'ghost' | 'gold' | 'olive' | 'danger';

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  /** devuelve true si la acción salió bien (dispara el feedback de compra) */
  onPress: (el: HTMLButtonElement) => boolean | void;
  variant?: Variant;
  affordable?: boolean;
  particles?: boolean;
  children: ReactNode;
}

const STYLES: Record<Variant, string> = {
  buy: 'border-line-2 bg-surface-3 text-ink hover:border-olive-2',
  ghost: 'border-line bg-transparent text-ink-2 hover:bg-surface-2 hover:text-ink',
  gold: 'border-gold-2/70 bg-gold-3/60 text-gold hover:bg-gold-3',
  olive: 'border-olive-2 bg-olive-3/70 text-ink hover:bg-olive-3',
  danger: 'border-bad/50 bg-bad-2/50 text-bad hover:bg-bad-2',
};

export const PressButton = forwardRef<HTMLButtonElement, Props>(function PressButton(
  { onPress, variant = 'buy', affordable = true, particles = false, className = '', children, disabled, ...rest },
  fwd,
) {
  const local = useRef<HTMLButtonElement | null>(null);
  return (
    <button
      {...rest}
      ref={(el) => {
        local.current = el;
        if (typeof fwd === 'function') fwd(el);
        else if (fwd) fwd.current = el;
      }}
      disabled={disabled}
      onClick={() => {
        const el = local.current!;
        const ok = onPress(el);
        // el clic se calla solo si la acción ya ha sonado (una compra, por ejemplo)
        efecto(ok === false ? 'nope' : 'clic');
        if (ok === false) pulse(el, 'animate-nudge');
        else if (ok === true) {
          pulse(el, 'buy-flash');
          if (particles) burstAt(el, { count: 10, colors: PALETTES.oro, up: 120, spread: 90 });
        }
      }}
      className={`press press-3d toque rounded-[5px] border px-2 py-1 text-[12px] font-medium disabled:cursor-not-allowed disabled:opacity-40 ${STYLES[variant]} ${
        affordable ? '' : '!border-line !bg-transparent !text-ink-3 saturate-50'
      } ${className}`}
    >
      {children}
    </button>
  );
});

import { useEffect, useRef } from 'react';

interface Props {
  value: number;
  format: (n: number) => string;
  className?: string;
  /** destello dorado cuando sube de golpe (no en el goteo normal) */
  flashOnJump?: boolean;
  /** constante de tiempo del suavizado (ms) */
  tau?: number;
}

/**
 * Número que rueda suave hacia su valor. Escribe directamente en el DOM (rAF),
 * así la caja "corre" a 60 fps aunque React solo pinte a 5 Hz.
 * Para saltos enormes interpola en escala logarítmica: 1.000 → 1 M se ve rodar, no saltar.
 */
export function AnimatedNumber({ value, format, className = '', flashOnJump = false, tau = 220 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const target = useRef(value);
  const raf = useRef(0);
  const last = useRef(0);

  useEffect(() => {
    const prev = target.current;
    target.current = value;
    const el = ref.current;
    if (flashOnJump && el && value > prev * 1.03 + 0.5) {
      el.animate(
        [{ color: '#e3c06a', textShadow: '0 0 12px rgba(201,162,74,.35)' }, { color: 'inherit', textShadow: '0 0 0 rgba(0,0,0,0)' }],
        { duration: 950, easing: 'ease-out' },
      );
    }
    if (!raf.current) {
      last.current = performance.now();
      raf.current = requestAnimationFrame(step);
    }
    function step(t: number) {
      const dt = t - last.current;
      last.current = t;
      const a = shown.current;
      const b = target.current;
      const k = 1 - Math.exp(-dt / tau);
      let next: number;
      if (a > 0 && b > 0 && (b / a > 20 || a / b > 20)) next = Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * k);
      else next = a + (b - a) * k;
      if (Math.abs(next - b) <= Math.max(1e-3, Math.abs(b) * 1e-5)) next = b;
      shown.current = next;
      if (ref.current) ref.current.textContent = format(next);
      if (next !== b) raf.current = requestAnimationFrame(step);
      else raf.current = 0;
    }
  }, [value, format, flashOnJump, tau]);

  // Al desmontar (o en el doble montaje de StrictMode) se cancela y se olvida el rAF:
  // si no, raf.current se queda "ocupado" y el número no vuelve a moverse nunca.
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    },
    [],
  );

  return (
    <span ref={ref} className={`num ${className}`}>
      {format(shown.current)}
    </span>
  );
}

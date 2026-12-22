import { useEffect, useRef, useState } from 'react';

interface Props {
  value: number; // 0..1
  tone?: 'olive' | 'gold' | 'beer' | 'bad' | 'ink';
  segmented?: boolean;
  height?: number;
  marker?: number; // 0..1, una marca (p. ej. el 51 %)
  className?: string;
  smooth?: boolean;
  /** nº fijo de segmentos; si no, ~1 cada 9 px de ancho */
  segments?: number;
}

const TONE: Record<NonNullable<Props['tone']>, string> = {
  olive: 'bg-olive',
  gold: 'bg-gold',
  beer: 'bg-beer',
  bad: 'bg-bad',
  ink: 'bg-ink-2',
};

const SEG_PX = 9;
const MIN_SEGS = 6;
const MAX_SEGS = 40;

/**
 * Barra de progreso. En modo segmentado son N celdas idénticas (rejilla 1fr):
 * las completas van llenas y solo la de cabeza se rellena poco a poco, así nunca
 * hay trozos desiguales ni segmentos deformados.
 */
export function ProgressBar({ value, tone = 'olive', segmented = true, height = 6, marker, className = '', smooth = true, segments }: Props) {
  const v = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  const ref = useRef<HTMLDivElement>(null);
  const [auto, setAuto] = useState(segments ?? 16);
  const seg = segmented && height > 3;

  useEffect(() => {
    if (!seg || segments || !ref.current) return;
    const el = ref.current;
    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) setAuto(Math.max(MIN_SEGS, Math.min(MAX_SEGS, Math.round(w / SEG_PX))));
    };
    // el observador ya avisa al empezar: medir aquí a mano forzaría el layout de toda la página
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [seg, segments]);

  const transition = smooth ? 'width 360ms cubic-bezier(.2,.8,.2,1)' : undefined;

  if (!seg) {
    return (
      <div ref={ref} className={`relative w-full overflow-hidden rounded-[2px] bg-line/80 ${className}`} style={{ height }}>
        <div className={`absolute inset-y-0 left-0 ${TONE[tone]}`} style={{ width: `${v * 100}%`, transition }} />
        {marker !== undefined && <div className="absolute inset-y-0 w-px bg-gold/90" style={{ left: `${marker * 100}%` }} />}
      </div>
    );
  }

  const n = segments ?? auto;
  const filled = v * n;
  return (
    <div ref={ref} className={`relative w-full ${className}`} style={{ height }}>
      <div className="grid h-full w-full gap-px" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {Array.from({ length: n }, (_, i) => {
          const f = Math.max(0, Math.min(1, filled - i));
          return (
            <div key={i} className="relative overflow-hidden rounded-[1px] bg-line/80">
              <div className={`absolute inset-y-0 left-0 ${TONE[tone]}`} style={{ width: `${f * 100}%`, transition }} />
            </div>
          );
        })}
      </div>
      {marker !== undefined && (
        <div className="absolute -inset-y-px w-px bg-gold/90 shadow-[0_0_4px_rgba(201,162,74,.6)]" style={{ left: `${marker * 100}%` }} />
      )}
    </div>
  );
}

// Gráficas SVG mínimas: sparkline, área y barras. Sin librerías.
import { useId } from 'react';

function path(points: number[], w: number, h: number, pad = 1) {
  if (points.length < 2) return '';
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  return points
    .map((v, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - pad - ((v - min) / span) * (h - pad * 2);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function Sparkline({ data, width = 64, height = 18, color = 'var(--color-olive)' }: { data: number[]; width?: number; height?: number; color?: string }) {
  const id = useId();
  if (data.length < 2) return <svg width={width} height={height} />;
  const d = path(data, width, height, 2);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.25" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${width},${height} L0,${height} Z`} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

interface Series {
  data: number[];
  color: string;
  label: string;
}

/** Área con varias series y escala común; ejes mínimos. */
export function AreaChart({ series, height = 120, format, xLabels }: { series: Series[]; height?: number; format: (n: number) => string; xLabels?: [string, string] }) {
  const id = useId();
  const W = 600;
  const all = series.flatMap((s) => s.data);
  const max = Math.max(1e-9, ...all);
  const min = Math.min(0, ...all);
  const span = max - min || 1;
  const n = Math.max(...series.map((s) => s.data.length));
  const toY = (v: number) => height - 4 - ((v - min) / span) * (height - 12);
  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" className="block h-full w-full" style={{ height }}>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={W} y1={toY(min + span * f)} y2={toY(min + span * f)} stroke="var(--color-line)" strokeDasharray="2 4" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
        {series.map((s, si) => {
          if (s.data.length < 2) return null;
          const pts = s.data.map((v, i) => `${((i / (n - 1)) * W).toFixed(1)},${toY(v).toFixed(1)}`);
          const line = `M${pts.join(' L')}`;
          return (
            <g key={si}>
              <defs>
                <linearGradient id={`${id}-${si}`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor={s.color} stopOpacity="0.22" />
                  <stop offset="1" stopColor={s.color} stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={`${line} L${W},${height} L0,${height} Z`} fill={`url(#${id}-${si})`} />
              <path d={line} fill="none" stroke={s.color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </g>
          );
        })}
      </svg>
      <div className="pointer-events-none absolute left-1 top-0 num rounded-[3px] bg-surface/80 px-1 text-[11px] text-ink-3">máx. {format(max)}</div>
      {xLabels && (
        <div className="mt-1 flex justify-between text-[11px] text-ink-4">
          <span>{xLabels[0]}</span>
          <span>{xLabels[1]}</span>
        </div>
      )}
      <div className="mt-1 flex flex-wrap gap-3">
        {series.map((s) => (
          <span key={s.label} className="flex items-center gap-1.5 text-[11px] text-ink-3">
            <span className="inline-block h-[3px] w-3 rounded-full" style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Columnas pequeñas (p. ej. beneficio por jornada). */
export function Columns({ data, height = 56, color = 'var(--color-gold-2)', highlightLast = true }: { data: number[]; height?: number; color?: string; highlightLast?: boolean }) {
  const max = Math.max(1e-9, ...data);
  return (
    <div className="flex items-end gap-[2px]" style={{ height }}>
      {data.map((v, i) => (
        <div
          key={i}
          className="flex-1 rounded-t-[1px] transition-[height] duration-500"
          style={{
            height: `${Math.max(2, (v / max) * 100)}%`,
            background: highlightLast && i === data.length - 1 ? 'var(--color-gold)' : color,
            opacity: highlightLast && i === data.length - 1 ? 1 : 0.55 + (0.35 * i) / Math.max(1, data.length),
          }}
        />
      ))}
    </div>
  );
}

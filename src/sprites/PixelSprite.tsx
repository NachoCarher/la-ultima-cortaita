import { memo } from 'react';
import { PALETTE } from './palette';
import { NO_CENTER, SPRITES } from './sprites';

// Convierte cada sprite a rects agrupados por tramos de color (una sola vez)
// y calcula el desplazamiento que centra ópticamente el dibujo en su caja 16×16.
interface Built {
  rects: { x: number; y: number; w: number; fill: string }[];
  ox: number;
  oy: number;
}
const cache = new Map<string, Built>();

function build(name: string): Built {
  const hit = cache.get(name);
  if (hit) return hit;
  const rows = SPRITES[name] ?? SPRITES.lock;
  const out: Built['rects'] = [];
  rows.forEach((r, y) => {
    let x = 0;
    while (x < r.length) {
      const ch = r[x];
      if (ch === '.' || !PALETTE[ch]) {
        x++;
        continue;
      }
      let w = 1;
      while (x + w < r.length && r[x + w] === ch) w++;
      out.push({ x, y, w, fill: PALETTE[ch] });
      x += w;
    }
  });
  let ox = 0;
  let oy = 0;
  if (out.length && !NO_CENTER.has(name)) {
    const minX = Math.min(...out.map((r) => r.x));
    const maxX = Math.max(...out.map((r) => r.x + r.w)) - 1;
    const minY = Math.min(...out.map((r) => r.y));
    const maxY = Math.max(...out.map((r) => r.y));
    // Centro en píxeles enteros: así la rejilla pixel no se emborrona
    ox = Math.round(minX - (16 - (maxX - minX + 1)) / 2);
    oy = Math.round(minY - (16 - (maxY - minY + 1)) / 2);
  }
  const built = { rects: out, ox, oy };
  cache.set(name, built);
  return built;
}

interface Props {
  name: string;
  size?: number;
  className?: string;
  title?: string;
  muted?: boolean;
}

export const PixelSprite = memo(function PixelSprite({ name, size = 16, className = '', title, muted }: Props) {
  const { rects, ox, oy } = build(name);
  return (
    <svg
      viewBox={`${ox} ${oy} 16 16`}
      width={size}
      height={size}
      className={`crisp block shrink-0 ${muted ? 'opacity-35 grayscale' : ''} ${className}`}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
    >
      {title && <title>{title}</title>}
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
      ))}
    </svg>
  );
});

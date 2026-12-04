// Sprites de texto → lienzos a resolución nativa (1 carácter = 1 píxel), cacheados.
import { hexToRgb } from './pal';

export type Pal = Record<string, string>;
export interface Baked {
  c: HTMLCanvasElement;
  w: number;
  h: number;
}

const cache = new Map<string, Baked>();
const rgbCache = new Map<string, [number, number, number]>();

function rgb(hex: string) {
  let v = rgbCache.get(hex);
  if (!v) {
    v = hexToRgb(hex);
    rgbCache.set(hex, v);
  }
  return v;
}

/** Hornea un sprite. `key` identifica el dibujo; `flip` lo voltea en horizontal. */
export function bake(key: string, rows: string[], pal: Pal, flip = false): Baked {
  const k = flip ? `${key}|f` : key;
  const hit = cache.get(k);
  if (hit) return hit;
  const h = rows.length;
  const w = Math.max(0, ...rows.map((r) => r.length));
  const c = document.createElement('canvas');
  c.width = Math.max(1, w);
  c.height = Math.max(1, h);
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(c.width, c.height);
  for (let y = 0; y < h; y++) {
    const r = rows[y];
    for (let x = 0; x < r.length; x++) {
      const ch = r[x];
      const hex = pal[ch];
      if (ch === '.' || !hex) continue;
      const [R, G, B] = rgb(hex);
      const px = flip ? w - 1 - x : x;
      const i = (y * c.width + px) * 4;
      img.data[i] = R;
      img.data[i + 1] = G;
      img.data[i + 2] = B;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const out = { c, w, h };
  cache.set(k, out);
  return out;
}

/** Utilidad para editar rejillas de texto. */
export class Grid {
  g: string[][];
  constructor(rows: string[]) {
    this.g = rows.map((r) => r.split(''));
  }
  set(r: number, c: number, ch: string) {
    if (r >= 0 && r < this.g.length && c >= 0 && c < this.g[r].length) this.g[r][c] = ch;
  }
  row(r: number, from: number, text: string) {
    for (let i = 0; i < text.length; i++) if (text[i] !== '_') this.set(r, from + i, text[i]);
  }
  get(r: number, c: number) {
    return this.g[r]?.[c];
  }
  map(f: (ch: string, r: number, c: number) => string) {
    this.g = this.g.map((row, r) => row.map((ch, c) => f(ch, r, c)));
    return this;
  }
  rows() {
    return this.g.map((r) => r.join(''));
  }
}

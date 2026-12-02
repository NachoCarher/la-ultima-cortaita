// Efectos imperativos ligeros: números flotantes, partículas pixel, chips que vuelan.
// Todo con Web Animations API y un canvas; sin dependencias.

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

let layer: HTMLDivElement | null = null;
function getLayer() {
  if (layer) return layer;
  layer = document.createElement('div');
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:60;overflow:hidden;';
  document.body.appendChild(layer);
  return layer;
}

export type FloatVariant = 'money' | 'gold' | 'muted' | 'bad' | 'rate';

const FLOAT_COLOR: Record<FloatVariant, string> = {
  money: '#ece4d0',
  gold: '#e3c06a',
  muted: '#9a9584',
  bad: '#c9805f',
  rate: '#b5c77a',
};

export interface FloatOpts {
  dx?: number;
  dy?: number;
  size?: number;
  /** ms en pantalla (por defecto 1400) */
  duration?: number;
  /** cuánto sube en px (por defecto 22) */
  rise?: number;
}

/**
 * Número flotante: aparece con un pequeño salto, se queda quieto y legible
 * buena parte del tiempo y luego sube y se desvanece.
 */
export function floatText(x: number, y: number, text: string, variant: FloatVariant = 'money', opts: FloatOpts = {}) {
  if (typeof document === 'undefined') return;
  const size = opts.size ?? 12;
  const duration = reduced() ? 900 : (opts.duration ?? 1400);
  const rise = opts.rise ?? 22;
  const el = document.createElement('div');
  el.textContent = text;
  el.className = 'pixel num';
  el.style.cssText = `position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%);font-size:${size}px;color:${FLOAT_COLOR[variant]};white-space:nowrap;text-shadow:0 1px 0 rgba(0,0,0,.75),0 0 6px rgba(0,0,0,.45);will-change:transform,opacity;`;
  getLayer().appendChild(el);
  const drift = (Math.random() - 0.5) * 10;
  const anim = el.animate(
    [
      { transform: 'translate(-50%,-50%) translateY(4px) scale(.9)', opacity: 0, offset: 0 },
      { transform: 'translate(-50%,-50%) translateY(-4px) scale(1.04)', opacity: 1, offset: 0.1 },
      { transform: 'translate(-50%,-50%) translateY(-6px) scale(1)', opacity: 1, offset: 0.18 },
      // meseta: quieto y legible
      { transform: 'translate(-50%,-50%) translateY(-8px) scale(1)', opacity: 1, offset: 0.72 },
      { transform: `translate(-50%,-50%) translate(${drift}px,${-8 - rise}px) scale(.98)`, opacity: 0, offset: 1 },
    ],
    { duration, easing: 'cubic-bezier(.25,.7,.3,1)' },
  );
  anim.onfinish = () => el.remove();
}

export function floatAt(el: Element | null, text: string, variant: FloatVariant = 'money', opts: FloatOpts = {}) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  floatText(r.left + r.width / 2 + (opts.dx ?? 0), r.top + r.height / 2 + (opts.dy ?? 0), text, variant, opts);
}

/** Chip que vuela desde un elemento hasta otro (p. ej. del botón al KPI de €/s). */
export function flyChip(from: Element | null, toSelector: string, text: string, onArrive?: (to: Element | null) => void) {
  if (!from || typeof document === 'undefined') return;
  const to = document.querySelector(toSelector);
  const a = from.getBoundingClientRect();
  const el = document.createElement('div');
  el.textContent = text;
  el.className = 'pixel num';
  el.style.cssText = `position:absolute;left:${a.left + a.width / 2}px;top:${a.top + a.height / 2}px;transform:translate(-50%,-50%);font-size:11px;padding:2px 6px;border-radius:3px;background:#2a2e25;border:1px solid #6b7a3e;color:#c3d488;white-space:nowrap;will-change:transform,opacity;`;
  getLayer().appendChild(el);
  if (!to || reduced()) {
    const an = el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%,-90%)' }], { duration: 700, easing: 'ease-out' });
    an.onfinish = () => {
      el.remove();
      onArrive?.(to);
    };
    return;
  }
  const b = to.getBoundingClientRect();
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const anim = el.animate(
    [
      { transform: 'translate(-50%,-50%) scale(.8)', opacity: 0 },
      { transform: 'translate(-50%,-50%) translateY(-10px) scale(1)', opacity: 1, offset: 0.2 },
      { transform: `translate(-50%,-50%) translate(${dx * 0.5}px, ${dy * 0.5 - 30}px) scale(.95)`, opacity: 1, offset: 0.6 },
      { transform: `translate(-50%,-50%) translate(${dx}px, ${dy}px) scale(.6)`, opacity: 0 },
    ],
    { duration: 760, easing: 'cubic-bezier(.45,.05,.3,1)' },
  );
  anim.onfinish = () => {
    el.remove();
    pulse(to as HTMLElement, 'kpi-pulse');
    onArrive?.(to);
  };
}

/** Añade una clase de animación y la quita al terminar (reiniciable). */
export function pulse(el: HTMLElement | null, cls: string) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth; // reinicia la animación
  el.classList.add(cls);
  const done = () => {
    el.classList.remove(cls);
    el.removeEventListener('animationend', done);
  };
  el.addEventListener('animationend', done);
}

// ───────── Partículas pixel ─────────
interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
}

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let parts: P[] = [];
let raf = 0;
let last = 0;

function ensureCanvas() {
  if (canvas) return;
  canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:59;';
  document.body.appendChild(canvas);
  ctx = canvas.getContext('2d');
  const resize = () => {
    const dpr = window.devicePixelRatio || 1;
    canvas!.width = window.innerWidth * dpr;
    canvas!.height = window.innerHeight * dpr;
    canvas!.style.width = `${window.innerWidth}px`;
    canvas!.style.height = `${window.innerHeight}px`;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.imageSmoothingEnabled = false;
  };
  resize();
  window.addEventListener('resize', resize);
}

function step(t: number) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
  last = t;
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  parts = parts.filter((p) => (p.life += dt) < p.max);
  for (const p of parts) {
    p.vy += 420 * dt;
    p.vx *= 0.985;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const k = 1 - p.life / p.max;
    ctx.globalAlpha = Math.min(1, k * 1.6);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }
  ctx.globalAlpha = 1;
  if (parts.length) raf = requestAnimationFrame(step);
  else raf = 0;
}

export const PALETTES = {
  espuma: ['#f6f0e0', '#ece4d0', '#e3c06a', '#d9a441'],
  oro: ['#e3c06a', '#c9a24a', '#f3ecd9', '#a8863a'],
  oliva: ['#b5c77a', '#8a9a55', '#ece4d0', '#c9a24a'],
};

/** Ráfaga discreta de píxeles cuadrados con gravedad. */
export function burst(x: number, y: number, opts: { count?: number; colors?: string[]; spread?: number; up?: number } = {}) {
  if (typeof document === 'undefined' || reduced()) return;
  ensureCanvas();
  const n = opts.count ?? 14;
  const colors = opts.colors ?? PALETTES.espuma;
  const spread = opts.spread ?? 110;
  const up = opts.up ?? 170;
  for (let i = 0; i < n; i++) {
    parts.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 4,
      vx: (Math.random() - 0.5) * spread,
      vy: -up * (0.45 + Math.random() * 0.7),
      life: 0,
      max: 0.55 + Math.random() * 0.4,
      size: Math.random() < 0.3 ? 3 : 2,
      color: colors[(Math.random() * colors.length) | 0],
    });
  }
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(step);
  }
}

export function burstAt(el: Element | null, opts?: Parameters<typeof burst>[2]) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, opts);
}

// ───────── Avisos junto a la caja ─────────
let cajaBusyUntil = 0;

/**
 * "+X €" justo debajo del saldo de caja, quieto el tiempo justo para leerlo.
 * `soft` = goteo de fondo: se salta si hay un aviso importante en pantalla.
 */
export function cajaFloat(text: string, variant: FloatVariant = 'gold', soft = false) {
  if (typeof document === 'undefined') return;
  const now = performance.now();
  if (soft && now < cajaBusyUntil) return;
  const el = document.getElementById('kpi-caja');
  if (!el) return;
  const r = el.getBoundingClientRect();
  const duration = soft ? 2000 : 1700;
  if (!soft) cajaBusyUntil = now + duration;
  floatText(r.left + r.width / 2, r.bottom + 12, text, variant, { size: soft ? 11 : 13, duration, rise: 6 });
}

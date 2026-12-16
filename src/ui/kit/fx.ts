// Efectos imperativos ligeros: números flotantes, partículas pixel, chips que vuelan.
// Todo con Web Animations API y un canvas; sin dependencias.

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

let layer: HTMLDivElement | null = null;
function getLayer() {
  if (layer) return layer;
  layer = document.createElement('div');
  // por encima del vaso grande del grifo (z 70) y del foco del tutorial (z 60): el dinero tiene que verse
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:75;overflow:hidden;';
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
  // que no se salga por los lados: el texto va centrado en x, así que se mueve x hasta que quepa
  const half = el.offsetWidth / 2 + 8;
  const vw = document.documentElement.clientWidth;
  el.style.left = `${Math.min(Math.max(x, half), Math.max(half, vw - half))}px`;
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
  // el primero que se vea: algunos KPI salen dos veces (la tira plegada y las tarjetas)
  const to = [...document.querySelectorAll(toSelector)].find((e) => e.getClientRects().length > 0) ?? null;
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

/**
 * #53: entrada de un aviso en PC: llega deslizando desde la derecha con un pequeño rebote y luego
 * lanza dos ondas de su color hacia fuera, para que se note que ha salido. Nada con movimiento reducido.
 */
export function entradaAviso(el: HTMLElement | null) {
  if (!el || reduced() || !el.animate) return;
  const c = getComputedStyle(el).getPropertyValue('--aviso-c').trim() || 'rgb(201 162 74)';
  el.animate(
    [
      { transform: 'translateX(115%)', opacity: 0 },
      { transform: 'translateX(-12px)', opacity: 1, offset: 0.65 },
      { transform: 'translateX(4px)', offset: 0.85 },
      { transform: 'translateX(0)', opacity: 1 },
    ],
    { duration: 520, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
  );
  el.animate(
    [
      { outline: `2px solid ${c}`, outlineOffset: '0px' },
      { outline: '2px solid transparent', outlineOffset: '10px' },
    ],
    { duration: 750, delay: 480, iterations: 2, easing: 'ease-out' },
  );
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
  /** gravedad propia (px/s²); el confeti cae flotando */
  grav?: number;
  wob?: number;
}

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let parts: P[] = [];
let raf = 0;
let last = 0;

function ensureCanvas() {
  if (canvas) return;
  canvas = document.createElement('canvas');
  // por encima de la ventana del vaso (z 70), por debajo de los números flotantes (z 75)
  canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:74;';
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
    p.vy += (p.grav ?? 420) * dt;
    p.vx *= 0.985;
    if (p.wob) p.vx += Math.sin((p.life + p.wob) * 7) * 40 * dt;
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
  /** cristales de un vaso roto */
  cristal: ['#e9f1ee', '#c7d8d3', '#9fb7b1', '#f6f0e0', '#d9a441'],
};

/**
 * Ráfaga discreta de píxeles cuadrados con gravedad.
 * `width`: ancho de la boca de donde salen (px); `size`: píxeles más gordos (×); `life`: duran más (×).
 */
export function burst(
  x: number,
  y: number,
  opts: { count?: number; colors?: string[]; spread?: number; up?: number; width?: number; size?: number; life?: number } = {},
) {
  if (typeof document === 'undefined' || reduced()) return;
  ensureCanvas();
  const n = opts.count ?? 14;
  const colors = opts.colors ?? PALETTES.espuma;
  const spread = opts.spread ?? 110;
  const up = opts.up ?? 170;
  const width = opts.width ?? 6;
  const big = opts.size ?? 1;
  const life = opts.life ?? 1;
  for (let i = 0; i < n; i++) {
    parts.push({
      x: x + (Math.random() - 0.5) * width,
      y: y + (Math.random() - 0.5) * 4,
      vx: (Math.random() - 0.5) * spread,
      vy: -up * (0.45 + Math.random() * 0.7),
      life: 0,
      max: (0.55 + Math.random() * 0.4) * life,
      size: Math.round((Math.random() < 0.3 ? 3 : 2) * big),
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

// ───────── Juice de hitos ─────────

const COIN = ['.kkk.', 'kYYGk', 'kYiGk', 'kYGjk', '.kkk.'];
const COIN_PAL: Record<string, string> = { k: '#5a3f12', Y: '#ecc76c', G: '#c9a24a', j: '#8a6a2c', i: '#fff6dc' };
let coinUrl = '';
function coinImage() {
  if (coinUrl) return coinUrl;
  let rects = '';
  COIN.forEach((r, y) => [...r].forEach((c, x) => c !== '.' && (rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${COIN_PAL[c]}"/>`)));
  coinUrl = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 5 5" shape-rendering="crispEdges">${rects}</svg>`)}")`;
  return coinUrl;
}

/** Monedas que salen de la caja y caen en lo que acabas de comprar. */
export function coinsTo(target: Element | null, count = 4, fromSelector = '#kpi-caja') {
  if (!target || typeof document === 'undefined' || reduced()) return;
  const from = document.querySelector(fromSelector);
  if (!from) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const sx = a.left + a.width / 2;
  const sy = a.top + a.height / 2;
  const dx = b.left + b.width / 2 - sx;
  const dy = b.top + b.height / 2 - sy;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.style.cssText = `position:absolute;left:${sx}px;top:${sy}px;width:15px;height:15px;margin:-7px 0 0 -7px;background:${coinImage()} center/100% 100% no-repeat;image-rendering:pixelated;will-change:transform,opacity;`;
    getLayer().appendChild(el);
    const jx = (Math.random() - 0.5) * 26;
    const arc = -40 - Math.random() * 40;
    const anim = el.animate(
      [
        { transform: 'translate(0,0) scale(.6)', opacity: 0 },
        { transform: `translate(${jx * 0.4}px, -10px) scale(1)`, opacity: 1, offset: 0.12 },
        { transform: `translate(${dx * 0.5 + jx}px, ${dy * 0.5 + arc}px) scale(1)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx + jx * 0.3}px, ${dy}px) scale(.7)`, opacity: 0 },
      ],
      { duration: 620 + i * 70, delay: i * 55, easing: 'cubic-bezier(.4,.1,.4,1)', fill: 'backwards' },
    );
    anim.onfinish = () => el.remove();
  }
}

/** Sello de tiza "¡NUEVO!" estampado sobre un elemento (se va solo). */
export function stamp(el: Element | null, text = '¡Nuevo!') {
  if (!el || typeof document === 'undefined') return;
  const host = el as HTMLElement;
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const s = document.createElement('span');
  s.className = 'sello';
  s.textContent = text;
  s.style.right = '8px';
  s.style.top = '-6px';
  host.appendChild(s);
  setTimeout(() => s.remove(), reduced() ? 1800 : 2700);
}

/** Confeti pixel para los hitos gordos, cayendo desde arriba. */
let confettiUntil = 0;
export function confetti(count = 70) {
  if (typeof document === 'undefined' || reduced()) return;
  // si ya está cayendo (p. ej. varios logros de golpe al cargar), no se apila
  const now = performance.now();
  if (now < confettiUntil) return;
  confettiUntil = now + 1800;
  ensureCanvas();
  const colors = ['#c4432f', '#2e7d4f', '#ecc76c', '#f3ecd9', '#6f9fc8', '#d9a441'];
  const w = window.innerWidth;
  for (let i = 0; i < count; i++) {
    parts.push({
      x: Math.random() * w,
      y: -10 - Math.random() * 80,
      vx: (Math.random() - 0.5) * 60,
      vy: 40 + Math.random() * 120,
      life: 0,
      max: 2.6 + Math.random() * 1.2,
      size: Math.random() < 0.4 ? 4 : 3,
      color: colors[(Math.random() * colors.length) | 0],
      grav: 60,
      wob: Math.random() * 6,
    });
  }
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(step);
  }
}

/** Sacudida suave de toda la pantalla. */
export function shake() {
  if (typeof document === 'undefined' || reduced()) return;
  pulse(document.getElementById('root'), 'shake');
}

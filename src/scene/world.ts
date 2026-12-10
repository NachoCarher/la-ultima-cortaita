// La cámara de la barra: composición, iluminación y vida de la escena.
// Todo es presentación: lee el estado del motor y nunca lo cambia.
import { PARROQUIANO_MAP } from '../content/parroquianos';
import { PRODUCT_MAP } from '../content/products';
import type { Calendar } from '../engine/calendar';
import { OPEN_HOUR, SERVICE_HOURS } from '../engine/calendar';
import { barLevel } from '../engine/level';
import { BARRIOS } from '../content/barrios';
import { GRACIAS, QUEJAS, REPERTORIO, VERA_GRABA, VERA_RESENA, VERA_SE_VA } from '../content/dialogos';
import { EMPUJONES } from '../content/upgrades';
import { cuadroLevels, isDerbiDay, twistLevel } from '../engine/twists';
import type { Estrellas, Flows, Franja, GameState, ProductId, SlideQuality } from '../engine/types';
import { bake, type Baked } from './bake';
import { sceneBus } from './bus';
import { AZULEJO, SP } from './pal';
import { frontSprite, lienzoDe, parroquianoCfg, personSprite, randomCfg, regularSprite, staffSprite, type Kind, type PersonCfg, type Pose, type StaffPose } from './people';
import { angryLine, chatCtx, NO_REPETIR, pickLine } from './chatter';
import { REGULAR_LOOK, regularFrame } from './regulars';
import { BARRIO_PICTURES, NAZARENO } from './pictures';
import { PALETTE } from '../sprites/palette';
import { SPRITES } from '../sprites/sprites';
import * as A from './props';

export const H = 100;
const FEET = 97; // fila de los pies (fila 23 del sprite)
export const PERSON_Y = FEET - 23;
const BAR_TOP = 88;
const BACK_TOP = 72;
const ZOCALO_TOP = 66;
const WALL_BASE = 90;
const STAFF_Y = BAR_TOP - 21;
const MEDALLON = ['.YGG.', 'YzhzG', 'GhhhG', 'GzhzG', '.jjj.'];
const GRIFO_X = 42;
const MACARENA = BARRIOS.findIndex((b) => b.id === 'macarena');
const WALK = 22; // px/s

// ───────── Utilidades ─────────
function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const tier = (lvl: number, steps: number[]) => steps.filter((s) => lvl >= s).length;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Jamones colgados en la barra: dos al abrir y uno más cada cinco niveles del bar, hasta seis. */
export function jamonesFor(level: number) {
  return Math.max(2, Math.min(6, 2 + Math.floor((level - 1) / 5)));
}

// ───────── Lo que se ve, derivado del estado ─────────
export interface Look {
  barrio: number;
  taps: number;
  tables: number;
  waiters: number;
  barman: boolean;
  encargado: boolean;
  kitchen: boolean;
  cook: boolean;
  fryer: boolean;
  cafetera: boolean;
  fridge: boolean;
  barrels: number;
  sign: boolean;
  altramuces: boolean;
  tele: boolean;
  terraza: boolean;
  feria: boolean;
  semanaSanta: boolean;
  caracoles: boolean;
  calor: boolean;
  navidad: boolean;
  invierno: boolean;
  derbi: boolean;
  /** el cuadro flamenco que actúa ahora en el tablao (Noche de cante, solo de noche): sprites */
  cuadro: string[];
  /** jamones colgados: de 2 a 6 según el nivel del bar */
  jamones: number;
  /** franja del día: cambia la calle que se ve por la puerta y la fuerza de las lámparas */
  franja: Franja;
  parroquianos: string[];
}

/** Quién sale al tablao: de noche, donde está la Noche de cante, los artistas contratados. */
function cuadroEnEscena(s: GameState, cal: Calendar): string[] {
  if (cal.franja !== 'noche' || !twistLevel(s, 'cante')) return [];
  const c = cuadroLevels(s);
  return [c.guitarrista && 'guitarra', c.cantaor && 'cantaor', c.bailaora && 'bailaora'].filter((x): x is string => !!x);
}

export function lookOf(s: GameState, cal: Calendar): Look {
  const u = s.upgrades;
  const ev = cal.events;
  const unlocked = Object.entries(s.parroquianos)
    .sort((a, b) => a[1] - b[1])
    .map(([id]) => id)
    .filter((id) => PARROQUIANO_MAP[id]);
  // Hasta cuatro a la vez: el primero siempre está; los demás se turnan por jornada.
  let shown = unlocked;
  if (unlocked.length > 4) {
    const rest = unlocked.slice(1);
    const off = cal.j % rest.length;
    shown = [unlocked[0], ...[0, 1, 2].map((i) => rest[(off + i * 3) % rest.length])];
    shown = [...new Set(shown)];
  }
  return {
    barrio: s.barrio,
    taps: Math.max(1, tier(u.grifos ?? 0, [1, 5, 15, 30])),
    tables: tier(u.mesas ?? 0, [1, 5, 15, 30]),
    waiters: tier(u.camareros ?? 0, [3, 12]),
    barman: (u.barman ?? 0) > 0,
    encargado: (u.encargado ?? 0) > 0,
    kitchen: (u.fogones ?? 0) > 0,
    cook: (u.cocineros ?? 0) > 0,
    fryer: (u.freidora ?? 0) > 0,
    cafetera: (u.cafetera ?? 0) > 0,
    fridge: (u.camara ?? 0) > 0,
    barrels: tier(u.barraPie ?? 0, [1, 10]),
    sign: (u.pizarra ?? 0) > 0,
    altramuces: (u.altramuces ?? 0) > 0,
    tele: (u.tele ?? 0) > 0,
    terraza: (u.terraza ?? 0) > 0,
    feria: ev.includes('feria') || (ev.includes('vela') && twistLevel(s, 'cante') > 0),
    semanaSanta: ev.includes('semanaSanta') || ev.includes('cuaresma'),
    caracoles: ev.includes('caracoles'),
    calor: ev.includes('verano') || ev.includes('agosto'),
    navidad: ev.includes('navidad'),
    invierno: ev.includes('invierno'),
    derbi: twistLevel(s, 'derbi') > 0 && isDerbiDay(cal),
    cuadro: cuadroEnEscena(s, cal),
    jamones: jamonesFor(barLevel(s.totalEarned).level),
    franja: cal.franja,
    parroquianos: shown,
  };
}

// ───────── Disposición según el ancho ─────────
interface Spot {
  x: number;
  kind: 'barra' | 'seat' | 'barrel';
  face: boolean; // true = mira a la izquierda
  table?: number;
  taken: number; // id del actor o 0
  regular?: boolean;
}
interface Layout {
  W: number;
  barEnd: number;
  doorX: number;
  tables: { x: number }[];
  barrels: { x: number }[];
  spots: Spot[];
  queue: number[];
  lamps: number[];
  staff: { id: string; x: number }[];
  register: number;
  cafetera: number;
  /** en el tablao, `n` es cuántos artistas caben */
  wall: { kind: 'clock' | 'pizarra' | 'pic' | 'cartel' | 'tablao'; x: number; y: number; n?: number }[];
  tele: number;
}

function layout(W: number, L: Look): Layout {
  const barEnd = Math.max(126, Math.min(240, Math.round(W * 0.55)));
  const doorX = W - 36;
  const tables: { x: number }[] = [];
  const barrels: { x: number }[] = [];
  const spots: Spot[] = [];
  // Barra: la esquina de Manolo y, pasado el grifo, un hueco cada 14 px
  spots.push({ x: 3, kind: 'barra', face: false, taken: 0, regular: true });
  for (let x = 68; x <= barEnd - 14; x += 14) spots.push({ x, kind: 'barra', face: false, taken: 0 });
  // Sitios fijos de parroquianos: la esquina y el final de la barra
  const barraSpots = spots.filter((s) => s.kind === 'barra');
  barraSpots.slice(-3).forEach((s) => (s.regular = true));
  // Mesas en la sala
  let x = barEnd + 10;
  const roomEnd = doorX - 18;
  for (let i = 0; i < L.tables && x + 28 <= roomEnd; i++) {
    tables.push({ x: x + 8 });
    spots.push({ x: x, kind: 'seat', face: false, table: tables.length - 1, taken: 0 });
    spots.push({ x: x + 17, kind: 'seat', face: true, table: tables.length - 1, taken: 0 });
    x += 34;
  }
  for (let i = 0; i < L.barrels && x + 26 <= roomEnd; i++) {
    barrels.push({ x: x + 8 });
    spots.push({ x: x - 2, kind: 'barrel', face: false, taken: 0 });
    spots.push({ x: x + 16, kind: 'barrel', face: true, taken: 0 });
    x += 32;
  }
  const queue = [0, 1, 2, 3].map((i) => doorX - 12 - i * 11).filter((q) => q > barEnd + 4);
  const lamps = [30, barEnd - 34, Math.round((barEnd + doorX) / 2)].filter((v, i, a) => a.indexOf(v) === i);
  const staff = [{ id: 'camarero', x: GRIFO_X - 14 }];
  if (L.barman) staff.push({ id: 'barman', x: Math.round(barEnd * 0.5) });
  if (L.encargado) staff.push({ id: 'encargado', x: barEnd - 52 });
  // Pared de la sala
  const wall: Layout['wall'] = [];
  // el reloj, encima de la puerta; el cartel de Semana Santa, sobre la cocina
  wall.push({ kind: 'clock', x: doorX + 11, y: 36 });
  if (L.semanaSanta) wall.push({ kind: 'cartel', x: 11, y: 20 });
  // pizarra y cuadro repartidos en la pared de la sala
  const wx0 = barEnd + 10;
  const wallEnd = doorX - 8;
  // de noche, con cuadro flamenco, el cuadro de la pared deja sitio al tablao
  const items: { kind: 'pizarra' | 'pic' | 'tablao'; w: number; y: number }[] = [
    { kind: 'pizarra', w: 26, y: 27 },
    L.cuadro.length ? { kind: 'tablao', w: tablaoW(L.cuadro.length), y: TABLAO_Y } : { kind: 'pic', w: 30, y: 26 },
  ];
  const free = wallEnd - wx0 - items.reduce((a, i) => a + i.w, 0);
  if (free >= 4) {
    const gap = Math.floor(free / (items.length + 1));
    let wx = wx0 + gap;
    for (const it of items) {
      wall.push({ kind: it.kind, x: wx, y: it.y, n: it.kind === 'tablao' ? L.cuadro.length : undefined });
      wx += it.w + gap;
    }
  } else if (L.cuadro.length && wallEnd - wx0 >= tablaoW(1)) {
    // no cabe todo: de noche manda el tablao (con los artistas que quepan)
    const n = Math.min(L.cuadro.length, Math.floor((wallEnd - wx0 - 7) / 15));
    wall.push({ kind: 'tablao', x: wx0 + Math.floor((wallEnd - wx0 - tablaoW(n)) / 2), y: TABLAO_Y, n });
  } else wall.push({ kind: 'pizarra', x: wx0 + Math.max(0, Math.floor((wallEnd - wx0 - 26) / 2)), y: 27 });
  return {
    W,
    barEnd,
    doorX,
    tables,
    barrels,
    spots,
    queue,
    lamps,
    staff,
    register: barEnd - 30,
    cafetera: GRIFO_X + 30,
    wall,
    tele: barEnd - 30,
  };
}

// ───────── Pintura ─────────
type Ctx = CanvasRenderingContext2D;
function rect(ctx: Ctx, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function px(ctx: Ctx, x: number, y: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 1, 1);
}
function spr(ctx: Ctx, b: Baked, x: number, y: number) {
  ctx.drawImage(b.c, Math.round(x), Math.round(y));
}
const sp = (key: string, rows: string[], flip = false) => bake(`s:${key}`, rows, SP, flip);

/** Mezcla dos colores hex (t = 0 → a, 1 → b). */
export function mix(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (sh: number) => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
}

function tile(pal: string[]) {
  const T = ['31000013', '11022011', '00211200', '02133120', '02133120', '00211200', '11022011', '31000013'];
  // azulejo viejo: algo apagado por los años y el humo de la freidora
  const age = (c: string, t: number) => mix(c, '#8f7652', t);
  const map: Record<string, string> = { '0': age(pal[3], 0.38), '1': age(pal[0], 0.22), '2': age(pal[1], 0.3), '3': age(pal[2], 0.25) };
  return T.map((r) => [...r].map((c) => map[c]));
}

function drawTiles(ctx: Ctx, x0: number, y0: number, w: number, h: number, pal: string[]) {
  const t = tile(pal);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px(ctx, x0 + x, y0 + y, t[y % 8][(x + x0) % 8]);
  // juntas: una línea de sombra cada 8 px
  ctx.globalAlpha = 0.18;
  for (let x = 0; x < w; x++) if ((x + x0) % 8 === 0) rect(ctx, x0 + x, y0, 1, h, '#000');
  for (let y = 0; y < h; y += 8) rect(ctx, x0, y0 + y, w, 1, '#000');
  ctx.globalAlpha = 1;
}

function line(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, color: string) {
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    px(ctx, x0, y0, color);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
}

function bottles(ctx: Ctx, x0: number, x1: number, base: number, rnd: () => number) {
  const sets = [
    ['e', 'E'],
    ['n', 'N'],
    ['q', 'Q'],
    ['R', 'k'],
    ['e', 'E'],
    ['n', 'N'],
    ['h', 'M'],
  ];
  let x = x0;
  while (x < x1 - 3) {
    const [c, d] = sets[Math.floor(rnd() * sets.length)];
    const w = rnd() < 0.5 ? 3 : 4;
    const h = 6 + Math.floor(rnd() * 5);
    const top = base - h;
    // cuerpo
    rect(ctx, x, top + 3, w, h - 3, SP[c]);
    rect(ctx, x + w - 1, top + 3, 1, h - 3, SP[d]);
    px(ctx, x, top + 4, SP.l);
    // cuello y tapón
    const nx = x + Math.floor((w - 1) / 2);
    rect(ctx, nx, top + 1, w === 4 ? 2 : 1, 2, SP[c]);
    rect(ctx, nx, top, w === 4 ? 2 : 1, 1, rnd() < 0.5 ? SP.G : SP.k);
    // etiqueta
    if (rnd() < 0.7) rect(ctx, x, top + 3 + Math.floor((h - 3) / 2), w, 2, rnd() < 0.5 ? SP.h : SP.m);
    x += w + (rnd() < 0.3 ? 2 : 1);
  }
}

// ───────── Tablao (Noche de cante) ─────────
const TABLAO_Y = 34;
const tablaoW = (n: number) => n * 15 + 7;

/** Telón granate, los artistas del cuadro y las tablas del escenario. */
function tablao(ctx: Ctx, x: number, y: number, cuadro: string[]) {
  const w = tablaoW(cuadro.length);
  const h = ZOCALO_TOP - 2 - y;
  rect(ctx, x, y, w, h, SP.k);
  rect(ctx, x + 1, y + 1, w - 2, h - 5, SP.R);
  for (let cx = x + 3; cx < x + w - 2; cx += 4) rect(ctx, cx, y + 1, 1, h - 5, SP.r);
  rect(ctx, x + 1, y + 1, w - 2, 2, SP.z);
  cuadro.forEach((id, i) => spr(ctx, bake(`ui:${id}`, SPRITES[id], PALETTE), x + 3 + i * 15, y + h - 20));
  // las tablas
  rect(ctx, x - 1, y + h - 4, w + 2, 3, SP.w);
  rect(ctx, x - 1, y + h - 4, w + 2, 1, SP.y);
  rect(ctx, x - 1, y + h - 1, w + 2, 1, SP.W);
}

/** Cuadro con marco dorado: 4 px de marco alrededor de la pintura. */
function frame(ctx: Ctx, x: number, y: number, inner: string[]) {
  const w = inner[0].length + 8;
  const h = inner.length + 8;
  // sombra en la pared
  ctx.globalAlpha = 0.35;
  rect(ctx, x + 1, y + h, w, 1, SP.K);
  rect(ctx, x + w, y + 1, 1, h, SP.K);
  ctx.globalAlpha = 1;
  rect(ctx, x, y, w, h, SP.k);
  rect(ctx, x + 1, y + 1, w - 2, h - 2, SP.G);
  rect(ctx, x + 1, y + 1, w - 2, 1, SP.Y);
  rect(ctx, x + 1, y + 1, 1, h - 2, SP.Y);
  rect(ctx, x + 1, y + h - 2, w - 2, 1, SP.j);
  rect(ctx, x + w - 2, y + 1, 1, h - 2, SP.j);
  for (let i = 3; i < w - 3; i += 3) px(ctx, x + i, y + 2, SP.j);
  for (let i = 3; i < w - 3; i += 3) px(ctx, x + i, y + h - 3, SP.Y);
  rect(ctx, x + 3, y + 3, w - 6, h - 6, SP.k);
  spr(ctx, sp(`pic:${inner.join('')}`, inner), x + 4, y + 4);
  // brillo del barniz
  ctx.globalAlpha = 0.12;
  line(ctx, x + w - 12, y + 4, x + w - 5, y + 11, '#ffffff');
  ctx.globalAlpha = 1;
}

function pizarraWall(ctx: Ctx, x: number, y: number, rnd: () => number) {
  const w = 26;
  const h = 18;
  rect(ctx, x, y, w, h, SP.k);
  rect(ctx, x + 1, y + 1, w - 2, h - 2, SP.w);
  rect(ctx, x + 1, y + 1, w - 2, 1, SP.v);
  rect(ctx, x + 2, y + 2, w - 4, h - 4, SP.t);
  // cabecera: una cortaita dibujada con tiza
  rect(ctx, x + 5, y + 3, 3, 1, SP.c);
  rect(ctx, x + 5, y + 4, 1, 3, SP.c);
  rect(ctx, x + 7, y + 4, 1, 3, SP.c);
  rect(ctx, x + 5, y + 6, 3, 1, SP.c);
  rect(ctx, x + 10, y + 4, 11, 1, SP.c);
  rect(ctx, x + 10, y + 6, 7, 1, SP.T);
  // renglones con su precio
  for (let i = 0; i < 3; i++) {
    const ry = y + 9 + i * 2;
    const len = 6 + Math.floor(rnd() * 7);
    for (let k = 0; k < len; k++) if (rnd() < 0.85) px(ctx, x + 4 + k, ry, SP.c);
    rect(ctx, x + 19, ry, 3, 1, SP.c);
  }
  // borrón de tiza
  ctx.globalAlpha = 0.18;
  rect(ctx, x + 12, y + 12, 8, 3, SP.c);
  ctx.globalAlpha = 1;
}

/** Fuerza de las lámparas por franja. De día, la de siempre (1,25); al caer la tarde y de noche, más: el bar nunca se oscurece. */
const LAMP_STRENGTH: Record<Franja, number> = { desayuno: 1.25, mediodia: 1.25, tarde: 1.35, noche: 1.5 };

/** La calle que se ve por la puerta en cada franja: alba, día, tarde y noche. */
interface Street {
  sky: string;
  skyLow: string;
  /** sol de 3×3 (de noche no hay: salen estrellas) */
  sun?: { color: string; x: number; y: number };
  wall: string;
  wallDark: string;
  window: string;
  windowTop: string;
  /** farola encendida */
  lamp: boolean;
}
const STREET: Record<Franja, Street> = {
  desayuno: { sky: '#8a7a9a', skyLow: '#d9a27e', sun: { color: '#ffd9a0', x: 3, y: 5 }, wall: '#b88446', wallDark: '#9a6c33', window: '#5a5e6a', windowTop: '#8a93a3', lamp: false },
  mediodia: { sky: '#7fb0d6', skyLow: '#a9cde6', sun: { color: '#fff1c2', x: 20, y: 1 }, wall: '#d29a4e', wallDark: '#b07e3a', window: '#4a5868', windowTop: '#9fb4c8', lamp: false },
  tarde: { sky: '#b8664a', skyLow: '#e39a55', sun: { color: '#ffc070', x: 22, y: 5 }, wall: '#b47a3c', wallDark: '#93642e', window: '#e0a850', windowTop: '#ffd890', lamp: true },
  noche: { sky: '#232a40', skyLow: '#2c3350', wall: '#a8783a', wallDark: '#7d5a2c', window: '#f0c060', windowTop: '#ffe3a0', lamp: true },
};

function door(ctx: Ctx, L: Layout, look: Look) {
  const x = L.doorX;
  const top = 54;
  const w = 30;
  const hgt = WALL_BASE + 1 - top;
  // ── La calle, según la hora ──
  const calle = STREET[look.franja];
  rect(ctx, x, top, w, hgt, calle.sky);
  rect(ctx, x, top + 6, w, 3, calle.skyLow);
  if (calle.sun) {
    // el sol: bajo al alba y a la tarde, alto a mediodía
    rect(ctx, x + calle.sun.x, top + calle.sun.y, 3, 3, calle.sun.color);
  } else {
    px(ctx, x + 6, top + 3, '#c9c3a8');
    px(ctx, x + 21, top + 5, '#8f8b7a');
    px(ctx, x + 14, top + 1, '#8f8b7a');
  }
  // fachada de enfrente, de albero, con su ventana enrejada
  const fy = top + 9;
  rect(ctx, x, fy, w, hgt - 9, calle.wall);
  rect(ctx, x, fy, w, 2, '#e9e1cf');
  rect(ctx, x, fy + 2, w, 1, calle.wallDark);
  for (let yy = fy + 4; yy < WALL_BASE - 5; yy += 5) for (let xx = x + ((yy / 5) % 2 ? 0 : 3); xx < x + w; xx += 7) px(ctx, xx, yy, calle.wallDark);
  const wx = x + 8;
  const wy = fy + 6;
  rect(ctx, wx - 1, wy - 1, 14, 13, '#e9e1cf');
  rect(ctx, wx, wy, 12, 11, calle.window);
  rect(ctx, wx, wy, 12, 3, calle.windowTop);
  for (let k = 0; k < 4; k++) rect(ctx, wx + 1 + k * 3, wy, 1, 11, '#1a1410');
  rect(ctx, wx, wy + 5, 12, 1, '#1a1410');
  rect(ctx, wx - 1, wy + 11, 14, 1, '#1a1410');
  // macetas en la reja
  px(ctx, wx + 2, wy + 10, '#c4432f');
  px(ctx, wx + 8, wy + 10, '#c4432f');
  px(ctx, wx + 5, wy + 10, '#3f7a4a');
  // acera y adoquines
  rect(ctx, x, WALL_BASE - 4, w, 5, '#5a4a3c');
  rect(ctx, x, WALL_BASE - 4, w, 1, '#8a7560');
  for (let xx = x + 1; xx < x + w; xx += 3) px(ctx, xx, WALL_BASE - 2 + (xx % 2), '#4a3c30');
  // farola en la esquina: encendida de tarde y de noche, con su charco de luz en la acera
  const farolaX = x + w - 4;
  rect(ctx, farolaX, fy + 3, 1, 4, '#2a2a2a');
  rect(ctx, farolaX - 1, fy + 2, 3, 2, calle.lamp ? '#ffe3a0' : '#4a4a48');
  if (calle.lamp) {
    px(ctx, farolaX - 2, fy + 3, '#f0c060');
    px(ctx, farolaX + 2, fy + 3, '#f0c060');
    for (let xx = farolaX - 5; xx <= farolaX + 1; xx += 2) px(ctx, xx, WALL_BASE - 3, '#a8916a');
  }
  if (look.terraza) {
    // sombrilla y velador en la terraza
    rect(ctx, x + 2, fy + 10, 15, 2, '#c4432f');
    rect(ctx, x + 4, fy + 9, 11, 1, '#d9776a');
    for (let k = 0; k < 15; k += 3) px(ctx, x + 2 + k, fy + 12, '#e9e1cf');
    rect(ctx, x + 9, fy + 12, 1, WALL_BASE - fy - 15, '#2a2a2a');
    rect(ctx, x + 6, WALL_BASE - 7, 8, 1, '#cbb894');
  }
  if (look.sign) {
    // pizarra de caballete en la puerta
    const sx = x + w - 12;
    const sy = WALL_BASE - 13;
    line(ctx, sx + 1, sy + 12, sx + 4, sy, SP.W);
    line(ctx, sx + 9, sy + 12, sx + 6, sy, SP.W);
    rect(ctx, sx + 2, sy + 2, 7, 8, SP.t);
    rect(ctx, sx + 2, sy + 2, 7, 1, SP.w);
    rect(ctx, sx + 3, sy + 4, 4, 1, SP.c);
    rect(ctx, sx + 3, sy + 6, 5, 1, SP.c);
    rect(ctx, sx + 3, sy + 8, 3, 1, SP.c);
  }
  // ── Marco de madera con arco ──
  const jamb = (jx: number) => {
    rect(ctx, jx, top - 2, 3, hgt + 2, SP.W);
    rect(ctx, jx, top - 2, 1, hgt + 2, SP.v);
    rect(ctx, jx + 2, top - 2, 1, hgt + 2, SP.V);
  };
  jamb(x - 3);
  jamb(x + w);
  rect(ctx, x - 4, top - 6, w + 8, 4, SP.W);
  rect(ctx, x - 4, top - 6, w + 8, 1, SP.v);
  rect(ctx, x - 4, top - 3, w + 8, 1, SP.V);
  // esquinas del arco
  rect(ctx, x, top - 2, 4, 2, SP.W);
  rect(ctx, x + w - 4, top - 2, 4, 2, SP.W);
  px(ctx, x, top, SP.W);
  px(ctx, x + w - 1, top, SP.W);
  rect(ctx, x + 4, top - 2, w - 8, 1, SP.W);
  // hojas abiertas hacia dentro, con cristal arriba
  for (const hx of [x, x + w - 3]) {
    rect(ctx, hx, top + 1, 3, hgt - 1, SP.w);
    rect(ctx, hx + 1, top + 3, 1, 12, SP.q);
    rect(ctx, hx, top + 1, 3, 1, SP.v);
  }
  if (look.caracoles) spr(ctx, sp('caracoles', A.CARACOLES), x - 16, top + 8);
  // felpudo
  rect(ctx, x + 4, WALL_BASE, w - 8, 1, '#6b3f2a');
}

function garland(ctx: Ctx, W: number, kind: 'feria' | 'navidad') {
  const sag = 5;
  const seg = 40;
  for (let x0 = -10; x0 < W; x0 += seg) {
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      const y = 14 + Math.round(Math.sin(t * Math.PI) * sag);
      const x = x0 + i;
      if (kind === 'feria') {
        px(ctx, x, y, '#3a2a20');
        if (i % 8 === 4) {
          const n = Math.round((x0 + i) / 8);
          const c = ['z', 'Z', 'h', 'z', 'y'][((n % 5) + 5) % 5];
          spr(ctx, sp(`farolillo:${c}`, A.FAROLILLO.map((r) => r.replace(/z/g, c).replace(/w/g, c === 'h' ? 'z' : 'h'))), x - 2, y + 1);
        }
      } else {
        px(ctx, x, y, i % 2 ? SP.G : SP.z);
        px(ctx, x, y + 1, i % 3 ? SP.Y : SP.R);
      }
    }
  }
  if (kind === 'navidad') spr(ctx, sp('star', A.STAR), Math.round(W / 2) - 2, 12);
}

/** Luz de las lámparas con difuminado ordenado: charcos de luz pixel. */
function light(ctx: Ctx, W: number, h: number, lamps: number[], strength = 1) {
  const img = ctx.getImageData(0, 0, W, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (d[i + 3] === 0) continue;
      let L = 0;
      for (const lx of lamps) {
        const dx = (x - lx) / 42;
        const dy = (y - 24) / 50;
        const r = Math.sqrt(dx * dx + dy * dy);
        L = Math.max(L, Math.max(0, 1 - r));
      }
      // techo y esquinas en penumbra
      const edge = Math.min(x, W - 1 - x) / 40;
      const vign = Math.min(1, edge) * 0.25 + (y < 14 ? -0.25 : 0);
      const v = (L * 1.05 + vign - 0.5) * strength;
      const q = Math.floor(v * 6 + BAYER[(y & 3) * 4 + (x & 3)]) / 6;
      const f = 1 + q * 0.4;
      d[i] = Math.min(255, d[i] * f * (q > 0 ? 1.03 : 1));
      d[i + 1] = Math.min(255, d[i + 1] * f);
      d[i + 2] = Math.min(255, d[i + 2] * f * (q > 0 ? 0.93 : 1.02));
    }
  }
  ctx.putImageData(img, 0, 0);
}

function drawBackground(ctx: Ctx, L: Layout, look: Look) {
  const W = L.W;
  const rnd = mulberry(1234 + look.barrio * 77);
  const pal = AZULEJO[look.barrio] ?? AZULEJO[0];
  // pared de cal con grano
  rect(ctx, 0, 0, W, H, SP['2']);
  for (let i = 0; i < W * 2; i++) {
    const x = Math.floor(rnd() * W);
    const y = 13 + Math.floor(rnd() * (WALL_BASE - 13));
    px(ctx, x, y, rnd() < 0.5 ? SP['1'] : SP['3']);
  }
  // vigas del techo
  rect(ctx, 0, 0, W, 5, SP.V);
  rect(ctx, 0, 4, W, 1, SP.W);
  for (let x = 6; x < W; x += 22) {
    rect(ctx, x, 0, 8, 5, SP.W);
    rect(ctx, x, 0, 8, 1, SP.w);
    rect(ctx, x + 7, 0, 1, 5, SP.V);
  }
  // cenefa de azulejo
  drawTiles(ctx, 0, 5, W, 8, pal);
  rect(ctx, 0, 13, W, 1, SP.o);
  rect(ctx, 0, 14, W, 1, SP['4']);

  // ── Zona de barra: trasbarra ──
  const shelfX0 = 36;
  // ventanilla de la cocina
  if (look.kitchen) {
    rect(ctx, 4, 42, 28, 28, SP.k);
    rect(ctx, 5, 43, 26, 26, SP.W);
    rect(ctx, 5, 43, 26, 1, SP.v);
    rect(ctx, 7, 45, 22, 22, '#3b3a34');
    for (let y = 45; y < 67; y += 4) rect(ctx, 7, y, 22, 1, '#4a4940');
    for (let x = 7; x < 29; x += 4) rect(ctx, x, 45, 1, 22, '#4a4940');
    // campana extractora
    rect(ctx, 9, 45, 18, 3, SP.S);
    rect(ctx, 9, 45, 18, 1, SP.s);
    // repisa de pase
    rect(ctx, 3, 67, 30, 2, SP.s);
    rect(ctx, 3, 68, 30, 1, SP.S);
  } else {
    spr(ctx, sp('photo', A.PHOTO), 12, 50);
  }
  // baldas con botellas
  const shelfX1 = L.barEnd - 6;
  for (const sy of [44, 58]) {
    bottles(ctx, shelfX0 + 2, shelfX1 - 2, sy, rnd);
    rect(ctx, shelfX0, sy, shelfX1 - shelfX0, 2, SP.w);
    rect(ctx, shelfX0, sy, shelfX1 - shelfX0, 1, SP.v);
    rect(ctx, shelfX0, sy + 2, shelfX1 - shelfX0, 1, SP['4']);
    for (const bx of [shelfX0 + 2, shelfX1 - 4]) rect(ctx, bx, sy + 2, 2, 3, SP.W);
  }
  // mostrador trasero
  rect(ctx, 0, BACK_TOP, L.barEnd, 2, SP.s);
  rect(ctx, 0, BACK_TOP, L.barEnd, 1, SP.l);
  rect(ctx, 0, BACK_TOP + 2, L.barEnd, BAR_TOP - BACK_TOP - 2, SP.W);
  for (let x = 2; x < L.barEnd - 10; x += 18) {
    rect(ctx, x, BACK_TOP + 4, 16, 9, SP.w);
    rect(ctx, x, BACK_TOP + 4, 16, 1, SP.v);
    rect(ctx, x + 7, BACK_TOP + 8, 2, 1, SP.G);
  }
  if (look.fridge) {
    const fx = GRIFO_X + 20;
    rect(ctx, fx, BACK_TOP + 2, 24, 12, SP.S);
    rect(ctx, fx + 1, BACK_TOP + 3, 22, 10, '#2c4a52');
    for (let i = 0; i < 7; i++) {
      rect(ctx, fx + 3 + i * 3, BACK_TOP + 6, 1, 6, i % 2 ? SP.n : SP.e);
      px(ctx, fx + 3 + i * 3, BACK_TOP + 5, SP.G);
    }
    rect(ctx, fx + 1, BACK_TOP + 3, 22, 1, '#7fb6c4');
    rect(ctx, fx + 21, BACK_TOP + 5, 1, 5, SP.l);
  }
  // la misma cafetera que la de la mejora (sprite de 16×16 con dos filas libres arriba y abajo)
  if (look.cafetera) spr(ctx, bake('ui:cafetera', SPRITES.cafetera, PALETTE), L.cafetera, BACK_TOP - 14);
  spr(ctx, sp('register', A.REGISTER), L.register, BACK_TOP - 12);
  // jamones colgados de la barra de techo, entre las dos lámparas de la barra (más nivel, más jamones)
  const hams = look.jamones;
  // con la barra más estrecha (móvil) y seis jamones, se solapan unos píxeles: se ven apretados en la barra de techo, como en las tabernas
  const hamFirstMin = 35; // a la derecha de la lámpara de la entrada (x 30, 7 px de ancho)
  const hamLast = L.barEnd - 50; // el de más a la derecha (11 px) no pisa la lámpara del fondo
  const hamStep = hams > 1 ? Math.min(12, Math.floor((hamLast - hamFirstMin) / (hams - 1))) : 0;
  const hamFirst = hamLast - hamStep * (hams - 1);
  rect(ctx, hamFirst - 2, 15, hamStep * (hams - 1) + 14, 1, SP.S);
  for (let i = 0; i < hams; i++) spr(ctx, sp('jamon', A.JAMON), hamFirst + i * hamStep, 16 + (i % 2));
  if (look.tele) {
    const tx = L.tele;
    // soporte al techo
    rect(ctx, tx + 12, 5, 2, 10, SP.S);
    rect(ctx, tx + 12, 5, 1, 10, SP.s);
    rect(ctx, tx + 9, 14, 8, 2, SP.S);
    // carcasa
    rect(ctx, tx, 16, 26, 18, SP.k);
    rect(ctx, tx + 1, 17, 24, 16, '#26262a');
    rect(ctx, tx + 1, 17, 24, 1, '#3c3c42');
    rect(ctx, tx + 2, 18, 22, 13, SP.x);
    px(ctx, tx + 22, 32, '#d0442f');
    rect(ctx, tx + 10, 32, 6, 1, '#3c3c42');
  }

  // ── Sala ──
  const roomX = L.barEnd;
  rect(ctx, roomX, ZOCALO_TOP - 2, W - roomX, 2, SP.o);
  rect(ctx, roomX, ZOCALO_TOP - 2, W - roomX, 1, SP.y);
  drawTiles(ctx, roomX, ZOCALO_TOP, W - roomX, WALL_BASE - ZOCALO_TOP, pal);
  rect(ctx, roomX, WALL_BASE, W - roomX, 1, SP.K);
  for (const it of L.wall) {
    if (it.kind === 'clock') spr(ctx, sp('clock', A.CLOCK), it.x, it.y);
    else if (it.kind === 'pizarra') pizarraWall(ctx, it.x, it.y, rnd);
    else if (it.kind === 'cartel') spr(ctx, sp('sscartel', A.SS_CARTEL), it.x, it.y);
    else if (it.kind === 'tablao') tablao(ctx, it.x, it.y, look.cuadro.slice(0, it.n));
    else frame(ctx, it.x, it.y, look.barrio === MACARENA && look.semanaSanta ? NAZARENO : (BARRIO_PICTURES[look.barrio] ?? BARRIO_PICTURES[0]));
  }
  door(ctx, L, look);
  // pilastra del borde
  rect(ctx, W - 4, 13, 4, WALL_BASE - 13, SP['3']);
  rect(ctx, W - 4, 13, 1, WALL_BASE - 13, SP['1']);

  // suelo hidráulico
  for (let y = WALL_BASE + 1; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const tx = Math.floor((x + (y > 95 ? 4 : 0)) / 4);
      const ty = y > 95 ? 1 : 0;
      px(ctx, x, y, (tx + ty) % 2 ? '#8e4426' : '#c9b48c');
    }
  }
  rect(ctx, 0, WALL_BASE + 1, W, 1, '#4a2c1c');

  // lámparas
  for (const lx of L.lamps) {
    rect(ctx, lx, 5, 1, 12, SP.k);
    spr(ctx, sp('lamp', A.LAMP), lx - 3, 16);
  }
  if (look.feria) garland(ctx, W, 'feria');
  if (look.navidad) garland(ctx, W, 'navidad');
}

function drawBarra(ctx: Ctx, L: Layout, look: Look) {
  const e = L.barEnd;
  // encimera de mármol
  rect(ctx, 0, BAR_TOP, e + 2, 3, SP.m);
  for (let x = 1; x < e; x += 7) px(ctx, x, BAR_TOP, SP.h);
  rect(ctx, 0, BAR_TOP + 2, e + 2, 1, SP.M);
  rect(ctx, 0, BAR_TOP - 1, e + 2, 1, SP.k);
  rect(ctx, e + 2, BAR_TOP, 1, 3, SP.k);
  // frente de madera con cuarterones
  rect(ctx, 0, BAR_TOP + 3, e, FEET - BAR_TOP - 3, SP.w);
  rect(ctx, 0, BAR_TOP + 3, e, 1, SP.V);
  for (let x = 2; x < e - 6; x += 20) {
    rect(ctx, x, BAR_TOP + 4, 17, 1, SP.W);
    rect(ctx, x + 1, BAR_TOP + 5, 15, 1, SP.v);
  }
  rect(ctx, e - 1, BAR_TOP + 3, 1, FEET - BAR_TOP - 3, SP.W);
  // barra de los pies, dorada
  rect(ctx, 0, FEET - 3, e, 1, SP.G);
  rect(ctx, 0, FEET - 4, e, 1, SP.Y);
  for (let x = 10; x < e; x += 24) rect(ctx, x, FEET - 4, 1, 3, SP.j);
  rect(ctx, 0, FEET - 1, e, 2, SP.V);
  if (look.altramuces) {
    const ax = e - 20;
    rect(ctx, ax, BAR_TOP - 2, 6, 2, SP.h);
    rect(ctx, ax + 1, BAR_TOP - 3, 4, 1, SP.y);
    px(ctx, ax + 2, BAR_TOP - 4, SP.A);
  }
}

// ───────── Actores ─────────
type Phase = 'in' | 'stay' | 'out' | 'queue' | 'angry';
interface Actor {
  id: number;
  cfg: PersonCfg;
  x: number;
  target: number;
  phase: Phase;
  pose: Pose;
  face: boolean;
  t: number; // tiempo en la fase
  stay: number;
  spot?: Spot;
  queueIdx?: number;
  bubble?: { icon: string; until: number };
  speech?: { text: string; until: number };
  drinkAt: number;
  drinkUntil: number;
  regular?: string;
  waitTotal: number;
  /** Vera grabando la reseña: entró para eso (`visita`) o ya estaba de parroquiana y sacó el palo (`parroquiana`) */
  vera?: 'visita' | 'parroquiana';
}
interface Waiter {
  x: number;
  target: number;
  pause: number;
  face: boolean;
  cfg: PersonCfg;
}
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
}
interface Slide {
  x: number;
  to: number;
  actor?: number;
  /** se cae por la punta de la barra */
  rota?: boolean;
}

/** Parte de los bocadillos que se llevan los parroquianos cuando hay alguno en la barra. */
const REGULAR_SHARE = 1 / 3;

export interface Snapshot {
  state: GameState;
  flows: Flows;
  cal: Calendar;
}

export class BarWorld {
  W = 300;
  L!: Layout;
  look!: Look;
  bg: HTMLCanvasElement | null = null;
  bar: HTMLCanvasElement | null = null;
  bgKey = '';
  actors: Actor[] = [];
  waiters: Waiter[] = [];
  particles: Particle[] = [];
  slides: Slide[] = [];
  nextId = 1;
  time = 0;
  spawnIn = 0.5;
  angryIn = 6;
  registerOpen = 0;
  pool: PersonCfg[] = [];
  poolKey = '';
  rnd = mulberry(Date.now() & 0xffff);
  reduced = false;
  snap: Snapshot | null = null;
  blinkAt = 2;
  arrivedOnce = false;
  speakIn = 4;
  /** la queja que ya tiene cliente en la barra, y quién es */
  quejaN = 0;
  /** el que se quejaba y ya está atendido: se queda un rato dando las gracias */
  agradecido = 0;
  quejica = 0;
  /** la visita de Vera que ya está en la cámara, y quién es */
  veraN = 0;
  veraId = 0;
  /** la reseña que dirá cuando le llegue el vaso, y hasta cuándo se queda hablando antes de despedirse */
  veraPendiente: Estrellas | null = null;
  veraHasta = 0;
  /** últimas frases dichas en la barra, para no repetirlas */
  private recentLines: string[] = [];
  /** el camarero se bebe la cortaita que nadie ha recogido */
  sip: { from: number; until: number } | null = null;
  /** cambia cada vez que entran o salen parroquianos (la capa HTML que los hace tocables lo vigila) */
  regularsVersion = 0;
  /** cambia cada vez que alguien empieza o deja de hablar (la capa HTML de bocadillos lo vigila) */
  speechVersion = 0;

  setSize(W: number) {
    if (W !== this.W) {
      this.W = W;
      this.bgKey = '';
    }
  }

  private ensure(snap: Snapshot) {
    const look = lookOf(snap.state, snap.cal);
    // la franja cambia la calle de la puerta y la luz: se repinta sin rehacer la disposición ni mover a nadie
    const key = JSON.stringify({ ...look, parroquianos: undefined, franja: undefined, W: this.W });
    const franjaChanged = !!this.look && this.look.franja !== look.franja;
    const pk = `${look.barrio}|${look.feria}|${look.invierno}|${look.derbi}|${look.semanaSanta}|${look.calor}`;
    if (pk !== this.poolKey) {
      this.poolKey = pk;
      const r = mulberry(99 + look.barrio * 13);
      this.pool = Array.from({ length: 36 }, () =>
        randomCfg(r, { scarf: look.invierno || look.derbi, flower: look.feria, derbi: look.derbi, feria: look.feria, semanaSanta: look.semanaSanta, calor: look.calor }),
      );
    }
    const regularsChanged = !this.look || this.look.parroquianos.join() !== look.parroquianos.join();
    this.look = look;
    if (key !== this.bgKey) {
      this.bgKey = key;
      const oldSpots = this.L?.spots;
      this.L = layout(this.W, look);
      this.repaint(look);
      // los clientes que estaban sentados en sitios que ya no existen se van
      if (oldSpots) for (const a of this.actors) this.reseat(a);
      this.syncWaiters();
      this.syncRegulars(true);
    } else {
      if (franjaChanged) this.repaint(look);
      if (regularsChanged) this.syncRegulars(false);
    }
  }

  /** Fondo y barra horneados, con la luz de la franja. */
  private repaint(look: Look) {
    const strength = LAMP_STRENGTH[look.franja];
    this.bg = this.paint((ctx) => drawBackground(ctx, this.L, look), strength);
    this.bar = this.paint((ctx) => drawBarra(ctx, this.L, look), strength);
  }

  /** Pinta en un lienzo nuevo; con `lamps`, aplica la luz de las lámparas con esa fuerza. */
  private paint(draw: (ctx: Ctx) => void, lamps?: number) {
    const c = document.createElement('canvas');
    c.width = this.W;
    c.height = H;
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    draw(ctx);
    if (lamps) light(ctx, this.W, H, this.L.lamps, lamps);
    return c;
  }

  private reseat(a: Actor) {
    if (a.regular) return;
    if (a.phase === 'stay' || a.phase === 'in') {
      const s = this.L.spots.find((p) => p.kind === a.spot?.kind && Math.abs(p.x - (a.spot?.x ?? -99)) < 1 && !p.taken);
      if (s) {
        s.taken = a.id;
        a.spot = s;
      } else {
        this.leave(a);
      }
    }
  }

  private syncWaiters() {
    const n = this.look.waiters;
    while (this.waiters.length > n) this.waiters.pop();
    while (this.waiters.length < n) {
      const x = this.L.barEnd + 4;
      this.waiters.push({ x, target: x, pause: 1 + this.waiters.length, face: false, cfg: { hair: 'short', hairColor: this.waiters.length ? 'n' : 'N', shirt: 'h', neck: 'pajarita', pants: 'x' } });
    }
  }

  private syncRegulars(force: boolean) {
    const want = this.look.parroquianos;
    // fuera los que ya no tocan hoy
    // Vera grabando no se va por esto: ya se irá al acabar la reseña
    const fuera = (a: Actor) => !!a.regular && !a.vera && (force || !want.includes(a.regular));
    for (const a of this.actors) if (fuera(a)) this.leave(a, true);
    this.actors = this.actors.filter((a) => !fuera(a));
    const regSpots = this.L.spots.filter((s) => s.regular);
    for (const id of want) {
      if (this.actors.some((a) => a.regular === id || (id === 'influencer' && a.vera === 'parroquiana'))) continue;
      const def = PARROQUIANO_MAP[id];
      const cfg = def && parroquianoCfg(def);
      if (!cfg) continue;
      // sitio fijo: el primero, la esquina; los demás, por su nombre
      const order = id === want[0] ? [0] : [];
      const h = hash(id);
      for (let i = 0; i < regSpots.length; i++) order.push((h + i) % regSpots.length);
      const spot = order.map((i) => regSpots[i]).find((s) => s && !s.taken);
      if (!spot) continue;
      // si lo ocupa un anónimo, que se haga a un lado
      const a: Actor = {
        id: this.nextId++,
        cfg,
        x: spot.x,
        target: spot.x,
        phase: 'stay',
        pose: 'hold',
        face: spot.x > GRIFO_X,
        t: 0,
        stay: Infinity,
        spot,
        drinkAt: 2 + this.rnd() * 6,
        drinkUntil: 0,
        regular: id,
        waitTotal: 0,
      };
      spot.taken = a.id;
      this.actors.push(a);
    }
    this.regularsVersion++;
  }

  /** Parroquianos en su sitio: id y columna izquierda de su sprite de 16 px, en coordenadas de la escena. */
  regularSpots() {
    return this.actors.filter((a) => a.regular && a.phase === 'stay').map((a) => ({ id: a.regular!, x: Math.round(a.x - 2) }));
  }

  private leave(a: Actor, instant = false) {
    if (a.spot && a.spot.taken === a.id) a.spot.taken = 0;
    a.spot = undefined;
    if (instant || this.reduced) {
      a.phase = 'out';
      a.x = this.W + 50;
      return;
    }
    a.phase = 'out';
    a.target = this.L.doorX + 14;
    a.t = 0;
  }

  private product(flows: Flows): string {
    const entries = Object.entries(flows.served).filter(([, v]) => (v ?? 0) > 0) as [ProductId, number][];
    const total = entries.reduce((s, [, v]) => s + v, 0);
    let r = this.rnd() * total;
    let id: ProductId = 'cortaita';
    for (const [k, v] of entries) {
      r -= v;
      if (r <= 0) {
        id = k;
        break;
      }
    }
    if (id === 'cafe') return 'cafe';
    if (id === 'tinto' || id === 'manzanilla' || id === 'rebujito') return 'wine';
    return PRODUCT_MAP[id]?.kind === 'tapa' ? 'tapa' : 'beer';
  }

  private spawn(flows: Flows, angry: boolean) {
    const cfg = this.pool[Math.floor(this.rnd() * this.pool.length)];
    const free = this.L.spots.filter((s) => !s.taken && !s.regular);
    const door = this.L.doorX + 14;
    const a: Actor = {
      id: this.nextId++,
      cfg,
      x: door,
      target: door,
      phase: 'in',
      pose: 'walk',
      face: true,
      t: 0,
      stay: 10 + this.rnd() * 14,
      drinkAt: 3 + this.rnd() * 5,
      drinkUntil: 0,
      waitTotal: 0,
    };
    if (!angry && free.length) {
      // preferencia: barra primero si hay hueco, si no mesas
      const spot = free[Math.floor(this.rnd() * free.length)];
      spot.taken = a.id;
      a.spot = spot;
      a.target = spot.x;
    } else {
      const used = new Set(this.actors.filter((x) => x.phase === 'queue' || x.phase === 'angry').map((x) => x.queueIdx));
      const qi = this.L.queue.findIndex((_, i) => !used.has(i));
      if (qi < 0) return;
      a.phase = 'queue';
      a.queueIdx = qi;
      a.target = this.L.queue[qi];
      a.stay = angry ? 2.5 + this.rnd() * 1.5 : 6;
      (a as Actor & { angry?: boolean }).angry = angry;
    }
    if (this.reduced) {
      a.x = a.target;
      if (a.phase === 'in') this.arrive(a, flows);
    }
    this.actors.push(a);
  }

  private arrive(a: Actor, flows: Flows) {
    a.phase = 'stay';
    a.t = 0;
    a.face = a.spot ? a.spot.face : true;
    if (a.spot?.kind === 'barra') a.face = this.rnd() < 0.5;
    const slow = flows.serviceRatio < 0.85 && flows.limiter !== 'clientela';
    if (slow && this.rnd() < 0.4) a.bubble = { icon: 'wait', until: this.time + 2.2 };
    else if (this.rnd() < 0.65) a.bubble = { icon: this.product(flows), until: this.time + 1.8 };
  }

  update(dt: number, snap: Snapshot) {
    this.snap = snap;
    this.ensure(snap);
    this.time += dt;
    const { flows } = snap;
    const L = this.L;

    // ── Llegadas: más clientela, más gente ──
    const spotsN = L.spots.filter((s) => !s.regular).length;
    const occ = Math.max(0.3, Math.min(0.92, 0.3 + 0.17 * Math.log10(1 + flows.arrivals)));
    const target = Math.round(spotsN * occ);
    const present = this.actors.filter((a) => !a.regular && (a.phase === 'in' || a.phase === 'stay')).length;
    this.spawnIn -= dt;
    if (this.spawnIn <= 0 && present < target) {
      this.spawn(flows, false);
      this.spawnIn = 1 + this.rnd() * 1.8;
    }
    // ── Los que se van sin entrar (cuello de botella) ──
    const lostFrac = flows.arrivals > 0 ? flows.lost / flows.arrivals : 0;
    if (lostFrac > 0.04 && flows.limiter !== 'clientela') {
      this.angryIn -= dt;
      if (this.angryIn <= 0) {
        this.spawn(flows, true);
        this.angryIn = Math.max(3, Math.min(30, 2.5 / lostFrac)) * (0.7 + this.rnd() * 0.6);
      }
    }

    for (const a of this.actors) {
      a.t += dt;
      const moving = a.phase === 'in' || a.phase === 'out' || (a.phase === 'queue' && Math.abs(a.x - a.target) > 0.5);
      if (moving && !this.reduced) {
        const d = a.target - a.x;
        const step = Math.sign(d) * Math.min(Math.abs(d), WALK * dt);
        a.x += step;
        a.face = d < 0;
        a.pose = 'walk';
        if (Math.abs(a.target - a.x) < 0.5) {
          a.x = a.target;
          if (a.phase === 'in') this.arrive(a, flows);
        }
        continue;
      }
      if (a.phase === 'queue') {
        a.face = true;
        a.pose = 'stand';
        a.waitTotal += dt;
        const angry = (a as Actor & { angry?: boolean }).angry;
        if (!angry) {
          // si se libera un sitio, entra
          const free = L.spots.find((s) => !s.taken && !s.regular);
          if (free) {
            free.taken = a.id;
            a.spot = free;
            a.phase = 'in';
            a.target = free.x;
            a.queueIdx = undefined;
            continue;
          }
        }
        if (!a.bubble && a.waitTotal > 0.6) a.bubble = { icon: 'wait', until: this.time + a.stay };
        if (a.waitTotal > a.stay) {
          a.bubble = { icon: 'bang', until: this.time + 1.4 };
          if (this.rnd() < 0.5) {
            const line = angryLine(this.rnd, this.recentLines);
            this.remember(line);
            this.say(a, line, 2.6);
          }
          this.puff(a.x + 6, PERSON_Y + 2);
          a.queueIdx = undefined;
          this.leave(a);
        }
        continue;
      }
      if (a.phase === 'stay') {
        const seated = a.spot?.kind === 'seat';
        if (a.t > a.stay) {
          this.leave(a);
          continue;
        }
        if (this.time > a.drinkAt && !this.reduced) {
          a.drinkUntil = this.time + 1.1;
          a.drinkAt = this.time + 4 + this.rnd() * 6;
        }
        const drinking = this.time < a.drinkUntil;
        a.pose = seated ? (drinking ? 'sitDrink' : 'sit') : drinking ? 'drink' : 'hold';
      }
    }
    this.actors = this.actors.filter((a) => !(a.phase === 'out' && (Math.abs(a.x - a.target) < 0.5 || a.x > this.W + 20)));

    // ── Camareros de sala ──
    for (const w of this.waiters) {
      if (this.reduced) break;
      if (w.pause > 0) {
        w.pause -= dt;
        if (w.pause <= 0) {
          const stops = [L.barEnd + 4, ...L.tables.map((t) => t.x + 2), ...L.barrels.map((b) => b.x)];
          w.target = stops[Math.floor(this.rnd() * stops.length)];
        }
        continue;
      }
      const d = w.target - w.x;
      w.face = d < 0;
      w.x += Math.sign(d) * Math.min(Math.abs(d), WALK * 0.9 * dt);
      if (Math.abs(w.target - w.x) < 0.5) w.pause = 1.2 + this.rnd() * 2;
    }

    // ── Vasos que corren por la barra ──
    for (const s of this.slides) {
      const d = s.to - s.x;
      s.x += Math.sign(d) * Math.min(Math.abs(d), 150 * dt);
      if (Math.abs(s.to - s.x) < 0.5 && s.rota) {
        // por la punta de la barra y al suelo: cristales
        s.rota = false;
        if (!this.reduced)
          for (let i = 0; i < 9; i++)
            this.particles.push({ x: s.x + 2, y: BAR_TOP - 2, vx: (this.rnd() - 0.2) * 30, vy: -10 - this.rnd() * 14, life: 0, max: 0.8, color: i % 3 ? '#c7d8d3' : '#d9a441' });
      }
      if (Math.abs(s.to - s.x) < 0.5 && s.actor) {
        const a = this.actors.find((x) => x.id === s.actor);
        if (a) {
          a.drinkUntil = this.time + 1.3;
          a.drinkAt = this.time + 5;
          a.bubble = { icon: 'heart', until: this.time + 1.2 };
          if (a.id === this.agradecido) this.agradecer(a);
        }
        s.actor = undefined;
      }
    }
    this.slides = this.slides.filter((s) => Math.abs(s.to - s.x) >= 0.5 || s.actor !== undefined || s.rota);
    this.publicarBarra();

    // ── Charla de barra ──
    this.chatter(dt, snap);

    // ── Vapor, chispas ──
    if (!this.reduced) {
      if (this.look.kitchen && this.rnd() < dt * (this.look.fryer ? 7 : 3.5)) this.steam(10 + this.rnd() * 14, 48);
      if (this.look.cafetera && this.rnd() < dt * 0.6) this.steam(L.cafetera + 3, BACK_TOP - 12);
    }
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life += dt;
    }
    this.particles = this.particles.filter((p) => p.life < p.max);
    if (this.registerOpen > 0) this.registerOpen -= dt;
    if (this.time > this.blinkAt + 0.15) this.blinkAt = this.time + 2.5 + this.rnd() * 3;
  }

  private say(a: Actor, text: string, secs?: number) {
    a.speech = { text, until: this.time + (secs ?? Math.min(7, 3 + text.length / 14)) };
    this.speechVersion++;
  }

  /** Apunta lo que se acaba de decir para no repetirlo pronto. */
  private remember(line: string) {
    this.recentLines = [line, ...this.recentLines].slice(0, NO_REPETIR);
  }

  private chatter(dt: number, snap: Snapshot) {
    for (const a of this.actors)
      if (a.speech && (a.speech.until < this.time || (a.phase === 'out' && a.x > this.W - 4))) {
        a.speech = undefined;
        this.speechVersion++;
      }
    this.quejas(snap);
    this.vera(snap);
    this.speakIn -= dt;
    if (this.speakIn > 0) return;
    this.speakIn = (this.reduced ? 12 : 5) + this.rnd() * 6;
    if (this.actors.filter((a) => a.speech).length >= 2) return;
    const who = this.actors.filter((a) => a.phase === 'stay' && !a.speech && a.x > 4 && a.x < this.W - 16);
    if (!who.length) return;
    // los parroquianos se oyen un poco más: uno de cada tres bocadillos, si hay alguno en la barra
    const regs = who.filter((x) => x.regular);
    const rest = who.filter((x) => !x.regular);
    const pool = regs.length && (!rest.length || this.rnd() < REGULAR_SHARE) ? regs : rest;
    const a = pool[Math.floor(this.rnd() * pool.length)];
    const slow = snap.flows.serviceRatio < 0.8 && snap.flows.limiter !== 'clientela';
    const kind: Kind | undefined = (a.regular && REPERTORIO[a.regular]?.tipo) || a.cfg.kind;
    const line = pickLine({ regular: a.regular, kind }, chatCtx(snap.state, snap.cal, { slow, morning: snap.cal.franjaIndex === 0 }), this.rnd, this.recentLines);
    this.remember(line);
    this.say(a, line);
  }

  /** El cliente de la queja (Fama): se queda en la barra protestando hasta que le tiran una cortaita o se cansa. */
  private quejas(snap: Snapshot) {
    const q = snap.state.empujones.queja;
    const quejica = this.actors.find((a) => a.id === this.quejica);
    if (!q) {
      // si se fue atendido, que se le oiga dar las gracias; si no, se calla
      if (quejica?.speech && this.agradecido !== quejica.id) {
        quejica.speech = undefined;
        this.speechVersion++;
      }
      this.quejica = 0;
      sceneBus.quejica = null;
      return;
    }
    if (this.quejaN === q.n && quejica) {
      sceneBus.quejica = quejica.id;
      return;
    }
    if (this.quejaN === q.n) {
      sceneBus.quejica = null;
      return;
    }
    // mejor uno de la barra, que es donde llega la cortaita
    const quietos = this.actors.filter((a) => a.phase === 'stay' && !a.regular && a.x > 4 && a.x < this.W - 16);
    const enBarra = quietos.filter((a) => a.spot?.kind === 'barra' && a.x > GRIFO_X);
    const who = enBarra.length ? enBarra : quietos;
    if (!who.length) return;
    const a = who[Math.floor(this.rnd() * who.length)];
    this.quejaN = q.n;
    this.quejica = a.id;
    this.agradecido = 0;
    sceneBus.quejica = a.id;
    const secs = Math.max(1, q.desde + EMPUJONES.queja.atender - snap.state.time);
    a.stay = Math.max(a.stay, a.t + secs + 1);
    a.bubble = { icon: 'bang', until: this.time + secs };
    this.say(a, QUEJAS[Math.floor(this.rnd() * QUEJAS.length)], secs);
  }

  /**
   * «Lunch en mi barrio»: Vera entra con el palo selfie y espera su cortaita en la barra. Si ya estaba de
   * parroquiana, saca el palo allí mismo. Al acabar (reseña o se cansa) vuelve a ser la de siempre o se va.
   */
  private vera(snap: Snapshot) {
    const r = snap.state.empujones.resena;
    const a = this.actors.find((x) => x.id === this.veraId);
    if (!r) {
      sceneBus.vera = null;
      if (!a) {
        this.veraId = 0;
        return;
      }
      // primero le llega el vaso; luego dice la reseña (o que se va sin ella) y, al rato, se despide
      if (this.slides.some((s) => s.actor === a.id)) return;
      if (!this.veraHasta) {
        const est = this.veraPendiente;
        const lineas = est ? VERA_RESENA[est] : VERA_SE_VA;
        a.bubble = { icon: est === 1 ? 'bang' : est ? 'heart' : 'wait', until: this.time + 3.5 };
        this.say(a, lineas[Math.floor(this.rnd() * lineas.length)], 3.5);
        this.veraHasta = this.time + 3.6;
        this.veraPendiente = null;
        return;
      }
      if (this.time < this.veraHasta) return;
      this.despedirVera(a);
      this.veraId = 0;
      this.veraHasta = 0;
      return;
    }
    if (this.veraN === r.n) {
      sceneBus.vera = a ? a.id : null;
      return;
    }
    // si la anterior aún se estaba despidiendo, que se vaya ya
    if (a) this.despedirVera(a);
    this.veraN = r.n;
    this.veraHasta = 0;
    this.veraPendiente = null;
    const secs = Math.max(1, r.desde + EMPUJONES.resena.esperar - snap.state.time);
    const def = PARROQUIANO_MAP.influencer;
    const base = def && parroquianoCfg(def);
    if (!base) return;
    const cfg: PersonCfg = { ...base, ...REGULAR_LOOK.influencerSelfie.cfg };
    let v = this.actors.find((x) => x.regular === 'influencer' && x.phase === 'stay');
    if (v) {
      v.regular = 'influencerSelfie';
      v.cfg = cfg;
      v.vera = 'parroquiana';
    } else {
      // un hueco en la barra, a la derecha del grifo; si no hay, que se aparte un cliente
      const barra = this.L.spots.filter((s) => s.kind === 'barra' && !s.regular && s.x > GRIFO_X);
      let spot = barra.find((s) => !s.taken);
      if (!spot) {
        const quita = this.actors.find((x) => !x.regular && x.id !== this.quejica && x.spot && barra.includes(x.spot));
        if (quita) {
          this.leave(quita);
          spot = barra.find((s) => !s.taken);
        }
      }
      if (!spot) return;
      const door = this.L.doorX + 14;
      v = {
        id: this.nextId++,
        cfg,
        x: this.reduced ? spot.x : door,
        target: spot.x,
        phase: this.reduced ? 'stay' : 'in',
        pose: 'walk',
        face: true,
        t: 0,
        stay: Infinity,
        spot,
        drinkAt: Infinity,
        drinkUntil: 0,
        regular: 'influencerSelfie',
        waitTotal: 0,
        vera: 'visita',
      };
      spot.taken = v.id;
      this.actors.push(v);
    }
    this.veraId = v.id;
    sceneBus.vera = v.id;
    this.regularsVersion++;
    this.say(v, VERA_GRABA[Math.floor(this.rnd() * VERA_GRABA.length)], Math.min(secs, 6));
  }

  /** La reseña ya está: la dice cuando le llega el vaso (ver `vera`). Lo llama BarScene. */
  onResena(estrellas: Estrellas) {
    this.veraPendiente = estrellas;
  }

  /** Acaba la visita: si es parroquiana, guarda el palo; si vino a grabar, se va. */
  private despedirVera(a: Actor) {
    const era = a.vera;
    a.vera = undefined;
    if (era === 'parroquiana') {
      const def = PARROQUIANO_MAP.influencer;
      const cfg = def && parroquianoCfg(def);
      a.regular = 'influencer';
      if (cfg) a.cfg = cfg;
    } else this.leave(a);
    this.regularsVersion++;
  }

  /**
   * La tirada al que se queja: si le llega, da las gracias con un corazón cuando le llega el vaso;
   * si se cae, protesta otra vez. Lo llama BarScene con los eventos de la queja.
   */
  onQueja(fase: 'atendida' | 'falla') {
    const a = this.actors.find((x) => x.id === this.quejica);
    if (!a) return;
    if (fase === 'falla') {
      const quedan = a.bubble?.until ?? this.time + 5;
      const otra = QUEJAS.filter((l) => l !== a.speech?.text);
      this.say(a, otra[Math.floor(this.rnd() * otra.length)], Math.max(2.5, quedan - this.time));
      return;
    }
    this.agradecido = a.id;
    // si el vaso va de camino, las gracias las da al llegar (ver el bucle de los vasos)
    if (!this.slides.some((s) => s.actor === a.id)) this.agradecer(a);
  }

  /** Da las gracias y, al callarse, se queda con su corazón (el bocadillo no se pinta mientras habla). */
  private agradecer(a: Actor) {
    a.stay = Math.max(a.stay, a.t + 7);
    a.bubble = { icon: 'heart', until: this.time + 6 };
    this.say(a, GRACIAS[Math.floor(this.rnd() * GRACIAS.length)], 3.2);
  }

  /** Bocadillos de texto activos, en coordenadas de la escena (centro de la cabeza). */
  speechBubbles() {
    return this.actors
      .filter((a) => a.speech)
      .map((a) => {
        const seated = a.spot?.kind === 'seat' && a.phase === 'stay';
        return { id: a.id, x: Math.round(a.x + 6), y: PERSON_Y + 1 + (seated ? 3 : 0), text: a.speech!.text };
      });
  }

  private steam(x: number, y: number) {
    this.particles.push({ x, y, vx: (this.rnd() - 0.5) * 3, vy: -6 - this.rnd() * 4, life: 0, max: 1.4 + this.rnd(), color: '#e9e4d6' });
  }
  private puff(x: number, y: number) {
    for (let i = 0; i < 5; i++) this.particles.push({ x, y, vx: (this.rnd() - 0.5) * 16, vy: -8 - this.rnd() * 8, life: 0, max: 0.6, color: '#8d8f86' });
  }

  private enBarra() {
    return this.actors.filter((a) => a.phase === 'stay' && a.spot?.kind === 'barra' && a.spot.x > GRIFO_X);
  }

  /** Le cuenta al grifo quién está en la barra y a qué distancia, para la tira de deslizar. */
  private publicarBarra() {
    const L = this.L;
    if (!L) return;
    const span = Math.max(1, L.barEnd - GRIFO_X);
    sceneBus.barra = this.enBarra().map((a) => ({
      id: a.id,
      frac: Math.min(0.92, Math.max(0.3, 0.3 + (0.62 * (a.x - GRIFO_X)) / span)),
      cfg: a.cfg,
      regular: a.regular,
    }));
    sceneBus.barraAt = performance.now();
  }

  /** Cortaita servida: corre por la barra hasta el cliente al que la deslizaste (o se cae por la punta). */
  onPour(slide: SlideQuality = 'normal') {
    this.registerOpen = 0.5;
    const L = this.L;
    if (!L) return;
    const at = this.enBarra();
    const want = sceneBus.destino;
    sceneBus.destino = null;
    if (slide === 'rota') {
      this.slides.push({ x: GRIFO_X + 4, to: L.barEnd - 3, rota: true });
      return;
    }
    const who = at.find((a) => a.id === want) ?? at[Math.floor(this.rnd() * at.length)];
    // sin nadie en la barra, la cortaita no se tira: se la bebe el camarero
    if (who) this.slides.push({ x: GRIFO_X + 4, to: who.x + (who.face ? 0 : 8), actor: who.id });
    // con movimiento reducido no hay brazo ni vaso: solo el corazón de después
    else this.sip = this.reduced ? { from: this.time, until: this.time } : { from: this.time, until: this.time + 1.8 };
    if (!this.reduced) for (let i = 0; i < 4; i++) this.particles.push({ x: L.register + 7, y: BACK_TOP - 12, vx: (this.rnd() - 0.5) * 20, vy: -14 - this.rnd() * 10, life: 0, max: 0.7, color: '#ecc76c' });
  }

  render(ctx: Ctx) {
    if (!this.bg || !this.bar || !this.snap) return;
    const L = this.L;
    const look = this.look;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, this.W, H);
    ctx.drawImage(this.bg, 0, 0);

    // reloj de pared con la hora de la barra
    const clock = L.wall.find((w) => w.kind === 'clock');
    if (clock) {
      const mins = (OPEN_HOUR * 60 + this.snap.cal.progress * SERVICE_HOURS * 60) % 720;
      const cx = clock.x + 4;
      const cy = clock.y + 4;
      const ha = (mins / 720) * Math.PI * 2;
      const ma = ((mins % 60) / 60) * Math.PI * 2;
      line(ctx, cx, cy, cx + Math.sin(ma) * 3, cy - Math.cos(ma) * 3, SP.k);
      line(ctx, cx, cy, cx + Math.sin(ha) * 2, cy - Math.cos(ha) * 2, SP.z);
    }
    // tele con el fúrbol
    if (look.tele) this.drawTele(ctx);
    // ventilador del verano
    if (look.calor) {
      const fx = Math.round((L.barEnd + L.doorX) / 2) - 16;
      rect(ctx, fx + 8, 5, 1, 4, SP.k);
      rect(ctx, fx + 6, 9, 5, 2, SP.S);
      const f = this.reduced ? 0 : Math.floor(this.time * 10) % 2;
      if (f) {
        rect(ctx, fx, 10, 6, 1, SP.W);
        rect(ctx, fx + 11, 10, 6, 1, SP.W);
      } else {
        rect(ctx, fx + 3, 10, 3, 1, SP.W);
        rect(ctx, fx + 11, 10, 3, 1, SP.W);
      }
    }
    // cocinero en la ventanilla
    if (look.kitchen && look.cook) {
      spr(ctx, frontSprite('cocinero', this.time > this.blinkAt), 10, 52);
      // la repisa de pase, otra vez por delante: el cocinero queda dentro de la cocina y no asoma por encima
      rect(ctx, 3, 67, 30, 2, SP.s);
      rect(ctx, 3, 68, 30, 1, SP.S);
    }
    // vapor detrás de la barra
    for (const p of this.particles) {
      if (p.color !== '#e9e4d6') continue;
      ctx.globalAlpha = Math.max(0, 0.7 * (1 - p.life / p.max));
      rect(ctx, Math.round(p.x), Math.round(p.y), p.life > 0.6 ? 2 : 1, p.life > 0.6 ? 2 : 1, p.color);
    }
    ctx.globalAlpha = 1;
    // caja registradora con el cajón
    if (this.registerOpen > 0) {
      rect(ctx, L.register + 1, BACK_TOP - 4, 12, 2, SP.x);
      spr(ctx, sp('drawer', A.REGISTER_DRAWER), L.register, BACK_TOP - 2);
    } else {
      spr(ctx, sp('drawer', A.REGISTER_DRAWER), L.register, BACK_TOP - 4);
    }

    // ── Personal detrás de la barra ──
    const holding = sceneBus.holding;
    const sip = this.sip;
    for (const st of L.staff) {
      let pose: StaffPose = 'idle';
      const sipping = st.id === 'camarero' && !holding && !!sip && this.time < sip.until;
      if (st.id === 'camarero' && (holding || sipping)) pose = 'pour'; // brazo libre: lo pinta la escena
      else if (st.id !== 'encargado' && !this.reduced) {
        // sacan brillo a los vasos a ratos
        const cyc = (this.time + (st.id === 'barman' ? 3 : 0)) % 8;
        if (cyc < 4) pose = Math.floor(this.time * 4) % 2 ? 'wipeA' : 'wipeB';
      }
      const blink = this.time > this.blinkAt && st.id !== 'encargado';
      spr(ctx, staffSprite(st.id, pose, blink), st.x, STAFF_Y);
      if (sipping && sip) this.drawSip(ctx, st.x, (this.time - sip.from) / (sip.until - sip.from));
      // y luego, tan a gusto
      else if (st.id === 'camarero' && sip && this.time < sip.until + 1.2) {
        spr(ctx, sp('bubble', A.BUBBLE), st.x + 11, STAFF_Y - 6);
        spr(ctx, sp('icon:heart', A.ICONS.heart), st.x + 13, STAFF_Y - 5);
      }
    }
    // grifo
    this.drawGrifo(ctx, holding);
    // la barra tapa al personal de cintura para abajo
    ctx.drawImage(this.bar, 0, 0);
    this.drawTray(ctx, holding);
    // vasos que corren por la barra
    for (const s of this.slides) {
      rect(ctx, Math.round(s.x), BAR_TOP - 5, 3, 1, SP.f);
      rect(ctx, Math.round(s.x), BAR_TOP - 4, 3, 4, SP.A);
      rect(ctx, Math.round(s.x) + 2, BAR_TOP - 4, 1, 4, SP.a);
    }

    // ── Sala: sillas, gente, mesas ──
    for (const t of L.tables) {
      spr(ctx, sp('chair', A.CHAIR), t.x - 8, FEET - 10);
      spr(ctx, sp('chair', A.CHAIR, true), t.x + 12, FEET - 10);
    }
    for (const b of L.barrels) spr(ctx, sp('barrel', A.BARREL), b.x, FEET - 12);
    const bob = (a: Actor) => (a.pose === 'walk' && !this.reduced && Math.floor(a.x / 3) % 2 ? -1 : 0);
    const sorted = [...this.actors].sort((p, q) => (p.spot?.kind === 'seat' ? 0 : 1) - (q.spot?.kind === 'seat' ? 0 : 1));
    for (const a of sorted) {
      if (a.x > this.W + 10) continue;
      let pose = a.pose;
      if (pose === 'walk' && !this.reduced && Math.floor(a.x / 3) % 2) pose = 'stand';
      if (a.regular) {
        // parroquiano: dos columnas más a cada lado, y su animación a su ritmo
        const frame = this.reduced ? 0 : regularFrame(a.regular, this.time, (hash(a.regular) % 97) / 10);
        // si sobresale (el palo selfie), se coloca para que el cuerpo quede donde siempre
        const L = lienzoDe(a.regular, pose);
        spr(ctx, regularSprite(a.regular, a.cfg, pose, a.face, frame), a.x - 2 - (a.face ? L.right : 0), PERSON_Y - L.top + bob(a));
      } else spr(ctx, personSprite(a.cfg, pose, a.face), a.x, PERSON_Y + bob(a));
    }
    for (const w of this.waiters) {
      const moving = Math.abs(w.target - w.x) > 0.5 && w.pause <= 0;
      const pose: Pose = moving && Math.floor(w.x / 3) % 2 ? 'trayWalk' : 'tray';
      spr(ctx, personSprite(w.cfg, pose, w.face), w.x, PERSON_Y + (moving && Math.floor(w.x / 3) % 2 ? -1 : 0));
    }
    for (const t of L.tables) {
      spr(ctx, sp('table', A.TABLE), t.x, FEET - 9);
      // una cortaita en la mesa si está ocupada
      const busy = L.spots.some((s) => s.table === L.tables.indexOf(t) && s.taken);
      if (busy) {
        rect(ctx, t.x + 4, FEET - 12, 2, 1, SP.f);
        rect(ctx, t.x + 4, FEET - 11, 2, 2, SP.A);
      }
    }
    // bocadillos
    for (const a of this.actors) {
      if (!a.bubble || a.bubble.until < this.time || a.speech) continue;
      const bx = Math.round(a.x + (a.face ? -3 : 5));
      const seated = a.spot?.kind === 'seat' && a.phase === 'stay';
      const by = PERSON_Y - 7 + (seated ? 3 : 0);
      spr(ctx, sp('bubble', A.BUBBLE), bx, by);
      const icon = A.ICONS[a.bubble.icon];
      if (icon) spr(ctx, sp(`icon:${a.bubble.icon}`, icon), bx + 2, by + 1);
    }
    // chispas y humo por delante
    for (const p of this.particles) {
      if (p.color === '#e9e4d6') continue;
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
      rect(ctx, Math.round(p.x), Math.round(p.y), 1, 1, p.color);
    }
    ctx.globalAlpha = 1;
  }

  private grifoGeom() {
    const n = this.look.taps;
    const x0 = GRIFO_X;
    const w = n * 6 + 4;
    const top = BAR_TOP - 12; // fila de arriba del travesaño: a la altura del pecho del camarero
    return { n, x0, w, top, cx: x0 + Math.floor(w / 2), tapX: (i: number) => x0 + 3 + i * 6 };
  }

  /** La torre de cerveza: el corazón del bar. */
  private drawGrifo(ctx: Ctx, holding: boolean) {
    const { n, x0, w, top, cx, tapX } = this.grifoGeom();
    // sombra sobre el mostrador de atrás, para despegar la torre del fondo
    ctx.globalAlpha = 0.45;
    rect(ctx, x0 - 1, top + 4, w + 4, 2, SP.K);
    rect(ctx, cx + 4, top + 4, 2, BAR_TOP - top - 6, SP.K);
    ctx.globalAlpha = 1;
    // columna de acero con escarcha
    const colTop = top + 3;
    const colBot = BAR_TOP - 3;
    const cols = [SP.S, SP.s, SP.l, SP.s, SP.S];
    for (let i = 0; i < 5; i++) rect(ctx, cx - 2 + i, colTop, 1, colBot - colTop, cols[i]);
    rect(ctx, cx - 3, colTop, 1, colBot - colTop, SP.k);
    rect(ctx, cx + 3, colTop, 1, colBot - colTop, SP.k);
    for (let y = colTop; y < colBot; y++) {
      const h = (y * 7 + 3) % 5;
      if (h < 2) px(ctx, cx - 2 + ((y * 3) % 5), y, SP.h);
    }
    // base dorada
    rect(ctx, cx - 4, colBot, 9, 2, SP.G);
    rect(ctx, cx - 4, colBot, 9, 1, SP.Y);
    rect(ctx, cx - 5, colBot, 1, 2, SP.k);
    rect(ctx, cx + 5, colBot, 1, 2, SP.k);
    // medallón en la columna
    spr(ctx, sp('medallon', MEDALLON), cx - 2, colTop + 1);
    // travesaño de latón
    rect(ctx, x0, top, w, 1, SP.Y);
    rect(ctx, x0, top + 1, w, 1, SP.G);
    rect(ctx, x0, top + 2, w, 1, SP.j);
    for (let i = x0 + 1; i < x0 + w - 1; i += 4) px(ctx, i, top, SP.i);
    rect(ctx, x0, top - 1, w, 1, SP.k);
    rect(ctx, x0, top + 3, w, 1, SP.k);
    for (const ex of [x0 - 2, x0 + w]) {
      rect(ctx, ex, top - 1, 2, 5, SP.k);
      rect(ctx, ex, top, 2, 3, SP.G);
      px(ctx, ex, top, SP.Y);
    }
    const knobs = [SP.z, SP.Z, SP.y, SP.u];
    for (let i = 0; i < n; i++) {
      const tx = tapX(i);
      // caño cromado
      rect(ctx, tx - 1, top + 3, 1, 2, SP.k);
      rect(ctx, tx + 2, top + 3, 1, 2, SP.k);
      rect(ctx, tx, top + 3, 2, 1, SP.l);
      px(ctx, tx + 1, top + 3, SP.s);
      px(ctx, tx, top + 4, SP.S);
      px(ctx, tx + 1, top + 4, SP.k);
      // maneta: la primera se viene hacia ti al tirar
      const pull = holding && i === 0;
      const len = pull ? 6 : 7;
      for (let k = 0; k < len; k++) {
        const off = pull ? -Math.round((2 * (len - k)) / len) : 0;
        const y = top - 2 - (len - 1) + k;
        if (k === 0) {
          rect(ctx, tx + off, y, 2, 1, knobs[i]);
          px(ctx, tx + off, y, SP.h);
        } else if (k >= len - 2) {
          rect(ctx, tx + off, y, 2, 1, k === len - 2 ? SP.Y : SP.G);
        } else {
          px(ctx, tx + off, y, SP.W);
          px(ctx, tx + off + 1, y, SP.V);
        }
      }
    }
  }

  /** Bandeja de goteo, el vaso que se está llenando y los que corren por la barra. */
  private drawTray(ctx: Ctx, holding: boolean) {
    const { x0, w, top, tapX } = this.grifoGeom();
    const ty = BAR_TOP - 2;
    rect(ctx, x0 - 3, ty, w + 6, 2, SP.S);
    for (let x = x0 - 2; x < x0 + w + 2; x += 2) px(ctx, x, ty, SP.l);
    rect(ctx, x0 - 4, ty, 1, 2, SP.k);
    rect(ctx, x0 + w + 3, ty, 1, 2, SP.k);
    const tx = tapX(0);
    const gx = tx - 2;
    const gTop = top + 5;
    const gBot = ty - 1;
    if (holding || sceneBus.fill > 0) {
      const lvl = Math.max(0, Math.min(1.12, sceneBus.fill));
      const hgt = gBot - gTop; // 8
      // cristal
      ctx.globalAlpha = 0.28;
      rect(ctx, gx + 1, gTop, 4, hgt, SP.q);
      ctx.globalAlpha = 1;
      const fh = Math.round(Math.min(1, lvl) * hgt);
      if (fh > 0) {
        rect(ctx, gx + 1, gBot - fh, 4, fh, SP.a);
        rect(ctx, gx + 1, gBot - fh, 4, Math.max(1, Math.floor(fh / 2)), SP.A);
        // espuma: dos deos
        const foam = Math.min(fh, 2);
        rect(ctx, gx + 1, gBot - fh, 4, foam, SP.f);
        if (fh > 4 && !this.reduced) px(ctx, gx + 2 + (Math.floor(this.time * 9) % 2), gBot - 2 - (Math.floor(this.time * 6) % Math.max(1, fh - 3)), SP.Y);
      }
      if (lvl > 1) {
        rect(ctx, gx, gTop - 1, 6, 1, SP.f);
        px(ctx, gx, gTop, SP.f);
      }
      rect(ctx, gx, gTop, 1, hgt + 1, SP.l);
      rect(ctx, gx + 5, gTop, 1, hgt + 1, SP.s);
      rect(ctx, gx, gBot, 6, 1, SP.l);
      if (holding) {
        // chorro dorado del caño al vaso
        for (let y = top + 5; y < gBot - fh; y++) px(ctx, tx + ((y + Math.floor(this.time * 20)) % 4 === 0 ? 1 : 0), y, SP.A);
        // brazo corto: del hombro a la maneta, agarrada por abajo junto a la virola
        const st = this.L.staff[0];
        const sx = st.x + 12;
        const sy = STAFF_Y + 14;
        const hx = tx - 2;
        const hy = top - 4;
        const ex = sx + 2;
        const ey = Math.round((sy + hy) / 2) + 1;
        line(ctx, sx, sy, ex, ey, '#faf7ee');
        line(ctx, sx + 1, sy, ex + 1, ey, '#faf7ee');
        line(ctx, ex, ey, hx, hy + 1, '#faf7ee');
        line(ctx, ex + 1, ey, hx + 1, hy + 1, '#cdbf9c');
        rect(ctx, hx, hy, 2, 2, SP.p);
        px(ctx, hx + 1, hy + 1, SP.P);
      }
    }
    // vasos que corren por la barra
    for (const sl of this.slides) {
      const x = Math.round(sl.x);
      rect(ctx, x, BAR_TOP - 7, 4, 2, SP.f);
      rect(ctx, x, BAR_TOP - 5, 4, 5, SP.A);
      rect(ctx, x + 3, BAR_TOP - 5, 1, 5, SP.a);
      px(ctx, x, BAR_TOP - 4, SP.i);
    }
  }

  /** El camarero, vaso a la boca: el brazo sube del hombro a la barbilla y la cerveza baja (t de 0 a 1). */
  private drawSip(ctx: Ctx, x: number, t: number) {
    const sx = x + 12;
    const sy = STAFF_Y + 14;
    const ex = x + 14;
    const ey = STAFF_Y + 12;
    const hx = x + 10;
    const hy = STAFF_Y + 11;
    // la manga de la camisa blanca del camarero, en su paleta de persona
    line(ctx, sx, sy, ex, ey, PALETTE.h);
    line(ctx, sx + 1, sy, ex + 1, ey, PALETTE.h);
    line(ctx, ex, ey, hx + 1, hy, PALETTE.h);
    line(ctx, ex + 1, ey + 1, hx + 2, hy + 1, PALETTE.b);
    const gx = x + 9;
    const gTop = STAFF_Y + 6;
    const gh = 5;
    const beer = Math.max(0, Math.round((gh - 1) * (1 - Math.min(1, t))));
    rect(ctx, gx, gTop, 1, gh, SP.l);
    rect(ctx, gx + 3, gTop, 1, gh, SP.s);
    rect(ctx, gx, gTop + gh, 4, 1, SP.l);
    if (beer > 0) {
      rect(ctx, gx + 1, gTop + gh - beer, 2, beer, SP.A);
      rect(ctx, gx + 1, gTop + gh - beer, 2, 1, SP.f);
    }
    rect(ctx, hx, hy, 2, 2, SP.p);
    px(ctx, hx + 1, hy + 1, SP.P);
  }

  /** Tele con el partido: gradas, vallas, césped rayado, jugadores y el marcador. */
  private drawTele(ctx: Ctx) {
    const x = this.L.tele + 2;
    const y = 18;
    const W2 = 22;
    const t = this.reduced ? 0 : this.time;
    // grada
    for (let i = 0; i < W2; i++) {
      const c = ['#c4432f', '#efe6cf', '#2e7d4f', '#d9a63a', '#6f9fc8'][(i * 7 + Math.floor(t * 2) * (i % 3 === 0 ? 1 : 0)) % 5];
      px(ctx, x + i, y, (i + Math.floor(t * 3)) % 4 === 0 ? '#1c1c20' : c);
      px(ctx, x + i, y + 1, i % 2 ? '#2b2b30' : ['#efe6cf', '#c4432f', '#2e7d4f'][(i * 5) % 3]);
    }
    // vallas de publicidad
    for (let i = 0; i < W2; i++) px(ctx, x + i, y + 2, ['#c4432f', '#c4432f', '#efe6cf', '#2f5f8f', '#2f5f8f', '#d9a63a'][Math.floor((i + Math.floor(t * 1.5)) / 2) % 6]);
    // césped a rayas
    for (let r = 3; r < 13; r++) for (let i = 0; i < W2; i++) px(ctx, x + i, y + r, Math.floor(i / 3) % 2 ? '#3f8f4c' : '#367f42');
    // líneas
    const lc = '#e8f0e0';
    rect(ctx, x, y + 3, W2, 1, lc);
    rect(ctx, x + 11, y + 3, 1, 10, lc);
    for (let a = 0; a < 16; a++) px(ctx, Math.round(x + 11 + Math.cos((a / 16) * Math.PI * 2) * 3), Math.round(y + 8 + Math.sin((a / 16) * Math.PI * 2) * 2.4), lc);
    rect(ctx, x + 18, y + 5, 4, 1, lc);
    rect(ctx, x + 18, y + 11, 4, 1, lc);
    rect(ctx, x + 18, y + 5, 1, 7, lc);
    // jugadores: rojiblancos contra verdiblancos
    const players: [number, number, string][] = [];
    for (let k = 0; k < 4; k++) {
      players.push([x + 3 + ((Math.round(Math.sin(t * 0.8 + k * 1.7) * 3) + k * 4 + 22) % 20), y + 5 + ((k * 3) % 6), '#c4432f']);
      players.push([x + 4 + ((Math.round(Math.cos(t * 0.7 + k * 2.1) * 3) + k * 5 + 22) % 19), y + 6 + ((k * 4 + 1) % 6), '#2e7d4f']);
    }
    for (const [px0, py0, c] of players) {
      px(ctx, px0, py0, c);
      px(ctx, px0, py0 + 1, '#efe6cf');
    }
    // balón
    const bx = x + 2 + Math.round(((Math.sin(t * 1.3) + 1) / 2) * 17);
    const by = y + 6 + Math.round(((Math.cos(t * 1.1) + 1) / 2) * 5);
    px(ctx, bx, by, '#ffffff');
    // marcador
    rect(ctx, x + 1, y + 1, 9, 3, '#111114');
    px(ctx, x + 2, y + 2, '#c4432f');
    px(ctx, x + 4, y + 2, '#ffffff');
    px(ctx, x + 5, y + 2, '#8a8a8a');
    px(ctx, x + 6, y + 2, '#ffffff');
    px(ctx, x + 8, y + 2, '#2e7d4f');
    // reflejo del cristal
    ctx.globalAlpha = 0.1;
    line(ctx, x + 14, y, x + 21, y + 7, '#ffffff');
    line(ctx, x + 15, y, x + 21, y + 6, '#ffffff');
    ctx.globalAlpha = 1;
  }
}

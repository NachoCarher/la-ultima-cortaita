// Personas de la escena, de perfil (12×24), generadas por capas con la misma
// configuración que los retratos: así Manolo es Manolo en la Libreta y en la barra.
import type { ParroquianoDef } from '../engine/types';
import { PALETTE } from '../sprites/palette';
import { PORTRAIT_CFG, portrait, type PortraitCfg } from '../sprites/portraits';
import { bake, Grid, type Baked } from './bake';
import { REGULAR_LOOK } from './regulars';

export type Pose = 'stand' | 'walk' | 'hold' | 'drink' | 'sit' | 'sitDrink' | 'tray' | 'trayWalk';

export interface PersonCfg extends PortraitCfg {
  pants?: string;
  /** colores de la bufanda (por defecto, rojiblanca) */
  scarf?: [string, string];
  /** tipo de personaje: decide qué dice en la barra */
  kind?: Kind;
}

export type Kind =
  | 'normal'
  | 'betico'
  | 'sevillista'
  | 'flamenca'
  | 'guiri'
  | 'abuela'
  | 'jubilado'
  | 'cura'
  | 'albanil'
  | 'costalero'
  | 'senorito'
  | 'ejecutivo'
  | 'moderno'
  | 'cunao'
  | 'rockero'
  | 'torero'
  | 'periodista';

/** Un tono más oscuro de cada color de PALETTE (sombreado de tres tonos). */
export const DARK: Record<string, string> = {
  k: 'x', x: 'x', c: 'b', h: 'l', b: 'B', B: 'W', t: 'T', T: 'Q', w: 'W', W: 'N', g: 'G', G: 'W', o: 'O', O: 'E',
  y: 'Q', Y: 'y', f: 'b', r: 'R', R: 'N', n: 'N', N: 'x', s: 'S', S: 'x', l: 's', p: 'P', P: 'n', e: 'E', E: 'O',
  u: 'U', U: 'x', m: 'b', v: 'V', V: 'x', q: 'Q', Q: 'R', i: 'G', a: 'o',
};
const dk = (c: string) => DARK[c] ?? 'k';

// Marcadores (no son colores de PALETTE): @ pelo, % pelo en sombra, ~ piel, ^ piel en sombra,
// & camisa, * camisa en sombra, + segundo color, = pantalón, - pantalón en sombra, ! zapatos.
const HEAD = [
  '............',
  '............',
  '....kkkk....',
  '...k@@@@k...',
  '..k@@@@@@k..',
  '..k%@@@@~~k.',
  '..k%@@@~k~k.',
  '..k%@^~~~~~k',
  '..k%^~~~~~k.',
  '...k^~~~^k..',
  '....kk^~k...',
];
const TORSO = [
  '...k&&&&&k..',
  '..k&&&&&&&k.',
  '..k*&&&*&&k.',
  '..k*&&&*&&k.',
  '..k*&&&*&&k.',
  '..k*&&&~~&k.',
];
const LEGS: Record<'stand' | 'walk' | 'sit', string[]> = {
  stand: ['...k=====k..', '...k=====k..', '...k==-==k..', '...k=-k=-k..', '...k=-k=-k..', '...k=-k=-k..', '..k!!kk!!!k.'],
  walk: ['...k=====k..', '...k=====k..', '..k==-k==k..', '..k=-k.k=-k.', '.k=-k...k=-k', '.k=-k...k=-k', 'k!!k....k!!k'],
  // sentado: el cuerpo baja 3 filas (se rellenan arriba al final)
  sit: ['..k========k', '...kkkkkk=-k', '........k=-k', '.......k!!!k'],
};

function buildProfile(cfg: PersonCfg, pose: Pose): string[] {
  const out = colorize(buildGrid(cfg, pose), cfg).rows();
  return pose === 'sit' || pose === 'sitDrink' ? ['............', '............', '............', ...out] : out;
}

/** El perfil con marcadores (pelo, piel, camisa…) todavía sin colorear. */
function buildGrid(cfg: PersonCfg, pose: Pose): Grid {
  const legs = pose === 'walk' || pose === 'trayWalk' ? LEGS.walk : pose === 'sit' || pose === 'sitDrink' ? LEGS.sit : LEGS.stand;
  const g = new Grid([...HEAD, ...TORSO, ...legs]);

  // ── Pelo ──
  switch (cfg.hair) {
    case 'bald':
      g.row(3, 4, '^^^^');
      g.row(4, 4, '^~~~~');
      g.row(5, 4, '~~~~');
      g.row(6, 4, '~~~');
      g.set(7, 4, '~');
      break;
    case 'long':
      for (let r = 8; r <= 13; r++) {
        g.set(r, 1, 'k');
        g.set(r, 2, '@');
        g.set(r, 3, '%');
      }
      g.set(14, 2, 'k');
      g.set(14, 3, 'k');
      break;
    case 'bun':
      g.row(1, 2, 'kkk');
      g.row(2, 1, 'k@%k');
      g.row(3, 1, 'kk');
      break;
    case 'curly':
      g.row(1, 4, 'k.k.k');
      g.row(2, 3, 'k@k@k@k');
      g.row(3, 2, 'k@@@@@@k');
      g.set(4, 1, 'k');
      g.set(4, 2, '@');
      break;
    case 'gelled':
      g.row(1, 5, 'kkkk');
      g.row(2, 4, 'k@@@@k');
      g.row(3, 8, '@@k');
      break;
    default:
      break;
  }

  // ── Sombrero ──
  switch (cfg.hat) {
    case 'chef':
      g.row(0, 3, 'kkkkkk');
      g.row(1, 2, 'khhhhhhk');
      g.row(2, 2, 'khhhhhhk');
      g.row(3, 2, 'khlhhlhk');
      g.row(4, 2, 'kllllllk');
      break;
    case 'cap':
      g.row(2, 4, 'kkkkk');
      g.row(3, 3, 'khhhhhk');
      g.row(4, 2, 'khhhhhhkkk');
      break;
    case 'montera':
      g.row(1, 2, 'kk..kk');
      g.row(2, 2, 'kNNkkNNk');
      g.row(3, 2, 'kNNNNNNk');
      g.row(4, 2, 'kNNNNNNk');
      break;
    case 'mantilla':
      g.row(0, 2, 'kNkNk');
      g.row(1, 2, 'kNNNNk');
      g.row(2, 2, 'kNNNNNk');
      for (let r = 3; r <= 13; r++) {
        g.set(r, 1, 'k');
        g.set(r, 2, r % 2 ? 'N' : 'x');
      }
      break;
    case 'flor':
      g.row(2, 7, 'krk');
      g.row(3, 6, 'krRrk');
      g.row(4, 7, 'kek');
      break;
    case 'casco':
      g.row(1, 3, 'kkkkkk');
      g.row(2, 2, 'keeEeeek');
      g.row(3, 2, 'keeeeeeek');
      g.row(4, 2, 'kkkkkkkk');
      break;
    case 'costal':
      g.row(2, 3, 'kkkkkk');
      g.row(3, 2, 'khhhhhhk');
      g.row(4, 2, 'khlhhlhk');
      for (let r = 5; r <= 12; r++) {
        g.set(r, 1, 'k');
        g.set(r, 2, 'h');
        g.set(r, 3, r % 3 ? 'h' : 'l');
      }
      break;
    case 'paja':
      g.row(1, 4, 'kkkk');
      g.row(2, 3, 'kiiiik');
      g.row(3, 3, 'kGGGGk');
      g.row(4, 0, 'kkiiiiiiiikk');
      break;
    default:
      break;
  }

  // ── Cara ──
  if (cfg.glasses) {
    const sun = cfg.glasses === 'sol';
    g.row(6, 5, sun ? 'kkkk' : 'SSkS');
    g.set(6, 9, sun ? 'k' : 'S');
  }
  if (cfg.blush) g.set(8, 8, 'r');
  if (cfg.mustache) g.row(8, 8, '%%');
  if (cfg.beard) {
    g.set(8, 4, '%');
    g.row(9, 4, '%%%%%');
    g.row(8, 8, '%%');
  }
  if (cfg.earring) g.set(8, 5, 'g');

  // ── Camisa ──
  switch (cfg.shirtStyle) {
    case 'rayas':
      for (const r of [12, 14, 16]) for (let c = 3; c <= 9; c++) if (g.get(r, c) === '&') g.set(r, c, '+');
      break;
    case 'chaleco':
      for (let r = 11; r <= 16; r++) for (const c of [3, 4, 5, 6, 8]) if (g.get(r, c) === '&' || g.get(r, c) === '*') g.set(r, c, '+');
      break;
    case 'lunares':
      for (const [r, c] of [[12, 5], [13, 8], [14, 4], [15, 6], [16, 9], [12, 9]]) if (g.get(r, c) === '&') g.set(r, c, '+');
      break;
    case 'luces':
      for (let r = 11; r <= 16; r++) g.set(r, 3, '+');
      g.row(12, 6, '++');
      g.row(16, 4, '+_+_+');
      break;
    default:
      break;
  }
  switch (cfg.neck) {
    case 'pajarita':
      g.row(11, 8, 'xR');
      break;
    case 'corbata':
      g.set(11, 8, 'R');
      for (let r = 12; r <= 15; r++) g.set(r, 9, 'R');
      break;
    case 'alzacuello':
      g.set(11, 8, 'h');
      break;
    case 'bufanda': {
      const [a, b] = cfg.scarf ?? ['r', 'h'];
      g.row(10, 5, a + b + a + b);
      g.row(11, 3, a + b + a + b + a);
      g.set(12, 3, b);
      g.set(13, 3, a);
      break;
    }
    case 'medalla':
      g.set(11, 8, 'G');
      g.set(12, 9, 'g');
      break;
    case 'acreditacion':
      g.set(11, 8, 'e');
      g.set(12, 9, 'e');
      g.set(13, 9, 'h');
      g.set(14, 9, 'h');
      break;
    default:
      break;
  }

  // ── Brazos según la pose ──
  const clearArm = () => {
    for (const r of [13, 14, 15]) if (g.get(r, 7) === '*') g.set(r, 7, '&');
    g.row(16, 7, '&&');
  };
  if (pose === 'hold' || pose === 'sit') {
    // vaso a la altura del pecho
    clearArm();
    g.set(13, 7, '*');
    g.set(14, 8, '*');
    g.row(14, 9, '~~');
    g.row(11, 9, 'ff');
    g.row(12, 9, 'YY');
    g.row(13, 9, 'Yy');
  } else if (pose === 'drink' || pose === 'sitDrink') {
    // vaso a la boca
    clearArm();
    g.set(12, 8, '*');
    g.set(11, 9, '*');
    g.row(10, 9, '~~');
    g.row(7, 10, 'ff');
    g.row(8, 10, 'YY');
    g.row(9, 10, 'Yy');
  } else if (pose === 'tray' || pose === 'trayWalk') {
    // bandeja en alto con una cortaita y una tapa
    clearArm();
    g.set(12, 8, '*');
    g.set(11, 9, '*');
    g.set(10, 9, '~');
    g.row(9, 7, 'sssss');
    g.row(8, 8, 'f');
    g.row(7, 8, 'f');
    g.row(8, 10, 'TT');
  }

  return g;
}

/** Marcadores → colores de PALETTE. */
function colorize(g: Grid, cfg: PersonCfg): Grid {
  const skin = cfg.skin ?? 'p';
  const pants = cfg.pants ?? 'U';
  const map: Record<string, string> = {
    '@': cfg.hairColor,
    '%': dk(cfg.hairColor),
    '~': skin,
    '^': dk(skin),
    '&': cfg.shirt,
    '*': dk(cfg.shirt),
    '+': cfg.shirt2 ?? 'k',
    '=': pants,
    '-': dk(pants),
    '!': pants === 'x' || pants === 'N' ? 'W' : 'x',
  };
  return g.map((ch) => map[ch] ?? ch);
}

function cfgKey(cfg: PersonCfg) {
  return JSON.stringify(cfg);
}

/** Sprite de perfil mirando a la derecha (flip = mirando a la izquierda). */
export function personSprite(cfg: PersonCfg, pose: Pose, flip: boolean): Baked {
  const key = `p:${cfgKey(cfg)}:${pose}`;
  return bake(key, buildProfile(cfg, pose), PALETTE, flip);
}

/** Retrato de frente (detrás de la barra o en la ventanilla de la cocina). `blink` cierra los ojos. */
export function frontSprite(id: string, blink = false): Baked {
  const cfg = PORTRAIT_CFG[id];
  let rows = portrait(cfg);
  if (blink) {
    const skin = cfg.skin ?? 'p';
    const lid = skin === 'p' ? 'P' : 'n';
    rows = rows.map((r, i) => (i === 7 ? r.replace(/k/g, (m, off: number) => (off > 3 && off < 12 ? lid : m)) : r));
  }
  return bake(`f:${id}:${blink ? 1 : 0}`, rows, PALETTE);
}

/** El parroquiano de la barra: su retrato de la Libreta con los colores de su caricatura. */
export function parroquianoCfg(def: ParroquianoDef): PersonCfg | null {
  const c = PORTRAIT_CFG[def.sprite];
  if (!c) return null;
  return { ...c, pants: PARROQUIANO_PANTS[def.sprite] ?? 'U', ...REGULAR_LOOK[def.id]?.cfg };
}

/**
 * Parroquiano de perfil (16×24, dos columnas más a cada lado que un cliente): el perfil de pie, o
 * bebiendo, con su caricatura encima (regulars.ts). `frame` 1 es su animación.
 */
export function regularSprite(id: string, cfg: PersonCfg, pose: Pose, flip: boolean, frame: 0 | 1): Baked {
  const drinking = pose === 'drink' || pose === 'sitDrink';
  const key = `r:${id}:${cfgKey(cfg)}:${drinking ? 1 : 0}:${frame}`;
  const g = new Grid(buildGrid(cfg, drinking ? 'drink' : 'stand').rows().map((r) => `..${r}..`));
  const look = REGULAR_LOOK[id];
  look?.draw(g, { frame, drinking });
  const L = look?.lienzo;
  if (!L || drinking) return bake(key, colorize(g, cfg).rows(), PALETTE, flip);
  // lienzo grande: filas vacías arriba y columnas vacías por delante (a la derecha, antes de voltear)
  const ancho = g.rows()[0].length + L.right;
  const big = new Grid([...Array.from({ length: L.top }, () => '.'.repeat(ancho)), ...g.rows().map((r) => r + '.'.repeat(L.right))]);
  look.drawLienzo?.(big, { frame, drinking });
  return bake(key, colorize(big, cfg).rows(), PALETTE, flip);
}

/** Lo que sobresale el sprite de un parroquiano de sus 16×24 (para colocarlo): filas arriba y columnas por delante. */
export function lienzoDe(id: string, pose: Pose): { top: number; right: number } {
  const drinking = pose === 'drink' || pose === 'sitDrink';
  return (!drinking && REGULAR_LOOK[id]?.lienzo) || { top: 0, right: 0 };
}

const PARROQUIANO_PANTS: Record<string, string> = {
  p_manolo: 'W',
  p_maricarmen: 'x',
  p_costalero: 'h',
  p_torero: 'g',
  p_parroco: 'x',
  p_inspector: 'S',
  p_reme: 'V',
  p_influencer: 'h',
  p_taxista: 'N',
};

// ── Clientes anónimos: variedad determinista ──
const HAIRS: PortraitCfg['hair'][] = ['short', 'short', 'short', 'long', 'long', 'bald', 'curly', 'bun', 'gelled'];
const HAIR_COLORS = ['N', 'N', 'n', 'x', 'S', 'l', 'T', 'W', 'q', 'Y'];
const SHIRTS = ['u', 'U', 'r', 'o', 'O', 'e', 'b', 'h', 'v', 'g', 'B', 'w', 'q', 'i', 'R', 'a', 'V', 'E'];
const PANTS = ['U', 'U', 'N', 'S', 'W', 'x', 'B', 'n', 'b'];
const SKINS = ['p', 'p', 'p', 'P', 'P', 'n'];

export interface CrowdOpts {
  scarf?: boolean;
  flower?: boolean;
  derbi?: boolean;
  feria?: boolean;
  semanaSanta?: boolean;
  calor?: boolean;
}

type Pick = <T>(a: readonly T[]) => T;

/** Personajes reconocibles de cualquier bar de Sevilla. Parten de una persona normal y la "visten". */
const ARCHETYPES: { kind: Kind; w: (o: CrowdOpts) => number; dress: (c: PersonCfg, pick: Pick, rnd: () => number) => void }[] = [
  { kind: 'betico', w: (o) => (o.derbi ? 6 : 1.4), dress: (c, pick, rnd) => {
    c.shirt = 'h'; c.shirt2 = 'e'; c.shirtStyle = 'rayas';
    if (rnd() < 0.6) { c.neck = 'bufanda'; c.scarf = ['e', 'h']; }
    if (rnd() < 0.3) c.mustache = true;
    c.pants = pick(['U', 'N', 'S']);
  } },
  { kind: 'sevillista', w: (o) => (o.derbi ? 6 : 1.4), dress: (c, pick, rnd) => {
    c.shirt = 'h'; c.shirtStyle = undefined;
    if (rnd() < 0.7) { c.neck = 'bufanda'; c.scarf = ['r', 'h']; } else { c.shirt2 = 'r'; c.shirtStyle = 'rayas'; }
    c.pants = pick(['x', 'N', 'U']);
  } },
  { kind: 'flamenca', w: (o) => (o.feria ? 7 : 0.8), dress: (c, pick) => {
    c.hair = pick(['bun', 'long'] as const); c.hairColor = pick(['N', 'x', 'n']);
    c.hat = 'flor'; c.earring = true; c.blush = true;
    c.shirt = pick(['r', 'R', 'i', 'u', 'h']); c.shirt2 = c.shirt === 'h' ? 'r' : 'h'; c.shirtStyle = 'lunares';
    c.pants = c.shirt; c.mustache = false; c.beard = false;
  } },
  { kind: 'guiri', w: (o) => (o.calor ? 4 : 1.2), dress: (c, pick, rnd) => {
    c.skin = 'p'; c.blush = true; c.hairColor = pick(['Y', 'i', 'q']); c.hair = pick(['short', 'long', 'curly'] as const);
    if (rnd() < 0.5) c.hat = 'paja'; else c.glasses = 'sol';
    c.shirt = pick(['i', 'a', 'q', 'u']); c.shirt2 = 'h'; c.shirtStyle = rnd() < 0.5 ? 'lunares' : undefined;
    c.pants = 'b';
  } },
  { kind: 'abuela', w: (o) => (o.semanaSanta ? 2.5 : 1.2), dress: (c, pick, rnd) => {
    c.hair = 'bun'; c.hairColor = pick(['l', 'S']); c.glasses = rnd() < 0.7; c.mustache = false; c.beard = false;
    c.shirt = pick(['v', 'V', 'N', 'U']); c.shirt2 = 'h'; c.shirtStyle = rnd() < 0.5 ? 'lunares' : undefined;
    c.pants = c.shirt; c.neck = 'medalla';
    if (rnd() < 0.15) c.hat = 'mantilla';
  } },
  { kind: 'jubilado', w: () => 1.6, dress: (c, pick, rnd) => {
    c.hair = pick(['bald', 'short'] as const); c.hairColor = pick(['l', 'S']); c.mustache = rnd() < 0.6;
    c.glasses = rnd() < 0.5; c.shirt = pick(['b', 'B', 'h']); c.shirt2 = pick(['n', 'W', 'S']); c.shirtStyle = 'chaleco';
    c.pants = pick(['S', 'n', 'W']);
    if (rnd() < 0.3) c.hat = 'cap';
  } },
  { kind: 'cura', w: (o) => (o.semanaSanta ? 2 : 0.4), dress: (c) => {
    c.shirt = 'x'; c.shirtStyle = undefined; c.neck = 'alzacuello'; c.pants = 'x'; c.hair = 'short'; c.hairColor = 'S'; c.glasses = true;
  } },
  { kind: 'albanil', w: () => 1, dress: (c, pick, rnd) => {
    c.hat = 'casco'; c.shirt = pick(['q', 'o', 'i']); c.shirtStyle = undefined; c.pants = 'U'; c.mustache = rnd() < 0.5; c.hair = 'short';
  } },
  { kind: 'costalero', w: (o) => (o.semanaSanta ? 5 : 0.3), dress: (c) => {
    c.hat = 'costal'; c.shirt = 'x'; c.shirtStyle = undefined; c.pants = 'x'; c.hair = 'short';
  } },
  { kind: 'senorito', w: (o) => (o.feria ? 3 : 0.9), dress: (c, pick) => {
    c.hair = 'gelled'; c.hairColor = pick(['N', 'x', 'n']); c.mustache = true; c.beard = false;
    c.shirt = 'h'; c.shirt2 = pick(['U', 'N', 'x']); c.shirtStyle = 'chaleco'; c.neck = 'pajarita'; c.pants = c.shirt2;
  } },
  { kind: 'ejecutivo', w: () => 1, dress: (c, pick, rnd) => {
    c.shirt = pick(['h', 'u']); c.shirtStyle = undefined; c.neck = 'corbata'; c.pants = pick(['S', 'U', 'x']); c.glasses = rnd() < 0.4;
    c.hair = pick(['short', 'gelled', 'bald'] as const);
  } },
  { kind: 'moderno', w: () => 1, dress: (c, pick, rnd) => {
    c.beard = true; c.glasses = true; c.hair = pick(['gelled', 'curly', 'bun'] as const);
    c.hairColor = rnd() < 0.3 ? pick(['v', 'u', 'e']) : pick(['N', 'x']);
    c.shirt = pick(['U', 'h', 'E']); c.shirt2 = pick(['h', 'U']); c.shirtStyle = 'rayas'; c.earring = rnd() < 0.5; c.pants = pick(['b', 'U']);
  } },
  { kind: 'cunao', w: () => 2, dress: (c, pick, rnd) => {
    c.hair = pick(['short', 'gelled', 'bald'] as const); c.mustache = rnd() < 0.5; c.beard = !c.mustache && rnd() < 0.4;
    c.glasses = rnd() < 0.6 ? 'sol' : false; c.neck = 'medalla';
    c.shirt = pick(['u', 'a', 'h', 'R', 'q']); c.shirtStyle = undefined; c.pants = pick(['b', 'U']);
  } },
  { kind: 'rockero', w: () => 0.6, dress: (c, pick) => {
    c.hair = 'long'; c.hairColor = pick(['x', 'N', 'S']); c.beard = true; c.earring = true; c.shirt = 'x'; c.shirtStyle = undefined; c.pants = 'U'; c.glasses = 'sol';
  } },
  { kind: 'torero', w: (o) => (o.feria ? 1 : 0.15), dress: (c) => {
    c.hat = 'montera'; c.shirt = 'g'; c.shirt2 = 'G'; c.shirtStyle = 'luces'; c.pants = 'g'; c.hair = 'short'; c.hairColor = 'x';
  } },
  { kind: 'periodista', w: () => 0.4, dress: (c, pick) => {
    c.neck = 'acreditacion'; c.glasses = true; c.shirt = pick(['u', 'b', 'h']); c.shirtStyle = undefined;
  } },
];

export function randomCfg(rnd: () => number, opts: CrowdOpts = {}): PersonCfg {
  const pick: Pick = (a) => a[Math.floor(rnd() * a.length)];
  const hair = pick(HAIRS);
  const cfg: PersonCfg = {
    hair,
    hairColor: pick(HAIR_COLORS),
    skin: pick(SKINS),
    shirt: pick(SHIRTS),
    pants: pick(PANTS),
    kind: 'normal',
  };
  if (rnd() < 0.12) cfg.glasses = rnd() < 0.3 ? 'sol' : true;
  if (hair !== 'long' && hair !== 'bun' && rnd() < 0.2) cfg.mustache = true;
  if (hair !== 'long' && hair !== 'bun' && rnd() < 0.08) cfg.beard = true;
  if (rnd() < 0.18) {
    cfg.shirtStyle = pick(['rayas', 'lunares', 'chaleco'] as const);
    cfg.shirt2 = pick(['h', 'k', 'N', 'g', 'b']);
  }
  if (rnd() < 0.07) cfg.hat = 'cap';
  if (opts.flower && (hair === 'long' || hair === 'bun') && rnd() < 0.7) cfg.hat = 'flor';
  if (opts.scarf && rnd() < 0.45) cfg.neck = 'bufanda';

  // Seis de cada diez son "personajes"; el resto, gente normal
  if (rnd() < 0.6) {
    const ws = ARCHETYPES.map((a) => a.w(opts));
    let t = rnd() * ws.reduce((x, y) => x + y, 0);
    const a = ARCHETYPES.find((_, i) => (t -= ws[i]) < 0) ?? ARCHETYPES[0];
    a.dress(cfg, pick, rnd);
    cfg.kind = a.kind;
  }
  return cfg;
}

export type StaffPose = 'idle' | 'wipeA' | 'wipeB' | 'pour';

/**
 * Personal de barra de frente, de la cabeza a la cintura (16×22): el retrato de siempre
 * con brazos, manos y mandil. La barra tapa de la cintura para abajo.
 */
export function staffSprite(id: string, pose: StaffPose, blink = false): Baked {
  const key = `st:${id}:${pose}:${blink ? 1 : 0}`;
  const cfg = PORTRAIT_CFG[id];
  const head = frontRows(id, blink);
  const apron = id === 'encargado' ? null : 'x';
  const body = new Grid([
    '.k&*&&&&&&&&*&k.',
    '.k&*&&&&&&&&*&k.',
    '.k&*&&&&&&&&*&k.',
    '.k~k&&&&&&&&k~k.',
    '..kk========kk..',
    '...k========k...',
  ]);
  if (cfg.shirtStyle === 'chaleco') for (let r = 0; r < 3; r++) for (const c of [4, 5, 10, 11]) body.set(r, c, '+');
  if (cfg.neck === 'corbata') for (let r = 0; r < 2; r++) body.row(r, 7, 'RR');
  if (pose === 'wipeA' || pose === 'wipeB') {
    // saca brillo a un vaso a la altura del pecho
    const o = pose === 'wipeB' ? 1 : 0;
    body.row(3, 2, '&');
    body.row(3, 13, '&');
    body.row(0, 6 + o, 'lh');
    body.row(1, 6 + o, 'll');
    body.row(2, 5 + o, '~cc~');
    body.row(1, 5 + o, '*');
    body.row(1, 9 + o, '*');
  } else if (pose === 'pour') {
    // el brazo derecho se va a la maneta (lo pinta la escena)
    for (let r = 0; r < 4; r++) {
      body.set(r, 12, 'k');
      body.set(r, 13, '.');
      body.set(r, 14, '.');
    }
  }
  const skin = cfg.skin ?? 'p';
  const map: Record<string, string> = {
    '&': cfg.shirt,
    '*': dk(cfg.shirt),
    '+': cfg.shirt2 ?? 'k',
    '~': skin,
    '=': apron ?? cfg.shirt,
  };
  if (!apron) body.row(4, 4, 'kkkkkkkk');
  const rows = [...head, ...body.map((ch) => map[ch] ?? ch).rows()];
  return bake(key, rows, PALETTE);
}

function frontRows(id: string, blink: boolean): string[] {
  const cfg = PORTRAIT_CFG[id];
  let rows = portrait(cfg);
  if (blink) {
    const lid = (cfg.skin ?? 'p') === 'p' ? 'P' : 'n';
    rows = rows.map((r, i) => (i === 7 ? r.replace(/k/g, (m, off: number) => (off > 3 && off < 12 ? lid : m)) : r));
  }
  return rows;
}

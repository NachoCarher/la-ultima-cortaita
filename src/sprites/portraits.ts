// Generador de retratos 16×16 por capas: cara base + pelo + sombrero + accesorios.
// Así los 20 parroquianos, el personal y el CEO comparten estilo sin dibujar cada uno a mano.

export type Hair = 'short' | 'bald' | 'long' | 'bun' | 'curly' | 'gelled';
export type Hat = 'none' | 'chef' | 'cap' | 'montera' | 'mantilla' | 'flor' | 'casco' | 'costal' | 'paja';
export type Neck = 'none' | 'pajarita' | 'corbata' | 'alzacuello' | 'bufanda' | 'medalla' | 'acreditacion';
export type Shirt = 'plain' | 'rayas' | 'chaleco' | 'lunares' | 'luces';

export interface PortraitCfg {
  skin?: string;
  hair: Hair;
  hairColor: string;
  hat?: Hat;
  glasses?: boolean | 'sol';
  /** solo en la Libreta: gafas de sol subidas a la cabeza */
  gafasArriba?: boolean;
  /** solo en la Libreta: color de la gorra (por defecto, blanca) */
  gorra?: string;
  mustache?: boolean;
  beard?: boolean;
  earring?: boolean;
  blush?: boolean;
  shirt: string;
  shirt2?: string;
  shirtStyle?: Shirt;
  neck?: Neck;
}

const BASE = [
  '................',
  '................',
  '......kkkk......',
  '....kkHHHHkk....',
  '...kHHHHHHHHk...',
  '...kHHHHHHHHk...',
  '...kHssssssHk...',
  '...kssxssxssk...',
  '...kssssssssk...',
  '...ksssnnsssk...',
  '....kssmmssk....',
  '.....kssssk.....',
  '...kkkksskkkk...',
  '..kCCCCccCCCCk..',
  '.kCCCCCccCCCCCk.',
  '.kCCCCCCCCCCCCk.',
];

function set(g: string[][], r: number, c: number, ch: string) {
  if (r >= 0 && r < 16 && c >= 0 && c < 16) g[r][c] = ch;
}
function row(g: string[][], r: number, from: number, text: string) {
  for (let i = 0; i < text.length; i++) if (text[i] !== '_') set(g, r, from + i, text[i]);
}

export function portrait(cfg: PortraitCfg): string[] {
  const g = BASE.map((r) => r.split(''));

  // ── Pelo ──
  switch (cfg.hair) {
    case 'bald':
      row(g, 3, 6, 'ssss');
      row(g, 4, 4, 'ssssssss');
      row(g, 5, 4, 'HssssssH');
      break;
    case 'long':
      for (let r = 6; r <= 11; r++) {
        set(g, r, 3, 'H');
        set(g, r, 12, 'H');
        set(g, r, 2, 'k');
        set(g, r, 13, 'k');
      }
      set(g, 12, 2, 'k');
      set(g, 12, 13, 'k');
      set(g, 12, 3, 'H');
      set(g, 12, 12, 'H');
      break;
    case 'bun':
      row(g, 0, 6, 'kkkk');
      row(g, 1, 5, 'kHHHHk');
      row(g, 2, 5, 'kHHHHk');
      break;
    case 'curly':
      row(g, 2, 4, 'kHkHHkHk');
      row(g, 3, 3, 'kHHHHHHHHk');
      break;
    case 'gelled':
      row(g, 2, 5, 'kHHHHk');
      row(g, 1, 7, 'kkkk');
      row(g, 2, 10, 'Hk');
      break;
    case 'short':
      break;
  }

  // ── Sombrero ──
  switch (cfg.hat) {
    case 'chef':
      row(g, 0, 4, 'kkkkkkkk');
      row(g, 1, 3, 'khhhhhhhhk');
      row(g, 2, 3, 'khhhhhhhhk');
      row(g, 3, 3, 'khhhhhhhhk');
      row(g, 4, 3, 'kllllllllk');
      break;
    case 'cap': {
      const c = cfg.gorra ?? 'h';
      row(g, 2, 4, 'kkkkkkkk');
      row(g, 3, 3, `k${c.repeat(8)}k`);
      row(g, 4, 3, `k${c.repeat(8)}k`);
      row(g, 5, 3, 'kkkkkkkkkkkk');
      break;
    }
    case 'montera':
      row(g, 1, 3, 'kk......kk');
      row(g, 2, 2, 'kNNk....kNNk');
      row(g, 3, 3, 'kNNkkkkNNk');
      row(g, 4, 3, 'kNNNNNNNNk');
      break;
    case 'mantilla':
      row(g, 0, 5, 'kNkNkN');
      row(g, 1, 4, 'kNNNNNNk');
      row(g, 2, 4, 'kNNNNNNk');
      for (let r = 4; r <= 12; r++) {
        set(g, r, 2, 'k');
        set(g, r, 3, 'N');
        set(g, r, 12, 'N');
        set(g, r, 13, 'k');
      }
      break;
    case 'flor':
      row(g, 2, 9, 'krrk');
      row(g, 3, 9, 'rRrk');
      row(g, 4, 10, 'rr');
      break;
    case 'casco':
      row(g, 1, 4, 'kkkkkkkk');
      row(g, 2, 3, 'keeEeeEeek');
      row(g, 3, 3, 'keeeeeeeek');
      row(g, 4, 3, 'kkkkkkkkkk');
      break;
    case 'costal':
      row(g, 2, 4, 'kkkkkkkk');
      row(g, 3, 3, 'khhhhhhhhk');
      row(g, 4, 3, 'khlhhlhhlk');
      row(g, 5, 3, 'khhhhhhhhk');
      for (let r = 6; r <= 12; r++) {
        set(g, r, 2, 'k');
        set(g, r, 3, 'h');
      }
      break;
    case 'paja':
      row(g, 1, 5, 'kkkkkk');
      row(g, 2, 4, 'kiiiiiik');
      row(g, 3, 4, 'kGGGGGGk');
      row(g, 4, 1, 'kkiiiiiiiiiikk');
      break;
  }

  // ── Cara ──
  if (cfg.glasses) {
    const sun = cfg.glasses === 'sol';
    const f = sun ? 'k' : 'S';
    const lens = sun ? 'k' : 'x';
    row(g, 7, 5, `${f}${lens}${f}${f}${lens}${f}`);
  }
  if (cfg.gafasArriba) row(g, 4, 5, 'kSkkSk');
  if (cfg.blush) {
    set(g, 8, 5, 'r');
    set(g, 8, 10, 'r');
    set(g, 9, 7, 'r');
    set(g, 9, 8, 'r');
  }
  if (cfg.mustache) row(g, 10, 6, 'HHHH');
  if (cfg.beard) {
    row(g, 9, 4, 'H______H');
    row(g, 10, 5, 'HHmmHH');
    row(g, 11, 6, 'HHHH');
  }
  if (cfg.earring) set(g, 9, 3, 'g');

  // ── Ropa ──
  switch (cfg.shirtStyle) {
    case 'rayas':
      for (let r = 13; r <= 15; r++) for (let c = 2; c <= 13; c += 2) if (g[r][c] === 'C') g[r][c] = 'D';
      break;
    case 'chaleco':
      row(g, 13, 6, 'DccD');
      row(g, 14, 6, 'DccD');
      row(g, 15, 6, 'DDDD');
      row(g, 14, 3, 'D');
      row(g, 14, 12, 'D');
      break;
    case 'lunares':
      row(g, 14, 3, 'D___D___D');
      row(g, 15, 5, 'D___D___D');
      break;
    case 'luces':
      row(g, 13, 3, 'DD');
      row(g, 13, 11, 'DD');
      row(g, 14, 2, 'DCD');
      row(g, 14, 11, 'DCD');
      row(g, 15, 4, 'D______D');
      break;
  }
  switch (cfg.neck) {
    case 'pajarita':
      row(g, 13, 6, 'xRRx');
      break;
    case 'corbata':
      row(g, 13, 7, 'RR');
      row(g, 14, 7, 'RR');
      row(g, 15, 7, 'RR');
      break;
    case 'alzacuello':
      row(g, 13, 7, 'hh');
      break;
    case 'bufanda':
      row(g, 12, 4, 'rhrhrhrh');
      row(g, 13, 4, 'hrhr');
      row(g, 14, 4, 'rh');
      break;
    case 'medalla':
      row(g, 14, 7, 'gg');
      row(g, 13, 6, 'G__G');
      break;
    case 'acreditacion':
      row(g, 13, 6, 'e__e');
      row(g, 14, 6, 'ehhe');
      row(g, 15, 7, 'hh');
      break;
  }

  // ── Placeholders → colores ──
  const skin = cfg.skin ?? 'p';
  const map: Record<string, string> = {
    H: cfg.hairColor,
    s: skin,
    x: 'k',
    n: skin === 'p' ? 'P' : 'n',
    m: skin === 'p' ? 'P' : 'N',
    C: cfg.shirt,
    D: cfg.shirt2 ?? 'k',
    c: cfg.shirtStyle === 'chaleco' ? 'h' : skin,
  };
  return g.map((r) => r.map((ch) => map[ch] ?? ch).join(''));
}

export const PORTRAIT_CFG: Record<string, PortraitCfg> = {
  p_manolo: { hair: 'bald', hairColor: 'l', mustache: true, shirt: 'h', shirtStyle: 'chaleco', shirt2: 'r' },
  p_opositora: { hair: 'long', hairColor: 'N', glasses: true, shirt: 'v' },
  p_cunao: { hair: 'short', hairColor: 'n', mustache: true, shirt: 'q', neck: 'none' },
  p_siempre: { hair: 'short', hairColor: 'S', shirt: 'R', blush: true },
  p_taxista: { hair: 'short', hairColor: 'N', hat: 'cap', mustache: true, shirt: 'h', shirtStyle: 'rayas', shirt2: 'u' },
  p_trianero: { hair: 'curly', hairColor: 'N', skin: 'P', earring: true, shirt: 'h', neck: 'medalla' },
  p_maricarmen: { hair: 'long', hairColor: 'N', hat: 'mantilla', shirt: 'x', neck: 'medalla' },
  p_costalero: { hair: 'short', hairColor: 'N', skin: 'P', hat: 'costal', shirt: 'x', beard: true },
  p_abuelo: { hair: 'short', hairColor: 'l', hat: 'paja', mustache: true, shirt: 'h', shirtStyle: 'chaleco', shirt2: 'u' },
  p_influencer: { hair: 'long', hairColor: 'Y', glasses: 'sol', earring: true, shirt: 'v' },
  p_kevin: { hair: 'short', hairColor: 'q', blush: true, shirt: 'h', shirtStyle: 'rayas', shirt2: 'r' },
  p_pirri: { hair: 'short', hairColor: 'N', shirt: 'h', shirtStyle: 'rayas', shirt2: 'e' },
  p_bufanda: { hair: 'short', hairColor: 'n', shirt: 'h', neck: 'bufanda' },
  p_despedida: { hair: 'short', hairColor: 'n', hat: 'flor', beard: true, shirt: 'r', shirtStyle: 'lunares', shirt2: 'h' },
  p_reme: { hair: 'bun', hairColor: 'l', earring: true, shirt: 'v', neck: 'medalla' },
  p_torero: { hair: 'short', hairColor: 'N', hat: 'montera', shirt: 'g', shirtStyle: 'luces', shirt2: 'G', neck: 'corbata' },
  p_becario: { hair: 'gelled', hairColor: 'n', glasses: true, shirt: 'e', neck: 'acreditacion' },
  p_sevici: { hair: 'short', hairColor: 'T', hat: 'casco', shirt: 'i' },
  p_inspector: { hair: 'short', hairColor: 'S', glasses: true, mustache: true, shirt: 'h', neck: 'corbata' },
  p_parroco: { hair: 'bald', hairColor: 'S', glasses: true, shirt: 'x', neck: 'alzacuello' },
  // Personal y rival
  camarero: { hair: 'short', hairColor: 'N', shirt: 'h', neck: 'pajarita' },
  cocinero: { hair: 'short', hairColor: 'n', hat: 'chef', mustache: true, shirt: 'h' },
  barman: { hair: 'short', hairColor: 'N', mustache: true, shirt: 'h', shirtStyle: 'chaleco', shirt2: 'N' },
  encargado: { hair: 'short', hairColor: 'S', glasses: true, shirt: 'b', neck: 'corbata' },
  pelayo: { hair: 'gelled', hairColor: 'T', shirt: 'u', shirtStyle: 'chaleco', shirt2: 'U', blush: false },
};

/**
 * Lo que la caricatura de la cámara (scene/regulars.ts) dibuja a mano y el retrato de frente necesita para
 * reconocerse igual. Solo en la Libreta: la cámara parte de PORTRAIT_CFG y no debe dibujarlo dos veces.
 */
const RETRATO_LIBRETA: Record<string, Partial<PortraitCfg>> = {
  p_manolo: { hat: 'cap', gorra: 'N' },
  p_cunao: { gafasArriba: true, neck: 'medalla' },
};

export function portraits(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [id, cfg] of Object.entries(PORTRAIT_CFG)) out[id] = portrait({ ...cfg, ...RETRATO_LIBRETA[id] });
  return out;
}

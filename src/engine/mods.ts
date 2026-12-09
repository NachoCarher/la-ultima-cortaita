import { PRODUCT_MAP } from '../content/products';
import { UPGRADES } from '../content/upgrades';
import { FRANJAS, has, type Calendar } from './calendar';
import { eventoMods } from './eventos';
import { BENDICION, CINCO_ESTRELLAS } from './economy';
import { cartaRep } from './carta';
import { empujonMods } from './empujones';
import { aceiteMods } from './freidora';
import { soleraMult } from './solera';
import { twistMods } from './twists';
import { crl, crPer, hasP, mulP, mulPrice } from './util';
import type { Franja, GameState, ProductId, ProductKind, Station } from './types';


/** Todos los modificadores activos en un instante, de cualquier fuente. */
export interface Mods {
  traffic: number;
  station: Record<Station, number>;
  price: number;
  cost: number;
  income: number;
  orders: number;
  kind: Record<ProductKind, number>;
  product: Partial<Record<ProductId, number>>;
  productPrice: Partial<Record<ProductId, number>>;
  fried: number;
  repBonus: number;
  repSpeed: number;
  rival: number;
  /** parte del servicio que falla que no resta reputación (Fama: Trato y Refuerzos), de 0 a 1 */
  perdon: number;
  /** penalización a la reputación por clientes perdidos (multiplicador) */
  lostPenalty: number;
  /** a qué velocidad baja la reputación cuando está por encima de su objetivo (multiplica a `repSpeed`) */
  repBajada: number;
  /** lo que cuesta cambiar el aceite de la freidora (multiplicador) */
  aceite: number;
  pourBonus: number;
  elasticity: number; // >0 si se pueden tocar precios
  available: Partial<Record<ProductId, boolean>>; // forzar disponibilidad (paella)
}

export function baseMods(): Mods {
  return {
    traffic: 1,
    station: { aforo: 1, barra: 1, cocina: 1, sala: 1 },
    price: 1,
    cost: 1,
    income: 1,
    orders: 1,
    kind: { bebida: 1, tapa: 1 },
    product: {},
    productPrice: {},
    fried: 1,
    repBonus: 0,
    repSpeed: 1,
    rival: 1,
    perdon: 0,
    lostPenalty: 1,
    repBajada: 1,
    aceite: 1,
    pourBonus: 1,
    elasticity: 0,
    available: {},
  };
}

const allStations = (m: Mods, f: number) => {
  m.station.aforo *= f;
  m.station.barra *= f;
  m.station.cocina *= f;
  m.station.sala *= f;
};

/** Se pueden tocar los precios desde El Arenal en adelante. */
export function pricingEnabled(s: GameState) {
  return s.barrio >= 8 || s.season > 0;
}

export function collectMods(s: GameState, cal: Calendar): Mods {
  const m = baseMods();

  // ── Franja horaria ──
  m.traffic *= FRANJAS[cal.franjaIndex].traffic;

  // ── Calendario ──
  if (has(cal, 'cuaresma')) {
    mulP(m, 'espinacas', 2);
    mulP(m, 'pavias', 2.2);
  }
  if (has(cal, 'semanaSanta')) {
    m.traffic *= 1.15;
    mulP(m, 'torrijas', 3);
  }
  if (has(cal, 'feria')) mulP(m, 'rebujito', 3);
  if (has(cal, 'verano')) {
    mulP(m, 'tinto', 2.5);
    mulP(m, 'papas', 1.6);
    mulP(m, 'ensaladilla', 1.3);
    mulP(m, 'carrillada', 0.5);
    mulP(m, 'cafe', 0.8);
  }
  if (has(cal, 'agosto')) {
    m.traffic *= 0.85; // media Sevilla está en Matalascañas
    mulP(m, 'tercio', 1.4);
  }
  if (has(cal, 'invierno')) {
    mulP(m, 'carrillada', 1.6);
    mulP(m, 'espinacas', 1.3);
    mulP(m, 'tinto', 0.4);
  }
  if (has(cal, 'navidad')) m.traffic *= 1.3; // compras de Navidad

  // ── Lo que el bar eligió hacer en el evento ──
  eventoMods(s, cal, m);

  // ── Freidora (Cocina) y giro del barrio ──
  aceiteMods(s, m);
  twistMods(s, cal, m);

  // ── Campaña de Brunchify ──
  if (s.rival.active && !s.rival.countered) {
    const k = Math.max(0, 1 - crPer('gabinete') * crl(s, 'gabinete')) * (s.barrio === 9 ? 1.3 : 1);
    const hit = (f: number) => 1 - (1 - f) * k;
    switch (s.rival.active) {
      case 'mimosas':
        m.kind.bebida *= hit(0.75);
        break;
      case 'masaMadre':
        m.kind.tapa *= hit(0.75);
        break;
      case 'influencers':
        m.repBonus -= 0.8 * k;
        break;
      case 'flatWhite':
        mulP(m, 'cafe', hit(0.5));
        break;
      case 'mantas':
        m.station.aforo *= hit(0.8);
        break;
      case 'proveedor':
        m.cost *= 1 + 0.3 * k;
        break;
      case 'conceptStore':
        m.traffic *= hit(0.8);
        break;
      case 'app':
        m.traffic *= hit(0.85);
        m.repBonus -= 0.4 * k;
        break;
    }
  }

  // ── Fama (Mejoras y Carta) y sus empujones ──
  famaMods(s, cal.franja, m);
  empujonMods(s, m);

  // ── Criaderas (Solera) ──
  m.income *= 1 + crPer('barril') * crl(s, 'barril');
  m.traffic *= 1 + crPer('fieles') * crl(s, 'fieles');
  allStations(m, 1 + crPer('manoSanto') * crl(s, 'manoSanto'));
  m.repBonus += crPer('fama') * crl(s, 'fama');
  m.pourBonus *= 1 + crPer('pulso') * crl(s, 'pulso');
  m.aceite *= Math.max(0, 1 - crPer('aceiteGranel') * crl(s, 'aceiteGranel'));

  // ── Solera criada: cada punto multiplica (compuesto) ──
  m.income *= soleraMult(s.soleraTotal);

  // ── Logros: +1 % cada uno ──
  m.income *= 1 + 0.01 * Object.keys(s.achievements).length;

  // ── Racha de cortaitas ──
  if (s.pour.buffUntil > s.time) m.income *= 1 + s.pour.buffPct;

  // ── Parroquianos ──
  if (hasP(s, 'manolo')) mulP(m, 'cafe', 1.1);
  if (hasP(s, 'opositora')) mulPrice(m, 'cafe', 1.05);
  if (hasP(s, 'cunao')) m.pourBonus *= 1.1;
  if (hasP(s, 'loDeSiempre')) m.orders *= 1.03;
  if (hasP(s, 'taxista')) m.traffic *= 1.05;
  if (hasP(s, 'trianero')) m.fried *= 1.1;
  if (hasP(s, 'maricarmen')) mulP(m, 'torrijas', 1.25);
  if (hasP(s, 'costalero')) m.station.sala *= 1.05;
  if (hasP(s, 'influencer')) m.repBonus += 0.1;
  if (hasP(s, 'pirri')) mulP(m, 'cortaita', 1.1);
  if (hasP(s, 'bufanda')) mulP(m, 'tercio', 1.1);
  if (hasP(s, 'despedida')) mulP(m, 'rebujito', 1.25);
  if (hasP(s, 'reme')) m.station.aforo *= 1.05;
  if (hasP(s, 'torero')) m.price *= 1.03;
  if (hasP(s, 'becario')) m.rival *= 0.95;
  if (hasP(s, 'sevici')) mulP(m, 'tinto', 1.15);
  if (hasP(s, 'inspector')) m.cost *= 0.95;
  if (hasP(s, 'parroco')) m.repBajada *= BENDICION;
  if (s.cincoEstrellas) m.income *= 1 + CINCO_ESTRELLAS.ingresos;

  // ── Temporadas de "Brunchify contraataca" ──
  for (const mu of s.mutators) {
    switch (mu) {
      case 'ayuntamiento':
        m.station.aforo *= 0.7;
        break;
      case 'metro':
        m.traffic *= 1.25;
        break;
      case 'calor':
        m.kind.bebida *= 1.4;
        for (const id of ['carrillada', 'espinacas', 'pringa', 'solomillo'] as ProductId[]) mulP(m, id, 0.8);
        break;
      case 'inflacion':
        m.cost *= 1.4;
        m.price *= 1.15;
        break;
      case 'turismo':
        m.traffic *= 1.4;
        m.repSpeed *= 2;
        break;
      case 'ia':
        m.station.sala *= 0.75;
        break;
      case 'nostalgia':
        for (const id of ['cortaita', 'cafe', 'pringa'] as ProductId[]) mulP(m, id, 1.5);
        break;
    }
  }

  if (pricingEnabled(s)) m.elasticity = s.barrio === 8 ? 0.6 : 1.4;
  return m;
}

export function isFried(id: ProductId) {
  return !!PRODUCT_MAP[id].fried;
}

/** Mejoras de Fama: reputación fija y perdón (el de los Refuerzos, solo en su franja). El perdón nunca pasa del 100 %. */
export function famaMods(s: GameState, franja: Franja, m: Mods) {
  for (const u of UPGRADES) {
    const lvl = s.upgrades[u.id] ?? 0;
    if (!u.fama || !lvl) continue;
    if (u.fama.franja && u.fama.franja !== franja) continue;
    m.repBonus += (u.fama.rep ?? 0) * lvl;
    m.perdon += (u.fama.perdon ?? 0) * lvl;
  }
  m.perdon = Math.min(1, m.perdon);
  // la Carta: especialidad y variedad
  m.repBonus += cartaRep(s);
}

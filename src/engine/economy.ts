// Economía de flujo con cuellos de botella.
// clientes → aforo → (barra | cocina) → sala → caja
import { BARRIOS } from '../content/barrios';
import { PRODUCTS } from '../content/products';
import { UPGRADES } from '../content/upgrades';
import type { Calendar } from './calendar';
import { additiveAt, recipeDemand, recipeMult } from './costs';
import type { Mods } from './mods';
import type { Flows, GameState, Limiter, ProductDef, ProductId, Station } from './types';

export const STATIONS: Station[] = ['aforo', 'barra', 'cocina', 'sala'];
const BASE_CAP: Record<Station, number> = { aforo: 4, barra: 3, cocina: 0, sala: 5 };
export const WAGES_PCT = 0.12;
/** Dureza del cuello de botella: cuanto mayor, más se parece a un mínimo estricto. */
const SOFT_P = 6;

/** Fracción servida en una etapa con holgura r = capacidad/carga: mínimo suave (como una cola). */
export function served(r: number): number {
  if (!(r > 0)) return 0;
  if (r > 50) return 1;
  return Math.pow(1 + Math.pow(r, -SOFT_P), -1 / SOFT_P);
}

export const LIMITER_LABEL: Record<Limiter, string> = {
  clientela: 'Clientela',
  aforo: 'Aforo',
  barra: 'Barra',
  cocina: 'Cocina',
  sala: 'Sala',
};

/** Cuánto pesa la reputación en la cuota: con 3 estrellas, lo facturado cuenta tal cual. */
export const reputationFactor = (s: GameState) => s.reputation / 3;

/** Cuota con la que Brunchify se va del barrio. */
export const SHARE_TO_WIN = 0.51;
/** Cuota con la que Brunchify echa la persiana (se ve como «100 %»): desde ahí queda fija al 100 % en ese barrio. */
export const CIERRE_CUOTA = 0.995;

/**
 * #38 «Cinco estrellas»: con la reputación en `gana` o más, +`ingresos` a lo que se factura (y, con ello, a la cuota).
 * Se pierde por debajo de `pierde`, para que no parpadee con cada vaivén.
 */
export const CINCO_ESTRELLAS = { gana: 4.9, pierde: 4.8, ingresos: 0.15 } as const;
/** #38: la Bendición del Párroco: la reputación baja a esta velocidad (sube igual). */
export const BENDICION = 0.5;

/**
 * Lo que falta facturar (€/s) para que la cuota tienda al 51 %, con la reputación de ahora.
 * Sale de despejar `shareTarget = atracción / (atracción + Brunchify)` con atracción = facturación × reputación / 3.
 * 0 si ya basta (la cuota sube sola hacia el objetivo).
 */
export function revenueToWin(s: GameState, f: Flows): number {
  const repF = reputationFactor(s);
  if (repF <= 0) return Infinity;
  const attractionNeeded = (f.rivalStrength * SHARE_TO_WIN) / (1 - SHARE_TO_WIN);
  return Math.max(0, attractionNeeded / repF - Math.max(0, f.revenue));
}

/** ¿Se sirve este producto ahora mismo? (barrio, temporada, carta) */
export function isAvailable(s: GameState, p: ProductDef, cal: Calendar, m?: Mods): boolean {
  if (p.special) return !!m?.available[p.id];
  if (!s.products[p.id].unlocked) return false;
  if (p.seasonal && !p.seasonal.includes(cal.q)) return false;
  return true;
}

/** ¿Se puede desbloquear en el barrio actual? */
export function isOffered(s: GameState, p: ProductDef): boolean {
  if (p.special) return false;
  return p.fromBarrio <= s.barrio || s.season > 0;
}

/**
 * La reputación a la que tiende el bar. El perdón (Fama) quita parte de lo que falla del servicio,
 * y de los clientes perdidos, antes de la fórmula: la fórmula no cambia, cambia lo que le llega.
 */
export function reputacionObjetivo(serviceRatio: number, lostRatio: number, m: Mods) {
  const servicio = 1 - (1 - serviceRatio) * (1 - m.perdon);
  const perdidos = lostRatio * (1 - m.perdon);
  return Math.max(0, Math.min(5, 0.6 + 4.4 * Math.pow(servicio, 1.5) - perdidos * (m.lostPenalty - 1) * 2 + m.repBonus));
}

export function rivalStrength(s: GameState, m: Mods) {
  return BARRIOS[s.barrio].rival * Math.pow(60, s.season) * m.rival;
}

export function capacities(s: GameState, m: Mods): { cap: Record<Station, number>; traffic: number } {
  const cap: Record<Station, number> = { ...BASE_CAP };
  let traffic = 0;
  const mult: Record<Station | 'trafico' | 'todas', number> = { aforo: 1, barra: 1, cocina: 1, sala: 1, trafico: 1, todas: 1 };
  for (const u of UPGRADES) {
    const lvl = s.upgrades[u.id] ?? 0;
    if (!lvl) continue;
    if (u.station && u.perLevel) {
      const add = additiveAt(lvl, u.perLevel);
      if (u.station === 'trafico') traffic += add;
      else cap[u.station] += add;
    }
    if (u.mult && u.mult.factor !== 1 && u.mult.target !== 'coste' && u.mult.target !== 'precio') {
      mult[u.mult.target] *= Math.pow(u.mult.factor, lvl);
    }
  }
  for (const st of STATIONS) cap[st] *= mult[st] * mult.todas * m.station[st];
  return { cap, traffic: traffic * mult.trafico };
}

export function upgradeMult(s: GameState, target: 'coste' | 'precio') {
  let f = 1;
  for (const u of UPGRADES) if (u.mult?.target === target) f *= Math.pow(u.mult.factor, s.upgrades[u.id] ?? 0);
  return f;
}

export function unitPrice(s: GameState, p: ProductDef, m: Mods) {
  const ps = s.products[p.id];
  const pm = m.elasticity > 0 ? ps.priceMult : 1;
  return p.price * recipeMult(ps.recipe) * pm * (m.productPrice[p.id] ?? 1);
}

/**
 * El bar abre con la primera cortaita: hasta entonces los clientes entran y esperan, pero nadie paga
 * (ni cuentan como atendidos ni como perdidos). `totalEarned` cubre las partidas viejas, que ya habían cobrado.
 */
export function barAbierto(s: GameState) {
  return s.stats.pours > 0 || s.totalEarned > 0;
}

export function computeFlows(s: GameState, m: Mods, cal: Calendar): Flows {
  const f = flowsAbiertos(s, m, cal);
  if (barAbierto(s)) return f;
  return {
    ...f,
    customers: 0,
    lost: 0,
    served: {},
    revenueByProduct: {},
    serviceRatio: 1,
    revenue: 0,
    ingredients: 0,
    wages: 0,
    rent: 0,
    costs: 0,
    profit: 0,
    attraction: 0,
    shareTarget: 0,
    repTarget: s.reputation,
  };
}

function flowsAbiertos(s: GameState, m: Mods, cal: Calendar): Flows {
  const barrio = BARRIOS[s.barrio];
  const { cap, traffic: extraTraffic } = capacities(s, m);

  const repF = 0.55 + 0.15 * s.reputation; // 0,55 … 1,3
  const shareF = 0.75 + 0.5 * s.share;
  const arrivals = (barrio.traffic + extraTraffic) * m.traffic * repF * shareF;
  const rAforo = arrivals > 0 ? cap.aforo / arrivals : Infinity;
  // los que pasan el aforo; luego aún pueden quedarse sin servir en barra, cocina o sala
  const dentro = arrivals * served(rAforo);

  // Carta disponible y pesos de demanda
  const avail: ProductDef[] = [];
  let tapasCount = 0;
  for (const p of PRODUCTS) {
    if (!isAvailable(s, p, cal, m)) continue;
    avail.push(p);
    if (p.kind === 'tapa') tapasCount++;
  }
  const drinkOrders = 1.1 * m.orders;
  const tapaOrders = tapasCount > 0 ? Math.min(2.2, 0.3 + 0.14 * tapasCount) * m.orders : 0;

  const weights: Partial<Record<ProductId, number>> = {};
  let wDrinks = 0;
  let wTapas = 0;
  for (const p of avail) {
    const ps = s.products[p.id];
    let w = p.demand * p.franjas[cal.franja] * (m.product[p.id] ?? 1) * m.kind[p.kind] * recipeDemand(ps.recipe);
    if (p.fried) w *= m.fried;
    if (m.elasticity > 0 && ps.priceMult !== 1) w *= Math.pow(ps.priceMult, -m.elasticity);
    weights[p.id] = w;
    if (p.kind === 'bebida') wDrinks += w;
    else wTapas += w;
  }
  // Las campañas o la franja bajan el peso total; eso reduce comandas, no solo reparte
  const drinkPull = Math.min(1.5, wDrinks / Math.max(1e-9, sumBase(avail, 'bebida', cal)));
  const tapaPull = Math.min(1.5, wTapas / Math.max(1e-9, sumBase(avail, 'tapa', cal)));

  const demand: Partial<Record<ProductId, number>> = {};
  let dBarra = 0;
  let dCocina = 0;
  for (const p of avail) {
    const w = weights[p.id]!;
    const d =
      p.kind === 'bebida'
        ? wDrinks > 0 ? dentro * drinkOrders * drinkPull * (w / wDrinks) : 0
        : wTapas > 0 ? dentro * tapaOrders * tapaPull * (w / wTapas) : 0;
    demand[p.id] = d;
    if (p.kind === 'bebida') dBarra += d;
    else dCocina += d;
  }

  const rBarra = dBarra > 0 ? cap.barra / dBarra : Infinity;
  const rCocina = dCocina > 0 ? cap.cocina / dCocina : Infinity;
  const fBarra = served(rBarra);
  const fCocina = served(rCocina);
  const items = dBarra * fBarra + dCocina * fCocina;
  const rSala = items > 0 ? cap.sala / items : Infinity;
  const fSala = served(rSala);

  const servedBy: Partial<Record<ProductId, number>> = {};
  const revenueByProduct: Partial<Record<ProductId, number>> = {};
  let revenue = 0;
  let ingredients = 0;
  let totalDemand = 0;
  let totalServed = 0;
  const priceMult = m.price * upgradeMult(s, 'precio');
  const costMult = m.cost * upgradeMult(s, 'coste');
  for (const p of avail) {
    const d = demand[p.id]!;
    const sv = d * (p.kind === 'bebida' ? fBarra : fCocina) * fSala;
    servedBy[p.id] = sv;
    totalDemand += d;
    totalServed += sv;
    const price = unitPrice(s, p, m) * priceMult;
    const r = (sv / 60) * price * m.income;
    revenueByProduct[p.id] = r;
    revenue += r;
    ingredients += (sv / 60) * p.unitCost * recipeMult(s.products[p.id].recipe) * costMult;
  }

  const wages = revenue * WAGES_PCT;
  const rent = revenue * barrio.rent;
  const costs = ingredients + wages + rent;
  const profit = revenue - costs;

  const fAforo = arrivals > 0 ? dentro / arrivals : 1;
  const itemRatio = totalDemand > 0 ? totalServed / totalDemand : 1;
  const serviceRatio = fAforo * itemRatio;
  // Atendidos y perdidos se reparten a los que llegan: atendidos + perdidos = llegan.
  // Quien entra pero no le llega lo pedido cuenta como perdido, no como atendido.
  const customers = dentro * itemRatio;
  const lost = arrivals - customers;

  const utilization: Record<Limiter, number> = {
    clientela: cap.aforo > 0 ? arrivals / cap.aforo : 0,
    aforo: cap.aforo > 0 ? arrivals / cap.aforo : 0,
    barra: cap.barra > 0 ? dBarra / cap.barra : dBarra > 0 ? Infinity : 0,
    cocina: cap.cocina > 0 ? dCocina / cap.cocina : dCocina > 0 ? Infinity : 0,
    sala: cap.sala > 0 ? (dBarra * fBarra + dCocina * fCocina) / cap.sala : 0,
  };
  // El limitador es la estación con menos holgura; si todas van sobradas, falta clientela
  const cuts: [Limiter, number][] = [
    ['aforo', rAforo],
    ['barra', rBarra],
    ['cocina', rCocina],
    ['sala', rSala],
  ];
  let limiter: Limiter = 'clientela';
  let worst = 1.25;
  for (const [k, r] of cuts) if (r < worst) {
    worst = r;
    limiter = k;
  }

  const rivalB = rivalStrength(s, m);
  const attraction = Math.max(0, revenue) * reputationFactor(s);
  const shareTarget = attraction / (attraction + rivalB);
  const lostRatio = arrivals > 0 ? Math.max(0, lost) / arrivals : 0;
  const repTarget = reputacionObjetivo(serviceRatio, lostRatio, m);

  return {
    arrivals,
    customers,
    lost: Math.max(0, lost),
    demand,
    served: servedBy,
    revenueByProduct,
    capacity: cap,
    load: { aforo: arrivals, barra: dBarra, cocina: dCocina, sala: dBarra * fBarra + dCocina * fCocina },
    utilization,
    limiter,
    serviceRatio,
    revenue,
    ingredients,
    wages,
    rent,
    costs,
    profit,
    attraction,
    rivalStrength: rivalB,
    shareTarget,
    repTarget,
  };
}

function sumBase(avail: ProductDef[], kind: 'bebida' | 'tapa', cal: Calendar) {
  let w = 0;
  for (const p of avail) if (p.kind === kind) w += p.demand * p.franjas[cal.franja];
  return w;
}

// Acciones del jugador sobre el estado. Todas devuelven eventos para la UI.
import { CRIADERA_MAP } from '../content/criaderas';
import { PRODUCT_MAP } from '../content/products';
import { BARRIOS } from '../content/barrios';
import { UPGRADE_MAP } from '../content/upgrades';
import { FRANJAS, type Calendar } from './calendar';
import { maxAffordable, milestonesAt, seriesCost } from './costs';
import { computeFlows, isOffered } from './economy';
import { atenderQueja, quedaQueja, resenar } from './empujones';
import { collectMods, type Mods } from './mods';
import { applyPour, deslizaActivo, scoreSlide, scorePour } from './pour';
import { harvestCrop, plantCrop } from './twists';
import type { Flows, GameEvent, GameState, ProductId } from './types';
import { crl, crPer } from './util';

// el aceite vive en freidora.ts; el store lo llama, como al resto de acciones, desde aquí
export { changeAceite } from './freidora';
// y la especialidad de la casa, en carta.ts
export { elegirEspecialidad } from './carta';
// y los empujones de Fama, en empujones.ts
export { atenderQueja, invitar, quejaTick, resenaTick } from './empujones';

export const RECIPE_GROWTH = 1.18;

export function costDiscount(s: GameState) {
  return Math.pow(crPer('costalero'), crl(s, 'costalero'));
}

/**
 * Lo que cuesta una mejora de nivel 0. Las de Fama van en segundos de lo que factura Brunchify
 * en el barrio (y la temporada): así cuestan lo mismo, en proporción, en San Bernardo que en El Salvador.
 */
export function upgradeBase(s: GameState, id: string) {
  const u = UPGRADE_MAP[id];
  const escala = u.category === 'fama' ? BARRIOS[s.barrio].rival * Math.pow(60, s.season) : 1;
  return u.base * escala * costDiscount(s);
}

export function isUpgradeOffered(s: GameState, id: string) {
  const u = UPGRADE_MAP[id];
  if (!u) return false;
  if (u.onlyBarrio && !u.onlyBarrio.includes(s.barrio)) return false;
  return true;
}

export function upgradeLevelCap(id: string) {
  return UPGRADE_MAP[id].maxLevel ?? Infinity;
}

/** Niveles que se comprarían con el modo de compra actual (×1, ×10, Máx). */
export function upgradeBuyCount(s: GameState, id: string, amount: GameState['settings']['buyAmount']): number {
  const u = UPGRADE_MAP[id];
  const lvl = s.upgrades[id] ?? 0;
  const room = upgradeLevelCap(id) - lvl;
  if (room <= 0) return 0;
  if (amount === 'max') return Math.max(1, maxAffordable(upgradeBase(s, id), u.growth, lvl, s.cash, room));
  return Math.min(amount, room);
}

export function upgradeCost(s: GameState, id: string, n: number) {
  const u = UPGRADE_MAP[id];
  return seriesCost(upgradeBase(s, id), u.growth, s.upgrades[id] ?? 0, n);
}

export function buyUpgrade(s: GameState, id: string, n: number, events: GameEvent[], delta = 0): boolean {
  if (!isUpgradeOffered(s, id) || n <= 0) return false;
  const lvl = s.upgrades[id] ?? 0;
  if (lvl + n > upgradeLevelCap(id)) return false;
  const cost = upgradeCost(s, id, n);
  if (cost > s.cash) return false;
  s.cash -= cost;
  s.upgrades[id] = lvl + n;
  s.stats.purchases += n;
  s.ultimaCompra = s.runTime;
  events.push({ type: 'purchase', id, levels: n, delta });
  if (UPGRADE_MAP[id].category !== 'fama' && milestonesAt(lvl + n) > milestonesAt(lvl)) events.push({ type: 'milestone', id, level: lvl + n });
  return true;
}

// ───── Productos ─────
export function recipeCost(s: GameState, id: ProductId, n: number) {
  return seriesCost(PRODUCT_MAP[id].recipeBase * costDiscount(s), RECIPE_GROWTH, s.products[id].recipe, n);
}

export function recipeBuyCount(s: GameState, id: ProductId, amount: GameState['settings']['buyAmount']) {
  if (amount === 'max') return Math.max(1, maxAffordable(PRODUCT_MAP[id].recipeBase * costDiscount(s), RECIPE_GROWTH, s.products[id].recipe, s.cash));
  return amount;
}

export function buyRecipe(s: GameState, id: ProductId, n: number, events: GameEvent[], delta = 0): boolean {
  const p = s.products[id];
  if (!p.unlocked || n <= 0) return false;
  const cost = recipeCost(s, id, n);
  if (cost > s.cash) return false;
  s.cash -= cost;
  const lvl = p.recipe;
  p.recipe += n;
  s.stats.purchases += n;
  s.ultimaCompra = s.runTime;
  events.push({ type: 'purchase', id: `receta:${id}`, levels: n, delta });
  if (milestonesAt(p.recipe) > milestonesAt(lvl)) events.push({ type: 'milestone', id: `receta:${id}`, level: p.recipe });
  return true;
}

export function unlockCost(s: GameState, id: ProductId) {
  return PRODUCT_MAP[id].unlockCost * costDiscount(s);
}

export function unlockProduct(s: GameState, id: ProductId, events: GameEvent[]): boolean {
  const def = PRODUCT_MAP[id];
  const p = s.products[id];
  if (p.unlocked || !isOffered(s, def)) return false;
  const cost = unlockCost(s, id);
  if (cost > s.cash) return false;
  s.cash -= cost;
  p.unlocked = true;
  s.libreta.products[id] = true;
  s.ultimaCompra = s.runTime;
  events.push({ type: 'unlockProduct', id });
  return true;
}

export function setPrice(s: GameState, id: ProductId, mult: number) {
  s.products[id].priceMult = Math.max(0.5, Math.min(3, Math.round(mult * 20) / 20));
}

// ───── Giros ─────
export function plant(s: GameState, i: number) {
  return plantCrop(s, i);
}

export function harvest(s: GameState, i: number, events: GameEvent[]) {
  return harvestCrop(s, i, events);
}

export function togglePaella(s: GameState) {
  s.twist.paella = !s.twist.paella;
  if (s.twist.paella) s.twist.paellaUsed = true;
}

export function chooseBando(s: GameState, b: 'betis' | 'sevilla') {
  s.twist.bando = b;
}

// ───── Cortaita (grifo) ─────
/** Deslizamiento de la cortaita: dónde se frenó (null si no se frenó) y dónde estaba el cliente, de 0 a 1. */
export interface Deslizada {
  stop: number | null;
  cliente: number;
  /** va al cliente que se queja: si le llega (con propina o sin ella), queda atendido */
  queja?: boolean;
  /** va a Vera Filter, que graba: la cortaita se reseña según salga */
  resena?: boolean;
}

export function pourAction(s: GameState, fill: number, flows: Flows, m: Mods, events: GameEvent[], desliz: Deslizada | null = null) {
  if (s.time < s.pour.readyAt) return null;
  const q = scorePour(s, fill);
  // la primera cortaita (la del tutorial) llega sola
  const slide = deslizaActivo(s) && desliz ? scoreSlide(s, desliz.stop, desliz.cliente) : 'normal';
  applyPour(s, flows, m, q, true, events, slide);
  // la queja solo se atiende tirándole una cortaita que le llegue; si se cae, sigue esperando
  const atendida = !!desliz?.queja && slide !== 'rota' && atenderQueja(s, events);
  if (desliz?.queja && slide === 'rota' && quedaQueja(s) > 0) events.push({ type: 'queja', fase: 'falla' });
  const estrellas = desliz?.resena ? resenar(s, q, slide, events) : null;
  return { quality: q, slide, atendida, estrellas };
}

// ───── Criaderas ─────
export function criaderaCost(s: GameState, id: string) {
  const c = CRIADERA_MAP[id];
  return Math.ceil(c.cost * Math.pow(c.growth, crl(s, id)));
}

export function buyCriadera(s: GameState, id: string): boolean {
  const c = CRIADERA_MAP[id];
  if (!c || crl(s, id) >= c.maxLevel) return false;
  const cost = criaderaCost(s, id);
  if (s.solera < cost) return false;
  s.solera -= cost;
  s.criaderas[id] = crl(s, id) + 1;
  return true;
}

// ───── Previsión de impacto (para la UI y el encargado) ─────
/**
 * Cuánto sube la reputación objetivo al comprar `n` niveles de una mejora de Fama.
 * Los Refuerzos se miden en su franja (a mediodía o de noche), aunque ahora sea otra hora.
 */
export function previewRep(s: GameState, cal: Calendar, id: string, n: number): number {
  const fr = UPGRADE_MAP[id].fama?.franja;
  const c: Calendar = fr ? { ...cal, franja: fr, franjaIndex: FRANJAS.findIndex((x) => x.id === fr) } : cal;
  const antes = computeFlows(s, collectMods(s, c), c).repTarget;
  const draft: GameState = { ...s, upgrades: { ...s.upgrades, [id]: (s.upgrades[id] ?? 0) + n } };
  return computeFlows(draft, collectMods(draft, c), c).repTarget - antes;
}

export function previewDelta(s: GameState, cal: Calendar, base: Flows, mutate: (draft: GameState) => void): number {
  const draft: GameState = {
    ...s,
    upgrades: { ...s.upgrades },
    products: Object.fromEntries(Object.entries(s.products).map(([k, v]) => [k, { ...v }])) as GameState['products'],
  };
  mutate(draft);
  return computeFlows(draft, collectMods(draft, cal), cal).profit - base.profit;
}

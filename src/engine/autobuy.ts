// El Encargado: compra por ti con criterio de retorno (lo mismo que usa el simulador).
import { PRODUCT_MAP, PRODUCTS } from '../content/products';
import { MILESTONE_STEP, UPGRADE_MAP, UPGRADES } from '../content/upgrades';
import { buyRecipe, buyUpgrade, isUpgradeOffered, previewDelta, recipeCost, unlockCost, unlockProduct, upgradeCost, upgradeLevelCap } from './actions';
import type { Calendar } from './calendar';
import { nextMilestone } from './costs';
import { computeFlows, isOffered } from './economy';
import { collectMods } from './mods';
import type { CompraEncargado, GameEvent, GameState, Limiter, ProductId, UpgradeCategory } from './types';
import { hasEncargado } from './util';

export type AutoCat = UpgradeCategory | 'recetas';
export const AUTO_CATS: AutoCat[] = ['barra', 'cocina', 'aforo', 'sala', 'clientela', 'equipo', 'recetas'];
/** Cada cuántos segundos compra el Encargado con la pestaña abierta (el store lo usa y Er Manolo lo cuenta). */
export const ENCARGADO_CADA = 2;

/**
 * Con el Encargado recién llegado (contratado o fijo por la Solera) y sin órdenes tocadas nunca,
 * se le dejan todas las secciones: si no, no compra nada y parece que no hace nada.
 * Si ya has marcado o desmarcado alguna, se respeta lo tuyo.
 */
export function ordenesPorDefecto(s: GameState) {
  if (!hasEncargado(s) || Object.keys(s.settings.autobuy).length > 0) return;
  for (const c of AUTO_CATS) s.settings.autobuy[c] = true;
}

/** Las secciones que tiene marcadas el Encargado. */
export function ordenes(s: GameState) {
  return new Set<AutoCat>(AUTO_CATS.filter((c) => s.settings.autobuy[c]));
}

/** Cuántas compras guarda el historial del Encargado (las más nuevas). */
export const HISTORIAL_ENCARGADO = 40;

/** Apunta una compra en el historial del barrio. Lo mismo comprado en el mismo instante se junta en una línea. */
function apuntar(s: GameState, c: Omit<CompraEncargado, 't'>) {
  const log = s.encargadoLog;
  log.total += 1;
  log.gastado += c.coste;
  const ult = log.compras[log.compras.length - 1];
  if (ult && ult.kind === c.kind && ult.id === c.id && ult.t === s.runTime && c.kind !== 'unlock') {
    ult.n += c.n;
    ult.coste += c.coste;
    return;
  }
  log.compras.push({ ...c, t: s.runTime });
  if (log.compras.length > HISTORIAL_ENCARGADO) log.compras.splice(0, log.compras.length - HISTORIAL_ENCARGADO);
}

/** `n`: niveles de una vez (hasta el siguiente hito); si no, uno. */
export type Candidate = { kind: 'up' | 'recipe' | 'unlock' | 'bundle'; id: string; cost: number; delta: number; ids?: string[]; n?: number };

/** Hasta cuántos niveles se miran de golpe para llegar a un hito. */
const HASTA_HITO = MILESTONE_STEP;

export function bestCandidates(s: GameState, cal: Calendar, cats: Set<AutoCat>): { list: Candidate[]; profit: number; util: Record<string, number> } {
  const m = collectMods(s, cal);
  const base = computeFlows(s, m, cal);
  const list: Candidate[] = [];
  for (const u of UPGRADES) {
    if (!cats.has(u.category) || !isUpgradeOffered(s, u.id)) continue;
    if (u.id === 'encargado' || u.id === 'tiradorAuto') continue;
    if ((s.upgrades[u.id] ?? 0) >= upgradeLevelCap(u.id)) continue;
    const cost = upgradeCost(s, u.id, 1);
    const delta = previewDelta(s, cal, base, (d) => (d.upgrades[u.id] = (d.upgrades[u.id] ?? 0) + 1));
    list.push({ kind: 'up', id: u.id, cost, delta });
    // Las que suman por nivel saltan en cada hito: comprar hasta el siguiente puede compensar más que uno suelto.
    const lvl = s.upgrades[u.id] ?? 0;
    const n = Math.min(nextMilestone(lvl) - lvl, upgradeLevelCap(u.id) - lvl);
    if (u.perLevel && n > 1 && n <= HASTA_HITO) {
      const costN = upgradeCost(s, u.id, n);
      const deltaN = previewDelta(s, cal, base, (d) => (d.upgrades[u.id] = (d.upgrades[u.id] ?? 0) + n));
      list.push({ kind: 'up', id: u.id, cost: costN, delta: deltaN, n });
    }
  }
  // Lote: si varias estaciones están saturadas a la vez, comprar una sola no mueve nada.
  const saturated = (['aforo', 'barra', 'cocina', 'sala'] as const).filter((st) => (base.utilization[st] ?? 0) >= 0.97);
  if (saturated.length >= 2) {
    const ids: string[] = [];
    let cost = 0;
    for (const st of saturated) {
      const cheapest = list
        .filter((c) => UPGRADES.find((u) => u.id === c.id)?.station === st)
        .sort((a, b) => a.cost - b.cost)[0];
      if (cheapest) {
        ids.push(cheapest.id);
        cost += cheapest.cost;
      }
    }
    if (ids.length >= 2) {
      const delta = previewDelta(s, cal, base, (d) => ids.forEach((id) => (d.upgrades[id] = (d.upgrades[id] ?? 0) + 1)));
      list.push({ kind: 'bundle', id: ids.join('+'), cost, delta, ids });
    }
  }
  if (cats.has('recetas')) {
    for (const p of PRODUCTS) {
      if (p.special) continue;
      const ps = s.products[p.id];
      if (ps.unlocked) {
        const cost = recipeCost(s, p.id, 1);
        const delta = previewDelta(s, cal, base, (d) => (d.products[p.id].recipe += 1));
        list.push({ kind: 'recipe', id: p.id, cost, delta });
        const n = nextMilestone(ps.recipe) - ps.recipe;
        if (n > 1 && n <= HASTA_HITO) {
          const deltaN = previewDelta(s, cal, base, (d) => (d.products[p.id].recipe += n));
          list.push({ kind: 'recipe', id: p.id, cost: recipeCost(s, p.id, n), delta: deltaN, n });
        }
      } else if (isOffered(s, p)) {
        const cost = unlockCost(s, p.id);
        // Desbloquear añade variedad (más comandas) aunque ahora no se sirva por temporada
        let delta = previewDelta(s, cal, base, (d) => (d.products[p.id].unlocked = true));
        if (delta <= 0) delta = base.profit * 0.02;
        list.push({ kind: 'unlock', id: p.id, cost, delta });
      }
    }
  }
  return { list, profit: base.profit, util: base.utilization };
}

/** Segundos hasta poder pagarlo más segundos en recuperarlo: cuanto menos, antes se amortiza. */
function paybackScore(c: Candidate, cash: number, profit: number) {
  return Math.max(0, c.cost - cash) / Math.max(1e-6, profit) + c.cost / c.delta;
}

/** Lo que el Encargado compraría ahora, o para lo que junta si aún no llega. */
function elegir(s: GameState, list: Candidate[], profit: number, util: Record<string, number>): Candidate | null {
  let best: Candidate | null = null;
  let bestScore = Infinity;
  for (const c of list) {
    if (c.delta <= 0) continue;
    const score = paybackScore(c, s.cash, profit);
    if (score < bestScore) {
      bestScore = score;
      best = c;
    }
  }
  if (best) return best;
  // Empate de cuellos de botella: compra lo más barato de una estación saturada
  const sat = list
    .filter((c) => c.kind === 'up' && c.cost <= s.cash)
    .filter((c) => {
      const u = UPGRADES.find((x) => x.id === c.id)!;
      const st = u.station ?? (u.mult?.target as string);
      if (st === 'trafico') return (util.aforo ?? 0) < 0.97;
      return (util[st] ?? 0) >= 0.97;
    })
    .sort((a, b) => a.cost - b.cost);
  return sat[0] ?? null;
}

/**
 * Compra paso a paso eligiendo lo que antes se amortiza (tiempo hasta poder pagarlo + recuperación).
 * Si lo mejor aún no se puede pagar, espera (no malgasta en migajas): nada de lo que ya podría pagar
 * se recupera antes de llegar a ello, o habría salido elegido. Devuelve cuántas compras ha hecho.
 */
export function autobuy(s: GameState, cal: Calendar, cats: Set<AutoCat>, events: GameEvent[], maxSteps = 25): number {
  let bought = 0;
  for (let step = 0; step < maxSteps; step++) {
    const { list, profit, util } = bestCandidates(s, cal, cats);
    const best = elegir(s, list, profit, util);
    if (!best || best.cost > s.cash) break;
    const antes = s.cash;
    const ok =
      best.kind === 'bundle'
        ? best.ids!.every((id) => buyUpgrade(s, id, 1, events, 0))
        : best.kind === 'up'
        ? buyUpgrade(s, best.id, best.n ?? 1, events, best.delta)
        : best.kind === 'recipe'
          ? buyRecipe(s, best.id as ProductId, best.n ?? 1, events, best.delta)
          : unlockProduct(s, best.id as ProductId, events);
    if (!ok) break;
    events.push({ type: 'autobuy', id: best.id, kind: best.kind, n: best.n });
    apuntar(s, { kind: best.kind, id: best.id, n: best.n ?? 1, coste: antes - s.cash });
    bought++;
  }
  return bought;
}

/** Para qué junta el Encargado ahora (lo que compraría si tuviera la caja), o null si no espera nada. */
export function metaDelEncargado(s: GameState, cal: Calendar, cats: Set<AutoCat>): Candidate | null {
  if (!cats.size) return null;
  const { list, profit, util } = bestCandidates(s, cal, cats);
  const best = elegir(s, list, profit, util);
  return best && best.cost > s.cash ? best : null;
}

/** Cómo se llama una compra del Encargado para el jugador: «Grifos ×8», «receta de Café», «poner Pescaíto en la carta»… */
export function nombreCompra(c: Pick<Candidate, 'kind' | 'id' | 'n'>): string {
  const veces = c.n && c.n > 1 ? ` ×${c.n}` : '';
  if (c.kind === 'bundle') return c.id.split('+').map((id) => UPGRADE_MAP[id]?.name ?? id).join(' y ');
  if (c.kind === 'up') return `${UPGRADE_MAP[c.id]?.name ?? c.id}${veces}`;
  const prod = PRODUCT_MAP[c.id as ProductId]?.name ?? c.id;
  return c.kind === 'recipe' ? `receta de ${prod}${veces}` : `poner ${prod} en la carta`;
}

/** ¿Esta mejora quita (algo de) el cuello de botella `limiter`? Las del grupo que se llama igual y el personal de esa estación. */
export function ayudaAlCuello(id: string, limiter: Limiter) {
  const u = UPGRADES.find((x) => x.id === id);
  const station = limiter === 'clientela' ? 'trafico' : limiter;
  return !!u && (u.category === limiter || u.station === station);
}

/**
 * La mejora que antes se amortiza para quitar el cuello de botella `limiter`, con el criterio del Encargado:
 * las del grupo de Mejoras que se llama igual y el personal de esa estación (camarero de barra, cocineros).
 * `only` limita a las que se ven en pantalla. Si ninguna mejora el beneficio, la más barata.
 */
export function bestUpgradeFor(s: GameState, cal: Calendar, limiter: Limiter, only: string[]): string | null {
  const helps = (id: string) => ayudaAlCuello(id, limiter);
  const { list, profit } = bestCandidates(s, cal, new Set<AutoCat>(AUTO_CATS));
  const ups = list.filter((c) => c.kind === 'up' && only.includes(c.id) && helps(c.id));
  if (!ups.length) return null;
  const useful = ups.filter((c) => c.delta > 0);
  if (useful.length) return useful.reduce((a, b) => (paybackScore(b, s.cash, profit) < paybackScore(a, s.cash, profit) ? b : a)).id;
  return ups.reduce((a, b) => (b.cost < a.cost ? b : a)).id;
}

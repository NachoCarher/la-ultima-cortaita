// El Encargado: compra por ti con criterio de retorno (lo mismo que usa el simulador).
import { PRODUCTS } from '../content/products';
import { UPGRADES } from '../content/upgrades';
import { buyRecipe, buyUpgrade, isUpgradeOffered, previewDelta, recipeCost, unlockCost, unlockProduct, upgradeCost, upgradeLevelCap } from './actions';
import type { Calendar } from './calendar';
import { computeFlows, isOffered } from './economy';
import { collectMods } from './mods';
import type { GameEvent, GameState, ProductId, UpgradeCategory } from './types';
import { crl } from './util';

export type AutoCat = UpgradeCategory | 'recetas';
export const AUTO_CATS: AutoCat[] = ['barra', 'cocina', 'aforo', 'clientela', 'equipo', 'recetas'];

export function hasEncargado(s: GameState) {
  return (s.upgrades.encargado ?? 0) > 0 || crl(s, 'encargadoFijo') > 0;
}

type Candidate = { kind: 'up' | 'recipe' | 'unlock' | 'bundle'; id: string; cost: number; delta: number; ids?: string[] };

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

/**
 * Compra paso a paso eligiendo lo que antes se amortiza (tiempo hasta poder pagarlo + recuperación).
 * Si lo mejor aún no se puede pagar, espera (no malgasta en migajas).
 */
export function autobuy(s: GameState, cal: Calendar, cats: Set<AutoCat>, events: GameEvent[], maxSteps = 25): number {
  let bought = 0;
  for (let step = 0; step < maxSteps; step++) {
    const { list, profit, util } = bestCandidates(s, cal, cats);
    const income = Math.max(1e-6, profit);
    let best: Candidate | null = null;
    let bestScore = Infinity;
    for (const c of list) {
      if (c.delta <= 0) continue;
      const wait = Math.max(0, c.cost - s.cash) / income;
      const score = wait + c.cost / c.delta;
      if (score < bestScore) {
        bestScore = score;
        best = c;
      }
    }
    if (!best) {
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
      best = sat[0] ?? null;
      if (!best) break;
    }
    if (best.cost > s.cash) break;
    const ok =
      best.kind === 'bundle'
        ? best.ids!.every((id) => buyUpgrade(s, id, 1, events, 0))
        : best.kind === 'up'
        ? buyUpgrade(s, best.id, 1, events, best.delta)
        : best.kind === 'recipe'
          ? buyRecipe(s, best.id as ProductId, 1, events, best.delta)
          : unlockProduct(s, best.id as ProductId, events);
    if (!ok) break;
    events.push({ type: 'autobuy', id: best.id });
    bought++;
  }
  return bought;
}

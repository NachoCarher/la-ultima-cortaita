// Puntitos de aviso en la navegación: algo que hacer en cada sección.
import { CRIADERAS } from '../content/criaderas';
import { PRODUCTS } from '../content/products';
import { UPGRADES } from '../content/upgrades';
import { criaderaCost, isUpgradeOffered, unlockCost, upgradeCost } from '../engine/actions';
import { isOffered } from '../engine/economy';
import { canTraspasar, soleraGain } from '../engine/prestige';
import { cropProgress, CROPS, twistLevel } from '../engine/twists';
import type { GameState } from '../engine/types';
import type { TabId } from './tabs';
import { ACEITE_TRAMOS, aceiteAuto, hasFreidora } from '../engine/freidora';

export function tabHints(s: GameState): Partial<Record<TabId, 'dot' | 'alert'>> {
  const out: Partial<Record<TabId, 'dot' | 'alert'>> = {};
  if (PRODUCTS.some((p) => !p.special && !s.products[p.id].unlocked && isOffered(s, p) && unlockCost(s, p.id) <= s.cash)) out.barra = 'dot';
  if (UPGRADES.some((u) => u.category !== 'equipo' && u.category !== 'automatizacion' && isUpgradeOffered(s, u.id) && (s.upgrades[u.id] ?? 0) === 0 && upgradeCost(s, u.id, 1) <= s.cash)) out.mejoras = 'dot';
  if (UPGRADES.some((u) => (u.category === 'equipo' || u.category === 'automatizacion') && isUpgradeOffered(s, u.id) && (s.upgrades[u.id] ?? 0) === 0 && upgradeCost(s, u.id, 1) <= s.cash)) out.equipo = 'dot';
  const twistNeeds =
    (twistLevel(s, 'huerto') > 0 && CROPS.some((_, i) => cropProgress(s, i) === -1 || cropProgress(s, i) >= 1)) ||
    (twistLevel(s, 'derbi') > 0 && !s.twist.bando) ||
    (s.rival.active !== null && !s.rival.countered);
  if (twistNeeds) out.barrio = 'alert';
  // el aceite de la freidora, quemándose y sin nadie que lo cambie
  if (hasFreidora(s) && s.twist.aceite < ACEITE_TRAMOS.aguanta.from && !aceiteAuto(s)) out.mejoras = 'alert';
  if (s.liberated[s.barrio] || (canTraspasar(s) && soleraGain(s) >= Math.max(5, s.soleraTotal))) out.solera = 'alert';
  else if (CRIADERAS.some((c) => (s.criaderas[c.id] ?? 0) < c.maxLevel && criaderaCost(s, c.id) <= s.solera)) out.solera = 'dot';
  return out;
}

// Puntitos de aviso en la navegación: algo que hacer en cada sección.
import { CRIADERAS } from '../content/criaderas';
import { PRODUCTS } from '../content/products';
import { UPGRADES } from '../content/upgrades';
import { criaderaCost, isUpgradeOffered, unlockCost, upgradeCost } from '../engine/actions';
import { isOffered } from '../engine/economy';
import { canTraspasar } from '../engine/prestige';
import { traspasoCompensa } from '../engine/solera';
import { cropProgress, CROPS, twistLevel } from '../engine/twists';
import { hasP } from '../engine/util';
import type { GameState } from '../engine/types';
import type { TabId } from './tabs';
import { charlaId } from './tutorial/charlas';
import { ACEITE_TRAMOS, aceiteAuto, hasFreidora } from '../engine/freidora';

export function tabHints(s: GameState): Partial<Record<TabId, 'dot' | 'alert'>> {
  const out: Partial<Record<TabId, 'dot' | 'alert'>> = {};
  if (PRODUCTS.some((p) => !p.special && !s.products[p.id].unlocked && isOffered(s, p) && unlockCost(s, p.id) <= s.cash)) out.barra = 'dot';
  // sin especialidad de la casa (p. ej., tras traspasar), una vez que Manolo ya la ha contado
  if (s.especialidad.id === null && s.tutorial.tips.includes(charlaId('fama'))) out.barra = 'dot';
  if (UPGRADES.some((u) => u.category !== 'equipo' && u.category !== 'automatizacion' && isUpgradeOffered(s, u.id) && (s.upgrades[u.id] ?? 0) === 0 && upgradeCost(s, u.id, 1) <= s.cash)) out.mejoras = 'dot';
  if (UPGRADES.some((u) => (u.category === 'equipo' || u.category === 'automatizacion') && isUpgradeOffered(s, u.id) && (s.upgrades[u.id] ?? 0) === 0 && upgradeCost(s, u.id, 1) <= s.cash)) out.equipo = 'dot';
  // los huertos, sin el abuelo: cosecha lista, punto que parpadea; huerto vacío, punto tranquilo
  const huerto = twistLevel(s, 'huerto') > 0 && !hasP(s, 'abuelo');
  const twistNeeds =
    (huerto && CROPS.some((_, i) => cropProgress(s, i) >= 1)) ||
    (twistLevel(s, 'derbi') > 0 && !s.twist.bando) ||
    (s.rival.active !== null && !s.rival.countered);
  if (twistNeeds) out.barrio = 'alert';
  else if (huerto && CROPS.some((_, i) => cropProgress(s, i) === -1)) out.barrio = 'dot';
  // el aceite de la freidora, quemándose y sin nadie que lo cambie
  if (hasFreidora(s) && s.twist.aceite < ACEITE_TRAMOS.aguanta.from && !aceiteAuto(s)) out.mejoras = 'alert';
  if (canTraspasar(s) && traspasoCompensa(s)) out.solera = 'alert';
  else if (CRIADERAS.some((c) => (s.criaderas[c.id] ?? 0) < c.maxLevel && criaderaCost(s, c.id) <= s.solera)) out.solera = 'dot';
  return out;
}

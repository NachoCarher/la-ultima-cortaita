import { UPGRADES } from '../../content/upgrades';
import { isUpgradeOffered, upgradeCost } from '../../engine/actions';
import type { GameState, UpgradeCategory } from '../../engine/types';

/** Mejoras visibles: las que tienes, las asequibles pronto y la siguiente por descubrir. */
export function visibleUpgrades(cat: UpgradeCategory, s: GameState) {
  const list = UPGRADES.filter((u) => u.category === cat && isUpgradeOffered(s, u.id));
  const out: string[] = [];
  let hidden = 0;
  let teaserShown = false;
  for (const u of list) {
    const lvl = s.upgrades[u.id] ?? 0;
    const near = upgradeCost(s, u.id, 1) <= Math.max(s.cash, s.runEarned * 0.5, 50) * 4;
    if (lvl > 0 || near) out.push(u.id);
    else if (!teaserShown) {
      out.push(u.id);
      teaserShown = true;
    } else hidden++;
  }
  return { ids: out, hidden };
}

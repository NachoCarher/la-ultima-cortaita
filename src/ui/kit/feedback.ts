import { MILESTONE_MULT } from '../../content/upgrades';
import { GAIN_MIN } from './BuyLabel';
import { mult, rateFine } from '../../engine/format';
import type { GameEvent } from '../../engine/types';
import { burstAt, coinsTo, flyChip, floatAt, PALETTES, pulse, shake } from './fx';
import { efecto } from '../../audio/sintes';

/** Feedback estándar tras una compra con éxito: chip de impacto hacia el KPI y destello de fila. */
export function purchaseFeedback(btn: HTMLElement, row: HTMLElement | null, delta: number, events: { milestone?: boolean } = {}) {
  coinsTo(btn, 3);
  efecto(events.milestone ? 'salto' : 'compra');
  if (delta >= GAIN_MIN) flyChip(btn, '#kpi-profit', rateFine(delta));
  pulse(row, 'row-flash');
  if (events.milestone) {
    burstAt(btn, { count: 18, colors: PALETTES.oro, up: 200, spread: 140 });
    floatAt(btn, `¡Salto ${mult(MILESTONE_MULT)}!`, 'gold', { dy: -18, size: 12 });
    shake();
  }
}

export function lastPurchaseHadMilestone(evs: GameEvent[]) {
  return evs.some((e) => e.type === 'milestone');
}

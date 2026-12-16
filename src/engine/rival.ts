import { CAMPAIGNS } from '../content/brunchify';
import { JORNADA } from './calendar';
import { pick, rand } from './rng';
import type { Flows, GameEvent, GameState } from './types';
import { crl } from './util';

export function rivalEnabled(s: GameState) {
  // con la persiana echada (#26) Brunchify ya no hace campañas en el barrio
  return (s.barrio >= 1 || s.season > 0) && !s.cerrados[s.barrio];
}

export function counterCost(flows: Flows) {
  return Math.max(25, flows.revenue * 45);
}

function interval(s: GameState) {
  let base = JORNADA * 1.5;
  if (s.barrio === 9) base /= 3; // la sede: el triple de campañas
  else if (s.barrio === 10) base /= 1.5;
  return base * (0.6 + 0.8 * rand(s));
}

export function scheduleNext(s: GameState) {
  s.rival.nextAt = s.time + interval(s);
  s.rival.next = pick(s, CAMPAIGNS).id;
}

export function resetRival(s: GameState) {
  s.rival.active = null;
  s.rival.countered = false;
  s.rival.cajaAvisada = true;
  s.rival.activeUntil = 0;
  scheduleNext(s);
}

export function rivalTick(s: GameState, flows: Flows, events: GameEvent[]) {
  if (!rivalEnabled(s)) return;
  const r = s.rival;
  if (r.active && s.time >= r.activeUntil) {
    events.push({ type: 'rivalEnd', id: r.active, countered: r.countered });
    r.active = null;
    r.countered = false;
    r.cajaAvisada = true;
    scheduleNext(s);
  }
  if (!r.active && s.time >= r.nextAt) {
    r.active = r.next;
    r.countered = false;
    r.activeUntil = s.time + JORNADA * (s.mutators.includes('algoritmo') ? 2 : 1) * 0.5;
    events.push({ type: 'rival', id: r.active });
    // Gabinete de prensa: contraprograma solo si hay caja (solo al empezar; si no llega, lo haces tú)
    if (crl(s, 'gabinete') > 0) counterRival(s, flows, events, 'gabinete');
    // #53: si ahora no llega para contraprogramar, se avisa una vez cuando llegue
    r.cajaAvisada = r.countered || s.cash >= counterCost(flows);
    return;
  }
  if (r.active && !r.countered && !r.cajaAvisada && s.cash >= counterCost(flows)) {
    r.cajaAvisada = true;
    events.push({ type: 'rivalCaja', id: r.active });
  }
}

/** Contraprograma la campaña en curso si hay caja. Avisa con `rivalContra` (el ¡olé! y, si es el Gabinete, su aviso). */
export function counterRival(s: GameState, flows: Flows, events: GameEvent[] = [], quien: 'jugador' | 'gabinete' = 'jugador'): boolean {
  const r = s.rival;
  if (!r.active || r.countered) return false;
  const cost = counterCost(flows);
  if (s.cash < cost) return false;
  s.cash -= cost;
  r.countered = true;
  r.cajaAvisada = true;
  s.stats.countered++;
  events.push({ type: 'rivalContra', id: r.active, quien });
  return true;
}

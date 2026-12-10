// Empujones de Fama: «Invita la casa» y las quejas. Son temporales y van aparte del +1 fijo;
// el tope de 5 estrellas se mantiene. Todo se mide en s.time, así que la espera de la ronda corre
// también sin conexión. Las quejas solo salen con el juego abierto (las comprueba el store, no `tick`).
import { EMPUJONES } from '../content/upgrades';
import { FRANJAS, JORNADA, type Calendar } from './calendar';
import type { Mods } from './mods';
import { rand } from './rng';
import type { Flows, GameEvent, GameState } from './types';

const Q = EMPUJONES.queja;

/** Segundos de juego hasta que acaba la franja de ahora. */
export function finDeFranja(cal: Calendar) {
  const sig = FRANJAS[cal.franjaIndex + 1]?.from ?? 1;
  return (sig - cal.progress) * JORNADA;
}

/** Lo que cuesta la ronda: un rato de lo que facturas ahora. */
export const costeInvita = (f: Flows) => EMPUJONES.invita.segundos * Math.max(0, f.revenue);

/** Segundos que faltan para poder volver a invitar (0 si ya se puede). */
export function esperaInvita(s: GameState) {
  const e = s.empujones.invitaEn;
  return e === null ? 0 : Math.max(0, e + JORNADA - s.time);
}

export const invitaActiva = (s: GameState) => s.time < s.empujones.invitaHasta;

export function puedeInvitar(s: GameState, f: Flows) {
  return esperaInvita(s) === 0 && s.cash >= costeInvita(f);
}

/** «Invita la casa»: paga la ronda y la reputación sube hasta que acaba la franja. */
export function invitar(s: GameState, f: Flows, cal: Calendar, events: GameEvent[]): boolean {
  if (!puedeInvitar(s, f)) return false;
  s.cash -= costeInvita(f);
  s.empujones.invitaEn = s.time;
  s.empujones.invitaHasta = s.time + finDeFranja(cal);
  events.push({ type: 'invita' });
  return true;
}

/** Lo que suman ahora la ronda y la última queja. */
export function empujonMods(s: GameState, m: Mods) {
  const e = s.empujones;
  if (invitaActiva(s)) m.repBonus += EMPUJONES.invita.rep;
  if (e.efecto && s.time < e.efecto.hasta) m.repBonus += e.efecto.rep;
}

/** Hora punta: mediodía y noche. */
export const esPunta = (cal: Calendar) => cal.franja === 'mediodia' || cal.franja === 'noche';

/** Probabilidad por segundo de que llegue una queja (0 si casi nadie se va sin servir). */
export function ritmoQuejas(f: Flows, cal: Calendar) {
  const perdidos = f.arrivals > 0 ? f.lost / f.arrivals : 0;
  if (perdidos < Q.perdidosMin) return 0;
  return (Math.min(1, perdidos / Q.perdidosRef) * (esPunta(cal) ? 1 : Q.fueraPunta)) / Q.cada;
}

/** Segundos que le quedan a la queja de ahora (0 si no hay). */
export function quedaQueja(s: GameState) {
  const q = s.empujones.queja;
  return q ? Math.max(0, q.desde + Q.atender - s.time) : 0;
}

/**
 * Las quejas: caduca la que lleva demasiado esperando (−rep un rato) y, si no hay ninguna, puede llegar otra.
 * La llama el store con el juego abierto y fuera del tutorial; `rand(s)` la hace determinista.
 */
export function quejaTick(s: GameState, f: Flows, cal: Calendar, dt: number, events: GameEvent[]) {
  const e = s.empujones;
  if (e.queja) {
    if (s.time >= e.queja.desde + Q.atender) {
      e.efecto = { rep: -Q.rep, hasta: e.queja.desde + Q.atender + Q.dura };
      e.queja = null;
      events.push({ type: 'queja', fase: 'caduca' });
    }
    return;
  }
  const p = ritmoQuejas(f, cal) * dt;
  if (p > 0 && rand(s) < p) {
    e.quejas++;
    e.queja = { n: e.quejas, desde: s.time };
    events.push({ type: 'queja', fase: 'llega' });
  }
}

/** Atender la queja a tiempo: +rep un rato. Se atiende tirándole una cortaita que le llegue (`pourAction`). */
export function atenderQueja(s: GameState, events: GameEvent[]): boolean {
  const e = s.empujones;
  if (!e.queja || quedaQueja(s) <= 0) return false;
  e.queja = null;
  e.efecto = { rep: Q.rep, hasta: s.time + Q.dura };
  events.push({ type: 'queja', fase: 'atendida' });
  return true;
}

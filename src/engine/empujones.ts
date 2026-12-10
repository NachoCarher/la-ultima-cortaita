// Empujones de Fama: «Invita la casa» y las quejas. Son temporales y van aparte del +1 fijo;
// el tope de 5 estrellas se mantiene. Todo se mide en s.time, así que la espera de la ronda corre
// también sin conexión. Las quejas solo salen con el juego abierto (las comprueba el store, no `tick`).
import { EMPUJONES } from '../content/upgrades';
import { FRANJAS, JORNADA, type Calendar } from './calendar';
import type { Mods } from './mods';
import { rand } from './rng';
import type { Estrellas, Flows, GameEvent, GameState, PourQuality, SlideQuality } from './types';

const Q = EMPUJONES.queja;
const R = EMPUJONES.resena;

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
  const r = e.resenaEfecto;
  if (r && s.time < r.hasta) {
    if (r.estrellas === 5) m.traffic *= 1 + R.clientes5;
    else if (r.estrellas === 4) m.traffic *= 1 + R.clientes4;
    else m.repBonus -= R.rep1;
  }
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
  // con Vera grabando no se queja nadie: un aviso cada vez
  if (e.resena) return;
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

// ── «Lunch en mi barrio»: Vera Filter reseña el bar ──

/** Segundos que le quedan a Vera esperando su cortaita (0 si no está grabando). */
export function quedaResena(s: GameState) {
  const r = s.empujones.resena;
  return r ? Math.max(0, r.desde + R.esperar - s.time) : 0;
}

/**
 * Vera entra a grabar de media una vez por jornada con el bar a la vista, nunca con una queja esperando.
 * Si en `R.esperar` s no le llega su cortaita, se va sin reseñar (no pasa nada). La llama el store, como las quejas.
 */
export function resenaTick(s: GameState, dt: number, events: GameEvent[]) {
  const e = s.empujones;
  if (e.resena) {
    if (quedaResena(s) <= 0) {
      e.resena = null;
      events.push({ type: 'resena', fase: 'caduca' });
    }
    return;
  }
  if (e.queja) return;
  if (rand(s) < dt / R.cada) {
    e.resenas++;
    e.resena = { n: e.resenas, desde: s.time };
    events.push({ type: 'resena', fase: 'llega' });
  }
}

/** Las estrellas de la cortaita: de libro, 5; buena, 4; corta, pasada o en el suelo, 1. */
export function estrellasDe(q: PourQuality, slide: SlideQuality): Estrellas {
  if (slide === 'rota') return 1;
  return q === 'perfecta' ? 5 : q === 'buena' ? 4 : 1;
}

/** Vera prueba la cortaita y publica la reseña: lo que deja dura `R.dura` s. */
export function resenar(s: GameState, q: PourQuality, slide: SlideQuality, events: GameEvent[]): Estrellas | null {
  const e = s.empujones;
  if (!e.resena || quedaResena(s) <= 0) return null;
  const estrellas = estrellasDe(q, slide);
  e.resena = null;
  e.resenaEfecto = { estrellas, hasta: s.time + R.dura };
  events.push({ type: 'resena', fase: 'hecha', estrellas });
  return estrellas;
}

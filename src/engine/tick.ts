// Un paso de simulación. Determinista: mismo estado + mismo dt ⇒ mismo resultado.
import { LAST_BARRIO } from '../content/barrios';
import { CARTA_IDS } from '../content/products';
import { calendar, type Calendar } from './calendar';
import { computeFlows, SHARE_TO_WIN } from './economy';
import { collectMods, type Mods } from './mods';
import { applyPour } from './pour';
import { rivalTick } from './rival';
import { eventoCambio, eventoTick, guionTick } from './eventos';
import { aceiteTick } from './freidora';
import { twistJornadaEnd, twistTick } from './twists';
import type { Flows, GameEvent, GameState } from './types';
import { checkUnlocks } from './unlocks';
import { crl, grantAchievement } from './util';

export const SAMPLE_EVERY = 30;
export const MAX_SAMPLES = 120;
export const MAX_JORNADAS = 48;
export const AUTO_POUR_EVERY = 20;

export interface TickResult {
  events: GameEvent[];
  flows: Flows;
  mods: Mods;
  cal: Calendar;
}

/** Reloj de comprobación de desbloqueos, por partida (no persistente). */
const unlockClock = new WeakMap<GameState, number>();

export function tick(s: GameState, dt: number): TickResult {
  const events: GameEvent[] = [];
  const cal = calendar(s.time);
  const mods = collectMods(s, cal);
  const flows = computeFlows(s, mods, cal);

  // ── Caja ──
  s.cash = Math.max(0, s.cash + flows.profit * dt);
  const earned = Math.max(0, flows.profit) * dt;
  s.runEarned += earned;
  s.totalEarned += earned;

  // ── Estadísticas ──
  const st = s.stats;
  st.customers += (flows.customers / 60) * dt;
  st.lost += (flows.lost / 60) * dt;
  for (const id of CARTA_IDS) {
    const v = flows.served[id];
    if (v) st.sold[id] = (st.sold[id] ?? 0) + (v / 60) * dt;
  }
  if (flows.profit > st.maxProfit) st.maxProfit = flows.profit;
  st.playTime += dt;

  // ── Reputación, cuota y servicio ──
  s.reputation += (flows.repTarget - s.reputation) * Math.min(1, (dt / 150) * mods.repSpeed);
  s.share += (flows.shareTarget - s.share) * Math.min(1, dt / 20);
  s.service = flows.serviceRatio;

  if (!s.liberated[s.barrio] && s.share >= SHARE_TO_WIN) {
    s.liberated[s.barrio] = true;
    s.libreta.barrios[s.barrio] = true;
    st.liberaciones++;
    events.push({ type: 'liberated', barrio: s.barrio });
    if (s.barrio === 5 && !s.twist.paellaUsed) grantAchievement(s, 'sinPaella', events);
    if (s.barrio === LAST_BARRIO) {
      s.ending.pending = true;
      events.push({ type: 'ending' });
    }
  }

  // ── Giros, rival y cortaita automática ──
  aceiteTick(s, dt, flows);
  eventoTick(s, cal, events);
  guionTick(s, events);
  twistTick(s, dt, flows, events);
  rivalTick(s, flows, events);
  if ((s.upgrades.tiradorAuto ?? 0) > 0 && s.time >= s.pour.autoAt) {
    s.pour.autoAt = s.time + AUTO_POUR_EVERY;
    applyPour(s, flows, mods, crl(s, 'tirador') > 0 ? 'perfecta' : 'buena', false, events);
  }

  // ── Historial ──
  const h = s.history;
  if (h.acc.j !== cal.j) h.acc = { j: cal.j, revenue: 0, costs: 0, customers: 0, lost: 0, sold: {} };
  h.acc.revenue += flows.revenue * dt;
  h.acc.costs += flows.costs * dt;
  h.acc.customers += (flows.customers / 60) * dt;
  h.acc.lost += (flows.lost / 60) * dt;
  for (const id of CARTA_IDS) {
    const v = flows.served[id];
    if (v) h.acc.sold[id] = (h.acc.sold[id] ?? 0) + (v / 60) * dt;
  }
  if (s.time - h.lastSampleAt >= SAMPLE_EVERY) {
    h.lastSampleAt = s.time;
    h.samples.push({
      t: s.time,
      cash: s.cash,
      profit: flows.profit,
      revenue: flows.revenue,
      costs: flows.costs,
      customers: flows.customers,
      share: s.share,
    });
    if (h.samples.length > MAX_SAMPLES) h.samples.splice(0, h.samples.length - MAX_SAMPLES);
  }

  // ── Avanza el reloj ──
  s.time += dt;
  s.runTime += dt;
  const after = calendar(s.time);
  if (after.j !== cal.j) {
    h.jornadas.push({ ...h.acc, sold: { ...h.acc.sold } });
    if (h.jornadas.length > MAX_JORNADAS) h.jornadas.splice(0, h.jornadas.length - MAX_JORNADAS);
    twistJornadaEnd(s, cal, events);
    eventoCambio(cal, after, events);
    for (const e of events) if (e.type === 'evento' && e.fase === 'entrada') st.eventosVividos++;
    events.push({ type: 'jornada', j: after.j });
  }

  // ── Desbloqueos (1 vez por segundo de juego) ──
  const uc = (unlockClock.get(s) ?? 0) + dt;
  if (uc >= 1) {
    unlockClock.set(s, 0);
    checkUnlocks(s, flows, cal, events);
  } else unlockClock.set(s, uc);

  return { events, flows, mods, cal };
}

/** Lectura sin avanzar el tiempo (para la UI recién cargada). */
export function peek(s: GameState) {
  const cal = calendar(s.time);
  const mods = collectMods(s, cal);
  return { cal, mods, flows: computeFlows(s, mods, cal) };
}

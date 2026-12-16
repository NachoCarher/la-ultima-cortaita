// Un paso de simulación. Determinista: mismo estado + mismo dt ⇒ mismo resultado.
import { LAST_BARRIO } from '../content/barrios';
import { CARTA_IDS } from '../content/products';
import { calendar, JORNADA, type Calendar } from './calendar';
import { CIERRE_CUOTA, CINCO_ESTRELLAS, computeFlows, SHARE_TO_WIN } from './economy';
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
/** La cuenta atrás de un barrio liberado empieza un poco por debajo del 51 %, para que no salte con cada vaivén de la cuota. */
export const MARGEN_DEFENSA = 0.005;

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
  const bajando = flows.repTarget < s.reputation;
  s.reputation += (flows.repTarget - s.reputation) * Math.min(1, (dt / 150) * mods.repSpeed * (bajando ? mods.repBajada : 1));
  cincoTick(s, events);
  // con la persiana de Brunchify echada, la cuota se queda en el 100 % (#26)
  if (s.cerrados[s.barrio]) s.share = 1;
  else s.share += (flows.shareTarget - s.share) * Math.min(1, dt / 20);
  s.service = flows.serviceRatio;

  defensaTick(s, dt, events);
  cierreTick(s, events);

  // ── Giros, rival y cortaita automática ──
  aceiteTick(s, dt, flows, mods);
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

/**
 * Liberar el barrio y defenderlo (#39). Liberado, hay que mantener el 51 %: si la cuota baja, queda una jornada
 * (en tiempo de juego) para recuperarla; si se acaba, Brunchify recupera el barrio y ya no se traspasa al siguiente.
 * Volver a ganarlo en el mismo bar es una reconquista: aviso corto, sin celebración ni logros.
 */
export function defensaTick(s: GameState, dt: number, events: GameEvent[]) {
  const d = s.defensa;
  const b = s.barrio;
  if (s.liberated[b]) {
    if (d.quedan > 0) {
      if (s.share >= SHARE_TO_WIN) {
        d.quedan = 0;
        d.alCargar = false;
        events.push({ type: 'defensa', fase: 'aguanta', barrio: b });
      } else if (!d.alCargar) {
        d.quedan -= dt;
        if (d.quedan <= 0) {
          d.quedan = 0;
          d.perdido = true;
          s.liberated[b] = false;
          events.push({ type: 'defensa', fase: 'pierde', barrio: b });
        }
      }
    } else if (s.share < SHARE_TO_WIN - MARGEN_DEFENSA) {
      d.quedan = JORNADA;
      events.push({ type: 'defensa', fase: 'empieza', barrio: b });
    }
    return;
  }
  if (s.share < SHARE_TO_WIN) return;
  s.liberated[b] = true;
  if (d.perdido) {
    events.push({ type: 'defensa', fase: 'reconquista', barrio: b });
    return;
  }
  s.libreta.barrios[b] = true;
  s.stats.liberaciones++;
  events.push({ type: 'liberated', barrio: b });
  if (b === 5 && !s.twist.paellaUsed) grantAchievement(s, 'sinPaella', events);
  if (b === LAST_BARRIO) {
    s.ending.pending = true;
    events.push({ type: 'ending' });
  }
}

/** #26: al llegar al 100 % de cuota Brunchify cierra el local: cuota fija, sin campañas y sin cuenta atrás en ese barrio. */
export function cierreTick(s: GameState, events: GameEvent[]) {
  const b = s.barrio;
  if (s.cerrados[b] || !s.liberated[b] || s.share < CIERRE_CUOTA) return;
  s.cerrados[b] = true;
  s.share = 1;
  s.defensa.quedan = 0;
  s.defensa.alCargar = false;
  s.persiana = b;
  if (s.rival.active) {
    events.push({ type: 'rivalEnd', id: s.rival.active, countered: s.rival.countered, cierre: true });
    s.rival.active = null;
    s.rival.countered = false;
  }
  events.push({ type: 'cierre', barrio: b });
  grantAchievement(s, 'persiana', events);
}

/** #38: gana o pierde «Cinco estrellas», con histéresis (se gana en `gana` y se pierde por debajo de `pierde`). */
export function cincoTick(s: GameState, events: GameEvent[]) {
  if (!s.cincoEstrellas && s.reputation >= CINCO_ESTRELLAS.gana) {
    s.cincoEstrellas = true;
    events.push({ type: 'cincoEstrellas', gana: true });
  } else if (s.cincoEstrellas && s.reputation < CINCO_ESTRELLAS.pierde) {
    s.cincoEstrellas = false;
    events.push({ type: 'cincoEstrellas', gana: false });
  }
}

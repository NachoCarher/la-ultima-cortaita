// Progreso con la pestaña cerrada: se simula en trozos, con tope.
import { autobuy, AUTO_CATS, type AutoCat } from './autobuy';
import { calendar } from './calendar';
import { tick } from './tick';
import type { GameEvent, GameState } from './types';
import { elegirSegura, eventoActual } from './eventos';
import { aceiteSinConexion } from './freidora';
import { crl, crPer, hasEncargado } from './util';

export const BASE_OFFLINE_H = 8;

export function offlineCap(s: GameState) {
  return (BASE_OFFLINE_H + crPer('siesta') * crl(s, 'siesta')) * 3600;
}

export interface OfflineReport {
  away: number; // segundos reales fuera
  simulated: number; // segundos simulados (con tope)
  earned: number;
  customers: number;
  lost: number;
  liberated: number[];
  /** #39: barrio que Brunchify recuperó mientras no estabas, o que reconquistaste */
  perdido: number | null;
  reconquistado: number | null;
  /** #26: barrio donde Brunchify echó la persiana mientras no estabas */
  cerrado: number | null;
  /** cuenta atrás que sigue corriendo a la vuelta (segundos de juego), 0 si no hay */
  defensaQuedan: number;
  campaigns: number;
  purchases: number;
  parroquianos: string[];
  achievements: string[];
  jornadas: number;
}

export function simulateOffline(s: GameState, away: number, capped = true, chunk = 30): OfflineReport {
  const simulated = capped ? Math.min(away, offlineCap(s)) : away;
  const startCash = s.cash;
  const startCustomers = s.stats.customers;
  const startLost = s.stats.lost;
  const startPurchases = s.stats.purchases;
  const startJ = calendar(s.time).j;
  const rep: OfflineReport = {
    away,
    simulated,
    earned: 0,
    customers: 0,
    lost: 0,
    liberated: [],
    perdido: null,
    reconquistado: null,
    cerrado: null,
    defensaQuedan: 0,
    campaigns: 0,
    purchases: 0,
    parroquianos: [],
    achievements: [],
    jornadas: 0,
  };
  let spent = 0;
  let left = simulated;
  let sinceBuy = 0;
  // si te fuiste a mitad de un evento sin elegir, a la vuelta aún puedes elegir; si empieza mientras estás fuera, se queda la segura
  const eventoAlIrte = eventoActual(calendar(s.time));
  const cats = new Set<AutoCat>(AUTO_CATS.filter((c) => s.settings.autobuy[c]));
  while (left > 0) {
    const dt = Math.min(chunk, left);
    left -= dt;
    const aceite = s.twist.aceite;
    const { events } = tick(s, dt);
    aceiteSinConexion(s, aceite);
    const cal = calendar(s.time);
    if (eventoActual(cal) !== eventoAlIrte) elegirSegura(s, cal, 'sinConexion');
    sinceBuy += dt;
    if (sinceBuy >= 300 && hasEncargado(s) && cats.size) {
      sinceBuy = 0;
      const before = s.cash;
      const ev: GameEvent[] = [];
      autobuy(s, calendar(s.time), cats, ev, 10);
      spent += Math.max(0, before - s.cash);
    }
    for (const e of events) {
      if (e.type === 'liberated') rep.liberated.push(e.barrio);
      if (e.type === 'cierre') rep.cerrado = e.barrio;
      if (e.type === 'defensa' && e.fase === 'pierde') {
        rep.perdido = e.barrio;
        rep.reconquistado = null;
      }
      if (e.type === 'defensa' && e.fase === 'reconquista') {
        rep.reconquistado = e.barrio;
        rep.perdido = null;
      }
      if (e.type === 'rival') rep.campaigns++;
      if (e.type === 'parroquiano') rep.parroquianos.push(e.id);
      if (e.type === 'achievement') rep.achievements.push(e.id);
    }
  }
  // el atasco cuenta el rato que llevas mirando sin poder comprar: lo de fuera no cuenta (a la vuelta hay caja)
  s.ultimaCompra = s.runTime;
  rep.earned = s.cash - startCash + spent;
  s.stats.cobradoSinConexion += Math.max(0, rep.earned);
  rep.customers = s.stats.customers - startCustomers;
  rep.lost = s.stats.lost - startLost;
  rep.purchases = s.stats.purchases - startPurchases;
  rep.jornadas = calendar(s.time).j - startJ;
  rep.defensaQuedan = s.defensa.quedan;
  return rep;
}

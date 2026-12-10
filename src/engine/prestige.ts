// Traspaso (prestigio) y temporadas de "Brunchify contraataca".
import { LAST_BARRIO } from '../content/barrios';
import { MUTATORS } from '../content/brunchify';
import { PRODUCT_IDS } from '../content/products';
import { rand } from './rng';
import { resetRival } from './rival';
import { freshProducts, freshTwist, freshUpgrades, START_CASH } from './state';
import { soleraGain } from './solera';
import type { GameEvent, GameState } from './types';
import { crl, crPer } from './util';

export { earnedForSolera, soleraGain } from './solera';

/** ¿A qué barrio iría el siguiente traspaso? */
export function nextBarrio(s: GameState): number {
  return s.liberated[s.barrio] ? Math.min(s.barrio + 1, LAST_BARRIO) : s.barrio;
}

export function canTraspasar(s: GameState) {
  if (s.barrio === LAST_BARRIO && s.liberated[LAST_BARRIO]) return false; // toca nueva temporada
  return soleraGain(s) >= 1 || s.liberated[s.barrio];
}

export function resetRun(s: GameState, barrio: number) {
  const keepCarta = crl(s, 'carta') > 0;
  const keepRecipe = crPer('recetario') * crl(s, 'recetario');
  const old = s.products;
  s.products = freshProducts();
  for (const id of PRODUCT_IDS) {
    if (keepCarta && old[id].unlocked) s.products[id].unlocked = true;
    s.products[id].recipe = Math.floor(old[id].recipe * keepRecipe);
  }
  s.upgrades = freshUpgrades();
  if (crl(s, 'encargadoFijo') > 0) s.upgrades.encargado = 1;
  s.cash = START_CASH * Math.pow(crPer('lata'), crl(s, 'lata'));
  s.runEarned = 0;
  s.runTime = 0;
  s.ultimaCompra = 0;
  s.encargadoLog = { compras: [], total: 0, gastado: 0 }; // el historial del Encargado es del bar viejo
  s.barrio = barrio;
  s.reputation = 3;
  s.cincoEstrellas = false;
  s.share = 0;
  s.defensa = { quedan: 0, perdido: false, alCargar: false };
  s.persiana = null;
  s.service = 1;
  s.twist = freshTwist(s.twist.bando);
  s.especialidad = { id: null, cambio: null }; // bar nuevo, carta nueva: se elige otra
  // la ronda, las quejas y la visita de Vera se quedan en el bar viejo; la espera para volver a invitar, no
  s.empujones = { ...s.empujones, invitaHasta: 0, queja: null, efecto: null, resena: null, resenaEfecto: null };
  s.eventos = {}; // bar nuevo: lo que hace en el evento se elige otra vez
  s.pour.streak = 0;
  s.pour.aMano = 0;
  s.pour.buffUntil = 0;
  resetRival(s);
}

export function traspaso(s: GameState, events: GameEvent[]): boolean {
  if (!canTraspasar(s)) return false;
  const gain = soleraGain(s);
  s.solera += gain;
  s.soleraTotal += gain;
  s.stats.traspasos++;
  resetRun(s, nextBarrio(s));
  events.push({ type: 'traspaso', solera: gain });
  return true;
}

/** Tras liberar El Salvador: Brunchify contraataca. */
export function startSeason(s: GameState, events: GameEvent[]): boolean {
  if (!s.liberated[LAST_BARRIO]) return false;
  const gain = soleraGain(s);
  s.solera += gain;
  s.soleraTotal += gain;
  s.season++;
  s.liberated = s.liberated.map(() => false);
  // temporada nueva: Brunchify reabre en todos los barrios
  s.cerrados = s.cerrados.map(() => false);
  // Mutadores: 2 la primera temporada, hasta 4 después
  const n = Math.min(4, 1 + s.season);
  const pool = MUTATORS.map((m) => m.id);
  s.mutators = [];
  while (s.mutators.length < n && pool.length) {
    const i = Math.floor(rand(s) * pool.length);
    s.mutators.push(pool.splice(i, 1)[0]);
  }
  s.ending.pending = false;
  s.stats.traspasos++;
  resetRun(s, 0);
  events.push({ type: 'traspaso', solera: gain });
  return true;
}

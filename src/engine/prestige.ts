// Traspaso (prestigio) y temporadas de "Brunchify contraataca".
import { LAST_BARRIO } from '../content/barrios';
import { MUTATORS } from '../content/brunchify';
import { PRODUCT_IDS } from '../content/products';
import { rand } from './rng';
import { resetRival } from './rival';
import { freshProducts, freshTwist, freshUpgrades, START_CASH } from './state';
import type { GameEvent, GameState } from './types';
import { crl, crPer } from './util';

export const SOLERA_DIVISOR = 1e6;

const bodegaMult = (s: GameState) => 1 + crPer('bodega') * crl(s, 'bodega');

/** Lo que hay que haber ganado en una apertura para que el traspaso dé `n` puntos de Solera. */
export function earnedForSolera(s: GameState, n: number): number {
  return SOLERA_DIVISOR * Math.pow(n / bodegaMult(s), 3);
}

export function soleraGain(s: GameState): number {
  const raw = Math.cbrt(Math.max(0, s.runEarned) / SOLERA_DIVISOR);
  return Math.floor(raw * bodegaMult(s));
}

/** ¿A qué barrio iría el siguiente traspaso? */
export function nextBarrio(s: GameState): number {
  return s.liberated[s.barrio] ? Math.min(s.barrio + 1, LAST_BARRIO) : s.barrio;
}

export function canTraspasar(s: GameState) {
  if (s.barrio === LAST_BARRIO && s.liberated[LAST_BARRIO]) return false; // toca nueva temporada
  return soleraGain(s) >= 1 || s.liberated[s.barrio];
}

function resetRun(s: GameState, barrio: number) {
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
  s.barrio = barrio;
  s.reputation = 3;
  s.share = 0;
  s.service = 1;
  s.twist = freshTwist(s.twist.bando);
  s.eventos = {}; // bar nuevo: lo que hace en el evento se elige otra vez
  s.pour.streak = 0;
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

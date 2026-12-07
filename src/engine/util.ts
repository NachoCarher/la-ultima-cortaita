import { CRIADERA_MAP } from '../content/criaderas';
import type { Mods } from './mods';
import type { GameEvent, GameState, ProductId } from './types';

export const crl = (s: GameState, id: string) => s.criaderas[id] ?? 0;
/** Cuánto da por nivel una criadera (`per` en content/criaderas.ts). */
export const crPer = (id: string) => CRIADERA_MAP[id].per;
/** El Encargado compra por ti: contratado en esta apertura o fijo por la criadera. */
export const hasEncargado = (s: GameState) => (s.upgrades.encargado ?? 0) > 0 || crl(s, 'encargadoFijo') > 0;
export const hasP = (s: GameState, id: string) => s.parroquianos[id] !== undefined;
export const mulP = (m: Mods, id: ProductId, f: number) => (m.product[id] = (m.product[id] ?? 1) * f);
export const mulPrice = (m: Mods, id: ProductId, f: number) => (m.productPrice[id] = (m.productPrice[id] ?? 1) * f);

export function grantParroquiano(s: GameState, id: string, events: GameEvent[]) {
  if (s.parroquianos[id] !== undefined) return;
  s.parroquianos[id] = s.time;
  events.push({ type: 'parroquiano', id });
}

export function grantAchievement(s: GameState, id: string, events: GameEvent[]) {
  if (s.achievements[id] !== undefined) return;
  s.achievements[id] = s.time;
  events.push({ type: 'achievement', id });
}

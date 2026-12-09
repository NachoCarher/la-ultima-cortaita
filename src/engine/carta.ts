// La Carta también da fama: la especialidad de la casa (la elige el jugador, nunca el Encargado)
// y la variedad (cuánto de la carta del barrio tienes puesto). Junto a la Fama de Mejoras, lo fijo no pasa de +1.
import { FAMA } from '../content/upgrades';
import { PRODUCT_MAP, PRODUCTS } from '../content/products';
import { JORNADA } from './calendar';
import { isOffered } from './economy';
import type { GameEvent, GameState, ProductId } from './types';

/** Reputación que da la especialidad: +0,01 por nivel de su receta, hasta el 25. */
export function especialidadRep(s: GameState) {
  const id = s.especialidad.id;
  if (!id || !s.products[id]?.unlocked) return 0;
  return FAMA.especialidad * Math.min(FAMA.especialidadNiveles, s.products[id].recipe);
}

/** Productos de la carta del barrio: los que tienes puestos y los que se pueden poner. */
export function cartaDelBarrio(s: GameState) {
  const ofrecidos = PRODUCTS.filter((p) => isOffered(s, p));
  return { puestos: ofrecidos.filter((p) => s.products[p.id].unlocked).length, total: ofrecidos.length };
}

/** Reputación que da la variedad: hasta +0,15, en proporción a la carta del barrio. */
export function variedadRep(s: GameState) {
  const { puestos, total } = cartaDelBarrio(s);
  return total > 0 ? (FAMA.variedad * puestos) / total : 0;
}

export const cartaRep = (s: GameState) => especialidadRep(s) + variedadRep(s);

/** Segundos que faltan para poder cambiar de especialidad (0 si ya se puede). */
export function esperaEspecialidad(s: GameState) {
  if (s.especialidad.id === null || s.especialidad.cambio === null) return 0;
  return Math.max(0, s.especialidad.cambio + JORNADA - s.time);
}

export function puedeSerEspecialidad(s: GameState, id: ProductId) {
  const p = PRODUCT_MAP[id];
  return !!p && !p.special && s.products[id].unlocked && s.especialidad.id !== id && esperaEspecialidad(s) === 0;
}

/** Elegir (o cambiar) la especialidad. La primera vez de cada bar no hay espera; después, una jornada. */
export function elegirEspecialidad(s: GameState, id: ProductId, events: GameEvent[]): boolean {
  if (!puedeSerEspecialidad(s, id)) return false;
  s.especialidad = { id, cambio: s.time };
  events.push({ type: 'especialidad', id });
  return true;
}

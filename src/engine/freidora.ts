// La freidora de la Cocina: en cualquier barrio, en cuanto tienes la mejora `freidora`.
// El aceite se gasta al freír; recién cambiado se piden más fritos y, quemado, baja la reputación.
import { PRODUCT_MAP } from '../content/products';
import type { Mods } from './mods';
import type { Flows, GameState, ProductId } from './types';
import { hasEncargado } from './util';

/** Segundos que dura un aceite con la parte de fritos de referencia (unos 40 minutos). */
export const ACEITE_LIFE = 2400;
/** Parte de fritos entre las tapas servidas con la que el aceite dura `ACEITE_LIFE` (Triana con freidora). */
export const FRIED_SHARE_REF = 0.35;
/** Lo más deprisa que se gasta (una carta casi toda de fritos): nunca dura menos de `ACEITE_LIFE / MAX_WEAR` (20 minutos). */
export const MAX_WEAR = 2;
/** Con esto o más, el aceite está recién cambiado: no se puede cambiar otra vez. */
export const ACEITE_LLENO = 0.99;
/** Por debajo de esto, el Encargado lo cambia (si lleva la Cocina). */
export const ACEITE_AUTO = 0.3;

/** Tramos del aceite: lo que da o quita en cada uno (los textos de la UI salen de aquí). */
export const ACEITE_TRAMOS = {
  nuevo: { from: 0.75, fried: 1.3, rep: 0 },
  aguanta: { from: 0.35, fried: 1, rep: 0 },
  sucio: { from: 0.15, fried: 0.6, rep: -0.8 },
  quemado: { from: 0, fried: 0.3, rep: -1.2 },
} as const;
export type AceiteTramo = keyof typeof ACEITE_TRAMOS;

export const hasFreidora = (s: GameState) => (s.upgrades.freidora ?? 0) > 0;

export function aceiteTramo(aceite: number): AceiteTramo {
  if (aceite > ACEITE_TRAMOS.nuevo.from) return 'nuevo';
  if (aceite >= ACEITE_TRAMOS.aguanta.from) return 'aguanta';
  if (aceite >= ACEITE_TRAMOS.sucio.from) return 'sucio';
  return 'quemado';
}

/** Lo que cuesta cambiar el aceite: unos 20 s de lo que se ingresa (el aceite a granel lo abarata, vía `mods.aceite`). */
export function aceiteChangeCost(flows: Flows, mods: Mods) {
  return Math.max(5, flows.revenue * 20) * mods.aceite;
}

/** Parte de fritos entre las tapas que salen de la cocina (0..1). */
export function friedShare(flows: Flows) {
  let fried = 0;
  let tapas = 0;
  for (const [id, v] of Object.entries(flows.served)) {
    const p = PRODUCT_MAP[id as ProductId];
    if (!p || p.kind !== 'tapa' || !v) continue;
    tapas += v;
    if (p.fried) fried += v;
  }
  return tapas > 0 ? fried / tapas : 0;
}

/** Cuánto se gasta el aceite por segundo: cuanto más fríes, antes se gasta. */
export function aceiteWear(flows: Flows) {
  return Math.min(MAX_WEAR, friedShare(flows) / FRIED_SHARE_REF) / ACEITE_LIFE;
}

export function aceiteMods(s: GameState, m: Mods) {
  if (!hasFreidora(s)) return;
  const t = ACEITE_TRAMOS[aceiteTramo(s.twist.aceite)];
  m.fried *= t.fried;
  m.repBonus += t.rep;
}

/** Cambia el aceite si hay caja. Cuenta aparte los cambios en Triana (Curro). */
export function changeAceite(s: GameState, flows: Flows, mods: Mods): boolean {
  const cost = aceiteChangeCost(flows, mods);
  if (!hasFreidora(s) || s.cash < cost || s.twist.aceite >= ACEITE_LLENO) return false;
  s.cash -= cost;
  s.twist.aceite = 1;
  s.stats.aceiteChanges++;
  if (s.barrio === 1) s.stats.aceiteChangesTriana++;
  return true;
}

/** Quién cambia el aceite por ti: el Encargado si lleva la Cocina, o nadie. */
export function aceiteAuto(s: GameState): 'encargado' | null {
  return hasEncargado(s) && s.settings.autobuy.cocina ? 'encargado' : null;
}

/**
 * Sin conexión el aceite se gasta, pero no baja de «sucio»: se nota, pero no hunde el bar mientras duermes.
 * Si ya estaba quemado antes de irte, se queda como estaba.
 */
export function aceiteSinConexion(s: GameState, antes: number) {
  if (!hasFreidora(s)) return;
  s.twist.aceite = Math.max(s.twist.aceite, Math.min(antes, ACEITE_TRAMOS.sucio.from));
}

export function aceiteTick(s: GameState, dt: number, flows: Flows, mods: Mods) {
  if (!hasFreidora(s)) return;
  s.twist.aceite = Math.max(0, s.twist.aceite - aceiteWear(flows) * dt);
  if (s.twist.aceite < ACEITE_AUTO && aceiteAuto(s)) changeAceite(s, flows, mods);
}

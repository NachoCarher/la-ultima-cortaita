// Qué suena de fondo según cómo va el bar: la música de la franja (o la de Brunchify, si hay campaña) y el
// ambiente (el murmullo de la barra, el gentío que crece con la cuota y, por la mañana, cucharillas y cafetera).
// Puro: no toca el audio; lo usa ambiente.ts y lo prueban los tests.
import type { Franja } from '../engine/types';

export type Pista = 'barra' | 'manana' | 'brunchify';

export interface Escena {
  pista: Pista;
  /** volumen del murmullo de la barra (0..1) */
  murmullo: number;
  /** volumen del gentío de la terraza (0..1): sube con la cuota del barrio */
  gentio: number;
  /** de mañana suenan, de vez en cuando, la cucharilla en la taza y la cafetera */
  cafe: boolean;
}

/** Cuánta gente se oye en cada franja (el tráfico de FRANJAS, a ojo y sin el desayuno lleno de voces). */
const MURMULLO: Record<Franja, number> = { desayuno: 0.35, mediodia: 0.8, tarde: 0.55, noche: 0.9 };
/** El gentío de fuera: nada a primera hora, lleno por la noche. */
const GENTIO: Record<Franja, number> = { desayuno: 0, mediodia: 0.75, tarde: 0.4, noche: 1 };
/** Con esta cuota no se oye gentío; con la de arriba, entero. */
export const CUOTA_GENTIO = { desde: 0.1, hasta: 0.7 };

export interface Bar {
  franja: Franja;
  /** cuota del barrio, 0..1 */
  cuota: number;
  /** hay campaña de Brunchify en marcha */
  campana: boolean;
  /** ya se tiró la primera cortaita (antes, el bar está casi vacío) */
  abierto: boolean;
}

export function escenaDe({ franja, cuota, campana, abierto }: Bar): Escena {
  const c = Math.min(1, Math.max(0, (cuota - CUOTA_GENTIO.desde) / (CUOTA_GENTIO.hasta - CUOTA_GENTIO.desde)));
  return {
    pista: campana ? 'brunchify' : franja === 'desayuno' ? 'manana' : 'barra',
    murmullo: MURMULLO[franja] * (abierto ? 1 : 0.4),
    gentio: abierto ? Math.round(GENTIO[franja] * c * 20) / 20 : 0,
    cafe: franja === 'desayuno',
  };
}

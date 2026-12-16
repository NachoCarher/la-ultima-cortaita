// Qué suena (y vibra) con cada hito del juego, y cómo se agrupan: si caen varios a la vez (al volver de
// estar fuera, al traspasar), suena uno, el más importante. Puro: lo prueban los tests.
import type { GameEvent } from '../engine/types';

/**
 * - traspaso: la persiana que baja y la cadencia andaluza (traspasar, y empezar temporada, que también lo es);
 * - fanfarria: cadencia andaluza con palmas (liberar, cerrar a Brunchify, el final);
 * - campanilla: un arpegio corto (logros, parroquianos, las cinco estrellas, reconquistar);
 * - brunchify: un sinte frío de anuncio corporativo (campaña nueva, el barrio en peligro);
 * - ole: palmas y el remate (contraprogramar una campaña, a mano o con el Gabinete; ganar el derbi).
 */
export type Hito = 'traspaso' | 'fanfarria' | 'campanilla' | 'brunchify' | 'ole';

/** Cuánto manda cada hito cuando coinciden. */
export const PRIORIDAD: Record<Hito, number> = { traspaso: 5, fanfarria: 4, ole: 3, brunchify: 2, campanilla: 1 };

/** Ventana en la que los hitos se agrupan (ms). */
export const VENTANA = 1500;

export function hitoDe(e: GameEvent): Hito | null {
  switch (e.type) {
    case 'traspaso':
      return 'traspaso';
    case 'liberated':
    case 'cierre':
    case 'ending':
      return 'fanfarria';
    case 'achievement':
    case 'parroquiano':
      return 'campanilla';
    case 'cincoEstrellas':
      return e.gana ? 'campanilla' : null;
    case 'defensa':
      return e.fase === 'empieza' ? 'brunchify' : e.fase === 'reconquista' ? 'campanilla' : null;
    case 'rival':
      return 'brunchify';
    case 'rivalContra':
      return 'ole';
    case 'derbi':
      return e.won ? 'ole' : null;
    default:
      return null;
  }
}

/** Deja pasar un hito si no ha sonado otro igual o más importante hace menos de `VENTANA`. */
export class Agrupador {
  private ultimo: { hito: Hito; t: number } | null = null;

  pasa(hito: Hito, ahora: number): boolean {
    const u = this.ultimo;
    if (u && ahora - u.t < VENTANA && PRIORIDAD[u.hito] >= PRIORIDAD[hito]) return false;
    this.ultimo = { hito, t: ahora };
    return true;
  }
}

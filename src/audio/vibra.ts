// La vibración (Android: `navigator.vibrate`; Safari en el iPhone no la tiene). Tiene su propio interruptor
// y viene encendida aunque el sonido esté apagado, porque no delata en la oficina. Respeta
// `prefers-reduced-motion`: quien pide menos movimiento tampoco quiere el móvil temblando.
import { audioPrefs } from './prefs';
import type { Hito } from './hitos';

/** Patrones en ms (vibra, para, vibra…). Cortos: es un toque en la mano, no una llamada. */
export const PATRONES = {
  libro: [12],
  propina: [8, 50, 8],
  rota: [40, 30, 70],
  fanfarria: [30, 60, 30, 60, 90],
  traspaso: [30, 60, 30, 60, 90], // la de la fanfarria
  campanilla: [15],
  brunchify: [90],
  ole: [20, 40, 20, 40, 20],
} as const satisfies Record<string, readonly number[]> & Record<Hito, readonly number[]>;

export type Vibra = keyof typeof PATRONES;

/** Si este navegador sabe vibrar (para enseñar o no el interruptor). */
export const puedeVibrar = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

const menosMovimiento = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function vibrar(id: Vibra) {
  if (!puedeVibrar() || !audioPrefs().vibrar || menosMovimiento()) return;
  if (document.visibilityState === 'hidden') return;
  try {
    navigator.vibrate([...PATRONES[id]]);
  } catch {
    /* sin permiso (aún no ha tocado la página): nada */
  }
}

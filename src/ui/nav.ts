// Saltos entre pestañas desde cualquier panel (p. ej., del cuello de botella a la mejora que toca).
import { UPGRADE_MAP } from '../content/upgrades';
import type { TabId } from './tabs';

let goTab: ((t: TabId) => void) | null = null;

/** App registra aquí cómo cambiar de pestaña. */
export function setTabNavigator(fn: ((t: TabId) => void) | null) {
  goTab = fn;
}

const SPOT_MS = 2400;
/** Lo que señaló el último salto, para apagarlo si llega otro antes de tiempo. */
let spotted: { el: HTMLElement; timer: ReturnType<typeof setTimeout> } | null = null;

function unspot() {
  if (!spotted) return;
  clearTimeout(spotted.timer);
  spotted.el.removeAttribute('data-spot');
  spotted = null;
}

/** Primer elemento pintado (no oculto) que case con el selector. */
export function visible(sel: string): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(sel)) if (el.offsetParent !== null) return el;
  return null;
}

/** Cambia de pestaña desde fuera de App. */
export function goToTab(t: TabId) {
  goTab?.(t);
}

/**
 * Baja hasta lo que case con `selector` (abriendo antes `tab`, si se da) y lo señala un momento con el mismo
 * marco dorado del tutorial. Si aún no está pintado, se reintenta unos fotogramas.
 */
export function senalar(selector: string, tab?: TabId) {
  if (tab) goTab?.(tab);
  unspot();
  let tries = 90; // con la pestaña aún por descargar, tarda algo más
  const find = () => {
    const el = visible(selector);
    if (!el) {
      if (--tries > 0) requestAnimationFrame(find);
      return;
    }
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    // si ya lo señala el tutorial, se deja como está
    if (el.hasAttribute('data-spot')) return;
    el.setAttribute('data-spot', '');
    spotted = { el, timer: setTimeout(unspot, SPOT_MS) };
  };
  requestAnimationFrame(find);
}

/** Abre la pestaña de la mejora (Equipo para el personal y la automatización, Mejoras para lo demás) y la señala. */
export function goToUpgrade(upgradeId: string) {
  const cat = UPGRADE_MAP[upgradeId].category;
  senalar(`[data-up="${upgradeId}"]`, cat === 'equipo' || cat === 'automatizacion' ? 'equipo' : 'mejoras');
}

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

/**
 * Abre la pestaña de la mejora (Equipo para el personal y la automatización, Mejoras para lo demás),
 * baja hasta ella y la señala un momento con el mismo marco dorado del tutorial.
 * La fila se busca por `data-up` (UpgradeRow); si aún no está pintada, se reintenta unos fotogramas.
 */
export function goToUpgrade(upgradeId: string) {
  const cat = UPGRADE_MAP[upgradeId].category;
  goTab?.(cat === 'equipo' || cat === 'automatizacion' ? 'equipo' : 'mejoras');
  unspot();
  let tries = 20;
  const find = () => {
    const el = document.querySelector<HTMLElement>(`[data-up="${upgradeId}"]`);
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

// Detector de desbordes: encuentra lo que se sale del ancho de la pantalla (la causa típica
// del desplazamiento lateral en el móvil). Se activa en desarrollo y con ?debug.

export interface Desborde {
  selector: string;
  left: number;
  right: number;
  width: number;
}

function selectorOf(el: Element): string {
  const parts: string[] = [];
  let e: Element | null = el;
  while (e && e !== document.body && parts.length < 4) {
    let p = e.tagName.toLowerCase();
    if (e.id) p += `#${e.id}`;
    const tuto = e.getAttribute('data-tuto') ?? e.getAttribute('data-product');
    if (tuto) p += `[${tuto}]`;
    else if (typeof e.className === 'string' && e.className) p += '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.');
    parts.unshift(p);
    e = e.parentElement;
  }
  return parts.join(' > ');
}

/**
 * Límites dentro de los que tiene que caber el elemento: los del contenedor con scroll más cercano
 * (p. ej. el <main> de cada pestaña) o, si no hay, la pantalla. Devuelve null si un ancestro con
 * overflow hidden/clip lo recorta antes: eso no provoca desplazamiento.
 */
function bounds(el: Element): { left: number; right: number } | null {
  const screen = { left: 0, right: document.documentElement.clientWidth };
  if (getComputedStyle(el).position === 'fixed') return screen;
  let p = el.parentElement;
  while (p && p !== document.body && p !== document.documentElement) {
    const ox = getComputedStyle(p).overflowX;
    if (ox === 'hidden' || ox === 'clip') return null;
    if (ox === 'auto' || ox === 'scroll') {
      const r = p.getBoundingClientRect();
      return { left: r.left + p.clientLeft, right: r.left + p.clientLeft + p.clientWidth };
    }
    p = p.parentElement;
  }
  return screen;
}

/**
 * Elementos que se salen por los lados de su contenedor con scroll (o de la pantalla) y provocan
 * desplazamiento lateral. Solo se cuentan los más profundos (si un hijo ya se sale, no se repite el padre).
 * Cuenta también los invisibles (tooltips con opacity 0): ocupan sitio igual.
 */
export function overflowReport(): Desborde[] {
  if (typeof document === 'undefined') return [];
  const out: Desborde[] = [];
  const hits = new Set<Element>();
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('[data-debug-panel]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none') continue;
    const b = bounds(el);
    if (!b || (r.right <= b.right + 1 && r.left >= b.left - 1)) continue;
    hits.add(el);
  }
  for (const el of hits) {
    let childHit = false;
    for (const h of hits) if (h !== el && el.contains(h)) childHit = true;
    if (childHit) continue;
    const r = el.getBoundingClientRect();
    out.push({ selector: selectorOf(el), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) });
  }
  return out;
}

let lastSig = '';

/** Vigila cada poco y avisa en la consola cuando cambia la lista de desbordes. */
export function watchOverflow(every = 2000) {
  const check = () => {
    const list = overflowReport();
    const sig = list.map((d) => d.selector).join('|');
    if (sig === lastSig) return;
    lastSig = sig;
    if (list.length) console.warn(`[desbordes] ${list.length} elementos se salen por los lados (pantalla de ${document.documentElement.clientWidth} px):`, list);
    else console.info('[desbordes] nada se sale por los lados');
  };
  setInterval(check, every);
  (window as unknown as { __desbordes: typeof overflowReport }).__desbordes = overflowReport;
}

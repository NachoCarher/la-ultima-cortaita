import { useEffect, useState } from 'react';

/** ¿Casa la media query? Se actualiza al girar el móvil o cambiar el tamaño de la ventana. */
export function useMedia(q: string) {
  const [on, setOn] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const change = () => setOn(m.matches);
    change();
    m.addEventListener('change', change);
    return () => m.removeEventListener('change', change);
  }, [q]);
  return on;
}

/** Columna lateral fija (≥1280 px). */
export const WIDE = '(min-width: 1280px)';
/** Móvil: navegación inferior y KPI en una línea (por debajo de `md`). */
export const MOVIL = '(max-width: 767px)';

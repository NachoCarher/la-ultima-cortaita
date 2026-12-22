import { useEffect, useRef } from 'react';

/** Al abrirse una ventana, el foco entra en ella (el lector de pantalla la anuncia); al cerrarse, vuelve a donde estaba. */
export function useFocoDentro<T extends HTMLElement>(abierta: boolean) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!abierta) return;
    const antes = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    return () => antes?.focus?.({ preventScroll: true });
  }, [abierta]);
  return ref;
}

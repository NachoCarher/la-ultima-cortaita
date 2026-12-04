/** ¿Se juega con el dedo? (móvil o tableta). Se mira una vez: no cambia en mitad de la partida. */
export const TOUCH = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;

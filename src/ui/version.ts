// La versión que ve el jugador: la de package.json, que pone vite.config.ts al compilar.
// Cada cambio del juego la sube y deja su entrada en CHANGELOG.md y en content/novedades.ts (ver AGENTS.md).
export const VERSION = typeof __VERSION__ === 'string' ? __VERSION__ : 'dev';

/** Para ir a las Novedades de Ajustes desde el número del menú. */
export const NOVEDADES_ID = 'novedades';

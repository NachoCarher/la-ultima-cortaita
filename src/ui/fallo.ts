// «Avisar de un fallo o dar ideas»: no hay servidor, así que se abre una issue de GitHub ya rellena.
// Solo lleva datos de la partida y del aparato, nada personal.
import { BARRIOS } from '../content/barrios';
import { SAVE_VERSION } from '../engine/state';
import type { GameState } from '../engine/types';

export const REPO_ISSUES = 'https://github.com/NachoCarher/la-ultima-cortaita/issues/new';

export type TipoAviso = 'fallo' | 'idea';

export interface Aparato {
  version: string;
  navegador: string;
  pantalla: string;
  instalada: boolean;
}

/** Lo que se cuenta del aparato: navegador, tamaño de la ventana y si va como app instalada. */
export function aparatoActual(): Aparato {
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
  return {
    version: typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : 'dev',
    navegador: navigator.userAgent,
    pantalla: `${window.innerWidth}×${window.innerHeight} (×${window.devicePixelRatio || 1})`,
    instalada: !!standalone,
  };
}

/** URL de una issue nueva con el título y el cuerpo ya escritos. */
export function urlAviso(tipo: TipoAviso, s: GameState, a: Aparato): string {
  const barrio = BARRIOS[s.barrio]?.name ?? `barrio ${s.barrio}`;
  const temporada = s.season > 0 ? `temporada ${s.season + 1} (Brunchify contraataca)` : 'primera temporada';
  const pregunta =
    tipo === 'fallo'
      ? ['### Qué ha pasado', '', '', '### Qué esperabas que pasara', '', '', '### Cómo repetirlo (si lo sabes)', '', '']
      : ['### Tu idea', '', '', '### Por qué la echas en falta', '', ''];
  const body = [
    ...pregunta,
    '### Datos de la partida (rellenos solos)',
    `- Versión: ${a.version} · partida v${SAVE_VERSION}`,
    `- Barrio: ${barrio} · ${temporada}`,
    `- Pantalla: ${a.pantalla}${a.instalada ? ' · app instalada' : ''}`,
    `- Navegador: ${a.navegador}`,
  ].join('\n');
  const q = new URLSearchParams({
    title: tipo === 'fallo' ? '[Fallo] ' : '[Idea] ',
    body,
    labels: tipo === 'fallo' ? 'bug' : 'enhancement',
  });
  return `${REPO_ISSUES}?${q.toString()}`;
}

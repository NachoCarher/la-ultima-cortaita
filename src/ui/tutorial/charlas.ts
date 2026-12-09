// Charlas de Er Manolo que saltan por el estado de la partida (no por abrir una pestaña): contratar al
// Encargado, cuando por fin compensa traspasar… Cada una sale una vez por partida: se apunta en
// `tutorial.tips`, que no se borra al traspasar (así, con `encargadoFijo`, no se repite).
import { ENCARGADO_CADA } from '../../engine/autobuy';
import { clockAt } from '../../engine/calendar';
import { ENCARGADO_ELIGE } from '../../engine/eventos';
import { mult } from '../../engine/format';
import { hasFeature } from '../../engine/reveal';
import { multTraspaso, traspasoCompensa } from '../../engine/solera';
import type { GameState } from '../../engine/types';
import { hasEncargado } from '../../engine/util';
import type { TabId } from '../tabs';

export interface PasoCharla {
  goal: string;
  say: (s: GameState) => string;
  target: string;
  tab?: TabId;
}

export interface Charla {
  id: string;
  /** cuándo salta (una vez por partida) */
  cuando: (s: GameState) => boolean;
  pasos: PasoCharla[];
}

/** Marca de charla ya oída (en `tutorial.tips`). */
export const charlaId = (id: string) => `charla:${id}`;

export const CHARLAS: Charla[] = [
  {
    id: 'encargado',
    cuando: (s) => hasEncargado(s),
    pasos: [
      {
        goal: 'Tu Encargado ya trabaja',
        say: () =>
          `Ya tienes Encargado, niño. Compra por ti cada ${ENCARGADO_CADA} segundos, estés mirando o no, y hasta con el juego cerrado. Primero lo que antes se paga solo y, si lo bueno aún es caro, espera a juntar. En los eventos, si a las ${clockAt(ENCARGADO_ELIGE)} no has decidido, elige él lo seguro. Y si le dejas la Cocina, te cambia el aceite de la freidora.`,
        target: '[data-up="encargado"]',
        tab: 'equipo',
      },
      {
        goal: 'Dale sus órdenes',
        say: () =>
          'Aquí le das las órdenes: marca lo que puede comprar, que lo que no marques no lo toca. Con «Marcar todo» le das carta blanca; si ya está todo marcado, el botón dice «Desmarcar todo».',
        target: '[data-tuto="ordenes"]',
        tab: 'equipo',
      },
    ],
  },
  {
    id: 'traspasar',
    cuando: (s) => hasFeature(s, 'solera') && traspasoCompensa(s) !== null,
    pasos: [
      {
        goal: 'Ahora sí compensa traspasar',
        say: (s) => {
          const x = mult(multTraspaso(s));
          return traspasoCompensa(s) === 'liberado'
            ? `¡Barrio liberado, olé! Ya puedes traspasar y abrir en el siguiente, y la Solera que críes (${x} a lo que ganas, para siempre) se viene contigo. Sin prisa: cuanto más ganes aquí antes, más te llevas.`
            : `Ahora sí, niño: traspasar te multiplica lo que ganas ${x} para siempre. El bar nuevo arranca más rápido y recuperas lo de aquí enseguida. Antes no merecía la pena: con poco ganado se cría poquita Solera.`;
        },
        target: '[data-tuto="traspaso"]',
        tab: 'solera',
      },
    ],
  },
];

/** La primera charla que toca y no se ha oído. Nunca durante el tutorial ni con la bienvenida del barrio delante. */
export function charlaPendiente(s: GameState): Charla | null {
  if (!s.tutorial.done || s.seenBarrioIntro !== s.barrio * 100 + s.season) return null;
  return CHARLAS.find((c) => !s.tutorial.tips.includes(charlaId(c.id)) && c.cuando(s)) ?? null;
}


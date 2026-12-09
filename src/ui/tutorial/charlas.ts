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
          `¡Ya tienes Encargado! Compra por ti cada ${ENCARGADO_CADA} segundos, mires o no, y también con la pestaña cerrada. Empieza por lo que antes se amortiza y, si lo mejor aún no llega, espera a juntarlo. En los eventos, si no has elegido a las ${clockAt(ENCARGADO_ELIGE)}, coge la opción segura. Y si le dejas la Cocina, cambia él el aceite de la freidora.`,
        target: '[data-up="encargado"]',
        tab: 'equipo',
      },
      {
        goal: 'Dale sus órdenes',
        say: () =>
          'Aquí le dices qué puede tocar: marca o desmarca cada sección. Lo que no marques no lo compra. Con «Marcar todo» se lo dejas todo de una vez; si ya está todo marcado, el botón dice «Desmarcar todo».',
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
            ? `¡Barrio liberado! Ya puedes traspasar y abrir en el siguiente: la Solera que críes (${x} a los ingresos, para siempre) se va contigo. Si aguantas un poco más aquí, críes más.`
            : `Ahora sí, niño: traspasar te multiplica los ingresos ${x} para siempre. El bar nuevo arranca más rápido y recuperas lo de aquí en un rato. Antes no te compensaba: la Solera es la raíz cúbica de lo ganado, y traspasar pronto da poco.`;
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


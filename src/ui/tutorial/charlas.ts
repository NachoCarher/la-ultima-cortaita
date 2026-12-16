// Charlas de Er Manolo que saltan por el estado de la partida (no por abrir una pestaña): contratar al
// Encargado, cuando por fin compensa traspasar… Cada una sale una vez por partida: se apunta en
// `tutorial.tips`, que no se borra al traspasar (así, con `encargadoFijo`, no se repite).
import { ACHIEVEMENTS } from '../../content/achievements';
import { BARRIOS, HUERTO } from '../../content/barrios';
import { PARROQUIANOS } from '../../content/parroquianos';
import { EMPUJONES, FAMA, UPGRADES } from '../../content/upgrades';
import { isUpgradeOffered, upgradeCost, upgradeLevelCap } from '../../engine/actions';
import { ENCARGADO_CADA } from '../../engine/autobuy';
import { clockAt } from '../../engine/calendar';
import { ENCARGADO_ELIGE } from '../../engine/eventos';
import { dec, durationCorta, mult, pct } from '../../engine/format';
import { hasFeature } from '../../engine/reveal';
import { multTraspaso, traspasoCompensa } from '../../engine/solera';
import type { GameState } from '../../engine/types';
import { cropGrowTime } from '../../engine/twists';
import { hasEncargado, hasP } from '../../engine/util';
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

/** Triana, el segundo barrio: la charla de lo que sale según el barrio solo salta aquí. */
export const BARRIO_CHARLA = BARRIOS.findIndex((b) => b.id === 'triana');

/** Miraflores: Er Manolo presenta los huertos al llegar. */
export const HUERTO_CHARLA = BARRIOS.findIndex((b) => b.id === 'miraflores');

/** «Cambia el aceite 10 veces en Triana.» → «cambia el aceite 10 veces en Triana» (para citarlo en una frase). */
const cita = (t: string) => t.charAt(0).toLowerCase() + t.slice(1).replace(/\.$/, '');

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
          'Aquí le das las órdenes. De primeras le dejo todo marcado, que si no, no compra nada; lo que desmarques no lo toca. Debajo llevas la cuenta de todo lo que compra en el barrio y para qué está ahorrando, que a veces se tira un rato ahorrando para algo gordo.',
        target: '[data-tuto="ordenes"]',
        tab: 'equipo',
      },
    ],
  },
  {
    id: 'fama',
    cuando: (s) => famaAsequible(s),
    pasos: [
      {
        goal: 'La fama también se compra',
        say: () =>
          'Oye, niño, que las estrellas no solo salen de servir rápido. Limpieza y Reseñas suben la reputación siempre un poco. El Trato de la casa y los Refuerzos hacen que la gente perdone cuando no das abasto, que en la hora punta se nota. No suben la caja, pero con más estrellas viene más gente y ganas cuota. Y esto el Encargado no lo toca: es cosa tuya.',
        target: '[data-up="limpieza"]',
        tab: 'mejoras',
      },
      {
        goal: 'Y de vez en cuando, invita',
        say: () =>
          `Si la hora punta se pone fea, invita la casa: una ronda pa’ to’ el bar y +${dec(EMPUJONES.invita.rep)} de reputación hasta que acabe la franja. Luego hay que esperar una jornada pa’ la siguiente. Y si alguien se queja, tírale una cortaita rápido y frénasela delante, que la gente habla.`,
        target: '[data-tuto="invita"]',
        tab: 'mejoras',
      },
      {
        goal: 'Y elige tu especialidad',
        say: () =>
          `En la Carta también se gana fama. Dale a «☆ Especialidad» en un producto y será la especialidad de la casa: cada nivel de su receta suma +${dec(FAMA.especialidad)} de reputación, hasta +${dec(FAMA.especialidad * FAMA.especialidadNiveles)}. Y cuantos más productos del barrio tengas en carta, más variedad, que también cuenta. Eso tampoco lo elige el Encargado.`,
        target: '[data-tuto="carta-fama"]',
        tab: 'barra',
      },
    ],
  },
  {
    id: 'huertos',
    // con el abuelo ya en el bar (una partida vieja) no hace falta: los lleva él
    cuando: (s) => s.barrio === HUERTO_CHARLA && hasFeature(s, 'barrio') && !hasP(s, 'abuelo'),
    pasos: [
      {
        goal: 'Los huertos del parque',
        say: (s) =>
          `¡Miraflores, niño! Aquí los vecinos tienen huertos y nos dejan cuatro. Planta, que es gratis, y en ${durationCorta(cropGrowTime(s))} está para recoger. Lo que recoges es del huerto del bar durante ${HUERTO.jornadas} jornadas: sus tapas se piden +${pct(HUERTO.demanda)} y se cobran +${pct(HUERTO.precio)}, y cada cultivo da +${dec(HUERTO.rep)} de reputación. Kilómetro cero de verdad, no como el kale de Brunchify.`,
        target: '[data-tuto="huertos"]',
        tab: 'barrio',
      },
      {
        goal: 'Te aviso cuando esté',
        say: () =>
          'Cuando algo esté para recoger te sale un aviso, y desde ahí mismo lo recoges y lo vuelves a plantar. La pestaña del barrio también te lo marca. Y si recoges unas cuantas veces, igual se pasa por aquí el abuelo del huerto, que de esto sabe más que nadie.',
        target: '[data-tuto="huertos"]',
        tab: 'barrio',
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
  {
    id: 'barrios',
    cuando: (s) => s.barrio === BARRIO_CHARLA && hasFeature(s, 'libreta'),
    pasos: [
      {
        goal: 'Cada barrio trae su gente',
        say: () => {
          const curro = PARROQUIANOS.find((p) => p.id === 'trianero')!;
          return `¡Bienvenido a Triana, niño! Aquí hay gente que en el barrio de antes no se dejaba ver. Hay parroquianos que solo vienen si haces algo en un barrio concreto. Para que venga ${curro.name}: «${curro.hint}» En la Libreta tienes a todos con lo que pide cada uno.`;
        },
        target: '[data-tuto="parroquianos"]',
        tab: 'libreta',
      },
      {
        goal: 'Y los logros, igual',
        say: () => {
          const l = ACHIEVEMENTS.find((a) => a.id === 'madruga')!;
          return `Con los logros pasa lo mismo: algunos solo se ganan en su barrio. «${l.name}», por ejemplo: ${cita(l.blurb)}. Échale un ojo a la lista antes de traspasar, no vayas a irte sin lo que había aquí.`;
        },
        target: '[data-tuto="logros"]',
        tab: 'libreta',
      },
    ],
  },
];

/** Hay alguna mejora de Fama que se puede pagar ya. */
function famaAsequible(s: GameState) {
  return UPGRADES.some((u) => u.category === 'fama' && isUpgradeOffered(s, u.id) && (s.upgrades[u.id] ?? 0) < upgradeLevelCap(u.id) && upgradeCost(s, u.id, 1) <= s.cash);
}

/** La primera charla que toca y no se ha oído. Nunca durante el tutorial ni con la bienvenida del barrio delante. */
export function charlaPendiente(s: GameState): Charla | null {
  if (!s.tutorial.done || s.seenBarrioIntro !== s.barrio * 100 + s.season) return null;
  return CHARLAS.find((c) => !s.tutorial.tips.includes(charlaId(c.id)) && c.cuando(s)) ?? null;
}


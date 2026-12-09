// Tutorial de arranque: las "comandas del aprendiz" que va dictando Er Manolo.
// Cada paso se cumple jugando (no hay que pulsar "siguiente") y señala dónde hacerlo.
import { recipeCost, unlockCost, upgradeCost } from '../../engine/actions';
import { SHARE_TO_WIN } from '../../engine/economy';
import { money, pct } from '../../engine/format';
import { TIP_MULT } from '../../engine/pour';
import { PRIMERA_SOLERA, SOLERA_POR_PUNTO } from '../../engine/solera';
import type { Flows, GameState } from '../../engine/types';
import type { TabId } from '../tabs';

export interface Step {
  id: string;
  /** objetivo corto, en la lista */
  goal: string;
  /** lo que dice Manolo */
  say: string;
  /** variante para pantallas táctiles */
  sayTouch?: string;
  /** elemento a señalar (selector CSS); si no está a la vista, se señala la pestaña */
  target: string;
  tab?: TabId;
  /** comanda de esperar (no de tocar): sin foco, se señala y ya */
  espera?: boolean;
  /** comanda de comprar: hasta que llega la caja es de esperar (sin foco, que hay que poder tirar cortaitas) */
  alcanza?: (s: GameState) => boolean;
  done: (s: GameState, f: Flows) => boolean;
}

export const STEPS: Step[] = [
  {
    id: 'tirar',
    goal: 'Tira tu primera cortaita',
    say: '¡Bienvenío, niño! Yo soy Er Manolo, de esta esquina desde el 82. Lo primero: mantén pulsado el grifo (o la barra espaciadora) y suelta cuando la espuma llegue a la franja dorada del vaso.',
    sayTouch: '¡Bienvenío, niño! Yo soy Er Manolo, de esta esquina desde el 82. Lo primero: mantén el dedo en el botón de tirar y suéltalo cuando la espuma llegue a la franja dorada del vaso.',
    target: '[data-tuto="grifo"]',
    done: (s) => s.stats.pours >= 1,
  },
  {
    id: 'pasar',
    goal: 'Desliza una cortaita hasta el cliente',
    say: `Ahora pásamela, que estoy seco. Cuando sueltes el grifo, el vaso sale corriendo por la barra: pulsa otra vez (o la barra espaciadora) para frenarlo delante del cliente. Justo delante te deja propina (×${TIP_MULT.toString().replace('.', ',')}); un poco antes, cobras lo normal. Si te pasas, se cae, se rompe, no cobras y la racha se queda a la mitad.`,
    sayTouch: `Ahora pásamela, que estoy seco. Cuando sueltes el botón, el vaso sale corriendo por la barra: toca otra vez para frenarlo delante del cliente. Justo delante te deja propina (×${TIP_MULT.toString().replace('.', ',')}); un poco antes, cobras lo normal. Si te pasas, se cae, se rompe, no cobras y la racha se queda a la mitad.`,
    target: '[data-tuto="grifo"]',
    done: (s) => s.stats.pours - s.stats.vasosRotos >= 2,
  },
  {
    id: 'libro',
    goal: 'Tira una cortaita de libro',
    say: 'Si sueltas con el borde de la espuma dentro de la franja, sale de libro: paga más del doble que una buena y suma racha. Cada una de la racha te da +1 % de ingresos durante un minuto (hasta +25 %). Si te quedas corto o te pasas, se acaba la racha, y si se te cae el vaso, se queda a la mitad. Ojo, que la franja cambia de sitio en cada tirada y el grifo acelera al final.',
    target: '[data-tuto="grifo"]',
    done: (s) => s.stats.perfectPours >= 1,
  },
  {
    id: 'receta',
    goal: 'En la Carta, mejora la receta de la cortaita',
    say: 'Con lo que vayas haciendo, mejora la receta (botón «Mejorar» de la Cortaita): se cobra más y se pide más. Eso sí, también gasta más género. El «+… €/s» verde del botón es el beneficio extra que te deja cada segundo.',
    target: '[data-tuto="receta-cortaita"]',
    tab: 'barra',
    alcanza: (s) => s.cash >= recipeCost(s, 'cortaita', 1),
    done: (s) => s.products.cortaita.recipe >= 1,
  },
  {
    id: 'carta',
    goal: 'En la Carta, pon la Tostá',
    say: 'Una cortaita sin tapa es como Sevilla sin Giralda. Pon la Tostá de manteca colorá en la carta.',
    target: '[data-tuto="carta-tosta"]',
    tab: 'barra',
    alcanza: (s) => s.cash >= unlockCost(s, 'tosta'),
    done: (s) => s.products.tosta.unlocked,
  },
  {
    id: 'fogones',
    goal: 'En Mejoras → Cocina, compra unos fogones',
    say: '¡Ojú! Sin fogones no sale ni una tapa. Vete a Mejoras, apartado Cocina, y compra unos.',
    target: '[data-tuto="up-fogones"]',
    tab: 'mejoras',
    alcanza: (s) => s.cash >= upgradeCost(s, 'fogones', 1),
    done: (s) => (s.upgrades.fogones ?? 0) >= 1,
  },
  {
    id: 'cuello',
    goal: 'Llega a +0,30 €/s de Beneficio (arriba)',
    say: 'Mira el Cuello de botella: el bar va al ritmo de lo que más se ahoga. Mejora eso y no otra cosa, que lo demás es tirar el dinero. El Beneficio, arriba del todo, tiene que llegar a 0,30 €/s.',
    target: '[data-tuto="cuello"]',
    espera: true,
    done: (s, f) => f.profit >= 0.3 || s.totalEarned >= 400,
  },
  {
    id: 'sala',
    goal: 'Contrata otro camarero en Mejoras → Sala',
    say: 'Tú solo no puedes con todo. Lo que sale de la barra y la cocina hay que llevarlo a las mesas: eso es la sala. Ahora el único camarero eres tú: en Mejoras, apartado Sala, contrata otro.',
    target: '[data-tuto="up-camareros"]',
    tab: 'mejoras',
    alcanza: (s) => s.cash >= upgradeCost(s, 'camareros', 1),
    // se empieza con un camarero (tú): el paso pide uno más
    done: (s) => (s.upgrades.camareros ?? 0) >= 2 || (s.upgrades.pda ?? 0) >= 1,
  },
  {
    id: 'cuota',
    goal: 'Quítale a Brunchify un 10 % de cuota (arriba)',
    say: `Y lo importante: el Brunchify quiere cerrarnos. Arriba, en «Contra Brunchify», ves cuánto te falta facturar para echarlos: cuenta lo que facturas y tu reputación, frente a lo que facturan ellos. Cuando te lleves el ${pct(SHARE_TO_WIN)} del negocio del barrio, se van. Empieza por el 10 %.`,
    target: '[data-kpi="cuota"]',
    espera: true,
    done: (s) => s.share >= 0.1 || s.liberated[s.barrio],
  },
];

export const FINAL_SAY =
  'Ya sabes lo básico, niño. Lo demás te lo voy contando cuando toque: cada vez que se abra algo nuevo, aquí estaré. Y ponme otra, anda.';

/** Explicación de cada sección la primera vez que se abre (en boca de Manolo). */
export const SECTION_TIPS: Partial<Record<TabId, string>> = {
  mejoras:
    'Aquí se compra lo que hace crecer el bar: grifos (barra), fogones (cocina), mesas (aforo), camareros (sala) y lo que trae gente (clientela). El «+… €/s» verde de cada botón es el beneficio extra que te deja cada segundo; si sale «+0 €/s» en gris, eso ahora no te frena. Compra lo que te frena, no lo más bonito.',
  equipo:
    'Aquí está el personal que no es de sala: los cocineros sacan tapas y el camarero de barra echa una mano en el grifo. Más adelante podrás contratar un encargado que compra por ti. Los camareros de sala están en Mejoras.',
  barrio:
    `Este es el barrio, y aquí manda Brunchify. Llega al ${pct(SHARE_TO_WIN)} del negocio y se van con su aguacate a otra parte. Cada barrio tiene su giro: léelo bien, que cambia las reglas.`,
  datos: 'Las cuentas claras: de dónde sale el dinero, qué se vende más y cómo va la cosa jornada a jornada.',
  solera:
    `El traspaso: vendes el bar y empiezas de cero, pero con Solera, que es la experiencia criada. Cada punto multiplica los ingresos un ${pct(SOLERA_POR_PUNTO, 2)} más, para siempre; el primero pide ganar ${money(PRIMERA_SOLERA)} en una misma apertura (de traspaso a traspaso). Si has liberado el barrio, abres en el siguiente. En las criaderas gastas Solera en mejoras que no se pierden.`,
  libreta:
    'La libreta del bar: barrios, carta, parroquianos y logros. Cada logro da +1 % de ingresos y cada parroquiano, su bonus. Las pistas te dicen cómo conseguir a los que faltan.',
};

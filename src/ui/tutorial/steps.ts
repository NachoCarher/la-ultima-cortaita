// Tutorial de arranque: las "comandas del aprendiz" que va dictando Er Manolo.
// Cada paso se cumple jugando (no hay que pulsar "siguiente") y señala dónde hacerlo.
import { recipeCost, unlockCost, upgradeCost } from '../../engine/actions';
import { SHARE_TO_WIN } from '../../engine/economy';
import { money, pct } from '../../engine/format';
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
  /** comanda de leer: Manolo presenta algo y se cumple con «Entendido» (solo en partidas con el tutorial por partes) */
  leer?: boolean;
  /** comanda de comprar: hasta que llega la caja es de esperar (sin foco, que hay que poder tirar cortaitas) */
  alcanza?: (s: GameState) => boolean;
  done: (s: GameState, f: Flows) => boolean;
}

/** Marca de una comanda de leer ya leída (va en `tutorial.tips`, que no se borra al traspasar). */
export const leidoId = (id: string) => `paso:${id}`;
/** Las partidas de antes no tienen pasos de leer: se dan por leídos (lo explican sus tarjetas de «Nueva sección»). */
const leido = (s: GameState, id: string) => !s.tutorial.v2 || s.tutorial.tips.includes(leidoId(id));

export const STEPS: Step[] = [
  {
    id: 'tirar',
    goal: 'Tira tu primera cortaita',
    say: '¡Bienvenío, niño! Soy Er Manolo, de esta esquina desde el 82. Aquí no paga nadie hasta que tires la primera, así que al lío: mantén pulsado el grifo (o la barra espaciadora) y suelta cuando la espuma llegue a la raya dorada del vaso.',
    sayTouch: '¡Bienvenío, niño! Soy Er Manolo, de esta esquina desde el 82. Aquí no paga nadie hasta que tires la primera, así que al lío: mantén el dedo en el botón de tirar y suéltalo cuando la espuma llegue a la raya dorada del vaso.',
    target: '[data-tuto="grifo"]',
    done: (s) => s.stats.pours >= 1,
  },
  {
    id: 'pasar',
    goal: 'Desliza una cortaita hasta el cliente',
    say: '¡Bar abierto! Ahora tira otra y pásamela, que estoy seco. Al soltar, el vaso sale disparao por la barra: pulsa otra vez (o la barra espaciadora) para frenarlo delante del cliente. Justo delante, propina. Si te pasas, al suelo y sin cobrar.',
    sayTouch: '¡Bar abierto! Ahora tira otra y pásamela, que estoy seco. Al soltar, el vaso sale disparao por la barra: toca otra vez para frenarlo delante del cliente. Justo delante, propina. Si te pasas, al suelo y sin cobrar.',
    target: '[data-tuto="grifo"]',
    done: (s) => s.stats.pours - s.stats.vasosRotos >= 2,
  },
  {
    id: 'libro',
    goal: 'Tira una cortaita de libro',
    say: 'Ahora una de libro: que la espuma acabe justo dentro de la raya dorada. Paga más del doble y, si encadenas varias, el bar gana más durante un rato. Ojo, que la raya cambia de sitio y el grifo se embala al final.',
    target: '[data-tuto="grifo"]',
    done: (s) => s.stats.perfectPours >= 1,
  },
  {
    id: 'objetivo',
    goal: 'Mira a quién hay que echar',
    say: `Mira arriba: esos son los de Brunchify, los del aguacate, que quieren cerrarnos el bar. El plan es sencillo: quédate con el ${pct(SHARE_TO_WIN)} del negocio del barrio y se van con sus tostadas a otra parte. Lo verde es lo tuyo; la raya dorada, la meta.`,
    target: '[data-kpi="cuota"]',
    leer: true,
    done: (s) => leido(s, 'objetivo'),
  },
  {
    id: 'receta',
    goal: 'En la Carta, mejora dos veces la receta de la cortaita',
    say: 'Al principio lo que más deja es la cortaita. Sigue tirando y, cuando juntes, dale dos veces a «Mejorar» en la Cortaita: la gente paga más y pide más. El número verde del botón es lo que ganas de más cada segundo.',
    target: '[data-tuto="receta-cortaita"]',
    tab: 'barra',
    alcanza: (s) => s.cash >= recipeCost(s, 'cortaita', 1),
    done: (s) => s.products.cortaita.recipe >= 2,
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
    say: 'Mira el Cuello de botella: te dice qué parte del bar va ahogada. Mejora esa y no otra, que lo demás es tirar el dinero. Cuando el Beneficio, arriba del todo, llegue a 0,30 €/s, seguimos.',
    target: '[data-tuto="cuello"]',
    espera: true,
    done: (s, f) => f.profit >= 0.3 || s.totalEarned >= 400,
  },
  {
    id: 'sala',
    goal: 'Contrata otro camarero en Mejoras → Sala',
    say: 'Tú solo no puedes con todo, niño, que no eres un pulpo. Alguien tiene que llevar lo de la barra y la cocina a las mesas: eso es la sala. En Mejoras, apartado Sala, contrata otro camarero.',
    target: '[data-tuto="up-camareros"]',
    tab: 'mejoras',
    alcanza: (s) => s.cash >= upgradeCost(s, 'camareros', 1),
    // se empieza con un camarero (tú): el paso pide uno más
    done: (s) => (s.upgrades.camareros ?? 0) >= 2 || (s.upgrades.pda ?? 0) >= 1,
  },
  {
    id: 'calendario',
    goal: 'Mira el calendario',
    say: 'Esto es el calendario: cada media hora de juego pasa una quincena. Por la mañana tira más el café y la tostá; a mediodía y de noche, la cortaita. Y en Semana Santa, Feria y Navidad te tocará decidir qué hace el bar.',
    target: '[data-kpi="calendario"]',
    leer: true,
    done: (s) => leido(s, 'calendario'),
  },
  {
    id: 'cuota',
    goal: `Quítale a Brunchify el primer 10 % (arriba)`,
    say: `Y ahora, a lo que vamos: esa barra es tu parte del barrio frente a Brunchify. Sube cuanto más vendas y mejor atiendas (las estrellas son tu reputación). Al ${pct(SHARE_TO_WIN)} se largan. De momento, quítales el primer 10 %.`,
    target: '[data-kpi="cuota"]',
    espera: true,
    done: (s) => s.share >= 0.1 || s.liberated[s.barrio],
  },
  {
    id: 'evento',
    goal: 'Elige qué hace el bar en el derbi',
    say: 'Esto es un evento, niño. Cada uno trae su lío y tú decides: lee lo que hace cada opción antes de tocar. Lo que elijas dura hasta que acabe el turno (desayuno, mediodía, tarde o noche). En Semana Santa, Feria y Navidad vendrán más.',
    target: '[data-tuto="evento-guion"]',
    // las partidas de antes no lo ven
    done: (s) => !s.tutorial.v2 || s.tutoEvento.opcion !== null,
  },
];

export const FINAL_SAY =
  'Ya sabes lo básico, niño. Lo demás te lo voy contando cuando toque: cada vez que se abra algo nuevo, aquí estaré. Y ponme otra, anda.';

/** Explicación de cada sección la primera vez que se abre (en boca de Manolo). */
export const SECTION_TIPS: Partial<Record<TabId, string>> = {
  mejoras:
    'Aquí se compra lo que hace crecer el bar: grifos, fogones, mesas, camareros y reclamos para que venga gente. El número verde de cada botón es lo que ganas de más cada segundo; si sale en gris, eso ahora no te hace falta. Compra lo que te frena, no lo más bonito.',
  equipo:
    'Aquí está el personal que no es de sala: los cocineros sacan tapas y el camarero de barra echa una mano en el grifo. Más adelante podrás contratar un encargado que compra por ti. Los camareros de sala están en Mejoras.',
  barrio:
    `Este es el barrio, y aquí manda Brunchify. Llega al ${pct(SHARE_TO_WIN)} del negocio y se van con su aguacate a otra parte. Cada barrio tiene su giro: léelo bien, que cambia las reglas.`,
  datos: 'Las cuentas claras: de dónde sale el dinero, qué se vende más y cómo va la cosa jornada a jornada.',
  solera:
    `El traspaso: vendes el bar y empiezas de cero, pero con Solera, que es el oficio que llevas encima. Cada punto te hace ganar un ${pct(SOLERA_POR_PUNTO, 2)} más, para siempre, y se van sumando. El primero llega cuando ganes ${money(PRIMERA_SOLERA)} sin traspasar. Si has liberado el barrio, abres en el siguiente. Y en las criaderas gastas Solera en mejoras que no se pierden nunca.`,
  libreta:
    'La libreta del bar: barrios, carta, parroquianos y logros. Cada logro da +1 % de ingresos y cada parroquiano, su bonus. Las pistas te dicen cómo conseguir a los que faltan.',
};

// Tutorial de arranque: las "comandas del aprendiz" que va dictando Er Manolo.
// Cada paso se cumple jugando (no hay que pulsar "siguiente") y señala dónde hacerlo.
// Solo bloquean las dos primeras cortaitas: en lo demás se sigue jugando y Manolo señala sin tapar nada.
import { bestUpgradeFor } from '../../engine/autobuy';
import { recipeCost, unlockCost, upgradeCost } from '../../engine/actions';
import type { Calendar } from '../../engine/calendar';
import { SHARE_TO_WIN } from '../../engine/economy';
import { money, pct } from '../../engine/format';
import { leidoId } from '../../engine/reveal';
import { PRIMERA_SOLERA, SOLERA_POR_PUNTO } from '../../engine/solera';
import type { Flows, GameState } from '../../engine/types';
import type { TabId } from '../tabs';
import { visibleUpgrades } from '../tabs/visibleUpgrades';

export { leidoId };

type Texto = string | ((s: GameState) => string);
export const texto = (t: Texto, s: GameState) => (typeof t === 'function' ? t(s) : t);

/**
 * Cómo se hace cada comanda:
 * - `bloquea`: foco que oscurece todo menos el objetivo (solo las dos primeras cortaitas, que no hay otra cosa que hacer).
 * - `leer`: Manolo presenta algo y se cumple con «Entendido»; lo señalado no se puede tocar mientras tanto.
 * - `compra`: mientras se junta la caja, la comanda dice qué hace falta; cuando alcanza, «Llévame» y el bocadillo.
 * - `accion`: bocadillo junto al objetivo, sin bloquear.
 * - `espera`: solo se señala; se cumple jugando.
 */
export type Modo = 'bloquea' | 'leer' | 'compra' | 'accion' | 'espera';

export interface Donde {
  target: string;
  tab?: TabId;
}

export interface Step extends Donde {
  id: string;
  modo: Modo;
  /** objetivo corto, en la lista */
  goal: string;
  /** lo que dice Manolo (en las de comprar, mientras se junta la caja) */
  say: Texto;
  /** variante para pantallas táctiles */
  sayTouch?: Texto;
  /** en las de comprar: lo que dice cuando ya alcanza, en el bocadillo junto a la compra */
  sayAlcanza?: Texto;
  /** en las de comprar: ¿llega la caja? */
  alcanza?: (s: GameState, f: Flows, cal: Calendar) => boolean;
  /** en las de comprar: dónde está la compra, si no es `target` (que es lo que se señala mientras se junta la caja) */
  compra?: (s: GameState, f: Flows, cal: Calendar) => Donde | null;
  done: (s: GameState, f: Flows) => boolean;
}

/** Las partidas de antes no tienen pasos de leer: se dan por leídos (lo explican sus tarjetas de «Nueva sección»). */
const leido = (s: GameState, id: string) => !s.tutorial.v2 || s.tutorial.tips.includes(leidoId(id));

/** La mejora que quita lo que frena ahora mismo, entre las que se ven en Mejoras (el personal de Equipo aún no sale). */
export function mejoraDelCuello(s: GameState, f: Flows, cal: Calendar) {
  const ids = visibleUpgrades(f.limiter, s).ids;
  return ids.length ? (bestUpgradeFor(s, cal, f.limiter, ids) ?? ids[0]) : null;
}

export const STEPS: Step[] = [
  {
    id: 'tirar',
    modo: 'bloquea',
    goal: 'Tira tu primera cortaita',
    say: '¡Bienvenío, niño! Soy Er Manolo, de esta esquina desde el 82. Aquí no paga nadie hasta que tires la primera: mantén pulsado el grifo (o la barra espaciadora) y suelta cuando la espuma llegue a la raya dorada.',
    sayTouch: '¡Bienvenío, niño! Soy Er Manolo, de esta esquina desde el 82. Aquí no paga nadie hasta que tires la primera: mantén el dedo en el grifo y suéltalo cuando la espuma llegue a la raya dorada.',
    target: '[data-tuto="grifo"]',
    done: (s) => s.stats.pours >= 1,
  },
  {
    id: 'pasar',
    modo: 'bloquea',
    goal: 'Desliza una cortaita hasta el cliente',
    say: '¡Bar abierto! Tira otra y pásamela, que estoy seco. Al soltar, el vaso sale disparao por la barra: pulsa otra vez (o la barra espaciadora) para frenarlo delante del cliente. Si te pasas, al suelo.',
    sayTouch: '¡Bar abierto! Tira otra y pásamela, que estoy seco. Al soltar, el vaso sale disparao por la barra: toca otra vez para frenarlo delante del cliente. Si te pasas, al suelo.',
    target: '[data-tuto="grifo"]',
    done: (s) => s.stats.pours - s.stats.vasosRotos >= 2,
  },
  {
    id: 'libro',
    modo: 'accion',
    goal: 'Tira una cortaita de libro',
    say: 'Ahora una de libro: la espuma justo en la raya dorada. Paga el doble, y si encadenas varias, el bar entero cobra más un rato. Ojo, que la raya cambia de sitio.',
    target: '[data-tuto="grifo"]',
    done: (s) => s.stats.perfectPours >= 1,
  },
  {
    id: 'objetivo',
    modo: 'leer',
    goal: 'Mira a quién hay que echar',
    say: `Esos de arriba son Brunchify, los del aguacate. Quédate con el ${pct(SHARE_TO_WIN)} del barrio y se van con sus tostadas a otra parte. Lo verde es lo tuyo; la marca, la meta.`,
    target: '[data-kpi="cuota"]',
    done: (s) => leido(s, 'objetivo'),
  },
  {
    id: 'receta',
    modo: 'compra',
    goal: 'En la Carta, mejora dos veces la receta de la cortaita',
    say: (s) => `Ahora lo que más deja es la cortaita. Sigue tirando y, cuando juntes ${money(recipeCost(s, 'cortaita', 1))}, mejora su receta: la gente paga más y pide más.`,
    sayAlcanza: '¡Ya te alcanza! Dale a «Mejorar». El número verde es lo que ganas de más cada segundo.',
    target: '[data-tuto="receta-cortaita"]',
    tab: 'barra',
    alcanza: (s) => s.cash >= recipeCost(s, 'cortaita', 1),
    done: (s) => s.products.cortaita.recipe >= 2,
  },
  {
    id: 'fogones',
    modo: 'compra',
    goal: 'En Mejoras → Cocina, compra unos fogones',
    say: (s) => `Una cortaita sin tapa es como Sevilla sin Giralda, y sin fogones no sale ni una. Están en Mejoras, apartado Cocina: cuestan ${money(upgradeCost(s, 'fogones', 1))}.`,
    sayAlcanza: 'Cómpralos. Pone +0 €/s porque aún no tienes tapa que cocinar; eso lo arreglamos ahora mismo.',
    target: '[data-tuto="up-fogones"]',
    tab: 'mejoras',
    alcanza: (s) => s.cash >= upgradeCost(s, 'fogones', 1),
    done: (s) => (s.upgrades.fogones ?? 0) >= 1,
  },
  {
    id: 'tosta',
    modo: 'compra',
    goal: 'Pon la Tostá de manteca colorá en la Carta',
    say: (s) => `Con fogones ya se cocina. Junta ${money(unlockCost(s, 'tosta'))} y pon la Tostá de manteca colorá en la Carta: por la mañana se la quitan de las manos.`,
    sayAlcanza: '¡A la Carta con ella!',
    target: '[data-tuto="carta-tosta"]',
    tab: 'barra',
    alcanza: (s) => s.cash >= unlockCost(s, 'tosta'),
    done: (s) => s.products.tosta.unlocked,
  },
  {
    id: 'cuello',
    modo: 'compra',
    goal: 'Compra lo que marca el Cuello de botella',
    say: 'El bar va tan rápido como su parte más lenta, y el Cuello de botella te dice cuál es. Mejora esa y no otra, que lo demás es tirar el dinero.',
    sayAlcanza: 'Esta es la que te frena. Dale.',
    target: '[data-tuto="cuello"]',
    tab: 'barra',
    compra: (s, f, cal) => {
      const id = mejoraDelCuello(s, f, cal);
      return id ? { target: `[data-tuto="up-${id}"]`, tab: 'mejoras' } : null;
    },
    alcanza: (s, f, cal) => {
      const id = mejoraDelCuello(s, f, cal);
      return !!id && s.cash >= upgradeCost(s, id, 1);
    },
    // se cumple al comprar algo que quite lo que frenaba (lo apunta GameStore.buyUpgrade)
    done: (s) => leido(s, 'cuello'),
  },
  {
    id: 'calendario',
    modo: 'leer',
    goal: 'Mira el calendario',
    say: 'Cada media hora de juego pasa una quincena. Por la mañana se pide más café y tostá; a mediodía y de noche, cortaita. Y en Semana Santa, Feria y Navidad te tocará decidir qué hace el bar.',
    target: '[data-kpi="calendario"]',
    done: (s) => leido(s, 'calendario'),
  },
  {
    id: 'cuota',
    modo: 'espera',
    goal: `Quítale a Brunchify el primer 10 % (arriba)`,
    say: 'Ahora, a vender y a atender bien: cuanto más facturas y más estrellas tienes, más barrio es tuyo. Llega al 10 % y seguimos.',
    target: '[data-kpi="cuota"]',
    done: (s) => s.share >= 0.1 || s.liberated[s.barrio],
  },
  {
    id: 'evento',
    modo: 'accion',
    goal: 'Elige qué hace el bar en el derbi',
    say: '¡Noche de derbi! En los eventos decides tú: lee cada opción antes de tocar. Lo que elijas dura hasta que acabe el turno.',
    target: '[data-tuto="evento-guion"]',
    // las partidas de antes no lo ven
    done: (s) => !s.tutorial.v2 || s.tutoEvento.opcion !== null,
  },
];

export const FINAL_SAY = 'Ya sabes lo básico, niño. Lo demás te lo cuento cuando toque. Y ponme otra, anda.';

/** Explicación de cada sección la primera vez que se abre (en boca de Manolo). */
export const SECTION_TIPS: Partial<Record<TabId, string>> = {
  mejoras:
    'Aquí se compra lo que hace crecer el bar: grifos, fogones, mesas, camareros y reclamos para que venga gente. El número verde de cada botón es lo que ganas de más cada segundo; si sale en gris, eso ahora no te hace falta. Compra lo que te frena, no lo más bonito. Abajo, la Fama: no da dinero, da estrellas.',
  equipo:
    'Aquí está el personal que no es de sala: los cocineros sacan tapas y el camarero de barra echa una mano en el grifo. Más adelante podrás contratar un encargado que compra por ti. Los camareros de sala están en Mejoras.',
  barrio:
    `Este es el barrio, y aquí manda Brunchify. Llega al ${pct(SHARE_TO_WIN)} del negocio y se van con su aguacate a otra parte. Pero ojo: si luego bajas de ahí, vuelven, y tienes una jornada para echarlos otra vez. Y si llegas al 100 %, echan la persiana para siempre. Cada barrio tiene su giro: léelo bien, que cambia las reglas.`,
  datos: 'Las cuentas claras: de dónde sale el dinero, qué se vende más y cómo va la cosa jornada a jornada.',
  solera:
    `El traspaso: vendes el bar y empiezas de cero, pero con Solera, que es el oficio que llevas encima. Cada punto te hace ganar un ${pct(SOLERA_POR_PUNTO, 2)} más, para siempre, y se van sumando. El primero llega cuando ganes ${money(PRIMERA_SOLERA)} sin traspasar. Si has liberado el barrio, abres en el siguiente. Y en las criaderas gastas Solera en mejoras que no se pierden nunca.`,
  libreta:
    'La libreta del bar: barrios, carta, parroquianos y logros. Cada logro da +1 % de ingresos y cada parroquiano, su bonus. Las pistas te dicen cómo conseguir a los que faltan.',
};

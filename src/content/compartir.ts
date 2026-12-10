import { BARRIOS } from './barrios';

// Textos de la tarjeta para compartir: la imagen (barrio, jornada y una frase) y lo que va con ella.

/** Frases sevillanas para la tarjeta del barrio recién liberado. */
export const FRASES_LIBERADO = [
  'Aquí se brindaba con cortaita antes de que existiera el brunch.',
  'Brunchify, que te vaya bonito. Y que no vuelvas.',
  'Ni aguacate ni na’: el barrio vuelve a ser de la barra.',
  'Esto en Sevilla se llama tener arte.',
  'Otro barrio que vuelve a pedir lo de siempre.',
  'Más arte que un patio en mayo.',
];

/** Frases sevillanas para la tarjeta cuando el barrio todavía no es tuyo. */
export const FRASES_COMPARTIR = [
  'Aquí no se viene a brunchear: se viene a echar el rato.',
  'Ni tostada de aguacate ni na’: cortaita y montaíto.',
  'Aquí se fía. Bueno, a Er Manolo.',
  'La cortaita, bien tirada y con dos deos de espuma.',
  'Brunchify tiene un roadmap. Nosotros tenemos ensaladilla.',
  'Si no hay cola en la barra, no es un bar de verdad.',
];

/** Frases para la tarjeta de la mejor racha. */
export const FRASES_RACHA = [
  'Esa la tira mi padre. — Er Manolo',
  'Dos deos de espuma, ni uno más.',
  'Aquí la cortaita no se sirve: se tira.',
  'El grifo y yo nos entendemos.',
  'Ni una con espuma de más.',
];

export interface ShareInfo {
  barrio: number;
  /** jornada, contando desde 0 como el calendario */
  j: number;
  liberated: boolean;
  /** si viene de una racha: cuántas de libro seguidas */
  racha?: number;
}

const nombre = (barrio: number) => BARRIOS[barrio].name;

/** La frase grande de la tarjeta. */
export function shareTitle({ barrio, liberated, racha }: ShareInfo) {
  if (racha) return `Racha de libro ×${racha}`;
  return liberated ? `${nombre(barrio)}, libre de brunch` : `Plantando cara en ${nombre(barrio)}`;
}

/** La frase sevillana de la tarjeta: de victoria si el barrio es tuyo; si no, una de la casa. */
export function shareQuote({ barrio, j, liberated, racha }: ShareInfo) {
  const frases = racha ? FRASES_RACHA : liberated ? FRASES_LIBERADO : FRASES_COMPARTIR;
  return frases[(barrio * 7 + j) % frases.length];
}

/** Lo que acompaña a la imagen al compartir (el enlace va aparte). */
export function shareText({ barrio, j, liberated, racha }: ShareInfo) {
  if (racha) return `He tirado ${racha} cortaitas de libro seguidas en ${nombre(barrio)}, con dos deos de espuma. ¿Te echas una?`;
  const hecho = liberated ? `He echado a Brunchify de ${nombre(barrio)} en la jornada ${j + 1}` : `Plantándole cara a Brunchify en ${nombre(barrio)}, jornada ${j + 1}`;
  return `${hecho}. ¿Te echas una cortaita?`;
}

import { dec, pct } from '../engine/format';
import type { BarrioDef } from '../engine/types';

/**
 * Huertos de Miraflores (El Salvador, a medias): lo que da cada cosecha. Lo recogido es «del huerto del bar»
 * durante `jornadas` jornadas. El motor (engine/twists.ts) y los textos leen estos números.
 */
export const HUERTO = {
  /** cuántas jornadas dura lo recogido */
  jornadas: 2,
  /** demanda de las tapas de ese cultivo */
  demanda: 0.3,
  /** precio de las tapas de ese cultivo */
  precio: 0.25,
  /** reputación por cada cultivo del huerto del bar */
  rep: 0.15,
};

// rival: facturación de Brunchify en el barrio (€/s). rent: fracción de ingresos (alquiler + luz).
// Afinado con scripts/simulate.ts
export const BARRIOS: BarrioDef[] = [
  {
    id: 'sanbernardo', name: 'San Bernardo', twist: 'Aprendiz', traffic: 10, rival: 1, rent: 0.050,
    twistBlurb: 'Aquí se aprende el oficio. Sin sorpresas (de momento).',
    lore: 'Barrio de toreros, bomberos y de la vieja Fábrica de Artillería. Aquí abrió tu abuelo. Brunchify solo tiene un food truck aparcado en doble fila.',
    liberatedText: 'El food truck se ha ido. Dicen que a Madrid, “donde valoran la innovación”.',
  },
  {
    id: 'triana', name: 'Triana', twist: 'Noche de cante', traffic: 13, rival: 656, rent: 0.056,
    twistBlurb: 'De noche hay cante: contrata cantaor, guitarrista y bailaora (en Equipo). Llenan el bar, pero el tablao ocupa sitio.',
    lore: 'La otra orilla. República independiente de la cerámica y el cante. Brunchify ha abierto en la calle Betis: “Sardina deconstruida sobre tosta de centeno”.',
    liberatedText: 'Brunchify cierra en Triana. El cartel de “sardina deconstruida” acaba de azulejo en un patio.',
  },
  {
    id: 'macarena', name: 'La Macarena', twist: 'Semana Santa', traffic: 16, rival: 380_000, rent: 0.062,
    twistBlurb: 'En Cuaresma y Semana Santa la noche se dispara. La Madrugá multiplica por cuatro.',
    lore: 'Arco, murallas y Esperanza. Aquí la Semana Santa no es un evento: es el calendario. Brunchify vende “torrijas fit”: sin pan, sin leche, sin miel y sin perdón.',
    liberatedText: 'Las torrijas fit se retiran del mercado. Nadie las echará de menos. Nadie las probó.',
  },
  {
    id: 'miraflores', name: 'Miraflores', twist: 'El huerto del parque', traffic: 19, rival: 13_000_000_000, rent: 0.068,
    twistBlurb: `Planta en los huertos del parque. Lo que recoges es del huerto del bar durante ${HUERTO.jornadas} jornadas: sus tapas se piden +${pct(HUERTO.demanda)} y se cobran +${pct(HUERTO.precio)}, y cada cultivo da +${dec(HUERTO.rep)} ★. Kilómetro cero de verdad.`,
    lore: 'El parque que levantaron los vecinos a pulso, con sus huertos y su hacienda. Brunchify vende “kale de proximidad”, importado de Holanda en avión.',
    liberatedText: 'El kale de proximidad vuelve a Holanda. En avión, claro.',
  },
  {
    id: 'alameda', name: 'Alameda', twist: 'Reseñas en Tripadvisón', traffic: 22, rival: 2_350_000_000_000, rent: 0.074,
    twistBlurb: 'Todo se reseña. Cada cliente que se va cuenta doble; el servicio perfecto, también.',
    lore: 'Modernos, bigotes y vermú. Brunchify tiene cuatro locales y veinte minutos de cola para un huevo poché.',
    liberatedText: 'Las reseñas hablan: “Auténtico. Ruidoso. El camarero me llamó ‘mi arma’. Cinco estrellas”.',
  },
  {
    id: 'santacruz', name: 'Santa Cruz', twist: 'Guiris', traffic: 26, rival: 132_000_000_000_000, rent: 0.080,
    twistBlurb: 'Los guiris pagan un 35 % más y piden paella. La paella da dinero… y quita autenticidad.',
    lore: 'Callejuelas, azulejos y chanclas con calcetines. Brunchify sirve “Spanish brunch”: paella con aguacate.',
    liberatedText: 'Kevin, de Mánchester, ha probado la pringá. Ha llorado. Se queda a vivir.',
  },
  {
    id: 'nervion', name: 'Nervión', twist: 'El derbi', traffic: 30, rival: 11_400_000_000_000_000, rent: 0.086,
    twistBlurb: 'Elige bando. Cada tres jornadas hay derbi y la cortaita se multiplica; si pierde tu equipo, luto.',
    lore: 'Fútbol, centros comerciales y bufandas. Brunchify intentó ser de los dos equipos y le pitaron en ambos estadios.',
    liberatedText: 'Brunchify se va de Nervión. Ni verdiblancos ni rojiblancos lo lamentan. Por una vez, unidad.',
  },
  {
    id: 'remedios', name: 'Los Remedios', twist: 'La Feria', traffic: 35, rival: 96_000_000_000_000_000, rent: 0.092,
    twistBlurb: 'En Feria abres caseta: rebujito a jarras. Fuera de Feria, se monta la portada.',
    lore: 'El barrio de la Feria. Farolillos, albero y casetas. Brunchify ha montado una “caseta de mimosas”. Delito.',
    liberatedText: 'La caseta de mimosas se ha reconvertido. Ahora pone rebujito. Bien.',
  },
  {
    id: 'arenal', name: 'El Arenal', twist: 'Clientela pudiente', traffic: 40, rival: 19_000_000_000_000_000_000, rent: 0.098,
    twistBlurb: 'Aquí puedes poner tú los precios. Pagan sin rechistar, pero si te pasas, se notan las sillas vacías.',
    lore: 'La Maestranza, el río y señores con chaqueta en agosto. Brunchify cobra 9 € por un agua “con alma”.',
    liberatedText: 'El agua con alma se vende ahora como agua. Del grifo. Gratis.',
  },
  {
    id: 'cartuja', name: 'Cartuja', twist: 'La sede de Brunchify', traffic: 46, rival: 32_500_000_000_000_000_000, rent: 0.104,
    twistBlurb: 'Brunchify juega en casa: campañas el triple de frecuentes. Hay un becario que filtra.',
    lore: 'Lo que queda de la Expo 92 y un parque tecnológico. Sede central de Brunchify: open space, futbolín y un CEO con chaleco.',
    liberatedText: 'El futbolín de Brunchify ahora está en tu bar. Lo usa Er Manolo. Gana siempre.',
  },
  {
    id: 'salvador', name: 'El Salvador', twist: 'La gran final', traffic: 55, rival: 1.7e+21, rent: 0.110,
    twistBlurb: 'Todos los giros a la vez, en versión suave. La última batalla.',
    lore: 'Las escalinatas de la plaza, la cortaita más sevillana del mundo. El buque insignia de Brunchify. Aquí se decide todo.',
    liberatedText: 'Pelayo Brunchez, con el chaleco aún puesto, se acerca a la barra y pide una cortaita. Se la tiras con sus dos deos de espuma. Es la última que le cobras.',
  },
];

export const LAST_BARRIO = BARRIOS.length - 1;

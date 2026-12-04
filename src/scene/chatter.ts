// Lo que se oye en la barra: frases por tipo de personaje, por evento y chistes de cuñao.
// Las que empiezan por ♪ se pintan como canción.
import type { Kind } from './people';

export interface ChatCtx {
  derbi: boolean;
  feria: boolean;
  semanaSanta: boolean;
  calor: boolean;
  navidad: boolean;
  invierno: boolean;
  caracoles: boolean;
  slow: boolean;
  morning: boolean;
}

const GENERIC = [
  '¡Miarma, ponme una cortaita, cojone!',
  '¡Quillo, otra cortaita!',
  'Ponme unos altramuces, anda.',
  '¿La última? ¡La penúltima!',
  'Ojú, qué arte tiene el niño tirando.',
  'Esta espuma es de libro, de libro.',
  'En el Brunchify esto no te lo ponen.',
  'Me voy, que mañana curro… bueno, otra.',
  '¿Esto lo apunto o lo pago? Apúntalo.',
  'La tostá de manteca colorá, gloria bendita.',
  '¡Illo, sube la tele!',
  'Aquí se está mejor que en ningún sitio.',
  'Pa’ mí, la cortaita bien fresquita.',
  '¿Tú conoces al primo del Manolo?',
  'Esto antes era otra cosa… y mejor.',
  'Er que no se tome una cortaita aquí, no es de Sevilla.',
  '¡Ponle otra a mi compadre, que invito yo!',
  '♪ Algo se muere en el alma cuando un amigo se va… ♪',
  '[canta una sevillana] ♪ Ay, ay, ay… ♪',
];

const CUNAO = [
  '¿Qué le dice una cortaita a otra? ¡Qué espumosa estás!',
  '—Camarero, hay una mosca en mi cortaita. —Tranquilo, no se bebe mucho.',
  '¿Por qué las focas miran pa’ arriba? ¡Porque ahí están los focos!',
  '¿Qué hace una abeja en el gimnasio? ¡Zum-ba!',
  '¿Cómo se dice pañuelo en japonés? Saka-moko.',
  'Van dos y se cae el del medio.',
  '¿Qué le dice un jaguar a otro? Jaguar you?',
  '¿Sabes por qué el mar es salado? Porque los peces no saben cocinar.',
  'Yo esto lo monto en mi garaje y te hago la competencia.',
  'Mi primo tiene un bar y saca el doble, te lo digo yo.',
  'El secreto de la espuma es el vaso mojao. Apréndetelo.',
  'Déjame el grifo, que tú no le das con arte.',
  'Con la crisis yo ya avisé. Yo es que lo veo venir todo.',
  '¿Aguacate en la tostá? ¡Es broma, hombre, que te veo la cara!',
  'Esto con un buen Excel lo petas, niño.',
  '¿Qué le dice el 0 al 8? ¡Bonito cinturón!',
  'Yo de joven tiraba cortaitas con los ojos cerraos.',
];

const BY_KIND: Partial<Record<Kind, string[]>> = {
  betico: ['¡Viva er Beti manque pierda!', '¡Musho Beti!', 'Este año sí que sí, ya verás.', '♪ Betis, Betis, Betis… ♪'],
  sevillista: ['¡Vamos mi Sevilla!', '♪ Dicen que nunca se rinde… ♪', '¿Cuántas UEFAs tenéis vosotros? Pues eso.', 'Siete Europas, illo, siete.'],
  flamenca: ['♪ Sevilla tiene un color especial… ♪', '[canta una sevillana] ♪ Que se mueran los feos… ♪', '¡Olé, olé y olé!', 'Ponme un rebujito, que me ahogo.'],
  guiri: ['One cortaita, please!', '¿Paella? ¿No paella?', 'Very typical, very nice!', 'Olé! Is correct?', 'Where is the flamenco?'],
  abuela: ['Niño, abrígate, que refresca.', 'En mis tiempos esto costaba una peseta.', 'Ay, qué guapo está el camarero.', 'Mi nieto también estudia mucho, ¿sabes?'],
  jubilado: ['Esa obra la están haciendo mal.', 'Yo a tu edad ya tenía tres niños.', 'Ponme un sol y sombra… o una cortaita.', 'Como esto, en ningún sitio.'],
  cura: ['Que Dios bendiga esta espuma.', 'Una cortaita no es pecado.', 'El domingo te quiero ver en misa, ¿eh?'],
  albanil: ['Ponme un carajillo pa’ arrancar.', 'Diez minutitos y pa’ la obra.', 'Eso te lo arreglo yo en un rato.'],
  costalero: ['¡A esta es! ¡Al cielo con ella!', 'Tengo el cuello hecho polvo, ponme otra.', '¡Valientes! ¡Vámonos de frente!'],
  senorito: ['Apúntalo a mi cuenta, que ya pasa mi padre.', 'En la caseta de mi primo se está mejor.', 'Pónmela en copa, por favor.'],
  ejecutivo: ['Tengo una call en cinco minutos…', 'Esto lo pongo como gasto de empresa.', 'Hay que sinergizar esta espuma.'],
  moderno: ['¿Tenéis leche de avena?', 'Esta cortaita tiene notas de cereal.', 'Le hago una foto pa’ las redes y me la bebo.', 'Lo vintage está muy de moda, ¿eh?'],
  rockero: ['¡Ponme lo más fuerte que tengas!', 'Esto es más rock que el Brunchify.', '¡Viva Triana y viva el rock!'],
  torero: ['Vengo de la Maestranza, ponme algo.', '¡Qué faena, compadre!', 'La cortaita, con temple.'],
  periodista: ['¿Me da una declaración sobre el Brunchify?', 'Esto es noticia: la mejor cortaita de Sevilla.'],
};

const EVENT: { when: (c: ChatCtx) => boolean; lines: string[] }[] = [
  { when: (c) => c.derbi, lines: ['¡Hoy hay derbi, quillo!', 'Como perdamos hoy no salgo de casa en un mes.', '¡Que empiece ya er partío!'] },
  { when: (c) => c.feria, lines: ['¡Rebujito pa’ tos!', '¿Mañana vamos a la caseta?', 'Llevo tres días sin dormir y no me arrepiento.'] },
  { when: (c) => c.semanaSanta, lines: ['¿A qué hora pasa la Macarena?', 'Llevo seis horas esperando un paso.', 'Esta noche no se duerme en Sevilla.'] },
  { when: (c) => c.calor, lines: ['¡Qué caló, por Dió!', 'Cuarenta y cinco grados a la sombra… y sin sombra.', 'Ponla fresquita, que me derrito.'] },
  { when: (c) => c.navidad, lines: ['¿Ya habéis puesto el belén?', 'Este año me toca la lotería, lo sé.', '♪ Los peces en el río… ♪'] },
  { when: (c) => c.invierno, lines: ['¡Qué frío, quillo! Diez grados.', 'Hoy toca abrigo de los gordos.'] },
  { when: (c) => c.caracoles, lines: ['¿Hay caracoles? ¡Ponme una tapita!', 'Los caracoles, con mucho caldito.'] },
  { when: (c) => c.slow, lines: ['¿Me atiendes o me voy al Brunchify?', 'Llevo aquí más que la Giralda.', 'Illo, que se me seca la garganta.'] },
  { when: (c) => c.morning, lines: ['Un café y una tostá, que entro a las nueve.', 'Mitad y mitad, con la leche calentita.'] },
];

const ANGRY = ['¡Me voy al Brunchify!', '¡Esto es más lento que un paso en la Campana!', 'Pa’ esperar, me quedo en mi casa.', '¡Ni una cortaita me ponen!'];

/** Elige qué dice alguien. */
export function pickLine(kind: Kind | undefined, ctx: ChatCtx, rnd: () => number): string {
  const r = rnd();
  const pick = <T,>(a: T[]): T => a[Math.floor(rnd() * a.length)];
  const ev = EVENT.filter((e) => e.when(ctx));
  const own = kind ? BY_KIND[kind] : undefined;
  if (kind === 'cunao') return r < 0.75 ? pick(CUNAO) : pick(GENERIC);
  if (ev.length && r < 0.3) return pick(pick(ev.map((e) => e.lines)));
  if (own && r < 0.75) return pick(own);
  if (r < 0.87) return pick(GENERIC);
  return pick(CUNAO);
}

export const angryLine = (rnd: () => number) => ANGRY[Math.floor(rnd() * ANGRY.length)];

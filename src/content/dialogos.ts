import type { CalEvent } from '../engine/calendar';
import type { Kind } from '../scene/people';

// Lo que se oye en la barra. La lógica que elige la frase vive en scene/chatter.ts.
// Las frases que empiezan por ♪ (o la llevan) se pintan como canción.

/** Lo que pasa en el bar ahora: un evento del calendario o el derbi de Nervión. */
export type Momento = CalEvent | 'derbi';

/** Cuándo dice un parroquiano una variante: en un evento, en un barrio o fuera de él. */
export type Cuando = { evento: Momento } | { barrio: string } | { fueraDe: string };

export interface Repertorio {
  /** cómo habla cuando no tira de lo suyo (si no, como el cliente que parece) */
  tipo?: Kind;
  /** frases propias, además de la `frase` de su ficha (la que sale al tocarlo) */
  propias: string[];
  variantes: { cuando: Cuando; frase: string }[];
}

export const GENERICAS = [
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

export const CHISTES_CUNAO = [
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

/** Lo que dice cada tipo de cliente de paso. */
export const POR_TIPO: Partial<Record<Kind, string[]>> = {
  betico: ['¡Viva lo verdiblanco, manque pierda!', '¡Musho verde, illo!', 'Este año sí que sí, ya verás.', '♪ Verde y blanco, verde y blanco… ♪'],
  sevillista: ['¡Vamos, rojiblancos!', '♪ Rojo y blanco, rojo y blanco… ♪', '¿Cuántas copas de Europa tenéis vosotros? Pues eso.', 'Siete Europas, illo, siete.'],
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

/** Lo que se oye en cada barrio (por id de barrio). */
export const POR_BARRIO: Record<string, string[]> = {
  sanbernardo: [
    'El niño nuevo tira con más ganas que arte, pero le va cogiendo el punto.',
    'Aquí han salido más toreros que cortaitas has tirado tú.',
    'Barrio chico, barra grande. Como tiene que ser.',
  ],
  triana: [
    'Esto es Triana, no Sevilla. Que te quede claro.',
    '¿El aceite de cuándo es? Que el pescaíto me sabe a martes.',
    'Mi abuela pintó azulejos en la calle Alfarería toda la vida.',
  ],
  macarena: [
    'A la Esperanza la he visto salir cuarenta años. Y lloro igual.',
    'Por el Arco se entra a la Macarena y no se sale.',
    'Aquí la torrija es religión. La otra religión.',
  ],
  miraflores: [
    'Estos tomates son del huerto de aquí al lado, illo.',
    'He venido corriendo por el parque. Bueno, andando rápido.',
    'Aquí el aguacate no crece. Por algo será.',
  ],
  alameda: [
    'Cinco estrellas te pongo si la espuma aguanta la foto.',
    '¿Esto es un bar de toda la vida o un bar de toda la vida «vintage»?',
    'En la Alameda hasta los perros tienen cuenta en Tripadvisón.',
  ],
  santacruz: [
    'Me he perdido tres veces por estas callejuelas. Y sin beber.',
    '¿A cuánto le cobras la cortaita al guiri? No me lo digas.',
    'Desde aquí se ve la Giralda. Eso se paga, illo.',
  ],
  nervion: [
    'Aquí o eres del Sevilla o no has entendido el barrio.',
    'Atrévete tú a sacar algo verdiblanco por aquí, atrévete tú.',
    '¿Hoy hay partido? Entonces no hay quien pida en la barra.',
  ],
  remedios: [
    'En Los Remedios el que no tiene caseta tiene un primo con caseta.',
    'La calle Asunción es un desfile de modelos. Y yo, en chanclas.',
    'Ponme un fino, que ya voy calentando pa’ abril.',
  ],
  arenal: [
    'Desde la Maestranza vengo. La faena, regular; la cortaita, de libro.',
    'Apúntalo a la cuenta de la empresa. Que es la mía.',
    'La Torre del Oro, ahí enfrente, y yo sin ver un duro de ella.',
  ],
  cartuja: [
    'Ahí enfrente está la sede de Brunchify. Se huele el aguacate.',
    'Yo trabajaba en la Expo del 92. Desde entonces no ha pasado na’ igual.',
    'Los de Brunchify vienen aquí a escondidas. Yo no he dicho na’.',
  ],
  salvador: [
    'Pisha, al de los aguacates hay que cortarle el rollo ya, eh.',
    'Esta plaza ha visto más cortaitas que cualquier bar del mundo.',
    'Si ganas aquí, Brunchify se vuelve a Silicon Valley. O a Dos Hermanas.',
  ],
};

/** Lo que se oye en cada evento del calendario y en el derbi. */
export const POR_MOMENTO: Record<Momento, string[]> = {
  cuaresma: [
    'Ya huele a incienso en todas las esquinas. Ponme una torrija, anda.',
    '¿Espinacas con garbanzos un viernes? Eso es devoción.',
    'Esta noche hay ensayo de costaleros. Y luego, aquí.',
    'Hasta el Domingo de Ramos no me hables de otra cosa.',
  ],
  semanaSanta: [
    '¿A qué hora pasa la Macarena?',
    'Llevo seis horas esperando un paso.',
    'Esta noche no se duerme en Sevilla.',
    'He cogido sitio en la Campana a las siete de la mañana.',
    '♪ Saeta… ♪ ¡Silencio, que alguien canta!',
    'Torrija y pa’ la calle, que se nos va el palio.',
  ],
  feria: [
    '¡Rebujito pa’ tos!',
    '¿Mañana vamos a la caseta?',
    'Llevo tres días sin dormir y no me arrepiento.',
    'Ya han encendido la portada. ¡Esto no hay quien lo pare!',
    '♪ Sevillanas por aquí, sevillanas por allá… ♪',
    'Los zapatos de flamenca me están matando. Otro rebujito.',
  ],
  caracoles: [
    '¿Hay caracoles? ¡Ponme una tapita!',
    'Los caracoles, con mucho caldito.',
    'Ya han puesto el cartel de «Hay caracoles». Llegó la primavera.',
    'Los cabrillas pa’ los valientes. Ponme una de cabrillas.',
  ],
  verano: [
    '¡Qué caló, por Dió!',
    'Cuarenta y cinco grados a la sombra… y sin sombra.',
    'Ponla fresquita, que me derrito.',
    'A esta hora en Sevilla solo salen los guiris y el camarero.',
    'Un tinto de verano con mucho hielo. Más hielo. Más.',
  ],
  agosto: [
    'Media Sevilla en Matalascañas y la otra media aquí, sudando.',
    'Este agosto no me voy a la playa: me quedo en la barra, que hay aire.',
    'El termómetro de la farmacia marca 47. Está roto. Ojalá.',
  ],
  vela: [
    'Esta noche cucaña en el río. Yo no me tiro, que ya no tengo edad.',
    'Sardinas en la calle Betis y cortaita aquí. Velá completa.',
    '¡Viva Santa Ana y viva Triana!',
  ],
  navidad: [
    '¿Ya habéis puesto el belén?',
    'Este año me toca la lotería, lo sé.',
    '♪ Los peces en el río… ♪',
    'Cena de empresa: el jefe paga y el becario canta.',
    'Ponme unos pestiños, que el polvorón me atraganta.',
    '¿Has visto el belén del Ayuntamiento? Tiene más colas que la Feria.',
  ],
  invierno: [
    '¡Qué frío, quillo! Diez grados.',
    'Hoy toca abrigo de los gordos.',
    'Una carrillada calentita y me quito la bufanda.',
    'En Sevilla con doce grados sacamos el plumas. Y el gorro.',
  ],
  derbi: [
    '¡Hoy hay derbi, quillo!',
    'Como perdamos hoy no salgo de casa en un mes.',
    '¡Que empiece ya er partío!',
    'Hoy en esta barra no se habla de política. Se habla de algo más serio.',
    'Yo hoy no voy de nadie. Mentira: voy del mío.',
  ],
};

/** Cuando el servicio va lento y a primera hora. */
export const LENTO = ['¿Me atiendes o me voy al Brunchify?', 'Llevo aquí más que la Giralda.', 'Illo, que se me seca la garganta.'];
export const MANANA = ['Un café y una tostá, que entro a las nueve.', 'Mitad y mitad, con la leche calentita.'];

/** Lo que dice el cliente que se queja (Fama → quejas) mientras espera a que lo atiendan. */
export const QUEJAS = [
  '¡Oiga! ¡Que llevo media hora con el vaso vacío!',
  '¿Aquí hay que pedir por carta certificada o qué?',
  '¡Jefe! ¡Que esta tapa venía con pelo y no es mío!',
  'Pues en el Brunchify me ponen la cosa más rápido…',
  '¡Esta mesa está pegajosa, illo!',
];

/** Vera Filter entra a grabar la reseña («Lunch en mi barrio»). */
export const VERA_GRABA = [
  '¡Hola, mis filtrados! Hoy probamos la cortaita de este bar. ¿Pasará la prueba?',
  'Lunch en mi barrio, episodio 47. Camarero, ¡una cortaita para la cámara!',
  'Shhh, que estoy en directo. Ponme una cortaita con luz bonita.',
];

/** Lo que dice al probarla, según las estrellas. */
export const VERA_RESENA: Record<1 | 4 | 5, string[]> = {
  5: ['Cinco estrellas. Dos deos de espuma exactos. Me lo guardo en destacadas.', '¡Esto es arte, chavales! Corred antes de que se llene.'],
  4: ['Cuatro estrellas: rica, pero la espuma no era de foto.', 'Muy bien… le falta un pelín de brillo para el reel.'],
  1: ['Una estrella. La peor cortaita de Sevilla, y lo he grabado todo.', 'Esto no lo arregla ni el filtro Valencia.'],
};

/** Si se cansa de esperar. */
export const VERA_SE_VA = ['Bueno, me voy al Brunchify, que allí por lo menos hay wifi.', 'Sin cortaita no hay reseña. Ciao.'];

/** Lo que dice el que se quejaba cuando por fin le llega su cortaita. */
export const GRACIAS = [
  '¡Ahora sí! Esto es otra cosa, jefe.',
  'Bueno… pues ya está. Me la apunto como buena.',
  'Con esta espuma se me ha pasao el berrinche.',
  'Perdona, illo, que hoy vengo calentito.',
  '¡Así sí! Le voy a poner cinco estrellas en el Google.',
];

export const ENFADADOS = ['¡Me voy al Brunchify!', '¡Esto es más lento que un paso en la Campana!', 'Pa’ esperar, me quedo en mi casa.', '¡Ni una cortaita me ponen!'];

const ev = (evento: Momento, frase: string) => ({ cuando: { evento }, frase });
const en = (barrio: string, frase: string) => ({ cuando: { barrio }, frase });

/** El repertorio de cada parroquiano (por id). */
export const REPERTORIO: Record<string, Repertorio> = {
  manolo: {
    propias: [
      'En mis tiempos la cortaita costaba un duro. Y sobraba.',
      'Ese Brunchify no dura ni una Cuaresma. Apúntatelo.',
      'Ponme lo de siempre. No, ese no: el otro de siempre.',
    ],
    variantes: [
      ev('semanaSanta', 'Cuarenta Madrugás llevo. Esta la veo desde aquí, sentao.'),
      ev('navidad', 'Este año el décimo lo he comprado aquí. Si toca, invito.'),
      ev('invierno', 'Ponme un café con un chorrito anís, que hoy cala.'),
    ],
  },
  opositora: {
    propias: [
      'Un café más y me sé el Código Civil al revés.',
      'No me hables, que voy por el artículo 1.254.',
      'Seis años opositando y el que aprueba es el del Brunchify.',
    ],
    variantes: [
      ev('feria', 'Este año no voy a la Feria. Bueno, un ratito.'),
      ev('verano', 'En agosto estudio en la biblioteca, que tiene aire. Y wifi.'),
    ],
  },
  cunao: {
    tipo: 'cunao',
    propias: [
      'Yo el Brunchify lo vi venir hace diez años. Diez.',
      '¿Sabes lo que le falta a este bar? Una terraza con césped. Yo sé de esto.',
      ...CHISTES_CUNAO,
    ],
    variantes: [
      ev('derbi', 'Yo es que el fútbol lo entiendo mejor que los entrenadores.'),
      ev('feria', 'Mi caseta es la mejor de la Feria. No la conoces, es de un amigo.'),
      ev('navidad', 'Este año el cordero lo hago yo. Con un truco que no te cuento.'),
    ],
  },
  loDeSiempre: {
    propias: ['Lo de siempre, pero un poquito más.', '…', 'Como siempre.'],
    variantes: [
      ev('semanaSanta', 'Lo de siempre. Pero de Semana Santa.'),
      ev('navidad', 'Lo de siempre. Y feliz Navidad, que es lo de siempre.'),
    ],
  },
  taxista: {
    propias: [
      'Del aeropuerto a aquí, veinte minutos. Por donde yo sé.',
      'Yo esto lo arreglaba con dos rotondas y un semáforo.',
      'A los de Brunchify los llevé ayer. No dieron propina.',
    ],
    variantes: [
      ev('semanaSanta', 'Con las calles cortadas no llego ni a mi casa. Ponme otra.'),
      ev('feria', 'Llevo catorce carreras al real. Y las catorce cantando.'),
      en('santacruz', 'Aquí no entra un taxi ni pidiéndolo por favor.'),
    ],
  },
  trianero: {
    propias: [
      'En Triana el aceite se cambia cuando lo digo yo.',
      'Mi abuelo era alfarero y mi padre también. Yo soy de barra.',
      '¿Sevilla? Eso es lo que se ve desde la calle Betis.',
    ],
    variantes: [
      ev('vela', '¡La Velá es mejor que la Feria y lo firmo donde quieras!'),
      { cuando: { fueraDe: 'triana' }, frase: 'Esto está bien, pero se ve el río desde el lado malo.' },
    ],
  },
  maricarmen: {
    propias: [
      'Mi medalla es de 1972. La de mi madre, de antes de la guerra.',
      'Yo no cotilleo, yo me informo.',
      '¿Has visto lo de la hija de la Puri? No, no te lo digo.',
    ],
    variantes: [
      ev('cuaresma', 'Ya tengo la mantilla planchada y la peineta en su caja.'),
      ev('semanaSanta', '¡Que no se me mueva nadie, que viene la cruz de guía!'),
      en('macarena', 'Aquí nació mi madre, aquí nací yo y aquí me tomo la cortaita.'),
    ],
  },
  costalero: {
    tipo: 'costalero',
    propias: [
      'Tengo la nuca como el pomo de una puerta.',
      'Pa’ cargar un paso hay que tener cuello. Y cortaitas.',
      '¡Al cielo con ella! Con la cortaita, digo.',
    ],
    variantes: [
      ev('cuaresma', 'Esta noche hay ensayo. Ponme algo, que lo voy a necesitar.'),
      ev('semanaSanta', 'Treinta y cinco hombres debajo y yo el que más suda.'),
    ],
  },
  abuelo: {
    propias: [
      'Las matas hay que regarlas al caer la tarde. Como las cortaitas.',
      'Yo el aguacate lo planto pa’ que se lo coman los gorriones.',
      'Mi huerto da más que la Bolsa, niño.',
    ],
    variantes: [
      ev('verano', 'Con este calor el tomate se pone dulce como el arrope.'),
      ev('invierno', 'Ahora toca acelgas y habas. Paciencia, que es la ley del campo.'),
      en('miraflores', 'En este parque yo planté más que el Ayuntamiento.'),
    ],
  },
  influencer: {
    propias: [
      'Esta cortaita tiene un engagement brutal.',
      'Hashtag barra, hashtag auténtico, hashtag Sevilla.',
      '¿Me haces una foto como si no supiera que me la estás haciendo?',
    ],
    variantes: [
      ev('feria', 'Llevo el traje de flamenca de colaboración. No me lo puedo manchar.'),
      en('alameda', 'Aquí vienen todos los creadores de contenido. Bueno, yo.'),
    ],
  },
  kevin: {
    tipo: 'guiri',
    propias: [
      'In Mánchester this is not possible. Here, todo possible.',
      '¿Olé? ¿Olé is correct? Olé.',
      'Ze sangría is for breakfast, ¿no?',
    ],
    variantes: [
      ev('feria', 'I am flamenco now. Mira mi traje. Is my mother’s.'),
      ev('verano', 'Mucho calor. Mucho, mucho. I am tomato.'),
      en('santacruz', 'I lost my hotel. Again. Uan more cortaita.'),
    ],
  },
  pirri: {
    tipo: 'betico',
    propias: [
      'Esta camiseta tiene más historia que tu bar.',
      '♪ Verde y blanco, verde y blanco… ♪ Y otra cortaita.',
      'Mi estadio es un estado de ánimo, compadre.',
    ],
    variantes: [
      ev('derbi', 'Hoy no se lava ni la camiseta ni la conciencia.'),
      ev('feria', 'En mi caseta se canta el himno verdiblanco por sevillanas.'),
    ],
  },
  bufanda: {
    tipo: 'sevillista',
    propias: [
      'Siete Europas, illo. Siete. ¿Quieres que te las cuente?',
      'La bufanda me la quito el día que los verdiblancos ganen una liga. O sea, nunca.',
      'Nuestro estadio ruge y tú no lo oyes. Yo sí.',
    ],
    variantes: [
      ev('derbi', 'Hoy la bufanda es doble. Por si acaso.'),
      ev('verano', 'Cuarenta y tres grados y la bufanda puesta. Eso es amor.'),
    ],
  },
  despedida: {
    propias: [
      '¡Novio, novio, novio! ¡Otra ronda pa’l novio!',
      'El de Valladolid baila sevillanas mejor que tú, illo.',
      '¿Dónde está Fran? ¿Alguien ha visto a Fran?',
    ],
    variantes: [
      ev('feria', '¡Que nos dejen entrar en una caseta, por favor!'),
      ev('semanaSanta', 'Perdón, perdón… ¿esto es una procesión? ¡Silencio todos!'),
    ],
  },
  reme: {
    tipo: 'abuela',
    propias: [
      'A mí el abanico no me lo quita nadie. Ni en enero.',
      'Esto no es como antes. Antes era mejor, y punto.',
      '¿Ese niño es tu camarero? Pues que se peine.',
    ],
    variantes: [
      ev('verano', 'Ay, qué calor. Abre la puerta. Ciérrala, que entra calor.'),
      ev('navidad', 'En mi casa se cena a las diez. A las diez y cuarto ya no.'),
      en('remedios', 'En Los Remedios nací y en Los Remedios mando.'),
    ],
  },
  torero: {
    tipo: 'torero',
    propias: [
      'Aquella tarde del 87 salí a hombros por la Puerta del Príncipe.',
      'La cortaita, como el toreo: con temple y sin prisa.',
      'Esa coleta no me la corto. Me corto el pelo de alrededor.',
    ],
    variantes: [
      ev('feria', 'Esta semana hay corrida. Yo voy de público y me duele igual.'),
      en('arenal', 'Desde aquí se huele la arena de la Maestranza. O el albero.'),
    ],
  },
  becario: {
    propias: [
      'Mi jefe dice que esto es «disruptivo». Yo digo que está muy rico.',
      'Tenemos una reunión pa’ decidir cuándo tener la reunión.',
      'Me pagan en tostadas de aguacate. Literal.',
    ],
    variantes: [
      en('cartuja', 'Si me ve alguien de la oficina, digo que vengo a espiar.'),
      ev('navidad', 'La cena de empresa fue un brunch. En diciembre. A las once.'),
    ],
  },
  sevici: {
    propias: [
      'La bici tenía la cadena suelta. Y yo también.',
      'Esta cuesta no estaba en el mapa, te lo juro.',
      'Es que en Sevilla se va mejor en bici. Menos en agosto.',
    ],
    variantes: [
      ev('verano', 'Vengo derretida. Echa hielo hasta en el vaso de al lado.'),
      ev('semanaSanta', 'Las calles cortadas y yo con la bici a cuestas.'),
    ],
  },
  inspector: {
    propias: [
      'Esta ensaladilla tiene buena pinta. Y buena temperatura, que conste.',
      '¿El carné de manipulador lo tenéis a mano? Por curiosidad.',
      'Yo los fines de semana no inspecciono. Salvo que vea algo.',
    ],
    variantes: [
      ev('verano', 'Con este calor la mayonesa es peligrosa. Lo digo por decir.'),
      ev('feria', 'En la Feria tengo trabajo pa’ dos años. Mejor aquí.'),
    ],
  },
  parroco: {
    tipo: 'cura',
    propias: [
      'Una cortaita no es pecado. Dos, ya lo hablamos.',
      'El domingo te quiero ver en misa. A ti y al cuñao.',
      'Dios aprieta pero no ahoga. Como la espuma.',
    ],
    variantes: [
      ev('cuaresma', 'En Cuaresma, solo una. Bueno, la de la semana pasada no cuenta.'),
      ev('semanaSanta', 'Hoy bendigo el grifo, los vasos y al camarero.'),
      ev('navidad', 'La misa del gallo es a las doce. La cortaita, a las doce y media.'),
    ],
  },
};

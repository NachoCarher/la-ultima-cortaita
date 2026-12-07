// Objetos de la taberna en texto (paleta SP). Lo rectangular se pinta por código en world.ts;
// aquí solo lo que necesita mano: jamones, lámparas, caja registradora, mobiliario y cuadros.
// La cafetera es el sprite `cafetera` de sprites.ts, el mismo que el de la mejora.

// Pata de jamón entera, sin empezar, colgada por la pezuña: caña fina con su uve de grasa y la maza
// abultada hacia un lado, que acaba casi plana en la cadera. Luz por delante y sombra por detrás; las
// motas son la curación.
export const JAMON = [
  '.......k...',
  '.......m...',
  '......kxxk.',
  '......kSxk.',
  '......kNNk.',
  '......kmmk.',
  '......kmMk.',
  '.....kdmMk.',
  '.....kvomNk',
  '....kvoowNk',
  '...kvyoonNk',
  '..kvdoowoNk',
  '.kvyoowonNk',
  'kvdoowoonNk',
  'kvooojownNk',
  'kdoowoownNk',
  'kvoooowonNk',
  'kdooowwnNNk',
  '.kwooonNNk.',
  '..kkkkkkk..',
];

export const LAMP = ['..kkk..', '.kjGjk.', 'kGYYYGk', 'kjjjjjk', '.kiiik.', '..kik..'];

export const CLOCK = [
  '..kkkkk..',
  '.kwvvvwk.',
  'kwhhhhhwk',
  'kvhhhhhWk',
  'kvhhhhhWk',
  'kvhhhhhWk',
  'kwhhhhhWk',
  '.kwWWWwk.',
  '..kkkkk..',
];

export const REGISTER = [
  '...kkkkkkkk...',
  '...kxAxAxAk...',
  '..kjjjjjjjjk..',
  '.kGYYYYYYYYGk.',
  '.kGkYkYkYkGGk.',
  '.kGkjkjkjkGGk.',
  '.kGGGGGGGGGGk.',
  'kjjjjjjjjjjjjk',
];
export const REGISTER_DRAWER = ['kGYYYYYYYYYYGk', 'kGGGGGkkGGGGGk', 'kjjjjjjjjjjjjk', '.kkkkkkkkkkkk.'];

export const BARREL = [
  '..kkkkkk..',
  '.kwvvvvwk.',
  'kWwwwwwwWk',
  'kSsSSSSSSk',
  'kWwvwwwwWk',
  'kWwvwwwwWk',
  'kWwvwwwwWk',
  'kSsSSSSSSk',
  'kWwvwwwwWk',
  'kWwvwwwwWk',
  'kSsSSSSSSk',
  '.kWwwwwWk.',
  '..kkkkkk..',
];

export const TABLE = [
  'kkkkkkkkkkkk',
  'khmmmmmmmmmk',
  '.kMMMMMMMMk.',
  '..kkkkkkkk..',
  '....kSSk....',
  '.....kSk....',
  '.....kSk....',
  '.....kSk....',
  '....kSSSk...',
  '..kkkkkkkk..',
];

/** Silla de perfil con el respaldo a la izquierda (mira a la derecha). */
export const CHAIR = [
  'kk......',
  'kwk.....',
  'kvk.....',
  'kwk.....',
  'kwk.....',
  'kwkkkkkk',
  'kvvvvvvk',
  'kWkkkkWk',
  'kWk..kWk',
  'kWk..kWk',
  'kkk..kkk',
];

export const BUBBLE = ['.kkkkkkk.', 'khhhhhhhk', 'khhhhhhhk', 'khhhhhhhk', 'khhhhhhhk', 'khhhhhhhk', '.kkhkkkk.', '..kk.....'];

export const ICONS: Record<string, string[]> = {
  beer: ['.ff..', 'kAAk.', 'kAak.', 'kAak.', '.kk..'],
  cafe: ['.c.c.', '.....', 'hhhhk', 'hnnhk', '.hh..'],
  wine: ['kzzk.', 'kzzk.', '.kk..', '.kk..', 'kkkk.'],
  tapa: ['.....', '.dAd.', 'dAdAd', 'mmmmm', '.MMM.'],
  wait: ['.....', '.....', 'k.k.k', '.....', '.....'],
  bang: ['..z..', '..z..', '..z..', '.....', '..z..'],
  heart: ['.z.z.', 'zzzzz', 'zzzzz', '.zzz.', '..z..'],
};

export const ANGRY = ['..kkk..', '.kSSSk.', 'kSSSSSk', '.kkkkk.', '..z.z..', '.z...z.'];

export const SS_CARTEL = [
  'kkkkkkkkkkkk',
  'kuuuuuuuuuuk',
  'kuuuuhuuuuuk',
  'kuuuuhhuuuuk',
  'kuuuhhhuuuuk',
  'kuuuhkhhuuuk',
  'kuuhhhhhuuuk',
  'kuuhhhhhhuuk',
  'kuhhhhhhhuuk',
  'kuhhhhhhhhuk',
  'kuUUUUUUUUuk',
  'kuGGGGGGGGuk',
  'kuuuuuuuuuuk',
  'kuGGGuuGGGuk',
  'kuuuuuuuuuuk',
  'kkkkkkkkkkkk',
];

export const CARACOLES = [
  'kkkkkkkkkkkk',
  'khhhhhhhhhhk',
  'khhhhkkkhhhk',
  'khhhkdDdkhhk',
  'khhkdkkDdkhk',
  'khhkdDddDkhk',
  'khmmmkkkkmhk',
  'khmmmmmmmhhk',
  'khhhhhhhhhhk',
  'kkkkkkkkkkkk',
];

export const STAR = ['..Y..', '.YiY.', 'YiiiY', '.YiY.', '..Y..'];

export const FAROLILLO = ['..k..', '.zzz.', 'zwzwz', 'zzwzz', '.zwz.', '..k..'];

export const PHOTO = [
  'kkkkkkkkkkkk',
  'kWWWWWWWWWWk',
  'kWmmmmmmmmWk',
  'kWmMMmmmmmWk',
  'kWmMoMmmmmWk',
  'kWmmMmmooMWk',
  'kWmmmmmoMoWk',
  'kWMMMMMMMMWk',
  'kWWWWWWWWWWk',
  'kkkkkkkkkkkk',
];

// ── Un detalle por barrio: cuadros de 12×9 (se enmarcan al pintarlos) ──
export const BARRIO_PICS: string[][] = [
  // San Bernardo: la vieja estación y su tren
  ['BBBBBBBBBBBB', 'BBhhBBBBBBBB', 'BBBhhBBBBBBB', 'BBkkBBBBBBBB', 'BkkkkkkkkBBB', 'BkzzzzzzkkBB', 'BkkkkkkkkkkB', 'BBkSkBBkSkBB', 'oooooooooooo'],
  // Triana: el puente
  ['BBBBBBBBBBBB', 'BBBBBBBBBBBB', 'ssssssssssss', 'SkkkSSkkkSSk', 'sBBBssBBBssB', 'sBBBssBBBssB', 'bbbbbbbbbbbb', 'bBbbbbBbbbBb', 'bbbbbbbbbbbb'],
  // La Macarena: el arco
  ['BBBBBBBBBBBB', 'BBBByyyyBBBB', 'BBByhhhhyBBB', 'BByyyyyyyyBB', 'BByyykkyyyBB', 'BByykkkkyyBB', 'BByykkkkyyBB', 'BByykkkkyyBB', 'dddddddddddd'],
  // Miraflores: tomateras del huerto
  ['BBBBBBBBBByB', 'BBBBBBBBByyy', 'BBBBZBBBBZBB', 'BBBZzZBBZzZB', 'BBBBZZBBBZBB', 'BBBZZzZBZZzB', 'BBBBZBBBBZBB', 'DDDDDDDDDDDD', 'dDdDdDdDdDdD'],
  // Alameda: guitarra
  ['uuuuuuuukkuu', 'uuuuuuukwkuu', 'uuuuuukwkuuu', 'uuuuukwkuuuu', 'uuukkkkuuuuu', 'uukvvvvkuuuu', 'ukvvkkvvkuuu', 'ukvvkkvvkuuu', 'uukvvvvkuuuu'],
  // Santa Cruz: naranjo
  ['hhhhhhhhhhhh', 'hhhhZZZZhhhh', 'hhhZZoZZZhhh', 'hhZZZZZoZZhh', 'hhZoZZZZZZhh', 'hhhZZZoZZhhh', 'hhhhhwwhhhhh', 'hhhhhwwhhhhh', 'hhhddddddhhh'],
  // Nervión: bufandas del derbi cruzadas
  ['zhhhhhhhhhhZ', 'hzhhhhhhhhZh', 'hhzhhhhhhZhh', 'hhhzhhhhZhhh', 'hhhhzhhZhhhh', 'hhhhhzZhhhhh', 'hhhhZhzhhhhh', 'hhhZhhhzhhhh', 'hhZhhhhhzhhh'],
  // Los Remedios: farolillos
  ['UUUUUUUUUUUU', 'kkkUUUUUUkkk', 'UUkkkkkkkkUU', 'UzUUZUUzUUZU', 'zhzUZhZzhzZh', 'zzzUZZZzzzZZ', 'UkUUUkUUkUUk', 'UUUUUUUUUUUU', 'oooooooooooo'],
  // El Arenal: toro de la Maestranza
  ['oooooooooooo', 'oooooooookok', 'okkkkkkkkkko', 'kkkkkkkkkkko', 'okkkkkkkkkoo', 'ookkkkkkkooo', 'ookoookokooo', 'ookoookokooo', 'yyyyyyyyyyyy'],
  // Cartuja: aquí no se sirve aguacate
  ['hzhhhhhhhhzh', 'hhzhhEEhhzhh', 'hhhzEggEzhhh', 'hhhEzggzEhhh', 'hhEggzzggEhh', 'hhEgzonzgEhh', 'hhEzgnngzEhh', 'hhzEggggEzhh', 'hzhhEEEEhhzh'],
  // El Salvador: la Giralda
  ['BBBBByBBBBBB', 'BBBBBGBBBBBB', 'BBBBhhhBBBBB', 'BBBBoooBBBBB', 'BBBBdkdBBBBB', 'BBBBdddBBBBB', 'BBBBdkdBBBBB', 'BBBBdddBBBBB', 'BBBddddBBBBB'],
];

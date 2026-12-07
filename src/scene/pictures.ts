// Cuadros de 22×16 (paleta SP), uno por barrio. Se enmarcan en dorado al pintarlos.
// Los que piden curvas o diagonales se generan con una pequeña rejilla.

const W = 22;
const Hh = 16;

function canvas(bg: string) {
  return Array.from({ length: Hh }, () => Array.from({ length: W }, () => bg));
}
const rows = (g: string[][]) => g.map((r) => r.join(''));
function put(g: string[][], x: number, y: number, c: string) {
  if (x >= 0 && x < W && y >= 0 && y < Hh) g[y][x] = c;
}

/** Nervión: las bufandas del derbi cruzadas y un balón. */
function derbi() {
  const g = canvas('m');
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) if ((x + y) % 7 === 0) g[y][x] = 'M';
  // bufanda rojiblanca (de arriba-izquierda a abajo-derecha) y verdiblanca (al revés)
  for (let t = 0; t < 26; t++) {
    for (let w = -1; w <= 1; w++) {
      const xa = 1 + t * 0.78 + w;
      const ya = t * 0.55 - 0.5;
      put(g, Math.round(xa), Math.round(ya + w * 0.4), Math.floor(t / 2) % 2 ? 'h' : 'z');
      const xb = 20 - t * 0.78 + w;
      put(g, Math.round(xb), Math.round(ya + w * 0.4), Math.floor(t / 2) % 2 ? 'h' : 'Z');
    }
  }
  // flecos
  for (const [x, y, c] of [[0, 0, 'z'], [21, 0, 'Z'], [20, 15, 'z'], [1, 15, 'Z']] as const) put(g, x, y, c);
  // balón
  const ball = ['.kkk.', 'khxhk', 'kxhxk', 'khxhk', '.kkk.'];
  ball.forEach((r, y) => [...r].forEach((c, x) => c !== '.' && put(g, 8 + x, 10 + y, c === 'x' ? 'k' : c)));
  return rows(g);
}

/** Los Remedios: farolillos de Feria sobre las casetas. */
function feria() {
  const g = canvas('U');
  // estrellas
  for (const [x, y] of [[3, 1], [16, 2], [10, 1], [20, 4]]) put(g, x, y, 'c');
  // dos guirnaldas
  const colors = ['z', 'Z', 'h', 'y', 'z'];
  for (const [y0, sag, off] of [[2, 3, 0], [5, 2, 3]] as const) {
    for (let x = 0; x < W; x++) {
      const y = y0 + Math.round(Math.sin((x / (W - 1)) * Math.PI) * sag);
      put(g, x, y, 'k');
      if ((x + off) % 5 === 2) {
        const c = colors[((x + off) / 5) % colors.length | 0];
        put(g, x, y + 1, c);
        put(g, x - 1, y + 2, c);
        put(g, x, y + 2, c === 'h' ? 'z' : 'h');
        put(g, x + 1, y + 2, c);
        put(g, x, y + 3, c);
      }
    }
  }
  // casetas de rayas
  for (let x = 0; x < W; x++) {
    const c = Math.floor(x / 2) % 2 ? 'h' : x < 11 ? 'z' : 'Z';
    put(g, x, 10, x % 11 === 0 || x % 11 === 10 ? 'U' : c);
    put(g, x, 11, c);
    put(g, x, 12, 'h');
    for (let y = 13; y < Hh; y++) put(g, x, y, x % 11 > 2 && x % 11 < 8 ? 'y' : 'h');
  }
  for (let x = 0; x < W; x++) put(g, x, 15, 'o');
  return rows(g);
}

/** Cartuja: aquí no se sirve aguacate. */
function aguacate() {
  const g = canvas('h');
  // aguacate
  for (let y = 0; y < Hh; y++)
    for (let x = 0; x < W; x++) {
      const dx = (x - 10.5) / 5.2;
      const dy = (y - 8.5) / 6.4 + (y < 8 ? 0.0 : 0);
      const narrow = y < 6 ? 1 + (6 - y) * 0.1 : 1;
      const r = Math.sqrt(dx * dx * narrow * narrow + dy * dy);
      if (r < 1) g[y][x] = r > 0.82 ? 'E' : 'a';
      if (r < 0.74) g[y][x] = 'A';
      const pr = Math.sqrt(((x - 10.5) / 2.2) ** 2 + ((y - 10) / 2.4) ** 2);
      if (pr < 1) g[y][x] = pr > 0.6 ? 'N' : 'n';
    }
  // señal de prohibido
  for (let y = 0; y < Hh; y++)
    for (let x = 0; x < W; x++) {
      const r = Math.sqrt(((x - 10.5) / 7.6) ** 2 + ((y - 7.5) / 7.4) ** 2);
      if (r > 0.86 && r < 1.05) g[y][x] = 'z';
      const d = Math.abs(x - 10.5 + (y - 7.5) * 1.03);
      if (r < 0.9 && d < 1.1) g[y][x] = 'z';
    }
  return rows(g);
}

export const BARRIO_PICTURES: string[][] = [
  // San Bernardo: la vieja estación y su tren
  [
    'BBBBBBBBBBBBBBBBBBBBBB',
    'BBBBBhhBBBBBBBBBBBBBBB',
    'BBBBhhhhBBBBBBBBBBBBBB',
    'BBBBBhhhhBBBBBBBBBBBBB',
    'BBBBBBBhhBBBBBBBBBBBBB',
    'BBBBBBkkBBBBBBBBBBBBBB',
    'BBBBBBkkBBBBBBkkkkkkBB',
    'BBBBBkkkkBBBBBkhhkhkBB',
    'BBBkkkkkkkkkkkkhhkhkBB',
    'BBkSSSSSSSSSSSkkkkkkBB',
    'BBkSllllllllSSkzzzzkBB',
    'BBkkkkkkkkkkkkkkkkkkBB',
    'BkzzkBkzzkBBkzzkBkzzkB',
    'BBkkBBBkkBBBBkkBBBkkBB',
    'SSSSSSSSSSSSSSSSSSSSSS',
    'nNnNnNnNnNnNnNnNnNnNnN',
  ],
  // Triana: el puente y las casas de la otra orilla
  [
    'BBBBBBBBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBBBBBBBB',
    'BBhhhhyyyyyddddhhhoooo',
    'BBhkhhykyykdkddhkhokko',
    'BBhhhhyyyyyddddhhhoooo',
    'SSSSSSSSSSSSSSSSSSSSSS',
    'sksksksksksksksksksksk',
    'SSSSSSSSSSSSSSSSSSSSSS',
    'SSkbbbbkSSSSkbbbbkSSSS',
    'SkbbbbbbkSSkbbbbbbkSSk',
    'SkbbbbbbkSSkbbbbbbkSSk',
    'SkbbBbbbkSSkbbbBbbkSSk',
    'bSSbbbbbbSSbbbbbbbbSSb',
    'bBbbbbbBbbbbbbBbbbbbbB',
    'bbbbBbbbbbbbbBbbbbbbbb',
    'bbbbbbbbbbbbbbbbbbbbbb',
  ],
  // La Macarena: el arco y la muralla (en Cuaresma y Semana Santa, NAZARENO)
  [
    'BBBBBBBBBBhBBBBBBBBBBB',
    'BBBBBBBBBhhhBBBBBBBBBB',
    'BBBBBBBBByhyBBBBBBBBBB',
    'BBBBBBBByyyyyBBBBBBBBB',
    'BBBBBBByhhhhhyBBBBBBBB',
    'oBoBoBByyyyyyyBoBoBoBB',
    'ooooooohyyyyyhoooooooo',
    'oooooooyhkkkhyoooooooo',
    'oooooooyhkkkhyoooooooo',
    'odoooodyhkkkhydoooodoo',
    'oooooooyykkkyyoooooooo',
    'ooodoooyykkkyyooodoooo',
    'oooooooyykkkyyoooooooo',
    'odoooooyykkkyyoooooodo',
    'DDDDDDDDDkkkDDDDDDDDDD',
    'dDdDdDdDdDdDdDdDdDdDdD',
  ],
  // Miraflores: tomateras del huerto
  [
    'BBBBBBBBBBBBBBBBByyBBB',
    'BBBBBBBBBBBBBBByyyyBBB',
    'BBBBBBBBBBBBBBBByyBBBB',
    'BBBBZBBBBBBZBBBBBBZBBB',
    'BBBZZZBBBBZZZBBBBZZZBB',
    'BBZZzZZBBZZzZZBBZZzZZB',
    'BBBZZZBBBBZZZBBBBZZZBB',
    'BBZzZZZBBZZZzZBBZzZZZB',
    'BBBZZZBBBBZZZBBBBZZZBB',
    'wBBBnBBBwBBnBBBwBBBnBw',
    'wwwwnwwwwwwnwwwwwwwnww',
    'DDDDnDDDDDDnDDDDDDDnDD',
    'dDdDdDdDdDdDdDdDdDdDdD',
    'DDDDDDDDDDDDDDDDDDDDDD',
    'dDdDgdDdDgdDdDgdDdDgdD',
    'DDDDDDDDDDDDDDDDDDDDDD',
  ],
  // Alameda: la guitarra del tablao
  [
    'uUuuuuuuuukkkuuuuuUuuu',
    'uuuuuuuuuukNkuuuuuuuuu',
    'uuuuuuuuuukNkuuuuuuuuu',
    'uuuUuuuuuukWkuuuuuuuuU',
    'uuuuuuuuuukWkuuuuuuuuu',
    'uuuuuuuuuukWkuuuuuUuuu',
    'uuuuuuukkkkWkkkkuuuuuu',
    'uuuuuukvvvvWvvvvkuuuuu',
    'uuuuuukvvvkkkvvvkuuuuu',
    'uuuuuukvvkxxxkvvkuuuuu',
    'uuuuuuukvvkkkvvkuuuuuu',
    'uuuuuukvvvvvvvvvkuuuuu',
    'uuuuukvvvvWWWvvvvkuuuu',
    'uuuuukvvvvvvvvvvvkuuuu',
    'uuuuuukvvvvvvvvvkuuuuu',
    'uUuuuuukkkkkkkkkuuuuUu',
  ],
  // Santa Cruz: el naranjo del patio
  [
    'hhhhhhhhhhhhhhhhhhhhhh',
    'hhhhhhhZZZZZZhhhhhhhhh',
    'hhhhhZZZZoZZZZZhhhhhhh',
    'hhhhZZoZZZZZZoZZhhhhhh',
    'hhhZZZZZZEZZZZZZZhhhhh',
    'hhhZZoZZZZZZoZZZZhhhhh',
    'hhhhZZZZoZZZZZEZhhhhhh',
    'hhhhhZZZZZZZZZZhhhhhhh',
    'hhhhhhhhhwWhhhhhhhhhhh',
    'hhhhhhhhhwWhhhhhhhhhhh',
    'hhhhhhhhhwWhhhhhhhhhhh',
    'hhhhhhhdddddddhhhhhhhh',
    'bBbBbBbDdddddDbBbBbBbB',
    'BbBbBbBDdddddDBbBbBbBb',
    'bBbBbBbBbBbBbBbBbBbBbB',
    'mMmMmMmMmMmMmMmMmMmMmM',
  ],
  derbi(),
  feria(),
  // El Arenal: el toro en el albero de la Maestranza
  [
    'zzzzzzzzzzzzzzzzzzzzzz',
    'ohhhohhhohhhohhhohhhoh',
    'ohkhohkhohkhohkhohkhoh',
    'ohkhohkhohkhohkhohkhoh',
    'oooooooooooooooooooooo',
    'zzzzzzzzzzzzzzzzzzzzzz',
    'RRRRRRRRRRRRRRRRRRRRRR',
    'yyyyyyyyyyyyyyyyyyyyyy',
    'yyyyhyyyhyyyyyyyyyyyyy',
    'yyyyykyykyyyyyyyyyyyyy',
    'yyyyyykkkkkkkkkkkkyyyy',
    'yyyyykkkkkkkkkkkkkkyky',
    'yyyyyykkkkkkkkkkkkkkyy',
    'yyyyyyykkkkkkkkkkkkyyy',
    'yyyyyyykyykyyyykyykyyy',
    'oyoyoyoyoyoyoyoyoyoyoy',
  ],
  aguacate(),
  // El Salvador: la Giralda
  [
    'BBBBBBBBBBGBBBBBBBBBBB',
    'BBBBBBBBBBGBBBBBBBBBBB',
    'BBBBBBBBBhhhBBBBBBBBBB',
    'BBBBBBBBBhkhBBBBBBBBBB',
    'BBBBBBBBhhhhhBBBBBBBBB',
    'BBBBBBBBhkhkhBBBBBBBBB',
    'BBBBBBBByyyyyBBBBBBBBB',
    'BBBBBBBhkhkhkhBBBBBBBB',
    'BBBBBBBhhhhhhhBBBBBBBB',
    'BBBBBBBdddddddBBBBBBBB',
    'BBBBBBBdkdDdkdBBBBBBBB',
    'BBBBBBBdDdDdDdBBBBBBBB',
    'BBBBBBBdddkdddBBBBBBBB',
    'BBBBBBBdDdDdDdBBBBBBBB',
    'BBhhhhhdddkdddhhhhhBBB',
    'hhhhhhhdddddddhhhhhhhh',
  ],
];

export const PIC_W = W;
export const PIC_H = Hh;

/** La Macarena en Cuaresma y Semana Santa: un nazareno con su cirio. */
export const NAZARENO = [
  'KKKKKKKKKKKkKKKKKjKKKK',
  'KKKKKKKKKKkukKKKjjjKKK',
  'KKKKKKKKKKkukKKjKYKjKK',
  'KKKKKKKKKkuuukKjKiKjKK',
  'KKKKKKKKKkuUukKKjhjKKK',
  'KKKKKKKKkukukukKKhKKKK',
  'KKKKKKKKkuuuuukKKmKKKK',
  'KKKKKKKkuuuuuuukKhKKKK',
  'KKKKKKkuuuuuuuuukhKKKK',
  'KKKKKKkuuuuuuuuupmKKKK',
  'KKKKKKkuuuUuuuuuphKKKK',
  'KKKKKkooooooooookhKKKK',
  'KKKKKkuuuuUuuuuukmKKKK',
  'KKKKkuuuuuUuuuuukhKKKK',
  'KKKKkuuuuuUuuuuukhKKKK',
  'MMMMkkkkkkkkkkkkkMMMMM',
];

import type { ProductDef, ProductId } from '../engine/types';

// Quincenas: 0 = 1ª de enero … 23 = 2ª de diciembre
const f = (desayuno: number, mediodia: number, tarde: number, noche: number) => ({ desayuno, mediodia, tarde, noche });

export const PRODUCTS: ProductDef[] = [
  // ───── Bebidas (barra) ─────
  {
    id: 'cortaita', name: 'Cortaita', kind: 'bebida', price: 1.6, unitCost: 0.45, demand: 10,
    franjas: f(0.15, 1.4, 1.0, 1.4), unlockCost: 0, fromBarrio: 0, recipeBase: 12, sprite: 'cortaita',
    blurb: 'Aquí nadie pide una caña: se pide una cortaita. Cruzcarpo bien tirá, dos deos de espuma, y pa’ dentro antes de que se caliente.',
  },
  {
    id: 'cafe', name: 'Café', kind: 'bebida', price: 1.4, unitCost: 0.3, demand: 8,
    franjas: f(2.4, 0.6, 1.3, 0.15), unlockCost: 0, fromBarrio: 0, recipeBase: 15, sprite: 'cafe',
    blurb: 'Solo, con leche o carajillo pa’ los albañiles de las ocho. Pide un flat white y te ponen esto.',
  },
  {
    id: 'tercio', name: 'Tercio', kind: 'bebida', price: 2.2, unitCost: 0.75, demand: 6,
    franjas: f(0.05, 1.0, 1.0, 1.7), unlockCost: 150, fromBarrio: 0, recipeBase: 400, sprite: 'tercio',
    blurb: 'Pa’l que no se fía del grifo. Frío como el corazón de un tasador de pisos.',
  },
  {
    id: 'tinto', name: 'Tinto de verano', kind: 'bebida', price: 2.5, unitCost: 0.7, demand: 5,
    franjas: f(0.05, 1.3, 1.2, 1.0), unlockCost: 450_000, fromBarrio: 0, recipeBase: 1_400_000, sprite: 'tinto',
    blurb: 'Tinto con gaseosa. En agosto es medicina; en enero, sospechoso.',
  },
  {
    id: 'rebujito', name: 'Rebujito', kind: 'bebida', price: 3, unitCost: 0.9, demand: 4,
    franjas: f(0.05, 1.0, 1.3, 1.6), unlockCost: 2_000_000, fromBarrio: 7, recipeBase: 6_000_000, sprite: 'rebujito',
    blurb: 'Manzanilla con gaseosa de limón, en jarra. Se bebe en caseta y se olvida en caseta.',
  },
  {
    id: 'manzanilla', name: 'Manzanilla', kind: 'bebida', price: 3.5, unitCost: 1.1, demand: 4,
    franjas: f(0.05, 1.2, 0.8, 1.6), unlockCost: 8_000_000, fromBarrio: 8, recipeBase: 24_000_000, sprite: 'manzanilla',
    blurb: 'De Sanlúcar y en catavino. Si la pides en copa de balón te miran mal desde Bajo de Guía.',
  },
  // ───── Tapas (cocina) ─────
  {
    id: 'tosta', name: 'Tostá de manteca colorá', kind: 'tapa', price: 2, unitCost: 0.55, demand: 7,
    franjas: f(2.6, 0.3, 0.8, 0.1), unlockCost: 40, fromBarrio: 0, recipeBase: 120, sprite: 'tosta',
    blurb: 'Mollete con manteca colorá. El desayuno que el cardiólogo llama “valiente”.',
  },
  {
    id: 'pringa', name: 'Montaito de pringá', kind: 'tapa', price: 2.5, unitCost: 0.75, demand: 7,
    franjas: f(0.4, 1.3, 1.0, 1.0), unlockCost: 300, fromBarrio: 0, recipeBase: 900, sprite: 'pringa',
    blurb: 'Lo que sobra del puchero, que es lo mejor del puchero. En montaito y pa’ dentro.',
  },
  {
    id: 'ensaladilla', name: 'Ensaladilla', kind: 'tapa', price: 3, unitCost: 0.9, demand: 8,
    franjas: f(0.15, 1.4, 0.8, 1.0), unlockCost: 1_200, fromBarrio: 0, recipeBase: 3_600, sprite: 'ensaladilla',
    blurb: 'Cada bar tiene la mejor ensaladilla de Sevilla. La nuestra también, evidentemente.',
  },
  {
    id: 'croquetas', name: 'Croquetas', kind: 'tapa', price: 3.5, unitCost: 1.05, demand: 7, fried: true,
    franjas: f(0.1, 1.3, 0.9, 1.2), unlockCost: 5_000, fromBarrio: 0, recipeBase: 15_000, sprite: 'croquetas',
    blurb: 'De puchero, con su bechamel temblona. Si están perfectas por fuera, son congeladas.',
  },
  {
    id: 'espinacas', name: 'Espinacas con garbanzos', kind: 'tapa', price: 3.2, unitCost: 0.85, demand: 5,
    franjas: f(0.1, 1.5, 0.7, 0.8), unlockCost: 18_000, fromBarrio: 0, recipeBase: 54_000, sprite: 'espinacas',
    blurb: 'Con su comino, herencia andalusí. Más antiguas que la Giralda (más o menos).',
  },
  {
    id: 'caracoles', name: 'Caracoles', kind: 'tapa', price: 4, unitCost: 1.1, demand: 7, seasonal: [8, 9, 10, 11],
    franjas: f(0.05, 1.0, 1.5, 1.3), unlockCost: 40_000, fromBarrio: 0, recipeBase: 120_000, sprite: 'caracoles',
    blurb: 'Con su caldito de hierbabuena. Si ves caracoles en noviembre, huye.',
  },
  {
    id: 'serranito', name: 'Serranito', kind: 'tapa', price: 5.5, unitCost: 1.9, demand: 6, fried: true,
    franjas: f(0.3, 1.3, 0.9, 1.3), unlockCost: 70_000, fromBarrio: 0, recipeBase: 210_000, sprite: 'serranito',
    blurb: 'Lomo, jamón, pimiento frito y mollete. Patrimonio inmaterial del bocadillo.',
  },
  {
    id: 'papas', name: 'Papas aliñás', kind: 'tapa', price: 3, unitCost: 0.7, demand: 5,
    franjas: f(0.05, 1.5, 0.9, 0.9), unlockCost: 200_000, fromBarrio: 0, recipeBase: 600_000, sprite: 'papas',
    blurb: 'Con su cebollita y su perejil. Plato frío pa’l calor que no perdona.',
  },
  {
    id: 'pavias', name: 'Pavías de bacalao', kind: 'tapa', price: 4.2, unitCost: 1.35, demand: 5, fried: true,
    franjas: f(0.05, 1.3, 0.8, 1.2), unlockCost: 1_000_000, fromBarrio: 0, recipeBase: 3_000_000, sprite: 'pavias',
    blurb: 'Soldaditos de Pavía: bacalao rebozao con su tira de pimiento. Cuaresma en estado puro.',
  },
  {
    id: 'carrillada', name: 'Carrillada', kind: 'tapa', price: 5, unitCost: 1.7, demand: 5,
    franjas: f(0.05, 1.5, 0.6, 1.1), unlockCost: 3_500_000, fromBarrio: 0, recipeBase: 10_500_000, sprite: 'carrillada',
    blurb: 'Al vino tinto, cucharita y pan. Se deshace como un plan de negocio de Brunchify.',
  },
  {
    id: 'solomillo', name: 'Solomillo al whisky', kind: 'tapa', price: 6.5, unitCost: 2.3, demand: 6,
    franjas: f(0.05, 1.3, 0.7, 1.4), unlockCost: 12_000_000, fromBarrio: 0, recipeBase: 36_000_000, sprite: 'solomillo',
    blurb: 'El cocinero dice que el whisky se evapora. El cocinero miente.',
  },
  {
    id: 'pescaito', name: 'Pescaíto frito', kind: 'tapa', price: 6, unitCost: 2.1, demand: 6, fried: true,
    franjas: f(0.05, 1.4, 0.8, 1.3), unlockCost: 25_000, fromBarrio: 1, recipeBase: 75_000, sprite: 'pescaito',
    blurb: 'Adobo, chocos y puntillitas en papelón. De Triana, que se nota en la harina.',
  },
  {
    id: 'tortillitas', name: 'Tortillitas de camarones', kind: 'tapa', price: 4.5, unitCost: 1.4, demand: 5, fried: true,
    franjas: f(0.05, 1.3, 1.0, 1.2), unlockCost: 120_000, fromBarrio: 1, recipeBase: 360_000, sprite: 'tortillitas',
    blurb: 'Finas como papel de fumar. Crujen tanto que las oyen en la otra orilla.',
  },
  {
    id: 'torrijas', name: 'Torrijas', kind: 'tapa', price: 3, unitCost: 0.7, demand: 6, seasonal: [3, 4, 5, 6],
    franjas: f(0.8, 0.4, 2.2, 0.6), unlockCost: 60_000, fromBarrio: 2, recipeBase: 180_000, sprite: 'torrijas',
    blurb: 'Pan, leche, miel y fe. Fuera de Cuaresma es pecao.',
  },
  {
    id: 'mantecados', name: 'Mantecados de Estepa', kind: 'tapa', price: 2.5, unitCost: 0.6, demand: 6, seasonal: [22, 23],
    franjas: f(1.6, 0.6, 1.8, 0.5), unlockCost: 2_000, fromBarrio: 0, recipeBase: 6_000, sprite: 'mantecados',
    blurb: 'Con su papelito y apretaditos antes de abrirlos, como manda Estepa. Se deshacen en la boca y en la camisa.',
  },
  // ───── Especial: solo con guiris y si la pones en carta ─────
  {
    id: 'paella', name: 'Paella de sobre', kind: 'tapa', price: 12, unitCost: 2, demand: 14, special: true,
    franjas: f(0.3, 1.4, 1.6, 1.2), unlockCost: 0, fromBarrio: 5, recipeBase: 1e99, sprite: 'paella',
    blurb: 'Amarilla como un chaleco reflectante. Los guiris la adoran. Tu abuelo se revuelve en su tumba.',
  },
];

export const PRODUCT_IDS = PRODUCTS.map((p) => p.id);
/** Los productos de la carta (los de la Libreta). */
export const CARTA_IDS = PRODUCTS.filter((p) => !p.special).map((p) => p.id);
export const PRODUCT_MAP = Object.fromEntries(PRODUCTS.map((p) => [p.id, p])) as Record<ProductId, ProductDef>;
export const STARTING_PRODUCTS: ProductId[] = ['cortaita', 'cafe'];

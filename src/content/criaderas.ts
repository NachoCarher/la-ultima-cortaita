import type { CriaderaDef } from '../engine/types';

// Árbol permanente que se compra con Solera. Cada fila es una "criadera":
// como en las bodegas de Jerez, lo viejo se mezcla con lo nuevo.
export const CRIADERAS: CriaderaDef[] = [
  // 1ª criadera
  { id: 'barril', tier: 1, name: 'Barril de la casa', cost: 1, growth: 1.6, maxLevel: 40,
    blurb: '+25 % a todos los ingresos por nivel (2 niveles: +50 %).' },
  { id: 'lata', tier: 1, name: 'La lata de las propinas', cost: 1, growth: 2, maxLevel: 12,
    blurb: 'Empiezas cada traspaso con más caja (×4 por nivel).' },
  { id: 'siesta', tier: 1, name: 'Siesta reparadora', cost: 2, growth: 1.8, maxLevel: 8,
    blurb: '+1 h de progreso offline por nivel (máx. 16 h).' },
  { id: 'pulso', tier: 1, name: 'Pulso de tirador', cost: 2, growth: 2, maxLevel: 6,
    blurb: 'Franja de la cortaita de libro más ancha y +50 % de premio por tiro, por nivel.' },
  // 2ª criadera
  { id: 'recetario', tier: 2, name: 'Recetario de la abuela', cost: 8, growth: 2.2, maxLevel: 5,
    blurb: 'Conservas un 10 % de los niveles de receta al traspasar, por nivel.' },
  { id: 'carta', tier: 2, name: 'La carta de siempre', cost: 12, growth: 1, maxLevel: 1,
    blurb: 'Los productos desbloqueados se quedan en la carta al traspasar.' },
  { id: 'encargadoFijo', tier: 2, name: 'Encargado de toda la vida', cost: 15, growth: 1, maxLevel: 1,
    blurb: 'El encargado viene contigo a cada barrio desde el primer día.' },
  { id: 'aceiteGranel', tier: 2, name: 'Aceite a granel', cost: 10, growth: 1, maxLevel: 1,
    blurb: 'El aceite de la freidora se cambia solo cuando hace falta.' },
  { id: 'gabinete', tier: 2, name: 'Gabinete de prensa', cost: 20, growth: 2.5, maxLevel: 4,
    blurb: 'Las campañas de Brunchify pegan un 20 % menos por nivel. Desde el nivel 1 contraprograma solo al empezar la campaña, si hay caja.' },
  // 3ª criadera
  { id: 'fieles', tier: 3, name: 'Clientela fiel', cost: 40, growth: 1.7, maxLevel: 30,
    blurb: '+20 % de clientes por nivel (2 niveles: +40 %).' },
  { id: 'manoSanto', tier: 3, name: 'Mano de santo', cost: 40, growth: 1.7, maxLevel: 30,
    blurb: '+15 % de capacidad de aforo, barra, cocina y sala por nivel (2 niveles: +30 %).' },
  { id: 'fama', tier: 3, name: 'Fama de barrio', cost: 60, growth: 2, maxLevel: 8,
    blurb: '+0,25 estrellas al objetivo de reputación por nivel.' },
  { id: 'abono', tier: 3, name: 'Abono del abuelo', cost: 50, growth: 2, maxLevel: 3,
    blurb: 'Los huertos crecen el doble de rápido por nivel.' },
  { id: 'paellaBuena', tier: 3, name: 'Paella de verdad (de Valencia)', cost: 50, growth: 2, maxLevel: 3,
    blurb: 'La paella resta un 30 % menos de autenticidad por nivel. El valenciano que la hace no habla con nadie.' },
  // 4ª criadera
  { id: 'bodega', tier: 4, name: 'Bodega en la Cartuja', cost: 250, growth: 1.9, maxLevel: 20,
    blurb: '+20 % de Solera al traspasar por nivel.' },
  { id: 'costalero', tier: 4, name: 'Manos de costalero', cost: 200, growth: 1.8, maxLevel: 20,
    blurb: 'Mejoras, recetas y poner en carta, un 8 % más baratos por nivel.' },
  { id: 'tirador', tier: 4, name: 'El tirador del abuelo', cost: 400, growth: 1, maxLevel: 1,
    blurb: 'El Grifo con temporizador tira cortaitas de libro, no solo buenas.' },
];

export const CRIADERA_MAP = Object.fromEntries(CRIADERAS.map((c) => [c.id, c])) as Record<string, CriaderaDef>;

export const TIER_LABEL: Record<number, string> = {
  1: '1ª criadera',
  2: '2ª criadera',
  3: '3ª criadera',
  4: '4ª criadera · la madre',
};

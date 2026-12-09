import { dec, fmt, mult, pct } from '../engine/format';
import type { CriaderaDef } from '../engine/types';

// Árbol permanente que se compra con Solera. Cada fila es una "criadera":
// como en las bodegas de Jerez, lo viejo se mezcla con lo nuevo.
//
// `per` es el número que usa el motor (mods, prestige, twists…) y los textos se escriben a partir de él:
// si se rebalancea una criadera, su explicación cambia sola. Según la criadera, `per` se suma por nivel
// (barril: +0,25 de ingresos) o se multiplica por nivel (lata ×4, abono ×2, costalero ×0,92); cada uso del
// motor lo dice. Es lo único de `content/` que tira de `engine/format`, que no importa nada (sin ciclos).

/** Criadera con niveles: `per` por nivel, `does` dice qué hace y `effect(n)` lo que da con n niveles. */
function leveled(c: Omit<CriaderaDef, 'blurb' | 'effect'>, does: (per: number) => string, effect: (n: number, per: number) => string): CriaderaDef {
  return { ...c, blurb: does(c.per), effect: (n) => effect(n, c.per) };
}

export const CRIADERAS: CriaderaDef[] = [
  // 1ª criadera
  leveled(
    { id: 'barril', tier: 1, name: 'Barril de la casa', cost: 1, growth: 1.12, maxLevel: 40, per: 0.25 },
    (p) => `+${pct(p)} a todos los ingresos por nivel.`,
    (n, p) => `+${pct(p * n)} de ingresos`,
  ),
  leveled(
    { id: 'lata', tier: 1, name: 'La lata de las propinas', cost: 1, growth: 1.25, maxLevel: 12, per: 4 },
    (p) => `Empiezas cada traspaso con más caja: ×${fmt(p)} por nivel.`,
    (n, p) => `caja inicial ${mult(Math.pow(p, n))}`,
  ),
  leveled(
    { id: 'siesta', tier: 1, name: 'Siesta reparadora', cost: 1, growth: 1.35, maxLevel: 8, per: 1 },
    (p) => `El bar sigue abierto ${fmt(p)} h más con la pestaña cerrada, por nivel.`,
    (n, p) => `+${fmt(p * n)} h sin conexión`,
  ),
  leveled(
    { id: 'pulso', tier: 1, name: 'Pulso de tirador', cost: 1, growth: 1.3, maxLevel: 6, per: 0.5 },
    (p) => `Franjas de libro y de propina más anchas y +${pct(p)} de premio por tiro, por nivel.`,
    (n, p) => `+${pct(p * n)} de premio por tiro`,
  ),
  // 2ª criadera
  leveled(
    { id: 'recetario', tier: 2, name: 'Recetario de la abuela', cost: 2, growth: 1.35, maxLevel: 5, per: 0.1 },
    (p) => `Al traspasar conservas un ${pct(p)} de los niveles de receta, por nivel.`,
    (n, p) => `conservas el ${pct(p * n)} de las recetas`,
  ),
  { id: 'carta', tier: 2, name: 'La carta de siempre', cost: 3, growth: 1, maxLevel: 1, per: 0,
    blurb: 'Los productos desbloqueados se quedan en la carta al traspasar.' },
  { id: 'encargadoFijo', tier: 2, name: 'Encargado de toda la vida', cost: 3, growth: 1, maxLevel: 1, per: 0,
    blurb: 'El encargado viene contigo a cada barrio desde el primer día.' },
  leveled(
    { id: 'aceiteGranel', tier: 2, name: 'Aceite a granel', cost: 2, growth: 1, maxLevel: 1, per: 0.4 },
    (p) => `Compras el aceite de la freidora por bidones: cambiarlo cuesta un ${pct(p)} menos.`,
    (n, p) => `cambiar el aceite cuesta un ${pct(Math.min(1, p * n))} menos`,
  ),
  leveled(
    { id: 'gabinete', tier: 2, name: 'Gabinete de prensa', cost: 2, growth: 1.35, maxLevel: 4, per: 0.2 },
    (p) => `Las campañas de Brunchify pegan un ${pct(p)} menos por nivel. Desde el nivel 1 contraprograma solo al empezar la campaña, si hay caja.`,
    (n, p) => `campañas un ${pct(Math.min(1, p * n))} más flojas`,
  ),
  // 3ª criadera
  leveled(
    { id: 'fieles', tier: 3, name: 'Clientela fiel', cost: 3, growth: 1.1, maxLevel: 30, per: 0.2 },
    (p) => `+${pct(p)} de clientes por nivel.`,
    (n, p) => `+${pct(p * n)} de clientes`,
  ),
  leveled(
    { id: 'manoSanto', tier: 3, name: 'Mano de santo', cost: 3, growth: 1.1, maxLevel: 30, per: 0.15 },
    (p) => `+${pct(p)} de capacidad de aforo, barra, cocina y sala por nivel.`,
    (n, p) => `+${pct(p * n)} de capacidad`,
  ),
  leveled(
    { id: 'fama', tier: 3, name: 'Fama de barrio', cost: 3, growth: 1.15, maxLevel: 8, per: 0.25 },
    (p) => `+${dec(p)} estrellas al objetivo de reputación por nivel.`,
    (n, p) => `+${dec(p * n)} estrellas de objetivo`,
  ),
  leveled(
    { id: 'abono', tier: 3, name: 'Abono del abuelo', cost: 3, growth: 1.3, maxLevel: 3, per: 2 },
    (p) => `Los huertos crecen ${p === 2 ? 'el doble de rápido' : `${mult(p)} más rápido`} por nivel.`,
    (n, p) => `los huertos tardan 1/${fmt(Math.pow(p, n))} del tiempo`,
  ),
  leveled(
    { id: 'paellaBuena', tier: 3, name: 'Paella de verdad (de Valencia)', cost: 3, growth: 1.3, maxLevel: 3, per: 0.3 },
    (p) => `La paella resta un ${pct(p)} menos de autenticidad por nivel. El valenciano que la hace no habla con nadie.`,
    (n, p) => `la paella resta un ${pct(Math.min(1, p * n))} menos`,
  ),
  // 4ª criadera
  leveled(
    { id: 'bodega', tier: 4, name: 'Bodega en la Cartuja', cost: 5, growth: 1.09, maxLevel: 20, per: 0.2 },
    (p) => `+${pct(p)} de Solera al traspasar por nivel.`,
    (n, p) => `+${pct(p * n)} de Solera al traspasar`,
  ),
  leveled(
    { id: 'costalero', tier: 4, name: 'Manos de costalero', cost: 4, growth: 1.08, maxLevel: 20, per: 0.92 },
    (p) => `Mejoras, recetas y poner en carta, un ${pct(1 - p)} más baratos por nivel (se acumula).`,
    (n, p) => `un ${pct(1 - Math.pow(p, n))} más barato`,
  ),
  { id: 'tirador', tier: 4, name: 'El tirador del abuelo', cost: 5, growth: 1, maxLevel: 1, per: 0,
    blurb: 'El Grifo con temporizador tira cortaitas de libro, no solo buenas.' },
];

export const CRIADERA_MAP = Object.fromEntries(CRIADERAS.map((c) => [c.id, c])) as Record<string, CriaderaDef>;

export const TIER_LABEL: Record<number, string> = {
  1: '1ª criadera',
  2: '2ª criadera',
  3: '3ª criadera',
  4: '4ª criadera · la madre',
};

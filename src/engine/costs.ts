import { MILESTONE_MULT, MILESTONE_STEP, MILESTONES } from '../content/upgrades';

/** Coste de comprar n niveles a partir de `level` con curva geométrica. */
export function seriesCost(base: number, growth: number, level: number, n: number): number {
  if (n <= 0) return 0;
  if (growth === 1) return base * n;
  return (base * Math.pow(growth, level) * (Math.pow(growth, n) - 1)) / (growth - 1);
}

/** Cuántos niveles se pueden comprar con `cash`. */
export function maxAffordable(base: number, growth: number, level: number, cash: number, cap = Infinity): number {
  if (cash <= 0) return 0;
  let n: number;
  if (growth === 1) n = Math.floor(cash / base);
  else {
    const first = base * Math.pow(growth, level);
    n = Math.floor(Math.log((cash * (growth - 1)) / first + 1) / Math.log(growth));
  }
  n = Math.max(0, Math.min(n, cap));
  // corrección de coma flotante
  while (n > 0 && seriesCost(base, growth, level, n) > cash * (1 + 1e-9)) n--;
  return n;
}

/** Número de hitos alcanzados en un nivel. */
export function milestonesAt(level: number): number {
  let m = 0;
  for (const t of MILESTONES) if (level >= t) m++;
  const last = MILESTONES[MILESTONES.length - 1];
  if (level >= last + MILESTONE_STEP) m += Math.floor((level - last) / MILESTONE_STEP);
  return m;
}

export function nextMilestone(level: number): number {
  for (const t of MILESTONES) if (level < t) return t;
  return Math.floor(level / MILESTONE_STEP) * MILESTONE_STEP + MILESTONE_STEP;
}

/** Cuánto más se pide un producto por cada nivel de receta, y el tope de ese extra. */
export const RECIPE_DEMAND_PER_LEVEL = 0.02;
export const RECIPE_DEMAND_CAP = 2;

/** Cuánto más se pide un producto por su receta (no salta en los hitos). */
export function recipeDemand(level: number): number {
  return 1 + Math.min(RECIPE_DEMAND_CAP, RECIPE_DEMAND_PER_LEVEL * level);
}

/** Multiplicador de una receta sobre el precio y el coste del género: lineal + saltos por hito. */
export function recipeMult(level: number): number {
  return (1 + 0.15 * level) * Math.pow(MILESTONE_MULT, milestonesAt(level));
}

/** Aporte de una mejora aditiva: nivel × aporte × MILESTONE_MULT^hitos. */
export function additiveAt(level: number, perLevel: number): number {
  return level * perLevel * Math.pow(MILESTONE_MULT, milestonesAt(level));
}

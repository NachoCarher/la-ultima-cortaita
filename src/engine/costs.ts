import { MILESTONE_MULT, MILESTONES } from '../content/upgrades';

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
  if (level >= 1100) m += Math.floor((level - 1000) / 100);
  return m;
}

export function nextMilestone(level: number): number {
  for (const t of MILESTONES) if (level < t) return t;
  return Math.floor(level / 100) * 100 + 100;
}

/** Multiplicador de una receta: lineal + saltos por hito. */
export function recipeMult(level: number): number {
  return (1 + 0.15 * level) * Math.pow(MILESTONE_MULT, milestonesAt(level));
}

/** Aporte de una mejora aditiva: nivel × aporte × MILESTONE_MULT^hitos. */
export function additiveAt(level: number, perLevel: number): number {
  return level * perLevel * Math.pow(MILESTONE_MULT, milestonesAt(level));
}

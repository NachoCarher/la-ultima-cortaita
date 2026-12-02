import { ACHIEVEMENTS } from '../content/achievements';
import { BARRIOS } from '../content/barrios';
import { PARROQUIANOS } from '../content/parroquianos';
import { CARTA_IDS } from '../content/products';
import type { GameState } from './types';

export interface Libreta {
  barrios: [number, number];
  products: [number, number];
  parroquianos: [number, number];
  achievements: [number, number];
  done: number;
  total: number;
  pct: number;
}

export function libreta(s: GameState): Libreta {
  const barrios: [number, number] = [s.libreta.barrios.filter(Boolean).length, BARRIOS.length];
  const products: [number, number] = [CARTA_IDS.filter((id) => s.libreta.products[id]).length, CARTA_IDS.length];
  const parroquianos: [number, number] = [PARROQUIANOS.filter((p) => s.parroquianos[p.id] !== undefined).length, PARROQUIANOS.length];
  const achievements: [number, number] = [ACHIEVEMENTS.filter((a) => s.achievements[a.id] !== undefined).length, ACHIEVEMENTS.length];
  const done = barrios[0] + products[0] + parroquianos[0] + achievements[0];
  const total = barrios[1] + products[1] + parroquianos[1] + achievements[1];
  return { barrios, products, parroquianos, achievements, done, total, pct: done / total };
}

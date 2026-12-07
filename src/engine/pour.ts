// Tirar una cortaita: mantener pulsado, soltar con dos deos de espuma.
import type { Mods } from './mods';
import type { Flows, GameEvent, GameState, PourQuality } from './types';
import { crl } from './util';

export const POUR_COOLDOWN = 1; // s: lo que tarda el vaso en volver del lavavajillas
export const POUR_TARGET = 0.82; // punto exacto de llenado
export const POUR_GOOD = 0.11; // ± para una cortaita "buena"

export function perfectHalfWidth(s: GameState) {
  return 0.035 + 0.012 * crl(s, 'pulso');
}

export function scorePour(s: GameState, fill: number): PourQuality {
  const d = fill - POUR_TARGET;
  if (Math.abs(d) <= perfectHalfWidth(s)) return 'perfecta';
  if (Math.abs(d) <= POUR_GOOD) return 'buena';
  return d < 0 ? 'corta' : 'pasada';
}

const QUALITY_MULT: Record<PourQuality, number> = { perfecta: 1, buena: 0.45, corta: 0.15, pasada: 0.08 };

export function pourReward(s: GameState, flows: Flows, m: Mods, q: PourQuality) {
  const base = Math.max(1, flows.revenue * 2);
  return base * QUALITY_MULT[q] * m.pourBonus * (1 + 0.04 * Math.min(s.pour.streak, 25));
}

export function applyPour(s: GameState, flows: Flows, m: Mods, q: PourQuality, manual: boolean, events: GameEvent[]) {
  const amount = pourReward(s, flows, m, q);
  s.cash += amount;
  s.runEarned += amount;
  s.totalEarned += amount;
  if (manual) {
    s.stats.pours++;
    s.pour.readyAt = s.time + POUR_COOLDOWN;
  }
  if (q === 'perfecta') {
    s.pour.streak++;
    s.stats.perfectPours++;
    s.stats.bestStreak = Math.max(s.stats.bestStreak, s.pour.streak);
    s.pour.buffPct = Math.min(0.25, 0.01 * s.pour.streak);
    s.pour.buffUntil = s.time + 60;
  } else if (q !== 'buena') {
    s.pour.streak = 0;
  }
  s.stats.sold.cortaita = (s.stats.sold.cortaita ?? 0) + 1;
  events.push({ type: 'pour', quality: q, amount, streak: s.pour.streak });
  return amount;
}

/** Cortaitas de libro tras las que ya se sabe tirar: el botón se va y se tira manteniendo el vaso. */
export const DE_LIBRO_PARA_VASO = 3;

/** ¿Se enseña el botón «Mantén pa’ tirar»? Hasta aprender, o si el jugador lo quiere en Ajustes. */
export const conBotonGrifo = (s: GameState) => s.settings.botonGrifo || s.stats.perfectPours < DE_LIBRO_PARA_VASO;

/** Marca en `uiSeen`: Er Manolo ya ha contado que se tira con el vaso. */
export const VASO_VISTO = 'grifo-vaso';

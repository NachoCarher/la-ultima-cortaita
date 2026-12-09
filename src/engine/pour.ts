// Tirar una cortaita: mantener pulsado y soltar con dos deos de espuma.
// Después, deslizarla por la barra y frenarla delante del cliente.
import type { Mods } from './mods';
import { rand } from './rng';
import type { Flows, GameEvent, GameState, PourQuality, SlideQuality } from './types';
import { crl } from './util';

export const POUR_COOLDOWN = 1; // s: lo que tarda el vaso en volver del lavavajillas
/** franja de la primera cortaita (la del tutorial); después cambia en cada tirada */
export const POUR_TARGET = 0.82;
export const TARGET_MIN = 0.65;
export const TARGET_MAX = 0.9;
export const POUR_GOOD = 0.11; // ± para una cortaita "buena"
/** ± de la franja de libro, y lo que la ensancha cada nivel de la criadera «pulso» */
export const PERFECT_BASE = 0.025;
export const PERFECT_PULSO = 0.012;

export function perfectHalfWidth(s: GameState) {
  return PERFECT_BASE + PERFECT_PULSO * crl(s, 'pulso');
}

/** La primera cortaita va sola a Er Manolo; desde la segunda se desliza y el grifo va a ritmo desigual. */
export function deslizaActivo(s: GameState) {
  return s.stats.pours >= 1;
}

// ── Llenado ──
export const FILL_TIME = 1.35; // s hasta llenar el vaso
export const MAX_FILL = 1.12;

/** Nivel del vaso a los `sec` segundos de abrir el grifo. Desigual: empieza despacio y acelera al final. */
export function llenadoAt(sec: number, desigual: boolean) {
  const u = Math.max(0, sec) / FILL_TIME;
  return Math.min(MAX_FILL, desigual ? 0.7 * u + 0.3 * u * u * u : u);
}

export function scorePour(s: GameState, fill: number): PourQuality {
  const d = fill - s.pour.target;
  if (Math.abs(d) <= perfectHalfWidth(s)) return 'perfecta';
  if (Math.abs(d) <= POUR_GOOD) return 'buena';
  return d < 0 ? 'corta' : 'pasada';
}

// ── Deslizar ──
/** s que tarda el vaso en recorrer la barra entera si nadie lo frena */
export const SLIDE_TIME = 1.3;
/** ± de la zona de propina delante del cliente (en fracción de la barra), y lo que suma cada nivel de «pulso» */
export const TIP_BASE = 0.06;
export const TIP_PULSO = 0.01;
export const TIP_MULT = 1.5;

export function tipHalfWidth(s: GameState) {
  return TIP_BASE + TIP_PULSO * crl(s, 'pulso');
}

/**
 * Dónde va el vaso (0 = el grifo, 1 = la punta de la barra) a los `sec` segundos de soltarlo.
 * Sale rápido y se va frenando, pero llega a la punta con algo de velocidad: si nadie lo para, se cae.
 */
export function slideAt(sec: number) {
  const u = Math.min(1, Math.max(0, sec) / SLIDE_TIME);
  return (2 * u - 0.7 * u * u) / 1.3;
}

/**
 * `stop`: dónde lo frenaste (null si no lo frenaste). `cliente`: dónde está el cliente.
 * Justo delante, propina; antes, el cliente estira el brazo; pasado, se cae y se rompe.
 */
export function scoreSlide(s: GameState, stop: number | null, cliente: number): SlideQuality {
  if (stop === null) return 'rota';
  const d = stop - cliente;
  if (Math.abs(d) <= tipHalfWidth(s)) return 'propina';
  return d < 0 ? 'normal' : 'rota';
}

const QUALITY_MULT: Record<PourQuality, number> = { perfecta: 1, buena: 0.45, corta: 0.15, pasada: 0.08 };
const SLIDE_MULT: Record<SlideQuality, number> = { propina: TIP_MULT, normal: 1, rota: 0 };

export function pourReward(s: GameState, flows: Flows, m: Mods, q: PourQuality, slide: SlideQuality = 'normal') {
  const base = Math.max(1, flows.revenue * 2);
  return base * QUALITY_MULT[q] * SLIDE_MULT[slide] * m.pourBonus * (1 + 0.04 * Math.min(s.pour.streak, 25));
}

export function applyPour(s: GameState, flows: Flows, m: Mods, q: PourQuality, manual: boolean, events: GameEvent[], slide: SlideQuality = 'normal') {
  const amount = pourReward(s, flows, m, q, slide);
  s.cash += amount;
  s.runEarned += amount;
  s.totalEarned += amount;
  if (manual) {
    s.stats.pours++;
    if (q === 'corta' || q === 'pasada') {
      s.stats.desperdiciadas++;
      s.stats.dineroDesperdiciado += Math.max(0, pourReward(s, flows, m, 'perfecta', slide) - amount);
    }
    s.pour.readyAt = s.time + POUR_COOLDOWN;
    // la próxima franja, en otro sitio
    s.pour.target = TARGET_MIN + rand(s) * (TARGET_MAX - TARGET_MIN);
  }
  if (slide === 'rota') {
    // el vaso en el suelo: no se cobra ni se vende, y la racha se queda a la mitad
    s.pour.streak = Math.floor(s.pour.streak / 2);
    s.stats.vasosRotos++;
  } else {
    if (q === 'perfecta') {
      s.pour.streak++;
      s.stats.perfectPours++;
      s.stats.bestStreak = Math.max(s.stats.bestStreak, s.pour.streak);
      s.pour.buffPct = Math.min(0.25, 0.01 * s.pour.streak);
      s.pour.buffUntil = s.time + 60;
    } else if (q !== 'buena') {
      s.pour.streak = 0;
    }
    if (slide === 'propina') s.stats.propinas++;
    s.stats.sold.cortaita = (s.stats.sold.cortaita ?? 0) + 1;
  }
  events.push({ type: 'pour', quality: q, amount, streak: s.pour.streak, slide });
  return amount;
}

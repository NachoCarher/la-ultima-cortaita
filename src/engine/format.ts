// Formato de números a la española, con escala larga:
// mil · millón (M) · mil millones (mil M) · billón (B = 10¹²) · trillón (T = 10¹⁸) · cuatrillón (C = 10²⁴)

const intFmt = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0, useGrouping: true });
const dec1 = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dec2 = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// es-ES no agrupa números de 4 cifras ("1234"); forzamos el punto de miles siempre.
function group(n: number): string {
  const s = intFmt.format(n);
  if (Math.abs(n) >= 1000 && Math.abs(n) < 10000 && !s.includes('.')) {
    const neg = n < 0 ? '-' : '';
    const a = String(Math.abs(Math.round(n)));
    return neg + a.slice(0, a.length - 3) + '.' + a.slice(-3);
  }
  return s;
}

const SCALES: [number, string][] = [
  [1e27, 'mil C'],
  [1e24, 'C'],
  [1e21, 'mil T'],
  [1e18, 'T'],
  [1e15, 'mil B'],
  [1e12, 'B'],
  [1e9, 'mil M'],
  [1e6, 'M'],
];

function scaled(n: number, value: number, unit: string): string {
  const v = n / value;
  const body = Math.abs(v) >= 100 ? group(Math.floor(v)) : Math.abs(v) >= 10 ? dec1.format(Math.floor(v * 10) / 10) : dec2.format(Math.floor(v * 100) / 100);
  return `${body} ${unit}`;
}

/** Número compacto: 999 · 12.430 · 1,25 M · 3,4 mil M · 7,1 B */
export function fmt(n: number, small = false): string {
  if (!Number.isFinite(n)) return '∞';
  const a = Math.abs(n);
  if (a >= 1e30) return n.toExponential(2).replace('.', ',').replace('e+', 'e');
  for (const [v, u] of SCALES) if (a >= v) return scaled(n, v, u);
  if (a >= 1000) return group(Math.floor(n));
  if (small) {
    if (a < 10) return dec2.format(n);
    if (a < 100) return dec1.format(n);
  }
  return group(Math.floor(n));
}

/** Como fmt, pero con más decimales para cantidades minúsculas (0,004). */
export function fmtFine(n: number): string {
  const a = Math.abs(n);
  if (a > 0 && a < 0.01) return n.toFixed(3).replace('.', ',');
  if (a > 0 && a < 0.1) return n.toFixed(3).replace('.', ',');
  return fmt(n, true);
}

export const money = (n: number) => `${fmt(n, true)} €`;

const cents = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dec3 = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

/**
 * Saldo de caja con precisión suficiente para verlo correr:
 * céntimos hasta el millón (12.430,57 €) y tres decimales en la escala (48,215 M €).
 */
export function moneyCaja(n: number): string {
  if (!Number.isFinite(n)) return '∞ €';
  const a = Math.abs(n);
  if (a >= 1e30) return `${fmt(n)} €`;
  for (const [v, u] of SCALES) {
    if (a >= v) {
      const x = Math.floor((n / v) * 1000) / 1000;
      return `${Math.abs(x) >= 100 ? group(Math.floor(x)) + ',' + dec3.format(x % 1).slice(2) : dec3.format(x)} ${u} €`;
    }
  }
  const c = Math.floor(n * 100) / 100;
  if (a >= 1000) return `${group(Math.floor(c))},${cents.format(c % 1).slice(2)} €`;
  return `${cents.format(c)} €`;
}
export const moneyInt = (n: number) => `${fmt(n)} €`;
export const rate = (n: number) => `${n >= 0 ? '+' : '−'}${fmt(Math.abs(n), true)} €/s`;
const factor2 = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 });
const factor1 = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
/** Multiplicador sin ceros de relleno: ×1,6 · ×1,24 · ×3 · ×26,2 · ×262. Desde 100, sin decimales y con la escala de `fmt`. */
/** Número corto sin ceros de relleno: 0,25 · 1,5 · 2. */
export const dec = (n: number) => factor2.format(n);
/** Porcentaje entero, redondeado (no truncado) y con miles agrupados: +462 % · +1.366.126 %. */
export const pctWhole = (x: number) => `${fmt(Math.round(x * 100))} %`;
export const mult = (n: number) => {
  const a = Math.abs(n);
  return `×${a >= 100 ? fmt(n) : a >= 10 ? factor1.format(n) : factor2.format(n)}`;
};
export const pct = (n: number, digits = 0) => `${(n * 100).toFixed(digits).replace('.', ',')} %`;
export const perMin = (n: number) => `${fmt(n, true)}/min`;
/** Beneficio extra de una compra: «+0,035 €/s», con decimales finos para las cifras pequeñas. */
export const rateFine = (n: number) => `+${fmtFine(n)} €/s`;

/** Reloj corto para cuentas atrás: «12:34» (o «1:02:03» con horas). */
export function reloj(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const mmss = `${String(m).padStart(h > 0 ? 2 : 1, '0')}:${String(s % 60).padStart(2, '0')}`;
  return h > 0 ? `${h}:${mmss}` : mmss;
}

/** Duración en una pieza, para listas estrechas: «12 s», «4 min», «3 h», «2 d». */
export function durationCorta(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  if (s < 60) return `${s} s`;
  if (s < 3600) return `${Math.floor(s / 60)} min`;
  if (s < 86400) return `${Math.floor(s / 3600)} h`;
  return `${Math.floor(s / 86400)} d`;
}

export function duration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h} h ${String(m).padStart(2, '0')} min`;
  if (m > 0) return `${m} min ${String(sec).padStart(2, '0')} s`;
  return `${sec} s`;
}

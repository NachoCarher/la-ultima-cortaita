// La «melodía» de la racha: cada cortaita de libro seguida sube una nota del modo frigio de Mi
// (el de la cadencia andaluza de la guitarra flamenca). Al completar la octava suena un rasgueo.
// Puro: sin Web Audio, para poder probarlo.

/** Mi3, la cuerda grave de la escala (Hz). */
export const MI3 = 164.81;

/** Grados del frigio dominante de Mi (Mi, Fa, Sol#, La, Si, Do, Re), en semitonos sobre la tónica. */
export const FRIGIO = [0, 1, 4, 5, 7, 8, 10] as const;

/** Notas por vuelta antes de volver abajo: dos octavas (de Mi3 a Re5). */
export const NOTAS_VUELTA = FRIGIO.length * 2;

export const semitono = (base: number, n: number) => base * Math.pow(2, n / 12);

/**
 * La nota de la racha `n` (1 = la primera de libro): sube grado a grado durante dos octavas y vuelve a empezar.
 * Devuelve la frecuencia y si toca rasgueo (cada octava completa: 7, 14, 21…).
 */
export function notaDeRacha(n: number): { hz: number; rasgueo: boolean } {
  const i = (Math.max(1, Math.floor(n)) - 1) % NOTAS_VUELTA;
  const octava = Math.floor(i / FRIGIO.length);
  const grado = FRIGIO[i % FRIGIO.length];
  return { hz: semitono(MI3, octava * 12 + grado), rasgueo: n > 0 && n % FRIGIO.length === 0 };
}

/** El acorde del rasgueo: Mi mayor (la «llegada» de la cadencia andaluza), de la sexta a la primera cuerda. */
export const ACORDE_MI = [82.41, 123.47, 164.81, 207.65, 246.94, 329.63];

/** Fa mayor en el primer traste: el paso previo del remate (Fa → Mi, el final de la cadencia andaluza). */
export const ACORDE_FA = [87.31, 130.81, 174.61, 220.0, 261.63, 349.23];

/** La menor (sin la sexta al aire: de la quinta a la primera, con el Mi grave de apoyo): el primer paso de la cadencia andaluza. */
export const ACORDE_LAM = [82.41, 110.0, 164.81, 220.0, 261.63, 329.63];

/** Sol mayor: el segundo paso (La m → Sol → Fa → Mi). */
export const ACORDE_SOL = [98.0, 123.47, 146.83, 196.0, 246.94, 392.0];

/** Nivel del bar según lo facturado en toda su historia (escala logarítmica). */
export function barLevel(totalEarned: number) {
  const x = 2 * Math.log10(1 + Math.max(0, totalEarned) / 20);
  const level = 1 + Math.floor(x);
  return { level, progress: x - Math.floor(x) };
}

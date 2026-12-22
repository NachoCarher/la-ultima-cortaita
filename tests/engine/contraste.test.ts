import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/index.css', 'utf8');

/** Los `--color-*` de un bloque de la hoja de estilos. */
function tokens(selector: string) {
  const desde = css.indexOf(`${selector} {`);
  if (desde < 0) throw new Error(`No está ${selector} en index.css`);
  const bloque = css.slice(desde, css.indexOf('\n}', desde));
  return Object.fromEntries([...bloque.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luz = (c: number[]) => {
  const [r, g, b] = c.map((x) => x / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** Contraste de WCAG entre dos colores. */
function contraste(a: number[], b: number[]) {
  const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
const mezcla = (a: string, b: string, t: number) => rgb(a).map((x, i) => x * t + rgb(b)[i] * (1 - t));

const os = tokens('@theme');
const TEXTOS = ['ink', 'ink-2', 'ink-3', 'ink-4', 'gold', 'gold-2', 'olive', 'bad', 'beer'];
const SOPORTES: Record<string, { t: Record<string, string>; fondos: string[] }> = {
  TabernaOS: { t: os, fondos: ['bg', 'bg-2', 'surface', 'surface-2', 'surface-3'] },
  pizarra: { t: { ...os, ...tokens('.pizarra') }, fondos: ['pizarra', 'bg-2', 'surface', 'surface-2', 'surface-3'] },
  comanda: { t: { ...os, ...tokens('.comanda') }, fondos: ['bg-2', 'surface', 'surface-2', 'surface-3'] },
};

describe('contraste de los textos (WCAG AA, 4,5:1)', () => {
  for (const [nombre, { t, fondos }] of Object.entries(SOPORTES)) {
    it(`${nombre}: cada color de texto se lee sobre cada fondo`, () => {
      const fallan = TEXTOS.flatMap((x) => fondos.map((f) => ({ par: `${x} sobre ${f}`, c: contraste(rgb(t[x]), rgb(t[f])) }))).filter((p) => p.c < 4.5);
      expect(fallan).toEqual([]);
    });

    it(`${nombre}: las chapas (Badge) se leen sobre su tinte`, () => {
      const fallan = ['gold', 'olive', 'bad']
        .map((x) => ({ par: x, c: contraste(rgb(t[x]), mezcla(t[`${x}-${x === 'bad' ? 2 : 3}`], t.surface, 0.4)) }))
        .filter((p) => p.c < 4.5);
      expect(fallan).toEqual([]);
    });
  }
});

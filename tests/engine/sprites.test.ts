import { describe, expect, it } from 'vitest';
import { PARROQUIANOS } from '../../src/content/parroquianos';
import { PRODUCTS } from '../../src/content/products';
import { UPGRADES } from '../../src/content/upgrades';
import { CROPS } from '../../src/engine/twists';
import { PALETTE } from '../../src/sprites/palette';
import { SPRITES } from '../../src/sprites/sprites';

describe('sprites', () => {
  it('son todos de 16×16 y usan colores de la paleta', () => {
    for (const [name, rows] of Object.entries(SPRITES)) {
      expect(rows.length, name).toBe(16);
      rows.forEach((r, i) => {
        expect(r.length, `${name} fila ${i}`).toBe(16);
        for (const ch of r) expect(ch === '.' || ch in PALETTE, `${name} fila ${i} "${ch}"`).toBe(true);
      });
    }
  });

  it('existe sprite para cada producto, mejora, parroquiano y cultivo', () => {
    const needed = [
      ...PRODUCTS.map((p) => p.sprite),
      ...UPGRADES.map((u) => u.sprite),
      ...PARROQUIANOS.map((p) => p.sprite),
      ...CROPS.map((c) => c.sprite),
    ];
    const missing = needed.filter((n) => !SPRITES[n]);
    expect(missing).toEqual([]);
  });
});

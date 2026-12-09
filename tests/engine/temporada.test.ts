import { describe, expect, it } from 'vitest';
import { quincenasHasta, seasonText, vuelveText } from '../../src/engine/calendar';
import { PRODUCTS } from '../../src/content/products';

describe('productos de temporada: aviso antes de comprar', () => {
  it('cuenta las quincenas que faltan, dando la vuelta al año', () => {
    expect(quincenasHasta([22, 23], 22)).toBe(0);
    expect(quincenasHasta([22, 23], 17)).toBe(5);
    expect(quincenasHasta([3, 4, 5, 6], 23)).toBe(4);
    expect(vuelveText([22, 23], 21)).toBe('en la próxima jornada');
    expect(vuelveText([22, 23], 17)).toBe('dentro de 5 jornadas');
  });

  it('todos los productos de temporada tienen su texto y vuelven en menos de un año', () => {
    for (const p of PRODUCTS.filter((p) => p.seasonal)) {
      expect(seasonText(p.seasonal!)).toMatch(/^solo (en|de) /);
      for (let q = 0; q < 24; q++) expect(quincenasHasta(p.seasonal!, q)).toBeLessThan(24);
    }
  });
});

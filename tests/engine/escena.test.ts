import { describe, expect, it } from 'vitest';
import { BARRIOS } from '../../src/content/barrios';
import { FRASES_COMPARTIR, FRASES_LIBERADO, shareQuote, shareText, shareTitle } from '../../src/content/compartir';
import { PARROQUIANOS } from '../../src/content/parroquianos';
import { barLevel } from '../../src/engine/level';
import { jamonesFor } from '../../src/scene/world';
import { Grid } from '../../src/scene/bake';
import { JAMON } from '../../src/scene/props';
import { NAZARENO, PIC_H, PIC_W } from '../../src/scene/pictures';
import { REGULAR_LOOK, regularFrame } from '../../src/scene/regulars';
import { SP } from '../../src/scene/pal';

describe('escena: jamones, cuadro cofrade y parroquianos', () => {
  it('cuelgan de 2 a 6 jamones según el nivel del bar', () => {
    expect(jamonesFor(barLevel(0).level)).toBe(2);
    expect(jamonesFor(6)).toBe(3);
    expect(jamonesFor(21)).toBe(6);
    expect(jamonesFor(99)).toBe(6);
    for (let l = 1; l < 40; l++) expect(jamonesFor(l + 1)).toBeGreaterThanOrEqual(jamonesFor(l));
  });

  it('el jamón y el nazareno usan solo colores de la paleta de la escena', () => {
    for (const rows of [JAMON, NAZARENO]) for (const r of rows) for (const ch of r) if (ch !== '.') expect(SP[ch], ch).toBeDefined();
    expect(NAZARENO).toHaveLength(PIC_H);
    for (const r of NAZARENO) expect(r).toHaveLength(PIC_W);
  });

  it('cada parroquiano tiene su caricatura, su frase y una animación que se nota', () => {
    for (const p of PARROQUIANOS) {
      const look = REGULAR_LOOK[p.id];
      expect(look, p.id).toBeDefined();
      expect(p.frase.length, p.id).toBeGreaterThan(5);
      expect(look.dur, p.id).toBeLessThan(look.every);
      const frames = new Set(Array.from({ length: 200 }, (_, i) => regularFrame(p.id, i * 0.1, 0)));
      expect(frames, p.id).toEqual(new Set([0, 1]));
    }
  });

  it('las caricaturas se dibujan dentro de la rejilla de 16 × 24', () => {
    for (const [id, look] of Object.entries(REGULAR_LOOK)) {
      for (const frame of [0, 1] as const)
        for (const drinking of [false, true]) {
          const g = new Grid(Array.from({ length: 24 }, () => '.'.repeat(16)));
          look.draw(g, { frame, drinking });
          const rows = g.rows();
          expect(rows, id).toHaveLength(24);
          for (const r of rows) expect(r, id).toHaveLength(16);
        }
    }
  });
});

describe('tarjeta para compartir', () => {
  it('dice el barrio y la jornada como la cuenta el juego (desde 1)', () => {
    const libre = { barrio: 1, j: 16, liberated: true };
    expect(shareTitle(libre)).toContain(BARRIOS[1].name);
    expect(shareText(libre)).toContain('jornada 17');
    expect(FRASES_LIBERADO).toContain(shareQuote(libre));
    const pulso = { barrio: 3, j: 4, liberated: false };
    expect(shareTitle(pulso)).toContain(BARRIOS[3].name);
    expect(FRASES_COMPARTIR).toContain(shareQuote(pulso));
  });

  it('las frases caben en la tarjeta (dos líneas como mucho)', () => {
    for (const f of [...FRASES_LIBERADO, ...FRASES_COMPARTIR]) expect(f.length, f).toBeLessThanOrEqual(90);
  });
});

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NOVEDADES } from '../../src/content/novedades';

const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };

describe('registro de versiones', () => {
  it('la versión de package.json tiene su entrada en CHANGELOG.md y es la primera de las Novedades', () => {
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(readFileSync('CHANGELOG.md', 'utf8')).toContain(`## [${version}]`);
    expect(NOVEDADES[0].version).toBe(version);
  });

  it('las Novedades van de la más nueva a la más vieja, con fecha y algo que contar', () => {
    const num = (v: string) => v.split('.').reduce((acc, x) => acc * 1000 + Number(x), 0);
    for (let i = 1; i < NOVEDADES.length; i++) expect(num(NOVEDADES[i - 1].version)).toBeGreaterThan(num(NOVEDADES[i].version));
    for (const n of NOVEDADES) {
      expect(n.fecha).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(n.cambios.length).toBeGreaterThan(0);
    }
  });
});

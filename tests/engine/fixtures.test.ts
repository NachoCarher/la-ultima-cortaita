import { describe, expect, it } from 'vitest';
import { FIXTURES } from '../../src/dev/fixtures';
import { calendar } from '../../src/engine/calendar';
import { FEATURES } from '../../src/engine/reveal';
import { deserialize, serialize } from '../../src/engine/save';
import { peek } from '../../src/engine/tick';
import type { GameState } from '../../src/engine/types';

// Las partidas de prueba se generan con el motor: si un cambio de contenido o de balance
// las rompe, que salte aquí y no al abrir ?debug en el móvil.
const built = new Map<string, GameState>();
const build = (id: string) => {
  if (!built.has(id)) built.set(id, FIXTURES.find((f) => f.id === id)!.build());
  return built.get(id)!;
};

describe('partidas de prueba', () => {
  for (const f of FIXTURES) {
    it(`«${f.name}» se genera, es coherente y sobrevive al guardado`, () => {
      const s = build(f.id);
      const { flows } = peek(s);
      expect(Number.isFinite(flows.profit)).toBe(true);
      expect(s.cash).toBeGreaterThanOrEqual(0);
      expect(s.products.cortaita.unlocked).toBe(true);
      if (f.id !== 'inicio') {
        expect(s.tutorial.done).toBe(true);
        for (const feat of FEATURES) expect(s.ui).toContain(feat);
      }
      const back = deserialize(serialize(s));
      expect(back.barrio).toBe(s.barrio);
      expect(back.upgrades).toEqual(s.upgrades);
    }, 20_000); // El Arenal hace miles de compras del Encargado al generarse: va justo con los 5 s por defecto
  }

  it('caen en el barrio, la quincena y la franja que prometen', () => {
    const at = (id: string) => {
      const s = build(id);
      const cal = calendar(s.time);
      return { barrio: s.barrio, season: s.season, franja: cal.franja, events: cal.events };
    };
    expect(at('triana')).toMatchObject({ barrio: 1, franja: 'noche' });
    expect(at('triana').events).toContain('caracoles');
    expect(build('triana').upgrades.freidora ?? 0).toBeGreaterThan(0);
    expect(at('arenal')).toMatchObject({ barrio: 8, franja: 'mediodia' });
    expect(at('arenal').events).toContain('feria');
    expect(at('temporada2')).toMatchObject({ barrio: 0, season: 1, franja: 'noche' });
    expect(at('temporada2').events).toContain('navidad');
  });
});

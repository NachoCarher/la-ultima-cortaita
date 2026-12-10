import { describe, expect, it } from 'vitest';
import { EMPUJONES } from '../../src/content/upgrades';
import { pourAction } from '../../src/engine/actions';
import { calendar } from '../../src/engine/calendar';
import { computeFlows } from '../../src/engine/economy';
import { estrellasDe, quedaResena, quejaTick, resenar, resenaTick } from '../../src/engine/empujones';
import { collectMods } from '../../src/engine/mods';
import { resetRun } from '../../src/engine/prestige';
import { createInitialState, migrate } from '../../src/engine/state';
import type { GameEvent, GameState } from '../../src/engine/types';

const R = EMPUJONES.resena;

function ctx(s: GameState) {
  const cal = calendar(s.time);
  const m = collectMods(s, cal);
  return { cal, m, f: computeFlows(s, m, cal) };
}

/** Deja a Vera grabando ahora mismo. */
function conVera(s: GameState) {
  s.empujones.resenas++;
  s.empujones.resena = { n: s.empujones.resenas, desde: s.time };
}

describe('«Lunch en mi barrio»: la reseña de Vera Filter', () => {
  it('llega de media una vez por jornada y es determinista', () => {
    const vueltas = (seed: number) => {
      const s = createInitialState();
      s.rng = seed;
      let n = 0;
      for (let t = 0; t < 10 * R.cada; t++) {
        const ev: GameEvent[] = [];
        resenaTick(s, 1, ev);
        if (ev.some((e) => e.type === 'resena' && e.fase === 'llega')) {
          n++;
          s.empujones.resena = null;
        }
        s.time++;
      }
      return n;
    };
    const n = vueltas(7);
    expect(n).toBeGreaterThan(4);
    expect(n).toBeLessThan(18);
    expect(vueltas(7)).toBe(n);
  });

  it('las estrellas: de libro 5, buena 4, y corta, pasada o rota 1', () => {
    expect(estrellasDe('perfecta', 'normal')).toBe(5);
    expect(estrellasDe('perfecta', 'propina')).toBe(5);
    expect(estrellasDe('buena', 'normal')).toBe(4);
    expect(estrellasDe('corta', 'propina')).toBe(1);
    expect(estrellasDe('pasada', 'normal')).toBe(1);
    expect(estrellasDe('perfecta', 'rota')).toBe(1);
  });

  it('5 ★ trae más clientes un rato; 1 ★ quita reputación; al acabar, nada', () => {
    const s = createInitialState();
    const base = ctx(s).m;
    conVera(s);
    expect(resenar(s, 'perfecta', 'normal', [])).toBe(5);
    expect(s.empujones.resena).toBeNull();
    expect(ctx(s).m.traffic).toBeCloseTo(base.traffic * (1 + R.clientes5));
    conVera(s);
    resenar(s, 'pasada', 'normal', []);
    expect(ctx(s).m.repBonus).toBeCloseTo(base.repBonus - R.rep1);
    s.time += R.dura + 1;
    expect(ctx(s).m.repBonus).toBeCloseTo(base.repBonus);
    expect(ctx(s).m.traffic).toBeCloseTo(base.traffic);
  });

  it('la cortaita que se le tira la reseña; si no llega en 30 s, se va sin reseñar y no pasa nada', () => {
    const s = createInitialState();
    s.stats.pours = 3; // ya se desliza
    conVera(s);
    const { m, f } = ctx(s);
    const ev: GameEvent[] = [];
    const r = pourAction(s, s.pour.target, f, m, ev, { stop: 0.5, cliente: 0.5, resena: true });
    expect(r?.estrellas).toBe(5);
    expect(ev).toContainEqual({ type: 'resena', fase: 'hecha', estrellas: 5 });
    conVera(s);
    s.time += R.esperar;
    expect(quedaResena(s)).toBe(0);
    const ev2: GameEvent[] = [];
    resenaTick(s, 1, ev2);
    expect(ev2).toEqual([{ type: 'resena', fase: 'caduca' }]);
    expect(s.empujones.resena).toBeNull();
    expect(s.empujones.resenaEfecto?.estrellas).toBe(5); // la de antes sigue, la caducada no deja nada
  });

  it('no coincide con una queja', () => {
    const s = createInitialState();
    s.empujones.queja = { n: 1, desde: s.time };
    for (let i = 0; i < 5 * R.cada; i++) resenaTick(s, 1, []);
    expect(s.empujones.resena).toBeNull();
    s.empujones.queja = null;
    conVera(s);
    const { f, cal } = ctx(s);
    const muchos = { ...f, arrivals: 100, lost: 50 };
    for (let i = 0; i < 2000; i++) quejaTick(s, muchos, cal, 1, []);
    expect(s.empujones.queja).toBeNull();
  });

  it('al traspasar, la visita se queda en el bar viejo; las partidas viejas no la tienen', () => {
    const s = createInitialState();
    conVera(s);
    s.empujones.resenaEfecto = { estrellas: 5, hasta: s.time + 100 };
    resetRun(s, s.barrio);
    expect(s.empujones.resena).toBeNull();
    expect(s.empujones.resenaEfecto).toBeNull();
    const viejo = JSON.parse(JSON.stringify(createInitialState()));
    delete viejo.empujones.resena;
    delete viejo.empujones.resenas;
    delete viejo.empujones.resenaEfecto;
    const m = migrate(viejo);
    expect([m.empujones.resena, m.empujones.resenas, m.empujones.resenaEfecto]).toEqual([null, 0, null]);
  });
});

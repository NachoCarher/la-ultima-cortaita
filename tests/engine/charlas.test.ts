import { describe, expect, it } from 'vitest';
import { traspaso } from '../../src/engine/prestige';
import { createInitialState } from '../../src/engine/state';
import { charlaId, charlaPendiente } from '../../src/ui/tutorial/charlas';

const hecha = (seed = 1) => {
  const s = createInitialState(seed);
  s.tutorial.done = true;
  s.seenBarrioIntro = 0;
  s.stats.pours = 1;
  return s;
};

describe('charlas de Er Manolo', () => {
  it('al contratar al Encargado explica qué hace, una sola vez por partida', () => {
    const s = hecha();
    expect(charlaPendiente(s)).toBeNull();
    s.upgrades.encargado = 1;
    expect(charlaPendiente(s)?.id).toBe('encargado');
    s.tutorial.tips.push(charlaId('encargado'));
    expect(charlaPendiente(s)).toBeNull();
    // con la criadera, el Encargado viene contratado tras el traspaso: no se repite
    s.criaderas.encargadoFijo = 1;
    s.liberated[0] = true;
    traspaso(s, []);
    expect(s.upgrades.encargado).toBe(1);
    expect(charlaPendiente(s)?.id).not.toBe('encargado');
  });

  it('no interrumpe el tutorial ni la bienvenida del barrio', () => {
    const s = hecha();
    s.upgrades.encargado = 1;
    s.tutorial.done = false;
    expect(charlaPendiente(s)).toBeNull();
    s.tutorial.done = true;
    s.seenBarrioIntro = -1;
    expect(charlaPendiente(s)).toBeNull();
  });
});

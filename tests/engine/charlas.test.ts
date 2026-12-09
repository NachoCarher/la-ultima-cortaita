import { describe, expect, it } from 'vitest';
import { traspaso } from '../../src/engine/prestige';
import { cuandoCompensa, multTraspaso, soleraGain, traspasoCompensa } from '../../src/engine/solera';
import { createInitialState } from '../../src/engine/state';
import { BARRIOS } from '../../src/content/barrios';
import { BARRIO_CHARLA, CHARLAS, charlaId, charlaPendiente } from '../../src/ui/tutorial/charlas';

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

  it('avisa cuando por fin compensa traspasar, con los umbrales de traspasoCompensa', () => {
    const s = hecha();
    s.ui.push('solera');
    s.soleraTotal = 30;
    const c = cuandoCompensa(s);
    s.runEarned = c.ganado * 0.99;
    expect(traspasoCompensa(s)).toBeNull();
    expect(charlaPendiente(s)).toBeNull();
    s.runEarned = c.ganado;
    expect(traspasoCompensa(s)).toBe('mucho');
    expect(soleraGain(s)).toBe(c.puntos);
    expect(multTraspaso(s)).toBeCloseTo(c.mult);
    expect(charlaPendiente(s)?.id).toBe('traspasar');
  });

  it('al llegar a Triana avisa una vez de los parroquianos y logros de cada barrio, y en ningún otro barrio', () => {
    expect(BARRIOS[BARRIO_CHARLA].id).toBe('triana');
    for (let b = 0; b < BARRIOS.length; b++) {
      const s = hecha();
      s.barrio = b;
      s.seenBarrioIntro = b * 100 + s.season;
      s.ui.push('libreta');
      expect(charlaPendiente(s)?.id === 'barrios').toBe(b === BARRIO_CHARLA);
    }
    const s = hecha();
    s.barrio = BARRIO_CHARLA;
    s.seenBarrioIntro = BARRIO_CHARLA * 100 + s.season;
    s.ui.push('libreta');
    s.tutorial.tips.push(charlaId('barrios'));
    expect(charlaPendiente(s)).toBeNull();
    // los textos salen del contenido, con el ejemplo de Curro y de la Madrugá
    const say = CHARLAS.find((c) => c.id === 'barrios')!.pasos.map((p) => p.say(s)).join(' ');
    expect(say).toContain('«Cambia el aceite 10 veces en Triana.»');
    expect(say).toContain('Toda la Madrugá abierto');
  });
});

import { describe, expect, it } from 'vitest';
import { revealFeatures, TUTO_FEATURE, TUTO_PASOS, type Feature } from '../../src/engine/reveal';
import { createInitialState, migrate } from '../../src/engine/state';
import { leidoId, STEPS } from '../../src/ui/tutorial/steps';
import { peek } from '../../src/engine/tick';

describe('tutorial por partes', () => {
  it('los pasos del motor y los de Er Manolo van en el mismo orden', () => {
    expect(STEPS.map((p) => p.id)).toEqual([...TUTO_PASOS]);
  });

  it('en una partida nueva, cada sección sale cuando el tutorial llega a su paso', () => {
    const s = createInitialState(1);
    expect(s.tutorial.v2).toBe(true);
    // mucho dinero ganado: con las reglas de siempre saldría casi todo
    s.totalEarned = 5000;
    s.stats.playTime = 900;
    revealFeatures(s, []);
    expect(s.ui).toEqual([]);
    for (const [i, paso] of TUTO_PASOS.entries()) {
      s.tutorial.step = i;
      revealFeatures(s, []);
      for (const [f, p] of Object.entries(TUTO_FEATURE) as [Feature, string][]) {
        expect(s.ui.includes(f), `${f} en el paso ${paso}`).toBe(TUTO_PASOS.indexOf(p as never) <= i);
      }
    }
    // lo que no tiene paso espera a que acabe el tutorial
    expect(s.ui).not.toContain('equipo');
    expect(s.ui).not.toContain('datos');
    s.tutorial.done = true;
    revealFeatures(s, []);
    expect(s.ui).toContain('equipo');
    expect(s.ui).toContain('datos');
  });

  it('lo que presenta Manolo no saca después la tarjeta de «Nueva sección»', () => {
    const s = createInitialState(1);
    s.tutorial.step = TUTO_PASOS.length - 1;
    revealFeatures(s, []);
    expect(s.uiSeen).toContain('calendario');
    expect(s.uiSeen).toContain('barrio');
    expect(s.uiSeen).not.toContain('reputacion');
  });

  it('las partidas de antes, también a mitad del tutorial, siguen con las reglas de siempre', () => {
    const vieja = createInitialState(2) as unknown as Record<string, unknown>;
    vieja.tutorial = { step: 2, done: false, tips: [] };
    const s = migrate(JSON.parse(JSON.stringify(vieja)));
    expect(s.tutorial.v2).toBe(false);
    s.totalEarned = 100;
    revealFeatures(s, []);
    expect(s.ui).toContain('mejoras');
    expect(s.ui).toContain('barrio');
    // y no se quedan atascadas en una comanda de leer
    const { flows } = peek(s);
    for (const p of STEPS.filter((x) => x.leer)) expect(p.done(s, flows), p.id).toBe(true);
  });

  it('una partida nueva guardada y cargada sigue con el tutorial por partes', () => {
    const s = migrate(JSON.parse(JSON.stringify(createInitialState(3))));
    expect(s.tutorial.v2).toBe(true);
  });

  it('las comandas de leer se cumplen con «Entendido»', () => {
    const s = createInitialState(4);
    const { flows } = peek(s);
    const objetivo = STEPS.find((p) => p.id === 'objetivo')!;
    expect(objetivo.done(s, flows)).toBe(false);
    s.tutorial.tips.push(leidoId('objetivo'));
    expect(objetivo.done(s, flows)).toBe(true);
  });
});

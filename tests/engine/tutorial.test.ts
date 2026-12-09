import { describe, expect, it } from 'vitest';
import { revealFeatures, TUTO_FEATURE, TUTO_FIN, TUTO_PASOS, type Feature } from '../../src/engine/reveal';
import { ayudaAlCuello } from '../../src/engine/autobuy';
import { createInitialState, migrate } from '../../src/engine/state';
import { leidoId, mejoraDelCuello, STEPS } from '../../src/ui/tutorial/steps';
import { peek, tick } from '../../src/engine/tick';
import { calendar } from '../../src/engine/calendar';
import { elegirGuion, finDeFranja, guionActivo, guionPendiente, GUION_MINIMO } from '../../src/engine/eventos';
import { collectMods } from '../../src/engine/mods';
import type { GameEvent } from '../../src/engine/types';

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
      s.tutorial.paso = paso;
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
    s.tutorial.paso = TUTO_PASOS[TUTO_PASOS.length - 1];
    revealFeatures(s, []);
    expect(s.uiSeen).toContain('calendario');
    expect(s.uiSeen).toContain('barrio');
    expect(s.uiSeen).not.toContain('reputacion');
  });

  it('las partidas de antes, también a mitad del tutorial, siguen con las reglas de siempre', () => {
    const vieja = createInitialState(2) as unknown as Record<string, unknown>;
    vieja.tutorial = { step: 2, done: false, tips: [] };
    vieja.version = 6;
    const s = migrate(JSON.parse(JSON.stringify(vieja)));
    expect(s.tutorial.v2).toBe(false);
    s.totalEarned = 100;
    revealFeatures(s, []);
    expect(s.ui).toContain('mejoras');
    expect(s.ui).toContain('barrio');
    // y no se quedan atascadas en una comanda de leer
    const { flows } = peek(s);
    for (const p of STEPS.filter((x) => x.modo === 'leer')) expect(p.done(s, flows), p.id).toBe(true);
  });

  it('una partida nueva guardada y cargada sigue con el tutorial por partes', () => {
    const s = migrate(JSON.parse(JSON.stringify(createInitialState(3))));
    expect(s.tutorial.v2).toBe(true);
  });

  it('las partidas a mitad del tutorial siguen en el paso equivalente (v6 guardaba el número)', () => {
    const conPaso = (step: number) => {
      const r = createInitialState(7) as unknown as Record<string, unknown>;
      r.tutorial = { step, done: false, tips: [], v2: true };
      r.version = 6;
      return migrate(JSON.parse(JSON.stringify(r))).tutorial;
    };
    expect(conPaso(4).paso).toBe('receta');
    // el cuello de antes va a la Tostá (si ya la tiene, se salta sola); la Sala, que ya no está, al calendario
    expect(conPaso(6).paso).toBe('tosta');
    expect(conPaso(7).paso).toBe('calendario');
    expect(conPaso(10).paso).toBe('evento');
    expect(conPaso(11).paso).toBe(TUTO_FIN);
    expect(conPaso(4)).not.toHaveProperty('step');
    expect(conPaso(4).v2).toBe(true);
  });

  it('solo bloquean las dos primeras cortaitas', () => {
    expect(STEPS.filter((p) => p.modo === 'bloquea').map((p) => p.id)).toEqual(['tirar', 'pasar']);
  });

  it('la comanda del cuello señala una mejora que quita lo que frena', () => {
    const s = createInitialState(8);
    s.stats.pours = 3;
    s.products.cortaita.recipe = 2;
    s.upgrades.fogones = 1;
    s.products.tosta.unlocked = true;
    s.tutorial.paso = 'cuello';
    const { flows, cal } = peek(s);
    const id = mejoraDelCuello(s, flows, cal)!;
    expect(id).toBeTruthy();
    expect(ayudaAlCuello(id, flows.limiter)).toBe(true);
    const cuello = STEPS.find((p) => p.id === 'cuello')!;
    expect(cuello.compra!(s, flows, cal)!.target).toBe(`[data-tuto="up-${id}"]`);
    s.cash = 0;
    expect(cuello.alcanza!(s, flows, cal)).toBe(false);
    s.cash = 1e9;
    expect(cuello.alcanza!(s, flows, cal)).toBe(true);
    expect(cuello.done(s, flows)).toBe(false);
    s.tutorial.tips.push(leidoId('cuello'));
    expect(cuello.done(s, flows)).toBe(true);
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

describe('evento con guion al acabar el tutorial', () => {
  const alEvento = (seed = 5) => {
    const s = createInitialState(seed);
    s.stats.pours = 1;
    s.tutorial.paso = 'evento';
    return s;
  };

  it('sale una sola vez, al llegar el tutorial a su paso', () => {
    const s = alEvento();
    const ev: GameEvent[] = tick(s, 1).events;
    expect(ev.filter((e) => e.type === 'eventoGuion')).toHaveLength(1);
    expect(guionPendiente(s)).toBe(true);
    const r = tick(s, 1);
    expect(r.events.filter((e) => e.type === 'eventoGuion')).toEqual([]);
    expect(elegirGuion(s, 'tele')).toBe(true);
    expect(elegirGuion(s, 'tapa')).toBe(false);
    expect(s.tutoEvento.opcion).toBe('tele');
  });

  it('dura hasta el final de la franja (y al menos dos minutos), da su efecto y avisa al acabar', () => {
    const s = alEvento();
    tick(s, 1);
    const antes = collectMods(s, calendar(s.time)).traffic;
    elegirGuion(s, 'tele');
    expect(s.tutoEvento.hasta).toBe(finDeFranja(s.time));
    expect(s.tutoEvento.hasta - s.time).toBeGreaterThanOrEqual(GUION_MINIMO);
    expect(collectMods(s, calendar(s.time)).traffic).toBeCloseTo(antes * 1.4);
    let salida = 0;
    while (s.time < s.tutoEvento.hasta + 5) salida += tick(s, 1).events.filter((e) => e.type === 'eventoGuion' && e.fase === 'salida').length;
    expect(salida).toBe(1);
    expect(guionActivo(s)).toBeNull();
    expect(collectMods(s, calendar(s.time)).traffic).not.toBeCloseTo(antes * 1.4);
  });

  it('al final de una franja, sigue en la siguiente', () => {
    const s = alEvento();
    s.time = finDeFranja(0) - 30;
    tick(s, 1);
    elegirGuion(s, 'tapa');
    expect(s.tutoEvento.hasta).toBe(finDeFranja(finDeFranja(0)));
  });

  it('no sale en partidas de antes ni si el tutorial ya acabó', () => {
    const vieja = createInitialState(6) as unknown as Record<string, unknown>;
    vieja.tutorial = { step: 0, done: false, tips: [] };
    vieja.version = 6;
    const s = migrate(JSON.parse(JSON.stringify(vieja)));
    s.tutorial.paso = 'evento';
    tick(s, 1);
    expect(s.tutoEvento.salio).toBe(false);
    expect(STEPS.find((p) => p.id === 'evento')!.done(s, peek(s).flows)).toBe(true);
    const hecha = alEvento();
    hecha.tutorial.done = true;
    tick(hecha, 1);
    expect(hecha.tutoEvento.salio).toBe(false);
  });
});

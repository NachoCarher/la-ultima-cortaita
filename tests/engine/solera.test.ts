import { describe, expect, it } from 'vitest';
import { MILESTONE_MULT, MILESTONES } from '../../src/content/upgrades';
import { buyUpgrade } from '../../src/engine/actions';
import { AUTO_CATS, bestCandidates } from '../../src/engine/autobuy';
import { milestonesAt, nextMilestone } from '../../src/engine/costs';
import { collectMods } from '../../src/engine/mods';
import { simulateOffline } from '../../src/engine/offline';
import { calendar } from '../../src/engine/calendar';
import { canTraspasar, earnedForSolera, soleraGain, traspaso } from '../../src/engine/prestige';
import {
  ATASCO_SIN_COMPRAR,
  PRIMERA_SOLERA,
  SOLERA_DECADA,
  SOLERA_POR_PUNTO,
  soleraDesdeAntigua,
  soleraMultAntigua,
  soleraMult,
  traspasoCompensa,
} from '../../src/engine/solera';
import { deserialize } from '../../src/engine/save';
import { createInitialState, SAVE_VERSION } from '../../src/engine/state';
import type { GameEvent } from '../../src/engine/types';

describe('Solera (fase 8)', () => {
  it('cada punto suma un 3,1 % compuesto y SOLERA_DECADA puntos son ×10', () => {
    expect(SOLERA_POR_PUNTO).toBeCloseTo(0.0312, 3);
    expect(soleraMult(0)).toBe(1);
    expect(soleraMult(SOLERA_DECADA)).toBeCloseTo(10, 9);
    expect(soleraMult(2 * SOLERA_DECADA)).toBeCloseTo(100, 6);
  });

  it('los ingresos se multiplican por la Solera criada', () => {
    const s = createInitialState();
    const base = collectMods(s, calendar(s.time)).income;
    s.soleraTotal = 75;
    expect(collectMods(s, calendar(s.time)).income / base).toBeCloseTo(10, 6);
  });

  it('earnedForSolera es lo inverso de soleraGain', () => {
    for (const total of [0, 7, 120, 540]) {
      const s = createInitialState();
      s.soleraTotal = total;
      for (const n of [1, 3, 10]) {
        s.runEarned = earnedForSolera(s, n) * 1.0001;
        expect(soleraGain(s)).toBe(n);
        s.runEarned = earnedForSolera(s, n) * 0.999;
        expect(soleraGain(s)).toBe(n - 1);
      }
    }
    const s = createInitialState();
    expect(earnedForSolera(s, 1)).toBeCloseTo(PRIMERA_SOLERA, 6);
  });

  it('traspasar muchas veces con poco no cría nada: lo que cuenta es lo que pesa la apertura', () => {
    const s = createInitialState();
    s.soleraTotal = 200;
    s.runEarned = earnedForSolera(createInitialState(), 5); // lo que al principio daba 5 puntos
    expect(soleraGain(s)).toBe(0);
    expect(canTraspasar(s)).toBe(false);
  });

  it('traspasar un barrio liberado cría al menos un punto', () => {
    const s = createInitialState();
    s.soleraTotal = 300;
    s.runEarned = 10;
    s.liberated[0] = true;
    expect(soleraGain(s)).toBe(1);
    const ev: GameEvent[] = [];
    expect(traspaso(s, ev)).toBe(true);
    expect(s.soleraTotal).toBe(301);
    expect(s.barrio).toBe(1);
  });

  it('avisa del atasco cuando llevas un rato sin comprar y traspasar ya se nota', () => {
    const s = createInitialState();
    s.soleraTotal = 100;
    s.runEarned = earnedForSolera(s, 5); // con 100 de Solera, 5 puntos pesan más de un 10 % de lo criado
    s.runTime = 5000;
    s.ultimaCompra = s.runTime - 60;
    expect(traspasoCompensa(s)).toBe(null);
    s.ultimaCompra = s.runTime - ATASCO_SIN_COMPRAR;
    expect(traspasoCompensa(s)).toBe('atasco');
    s.runEarned = earnedForSolera(s, 40);
    expect(traspasoCompensa(s)).toBe('mucho');
    s.liberated[s.barrio] = true;
    expect(traspasoCompensa(s)).toBe('liberado');
  });

  it('el rato sin conexión no cuenta como atasco: a la vuelta hay caja para comprar', () => {
    const s = createInitialState();
    s.soleraTotal = 100;
    s.runEarned = earnedForSolera(s, 5);
    simulateOffline(s, 2 * ATASCO_SIN_COMPRAR);
    expect(s.ultimaCompra).toBe(s.runTime);
    expect(traspasoCompensa(s)).not.toBe('atasco');
  });

  it('comprar apunta la hora de la compra y traspasar la pone a cero', () => {
    const s = createInitialState();
    s.cash = 1e6;
    s.runTime = 1234;
    expect(buyUpgrade(s, 'grifos', 1, [])).toBe(true);
    expect(s.ultimaCompra).toBe(1234);
    s.liberated[0] = true;
    traspaso(s, []);
    expect(s.ultimaCompra).toBe(0);
  });
});

describe('migración a la Solera nueva (v5)', () => {
  it('convierte la Solera antigua en proporción a la temporada, sin dejar a nadie más flojo, y avisa una vez', () => {
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(5);
    const antes = 570_053;
    const despues = soleraDesdeAntigua(antes);
    // el final de la temporada 1 de antes queda en el de ahora (546 puntos, medido con el simulador)
    expect(despues).toBe(546);
    // y la conversión no hace a nadie más flojo de lo que era
    for (const a of [10, 600, 6_000, 60_000]) expect(soleraMult(soleraDesdeAntigua(a) + 1)).toBeGreaterThan(soleraMultAntigua(a));

    const old = { ...createInitialState(), version: 4, soleraTotal: antes, solera: antes / 2, runTime: 900, criaderas: { barril: 4 } } as Record<string, unknown>;
    delete old.ultimaCompra;
    delete old.soleraConvertida;
    const s = deserialize(JSON.stringify(old));
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.soleraTotal).toBe(despues);
    expect(s.solera).toBe(Math.floor(despues / 2));
    expect(s.criaderas.barril).toBe(4);
    expect(s.ultimaCompra).toBe(900);
    expect(s.soleraConvertida).toEqual({ antes, despues });

    // una partida ya convertida no se vuelve a tocar
    const again = deserialize(JSON.stringify(s));
    expect(again.soleraTotal).toBe(despues);
  });

  it('una partida sin Solera no lleva aviso', () => {
    const old = { ...createInitialState(), version: 4 } as Record<string, unknown>;
    delete old.soleraConvertida;
    expect(deserialize(JSON.stringify(old)).soleraConvertida).toBe(null);
  });
});

describe('hitos cada 25 niveles', () => {
  it('hay hito en el 10 y luego cada 25, también más allá de la tabla', () => {
    expect(MILESTONES.slice(0, 4)).toEqual([10, 25, 50, 75]);
    expect(milestonesAt(9)).toBe(0);
    expect(milestonesAt(10)).toBe(1);
    expect(milestonesAt(50)).toBe(3);
    const last = MILESTONES[MILESTONES.length - 1];
    expect(milestonesAt(last + 25)).toBe(milestonesAt(last) + 1);
    expect(nextMilestone(last + 3)).toBe(last + 25);
    expect(MILESTONE_MULT).toBe(1.4);
  });

  it('el Encargado se plantea comprar de golpe hasta el siguiente hito', () => {
    const s = createInitialState();
    s.upgrades.grifos = 3;
    const { list } = bestCandidates(s, calendar(s.time), new Set(AUTO_CATS));
    const hastaHito = list.find((c) => c.id === 'grifos' && c.n);
    expect(hastaHito?.n).toBe(nextMilestone(3) - 3);
    const recetas = list.filter((c) => c.kind === 'recipe' && c.n);
    expect(recetas.length).toBeGreaterThan(0);
  });
});

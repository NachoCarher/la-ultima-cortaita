import { describe, expect, it } from 'vitest';
import { autobuy, AUTO_CATS, HISTORIAL_ENCARGADO, metaDelEncargado, nombreCompra, ordenes, ordenesPorDefecto } from '../../src/engine/autobuy';
import { calendar } from '../../src/engine/calendar';
import { simulateOffline } from '../../src/engine/offline';
import { traspaso } from '../../src/engine/prestige';
import { createInitialState, migrate } from '../../src/engine/state';
import type { GameEvent } from '../../src/engine/types';

describe('Encargado', () => {
  it('recién contratado y sin órdenes tocadas, se le marcan todas las secciones', () => {
    const s = createInitialState(1);
    ordenesPorDefecto(s);
    expect(ordenes(s).size).toBe(0); // sin Encargado no se toca nada
    s.upgrades.encargado = 1;
    ordenesPorDefecto(s);
    expect([...ordenes(s)].sort()).toEqual([...AUTO_CATS].sort());
  });

  it('respeta las órdenes que ya has tocado, aunque las hayas desmarcado todas', () => {
    const s = createInitialState(1);
    s.upgrades.encargado = 1;
    for (const c of AUTO_CATS) s.settings.autobuy[c] = false;
    ordenesPorDefecto(s);
    expect(ordenes(s).size).toBe(0);
  });

  it('el Encargado fijo de la Solera compra con el juego cerrado sin tocar las órdenes', () => {
    const s = createInitialState(1);
    s.criaderas.encargadoFijo = 1;
    s.stats.pours = 1;
    s.cash = 5000;
    const antes = s.stats.purchases;
    simulateOffline(s, 3600);
    expect(s.stats.purchases).toBeGreaterThan(antes);
  });

  it('si no compra es porque junta para algo, y dice para qué', () => {
    const s = createInitialState(1);
    s.upgrades.encargado = 1;
    ordenesPorDefecto(s);
    const cats = ordenes(s);
    s.stats.pours = 1; // el bar ya abierto
    s.cash = 1e6;
    const ev: GameEvent[] = [];
    autobuy(s, calendar(s.time), cats, ev, 500);
    expect(ev.some((e) => e.type === 'autobuy')).toBe(true);
    const meta = metaDelEncargado(s, calendar(s.time), cats);
    expect(meta).not.toBeNull();
    expect(meta!.cost).toBeGreaterThan(s.cash);
    expect(nombreCompra(meta!).length).toBeGreaterThan(0);
  });

  it('nombra las compras para el jugador', () => {
    expect(nombreCompra({ kind: 'recipe', id: 'cafe', n: 9 })).toBe('receta de Café ×9');
    expect(nombreCompra({ kind: 'up', id: 'grifos' })).toMatch(/\S/);
  });

  it('apunta en el historial del barrio lo que compra y lo vacía al traspasar', () => {
    const s = createInitialState(1);
    s.upgrades.encargado = 1;
    ordenesPorDefecto(s);
    s.stats.pours = 1;
    s.cash = 1e6;
    const antes = s.cash;
    const ev: GameEvent[] = [];
    const n = autobuy(s, calendar(s.time), ordenes(s), ev, 500);
    const log = s.encargadoLog;
    expect(log.total).toBe(n);
    expect(log.gastado).toBeCloseTo(antes - s.cash, 6);
    expect(log.compras.length).toBeGreaterThan(0);
    expect(log.compras.length).toBeLessThanOrEqual(HISTORIAL_ENCARGADO);
    // lo mismo en el mismo instante va en una sola línea
    for (let i = 1; i < log.compras.length; i++) {
      const [a, b] = [log.compras[i - 1], log.compras[i]];
      expect(a.t === b.t && a.kind === b.kind && a.id === b.id).toBe(false);
    }
    s.liberated[s.barrio] = true;
    expect(traspaso(s, [])).toBe(true);
    expect(s.encargadoLog).toEqual({ compras: [], total: 0, gastado: 0 });
  });

  it('las partidas de antes del historial cargan con él vacío', () => {
    const old = JSON.parse(JSON.stringify(createInitialState(1)));
    delete old.encargadoLog;
    expect(migrate(old).encargadoLog).toEqual({ compras: [], total: 0, gastado: 0 });
  });
});

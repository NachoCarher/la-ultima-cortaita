import { describe, expect, it } from 'vitest';
import { CANTE } from '../../src/content/upgrades';
import { changeAceite } from '../../src/engine/actions';
import { calendar, JORNADA } from '../../src/engine/calendar';
import { computeFlows } from '../../src/engine/economy';
import { ACEITE_LIFE, ACEITE_TRAMOS, aceiteTick, aceiteWear, FRIED_SHARE_REF, MAX_WEAR } from '../../src/engine/freidora';
import { collectMods } from '../../src/engine/mods';
import { simulateOffline } from '../../src/engine/offline';
import { serialize } from '../../src/engine/save';
import { createInitialState, migrate } from '../../src/engine/state';
import { tick } from '../../src/engine/tick';
import type { Flows, GameEvent, GameState } from '../../src/engine/types';
import { checkUnlocks } from '../../src/engine/unlocks';

const TRIANA = 1;
const SALVADOR = 10;
/** Un momento de la jornada: 0,1 es por la mañana; 0,8, de noche. */
const at = (progress: number, j = 9) => calendar(j * JORNADA + progress * JORNADA);
const flowsAt = (s: GameState) => computeFlows(s, collectMods(s, at(0.1)), at(0.1));
const modsAt = (s: GameState, progress = 0.1) => collectMods(s, at(progress));

/** Lo que sale de la cocina: `fried` fritos y `other` tapas sin freír por minuto. */
const flowsWith = (fried: number, other: number, revenue = 100) =>
  ({ served: { croquetas: fried, ensaladilla: other }, revenue }) as unknown as Flows;

function conFreidora(barrio = 0) {
  const s = createInitialState(5);
  s.barrio = barrio;
  s.upgrades.freidora = 1;
  s.stats.pours = 1; // bar abierto
  return s;
}

describe('freidora en la Cocina', () => {
  it('el aceite cuenta en cualquier barrio con freidora, y sin ella no', () => {
    const sin = createInitialState(5);
    sin.twist.aceite = 0;
    expect(modsAt(sin).fried).toBe(1);

    const s = conFreidora(0);
    s.twist.aceite = 1;
    expect(modsAt(s).fried).toBeCloseTo(ACEITE_TRAMOS.nuevo.fried);
    s.twist.aceite = 0.05;
    const quemado = modsAt(s);
    expect(quemado.fried).toBeCloseTo(ACEITE_TRAMOS.quemado.fried);
    expect(quemado.repBonus).toBeCloseTo(ACEITE_TRAMOS.quemado.rep);
  });

  it('cuanto más fríes, antes se gasta (con tope), y sin fritos no se gasta', () => {
    expect(aceiteWear(flowsWith(0, 10))).toBe(0);
    expect(aceiteWear(flowsWith(FRIED_SHARE_REF * 10, (1 - FRIED_SHARE_REF) * 10))).toBeCloseTo(1 / ACEITE_LIFE);
    expect(aceiteWear(flowsWith(4, 6))).toBeCloseTo((0.4 / FRIED_SHARE_REF) / ACEITE_LIFE);
    expect(aceiteWear(flowsWith(10, 0))).toBeCloseTo(MAX_WEAR / ACEITE_LIFE);
  });

  it('a mano no se cambia solo; con el Encargado en Cocina o el aceite a granel, sí', () => {
    const f = flowsWith(2, 8);
    const s = conFreidora();
    s.cash = 1e6;
    s.twist.aceite = 0.2;
    aceiteTick(s, 1, f);
    expect(s.twist.aceite).toBeLessThan(0.2);

    s.upgrades.encargado = 1;
    s.settings.autobuy.cocina = false;
    aceiteTick(s, 1, f);
    expect(s.twist.aceite).toBeLessThan(0.2);

    s.settings.autobuy.cocina = true;
    aceiteTick(s, 1, f);
    expect(s.twist.aceite).toBe(1);

    const g = conFreidora();
    g.cash = 1e6;
    g.twist.aceite = 0.2;
    g.criaderas.aceiteGranel = 1;
    aceiteTick(g, 1, f);
    expect(g.twist.aceite).toBe(1);
  });

  it('sin conexión el aceite no baja de «sucio» (y si ya estaba quemado, no mejora)', () => {
    const s = conFreidora(0);
    s.cash = 0;
    s.twist.aceite = 0.5;
    s.products.croquetas.unlocked = true;
    simulateOffline(s, 6 * 3600);
    expect(s.twist.aceite).toBeCloseTo(ACEITE_TRAMOS.sucio.from);
    const q = conFreidora(0);
    q.twist.aceite = 0.05;
    q.products.croquetas.unlocked = true;
    simulateOffline(q, 3600);
    expect(q.twist.aceite).toBeLessThanOrEqual(0.05);
  });

  it('Curro sale con 10 cambios de aceite en Triana, no en otro barrio', () => {
    const f = flowsWith(2, 8, 1);
    const fuera = conFreidora(0);
    fuera.cash = 1e9;
    for (let i = 0; i < 12; i++) {
      fuera.twist.aceite = 0.5;
      changeAceite(fuera, f);
    }
    expect(fuera.stats.aceiteChanges).toBe(12);
    expect(fuera.stats.aceiteChangesTriana).toBe(0);
    const ev: GameEvent[] = [];
    checkUnlocks(fuera, flowsAt(fuera), at(0.1), ev);
    expect(fuera.parroquianos.trianero).toBeUndefined();

    const triana = conFreidora(TRIANA);
    triana.cash = 1e9;
    for (let i = 0; i < 10; i++) {
      triana.twist.aceite = 0.5;
      changeAceite(triana, f);
    }
    checkUnlocks(triana, flowsAt(triana), at(0.1), ev);
    expect(triana.parroquianos.trianero).toBeDefined();
  });

  it('v3 → v4: los cambios de aceite de antes cuentan como hechos en Triana', () => {
    const old = JSON.parse(serialize(createInitialState(3)));
    old.version = 3;
    old.stats.aceiteChanges = 7;
    delete old.stats.aceiteChangesTriana;
    const m = migrate(old);
    expect(m.stats.aceiteChangesTriana).toBe(7);
    expect(m.upgrades.cantaor).toBe(0);
  });

  it('una partida a medias en Triana con el aceite sucio sigue andando', () => {
    const old = JSON.parse(serialize(createInitialState(4)));
    old.version = 3;
    old.barrio = TRIANA;
    old.upgrades.freidora = 5;
    old.twist.aceite = 0.3;
    delete old.upgrades.cantaor;
    const m = migrate(old);
    for (let i = 0; i < 120; i++) tick(m, 1);
    expect(Number.isFinite(m.cash)).toBe(true);
    expect(m.twist.aceite).toBeLessThanOrEqual(0.3);
  });
});

describe('Noche de cante', () => {
  const cuadro = (barrio: number) => {
    const s = createInitialState(6);
    s.barrio = barrio;
    s.upgrades.cantaor = 2;
    s.upgrades.guitarrista = 3;
    s.upgrades.bailaora = 1;
    return s;
  };

  it('el cuadro solo actúa de noche y cada artista da lo suyo', () => {
    const s = cuadro(TRIANA);
    const vacio = createInitialState(6);
    vacio.barrio = TRIANA;
    const dia = modsAt(s, 0.1);
    const diaVacio = modsAt(vacio, 0.1);
    expect(dia.repBonus).toBeCloseTo(diaVacio.repBonus);
    expect(dia.kind.bebida).toBeCloseTo(diaVacio.kind.bebida);

    const noche = modsAt(s, 0.8);
    const nocheVacio = modsAt(vacio, 0.8);
    expect(noche.repBonus - nocheVacio.repBonus).toBeCloseTo(CANTE.cantaor * 2);
    expect(noche.kind.bebida / nocheVacio.kind.bebida).toBeCloseTo(1 + CANTE.guitarrista * 3);
    expect(noche.traffic / nocheVacio.traffic).toBeCloseTo(1 + CANTE.bailaora * 1);
    expect(noche.station.aforo / nocheVacio.station.aforo).toBeCloseTo(1 - CANTE.aforo * 6);
  });

  it('en El Salvador, a medias; en otros barrios, nada', () => {
    const sal = cuadro(SALVADOR);
    const salVacio = createInitialState(6);
    salVacio.barrio = SALVADOR;
    expect(modsAt(sal, 0.8).repBonus - modsAt(salVacio, 0.8).repBonus).toBeCloseTo(CANTE.cantaor * 2 * 0.5);

    const otro = cuadro(0);
    const otroVacio = createInitialState(6);
    expect(modsAt(otro, 0.8).repBonus).toBeCloseTo(modsAt(otroVacio, 0.8).repBonus);
  });

  it('el tablao nunca se come más aforo del tope', () => {
    const s = cuadro(TRIANA);
    s.upgrades.cantaor = s.upgrades.guitarrista = s.upgrades.bailaora = 10;
    const vacio = createInitialState(6);
    vacio.barrio = TRIANA;
    expect(modsAt(s, 0.8).station.aforo / modsAt(vacio, 0.8).station.aforo).toBeCloseTo(CANTE.aforoMin);
  });

  it('las flows de Triana con cuadro salen finitas de noche', () => {
    const s = cuadro(TRIANA);
    const cal = at(0.8);
    const f = computeFlows(s, collectMods(s, cal), cal);
    expect(Number.isFinite(f.profit)).toBe(true);
  });
});

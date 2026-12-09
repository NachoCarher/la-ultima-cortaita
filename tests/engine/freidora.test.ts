import { describe, expect, it } from 'vitest';
import { cartaRep } from '../../src/engine/carta';
import { CANTE } from '../../src/content/upgrades';
import { changeAceite } from '../../src/engine/actions';
import { calendar, JORNADA } from '../../src/engine/calendar';
import { computeFlows } from '../../src/engine/economy';
import { CRIADERA_MAP } from '../../src/content/criaderas';
import { pct } from '../../src/engine/format';
import { ACEITE_AUTO, ACEITE_LIFE, ACEITE_TRAMOS, aceiteChangeCost, aceiteTick, aceiteWear, FRIED_SHARE_REF, MAX_WEAR } from '../../src/engine/freidora';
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
    // la variedad de la Carta también suma: se descuenta
    expect(quemado.repBonus - cartaRep(s)).toBeCloseTo(ACEITE_TRAMOS.quemado.rep);
  });

  it('cuanto más fríes, antes se gasta (con tope), y sin fritos no se gasta', () => {
    expect(aceiteWear(flowsWith(0, 10))).toBe(0);
    expect(aceiteWear(flowsWith(FRIED_SHARE_REF * 10, (1 - FRIED_SHARE_REF) * 10))).toBeCloseTo(1 / ACEITE_LIFE);
    expect(aceiteWear(flowsWith(4, 6))).toBeCloseTo((0.4 / FRIED_SHARE_REF) / ACEITE_LIFE);
    expect(aceiteWear(flowsWith(10, 0))).toBeCloseTo(MAX_WEAR / ACEITE_LIFE);
  });

  it('a mano no se cambia solo; con el Encargado en Cocina, sí, mientras haya caja (#41)', () => {
    const f = flowsWith(2, 8);
    const s = conFreidora();
    s.cash = 1e6;
    s.twist.aceite = 0.2;
    aceiteTick(s, 1, f, modsAt(s));
    expect(s.twist.aceite).toBeLessThan(0.2);

    s.upgrades.encargado = 1;
    s.settings.autobuy.cocina = false;
    aceiteTick(s, 1, f, modsAt(s));
    expect(s.twist.aceite).toBeLessThan(0.2);

    s.settings.autobuy.cocina = true;
    s.cash = 0;
    aceiteTick(s, 1, f, modsAt(s));
    expect(s.twist.aceite).toBeLessThan(0.2);

    s.cash = 1e6;
    aceiteTick(s, 1, f, modsAt(s));
    expect(s.twist.aceite).toBe(1);
    expect(s.cash).toBeCloseTo(1e6 - aceiteChangeCost(f, modsAt(s)));

    // el aceite a granel ya no lo cambia solo: abarata el cambio
    const g = conFreidora();
    g.cash = 1e6;
    g.twist.aceite = 0.2;
    g.criaderas.aceiteGranel = 1;
    aceiteTick(g, 1, f, modsAt(g));
    expect(g.twist.aceite).toBeLessThan(0.2);
  });

  it('el aceite a granel abarata el cambio de aceite lo que dice su texto (#41)', () => {
    const f = flowsWith(2, 8);
    const s = conFreidora();
    const sin = aceiteChangeCost(f, modsAt(s));
    s.criaderas.aceiteGranel = 1;
    const per = CRIADERA_MAP.aceiteGranel.per;
    expect(per).toBeGreaterThanOrEqual(0.3);
    expect(per).toBeLessThanOrEqual(0.4);
    expect(aceiteChangeCost(f, modsAt(s))).toBeCloseTo(sin * (1 - per));
    expect(CRIADERA_MAP.aceiteGranel.blurb).toContain(pct(per));
    s.cash = 1e6;
    s.twist.aceite = 0.5;
    changeAceite(s, f, modsAt(s));
    expect(s.cash).toBeCloseTo(1e6 - sin * (1 - per));
  });

  it('sin conexión, el Encargado con la Cocina sigue cambiando el aceite y lo paga (#41)', () => {
    const s = conFreidora(0);
    s.upgrades.encargado = 1;
    s.settings.autobuy.cocina = true;
    s.cash = 1e9;
    s.products.croquetas.unlocked = true;
    s.twist.aceite = 0.35;
    simulateOffline(s, 6 * 3600);
    // cada cambio pasa por changeAceite, que lo cobra (ver el test de arriba)
    expect(s.stats.aceiteChanges).toBeGreaterThan(0);
    expect(s.twist.aceite).toBeGreaterThan(ACEITE_AUTO - 0.05);
    // sin la Cocina marcada, nadie lo cambia
    const n = conFreidora(0);
    n.upgrades.encargado = 1;
    n.settings.autobuy.cocina = false;
    n.cash = 1e9;
    n.products.croquetas.unlocked = true;
    n.twist.aceite = 0.35;
    simulateOffline(n, 6 * 3600);
    expect(n.stats.aceiteChanges).toBe(0);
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
      changeAceite(fuera, f, modsAt(fuera));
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
      changeAceite(triana, f, modsAt(triana));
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

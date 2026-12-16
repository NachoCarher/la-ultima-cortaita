import { describe, expect, it } from 'vitest';
import { BARRIOS } from '../../src/content/barrios';
import { buyRecipe, buyUpgrade, pourAction, unlockProduct, upgradeCost } from '../../src/engine/actions';
import { anio, calendar, eventsAtQ, JORNADA } from '../../src/engine/calendar';
import { maxAffordable, seriesCost } from '../../src/engine/costs';
import { BENDICION, CINCO_ESTRELLAS, computeFlows, served } from '../../src/engine/economy';
import { fmt, money } from '../../src/engine/format';
import { collectMods } from '../../src/engine/mods';
import { offlineCap, simulateOffline } from '../../src/engine/offline';
import { applyPour, scorePour } from '../../src/engine/pour';
import { canTraspasar, nextBarrio, soleraGain, startSeason, traspaso } from '../../src/engine/prestige';
import { deserialize, exportSave, importSave, serialize } from '../../src/engine/save';
import { createInitialState, migrate } from '../../src/engine/state';
import { cierreTick, cincoTick, defensaTick, peek, tick } from '../../src/engine/tick';
import { counterCost, counterRival, rivalTick } from '../../src/engine/rival';
import type { GameEvent } from '../../src/engine/types';
import { buildFixture } from '../../src/dev/fixtures';

/** Partida nueva con el bar ya abierto (la primera cortaita tirada). */
const abierta = (seed: number) => {
  const s = createInitialState(seed);
  s.stats.pours = 1;
  return s;
};

const flowsOf = (s: ReturnType<typeof createInitialState>) => {
  const cal = calendar(s.time);
  return computeFlows(s, collectMods(s, cal), cal);
};

describe('costes', () => {
  it('la serie geométrica suma bien', () => {
    expect(seriesCost(10, 2, 0, 3)).toBeCloseTo(10 + 20 + 40);
    expect(seriesCost(10, 2, 2, 1)).toBeCloseTo(40);
    expect(seriesCost(5, 1, 7, 4)).toBe(20);
  });
  it('máximo asequible no se pasa ni se queda corto', () => {
    for (const cash of [0, 9, 10, 29, 30, 70, 1e6]) {
      const n = maxAffordable(10, 2, 0, cash);
      expect(seriesCost(10, 2, 0, n)).toBeLessThanOrEqual(cash + 1e-9);
      expect(seriesCost(10, 2, 0, n + 1)).toBeGreaterThan(cash);
    }
  });
});

describe('formato es-ES con escala larga', () => {
  it('formatea miles, millones y billones', () => {
    expect(fmt(1234)).toBe('1.234');
    expect(fmt(12430)).toBe('12.430');
    expect(fmt(1_250_000)).toBe('1,25 M');
    expect(fmt(3.4e9)).toBe('3,40 mil M');
    expect(fmt(7.1e12)).toBe('7,10 B');
    expect(money(1.6)).toBe('1,60 €');
  });
});

describe('cuello de botella', () => {
  it('el servicio suave es monótono y tiende a 1', () => {
    expect(served(0)).toBe(0);
    expect(served(0.5)).toBeLessThan(served(1));
    expect(served(1)).toBeLessThan(served(2));
    expect(served(100)).toBe(1);
    expect(served(0.5)).toBeLessThanOrEqual(0.5);
  });
  it('sin cocina no se sirven tapas', () => {
    const s = createInitialState(1);
    s.products.tosta.unlocked = true;
    const f = flowsOf(s);
    expect(f.capacity.cocina).toBe(0);
    expect(f.served.tosta ?? 0).toBe(0);
  });
  it('mejorar la estación limitante sube el beneficio', () => {
    const s = abierta(1);
    s.cash = 1e9;
    const before = flowsOf(s);
    const st = before.limiter === 'clientela' ? 'pizarra' : ({ aforo: 'mesas', barra: 'grifos', cocina: 'fogones', sala: 'camareros' } as const)[before.limiter];
    buyUpgrade(s, st, 5, []);
    expect(flowsOf(s).profit).toBeGreaterThan(before.profit);
  });
});

describe('tick', () => {
  it('es determinista', () => {
    const a = createInitialState(42);
    const b = createInitialState(42);
    for (let i = 0; i < 2000; i++) {
      tick(a, 1);
      tick(b, 1);
    }
    a.lastSeen = b.lastSeen = 0;
    expect(serialize(a)).toBe(serialize(b));
  });
  it('acumula caja y nunca la deja en negativo', () => {
    const s = abierta(3);
    const c0 = s.cash;
    for (let i = 0; i < 600; i++) tick(s, 1);
    expect(s.cash).toBeGreaterThan(c0);
    expect(s.cash).toBeGreaterThanOrEqual(0);
  });
});

describe('primeros minutos', () => {
  it('la partida empieza a 0 € y nadie paga hasta la primera cortaita', () => {
    const s = createInitialState(9);
    expect(s.cash).toBe(0);
    for (let i = 0; i < 120; i++) tick(s, 1);
    expect(s.cash).toBe(0);
    expect(s.totalEarned).toBe(0);
    // los que esperan no cuentan como perdidos ni bajan la reputación
    expect(s.stats.lost).toBe(0);
    expect(s.reputation).toBe(3);
    expect(flowsOf(s).profit).toBe(0);
    const { flows, mods } = peek(s);
    pourAction(s, s.pour.target, flows, mods, []);
    expect(s.cash).toBeGreaterThan(0);
    const c = s.cash;
    tick(s, 1);
    expect(s.cash).toBeGreaterThan(c);
  });
  it('sin conexión, un bar sin abrir no cobra', () => {
    const s = createInitialState(9);
    expect(simulateOffline(s, 3600).earned).toBe(0);
  });
  it('en los cinco primeros minutos, lo que más deja es tirar a mano', () => {
    // un jugador que tira una cada 3 s y compra en el orden del tutorial
    const s = createInitialState(7);
    let aMano = 0;
    let solo = 0;
    const Q = ['perfecta', 'buena', 'perfecta', 'buena', 'corta'] as const;
    const SL = ['normal', 'propina', 'normal', 'rota', 'normal'] as const;
    for (let t = 0; t < 300; t++) {
      const ev: GameEvent[] = [];
      if (t >= 5 && t % 3 === 0) {
        const { flows, mods } = peek(s);
        aMano += applyPour(s, flows, mods, Q[t % 5], true, ev, s.stats.pours ? SL[t % 5] : 'normal');
      }
      if (s.products.cortaita.recipe < 2) buyRecipe(s, 'cortaita', 1, ev);
      else if (!s.products.tosta.unlocked) unlockProduct(s, 'tosta', ev);
      else if (!s.upgrades.fogones) buyUpgrade(s, 'fogones', 1, ev);
      const c = s.cash;
      tick(s, 1);
      solo += Math.max(0, s.cash - c);
    }
    expect(s.products.cortaita.recipe).toBeGreaterThanOrEqual(2);
    expect(aMano / (aMano + solo)).toBeGreaterThan(0.5);
  });
});

describe('offline', () => {
  it('respeta el tope de horas', () => {
    const s = abierta(5);
    const rep = simulateOffline(s, 48 * 3600);
    expect(rep.simulated).toBe(offlineCap(s));
    expect(rep.earned).toBeGreaterThan(0);
  });
  it('sin tope cuando la pestaña seguía abierta', () => {
    const s = createInitialState(5);
    const rep = simulateOffline(s, 10 * 3600, false);
    expect(rep.simulated).toBe(10 * 3600);
  });
  it('apunta lo cobrado sin conexión en Datos', () => {
    const s = abierta(5);
    const rep = simulateOffline(s, 3600);
    expect(s.stats.cobradoSinConexion).toBeCloseTo(rep.earned);
  });
});

describe('defender el barrio liberado (#39)', () => {
  const liberado = () => {
    const s = abierta(4);
    const ev: GameEvent[] = [];
    s.share = 0.6;
    defensaTick(s, 1, ev);
    expect(ev.some((e) => e.type === 'liberated')).toBe(true);
    return s;
  };
  const fases = (ev: GameEvent[]) => ev.flatMap((e) => (e.type === 'defensa' ? [e.fase] : []));

  it('al bajar del 51 % empieza una jornada de cuenta atrás y, si se acaba, se pierde', () => {
    const s = liberado();
    const ev: GameEvent[] = [];
    s.share = 0.4;
    defensaTick(s, 1, ev);
    expect(fases(ev)).toEqual(['empieza']);
    expect(s.defensa.quedan).toBe(JORNADA);
    // durante la cuenta atrás sigue liberado: se traspasa al siguiente
    expect(s.liberated[0]).toBe(true);
    expect(canTraspasar(s)).toBe(true);
    expect(nextBarrio(s)).toBe(1);
    for (let i = 0; i < JORNADA - 1; i++) defensaTick(s, 1, ev);
    expect(s.liberated[0]).toBe(true);
    defensaTick(s, 1, ev);
    expect(fases(ev)).toEqual(['empieza', 'pierde']);
    expect(s.liberated[0]).toBe(false);
    expect(nextBarrio(s)).toBe(0);
    // la libreta no se pierde
    expect(s.libreta.barrios[0]).toBe(true);
  });

  it('volver al 51 % a tiempo cancela la cuenta atrás; si vuelve a bajar, el plazo es entero', () => {
    const s = liberado();
    const ev: GameEvent[] = [];
    s.share = 0.4;
    defensaTick(s, 1, ev);
    for (let i = 0; i < 600; i++) defensaTick(s, 1, ev);
    s.share = 0.52;
    defensaTick(s, 1, ev);
    expect(fases(ev)).toEqual(['empieza', 'aguanta']);
    expect(s.defensa.quedan).toBe(0);
    s.share = 0.4;
    defensaTick(s, 1, ev);
    expect(s.defensa.quedan).toBe(JORNADA);
  });

  it('un vaivén justo en el 51 % no dispara la cuenta atrás', () => {
    const s = liberado();
    const ev: GameEvent[] = [];
    s.share = 0.508;
    defensaTick(s, 1, ev);
    expect(fases(ev)).toEqual([]);
  });

  it('reconquistar da un aviso corto: sin «liberado», sin logros ni final otra vez', () => {
    const s = liberado();
    const ev: GameEvent[] = [];
    s.share = 0.4;
    for (let i = 0; i <= JORNADA; i++) defensaTick(s, 1, ev);
    const veces = s.stats.liberaciones;
    s.share = 0.6;
    const ev2: GameEvent[] = [];
    defensaTick(s, 1, ev2);
    expect(fases(ev2)).toEqual(['reconquista']);
    expect(ev2.some((e) => e.type === 'liberated' || e.type === 'achievement' || e.type === 'ending')).toBe(false);
    expect(s.liberated[0]).toBe(true);
    expect(s.stats.liberaciones).toBe(veces);
  });

  it('traspasar durante la cuenta atrás abre en el siguiente y limpia la defensa', () => {
    const s = liberado();
    const ev: GameEvent[] = [];
    s.share = 0.4;
    defensaTick(s, 1, ev);
    expect(traspaso(s, ev)).toBe(true);
    expect(s.barrio).toBe(1);
    expect(s.defensa).toEqual({ quedan: 0, perdido: false, alCargar: false });
  });

  it('también se pierde sin conexión, y el informe lo cuenta', () => {
    const s = liberado();
    s.defensa.quedan = 60;
    s.share = 0;
    const rep = simulateOffline(s, 3600);
    expect(rep.perdido).toBe(0);
    expect(s.liberated[0]).toBe(false);
  });

  it('partidas de antes con el barrio liberado y la cuota baja: la cuenta atrás empieza al cargar y no corre sin conexión', () => {
    const s = liberado();
    s.share = 0.2;
    const old = JSON.parse(serialize(s));
    delete old.defensa;
    const m = migrate(old);
    expect(m.defensa).toEqual({ quedan: JORNADA, perdido: false, alCargar: true });
    simulateOffline(m, 4 * 3600);
    expect(m.liberated[0]).toBe(true);
    expect(m.defensa.quedan).toBe(JORNADA);
    // ya jugando, corre
    m.defensa.alCargar = false;
    const ev: GameEvent[] = [];
    m.share = 0.2;
    defensaTick(m, 10, ev);
    expect(m.defensa.quedan).toBe(JORNADA - 10);
  });

  it('las partidas de antes que siguen por encima del 51 % no empiezan nada', () => {
    const s = liberado();
    const old = JSON.parse(serialize(s));
    delete old.defensa;
    expect(migrate(old).defensa.quedan).toBe(0);
  });
});

describe('avisos de las campañas de Brunchify (#53)', () => {
  /** Triana con la campaña a punto de lanzarse y la caja que se pida. */
  const lista = (cash: number, gabinete = 0) => {
    const s = abierta(53);
    s.barrio = 1;
    s.criaderas.gabinete = gabinete;
    s.rival.nextAt = 0;
    s.cash = cash;
    return s;
  };
  const lanza = (s: ReturnType<typeof lista>) => {
    const ev: GameEvent[] = [];
    rivalTick(s, flowsOf(s), ev);
    return ev;
  };

  it('sin caja al lanzarse, avisa una sola vez cuando llega para contraprogramar', () => {
    const s = lista(0);
    expect(lanza(s).map((e) => e.type)).toEqual(['rival']);
    expect(s.rival.cajaAvisada).toBe(false);
    expect(lanza(s)).toEqual([]);
    s.cash = counterCost(flowsOf(s)) + 1;
    expect(lanza(s)).toEqual([{ type: 'rivalCaja', id: s.rival.active }]);
    expect(lanza(s)).toEqual([]);
  });
  it('con caja al lanzarse no hay «ya te llega»', () => {
    const s = lista(1e12);
    lanza(s);
    expect(s.rival.cajaAvisada).toBe(true);
    expect(lanza(s)).toEqual([]);
  });
  it('contraprogramar a mano avisa con quien «jugador» y ya no queda aviso de caja', () => {
    const s = lista(0);
    lanza(s);
    s.cash = 1e12;
    const ev: GameEvent[] = [];
    expect(counterRival(s, flowsOf(s), ev)).toBe(true);
    expect(ev).toEqual([{ type: 'rivalContra', id: s.rival.active, quien: 'jugador' }]);
    expect(lanza(s)).toEqual([]);
  });
  it('el Gabinete de prensa contraprograma solo al empezar, si hay caja, y lo dice', () => {
    const s = lista(1e12, 1);
    const ev = lanza(s);
    expect(ev.map((e) => e.type)).toEqual(['rival', 'rivalContra']);
    expect(ev[1]).toMatchObject({ quien: 'gabinete' });
    expect(s.rival.countered).toBe(true);
    // sin caja no puede, y no lo reintenta: te avisa a ti
    const p = lista(0, 1);
    expect(lanza(p).map((e) => e.type)).toEqual(['rival']);
    p.cash = 1e12;
    expect(lanza(p).map((e) => e.type)).toEqual(['rivalCaja']);
    expect(p.rival.countered).toBe(false);
  });
  it('al acabar la campaña avisa de si se contraprogramó', () => {
    const s = lista(0);
    lanza(s);
    s.time = s.rival.activeUntil;
    const ev = lanza(s);
    expect(ev[0]).toEqual({ type: 'rivalEnd', id: expect.any(String), countered: false });
    expect(s.rival.cajaAvisada).toBe(true);
  });
  it('las partidas de antes cargan sin aviso de caja pendiente', () => {
    const s = lista(0);
    lanza(s);
    const old = JSON.parse(serialize(s));
    delete old.rival.cajaAvisada;
    const m = migrate(old);
    expect(m.rival.cajaAvisada).toBe(true);
    expect(m.rival.active).toBe(s.rival.active);
  });
});

describe('Brunchify cierra al 100 % (#26)', () => {
  const cerrado = () => {
    const s = abierta(6);
    s.barrio = 1;
    s.liberated[1] = true;
    s.share = 0.996;
    s.rival.active = s.rival.next;
    const ev: GameEvent[] = [];
    cierreTick(s, ev);
    return { s, ev };
  };
  it('al llegar al 100 % echa la persiana: logro, escena pendiente y fuera campañas', () => {
    const { s, ev } = cerrado();
    expect(s.cerrados[1]).toBe(true);
    expect(s.share).toBe(1);
    expect(s.persiana).toBe(1);
    expect(s.rival.active).toBeNull();
    expect(ev.map((e) => e.type)).toEqual(['rivalEnd', 'cierre', 'achievement']);
    // una sola vez
    const ev2: GameEvent[] = [];
    cierreTick(s, ev2);
    expect(ev2).toEqual([]);
  });
  it('la cuota ya no baja y no hay cuenta atrás ni campañas', () => {
    const { s } = cerrado();
    s.rival.nextAt = 0;
    for (let i = 0; i < 3 * JORNADA; i++) {
      const r = tick(s, 1);
      expect(r.events.some((e) => e.type === 'defensa' || e.type === 'rival')).toBe(false);
    }
    expect(s.share).toBe(1);
    expect(s.liberated[1]).toBe(true);
  });
  it('sin liberar no cierra (hay que pasar antes por el 51 %)', () => {
    const s = abierta(6);
    s.share = 0.999;
    cierreTick(s, []);
    expect(s.cerrados[0]).toBe(false);
  });
  it('la temporada nueva borra las persianas; el traspaso limpia la escena pendiente', () => {
    const { s } = cerrado();
    traspaso(s, []);
    expect(s.persiana).toBeNull();
    expect(s.cerrados[1]).toBe(true);
    s.barrio = BARRIOS.length - 1;
    s.liberated[s.barrio] = true;
    expect(startSeason(s, [])).toBe(true);
    expect(s.cerrados.every((c) => !c)).toBe(true);
    expect(s.share).toBe(0);
  });
  it('las partidas viejas arrancan sin persianas', () => {
    const old = JSON.parse(serialize(createInitialState(2)));
    delete old.cerrados;
    delete old.persiana;
    const m = migrate(old);
    expect(m.cerrados.length).toBe(BARRIOS.length);
    expect(m.persiana).toBeNull();
  });
});

describe('«Ver el año» (#23)', () => {
  it('son las 24 quincenas de septiembre a septiembre, con los eventos del motor', () => {
    const a = anio();
    expect(a.length).toBe(24);
    expect(new Set(a.map((x) => x.q)).size).toBe(24);
    expect(a[0].corta).toBe('1ª sep');
    expect(a[23].corta).toBe('2ª ago');
    for (const x of a) expect([...x.eventos, ...(x.estacion ? [x.estacion] : [])].sort()).toEqual([...eventsAtQ(x.q)].sort());
  });
});

describe('estadísticas de Datos (#22)', () => {
  it('las cortaitas cortas o pasadas cuentan como desperdiciadas, con lo que se dejó de cobrar', () => {
    const s = abierta(3);
    const ev: GameEvent[] = [];
    const { flows, mods } = peek(s);
    const buena = applyPour(s, flows, mods, 'perfecta', true, ev, 'normal');
    applyPour(s, flows, mods, 'buena', true, ev, 'normal');
    expect(s.stats.desperdiciadas).toBe(0);
    const corta = applyPour(s, flows, mods, 'corta', true, ev, 'normal');
    applyPour(s, flows, mods, 'pasada', true, ev, 'normal');
    expect(s.stats.desperdiciadas).toBe(2);
    expect(s.stats.dineroDesperdiciado).toBeGreaterThanOrEqual(buena - corta - 1e-9);
  });
  it('las partidas viejas arrancan las estadísticas nuevas a cero', () => {
    const old = JSON.parse(serialize(createInitialState(2)));
    delete old.stats.desperdiciadas;
    delete old.stats.liberaciones;
    delete old.stats.cobradoSinConexion;
    const m = migrate(old);
    expect(m.stats.desperdiciadas).toBe(0);
    expect(m.stats.liberaciones).toBe(0);
    expect(m.stats.cobradoSinConexion).toBe(0);
  });
});

describe('caña', () => {
  it('puntúa según la espuma', () => {
    const s = createInitialState(1);
    expect(scorePour(s, 0.82)).toBe('perfecta');
    expect(scorePour(s, 0.75)).toBe('buena');
    expect(scorePour(s, 0.4)).toBe('corta');
    expect(scorePour(s, 1.05)).toBe('pasada');
  });
});

describe('traspaso', () => {
  it('conserva Solera, Libreta y parroquianos y avanza de barrio si está liberado', () => {
    const s = createInitialState(9);
    s.cash = 1e12;
    s.runEarned = 1e12;
    unlockProduct(s, 'tosta', []);
    s.parroquianos.manolo = 1;
    s.achievements.cash1k = 1;
    s.liberated[0] = true;
    const gain = soleraGain(s);
    expect(gain).toBeGreaterThan(0);
    const ev: GameEvent[] = [];
    expect(traspaso(s, ev)).toBe(true);
    expect(s.barrio).toBe(1);
    expect(s.soleraTotal).toBe(gain);
    expect(s.libreta.products.tosta).toBe(true);
    expect(s.products.tosta.unlocked).toBe(false);
    expect(s.parroquianos.manolo).toBe(1);
    expect(s.achievements.cash1k).toBe(1);
    expect(s.upgrades.grifos).toBe(1);
    expect(s.runEarned).toBe(0);
  });
  it('sin liberar se reabre en el mismo barrio', () => {
    const s = createInitialState(9);
    s.runEarned = 1e9;
    traspaso(s, []);
    expect(s.barrio).toBe(0);
  });
  it('la nueva temporada solo tras liberar El Salvador', () => {
    const s = createInitialState(9);
    expect(startSeason(s, [])).toBe(false);
    s.barrio = BARRIOS.length - 1;
    s.liberated = s.liberated.map(() => true);
    expect(startSeason(s, [])).toBe(true);
    expect(s.season).toBe(1);
    expect(s.barrio).toBe(0);
    expect(s.liberated.every((x) => !x)).toBe(true);
    expect(s.mutators.length).toBeGreaterThan(0);
  });
});

describe('guardado', () => {
  it('ida y vuelta por JSON y por código exportado', () => {
    const s = createInitialState(11);
    for (let i = 0; i < 100; i++) tick(s, 1);
    s.cash = 1234.5;
    expect(deserialize(serialize(s)).cash).toBe(1234.5);
    const code = exportSave(s);
    expect(code.startsWith('LUC1:')).toBe(true);
    expect(importSave(code).cash).toBe(1234.5);
    expect(() => importSave('basura')).toThrow();
  });
  it('migra partidas antiguas sin campos nuevos', () => {
    const old = JSON.parse(serialize(createInitialState(2)));
    delete old.twist;
    delete old.upgrades.tpv;
    old.liberated = [true];
    const m = migrate(old);
    expect(m.twist.aceite).toBe(1);
    expect(m.upgrades.tpv).toBe(0);
    expect(m.liberated.length).toBe(BARRIOS.length);
    expect(m.liberated[0]).toBe(true);
  });
  it('v1 → v2: la caña pasa a cortaita y la cortaita (café) a café', () => {
    const old = JSON.parse(serialize(createInitialState(3)));
    old.version = 1;
    old.products = { ...old.products, cana: { unlocked: true, recipe: 40, priceMult: 1 }, cortaita: { unlocked: true, recipe: 7, priceMult: 1 } };
    delete old.products.cafe;
    old.stats.sold = { cana: 900, cortaita: 120 };
    old.libreta.products = { cana: true, cortaita: true };
    old.history.jornadas = [{ j: 0, revenue: 1, costs: 0, customers: 1, lost: 0, sold: { cana: 5 } }];
    const m = migrate(old);
    expect(m.products.cortaita.recipe).toBe(40);
    expect(m.products.cafe.recipe).toBe(7);
    expect((m.products as Record<string, unknown>).cana).toBeUndefined();
    expect(m.stats.sold).toEqual({ cortaita: 900, cafe: 120 });
    expect(m.libreta.products.cafe).toBe(true);
    expect(m.history.jornadas[0].sold.cortaita).toBe(5);
    // Un guardado ya migrado no se vuelve a tocar
    expect(migrate(JSON.parse(serialize(m))).products.cortaita.recipe).toBe(40);
  });
  it('v2 → v3: si el Encargado compraba en Equipo, ahora también en Sala', () => {
    const old = JSON.parse(serialize(createInitialState(3)));
    old.version = 2;
    old.settings.autobuy = { equipo: true, barra: true };
    expect(migrate(old).settings.autobuy.sala).toBe(true);
    const other = JSON.parse(serialize(createInitialState(3)));
    other.version = 2;
    other.settings.autobuy = { barra: true };
    expect(migrate(other).settings.autobuy.sala).toBeFalsy();
  });
  it('las mejoras se pagan', () => {
    const s = createInitialState(1);
    s.cash = 100;
    const c = upgradeCost(s, 'mesas', 1);
    expect(buyUpgrade(s, 'mesas', 1, [])).toBe(true);
    expect(s.cash).toBeCloseTo(100 - c);
    s.cash = 0;
    expect(buyUpgrade(s, 'mesas', 1, [])).toBe(false);
  });
});

describe('tutorial', () => {
  it('partida nueva: empieza en el primer paso', async () => {
    const { createInitialState } = await import('../../src/engine/state');
    expect(createInitialState().tutorial).toEqual({ paso: 'tirar', done: false, tips: [], v2: true });
  });
  it('partida antigua avanzada: no se le impone el tutorial', async () => {
    const { createInitialState, migrate } = await import('../../src/engine/state');
    const old = JSON.parse(JSON.stringify(createInitialState())) as Record<string, unknown>;
    delete old.tutorial;
    old.totalEarned = 5000;
    old.ui = ['mejoras', 'cuello'];
    const m = migrate(old);
    expect(m.tutorial.done).toBe(true);
    expect(m.tutorial.tips).toEqual(['mejoras', 'cuello']);
  });
  it('partida antigua recién empezada: sí lo ve', async () => {
    const { createInitialState, migrate } = await import('../../src/engine/state');
    const old = JSON.parse(JSON.stringify(createInitialState())) as Record<string, unknown>;
    delete old.tutorial;
    expect(migrate(old).tutorial.done).toBe(false);
  });
});

describe('Cinco estrellas y la Bendición del Párroco (#38)', () => {
  const abierto = () => {
    const s = createInitialState(3);
    s.stats.pours = 1;
    s.products.cafe.unlocked = true;
    return s;
  };

  it('se gana con 4,9, no se pierde hasta bajar de 4,8 y avisa en cada cambio', () => {
    const s = abierto();
    const ev: GameEvent[] = [];
    s.reputation = CINCO_ESTRELLAS.gana - 0.01;
    cincoTick(s, ev);
    expect(s.cincoEstrellas).toBe(false);
    s.reputation = CINCO_ESTRELLAS.gana;
    cincoTick(s, ev);
    expect(s.cincoEstrellas).toBe(true);
    expect(ev).toEqual([{ type: 'cincoEstrellas', gana: true }]);
    // entre 4,8 y 4,9 se mantiene, sin avisos
    s.reputation = CINCO_ESTRELLAS.pierde;
    cincoTick(s, ev);
    expect(s.cincoEstrellas).toBe(true);
    expect(ev).toHaveLength(1);
    s.reputation = CINCO_ESTRELLAS.pierde - 0.01;
    cincoTick(s, ev);
    expect(s.cincoEstrellas).toBe(false);
    expect(ev[1]).toEqual({ type: 'cincoEstrellas', gana: false });
    // y se recupera otra vez
    s.reputation = 5;
    cincoTick(s, ev);
    expect(ev[2]).toEqual({ type: 'cincoEstrellas', gana: true });
  });

  it('da +15 % de ingresos y se apaga al traspasar', () => {
    const s = abierto();
    const cal = calendar(s.time);
    const sin = computeFlows(s, collectMods(s, cal), cal).revenue;
    s.cincoEstrellas = true;
    const con = computeFlows(s, collectMods(s, cal), cal).revenue;
    expect(con / sin).toBeCloseTo(1 + CINCO_ESTRELLAS.ingresos);
    s.liberated[0] = true;
    traspaso(s, []);
    expect(s.cincoEstrellas).toBe(false);
    expect(migrate(JSON.parse(serialize(createInitialState(1)).replace('"cincoEstrellas":false,', ''))).cincoEstrellas).toBe(false);
  });

  it('con el Párroco la reputación baja a mitad de velocidad y sube igual', () => {
    const baja = (parroco: boolean, desde: number) => {
      const s = abierto();
      if (parroco) s.parroquianos.parroco = 0;
      s.reputation = desde;
      const objetivo = peek(s).flows.repTarget;
      tick(s, 1);
      return { paso: s.reputation - desde, objetivo };
    };
    const a = baja(false, 5);
    const b = baja(true, 5);
    expect(a.objetivo).toBeLessThan(5);
    expect(b.paso / a.paso).toBeCloseTo(BENDICION, 2);
    const c = baja(false, 0);
    const d = baja(true, 0);
    expect(c.objetivo).toBeGreaterThan(0);
    expect(d.paso).toBeCloseTo(c.paso);
  });
});


describe('clientes que llegan, atendidos y perdidos', () => {
  it('atendidos y perdidos suman los que llegan, también con la cocina o la sala atascadas', () => {
    for (const id of ['triana', 'macarena', 'arenal', 'temporada2']) {
      const s = buildFixture(id)!;
      const f = flowsOf(s);
      expect(f.lost).toBeGreaterThan(0);
      expect(f.customers + f.lost).toBeCloseTo(f.arrivals, 6);
      expect(f.customers / f.arrivals).toBeCloseTo(f.serviceRatio, 9);
    }
  }, 60_000);

  it('con el bar sin abrir, nadie cuenta como atendido ni como perdido', () => {
    const f = flowsOf(createInitialState(1));
    expect(f.arrivals).toBeGreaterThan(0);
    expect(f.customers).toBe(0);
    expect(f.lost).toBe(0);
  });
});

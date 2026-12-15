import { describe, expect, it } from 'vitest';
import { pourAction } from '../../src/engine/actions';
import { calendar } from '../../src/engine/calendar';
import { computeFlows } from '../../src/engine/economy';
import { collectMods } from '../../src/engine/mods';
import {
  applyPour,
  llenadoAt,
  peldanoRacha,
  perfectHalfWidth,
  POUR_TARGET,
  RACHA_TOPE,
  RACHA_TOPE_LOGRO,
  scoreSlide,
  slideAt,
  TARGET_MAX,
  TARGET_MIN,
  tipHalfWidth,
  TIP_MULT,
} from '../../src/engine/pour';
import { deserialize } from '../../src/engine/save';
import { createInitialState, migrate } from '../../src/engine/state';
import { checkUnlocks } from '../../src/engine/unlocks';
import type { GameEvent, GameState } from '../../src/engine/types';

function ctx(s: GameState) {
  const cal = calendar(s.time);
  const m = collectMods(s, cal);
  return { m, f: computeFlows(s, m, cal) };
}

describe('tirar y deslizar', () => {
  it('la primera cortaita va sola y en la franja de siempre; después la franja cambia de sitio', () => {
    const s = createInitialState();
    expect(s.pour.target).toBe(POUR_TARGET);
    const { m, f } = ctx(s);
    const ev: GameEvent[] = [];
    // la primera no se desliza aunque se le pase un deslizamiento
    const r = pourAction(s, POUR_TARGET, f, m, ev, { stop: null, cliente: 0.5 });
    expect(r).toEqual({ quality: 'perfecta', slide: 'normal', atendida: false, estrellas: null });
    const vistas = new Set<number>();
    for (let i = 0; i < 20; i++) {
      s.time = s.pour.readyAt;
      expect(s.pour.target).toBeGreaterThanOrEqual(TARGET_MIN);
      expect(s.pour.target).toBeLessThanOrEqual(TARGET_MAX);
      vistas.add(Math.round(s.pour.target * 100));
      pourAction(s, s.pour.target, f, m, ev, { stop: 0.5, cliente: 0.5 });
    }
    expect(vistas.size).toBeGreaterThan(5);
  });

  it('la franja de libro es de ±2,5 % y la criadera «pulso» ensancha también la de propina', () => {
    const s = createInitialState();
    expect(perfectHalfWidth(s)).toBeCloseTo(0.025);
    const tip = tipHalfWidth(s);
    s.criaderas.pulso = 2;
    expect(perfectHalfWidth(s)).toBeGreaterThan(0.025);
    expect(tipHalfWidth(s)).toBeGreaterThan(tip);
  });

  it('tres zonas: delante, propina; antes, lo normal; pasado o sin frenar, se rompe', () => {
    const s = createInitialState();
    const tip = tipHalfWidth(s);
    expect(scoreSlide(s, 0.6, 0.6)).toBe('propina');
    expect(scoreSlide(s, 0.6 + tip * 0.9, 0.6)).toBe('propina');
    expect(scoreSlide(s, 0.1, 0.6)).toBe('normal');
    expect(scoreSlide(s, 0.6 + tip * 1.5, 0.6)).toBe('rota');
    expect(scoreSlide(s, null, 0.6)).toBe('rota');
  });

  it('la propina paga ×1,5; el vaso roto no paga y corta la racha', () => {
    const s = createInitialState();
    const { m, f } = ctx(s);
    const ev: GameEvent[] = [];
    s.pour.streak = 5;
    const normal = applyPour(s, f, m, 'buena', false, ev, 'normal');
    const propina = applyPour(s, f, m, 'buena', false, ev, 'propina');
    expect(propina / normal).toBeCloseTo(TIP_MULT);
    expect(s.stats.propinas).toBe(1);
    const sold = s.stats.sold.cortaita;
    const cash = s.cash;
    s.pour.streak = 9;
    expect(applyPour(s, f, m, 'perfecta', true, ev, 'rota')).toBe(0);
    expect(s.cash).toBe(cash);
    expect(s.pour.streak).toBe(0);
    expect(s.stats.vasosRotos).toBe(1);
    expect(s.stats.sold.cortaita).toBe(sold);
  });

  it('a los 25 vasos rotos sale «Manos de mantequilla»', () => {
    const s = createInitialState();
    s.stats.vasosRotos = 25;
    const { f } = ctx(s);
    checkUnlocks(s, f, calendar(s.time), []);
    expect(s.achievements).toHaveProperty('mantequilla');
  });

  it('el grifo acelera al final y el vaso frena por la barra, pero llega a la punta', () => {
    // desigual: empieza más despacio que el constante y acaba igual de lleno
    expect(llenadoAt(0.3, true)).toBeLessThan(llenadoAt(0.3, false));
    expect(llenadoAt(1.35, true)).toBeCloseTo(1);
    // frena: cada tramo recorre menos que el anterior, y al final está en la punta
    expect(slideAt(0.3) - slideAt(0)).toBeGreaterThan(slideAt(1.3) - slideAt(1));
    expect(slideAt(1.3)).toBeCloseTo(1);
  });

  it('las partidas viejas ganan los campos nuevos sin perder nada', () => {
    const old = createInitialState() as unknown as Record<string, any>;
    delete old.pour.target;
    delete old.stats.vasosRotos;
    delete old.stats.propinas;
    old.stats.pours = 40;
    const s = deserialize(JSON.stringify(old));
    expect(s.pour.target).toBe(POUR_TARGET);
    expect(s.stats.vasosRotos).toBe(0);
    expect(s.stats.propinas).toBe(0);
    expect(s.stats.pours).toBe(40);
  });
});

describe('la mejor racha se comparte', () => {
  const racha = (ev: GameEvent[]) => ev.filter((e) => e.type === 'racha');

  it('los peldaños: 10, 25, 50, 75, 100 y después cada 50', () => {
    expect([9, 10, 24, 25, 49, 50, 74, 75, 99, 100, 149, 150, 260].map(peldanoRacha)).toEqual([0, 10, 10, 25, 25, 50, 50, 75, 75, 100, 100, 150, 250]);
  });

  it('avisa al romperse una racha que pasa un peldaño nuevo, y solo una vez por peldaño', () => {
    const s = createInitialState();
    const { m, f } = ctx(s);
    const ev: GameEvent[] = [];
    s.pour.streak = 9;
    applyPour(s, f, m, 'corta', true, ev);
    expect(racha(ev)).toEqual([]);
    s.pour.streak = 12;
    applyPour(s, f, m, 'pasada', true, ev);
    expect(racha(ev)).toEqual([{ type: 'racha', n: 12 }]);
    // otra de 12, y una de 20: mismo peldaño, no se repite
    s.pour.streak = 20;
    applyPour(s, f, m, 'corta', true, ev);
    expect(racha(ev)).toHaveLength(1);
    // un vaso roto también la rompe
    s.pour.streak = 30;
    applyPour(s, f, m, 'perfecta', true, ev, 'rota');
    expect(racha(ev).at(-1)).toEqual({ type: 'racha', n: 30 });
    expect(s.pour.rachaAvisada).toBe(25);
    // mientras se tira bien, no avisa
    applyPour(s, f, m, 'perfecta', true, ev);
    applyPour(s, f, m, 'buena', true, ev);
    expect(racha(ev)).toHaveLength(2);
  });

  it('el grifo automático cobra, pero ni suma racha ni bonus ni la corta', () => {
    const s = createInitialState();
    const { m, f } = ctx(s);
    const ev: GameEvent[] = [];
    for (let i = 0; i < 120; i++) applyPour(s, f, m, 'perfecta', false, ev);
    expect(s.pour.streak).toBe(0);
    expect(s.pour.buffUntil).toBe(0);
    expect(s.stats.mejorRachaAMano).toBe(0);
    checkUnlocks(s, f, calendar(s.time), ev);
    expect(s.achievements.racha10).toBeUndefined();
    expect(s.parroquianos.cunao).toBeUndefined();
    // a mano sí, y una automática «buena» no la corta
    for (let i = 0; i < 10; i++) applyPour(s, f, m, 'perfecta', true, ev);
    applyPour(s, f, m, 'buena', false, ev);
    expect(s.pour.streak).toBe(10);
    checkUnlocks(s, f, calendar(s.time), ev);
    expect(s.achievements.racha10).toBeDefined();
  });

  it('frenar el vaso antes del cliente no corta la racha', () => {
    const s = createInitialState();
    const { m, f } = ctx(s);
    const ev: GameEvent[] = [];
    s.pour.streak = 8;
    applyPour(s, f, m, 'perfecta', true, ev, 'normal');
    expect(s.pour.streak).toBe(9);
  });

  it('las partidas viejas empiezan la racha a mano de cero', () => {
    const viejo = JSON.parse(JSON.stringify(createInitialState()));
    delete viejo.pour.rachaAvisada;
    delete viejo.stats.mejorRachaAMano;
    viejo.version = 6;
    viejo.pour.streak = 300; // con el grifo automático, de antes de la v1.12
    const s = migrate(viejo);
    expect([s.pour.rachaAvisada, s.pour.streak, s.stats.mejorRachaAMano]).toEqual([0, 0, 0]);
  });

  it('v7 → v8: la racha que se queda es la de a mano, y el récord con el automático se va', () => {
    const viejo = JSON.parse(JSON.stringify(createInitialState()));
    viejo.version = 7;
    viejo.pour.streak = 140;
    viejo.pour.aMano = 12;
    viejo.stats.bestStreak = 400;
    const s = migrate(viejo) as unknown as { pour: Record<string, unknown>; stats: Record<string, unknown> };
    expect(s.pour.streak).toBe(12);
    expect('aMano' in s.pour).toBe(false);
    expect('bestStreak' in s.stats).toBe(false);
  });

  it('«El grifo es tuyo» a las 100 seguidas sube el tope de la racha al 30 %', () => {
    const s = createInitialState();
    const { m, f } = ctx(s);
    const ev: GameEvent[] = [];
    s.pour.streak = 40;
    applyPour(s, f, m, 'perfecta', true, ev);
    expect(s.pour.buffPct).toBeCloseTo(RACHA_TOPE);
    s.stats.mejorRachaAMano = 100;
    checkUnlocks(s, f, calendar(s.time), ev);
    expect(s.achievements.racha100).toBeDefined();
    applyPour(s, f, m, 'perfecta', true, ev);
    expect(s.pour.buffPct).toBeCloseTo(RACHA_TOPE_LOGRO);
  });
});

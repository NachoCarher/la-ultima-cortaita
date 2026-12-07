import { describe, expect, it } from 'vitest';
import { CRIADERAS, CRIADERA_MAP } from '../../src/content/criaderas';
import { UPGRADE_MAP } from '../../src/content/upgrades';
import { bestUpgradeFor } from '../../src/engine/autobuy';
import { calendar } from '../../src/engine/calendar';
import { recipeDemand } from '../../src/engine/costs';
import { computeFlows, revenueToWin, SHARE_TO_WIN } from '../../src/engine/economy';
import { collectMods } from '../../src/engine/mods';
import { earnedForSolera, soleraGain } from '../../src/engine/prestige';
import { createInitialState } from '../../src/engine/state';

describe('criaderas: textos generados a partir de los datos', () => {
  it('cada criadera dice qué hace y, si tiene niveles, qué da en cada uno', () => {
    for (const c of CRIADERAS) {
      expect(c.blurb, c.id).toMatch(/\S/);
      expect(c.blurb, c.id).not.toMatch(/NaN|undefined|Infinity/);
      if (c.maxLevel > 1) {
        expect(c.effect, `${c.id} sin effect`).toBeTypeOf('function');
        for (let n = 1; n <= c.maxLevel; n++) {
          const t = c.effect!(n);
          expect(t, `${c.id} nivel ${n}`).toMatch(/\d/);
          expect(t, `${c.id} nivel ${n}`).not.toMatch(/NaN|undefined|Infinity/);
        }
      }
    }
  });
  it('el texto sale del mismo número que usa el motor', () => {
    const per = CRIADERA_MAP.barril.per;
    expect(CRIADERA_MAP.barril.effect!(2)).toBe(`+${Math.round(per * 200)} % de ingresos`);
    const s = createInitialState();
    const cal = calendar(s.time);
    const base = collectMods(s, cal).income;
    s.criaderas.barril = 2;
    expect(collectMods(s, cal).income / base).toBeCloseTo(1 + 2 * per);
  });
  it('lo que hay que ganar para n puntos de Solera da justo esos puntos', () => {
    const s = createInitialState();
    for (const bodega of [0, 3]) {
      s.criaderas.bodega = bodega;
      for (const n of [1, 2, 7]) {
        s.runEarned = earnedForSolera(s, n) * 1.0001;
        expect(soleraGain(s)).toBe(n);
        s.runEarned = earnedForSolera(s, n) * 0.999;
        expect(soleraGain(s)).toBe(n - 1);
      }
    }
  });
});

describe('cuota como pulso', () => {
  it('facturando lo que falta, la cuota objetivo llega justo al 51 %', () => {
    const s = createInitialState();
    s.reputation = 3.8;
    const cal = calendar(s.time);
    const f = computeFlows(s, collectMods(s, cal), cal);
    const gap = revenueToWin(s, f);
    expect(gap).toBeGreaterThan(0);
    const attraction = (f.revenue + gap) * (s.reputation / 3);
    expect(attraction / (attraction + f.rivalStrength)).toBeCloseTo(SHARE_TO_WIN);
  });
  it('si ya se factura bastante, no falta nada', () => {
    const s = createInitialState();
    const cal = calendar(s.time);
    const f = { ...computeFlows(s, collectMods(s, cal), cal) };
    f.revenue = f.rivalStrength * 10;
    expect(revenueToWin(s, f)).toBe(0);
  });
});

describe('sala', () => {
  it('camareros y PDA están en Sala', () => {
    expect(UPGRADE_MAP.camareros.category).toBe('sala');
    expect(UPGRADE_MAP.pda.category).toBe('sala');
  });
  it('el botón del cuello de botella señala una mejora que alivia lo que frena', () => {
    const s = createInitialState();
    s.cash = 1e6;
    const cal = calendar(s.time);
    const id = bestUpgradeFor(s, cal, 'sala', ['camareros', 'pda', 'grifos']);
    expect(id && UPGRADE_MAP[id].category).toBe('sala');
    // en la barra cuenta también el personal de Equipo que trabaja en ella
    const bar = bestUpgradeFor(s, cal, 'barra', ['barman']);
    expect(bar).toBe('barman');
    expect(bestUpgradeFor(s, cal, 'cocina', ['barman'])).toBeNull();
  });
});

describe('recetas', () => {
  it('lo que se pide sube con la receta, con tope y sin saltos en los hitos', () => {
    expect(recipeDemand(0)).toBe(1);
    expect(recipeDemand(10)).toBeCloseTo(1.2);
    expect(recipeDemand(1000)).toBe(3);
  });
});

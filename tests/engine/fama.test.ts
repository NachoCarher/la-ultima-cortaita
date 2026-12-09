import { describe, expect, it } from 'vitest';
import { BARRIOS } from '../../src/content/barrios';
import { FAMA, UPGRADES } from '../../src/content/upgrades';
import { buyUpgrade, previewRep, upgradeCost } from '../../src/engine/actions';
import { AUTO_CATS, autobuy } from '../../src/engine/autobuy';
import { calendar, FRANJAS, JORNADA } from '../../src/engine/calendar';
import { reputacionObjetivo } from '../../src/engine/economy';
import { baseMods, collectMods } from '../../src/engine/mods';
import { createInitialState } from '../../src/engine/state';
import type { GameEvent } from '../../src/engine/types';
import { charlaId, charlaPendiente } from '../../src/ui/tutorial/charlas';

const FAMAS = UPGRADES.filter((u) => u.category === 'fama').map((u) => u.id);

/** Calendario de la primera jornada en la franja `id`. */
const enFranja = (id: string) => calendar(FRANJAS.find((f) => f.id === id)!.from * JORNADA + 1);

describe('Fama en Mejoras', () => {
  it('hay cinco mejoras de Fama y ninguna se pasa de su tope', () => {
    expect(FAMAS).toEqual(['limpieza', 'resenas', 'trato', 'refuerzoMediodia', 'refuerzoNoche']);
    for (const id of FAMAS) expect(UPGRADES.find((u) => u.id === id)!.maxLevel).toBeGreaterThan(0);
  });

  it('cuestan en proporción a lo que factura Brunchify en el barrio', () => {
    const s = createInitialState(1);
    const sb = upgradeCost(s, 'limpieza', 1);
    expect(sb).toBeCloseTo(FAMA.base.limpieza * BARRIOS[0].rival);
    s.barrio = 1;
    expect(upgradeCost(s, 'limpieza', 1) / sb).toBeCloseTo(BARRIOS[1].rival / BARRIOS[0].rival);
    s.season = 1;
    expect(upgradeCost(s, 'limpieza', 1) / sb).toBeCloseTo((BARRIOS[1].rival / BARRIOS[0].rival) * 60);
  });

  it('Limpieza y Reseñas al máximo suman +0,6 de reputación, a cualquier hora', () => {
    const s = createInitialState(1);
    s.upgrades.limpieza = FAMA.niveles;
    s.upgrades.resenas = FAMA.niveles;
    for (const f of FRANJAS) expect(collectMods(s, enFranja(f.id)).repBonus - collectMods(createInitialState(1), enFranja(f.id)).repBonus).toBeCloseTo(0.6);
  });

  it('el Trato perdona hasta un 25 % siempre y cada Refuerzo otro 25 % solo en su franja', () => {
    const s = createInitialState(1);
    s.upgrades.trato = FAMA.niveles;
    s.upgrades.refuerzoMediodia = FAMA.nivelesRefuerzo;
    s.upgrades.refuerzoNoche = FAMA.nivelesRefuerzo;
    expect(collectMods(s, enFranja('desayuno')).perdon).toBeCloseTo(0.25);
    expect(collectMods(s, enFranja('tarde')).perdon).toBeCloseTo(0.25);
    expect(collectMods(s, enFranja('mediodia')).perdon).toBeCloseTo(0.5);
    expect(collectMods(s, enFranja('noche')).perdon).toBeCloseTo(0.5);
  });

  it('el perdón quita parte de lo que falla antes de la fórmula, que no cambia', () => {
    const m = baseMods();
    const sin = reputacionObjetivo(0.6, 0.2, m);
    expect(sin).toBeCloseTo(0.6 + 4.4 * Math.pow(0.6, 1.5));
    m.perdon = 0.5;
    expect(reputacionObjetivo(0.6, 0.2, m)).toBeCloseTo(0.6 + 4.4 * Math.pow(0.8, 1.5));
    m.perdon = 1;
    expect(reputacionObjetivo(0.1, 0.9, m)).toBeCloseTo(5);
    // con el servicio perfecto, el perdón no da nada
    expect(reputacionObjetivo(1, 0, m)).toBeCloseTo(reputacionObjetivo(1, 0, baseMods()));
  });

  it('el Refuerzo de noche dice lo que da de noche aunque ahora sea mediodía', () => {
    const s = createInitialState(1);
    s.stats.pours = 1;
    s.upgrades.pizarra = 30; // más gente de la que cabe: el servicio falla
    const mediodia = enFranja('mediodia');
    expect(previewRep(s, mediodia, 'refuerzoNoche', 1)).toBeGreaterThan(0);
    expect(previewRep(s, mediodia, 'limpieza', 1)).toBeCloseTo(FAMA.rep);
  });

  it('el Encargado no compra Fama y comprarla no da saltos de hito', () => {
    const s = createInitialState(1);
    s.stats.pours = 1;
    s.cash = 1e9;
    autobuy(s, calendar(s.time), new Set(AUTO_CATS), [], 200);
    for (const id of FAMAS) expect(s.upgrades[id] ?? 0).toBe(0);
    const ev: GameEvent[] = [];
    s.cash = 1e12;
    expect(buyUpgrade(s, 'limpieza', FAMA.niveles, ev)).toBe(true);
    expect(ev.some((e) => e.type === 'milestone')).toBe(false);
  });

  it('Manolo la cuenta una vez, cuando se puede pagar la primera y no durante el tutorial', () => {
    const s = createInitialState(1);
    s.stats.pours = 1;
    s.seenBarrioIntro = 0;
    s.cash = upgradeCost(s, 'limpieza', 1);
    expect(charlaPendiente(s)).toBeNull(); // tutorial en curso
    s.tutorial.done = true;
    expect(charlaPendiente(s)?.id).toBe('fama');
    s.tutorial.tips.push(charlaId('fama'));
    expect(charlaPendiente(s)).toBeNull();
    s.tutorial.tips = [];
    s.cash = 0;
    expect(charlaPendiente(s)).toBeNull();
  });
});

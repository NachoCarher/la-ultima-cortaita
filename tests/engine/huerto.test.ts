import { describe, expect, it } from 'vitest';
import { HUERTO } from '../../src/content/barrios';
import { harvest, plant } from '../../src/engine/actions';
import { calendar, JORNADA } from '../../src/engine/calendar';
import { collectMods } from '../../src/engine/mods';
import { serialize } from '../../src/engine/save';
import { createInitialState, migrate } from '../../src/engine/state';
import { tick } from '../../src/engine/tick';
import { cropGrowTime, CROPS, huertoEfecto } from '../../src/engine/twists';
import type { GameEvent, GameState } from '../../src/engine/types';

/** Partida en Miraflores, con el bar abierto. */
function miraflores(barrio = 3): GameState {
  const s = createInitialState(7);
  s.stats.pours = 1;
  s.tutorial.done = true;
  s.barrio = barrio;
  return s;
}

/** Avanza `secs` en pasos de 1 s y devuelve los eventos de cosecha lista. */
function avanza(s: GameState, secs: number) {
  const out: Extract<GameEvent, { type: 'cosechaLista' }>[] = [];
  for (let i = 0; i < secs; i++) for (const e of tick(s, 1).events) if (e.type === 'cosechaLista') out.push(e);
  return out;
}

describe('huertos de Miraflores (#61)', () => {
  it('lo que da cada cosecha sale de HUERTO, a la mitad en El Salvador', () => {
    expect(huertoEfecto(miraflores())).toEqual({ jornadas: HUERTO.jornadas, demanda: HUERTO.demanda, precio: HUERTO.precio, rep: HUERTO.rep });
    const sal = huertoEfecto(miraflores(10));
    expect(sal.demanda).toBeCloseTo(HUERTO.demanda / 2);
    expect(sal.rep).toBeCloseTo(HUERTO.rep / 2);
    expect(sal.jornadas).toBe(HUERTO.jornadas);
  });

  it('recoger deja el cultivo del huerto del bar las jornadas de HUERTO, con su efecto', () => {
    const s = miraflores();
    plant(s, 0);
    s.time += cropGrowTime(s);
    const antes = collectMods(s, calendar(s.time)).repBonus;
    expect(harvest(s, 0, [])).toBe(true);
    expect(s.twist.km0Until[0]).toBe(s.time + HUERTO.jornadas * JORNADA);
    expect(collectMods(s, calendar(s.time)).repBonus).toBeCloseTo(antes + HUERTO.rep);
  });

  it('avisa una vez por cosecha y junta los cultivos que maduran a la vez', () => {
    const s = miraflores();
    plant(s, 0);
    plant(s, 2);
    const ev = avanza(s, Math.ceil(cropGrowTime(s)) + 5);
    expect(ev).toEqual([{ type: 'cosechaLista', crops: [0, 2] }]);
    // no se repite mientras sigan listos
    expect(avanza(s, 30)).toEqual([]);
    // recoger y volver a plantar: avisa otra vez en la siguiente cosecha
    harvest(s, 0, []);
    plant(s, 0);
    expect(avanza(s, Math.ceil(cropGrowTime(s)) + 5)).toEqual([{ type: 'cosechaLista', crops: [0] }]);
  });

  it('con el abuelo del huerto no avisa: planta y recoge él', () => {
    const s = miraflores();
    s.parroquianos.abuelo = 1;
    expect(avanza(s, Math.ceil(cropGrowTime(s)) + 5)).toEqual([]);
    expect(s.stats.harvests).toBe(CROPS.length);
  });

  it('fuera de Miraflores y El Salvador no avisa', () => {
    const s = miraflores(2);
    s.twist.crops[0].plantedAt = 0;
    expect(avanza(s, Math.ceil(cropGrowTime(s)) + 5)).toEqual([]);
  });

  it('las partidas de antes rellenan cosechaAvisada', () => {
    const old = JSON.parse(serialize(miraflores()));
    delete old.twist.cosechaAvisada;
    expect(migrate(old).twist.cosechaAvisada).toEqual([false, false, false, false]);
  });
});

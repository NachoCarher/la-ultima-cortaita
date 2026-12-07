// Giros de cada barrio. Cada uno aporta modificadores, lógica por tick y por jornada.
import { has, JORNADA, type Calendar } from './calendar';
import type { Mods } from './mods';
import { rand } from './rng';
import { crl, crPer, grantAchievement, grantParroquiano, hasP, mulP, mulPrice } from './util';
import type { Flows, GameEvent, GameState, ProductId } from './types';

export type TwistId = 'freidora' | 'semanaSanta' | 'huerto' | 'resenas' | 'guiris' | 'derbi' | 'feria' | 'precios' | 'sede';

const BY_BARRIO: Record<number, TwistId> = {
  1: 'freidora',
  2: 'semanaSanta',
  3: 'huerto',
  4: 'resenas',
  5: 'guiris',
  6: 'derbi',
  7: 'feria',
  8: 'precios',
  9: 'sede',
};

/** Intensidad de un giro en el barrio actual: 1 en su barrio, 0,5 en El Salvador. */
export function twistLevel(s: GameState, t: TwistId): number {
  if (s.barrio === 10) return 0.5;
  return BY_BARRIO[s.barrio] === t ? 1 : 0;
}

export function activeTwists(s: GameState): TwistId[] {
  if (s.barrio === 10) return Object.values(BY_BARRIO);
  const t = BY_BARRIO[s.barrio];
  return t ? [t] : [];
}

// ───────── Huertos de Miraflores ─────────
export const CROPS: { id: string; name: string; products: ProductId[]; sprite: string }[] = [
  { id: 'papas', name: 'Papas', products: ['papas', 'ensaladilla'], sprite: 'c_papa' },
  { id: 'pimientos', name: 'Pimientos', products: ['serranito', 'pavias'], sprite: 'c_pimiento' },
  { id: 'espinacas', name: 'Espinacas', products: ['espinacas'], sprite: 'c_espinaca' },
  { id: 'cebolletas', name: 'Cebolletas', products: ['tortillitas', 'pringa'], sprite: 'c_cebolleta' },
];

export function cropGrowTime(s: GameState) {
  return JORNADA / Math.pow(crPer('abono'), crl(s, 'abono'));
}

export function cropProgress(s: GameState, i: number) {
  const c = s.twist.crops[i];
  if (c.plantedAt === null) return -1;
  return Math.min(1, (s.time - c.plantedAt) / cropGrowTime(s));
}

export function isDerbiDay(cal: Calendar) {
  return cal.j % 3 === 1;
}

export function isFeria(cal: Calendar) {
  return has(cal, 'feria');
}

export function aceiteChangeCost(flows: Flows) {
  return Math.max(5, flows.revenue * 20);
}

// ───────── Modificadores ─────────
export function twistMods(s: GameState, cal: Calendar, m: Mods) {
  const t = s.twist;

  const fr = twistLevel(s, 'freidora');
  if (fr) {
    if (t.aceite > 0.75) m.fried *= 1 + 0.3 * fr;
    else if (t.aceite < 0.15) {
      m.fried *= 1 - 0.7 * fr;
      m.repBonus -= 1.2 * fr;
    } else if (t.aceite < 0.35) {
      m.fried *= 1 - 0.4 * fr;
      m.repBonus -= 0.8 * fr;
    }
    if (has(cal, 'vela')) {
      m.traffic *= 1 + 0.3 * fr;
      m.fried *= 1 + 0.3 * fr;
    }
  }

  const ss = twistLevel(s, 'semanaSanta');
  if (ss) {
    if (cal.franja === 'noche') m.traffic *= 1 + 0.3 * ss; // ensayos de costaleros
    const cuaresma = has(cal, 'cuaresma');
    const semana = has(cal, 'semanaSanta');
    if (cuaresma) m.traffic *= 1 + 0.3 * ss;
    if (semana) {
      m.traffic *= 1 + 0.6 * ss;
      if (cal.franja === 'noche') m.traffic *= 1 + 3 * ss; // la Madrugá
    }
    const cuadrilla = s.upgrades.cuadrilla ?? 0;
    if ((cuaresma || semana) && cuadrilla > 0) {
      const f = 1 + 0.35 * cuadrilla;
      m.station.aforo *= f;
      m.station.barra *= f;
      m.station.cocina *= f;
      m.station.sala *= f;
    }
  }

  const hu = twistLevel(s, 'huerto');
  if (hu) {
    let active = 0;
    CROPS.forEach((c, i) => {
      if (t.km0Until[i] > s.time) {
        active++;
        for (const p of c.products) {
          mulP(m, p, 1 + 0.3 * hu);
          mulPrice(m, p, 1 + 0.25 * hu);
        }
      }
    });
    m.repBonus += 0.15 * active * hu;
  }

  const re = twistLevel(s, 'resenas');
  if (re) {
    m.repSpeed *= 1 + 2 * re;
    m.lostPenalty *= 1 + re;
    if (s.service >= 0.98) m.income *= 1 + 0.25 * re;
  }

  const gu = twistLevel(s, 'guiris');
  if (gu) {
    m.price *= 1 + 0.35 * gu * (hasP(s, 'kevin') ? 1.1 : 1);
    m.traffic *= 1 - (1 - t.autenticidad) * 0.45 * gu;
    m.repBonus -= (1 - t.autenticidad) * 1.5 * gu;
    if (t.paella) m.available.paella = true;
  }

  const de = twistLevel(s, 'derbi');
  if (de) {
    if (isDerbiDay(cal)) {
      m.traffic *= 1 + 0.8 * de;
      mulP(m, 'cortaita', 1 + 2 * de);
      mulP(m, 'tercio', 1 + 2 * de);
    }
    if (t.derbiMoodUntil > s.time) {
      if (t.derbiMood > 0) m.traffic *= 1 + 0.4 * de;
      else if (t.derbiMood < 0) m.traffic *= t.bando === 'betis' ? 1 - 0.05 * de : 1 - 0.25 * de; // manque pierda
    }
  }

  const fe = twistLevel(s, 'feria');
  if (fe) {
    const caseta = s.upgrades.caseta ?? 0;
    if (isFeria(cal)) {
      m.traffic *= 1 + 0.5 * fe;
      mulP(m, 'rebujito', 1 + 4 * fe);
      if (caseta > 0) {
        m.station.barra *= 1 + 0.6 * caseta;
        m.station.aforo *= 1 + 0.6 * caseta;
      }
    } else {
      mulP(m, 'rebujito', 1 + 0.5 * fe);
    }
  }

  const pr = twistLevel(s, 'precios');
  if (pr) m.price *= 1 + 0.1 * pr;
}

// ───────── Lógica por tick ─────────
export function twistTick(s: GameState, dt: number, flows: Flows, events: GameEvent[]) {
  const t = s.twist;

  const fr = twistLevel(s, 'freidora');
  if (fr) {
    t.aceite = Math.max(0, t.aceite - (dt / 2400) * fr);
    if (t.aceite < 0.3 && crl(s, 'aceiteGranel') > 0) {
      const cost = aceiteChangeCost(flows);
      if (s.cash >= cost) {
        s.cash -= cost;
        t.aceite = 1;
        s.stats.aceiteChanges++;
      }
    }
  }

  const gu = twistLevel(s, 'guiris');
  if (gu) {
    const total = Object.values(flows.served).reduce((a, b) => a + (b ?? 0), 0);
    const paella = flows.served.paella ?? 0;
    if (t.paella && total > 0) {
      const drain = (paella / total) * 0.004 * (1 - crPer('paellaBuena') * crl(s, 'paellaBuena'));
      t.autenticidad = Math.max(0, t.autenticidad - drain * dt);
      s.stats.paellasSold += (paella / 60) * dt;
    } else {
      t.autenticidad = Math.min(1, t.autenticidad + 0.0004 * dt);
    }
  }

  // El abuelo del huerto planta y cosecha solo
  if (twistLevel(s, 'huerto') && hasP(s, 'abuelo')) {
    for (let i = 0; i < CROPS.length; i++) {
      if (t.crops[i].plantedAt === null) t.crops[i].plantedAt = s.time;
      else if (cropProgress(s, i) >= 1) harvestCrop(s, i, events);
    }
  }
}

export function plantCrop(s: GameState, i: number) {
  if (s.twist.crops[i].plantedAt !== null) return false;
  s.twist.crops[i].plantedAt = s.time;
  return true;
}

export function harvestCrop(s: GameState, i: number, events: GameEvent[]) {
  if (cropProgress(s, i) < 1) return false;
  s.twist.km0Until[i] = s.time + 2 * JORNADA;
  s.twist.crops[i].plantedAt = hasP(s, 'abuelo') ? s.time : null;
  s.stats.harvests++;
  events.push({ type: 'harvest', crop: i });
  return true;
}

// ───────── Lógica por jornada ─────────
export function twistJornadaEnd(s: GameState, ended: Calendar, events: GameEvent[]) {
  const de = twistLevel(s, 'derbi');
  if (de && isDerbiDay(ended) && s.twist.bando) {
    const won = rand(s) < 0.5;
    s.twist.derbiMood = won ? 1 : -1;
    s.twist.derbiMoodUntil = s.time + JORNADA;
    if (won) s.stats.derbisWon++;
    events.push({ type: 'derbi', won });
    if (won) grantParroquiano(s, s.twist.bando === 'betis' ? 'pirri' : 'bufanda', events);
    else grantAchievement(s, 'manquePierda', events);
  }
}

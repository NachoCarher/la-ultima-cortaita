// Giros de cada barrio. Cada uno aporta modificadores, lógica por tick y por jornada.
import { has, JORNADA, type Calendar } from './calendar';
import type { Mods } from './mods';
import { rand } from './rng';
import { HUERTO } from '../content/barrios';
import { CANTE } from '../content/upgrades';
import { crl, crPer, grantAchievement, grantParroquiano, hasP, mulP, mulPrice } from './util';
import type { Flows, GameEvent, GameState, ProductId } from './types';

export type TwistId = 'cante' | 'semanaSanta' | 'huerto' | 'resenas' | 'guiris' | 'derbi' | 'feria' | 'precios' | 'sede';

const BY_BARRIO: Record<number, TwistId> = {
  1: 'cante',
  2: 'semanaSanta',
  3: 'huerto',
  4: 'resenas',
  5: 'guiris',
  6: 'derbi',
  7: 'feria',
  8: 'precios',
  9: 'sede',
};

/** El barrio de un giro (La Macarena para Semana Santa…). */
export const barrioDelGiro = (t: TwistId) => Number(Object.keys(BY_BARRIO).find((k) => BY_BARRIO[Number(k)] === t));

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

/** Lo que da cada cultivo del huerto del bar, a la intensidad del giro en este barrio (la duración no cambia). */
export function huertoEfecto(s: GameState) {
  const level = twistLevel(s, 'huerto');
  return { jornadas: HUERTO.jornadas, demanda: HUERTO.demanda * level, precio: HUERTO.precio * level, rep: HUERTO.rep * level };
}

/** ¿Es del huerto del bar lo de este cultivo ahora mismo? */
export const delHuerto = (s: GameState, i: number) => s.twist.km0Until[i] > s.time;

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

// ───────── Noche de cante (Triana) ─────────
/** Niveles del cuadro flamenco contratado (y su suma). */
export function cuadroLevels(s: GameState) {
  const u = s.upgrades;
  const c = { cantaor: u.cantaor ?? 0, guitarrista: u.guitarrista ?? 0, bailaora: u.bailaora ?? 0 };
  return { ...c, total: c.cantaor + c.guitarrista + c.bailaora };
}

/**
 * Lo que da el cuadro cuando actúa (de noche), a la intensidad del giro en este barrio:
 * reputación sumada, y bebida, clientes y aforo como multiplicadores.
 */
export function canteEfecto(s: GameState) {
  const level = twistLevel(s, 'cante');
  const c = cuadroLevels(s);
  return {
    rep: CANTE.cantaor * c.cantaor * level,
    bebida: 1 + CANTE.guitarrista * c.guitarrista * level,
    clientes: 1 + CANTE.bailaora * c.bailaora * level,
    aforo: Math.max(CANTE.aforoMin, 1 - CANTE.aforo * c.total * level),
  };
}

/** Lo que dan las fiestas de la Velá de Santa Ana a clientes y fritos, a la intensidad del giro. */
export const velaEfecto = (s: GameState) => 1 + VELA * twistLevel(s, 'cante');
const VELA = 0.3;

/** De noche actúa el cuadro: cada artista da lo suyo y todos ocupan aforo. */
function canteMods(s: GameState, m: Mods) {
  if (!cuadroLevels(s).total) return;
  const e = canteEfecto(s);
  m.repBonus += e.rep;
  m.kind.bebida *= e.bebida;
  m.traffic *= e.clientes;
  m.station.aforo *= e.aforo;
}

// ───────── Modificadores ─────────
export function twistMods(s: GameState, cal: Calendar, m: Mods) {
  const t = s.twist;

  if (twistLevel(s, 'cante')) {
    if (has(cal, 'vela')) {
      m.traffic *= velaEfecto(s);
      m.fried *= velaEfecto(s);
    }
    if (cal.franja === 'noche') canteMods(s, m);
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

  if (twistLevel(s, 'huerto')) {
    const e = huertoEfecto(s);
    let active = 0;
    CROPS.forEach((c, i) => {
      if (delHuerto(s, i)) {
        active++;
        for (const p of c.products) {
          mulP(m, p, 1 + e.demanda);
          mulPrice(m, p, 1 + e.precio);
        }
      }
    });
    m.repBonus += e.rep * active;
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

  if (twistLevel(s, 'huerto')) {
    // El abuelo del huerto planta y cosecha solo
    if (hasP(s, 'abuelo')) {
      for (let i = 0; i < CROPS.length; i++) {
        if (t.crops[i].plantedAt === null) t.crops[i].plantedAt = s.time;
        else if (cropProgress(s, i) >= 1) harvestCrop(s, i, events);
      }
    } else {
      // sin él, se avisa una vez de cada cosecha lista; las que maduran a la vez van en el mismo aviso
      const listas: number[] = [];
      for (let i = 0; i < CROPS.length; i++) {
        if (!t.cosechaAvisada[i] && cropProgress(s, i) >= 1) {
          t.cosechaAvisada[i] = true;
          listas.push(i);
        }
      }
      if (listas.length) events.push({ type: 'cosechaLista', crops: listas });
    }
  }
}

export function plantCrop(s: GameState, i: number) {
  if (s.twist.crops[i].plantedAt !== null) return false;
  s.twist.crops[i].plantedAt = s.time;
  s.twist.cosechaAvisada[i] = false;
  return true;
}

export function harvestCrop(s: GameState, i: number, events: GameEvent[]) {
  if (cropProgress(s, i) < 1) return false;
  s.twist.km0Until[i] = s.time + HUERTO.jornadas * JORNADA;
  s.twist.crops[i].plantedAt = hasP(s, 'abuelo') ? s.time : null;
  s.twist.cosechaAvisada[i] = false;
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

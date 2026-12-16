// Partidas de prueba para revisar la interfaz (sobre todo en móvil) sin jugar horas.
// Se generan con el propio motor: el Encargado compra con criterio y el reloj avanza con tick,
// así que no se quedan viejas cuando cambian el contenido o el balance.
import { BARRIOS } from '../content/barrios';
import { PARROQUIANOS } from '../content/parroquianos';
import { PRODUCTS } from '../content/products';
import { buyUpgrade, upgradeCost } from '../engine/actions';
import { autobuy, AUTO_CATS } from '../engine/autobuy';
import { calendar, JORNADA, START_Q } from '../engine/calendar';
import { isOffered } from '../engine/economy';
import { FEATURES } from '../engine/reveal';
import { createInitialState } from '../engine/state';
import { tick } from '../engine/tick';
import { cropGrowTime } from '../engine/twists';
import { CHARLAS, charlaId } from '../ui/tutorial/charlas';
import type { GameEvent, GameState } from '../engine/types';
import { TABS } from '../ui/tabs';

export interface Fixture {
  id: string;
  name: string;
  blurb: string;
  build: () => GameState;
}

const SEED = 20261206;

/** Jornada (desde el inicio) que cae en la quincena q (0..23) del año `year` de partida. */
function jornadaEnQuincena(q: number, year = 0) {
  return ((q - START_Q + 24) % 24) + 24 * year;
}

/** Partida con el tutorial hecho y todo el dashboard a la vista. */
function base(): GameState {
  const s = createInitialState(SEED);
  s.ui = [...FEATURES];
  s.uiSeen = [...FEATURES];
  s.tutorial = { paso: 'fin', done: true, tips: [...TABS.map((t) => t.id), ...CHARLAS.map((c) => charlaId(c.id))], v2: true };
  s.stats.pours = 1; // el bar ya abierto
  return s;
}

/** Pone el reloj en la quincena q, a una `fraccion` de la jornada (0 abre a las 8:00; 0,8 ya es de noche). */
function situar(s: GameState, q: number, fraccion: number, year = 0) {
  s.time = (jornadaEnQuincena(q, year) + fraccion) * JORNADA;
  s.runTime = s.time;
}

function liberarHasta(s: GameState, barrio: number) {
  for (let i = 0; i < barrio; i++) {
    s.liberated[i] = true;
    s.libreta.barrios[i] = true;
  }
  s.barrio = barrio;
  s.stats.traspasos = barrio;
}

function parroquianos(s: GameState, n: number) {
  PARROQUIANOS.slice(0, n).forEach((p, i) => (s.parroquianos[p.id] = i * 60));
}

function logros(s: GameState, ids: string[]) {
  ids.forEach((id, i) => (s.achievements[id] = i * 60));
}

/** Gasta un presupuesto como lo haría el Encargado (con él contratado) y apunta en la libreta lo desbloqueado. */
function crecer(s: GameState, caja: number, pasos: number) {
  const ev: GameEvent[] = [];
  s.cash = caja;
  for (const id of ['encargado', 'tiradorAuto']) if (upgradeCost(s, id, 1) <= s.cash * 0.2) buyUpgrade(s, id, 1, ev);
  autobuy(s, calendar(s.time), new Set(AUTO_CATS), ev, pasos);
  for (const p of PRODUCTS) if (s.products[p.id].unlocked) s.libreta.products[p.id] = true;
  for (const c of AUTO_CATS) s.settings.autobuy[c] = true;
}

/** Deja que cuota y reputación se asienten y vuelve a poner el reloj donde estaba (misma quincena y franja). */
function reposar(s: GameState, segundos: number) {
  const time = s.time;
  for (let t = 0; t < segundos; t += 10) tick(s, 10);
  s.time = time;
  s.runTime = time;
  s.history.lastSampleAt = -Infinity;
}

export const FIXTURES: Fixture[] = [
  {
    id: 'inicio',
    name: 'Recién abierto',
    blurb: 'San Bernardo, primer minuto y tutorial de Er Manolo.',
    build: () => createInitialState(SEED),
  },
  {
    id: 'triana',
    name: 'Triana con cante',
    blurb: 'Segundo barrio, freidora con el aceite sucio y cuadro flamenco; temporada de caracoles, de noche.',
    build: () => {
      const s = base();
      liberarHasta(s, 1);
      s.soleraTotal = 7;
      s.solera = 2;
      s.criaderas = { barril: 2, lata: 1 };
      situar(s, 9, 0.8);
      parroquianos(s, 4);
      logros(s, ['primeraCana', 'cash1k', 'liberado1', 'traspaso1']);
      // la freidora, aunque el Encargado aún no la vea rentable: es lo que se quiere probar
      s.cash = 1e5;
      buyUpgrade(s, 'freidora', 8, []);
      for (const id of ['cantaor', 'guitarrista', 'bailaora']) buyUpgrade(s, id, 1, []);
      crecer(s, 3e6, 800);
      s.twist.aceite = 0.4;
      reposar(s, 600);
      s.cash = 12_345;
      return s;
    },
  },
  {
    id: 'macarena',
    name: 'La Macarena en Semana Santa',
    blurb: 'Tercer barrio, primera hora de la Semana Santa y sin elegir aún qué hace el bar (con el palco exclusivo).',
    build: () => {
      const s = base();
      liberarHasta(s, 2);
      s.soleraTotal = 21;
      s.solera = 5;
      s.criaderas = { barril: 3, lata: 2 };
      situar(s, 6, 0.08);
      parroquianos(s, 6);
      logros(s, ['primeraCana', 'cash1k', 'liberado1', 'traspaso1']);
      crecer(s, 4e6, 1000);
      reposar(s, 600);
      // al reposar, el Encargado ya habría elegido: se deja la decisión sin tomar, que es lo que se quiere probar
      s.eventos = {};
      s.cash = 54_321;
      return s;
    },
  },
  {
    id: 'miraflores',
    name: 'Miraflores con cosecha',
    blurb: 'Cuarto barrio, sin el abuelo del huerto: dos cultivos para recoger, uno creciendo y otro vacío (aún del huerto del bar).',
    build: () => {
      const s = base();
      liberarHasta(s, 3);
      s.soleraTotal = 40;
      s.solera = 6;
      s.criaderas = { barril: 3, lata: 2 };
      situar(s, 11, 0.3);
      parroquianos(s, 8); // el abuelo es el noveno: no viene
      logros(s, ['primeraCana', 'cash1k', 'liberado1', 'traspaso1']);
      crecer(s, 2e7, 1000);
      reposar(s, 600);
      const crece = cropGrowTime(s);
      s.twist.crops = [{ plantedAt: s.time - crece * 1.2 }, { plantedAt: s.time - crece * 1.1 }, { plantedAt: s.time - crece * 0.4 }, { plantedAt: null }];
      s.twist.km0Until = [0, 0, 0, s.time + 1.2 * JORNADA];
      s.twist.cosechaAvisada = [false, false, false, false];
      s.cash = 76_543;
      return s;
    },
  },
  {
    id: 'arenal',
    name: 'El Arenal en Feria',
    blurb: 'Noveno barrio, precios libres, carta casi entera y mucha Solera; Feria de Abril a mediodía.',
    build: () => {
      const s = base();
      liberarHasta(s, 8);
      s.soleraTotal = 312;
      s.solera = 30;
      s.criaderas = { barril: 12, lata: 6, siesta: 4, pulso: 3, recetario: 2, carta: 1, encargadoFijo: 1, aceiteGranel: 1, gabinete: 1, fieles: 6, manoSanto: 6, fama: 2 };
      situar(s, 7, 0.3, 1);
      s.twist.bando = 'betis';
      parroquianos(s, 15);
      logros(s, ['primeraCana', 'racha10', 'tendinitis', 'cash1k', 'cash1M', 'cash1B', 'profit100', 'profit1M', 'carta10', 'liberado1', 'liberado6', 'traspaso1', 'traspaso10', 'aceite']);
      for (const p of PRODUCTS) if (!p.special && isOffered(s, p)) s.libreta.products[p.id] = true;
      crecer(s, 1e18, 3000);
      reposar(s, 600);
      s.cash = 1.234e14;
      return s;
    },
  },
  {
    id: 'temporada2',
    name: 'Brunchify contraataca',
    blurb: 'Temporada 2 en San Bernardo con mutadores, libreta casi completa; Navidad, de noche.',
    build: () => {
      const s = base();
      s.season = 1;
      s.mutators = ['metro', 'calor'];
      s.libreta.barrios = BARRIOS.map(() => true);
      for (const p of PRODUCTS) if (!p.special) s.libreta.products[p.id] = true;
      s.soleraTotal = 620;
      s.solera = 40;
      s.criaderas = { barril: 30, lata: 10, siesta: 8, pulso: 6, recetario: 5, carta: 1, encargadoFijo: 1, aceiteGranel: 1, gabinete: 4, fieles: 20, manoSanto: 20, fama: 6, bodega: 10, costalero: 10, tirador: 1 };
      s.stats.traspasos = 34;
      situar(s, 23, 0.85, 2);
      parroquianos(s, PARROQUIANOS.length);
      logros(s, ['primeraCana', 'racha10', 'racha25', 'tendinitis', 'cash1k', 'cash1M', 'cash1B', 'cash1T', 'profit100', 'profit1M', 'carta10', 'carta20', 'liberado1', 'liberado6', 'liberadoAll', 'traspaso1', 'traspaso10', 'contraataca']);
      crecer(s, 1e9, 500);
      reposar(s, 600);
      s.cash = 98_765_432;
      return s;
    },
  },
];

export const FIXTURE_MAP = Object.fromEntries(FIXTURES.map((f) => [f.id, f])) as Record<string, Fixture>;

/** Construye la partida de prueba lista para cargar (con la hora real de ahora, sin informe offline). */
export function buildFixture(id: string): GameState | null {
  const f = FIXTURE_MAP[id];
  if (!f) return null;
  const s = f.build();
  s.lastSeen = Date.now();
  return s;
}

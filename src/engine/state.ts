import { BARRIOS } from '../content/barrios';
import { PRODUCT_IDS, STARTING_PRODUCTS } from '../content/products';
import { UPGRADES } from '../content/upgrades';
import { JORNADA } from './calendar';
import { SHARE_TO_WIN } from './economy';
import { soleraDesdeAntigua } from './solera';
import { POUR_TARGET } from './pour';
import { TUTO_FIN, TUTO_PASOS } from './reveal';
import type { GameState, ProductId, ProductState, TwistState } from './types';

export const SAVE_VERSION = 8;
/** Con lo que abre cada bar tras un traspaso (la criadera «lata» lo multiplica). */
export const START_CASH = 10;
/** La partida nueva empieza a cero: lo primero que entra en caja es la primera cortaita. */
export const START_CASH_PARTIDA = 0;

export function freshProducts(): Record<ProductId, ProductState> {
  const out = {} as Record<ProductId, ProductState>;
  for (const id of PRODUCT_IDS) out[id] = { unlocked: STARTING_PRODUCTS.includes(id), recipe: 0, priceMult: 1 };
  return out;
}

export function freshUpgrades(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const u of UPGRADES) out[u.id] = 0;
  // Se empieza con lo puesto: un grifo, una mesa y un camarero (tú).
  out.grifos = 1;
  out.mesas = 1;
  out.camareros = 1;
  return out;
}

export function freshTwist(bando: TwistState['bando'] = null): TwistState {
  return {
    aceite: 1,
    crops: [{ plantedAt: null }, { plantedAt: null }, { plantedAt: null }, { plantedAt: null }],
    km0Until: [0, 0, 0, 0],
    cosechaAvisada: [false, false, false, false],
    autenticidad: 1,
    paella: false,
    paellaUsed: false,
    bando,
    derbiMood: 0,
    derbiMoodUntil: 0,
    caseta: 0,
  };
}

export function createInitialState(seed = Date.now() % 2147483647): GameState {
  return {
    version: SAVE_VERSION,
    rng: seed | 0,
    time: 0,
    runTime: 0,
    lastSeen: Date.now(),
    cash: START_CASH_PARTIDA,
    runEarned: 0,
    totalEarned: 0,
    barrio: 0,
    season: 0,
    mutators: [],
    liberated: BARRIOS.map(() => false),
    defensa: { quedan: 0, perdido: false, alCargar: false },
    cerrados: BARRIOS.map(() => false),
    persiana: null,
    cincoEstrellas: false,
    products: freshProducts(),
    upgrades: freshUpgrades(),
    reputation: 3,
    share: 0,
    service: 1,
    solera: 0,
    soleraTotal: 0,
    ultimaCompra: 0,
    encargadoLog: { compras: [], total: 0, gastado: 0 },
    especialidad: { id: null, cambio: null },
    empujones: { invitaHasta: 0, invitaEn: null, queja: null, quejas: 0, efecto: null, resena: null, resenas: 0, resenaEfecto: null },
    soleraConvertida: null,
    criaderas: {},
    parroquianos: {},
    achievements: {},
    libreta: { barrios: BARRIOS.map(() => false), products: { cortaita: true, cafe: true } },
    stats: {
      pours: 0,
      vasosRotos: 0,
      propinas: 0,
      perfectPours: 0,
      mejorRachaAMano: 0,
      customers: 0,
      lost: 0,
      sold: {},
      traspasos: 0,
      purchases: 0,
      countered: 0,
      aceiteChanges: 0,
      aceiteChangesTriana: 0,
      harvests: 0,
      derbisWon: 0,
      paellasSold: 0,
      maxProfit: 0,
      playTime: 0,
      desperdiciadas: 0,
      dineroDesperdiciado: 0,
      liberaciones: 0,
      eventosVividos: 0,
      eventosElegidos: 0,
      cobradoSinConexion: 0,
    },
    pour: { streak: 0, readyAt: 0, buffUntil: 0, buffPct: 0, autoAt: 0, target: POUR_TARGET, rachaAvisada: 0 },
    rival: { active: null, activeUntil: 0, countered: false, cajaAvisada: true, nextAt: JORNADA * 1.5, next: 'mimosas' },
    twist: freshTwist(),
    eventos: {},
    tutoEvento: { salio: false, opcion: null, hasta: 0 },
    history: {
      samples: [],
      jornadas: [],
      acc: { j: 0, revenue: 0, costs: 0, customers: 0, lost: 0, sold: {} },
      lastSampleAt: -Infinity,
    },
    settings: { buyAmount: 1, autobuy: {} },
    ending: { seen: false, pending: false },
    seenBarrioIntro: -1,
    ui: [],
    uiSeen: [],
    tutorial: { paso: TUTO_PASOS[0], done: false, tips: [], v2: true },
  };
}

/** Rellena campos que falten en partidas antiguas (migración suave). */
export function migrate(raw: unknown): GameState {
  const base = createInitialState();
  if (!raw || typeof raw !== 'object') return base;
  renameProducts(raw as Record<string, unknown>);
  salaFromEquipo(raw as Record<string, unknown>);
  aceiteDeTriana(raw as Record<string, unknown>);
  soleraNueva(raw as Record<string, unknown>);
  seccionesVistas(raw as Record<string, unknown>);
  pasoPorId(raw as Record<string, unknown>);
  rachaSoloAMano(raw as Record<string, unknown>);
  const hadTutorial = 'tutorial' in (raw as Record<string, unknown>);
  const merged = deepMerge(base, raw as Record<string, unknown>) as GameState;
  // Partidas de antes del tutorial: quien ya ha jugado un rato no lo necesita
  if (!hadTutorial && (merged.totalEarned > 100 || merged.barrio > 0 || merged.season > 0)) {
    merged.tutorial = { paso: TUTO_FIN, done: true, tips: [...merged.ui], v2: false };
  }
  // el tutorial por partes es solo para partidas nuevas: las de antes (también a medias) siguen como estaban
  const rawTuto = (raw as { tutorial?: Record<string, unknown> }).tutorial;
  if (!rawTuto || typeof rawTuto !== 'object' || !('v2' in rawTuto)) merged.tutorial.v2 = false;
  // Productos o mejoras nuevos que no existían en el guardado
  for (const id of PRODUCT_IDS) if (!merged.products[id]) merged.products[id] = { unlocked: false, recipe: 0, priceMult: 1 };
  for (const u of UPGRADES) if (merged.upgrades[u.id] === undefined) merged.upgrades[u.id] = 0;
  while (merged.liberated.length < BARRIOS.length) merged.liberated.push(false);
  while (merged.libreta.barrios.length < BARRIOS.length) merged.libreta.barrios.push(false);
  while (merged.cerrados.length < BARRIOS.length) merged.cerrados.push(false);
  // #39: partidas de antes de defender el barrio. Si ya está por debajo del 51 %, la cuenta atrás empieza entera y espera a que se juegue
  if (!('defensa' in (raw as Record<string, unknown>)) && merged.liberated[merged.barrio] && merged.share < SHARE_TO_WIN) {
    merged.defensa = { quedan: JORNADA, perdido: false, alCargar: true };
  }
  if (!Number.isFinite(merged.history.lastSampleAt)) merged.history.lastSampleAt = -Infinity;
  merged.version = SAVE_VERSION;
  return merged;
}

/**
 * v7 → v8: la racha pasa a contar solo las tiradas a mano. La de antes (`streak`) sumaba el grifo
 * automático; la de a mano vivía aparte (`aMano`), y es la que se queda. El récord con el automático
 * (`bestStreak`) desaparece: el de a mano (`mejorRachaAMano`) ya estaba.
 */
function rachaSoloAMano(raw: Record<string, unknown>) {
  if (typeof raw.version === 'number' && raw.version >= 8) return;
  const pour = raw.pour as Record<string, unknown> | undefined;
  if (pour && typeof pour === 'object') {
    pour.streak = typeof pour.aMano === 'number' ? pour.aMano : 0;
    delete pour.aMano;
  }
  const stats = raw.stats as Record<string, unknown> | undefined;
  if (stats && typeof stats === 'object') delete stats.bestStreak;
}

/**
 * v1 → v2: en Sevilla la cortaita es la cerveza. El antiguo 'cana' pasa a 'cortaita'
 * y la antigua 'cortaita' (el café) pasa a 'cafe'. Se renombra en todo registro por producto.
 */
function renameProducts(raw: Record<string, unknown>) {
  if (typeof raw.version === 'number' && raw.version >= 2) return;
  const swap = (rec: unknown) => {
    if (!rec || typeof rec !== 'object') return;
    const r = rec as Record<string, unknown>;
    if (!('cana' in r) && !('cortaita' in r)) return;
    const oldCana = r.cana;
    const oldCortaita = r.cortaita;
    delete r.cana;
    delete r.cortaita;
    if (oldCortaita !== undefined) r.cafe = oldCortaita;
    if (oldCana !== undefined) r.cortaita = oldCana;
  };
  const get = (o: unknown, k: string) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined);
  swap(raw.products);
  swap(get(raw.stats, 'sold'));
  swap(get(raw.libreta, 'products'));
  const hist = raw.history;
  swap(get(get(hist, 'acc'), 'sold'));
  const jornadas = get(hist, 'jornadas');
  if (Array.isArray(jornadas)) for (const j of jornadas) swap(get(j, 'sold'));
}

/**
 * v2 → v3: camareros y PDA pasan de Equipo a Sala (Mejoras). Si el Encargado podía comprar
 * en Equipo, ahora también en Sala, para que siga comprando lo mismo que antes.
 */
function salaFromEquipo(raw: Record<string, unknown>) {
  if (typeof raw.version === 'number' && raw.version >= 3) return;
  const settings = raw.settings as { autobuy?: Record<string, boolean> } | undefined;
  if (settings?.autobuy?.equipo) settings.autobuy.sala = true;
}

/**
 * v3 → v4: la freidora pasa a la Cocina de todos los barrios. Hasta ahora solo se cambiaba el aceite
 * en Triana, así que los cambios hechos cuentan como cambios en Triana (Curro).
 */
function aceiteDeTriana(raw: Record<string, unknown>) {
  if (typeof raw.version === 'number' && raw.version >= 4) return;
  const stats = raw.stats as { aceiteChanges?: number; aceiteChangesTriana?: number } | undefined;
  if (stats && typeof stats.aceiteChanges === 'number') stats.aceiteChangesTriana = stats.aceiteChanges;
}

/**
 * v4 → v5: la Solera se cuenta en puntos nuevos (cada uno multiplica los ingresos por `soleraMult(1)`, compuesto).
 * El multiplicador de ingresos se queda igual; la Solera sin gastar baja en la misma proporción
 * y las criaderas compradas se quedan como están. Er Manolo lo explica una vez.
 */
function soleraNueva(raw: Record<string, unknown>) {
  if (typeof raw.version === 'number' && raw.version >= 5) return;
  // el reloj del atasco empieza a contar al cargar, no desde el principio de la apertura
  if (typeof raw.runTime === 'number') raw.ultimaCompra = raw.runTime;
  const antes = raw.soleraTotal;
  if (typeof antes !== 'number' || antes <= 0) return;
  const despues = soleraDesdeAntigua(antes);
  const sinGastar = typeof raw.solera === 'number' ? raw.solera : 0;
  raw.soleraTotal = despues;
  raw.solera = Math.min(despues, Math.floor((sinGastar * despues) / antes));
  raw.soleraConvertida = { antes, despues };
}

function deepMerge(base: unknown, over: unknown): unknown {
  if (Array.isArray(base)) return Array.isArray(over) ? over : base;
  if (base && typeof base === 'object') {
    if (!over || typeof over !== 'object' || Array.isArray(over)) return base;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [k, v] of Object.entries(over as Record<string, unknown>)) {
      out[k] = k in out ? deepMerge(out[k], v) : v;
    }
    return out;
  }
  return over === undefined || (typeof over !== typeof base && base !== null && base !== -Infinity) ? base : over;
}

/**
 * v5 → v6: las secciones nuevas pasan de aviso de unos segundos a tarjeta fija hasta que se ven.
 * Lo que ya estaba abierto se avisó en su día con el aviso viejo: se da por visto, para no soltar
 * de golpe una tarjeta por cada sección que el jugador ya conoce.
 */
/**
 * v6 → v7: el tutorial guarda el `id` de su paso y no su número (el Bloque F cambió los pasos: vuelve la Tostá,
 * el cuello pasa a ser una compra y se va la Sala). El número viejo se traduce al paso equivalente;
 * los que ya estén hechos se saltan solos al cargar.
 */
const PASOS_V6 = ['tirar', 'pasar', 'libro', 'objetivo', 'receta', 'fogones', 'tosta', 'calendario', 'calendario', 'cuota', 'evento'];
function pasoPorId(raw: Record<string, unknown>) {
  if (typeof raw.version === 'number' && raw.version >= 7) return;
  const t = raw.tutorial as { step?: unknown; paso?: unknown } | undefined;
  if (!t || typeof t !== 'object' || typeof t.step !== 'number') return;
  t.paso = PASOS_V6[t.step] ?? TUTO_FIN;
  delete t.step;
}

function seccionesVistas(raw: Record<string, unknown>) {
  if (typeof raw.version === 'number' && raw.version >= 6) return;
  if (!Array.isArray(raw.ui)) return;
  const seen = Array.isArray(raw.uiSeen) ? (raw.uiSeen as unknown[]) : [];
  raw.uiSeen = [...seen, ...raw.ui.filter((f) => !seen.includes(f))];
}

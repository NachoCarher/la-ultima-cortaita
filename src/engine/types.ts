// Tipos centrales del motor. Nada de React aquí.
import type { DecisionEvent } from './calendar';
import type { QuienElige } from './eventos';

export type Franja = 'desayuno' | 'mediodia' | 'tarde' | 'noche';
export type Station = 'aforo' | 'barra' | 'cocina' | 'sala';
export type Limiter = 'clientela' | Station;
export type ProductKind = 'bebida' | 'tapa';

export type ProductId =
  | 'cortaita'
  | 'cafe'
  | 'tercio'
  | 'tinto'
  | 'rebujito'
  | 'manzanilla'
  | 'tosta'
  | 'pringa'
  | 'ensaladilla'
  | 'croquetas'
  | 'espinacas'
  | 'serranito'
  | 'papas'
  | 'pavias'
  | 'carrillada'
  | 'solomillo'
  | 'pescaito'
  | 'tortillitas'
  | 'torrijas'
  | 'caracoles'
  | 'mantecados'
  | 'paella';

export type FranjaWeights = Record<Franja, number>;

export interface ProductDef {
  id: ProductId;
  name: string;
  kind: ProductKind;
  price: number; // € por unidad
  unitCost: number; // coste de materia prima
  demand: number; // peso relativo de demanda
  franjas: FranjaWeights;
  unlockCost: number;
  fromBarrio: number; // índice de barrio desde el que existe
  recipeBase: number; // coste base de mejorar receta
  fried?: boolean;
  seasonal?: number[]; // quincenas en las que se sirve (0..23)
  special?: boolean; // fuera de la carta normal y de la Libreta (la paella de los guiris)
  sprite: string;
  blurb: string;
}

export type UpgradeCategory = 'barra' | 'cocina' | 'aforo' | 'sala' | 'clientela' | 'equipo' | 'automatizacion' | 'fama';

export interface UpgradeDef {
  id: string;
  name: string;
  category: UpgradeCategory;
  sprite: string;
  blurb: string;
  base: number;
  growth: number;
  /** aporte aditivo por nivel a una estación (unidades/min) */
  station?: Station | 'trafico';
  perLevel?: number;
  /** multiplicador por nivel a una estación (p. ej. 1.5) */
  mult?: { target: Station | 'trafico' | 'todas' | 'coste' | 'precio'; factor: number };
  maxLevel?: number;
  /** solo existe en estos barrios */
  onlyBarrio?: number[];
  /** Fama: reputación fija por nivel, o «perdón» por nivel (parte del servicio que falla y no resta reputación), solo en `franja` si la lleva */
  fama?: { rep?: number; perdon?: number; franja?: Franja };
}

export interface BarrioDef {
  id: string;
  name: string;
  twist: string; // nombre corto del giro
  twistBlurb: string;
  traffic: number; // clientes/min base
  rival: number; // facturación de Brunchify en el barrio (€/s)
  rent: number; // alquiler + luz, fracción de los ingresos
  lore: string;
  liberatedText: string;
}

export interface CriaderaDef {
  id: string;
  name: string;
  /** qué hace, en una frase (generada a partir de `per`) */
  blurb: string;
  /** cuánto da por nivel, el número que usa el motor: se suma o se multiplica por nivel según la criadera (0 en las de un solo nivel) */
  per: number;
  /** lo que da con n niveles, para «Ahora» y «Siguiente nivel» (solo las que tienen niveles) */
  effect?: (n: number) => string;
  cost: number; // solera por nivel (base)
  growth: number;
  maxLevel: number;
  tier: number; // fila del árbol (1ª criadera, 2ª...)
}

export interface ParroquianoDef {
  id: string;
  name: string;
  blurb: string;
  sprite: string;
  bonusText: string;
  hint: string; // pista de desbloqueo
  /** lo que dice al tocarlo en la barra */
  frase: string;
}

export interface AchievementDef {
  id: string;
  name: string;
  blurb: string;
}

export interface RivalCampaignDef {
  id: string;
  name: string;
  blurb: string;
  effect: string; // texto del efecto
  counter: string; // nombre de la contraprogramación
  counterBlurb: string;
}

export interface MutatorDef {
  id: string;
  name: string;
  blurb: string;
}

// ───────── Estado ─────────

export interface ProductState {
  unlocked: boolean;
  recipe: number;
  priceMult: number; // ajustable desde El Arenal
}

/** Estrellas de la reseña de Vera Filter: de libro, buena o desastre. */
export type Estrellas = 1 | 4 | 5;

export interface PourState {
  /** racha de cortaitas de libro seguidas, solo a mano: el grifo automático no la mueve */
  streak: number;
  readyAt: number; // tiempo de juego en que el vaso vuelve a estar listo
  buffUntil: number; // tiempo de juego (s)
  buffPct: number;
  autoAt: number; // próximo tiro automático
  /** altura de la franja de libro de la próxima tirada (0 a 1): cambia en cada tirada */
  target: number;
  /** el peldaño de racha más alto que ya se avisó para compartir (de por vida: el traspaso no lo borra) */
  rachaAvisada: number;
}

export interface RivalState {
  active: string | null;
  activeUntil: number;
  countered: boolean;
  /** #53: ya no queda aviso de «ya te llega para contraprogramar» en esta campaña (salió, o no hacía falta) */
  cajaAvisada: boolean;
  nextAt: number;
  next: string;
}

export interface CropState {
  plantedAt: number | null; // tiempo de juego
}

export interface TwistState {
  aceite: number; // 0..1, el de la freidora (en cualquier barrio con freidora)
  crops: CropState[]; // Miraflores
  km0Until: number[]; // por cultivo: hasta cuándo es «del huerto del bar»
  cosechaAvisada: boolean[]; // por cultivo: ya se avisó de que está listo (se borra al plantar)
  autenticidad: number; // 0..1 (Santa Cruz)
  paella: boolean;
  paellaUsed: boolean; // se puso paella en algún momento de este traspaso
  bando: 'betis' | 'sevilla' | null;
  derbiMood: number; // +1 celebración, -1 luto, 0 normal
  derbiMoodUntil: number;
  caseta: number; // nivel de caseta (Los Remedios)
}

export interface Sample {
  t: number;
  cash: number;
  profit: number; // €/s
  revenue: number;
  costs: number;
  customers: number; // cl/min
  share: number;
}

export interface JornadaSummary {
  j: number;
  revenue: number;
  costs: number;
  customers: number;
  lost: number;
  sold: Partial<Record<ProductId, number>>;
}

export interface JornadaAcc {
  j: number;
  revenue: number;
  costs: number;
  customers: number;
  lost: number;
  sold: Partial<Record<ProductId, number>>;
}

export interface Stats {
  pours: number;
  perfectPours: number;
  /** cortaitas que se cayeron de la barra al deslizarlas */
  vasosRotos: number;
  /** cortaitas que llegaron justo delante del cliente */
  propinas: number;
  /** la mejor racha tirando a mano (sin el grifo automático): la del récord, la tarjeta y los logros de racha */
  mejorRachaAMano: number;
  customers: number;
  lost: number;
  sold: Partial<Record<ProductId, number>>;
  traspasos: number;
  purchases: number;
  countered: number;
  aceiteChanges: number;
  /** cambios de aceite hechos en Triana (Curro) */
  aceiteChangesTriana: number;
  harvests: number;
  derbisWon: number;
  paellasSold: number;
  maxProfit: number;
  playTime: number;
  /** cortaitas a mano que se quedaron cortas o rebosaron, y lo que se dejó de cobrar con ellas (frente a una de libro) */
  desperdiciadas: number;
  dineroDesperdiciado: number;
  /** veces que se ha liberado un barrio (también los de temporadas nuevas) */
  liberaciones: number;
  /** eventos con decisión vividos, y en cuántos elegiste tú (no el Encargado ni el modo sin conexión) */
  eventosVividos: number;
  eventosElegidos: number;
  /** lo cobrado con el juego cerrado */
  cobradoSinConexion: number;
}

export interface Settings {
  buyAmount: 1 | 10 | 'max';
  autobuy: Partial<Record<UpgradeCategory | 'recetas', boolean>>;
}

/** Una compra del Encargado. `n`: niveles; `t`: runTime de la compra. */
export interface CompraEncargado {
  kind: 'up' | 'recipe' | 'unlock' | 'bundle';
  id: string;
  n: number;
  coste: number;
  t: number;
}

export interface GameState {
  version: number;
  rng: number;
  time: number; // segundos de juego acumulados (incluye offline)
  runTime: number;
  lastSeen: number; // ms reales (Date.now) del último guardado/tick
  cash: number;
  runEarned: number;
  totalEarned: number;
  barrio: number;
  season: number; // 0 = primera temporada; 1+ = Brunchify contraataca
  mutators: string[];
  liberated: boolean[];
  /**
   * Defensa del barrio actual ya liberado: si la cuota baja del 51 %, `quedan` segundos de juego para recuperarla (0: sin cuenta atrás).
   * `perdido`: en este bar Brunchify ya lo recuperó una vez (volver a ganarlo no se celebra).
   * `alCargar`: la cuenta atrás empezó al cargar una partida de antes de esta regla; no corre hasta que se juega.
   */
  defensa: { quedan: number; perdido: boolean; alCargar: boolean };
  /** #26: barrios donde Brunchify echó la persiana (cuota fija al 100 %). Se borran al empezar temporada. */
  cerrados: boolean[];
  /** barrio cuyo cierre aún no se ha visto en la cámara (se ve una vez) */
  persiana: number | null;
  products: Record<ProductId, ProductState>;
  upgrades: Record<string, number>;
  reputation: number; // 0..5
  /** #38: «Cinco estrellas» activo (se gana con `CINCO_ESTRELLAS.gana` y se pierde por debajo de `.pierde`). Se apaga al traspasar. */
  cincoEstrellas: boolean;
  share: number;
  service: number; // % de servicio de la última lectura (0..1)
  solera: number;
  soleraTotal: number;
  /** runTime de la última compra (mejora, receta o producto): para avisar cuando el bar se atasca */
  ultimaCompra: number;
  /** Lo que ha comprado el Encargado en este barrio (se vacía al traspasar). `compras`, las últimas, de la más vieja a la más nueva. */
  encargadoLog: { compras: CompraEncargado[]; total: number; gastado: number };
  /** Especialidad de la casa (Carta → Fama): el producto que eligió el jugador y cuándo la cambió (s.time), para la espera */
  especialidad: { id: ProductId | null; cambio: number | null };
  /** Empujones de Fama (engine/empujones.ts): «Invita la casa» y las quejas. Todo en s.time */
  empujones: {
    /** +rep de la ronda hasta aquí */
    invitaHasta: number;
    /** cuándo se invitó por última vez (para la espera de una jornada) */
    invitaEn: number | null;
    /** la queja que espera a que la atiendan; `n` la distingue en la escena */
    queja: { n: number; desde: number } | null;
    quejas: number;
    /** lo que dejó la última queja: + si se atendió, − si no */
    efecto: { rep: number; hasta: number } | null;
    /** Vera Filter grabando: espera su cortaita desde `desde`; `n` la distingue en la escena */
    resena: { n: number; desde: number } | null;
    resenas: number;
    /** lo que dejó la última reseña, hasta cuándo */
    resenaEfecto: { estrellas: Estrellas; hasta: number } | null;
  };
  /** partidas de antes de la fase 8: cuánta Solera había y en cuánta se ha convertido (Er Manolo lo cuenta una vez) */
  soleraConvertida: { antes: number; despues: number } | null;
  criaderas: Record<string, number>;
  parroquianos: Record<string, number>; // id → tiempo de desbloqueo
  achievements: Record<string, number>;
  libreta: { barrios: boolean[]; products: Partial<Record<ProductId, boolean>> };
  stats: Stats;
  pour: PourState;
  rival: RivalState;
  twist: TwistState;
  /** opción elegida en cada evento con decisión, y en qué año (solo cuenta la del año en curso) */
  eventos: Partial<Record<DecisionEvent, { year: number; opcion: string }>>;
  /**
   * El evento con guion del final del tutorial: si ya salió (una vez por partida), qué se eligió
   * y hasta cuándo dura (0 cuando no ha empezado o ya se acabó).
   */
  tutoEvento: { salio: boolean; opcion: string | null; hasta: number };
  history: { samples: Sample[]; jornadas: JornadaSummary[]; acc: JornadaAcc; lastSampleAt: number };
  settings: Settings;
  ending: { seen: boolean; pending: boolean };
  seenBarrioIntro: number;
  ui: string[]; // secciones del dashboard ya desbloqueadas
  uiSeen: string[]; // secciones que el jugador ya ha abierto
  /**
   * tutorial de Er Manolo: paso actual (su `id`, o 'fin' cuando solo falta el «¡Vamos!»), si terminó y qué explicaciones de sección ya se han leído.
   * `v2`: partida empezada con el tutorial por partes (las secciones salen cuando Manolo llega a ellas);
   * las partidas de antes lo tienen apagado y siguen con las reglas de siempre.
   */
  tutorial: { paso: string; done: boolean; tips: string[]; v2: boolean };
}

// ───────── Eventos que el motor emite para la UI ─────────

export type GameEvent =
  | { type: 'unlockProduct'; id: ProductId }
  | { type: 'purchase'; id: string; levels: number; delta: number }
  | { type: 'milestone'; id: string; level: number }
  | { type: 'pour'; quality: PourQuality; amount: number; streak: number; slide: SlideQuality }
  /** se ha roto una racha que pasa un peldaño nunca pasado: se ofrece compartirla */
  | { type: 'racha'; n: number }
  | { type: 'liberated'; barrio: number }
  /** el barrio liberado se defiende: empieza la cuenta atrás, se aguanta, se pierde o se reconquista */
  | { type: 'cierre'; barrio: number }
  | { type: 'cincoEstrellas'; gana: boolean }
  | { type: 'defensa'; fase: 'empieza' | 'aguanta' | 'pierde' | 'reconquista'; barrio: number }
  | { type: 'parroquiano'; id: string }
  | { type: 'achievement'; id: string }
  | { type: 'rival'; id: string }
  /** la campaña acaba; `cierre` si se va porque Brunchify echa la persiana del barrio */
  | { type: 'rivalEnd'; id: string; countered: boolean; cierre?: boolean }
  /** #53: la campaña se contraprograma, a mano o con el Gabinete de prensa */
  | { type: 'rivalContra'; id: string; quien: 'jugador' | 'gabinete' }
  /** #53: al lanzarse no llegaba la caja para contraprogramarla; ahora sí (una vez por campaña) */
  | { type: 'rivalCaja'; id: string }
  | { type: 'jornada'; j: number }
  | { type: 'derbi'; won: boolean }
  | { type: 'harvest'; crop: number }
  | { type: 'cosechaLista'; crops: number[] }
  | { type: 'traspaso'; solera: number }
  | { type: 'ending' }
  | { type: 'especialidad'; id: ProductId }
  | { type: 'invita' }
  | { type: 'queja'; fase: 'llega' | 'atendida' | 'falla' | 'caduca' }
  | { type: 'resena'; fase: 'llega' | 'caduca' }
  | { type: 'resena'; fase: 'hecha'; estrellas: Estrellas }
  | { type: 'autobuy'; id: string; kind: 'up' | 'recipe' | 'unlock' | 'bundle'; n?: number }
  | { type: 'feature'; id: string }
  | { type: 'evento'; id: DecisionEvent; fase: 'entrada' | 'salida' }
  | { type: 'eventoOpcion'; id: DecisionEvent; opcion: string; quien: QuienElige }
  | { type: 'eventoGuion'; fase: 'entrada' | 'eleccion' | 'salida'; opcion?: string };

export type PourQuality = 'perfecta' | 'buena' | 'corta' | 'pasada';
/** Cómo llega la cortaita al cliente al deslizarla por la barra. */
export type SlideQuality = 'propina' | 'normal' | 'rota';

// ───────── Resultado del cálculo de flujos ─────────

export interface Flows {
  arrivals: number; // cl/min que querían entrar
  customers: number; // cl/min atendidos (servidos); customers + lost = arrivals
  lost: number; // cl/min que se van
  demand: Partial<Record<ProductId, number>>; // u/min
  served: Partial<Record<ProductId, number>>; // u/min
  revenueByProduct: Partial<Record<ProductId, number>>; // €/s
  capacity: Record<Station, number>; // por minuto
  load: Record<Station, number>; // demanda sobre cada estación (por minuto)
  utilization: Record<Limiter, number>; // 0..1+
  limiter: Limiter;
  serviceRatio: number; // 0..1
  revenue: number; // €/s
  ingredients: number; // €/s
  wages: number; // €/s
  rent: number; // €/s
  costs: number; // €/s
  profit: number; // €/s
  attraction: number;
  rivalStrength: number;
  shareTarget: number;
  repTarget: number;
}

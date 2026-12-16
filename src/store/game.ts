// Store externo: motor + bucle + persistencia. React solo se suscribe.
import { autobuy, AUTO_CATS, ayudaAlCuello, ENCARGADO_CADA, metaDelEncargado, ordenes, ordenesPorDefecto, type AutoCat, type Candidate } from '../engine/autobuy';
import * as A from '../engine/actions';
import { calendar, type Calendar } from '../engine/calendar';
import { elegirGuion, elegirOpcion } from '../engine/eventos';
import type { Mods } from '../engine/mods';
import { simulateOffline, type OfflineReport } from '../engine/offline';
import { startSeason, traspaso } from '../engine/prestige';
import { counterRival } from '../engine/rival';
import { backupLocal, clearLocal, exportSave, importSave, loadBackup, loadLocal, saveLocal, setFixtureMark } from '../engine/save';
import { leidoId, revealFeatures, TUTO_PASOS, tutorialEnCurso } from '../engine/reveal';
import { createInitialState } from '../engine/state';
import { peek, tick } from '../engine/tick';
import type { Estrellas, Flows, GameEvent, GameState, ProductId, PourQuality, SlideQuality } from '../engine/types';
import { hasEncargado } from '../engine/util';

const TICK_MS = 100;
const NOTIFY_MS = 200;
const SAVE_MS = 10_000;
const AUTOBUY_MS = ENCARGADO_CADA * 1000;
/** Si la pestaña estuvo dormida más que esto, se enseña informe al volver. */
const REPORT_AFTER_S = 120;

type Listener = () => void;
type EventListener = (e: GameEvent) => void;

export interface UiEvent {
  kind: 'purchase' | 'fail';
  id: string;
  el?: HTMLElement | null;
  delta?: number;
}

class GameStore {
  state: GameState;
  flows!: Flows;
  mods!: Mods;
  cal!: Calendar;
  version = 0;
  offlineReport: OfflineReport | null = null;
  /** Para qué ahorra el Encargado (se recalcula cada vez que compra) y el beneficio de entonces, para la cuenta atrás. Lo que compra va en `state.encargadoLog`. */
  encargado: { meta: Candidate | null; profit: number } = { meta: null, profit: 0 };

  private listeners = new Set<Listener>();
  private eventListeners = new Set<EventListener>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private lastReal = 0;
  private lastNotify = 0;
  private lastSave = 0;
  private lastAutobuy = 0;

  constructor() {
    const loaded = typeof localStorage !== 'undefined' ? loadLocal() : null;
    this.state = loaded ?? createInitialState();
    if (loaded) {
      const away = (Date.now() - loaded.lastSeen) / 1000;
      if (away > 5) {
        const rep = simulateOffline(this.state, away);
        if (away > REPORT_AFTER_S) this.offlineReport = rep;
      }
      revealFeatures(this.state, null);
      // la cuenta atrás que empezó al cargar una partida de antes (#39) corre desde ahora, no mientras no estabas
      this.state.defensa.alCargar = false;
    }
    this.refresh();
  }

  // ── Suscripción ──
  subscribe = (l: Listener) => {
    this.listeners.add(l);
    return () => {
      this.listeners.delete(l);
    };
  };
  getVersion = () => this.version;
  onEvent(l: EventListener) {
    this.eventListeners.add(l);
    return () => {
      this.eventListeners.delete(l);
    };
  }

  private refresh() {
    const p = peek(this.state);
    this.flows = p.flows;
    this.mods = p.mods;
    this.cal = p.cal;
  }

  private emit(events: GameEvent[]) {
    for (const e of events) for (const l of this.eventListeners) l(e);
  }

  notify() {
    this.version++;
    for (const l of this.listeners) l();
  }

  private commit(events: GameEvent[] = []) {
    this.refresh();
    this.emit(events);
    this.notify();
  }

  // ── Bucle ──
  start() {
    if (this.timer) return;
    this.lastReal = performance.now();
    this.timer = setInterval(() => this.loop(), TICK_MS);
    const persist = () => this.save();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') persist();
      else this.loop();
    });
    window.addEventListener('pagehide', persist);
    window.addEventListener('beforeunload', persist);
  }

  private loop() {
    const now = performance.now();
    let elapsed = (now - this.lastReal) / 1000;
    this.lastReal = now;
    if (elapsed <= 0) return;
    const s = this.state;

    // Pestaña dormida mucho rato: se simula como "offline" pero sin tope (la pestaña seguía abierta)
    if (elapsed > REPORT_AFTER_S) {
      this.offlineReport = simulateOffline(s, elapsed, false);
      this.commit();
      return;
    }

    const events: GameEvent[] = [];
    // las quejas y la visita de Vera, solo con el juego a la vista y fuera del tutorial (nunca sin conexión)
    const quejas = !tutorialEnCurso(s) && document.visibilityState === 'visible';
    while (elapsed > 0) {
      const dt = Math.min(elapsed, 1);
      elapsed -= dt;
      const r = tick(s, dt);
      events.push(...r.events);
      if (quejas) {
        A.quejaTick(s, r.flows, r.cal, dt, events);
        A.resenaTick(s, dt, events);
      }
    }
    this.refresh();

    if (now - this.lastAutobuy > AUTOBUY_MS && hasEncargado(s)) {
      this.lastAutobuy = now;
      ordenesPorDefecto(s);
      const cats = ordenes(s);
      if (cats.size) {
        if (autobuy(s, this.cal, cats, events, 5)) this.refresh();
      }
      this.encargado.meta = metaDelEncargado(s, this.cal, cats);
      this.encargado.profit = this.flows.profit;
    }

    this.emit(events);
    if (now - this.lastNotify >= NOTIFY_MS || events.length) {
      this.lastNotify = now;
      this.notify();
    }
    if (now - this.lastSave > SAVE_MS) {
      this.lastSave = now;
      this.save();
    }
  }

  save() {
    saveLocal(this.state);
  }

  // ── Acciones ──
  buyUpgrade(id: string): boolean {
    const s = this.state;
    const n = A.upgradeBuyCount(s, id, s.settings.buyAmount);
    const delta = A.previewDelta(s, this.cal, this.flows, (d) => (d.upgrades[id] = (d.upgrades[id] ?? 0) + n));
    const ev: GameEvent[] = [];
    const limiter = this.flows.limiter;
    const ok = A.buyUpgrade(s, id, n, ev, delta);
    // la comanda del cuello se cumple al comprar algo que quite lo que frenaba
    if (ok && s.tutorial.paso === 'cuello' && ayudaAlCuello(id, limiter)) this.tipSeen(leidoId('cuello'));
    if (ok) this.commit(ev);
    return ok;
  }

  buyRecipe(id: ProductId): boolean {
    const s = this.state;
    const n = A.recipeBuyCount(s, id, s.settings.buyAmount);
    const delta = A.previewDelta(s, this.cal, this.flows, (d) => (d.products[id].recipe += n));
    const ev: GameEvent[] = [];
    const ok = A.buyRecipe(s, id, n, ev, delta);
    if (ok) this.commit(ev);
    return ok;
  }

  unlockProduct(id: ProductId): boolean {
    const ev: GameEvent[] = [];
    const ok = A.unlockProduct(this.state, id, ev);
    if (ok) this.commit(ev);
    return ok;
  }

  setPrice(id: ProductId, mult: number) {
    A.setPrice(this.state, id, mult);
    this.commit();
  }

  pour(fill: number, desliz: A.Deslizada | null = null): { quality: PourQuality; slide: SlideQuality; amount: number; atendida: boolean; estrellas: Estrellas | null } | null {
    const ev: GameEvent[] = [];
    const r = A.pourAction(this.state, fill, this.flows, this.mods, ev, desliz);
    if (!r) return null;
    this.commit(ev);
    const e = ev.find((x) => x.type === 'pour');
    return { ...r, amount: e && e.type === 'pour' ? e.amount : 0 };
  }

  setBuyAmount(a: GameState['settings']['buyAmount']) {
    this.state.settings.buyAmount = a;
    this.notify();
  }

  toggleAutobuy(cat: AutoCat) {
    this.state.settings.autobuy[cat] = !this.state.settings.autobuy[cat];
    this.notify();
  }

  /** Marca (o desmarca) de una vez todas las secciones que puede comprar el Encargado. */
  setAutobuyTodas(on: boolean) {
    for (const c of AUTO_CATS) this.state.settings.autobuy[c] = on;
    this.notify();
  }

  /** Elige la especialidad de la casa (Carta → Fama). Solo la elige el jugador. */
  elegirEspecialidad(id: ProductId) {
    const ev: GameEvent[] = [];
    const ok = A.elegirEspecialidad(this.state, id, ev);
    if (ok) this.commit(ev);
    return ok;
  }

  /** «Invita la casa»: una ronda que sube la reputación hasta que acaba la franja. */
  invitar() {
    const ev: GameEvent[] = [];
    const ok = A.invitar(this.state, this.flows, this.cal, ev);
    if (ok) this.commit(ev);
    return ok;
  }

  changeAceite() {
    const ok = A.changeAceite(this.state, this.flows, this.mods);
    if (ok) this.commit();
    return ok;
  }

  /** Elige qué hace el bar en el evento de ahora (Semana Santa, Feria, Navidad). */
  elegirGuion(id: string) {
    const ev: GameEvent[] = [];
    const ok = elegirGuion(this.state, id, ev);
    if (ok) this.commit(ev);
    return ok;
  }

  elegirOpcionEvento(id: string) {
    const ev: GameEvent[] = [];
    const ok = elegirOpcion(this.state, this.cal, id, 'tu', ev);
    if (ok) this.commit(ev);
    return ok;
  }

  plant(i: number) {
    const ok = A.plant(this.state, i);
    if (ok) this.commit();
    return ok;
  }

  harvest(i: number) {
    const ev: GameEvent[] = [];
    const ok = A.harvest(this.state, i, ev);
    if (ok) this.commit(ev);
    return ok;
  }

  /** Desde el aviso de cosecha lista: recoge lo que esté listo de esos cultivos y lo vuelve a plantar. */
  recogerYReplantar(crops: number[]) {
    const ev: GameEvent[] = [];
    let n = 0;
    for (const i of crops) {
      if (A.harvest(this.state, i, ev)) n++;
      A.plant(this.state, i);
    }
    if (n) this.commit(ev);
    return n;
  }

  togglePaella() {
    A.togglePaella(this.state);
    this.commit();
  }

  chooseBando(b: 'betis' | 'sevilla') {
    A.chooseBando(this.state, b);
    this.commit();
  }

  counterRival() {
    const ev: GameEvent[] = [];
    const ok = counterRival(this.state, this.flows, ev);
    if (ok) this.commit(ev);
    return ok;
  }

  buyCriadera(id: string) {
    const ok = A.buyCriadera(this.state, id);
    if (ok) this.commit();
    return ok;
  }

  traspaso() {
    const ev: GameEvent[] = [];
    const ok = traspaso(this.state, ev);
    if (ok) {
      this.save();
      this.commit(ev);
    }
    return ok;
  }

  startSeason() {
    const ev: GameEvent[] = [];
    const ok = startSeason(this.state, ev);
    if (ok) {
      this.save();
      this.commit(ev);
    }
    return ok;
  }

  markSeen(id: string) {
    if (!this.state.uiSeen.includes(id)) {
      this.state.uiSeen.push(id);
      this.notify();
    }
  }

  // ── Tutorial ──
  tutorialStep(paso: string) {
    if (paso === this.state.tutorial.paso) return;
    this.state.tutorial.paso = paso;
    this.notify();
  }

  tutorialDone() {
    this.state.tutorial.done = true;
    // Mejoras ya la ha presentado Manolo (fogones, cuello): su tarjeta no se suma a los avisos que salen al acabar
    if (this.state.tutorial.v2 && !this.state.tutorial.tips.includes('mejoras')) this.state.tutorial.tips.push('mejoras');
    this.save();
    this.notify();
  }

  tutorialRestart() {
    this.state.tutorial = { paso: TUTO_PASOS[0], done: false, tips: [], v2: this.state.tutorial.v2 };
    this.save();
    this.notify();
  }

  tipSeen(id: string) {
    if (!this.state.tutorial.tips.includes(id)) this.state.tutorial.tips.push(id);
    this.notify();
  }

  /** La persiana de Brunchify (#26) se ve una vez. */
  verPersiana() {
    this.state.persiana = null;
    this.notify();
  }

  markEndingSeen() {
    this.state.ending.seen = true;
    this.notify();
  }

  markBarrioIntro() {
    this.state.seenBarrioIntro = this.state.barrio * 100 + this.state.season;
    this.notify();
  }

  cerrarSoleraConvertida() {
    this.state.soleraConvertida = null;
    this.save();
    this.notify();
  }

  dismissOffline() {
    this.offlineReport = null;
    this.notify();
  }

  exportCode() {
    this.save();
    return exportSave(this.state);
  }

  importCode(code: string) {
    const next = importSave(code);
    // la partida importada pasa a ser la de verdad: la copia de antes de las pruebas ya no vale
    setFixtureMark(null);
    this.replaceState(next);
  }

  /** Cambia la partida entera (importar, reiniciar, partidas de prueba) y la guarda. */
  private replaceState(next: GameState) {
    next.defensa.alCargar = false;
    this.state = next;
    this.offlineReport = null;
    this.encargado = { meta: null, profit: 0 };
    this.save();
    this.commit();
  }

  // ── Partidas de prueba (?debug) ──
  /** Sustituye la partida por una de prueba, guardando antes una copia de la de verdad. */
  loadFixture(id: string, next: GameState): boolean {
    this.save();
    if (!backupLocal(this.state)) return false;
    setFixtureMark(id);
    this.replaceState(next);
    return true;
  }

  /** Vuelve a la partida de verdad que se guardó al cargar la primera de prueba. */
  restoreBackup(): boolean {
    const prev = loadBackup();
    if (!prev) return false;
    setFixtureMark(null);
    this.replaceState(prev);
    return true;
  }

  reset() {
    clearLocal();
    setFixtureMark(null);
    this.replaceState(createInitialState());
  }

  calendarNow() {
    return calendar(this.state.time);
  }
}

export const game = new GameStore();

// El mando de la tirada: llenar el vaso, soltar y frenarlo en la barra.
// Un solo sitio para el botón (en cualquiera de sus tres sitios), la barra espaciadora y la ventana grande.
import { useSyncExternalStore } from 'react';
import { quedaQueja, quedaResena } from '../../engine/empujones';
import { REGULAR_LOOK } from '../../scene/regulars';
import { parroquianoCfg } from '../../scene/people';
import { PARROQUIANO_MAP } from '../../content/parroquianos';
import { deslizaActivo, llenadoAt, perfectHalfWidth, scorePour, SLIDE_TIME, slideAt } from '../../engine/pour';
import type { Estrellas, PourQuality, SlideQuality } from '../../engine/types';
import { sceneBus } from '../../scene/bus';
import { randomCfg, type PersonCfg } from '../../scene/people';
import { PORTRAIT_CFG } from '../../sprites/portraits';
import { game } from '../../store/game';
import { pulse } from '../kit/fx';
import { barra, efecto, grifo, nota } from '../../audio/sintes';
import type { Bucle } from '../../audio/motor';
import { vibrar } from '../../audio/vibra';

export type Fase = 'quieto' | 'llenando' | 'deslizando' | 'final';

/** A quién se le desliza: un cliente de la barra (o Er Manolo en la punta, si no hay nadie). */
export interface Cliente {
  frac: number;
  cfg: PersonCfg;
  regular?: string;
  manolo?: boolean;
  /** id en la escena, para que la cámara se la lleve al mismo */
  id?: number;
  /** es el que se queja: si le llega, queda atendido */
  queja?: boolean;
  /** es Vera Filter grabando: la cortaita se reseña según salga */
  resena?: boolean;
}

export interface Tirada {
  fase: Fase;
  /** nivel del vaso */
  fill: number;
  /** dónde va el vaso en la barra, de 0 a 1 (más de 1: cayéndose) */
  pos: number;
  /** la franja de esta tirada */
  target: number;
  half: number;
  /** con deslizamiento (desde la 2ª cortaita) */
  desliza: boolean;
  cliente: Cliente | null;
  /** cómo salió la tirada, en cuanto se suelta */
  pour: PourQuality | null;
  /** lo que dio el motor al acabar */
  res: { quality: PourQuality; slide: SlideQuality; amount: number; atendida: boolean; estrellas: Estrellas | null } | null;
  /** cuenta las tiradas: la ventana lo usa para lanzar los efectos una vez */
  n: number;
}

const MANOLO: Cliente = { frac: 0.9, cfg: { ...PORTRAIT_CFG.p_manolo, pants: 'U' }, manolo: true };
/** tras la cámara: si no se ha apuntado nadie en este rato, la cámara no está pintada */
const FRESCO_MS = 1500;

let st: Tirada = { fase: 'quieto', fill: 0, pos: 0, target: 0.82, half: 0.03, desliza: false, cliente: null, pour: null, res: null, n: 0 };
const subs = new Set<() => void>();
function set(p: Partial<Tirada>) {
  st = { ...st, ...p };
  subs.forEach((f) => f());
}

export function useTirada() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => st,
  );
}

let raf = 0;
let t0 = 0;
let cerrarT: ReturnType<typeof setTimeout> | undefined;
/** el chorro mientras se llena y el roce mientras corre el vaso */
let sonando: Bucle | null = null;
function callar() {
  sonando?.parar();
  sonando = null;
}

function elegirCliente(): Cliente {
  const fresco = performance.now() - sceneBus.barraAt < FRESCO_MS;
  const b = sceneBus.barra;
  // mientras Vera graba, la tirada es para ella
  if (quedaResena(game.state) > 0) {
    const v = fresco ? b.find((c) => c.id === sceneBus.vera) : undefined;
    if (v) return { frac: v.frac, cfg: v.cfg, regular: v.regular, id: v.id, resena: true };
    const base = parroquianoCfg(PARROQUIANO_MAP.influencer);
    const cfg = { ...(base ?? randomCfg(Math.random)), ...REGULAR_LOOK.influencerSelfie.cfg };
    return { frac: 0.3 + Math.random() * 0.62, cfg, regular: 'influencerSelfie', id: sceneBus.vera ?? undefined, resena: true };
  }
  // mientras alguien se queja, todas las tiradas van a él
  if (quedaQueja(game.state) > 0) {
    const q = fresco ? b.find((c) => c.id === sceneBus.quejica) : undefined;
    if (q) return { frac: q.frac, cfg: q.cfg, id: q.id, queja: true };
    // sin cámara, o no está en la barra: uno cualquiera con su «!», a una distancia cualquiera
    const otro = b.find((c) => !c.regular);
    return { frac: 0.3 + Math.random() * 0.62, cfg: otro?.cfg ?? randomCfg(Math.random), id: sceneBus.quejica ?? undefined, queja: true };
  }
  if (fresco) {
    if (!b.length) return MANOLO;
    const c = b[Math.floor(Math.random() * b.length)];
    return { frac: c.frac, cfg: c.cfg, regular: c.regular, id: c.id };
  }
  // sin cámara (otra pestaña): un cliente de la barra cualquiera, a una distancia cualquiera
  const c = b.length ? b[Math.floor(Math.random() * b.length)] : null;
  return c ? { frac: 0.3 + Math.random() * 0.62, cfg: c.cfg, regular: c.regular } : { ...MANOLO, frac: 0.3 + Math.random() * 0.62 };
}

/**
 * «Tírale una cortaita»: trae a la vista el grifo que se ve ahora (hay uno por diseño de pantalla)
 * y lo hace destellar. Mientras dure la queja, cualquier tirada va al que se queja.
 */
export function senalarGrifo() {
  const grifo = [...document.querySelectorAll<HTMLElement>('[data-tuto="grifo"]')].find((el) => el.getClientRects().length > 0);
  if (!grifo) return;
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  grifo.scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' });
  pulse(grifo, 'grifo-senal');
}

function llenar(t: number) {
  if (st.fase !== 'llenando') return;
  const f = llenadoAt((t - t0) / 1000, st.desliza);
  sceneBus.fill = f;
  set({ fill: f });
  sonando?.mover(f);
  raf = requestAnimationFrame(llenar);
}

function correr(t: number) {
  if (st.fase !== 'deslizando') return;
  const sec = (t - t0) / 1000;
  if (sec >= SLIDE_TIME) return frenar(null);
  set({ pos: slideAt(sec) });
  sonando?.mover(1 - sec / SLIDE_TIME);
  raf = requestAnimationFrame(correr);
}

/** Er Manolo comenta el vaso roto una de cada tres veces (que no canse). */
export function hablaManolo(x: Pick<Tirada, 'fase' | 'res' | 'n'>) {
  return x.fase === 'final' && x.res?.slide === 'rota' && x.n % 3 === 0;
}

function cerrar(ms: number) {
  clearTimeout(cerrarT);
  cerrarT = setTimeout(() => set({ fase: 'quieto', fill: 0, pos: 0, cliente: null }), ms);
}

/** Frena el vaso donde va (o no lo frenó nadie: `null`) y cobra. */
function frenar(stop: number | null) {
  cancelAnimationFrame(raf);
  callar();
  const c = st.cliente;
  sceneBus.destino = c?.id ?? null;
  const res = game.pour(st.fill, c ? { stop, cliente: c.frac, queja: c.queja, resena: c.resena } : null);
  if (!res) return set({ fase: 'quieto', fill: 0, pos: 0 });
  set({ fase: 'final', pos: stop ?? 1, res });
  // el cristal suena cuando el vaso llega al suelo (los trozos salen a los 260 ms)
  if (res.slide === 'rota')
    setTimeout(() => {
      efecto('rota');
      vibrar('rota');
    }, 240);
  else {
    efecto('llega');
    if (res.slide === 'propina') {
      efecto('propina');
      vibrar('propina');
    }
  }
  // si habla Er Manolo, que dé tiempo a leerlo (se puede cortar tirando otra)
  cerrar(hablaManolo(st) ? 2200 : res.slide === 'rota' ? 1300 : 1000);
}

/** Pulsar: abre el grifo, o frena el vaso si va corriendo por la barra. */
export function apretar() {
  if (st.fase === 'deslizando') return frenar(st.pos);
  // con el resultado aún en pantalla, pulsar otra vez lo cierra y empieza la siguiente
  if (st.fase === 'final') {
    clearTimeout(cerrarT);
    set({ fase: 'quieto', fill: 0, pos: 0, cliente: null });
  }
  if (st.fase !== 'quieto') return;
  const s = game.state;
  if (s.time < s.pour.readyAt) return;
  clearTimeout(cerrarT);
  const desliza = deslizaActivo(s);
  t0 = performance.now();
  sceneBus.holding = true;
  set({ fase: 'llenando', fill: 0, pos: 0, target: s.pour.target, half: perfectHalfWidth(s), desliza, cliente: desliza ? elegirCliente() : null, pour: null, res: null, n: st.n + 1 });
  callar();
  sonando = grifo();
  raf = requestAnimationFrame(llenar);
}

/** Soltar: cierra el grifo. La primera cortaita se cobra ya; las demás salen por la barra. */
export function soltar() {
  if (st.fase !== 'llenando') return;
  cancelAnimationFrame(raf);
  sceneBus.holding = false;
  sceneBus.fill = 0;
  callar();
  const pour = scorePour(game.state, st.fill);
  // la nota de la racha suena al cerrar el grifo, con la racha que va a quedar si es de libro
  nota(pour, game.state.pour.streak + (pour === 'perfecta' ? 1 : 0));
  if (pour === 'perfecta') vibrar('libro');
  if (!st.desliza) {
    const res = game.pour(st.fill);
    if (!res) return set({ fase: 'quieto', fill: 0 });
    set({ fase: 'final', pour, res });
    return cerrar(1000);
  }
  t0 = performance.now();
  set({ fase: 'deslizando', pour, pos: 0 });
  sonando = barra();
  raf = requestAnimationFrame(correr);
}

export const tiradaActual = () => st;

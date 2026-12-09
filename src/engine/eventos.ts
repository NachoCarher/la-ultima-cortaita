// Eventos con decisión (Semana Santa, Feria y Navidad): una opción por evento y año, que dura todo el evento.
// Las opciones retocan los `Mods` de siempre. Si no eliges, el Encargado o el modo sin conexión cogen la segura.
import { EVENTO_TUTORIAL, EVENTOS, type EfectoEvento, type EventoDef, type OpcionEvento } from '../content/eventos';
import { PRODUCT_MAP } from '../content/products';
import type { Calendar } from './calendar';
import { clockAt, FRANJAS, JORNADA } from './calendar';
import { dec, mult } from './format';
import type { Mods } from './mods';
import { pasoAlcanzado, tutorialGuiado } from './reveal';
import { twistLevel } from './twists';
import type { GameEvent, GameState, ProductId } from './types';
import { hasEncargado, mulP } from './util';

/** Punto de la jornada del evento en que el Encargado elige si tú no lo has hecho (al empezar el mediodía). */
export const ENCARGADO_ELIGE = 0.25;

export type QuienElige = 'tu' | 'encargado' | 'sinConexion';

/** El evento con decisión que hay en esta quincena, si lo hay. */
export function eventoActual(cal: Calendar): EventoDef | null {
  return EVENTOS.find((e) => cal.events.includes(e.id)) ?? null;
}

/** Intensidad de una opción: 1, o la del giro si es exclusiva de un barrio (0,5 en El Salvador; 0 fuera). */
export const opcionNivel = (s: GameState, o: OpcionEvento) => (o.giro ? twistLevel(s, o.giro) : 1);

/** Las opciones que se pueden elegir en este barrio. */
export const opcionesDe = (s: GameState, def: EventoDef) => def.opciones.filter((o) => opcionNivel(s, o) > 0);

export const opcionSegura = (def: EventoDef) => def.opciones.find((o) => o.segura) ?? def.opciones[0];

/** La opción elegida para el evento de ahora (y su intensidad), o null si no hay evento o no se ha elegido. */
export function opcionElegida(s: GameState, cal: Calendar): { def: EventoDef; opcion: OpcionEvento; nivel: number } | null {
  const def = eventoActual(cal);
  if (!def) return null;
  const el = s.eventos[def.id];
  const opcion = el?.year === cal.year ? def.opciones.find((o) => o.id === el.opcion) : undefined;
  return opcion ? { def, opcion, nivel: opcionNivel(s, opcion) } : null;
}

/** Elige la opción del evento de ahora. Una vez elegida, no se cambia hasta el año que viene. */
export function elegirOpcion(s: GameState, cal: Calendar, opcionId: string, quien: QuienElige, events: GameEvent[] = []): boolean {
  const def = eventoActual(cal);
  if (!def || opcionElegida(s, cal)) return false;
  const opcion = opcionesDe(s, def).find((o) => o.id === opcionId);
  if (!opcion) return false;
  s.eventos[def.id] = { year: cal.year, opcion: opcion.id };
  if (quien === 'tu') s.stats.eventosElegidos++;
  events.push({ type: 'eventoOpcion', id: def.id, opcion: opcion.id, quien });
  return true;
}

/** ¿Es producto de temporada del evento de ahora? (la carta lo marca) */
export const deTemporada = (cal: Calendar, id: ProductId) => !!eventoActual(cal)?.temporada.includes(id);

/** Si nadie ha elegido, coge la segura. Devuelve si ha elegido. */
export const elegirSegura = (s: GameState, cal: Calendar, quien: QuienElige, events: GameEvent[] = []) => {
  const def = eventoActual(cal);
  return !!def && elegirOpcion(s, cal, opcionSegura(def).id, quien, events);
};

/** Multiplicador escalado a la intensidad: a medias, la mitad de lo que sube o baja. */
const escala = (f: number, nivel: number) => 1 + (f - 1) * nivel;

/** Cada multiplicador de una opción: cómo se llama en el texto y a qué `Mods` toca. Un campo nuevo, solo aquí. */
const MULTS: { k: keyof Omit<EfectoEvento, 'rep' | 'productos'>; label: string; aplica: (m: Mods, f: number) => void }[] = [
  { k: 'clientes', label: 'clientes', aplica: (m, f) => (m.traffic *= f) },
  { k: 'aforo', label: 'aforo', aplica: (m, f) => (m.station.aforo *= f) },
  { k: 'barra', label: 'barra', aplica: (m, f) => (m.station.barra *= f) },
  { k: 'cocina', label: 'cocina', aplica: (m, f) => (m.station.cocina *= f) },
  { k: 'bebidas', label: 'bebidas', aplica: (m, f) => (m.kind.bebida *= f) },
  { k: 'tapas', label: 'tapas', aplica: (m, f) => (m.kind.tapa *= f) },
  { k: 'precio', label: 'precios', aplica: (m, f) => (m.price *= f) },
  { k: 'ingresos', label: 'ingresos', aplica: (m, f) => (m.income *= f) },
  { k: 'coste', label: 'coste', aplica: (m, f) => (m.cost *= f) },
];

function aplicar(m: Mods, e: EfectoEvento, nivel: number) {
  for (const { k, aplica } of MULTS) {
    const f = e[k];
    if (f !== undefined) aplica(m, escala(f, nivel));
  }
  if (e.rep) m.repBonus += e.rep * nivel;
  for (const [id, f] of Object.entries(e.productos ?? {})) mulP(m, id as ProductId, escala(f, nivel));
}

export function eventoMods(s: GameState, cal: Calendar, m: Mods) {
  const guion = guionActivo(s);
  if (guion) aplicar(m, guion.efecto, 1);
  const el = opcionElegida(s, cal);
  if (!el) return;
  aplicar(m, el.opcion.efecto, el.nivel);
  if (el.opcion.noche && cal.franja === 'noche') aplicar(m, el.opcion.noche, el.nivel);
}

// ───────── El evento con guion del tutorial ─────────

/** Lo que dice la opción de no hacer nada en el evento del tutorial (no se repite cada año). */
export const GUION_SIN_EFECTO = 'Nada cambia: el bar, a lo suyo.';

/** Lo mínimo que dura el evento del tutorial: si la franja está a punto de acabar, sigue en la siguiente. */
export const GUION_MINIMO = 120;

/** Cuándo acaba la franja en curso (en tiempo de juego). */
export function finDeFranja(time: number): number {
  const j = Math.floor(time / JORNADA);
  const progress = time / JORNADA - j;
  const sig = FRANJAS.find((f) => f.from > progress);
  return (j + (sig ? sig.from : 1)) * JORNADA;
}

/** ¿Está esperando a que elijas? */
export const guionPendiente = (s: GameState) => s.tutoEvento.salio && !s.tutoEvento.opcion;

/** La opción del evento del tutorial que está dando efecto ahora, si la hay. */
export function guionActivo(s: GameState): OpcionEvento | null {
  const t = s.tutoEvento;
  if (!t.opcion || s.time >= t.hasta) return null;
  return EVENTO_TUTORIAL.opciones.find((o) => o.id === t.opcion) ?? null;
}

/** Elige qué hace el bar en el evento del tutorial: dura hasta que acabe la franja (y al menos GUION_MINIMO). */
export function elegirGuion(s: GameState, opcionId: string, events: GameEvent[] = []): boolean {
  if (!guionPendiente(s)) return false;
  const o = EVENTO_TUTORIAL.opciones.find((x) => x.id === opcionId);
  if (!o) return false;
  let hasta = finDeFranja(s.time);
  if (hasta - s.time < GUION_MINIMO) hasta = finDeFranja(hasta);
  s.tutoEvento.opcion = o.id;
  s.stats.eventosElegidos++;
  s.tutoEvento.hasta = hasta;
  events.push({ type: 'eventoGuion', fase: 'eleccion', opcion: o.id });
  return true;
}

/** Por tick: sale al llegar el tutorial a su paso (una vez por partida) y avisa al acabarse. */
export function guionTick(s: GameState, events: GameEvent[]) {
  const t = s.tutoEvento;
  if (!t.salio && tutorialGuiado(s) && pasoAlcanzado(s, 'evento')) {
    t.salio = true;
    s.stats.eventosVividos++;
    events.push({ type: 'eventoGuion', fase: 'entrada' });
  }
  if (t.opcion && t.hasta > 0 && s.time >= t.hasta) {
    t.hasta = 0;
    events.push({ type: 'eventoGuion', fase: 'salida' });
  }
}

/** Por tick: con el Encargado, si no has elegido al llegar el mediodía, elige él la segura. */
export function eventoTick(s: GameState, cal: Calendar, events: GameEvent[]) {
  if (cal.progress >= ENCARGADO_ELIGE && hasEncargado(s)) elegirSegura(s, cal, 'encargado', events);
}

/** Entrada y salida de los eventos al cambiar de quincena, para los avisos. */
export function eventoCambio(antes: Calendar, despues: Calendar, events: GameEvent[]) {
  const a = eventoActual(antes);
  const d = eventoActual(despues);
  if (a === d) return;
  if (a) events.push({ type: 'evento', id: a.id, fase: 'salida' });
  if (d) events.push({ type: 'evento', id: d.id, fase: 'entrada' });
}

// ───────── Textos (salen de los números) ─────────

function partes(e: EfectoEvento, nivel: number): string[] {
  const out: string[] = [];
  for (const { k, label } of MULTS) {
    const f = e[k];
    if (f !== undefined && f !== 1) out.push(`${label} ${mult(escala(f, nivel))}`);
  }
  for (const [id, f] of Object.entries(e.productos ?? {})) out.push(`${PRODUCT_MAP[id as ProductId].name.toLowerCase()} ${mult(escala(f, nivel))}`);
  if (e.rep) out.push(`${e.rep > 0 ? '+' : '−'}${dec(Math.abs(e.rep * nivel))} de reputación`);
  return out;
}

/** «a, b y c» («e» delante de i-: «aforo ×0,85 e ingresos ×1,15»). */
function lista(xs: string[]) {
  if (xs.length < 2) return xs[0];
  const last = xs[xs.length - 1];
  return `${xs.slice(0, -1).join(', ')} ${/^h?i[^aeou]/i.test(last) ? 'e' : 'y'} ${last}`;
}

/** «Todo el evento: coste ×1,1. De noche: clientes ×1,5 y aforo ×1,2.» */
export function efectoTexto(o: OpcionEvento, nivel = 1, sinEfecto = 'Nada cambia: el evento da lo de cada año.'): string {
  const todo = partes(o.efecto, nivel);
  const noche = o.noche ? partes(o.noche, nivel) : [];
  if (!todo.length && !noche.length) return sinEfecto;
  const frases: string[] = [];
  if (todo.length) frases.push(`${noche.length ? 'Todo el evento: ' : ''}${lista(todo)}.`);
  if (noche.length) frases.push(`De noche: ${lista(noche)}.`);
  const t = frases.join(' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Qué pasa si no eliges: quién coge la segura y cuándo. */
export function sinElegirTexto(s: GameState, cal: Calendar, def: EventoDef): string {
  const segura = opcionSegura(def).nombre;
  if (!hasEncargado(s)) return `Puedes elegir mientras dure. Si el evento empieza con el bar cerrado, se queda «${segura}».`;
  return cal.progress >= ENCARGADO_ELIGE
    ? `Si no eliges, el Encargado coge «${segura}».`
    : `Si no eliges antes de las ${clockAt(ENCARGADO_ELIGE)}, el Encargado coge «${segura}».`;
}

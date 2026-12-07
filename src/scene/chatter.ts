// Elige lo que se oye en la barra. Las frases viven en content/dialogos.ts.
import { BARRIOS } from '../content/barrios';
import { CHISTES_CUNAO, ENFADADOS, GENERICAS, LENTO, MANANA, POR_BARRIO, POR_MOMENTO, POR_TIPO, REPERTORIO, type Cuando, type Momento } from '../content/dialogos';
import { PARROQUIANO_MAP } from '../content/parroquianos';
import type { Calendar } from '../engine/calendar';
import { isDerbiDay, twistLevel } from '../engine/twists';
import type { GameState } from '../engine/types';
import type { Kind } from './people';

export interface ChatCtx {
  /** id del barrio donde está el bar */
  barrio: string;
  /** quincena del año (0..23) */
  quincena: number;
  /** lo que pasa ahora: eventos de la quincena (la Velá, solo en Triana) y el derbi en Nervión */
  evento: Momento[];
  slow: boolean;
  morning: boolean;
}

/**
 * Lo que pasa ahora en la barra, con las mismas reglas que el motor: la Velá cuenta donde está la freidora de
 * Triana y el derbi, los días de partido allí donde está el giro del derbi (también en El Salvador).
 */
export function momentosAhora(s: GameState, cal: Calendar): Momento[] {
  const m: Momento[] = cal.events.filter((e) => e !== 'vela' || twistLevel(s, 'freidora') > 0);
  if (twistLevel(s, 'derbi') > 0 && isDerbiDay(cal)) m.push('derbi');
  return m;
}

/** El contexto de la barra: barrio, quincena y lo que pasa ahora. */
export function chatCtx(s: GameState, cal: Calendar, extra: { slow?: boolean; morning?: boolean } = {}): ChatCtx {
  return { barrio: BARRIOS[s.barrio].id, quincena: cal.q, evento: momentosAhora(s, cal), slow: !!extra.slow, morning: !!extra.morning };
}

const cumple = (c: Cuando, ctx: ChatCtx) =>
  'evento' in c ? ctx.evento.includes(c.evento) : 'barrio' in c ? ctx.barrio === c.barrio : ctx.barrio !== c.fueraDe;

/** Las variantes de un parroquiano que tocan ahora (por evento o por barrio). */
export function variantesAhora(id: string, ctx: ChatCtx): string[] {
  return (REPERTORIO[id]?.variantes ?? []).filter((v) => cumple(v.cuando, ctx)).map((v) => v.frase);
}

/**
 * Lo que dice un parroquiano al tocarlo: su variante del momento o, si no tiene, su frase de siempre.
 * Si le tocan varias a la vez (Navidad e invierno), cambia de una a otra cada jornada.
 */
export function fraseDelMomento(id: string, ctx: ChatCtx, jornada: number): string {
  const ahora = variantesAhora(id, ctx);
  return ahora.length ? ahora[jornada % ahora.length] : (PARROQUIANO_MAP[id]?.frase ?? '');
}

/** Cuántas frases recientes no se repiten en la barra. */
export const NO_REPETIR = 8;

export interface Hablante {
  /** id del parroquiano, si lo es */
  regular?: string;
  kind?: Kind;
}

/**
 * Elige qué dice alguien. Prioridad: parroquiano + evento o barrio > parroquiano > evento > barrio > genérica,
 * con algo de azar y sin repetir las últimas frases de la barra (`recent`).
 */
export function pickLine(who: Hablante, ctx: ChatCtx, rnd: () => number, recent: readonly string[] = []): string {
  /** una frase del montón que no se haya dicho hace poco (o nada, y se pasa al siguiente montón) */
  const fresh = (a: readonly string[]) => {
    const f = a.filter((l) => !recent.includes(l));
    return f.length ? f[Math.floor(rnd() * f.length)] : undefined;
  };
  const rep = who.regular ? REPERTORIO[who.regular] : undefined;
  if (who.regular && rep && rnd() < 0.75) {
    const ahora = variantesAhora(who.regular, ctx);
    const line = (ahora.length && rnd() < 0.5 ? fresh(ahora) : undefined) ?? fresh([PARROQUIANO_MAP[who.regular]?.frase ?? '', ...rep.propias].filter(Boolean));
    if (line) return line;
  }
  const r = rnd();
  const momento = [...ctx.evento.flatMap((e) => POR_MOMENTO[e]), ...(ctx.slow ? LENTO : []), ...(ctx.morning ? MANANA : [])];
  const barrio = POR_BARRIO[ctx.barrio] ?? [];
  const own = (who.kind && POR_TIPO[who.kind]) || [];
  let line: string | undefined;
  if (momento.length && r < 0.3) line = fresh(momento);
  else if (barrio.length && r < 0.42) line = fresh(barrio);
  else if (own.length && r < 0.75) line = fresh(own);
  else line = fresh(r < 0.9 ? GENERICAS : CHISTES_CUNAO);
  return line ?? fresh(GENERICAS) ?? GENERICAS[Math.floor(rnd() * GENERICAS.length)];
}

/** Lo que suelta quien se va sin que le sirvan (tampoco repite lo que se acaba de oír). */
export function angryLine(rnd: () => number, recent: readonly string[] = []): string {
  const fresh = ENFADADOS.filter((l) => !recent.includes(l));
  const from = fresh.length ? fresh : ENFADADOS;
  return from[Math.floor(rnd() * from.length)];
}

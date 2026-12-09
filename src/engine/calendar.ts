import type { Franja } from './types';

export const JORNADA = 1800; // segundos reales por jornada
export const START_Q = 17; // la partida empieza en la 2ª quincena de septiembre: vuelta al cole

export const FRANJAS: { id: Franja; label: string; from: number; traffic: number }[] = [
  { id: 'desayuno', label: 'Desayuno', from: 0, traffic: 0.8 },
  { id: 'mediodia', label: 'Mediodía', from: 0.25, traffic: 1.3 },
  { id: 'tarde', label: 'Tarde', from: 0.55, traffic: 0.75 },
  { id: 'noche', label: 'Noche', from: 0.75, traffic: 1.15 },
];

/** El bar abre a las 8:00 y cierra a las 2:00: la jornada son 18 h de reloj de barra. */
export const OPEN_HOUR = 8;
export const SERVICE_HOURS = 18;

/** Hora de barra (en tramos de 5 min) para un punto de la jornada. */
export function clockAt(progress: number): string {
  const mins = Math.floor((Math.max(0, Math.min(0.9999, progress)) * SERVICE_HOURS * 60) / 5) * 5;
  const total = OPEN_HOUR * 60 + mins;
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Posición (0..1) de una hora en punto dentro de la jornada. */
export function hourPos(h: number): number {
  const d = (h - OPEN_HOUR + 24) % 24;
  return d / SERVICE_HOURS;
}

export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export type CalEvent = 'cuaresma' | 'semanaSanta' | 'feria' | 'caracoles' | 'verano' | 'agosto' | 'vela' | 'navidad' | 'invierno';
/** Eventos en los que el bar elige qué hacer (content/eventos.ts). */
export type DecisionEvent = Extract<CalEvent, 'semanaSanta' | 'feria' | 'navidad'>;

export const EVENT_LABEL: Record<CalEvent, string> = {
  cuaresma: 'Cuaresma',
  semanaSanta: 'Semana Santa',
  feria: 'Feria de Abril',
  caracoles: 'Temporada de caracoles',
  verano: 'Verano',
  agosto: 'Ola de calor',
  vela: 'Velá de Santa Ana',
  navidad: 'Navidad',
  invierno: 'Invierno',
};

/** Lo que hace cada evento, en corto (efectos de engine/mods.ts y twists.ts). */
export const EVENT_EFFECT: Record<CalEvent, string> = {
  cuaresma: 'el doble de espinacas y pavías',
  semanaSanta: '+15 % de clientes y torrijas ×3',
  feria: 'rebujito ×3',
  caracoles: 'hay caracoles, si los tienes en carta',
  verano: 'tinto ×2,5 y papas aliñás ×1,6; menos carrillada y café',
  agosto: '−15 % de clientes (media Sevilla en la playa), tercio ×1,4',
  vela: 'en Triana, +30 % de clientes y de fritos',
  navidad: '+30 % de clientes (compras de Navidad)',
  invierno: 'carrillada ×1,6 y espinacas ×1,3; el tinto, casi nada',
};

export function eventsAtQ(q: number): CalEvent[] {
  const e: CalEvent[] = [];
  if (q === 4 || q === 5) e.push('cuaresma');
  if (q === 6) e.push('semanaSanta');
  if (q === 7) e.push('feria');
  if (q >= 8 && q <= 11) e.push('caracoles');
  if (q >= 11 && q <= 17) e.push('verano');
  if (q === 14 || q === 15) e.push('agosto');
  if (q === 13) e.push('vela');
  if (q === 23) e.push('navidad');
  if (q <= 3 || q >= 21) e.push('invierno');
  return e;
}

export interface Calendar {
  j: number; // jornada global
  progress: number; // 0..1 dentro de la jornada
  q: number; // quincena 0..23
  year: number;
  franja: Franja;
  franjaIndex: number;
  events: CalEvent[];
  label: string; // "2ª quincena de abril"
}

export function calendar(time: number): Calendar {
  const j = Math.floor(time / JORNADA);
  const progress = (time - j * JORNADA) / JORNADA;
  const abs = START_Q + j;
  const q = abs % 24;
  const year = Math.floor(abs / 24);
  let fi = 0;
  for (let i = 0; i < FRANJAS.length; i++) if (progress >= FRANJAS[i].from) fi = i;
  return {
    j,
    progress,
    q,
    year,
    franja: FRANJAS[fi].id,
    franjaIndex: fi,
    events: eventsAtQ(q),
    label: `${q % 2 === 0 ? '1ª' : '2ª'} quincena de ${MESES[Math.floor(q / 2)]}`,
  };
}

export const has = (c: Calendar, e: CalEvent) => c.events.includes(e);

/** La quincena en corto, para donde no cabe la larga: «2ª ago». */
export const fechaCorta = (c: Calendar) => `${c.q % 2 === 0 ? '1ª' : '2ª'} ${MESES[Math.floor(c.q / 2)].slice(0, 3)}`;

/** Eventos con fecha (sin invierno ni verano, que duran meses): los que merecen chip. */
export const datedEvents = (c: Calendar) => c.events.filter((e) => e !== 'invierno' && e !== 'verano');

/** Quincena del año en el que empieza el curso de la taberna: 1ª de septiembre. */
export const Q_SEPTIEMBRE = 16;

export interface QuincenaAnio {
  q: number;
  /** «1ª sep» */
  corta: string;
  /** eventos con fecha (los que merecen chip) */
  eventos: CalEvent[];
  /** temporada larga que cubre la quincena */
  estacion: 'invierno' | 'verano' | null;
}

/** Las 24 quincenas, de septiembre a septiembre, con lo que pasa en cada una. Para «Ver el año». */
export function anio(): QuincenaAnio[] {
  return Array.from({ length: 24 }, (_, i) => {
    const q = (Q_SEPTIEMBRE + i) % 24;
    const ev = eventsAtQ(q);
    return {
      q,
      corta: `${q % 2 === 0 ? '1ª' : '2ª'} ${MESES[Math.floor(q / 2)].slice(0, 3)}`,
      eventos: ev.filter((e) => e !== 'invierno' && e !== 'verano'),
      estacion: ev.includes('invierno') ? 'invierno' : ev.includes('verano') ? 'verano' : null,
    };
  });
}

/** Quincenas (jornadas) que faltan para que empiece la temporada: 0 si ya se sirve. */
export function quincenasHasta(qs: number[], q: number): number {
  for (let i = 0; i < 24; i++) if (qs.includes((q + i) % 24)) return i;
  return Infinity;
}

/** "dentro de 5 jornadas", para avisar de cuándo vuelve un producto de temporada. */
export function vuelveText(qs: number[], q: number) {
  const n = quincenasHasta(qs, q);
  return n <= 1 ? 'en la próxima jornada' : `dentro de ${n} jornadas`;
}

/** "solo de mayo a junio": meses que cubren las quincenas de temporada. */
export function seasonText(qs: number[]) {
  const from = MESES[Math.floor(Math.min(...qs) / 2)];
  const to = MESES[Math.floor(Math.max(...qs) / 2)];
  return from === to ? `solo en ${from}` : `solo de ${from} a ${to}`;
}

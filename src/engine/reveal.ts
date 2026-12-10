// Revelación progresiva del dashboard: al principio solo caja, grifo y carta.
// Cada sección aparece cuando empieza a tener sentido (y se anuncia como un pequeño logro).
import { CINCO_ESTRELLAS, SHARE_TO_WIN } from './economy';
import { dec, pct } from './format';
import { soleraGain } from './prestige';
import type { GameEvent, GameState } from './types';

export type Feature = 'mejoras' | 'cuello' | 'equipo' | 'barrio' | 'reputacion' | 'calendario' | 'datos' | 'libreta' | 'solera';

export const FEATURE_INFO: Record<Feature, { title: string; text: string }> = {
  mejoras: { title: 'Mejoras', text: 'Más grifos, fogones, mesas y camareros. El «+… €/s» verde de cada botón es el beneficio extra que te deja cada segundo; en la Fama, el «+… ★» es la reputación que ganas.' },
  cuello: { title: 'Cuello de botella', text: 'Te dice qué frena el bar: aforo, barra, cocina, sala o falta de gente.' },
  equipo: { title: 'Equipo', text: 'Cocineros, camarero de barra y, más adelante, un encargado que compra por ti.' },
  barrio: { title: 'Barrio y Brunchify', text: `Arriba ves cuánto te falta vender para echar a Brunchify. Cuenta lo que vendes, y tu reputación, frente a lo que venden ellos. Al ${pct(SHARE_TO_WIN)}, el barrio es tuyo, mientras no bajes de ahí: si bajas, tienes una jornada para recuperarlo.` },
  reputacion: { title: 'Reputación', text: `Si nadie se queda sin servir, sube la reputación: viene más gente y ganas cuota. En Mejoras, la Fama la sube aunque no des abasto; si un cliente se queja, tírale una cortaita a tiempo; y si entra Vera Filter a grabar, que la suya sea de libro. Con ${dec(CINCO_ESTRELLAS.gana)} estrellas, «Cinco estrellas»: +${pct(CINCO_ESTRELLAS.ingresos)} de ingresos mientras no bajes de ${dec(CINCO_ESTRELLAS.pierde)}.` },
  calendario: { title: 'Calendario', text: 'Cada media hora de juego pasa una quincena. Por la mañana tira más el café y la tostá; a mediodía y de noche, la cortaita. En Semana Santa, Feria y Navidad decides qué hace el bar.' },
  datos: { title: 'Datos', text: 'Gráficas, cuenta de resultados y qué se vende más.' },
  libreta: { title: 'La libreta', text: 'Barrios, carta, parroquianos y logros. Complétala entera.' },
  solera: { title: 'Solera', text: 'Traspasa el bar para criar Solera: bonus para siempre y, con el barrio liberado, el siguiente.' },
};

const RULES: Record<Feature, (s: GameState) => boolean> = {
  // primero la carta: Mejoras sale cuando ya se ha subido la cortaita (o si se ha ganado bastante sin hacerlo)
  mejoras: (s) => s.products.cortaita.recipe >= 2 || s.stats.purchases >= 3 || s.totalEarned >= 60,
  cuello: (s) => s.stats.purchases >= 3 || s.totalEarned >= 60,
  barrio: (s) => s.totalEarned >= 45 || s.share >= 0.1 || s.barrio > 0 || s.season > 0,
  equipo: (s) => s.totalEarned >= 90,
  reputacion: (s) => s.totalEarned >= 150,
  calendario: (s) => s.stats.playTime >= 300,
  libreta: (s) => Object.keys(s.achievements).length >= 2 || s.barrio > 0,
  datos: (s) => s.stats.playTime >= 600 || s.totalEarned >= 600,
  solera: (s) => s.soleraTotal > 0 || s.stats.traspasos > 0 || s.liberated[s.barrio] || soleraGain(s) >= 1,
};

export const FEATURES = Object.keys(RULES) as Feature[];

/**
 * Pasos del tutorial por partes, en orden (los mismos `id` que STEPS en ui/tutorial/steps.ts; un test lo comprueba).
 * En partidas nuevas, mientras dura el tutorial, cada sección sale cuando Er Manolo llega a su paso y no antes.
 */
export const TUTO_PASOS = ['tirar', 'pasar', 'libro', 'objetivo', 'receta', 'fogones', 'tosta', 'cuello', 'calendario', 'cuota', 'evento'] as const;
/** El paso que se guarda cuando ya están todos hechos y solo falta el «¡Vamos!». */
export const TUTO_FIN = 'fin';
export type TutoPaso = (typeof TUTO_PASOS)[number];

/** La sección que presenta cada paso. Las demás esperan a que acabe el tutorial y siguen sus reglas. */
export const TUTO_FEATURE: Partial<Record<Feature, TutoPaso>> = {
  barrio: 'objetivo',
  mejoras: 'fogones',
  cuello: 'cuello',
  calendario: 'calendario',
  reputacion: 'cuota',
};

/** ¿Va el tutorial por partes? Solo en partidas nuevas y hasta que acaba (o se salta). */
export function tutorialGuiado(s: GameState) {
  return s.tutorial.v2 && !s.tutorial.done;
}

/** Marca de una comanda de leer (o de la del cuello) ya cumplida: va en `tutorial.tips`, que no se borra al traspasar. */
export const leidoId = (id: string) => `paso:${id}`;

/** ¿Quedan comandas por hacer? (con todas hechas, solo falta el «¡Vamos!») */
export function tutorialEnCurso(s: GameState) {
  return !s.tutorial.done && s.tutorial.paso !== TUTO_FIN;
}

/** ¿Ha llegado el tutorial a este paso? */
export function pasoAlcanzado(s: GameState, paso: TutoPaso) {
  return pasoIndex(s.tutorial.paso) >= TUTO_PASOS.indexOf(paso);
}

/** Posición de un paso guardado ('fin', o cualquier id que ya no exista, cuenta como todos hechos). */
export function pasoIndex(paso: string) {
  const i = TUTO_PASOS.indexOf(paso as TutoPaso);
  return i < 0 ? TUTO_PASOS.length : i;
}

function toca(s: GameState, f: Feature) {
  if (!tutorialGuiado(s)) return RULES[f](s);
  const paso = TUTO_FEATURE[f];
  return !!paso && pasoAlcanzado(s, paso);
}

export function hasFeature(s: GameState, f: Feature) {
  return s.ui.includes(f);
}

/** Desbloquea lo que toque. `silent` para partidas cargadas (sin avisos). */
export function revealFeatures(s: GameState, events: GameEvent[] | null) {
  const guiado = tutorialGuiado(s);
  for (const f of FEATURES) {
    if (s.ui.includes(f) || !toca(s, f)) continue;
    s.ui.push(f);
    // la presenta Er Manolo en su paso: no hace falta la tarjeta de «Nueva sección» (salvo la reputación, que no tiene paso propio)
    if (guiado && f !== 'reputacion') s.uiSeen.push(f);
    else if (events) events.push({ type: 'feature', id: f });
    else s.uiSeen.push(f);
  }
}

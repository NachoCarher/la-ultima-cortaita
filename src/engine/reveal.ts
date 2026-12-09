// Revelación progresiva del dashboard: al principio solo caja, grifo y carta.
// Cada sección aparece cuando empieza a tener sentido (y se anuncia como un pequeño logro).
import { SHARE_TO_WIN } from './economy';
import { pct } from './format';
import { soleraGain } from './prestige';
import type { GameEvent, GameState } from './types';

export type Feature = 'mejoras' | 'cuello' | 'equipo' | 'barrio' | 'reputacion' | 'calendario' | 'datos' | 'libreta' | 'solera';

export const FEATURE_INFO: Record<Feature, { title: string; text: string }> = {
  mejoras: { title: 'Mejoras', text: 'Más grifos, fogones, mesas y camareros. El «+… €/s» verde de cada botón es el beneficio extra que te deja cada segundo.' },
  cuello: { title: 'Cuello de botella', text: 'Te dice qué frena el bar: aforo, barra, cocina, sala o falta de gente.' },
  equipo: { title: 'Equipo', text: 'Cocineros, camarero de barra y, más adelante, un encargado que compra por ti.' },
  barrio: { title: 'Barrio y Brunchify', text: `Arriba ves cuánto te falta facturar para echar a Brunchify. Tu cuota es lo que facturas (con tu reputación) frente a lo que facturan ellos. Al ${pct(SHARE_TO_WIN)}, liberas el barrio.` },
  reputacion: { title: 'Reputación', text: 'Si nadie se queda sin servir, sube la reputación: viene más gente y ganas cuota.' },
  calendario: { title: 'Calendario', text: 'Cada jornada dura 30 min reales y cuenta como una quincena. Desayuno, mediodía, tarde y noche cambian lo que se pide. En Semana Santa, Feria y Navidad eliges qué hace el bar.' },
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

export function hasFeature(s: GameState, f: Feature) {
  return s.ui.includes(f);
}

/** Desbloquea lo que toque. `silent` para partidas cargadas (sin avisos). */
export function revealFeatures(s: GameState, events: GameEvent[] | null) {
  for (const f of FEATURES) {
    if (s.ui.includes(f) || !RULES[f](s)) continue;
    s.ui.push(f);
    if (events) events.push({ type: 'feature', id: f });
    else s.uiSeen.push(f);
  }
}

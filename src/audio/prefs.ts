// Preferencias de sonido: son del aparato, no de la partida. Van en su propia clave de localStorage,
// fuera de GameState: no viajan con la exportación LUC1 (tener sonido en el móvil no lo enciende en el
// ordenador de la oficina) ni tocan SAVE_VERSION.
import { useSyncExternalStore } from 'react';

export const AUDIO_KEY = 'luc.audio';

export interface AudioPrefs {
  /** suena o no: por defecto, no (aquí se viene a trabajar) */
  sonido: boolean;
  /** Er Manolo ya ofreció el sonido (sale una sola vez por aparato) */
  ofrecido: boolean;
  /** volumen de los efectos, de 0 a 1 */
  efectos: number;
  /** volumen del ambiente del bar (murmullo, cucharillas, cafetera), de 0 a 1; a 0 no se descarga */
  ambiente: number;
  /** volumen de la música, de 0 a 1; a 0 no se descarga */
  musica: number;
  /** vibrar en el móvil (Android): encendido de fábrica, aunque el sonido no lo esté, porque no delata */
  vibrar: boolean;
}

export const PREFS_INICIALES: AudioPrefs = { sonido: false, ofrecido: false, efectos: 0.8, ambiente: 0.5, musica: 0.4, vibrar: true };

const clamp01 = (x: unknown, def: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : def);

/** Lee lo guardado sin fiarse de nada: lo que falte o venga raro, a su valor inicial. */
export function parsePrefs(raw: string | null): AudioPrefs {
  let o: Record<string, unknown> = {};
  try {
    const v = raw ? JSON.parse(raw) : null;
    if (v && typeof v === 'object' && !Array.isArray(v)) o = v as Record<string, unknown>;
  } catch {
    /* basura: valores iniciales */
  }
  return {
    sonido: typeof o.sonido === 'boolean' ? o.sonido : PREFS_INICIALES.sonido,
    ofrecido: typeof o.ofrecido === 'boolean' ? o.ofrecido : PREFS_INICIALES.ofrecido,
    efectos: clamp01(o.efectos, PREFS_INICIALES.efectos),
    ambiente: clamp01(o.ambiente, PREFS_INICIALES.ambiente),
    musica: clamp01(o.musica, PREFS_INICIALES.musica),
    vibrar: typeof o.vibrar === 'boolean' ? o.vibrar : PREFS_INICIALES.vibrar,
  };
}

function leer(): AudioPrefs {
  try {
    return parsePrefs(localStorage.getItem(AUDIO_KEY));
  } catch {
    return { ...PREFS_INICIALES };
  }
}

let prefs: AudioPrefs = typeof window === 'undefined' ? { ...PREFS_INICIALES } : leer();
const subs = new Set<() => void>();

export const audioPrefs = () => prefs;

export function setAudioPrefs(p: Partial<AudioPrefs>) {
  prefs = parsePrefs(JSON.stringify({ ...prefs, ...p }));
  try {
    localStorage.setItem(AUDIO_KEY, JSON.stringify(prefs));
  } catch {
    /* sin almacenamiento (modo privado): vale para esta sesión */
  }
  subs.forEach((f) => f());
}

export function onAudioPrefs(f: () => void) {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
}

export function useAudioPrefs() {
  return useSyncExternalStore(onAudioPrefs, audioPrefs, audioPrefs);
}

// El motor de sonido: un AudioContext perezoso, un bus de efectos y uno general con compresor, para que
// nada pegue un pico. Sin dependencias: Web Audio del navegador.
//
// - No se crea nada hasta que el jugador enciende el sonido (o prueba el banco de sonidos): quien juega en
//   silencio no gasta ni un hilo de audio.
// - iOS y Chrome arrancan el contexto «suspendido» hasta un gesto: se reanuda en el primer toque o tecla.
// - Al ocultar la pestaña se suspende; al volver, se reanuda si el sonido sigue encendido.
// - En Safari, la sesión de audio va como «ambient»: respeta el botón de silencio del iPhone y no corta la
//   música o el pódcast que el jugador tenga puesto.
import { Limitador, type Limite } from './limite';
import { cargarMuestras } from './muestras';
import { audioPrefs, onAudioPrefs } from './prefs';

interface Buses {
  ctx: AudioContext;
  efectos: GainNode;
  /** el ambiente del bar y la música van por buses aparte, cada uno con su volumen */
  ambiente: GainNode;
  musica: GainNode;
  ruido: AudioBuffer;
}

/** Los buses a los que puede conectarse un sonido. */
export type Bus = 'efectos' | 'ambiente' | 'musica';

let b: Buses | null = null;
const limitador = new Limitador();

/** Volumen general antes del compresor (deja aire para que se sumen voces). */
const GENERAL = 0.7;
/** La música, de fondo: al 100 % del deslizador sigue por debajo de los efectos. */
const MUSICA = 0.6;

function crear(): Buses | null {
  if (b) return b;
  const AC = typeof window !== 'undefined' ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) : undefined;
  if (!AC) return null;
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = 'ambient';
  } catch {
    /* sin sesión de audio: da igual */
  }
  const ctx = new AC({ latencyHint: 'interactive' });
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.knee.value = 8;
  comp.ratio.value = 4;
  comp.attack.value = 0.004;
  comp.release.value = 0.2;
  const general = ctx.createGain();
  general.gain.value = GENERAL;
  const efectos = ctx.createGain();
  efectos.gain.value = audioPrefs().efectos;
  efectos.connect(general);
  const ambiente = ctx.createGain();
  ambiente.gain.value = audioPrefs().ambiente;
  ambiente.connect(general);
  // la música no pasa por el compresor: ya viene mezclada, y que respire con cada vaso que se rompe cansa
  const musica = ctx.createGain();
  musica.gain.value = audioPrefs().musica * MUSICA;
  musica.connect(ctx.destination);
  general.connect(comp);
  comp.connect(ctx.destination);
  // dos segundos de ruido blanco, para el grifo, la barra y los cristales
  const ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = ruido.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  b = { ctx, efectos, ambiente, musica, ruido };
  // con el contexto ya creado (el sonido está encendido): ahora sí, las muestras grabadas
  cargarMuestras(ctx);

  onAudioPrefs(() => {
    if (!b) return;
    const p = audioPrefs();
    b.efectos.gain.setTargetAtTime(p.efectos, b.ctx.currentTime, 0.03);
    b.ambiente.gain.setTargetAtTime(p.ambiente, b.ctx.currentTime, 0.05);
    b.musica.gain.setTargetAtTime(p.musica * MUSICA, b.ctx.currentTime, 0.05);
    if (!p.sonido) {
      callarTodo();
      void b.ctx.suspend();
    } else if (document.visibilityState === 'visible') void b.ctx.resume();
  });
  document.addEventListener('visibilitychange', () => {
    if (!b) return;
    if (document.visibilityState === 'hidden') {
      callarTodo();
      void b.ctx.suspend();
    } else if (audioPrefs().sonido) void b.ctx.resume();
  });
  // el primer gesto despierta el contexto (iOS no deja sonar sin uno)
  const despertar = () => {
    if (b && audioPrefs().sonido && b.ctx.state !== 'running') void b.ctx.resume();
  };
  window.addEventListener('pointerdown', despertar, true);
  window.addEventListener('keydown', despertar, true);
  return b;
}

/** Cuánto baja el fondo (ambiente y música) mientras suena un hito: unos −8 dB. */
const AGACHE = 0.4;

/**
 * Mezcla: mientras suena un hito (una fanfarria, la sintonía de Brunchify), el ambiente y la música se
 * agachan `seg` segundos y vuelven poco a poco, para que el hito se oiga sin subir los efectos.
 * `nivel` es a cuánto bajan (por defecto unos −8 dB) y `vuelta`, la constante de tiempo de la subida (s).
 */
export function agacharFondo(seg: number, nivel = AGACHE, vuelta = 0.6) {
  if (!b) return;
  const t = b.ctx.currentTime;
  const p = audioPrefs();
  for (const [g, vol] of [[b.ambiente, p.ambiente], [b.musica, p.musica * MUSICA]] as const) {
    g.gain.cancelScheduledValues(t);
    g.gain.setTargetAtTime(vol * nivel, t, 0.08);
    g.gain.setTargetAtTime(vol, t + seg, vuelta);
  }
}

/**
 * El bar cierra (traspaso): el fondo se apaga con la persiana, casi a silencio, y vuelve despacio pasados
 * `seg` segundos, ya con el bar nuevo. Así el cambio de barrio no suena a corte.
 */
export function callarFondo(seg: number) {
  agacharFondo(seg, 0.03, 1.2);
}

/** Bucles que suenan mientras dura algo (el grifo abierto, el vaso corriendo): se cortan al ocultar o apagar. */
const bucles = new Set<() => void>();
function callarTodo() {
  for (const parar of [...bucles]) parar();
}

/** Lo que recibe cada receta: el contexto, a dónde conectarse y el ruido compartido. */
export interface Salida {
  ctx: AudioContext;
  out: AudioNode;
  ruido: AudioBuffer;
  t: number;
}

/** Contexto listo para sonar ya (o null si el sonido está apagado y no se fuerza). */
export function salida(forzar: boolean, bus: Bus = 'efectos'): Salida | null {
  if (!forzar && !audioPrefs().sonido) return null;
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return null;
  const x = crear();
  if (!x) return null;
  if (x.ctx.state !== 'running') void x.ctx.resume();
  return { ctx: x.ctx, out: x[bus], ruido: x.ruido, t: x.ctx.currentTime + 0.005 };
}

export interface Receta {
  limite: Limite;
  /** cuánto dura, para contar voces (ms) */
  dura: number;
  tocar: (s: Salida) => void;
}

/** Suena una receta, si el sonido está encendido y el limitador la deja pasar. */
export function tocar(id: string, r: Receta, forzar = false) {
  const s = salida(forzar);
  if (!s) return;
  if (!limitador.pasa(id, r.limite, performance.now(), r.dura)) return;
  try {
    r.tocar(s);
  } catch {
    /* un navegador raro no tumba el juego por un efecto */
  }
}

export interface Bucle {
  /** cambia el sonido mientras dura (el nivel del vaso, lo que corre) */
  mover: (x: number) => void;
  parar: () => void;
}

const MUDO: Bucle = { mover: () => {}, parar: () => {} };

/** Arranca un sonido continuo; `crearBucle` devuelve cómo moverlo y cómo pararlo. */
export function bucle(crearBucle: (s: Salida) => Bucle, forzar = false): Bucle {
  const s = salida(forzar);
  if (!s) return MUDO;
  let h: Bucle;
  try {
    h = crearBucle(s);
  } catch {
    return MUDO;
  }
  let vivo = true;
  const parar = () => {
    if (!vivo) return;
    vivo = false;
    bucles.delete(parar);
    h.parar();
  };
  bucles.add(parar);
  return { mover: (x) => vivo && h.mover(x), parar };
}

/** Enciende el audio desde un gesto (el botón del altavoz, la oferta de Er Manolo). */
export function despertarAudio() {
  const x = crear();
  if (x && x.ctx.state !== 'running') void x.ctx.resume();
}

// Con el sonido ya encendido de otra vez: el primer toque o tecla de la sesión crea el contexto y pide las
// muestras, para que la primera tirada ya suene grabada (sin gesto, el navegador no deja arrancarlo).
if (typeof window !== 'undefined') {
  const primerGesto = () => {
    window.removeEventListener('pointerdown', primerGesto, true);
    window.removeEventListener('keydown', primerGesto, true);
    if (audioPrefs().sonido) despertarAudio();
  };
  window.addEventListener('pointerdown', primerGesto, true);
  window.addEventListener('keydown', primerGesto, true);
}

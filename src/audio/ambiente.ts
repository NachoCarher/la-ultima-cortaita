// El fondo del bar: la música y el ambiente, cada uno por su bus y con su volumen en Ajustes.
// - Música: una pista por franja (ver escena.ts) en bucle; al cambiar, una se funde con la otra.
// - Ambiente: el murmullo de la barra y el gentío de la terraza, en bucle, cada uno a su volumen; de mañana,
//   cada poco, la cucharilla o la cafetera.
// Nada se descarga hasta que va a sonar: con el sonido apagado o un volumen a 0, ni se pide.
// Al ocultar la pestaña el motor suspende el contexto (todo se para donde iba y sigue al volver).
import { salida } from './motor';
import { cargarAudio, muestra, pedirMuestra, TRAMOS } from './muestras';
import type { Escena, Pista } from './escena';
import { audioPrefs, onAudioPrefs } from './prefs';

export const PISTAS: Record<Pista, string> = {
  barra: 'audio/musica/barra.mp3',
  manana: 'audio/musica/manana.mp3',
  brunchify: 'audio/musica/brunchify.mp3',
};

/** Segundos que tarda una pista en fundirse con la siguiente. */
const FUNDIDO = 3;

interface Sonando {
  src: AudioBufferSourceNode;
  g: GainNode;
}

let escena: Escena | null = null;
let musica: (Sonando & { pista: Pista }) | null = null;
const capas: Partial<Record<'murmullo' | 'gentio', Sonando>> = {};
let reloj: ReturnType<typeof setTimeout> | null = null;
/** para no arrancar dos veces lo mismo mientras llega el archivo */
let pidiendo: Pista | null = null;

function apagar(x: Sonando | null | undefined, ctx: BaseAudioContext, en = 0.6) {
  if (!x) return;
  const t = ctx.currentTime;
  x.g.gain.cancelScheduledValues(t);
  x.g.gain.setTargetAtTime(0.0001, t, en / 3);
  x.src.stop(t + en + 0.1);
}

function enBucle(ctx: AudioContext, buf: AudioBuffer, out: AudioNode, vol: number, entra: number, desde = 0): Sonando {
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.setTargetAtTime(vol, ctx.currentTime, entra / 3);
  src.connect(g).connect(out);
  src.start(ctx.currentTime, desde % buf.duration);
  return { src, g };
}

function ponerMusica(e: Escena | null) {
  const s = e && audioPrefs().musica > 0 ? salida(false, 'musica') : null;
  if (!s || !e) {
    if (musica) apagar(musica, musica.src.context, 0.4);
    musica = null;
    pidiendo = null;
    return;
  }
  if (musica?.pista === e.pista || pidiendo === e.pista) return;
  const pista = e.pista;
  pidiendo = pista;
  void cargarAudio(s.ctx, PISTAS[pista]).then((buf) => {
    if (pidiendo !== pista) return; // mientras llegaba, cambió la franja o se calló
    pidiendo = null;
    const ya = salida(false, 'musica');
    if (!buf || !ya || escena?.pista !== pista) return;
    if (musica) apagar(musica, ya.ctx, FUNDIDO);
    musica = { ...enBucle(ya.ctx, buf, ya.out, 1, FUNDIDO), pista };
  });
}

function ponerCapas(e: Escena | null) {
  const s = e && audioPrefs().ambiente > 0 ? salida(false, 'ambiente') : null;
  for (const id of ['murmullo', 'gentio'] as const) {
    const vol = s && e ? e[id] : 0;
    const ya = capas[id];
    if (vol <= 0) {
      if (ya) apagar(ya, ya.src.context, 1.5);
      delete capas[id];
      continue;
    }
    if (ya) {
      ya.g.gain.setTargetAtTime(vol, ya.src.context.currentTime, 1.2);
      continue;
    }
    if (!s) continue;
    void pedirMuestra(s.ctx, id).then((buf) => {
      const ahora = salida(false, 'ambiente');
      const v = escena && audioPrefs().ambiente > 0 ? escena[id] : 0;
      if (!buf || !ahora || capas[id] || v <= 0) return;
      // cada capa empieza por un sitio distinto, para que el bucle no se note al repetirse juntas
      capas[id] = enBucle(ahora.ctx, buf, ahora.out, v, 2.5, Math.random() * buf.duration);
    });
  }
  programarCafe(s && e?.cafe ? s.ctx : null);
}

/** De mañana: cada 10–25 s, la cucharilla en la taza (o, una de cada cuatro, la cafetera sacando un café). */
function programarCafe(ctx: AudioContext | null) {
  if (!ctx) {
    if (reloj) clearTimeout(reloj);
    reloj = null;
    return;
  }
  void pedirMuestra(ctx, 'manana');
  if (reloj) return;
  const siguiente = () => {
    reloj = setTimeout(
      () => {
        reloj = null;
        const s = escena?.cafe && audioPrefs().ambiente > 0 ? salida(false, 'ambiente') : null;
        if (!s) return;
        const tr = Math.random() < 0.25 ? TRAMOS.cafetera : TRAMOS.cucharilla;
        if (muestra(tr.m)) {
          const src = s.ctx.createBufferSource();
          src.buffer = muestra(tr.m);
          const g = s.ctx.createGain();
          g.gain.value = tr.vol * (0.6 + Math.random() * 0.4);
          const pan = s.ctx.createStereoPanner();
          pan.pan.value = Math.random() * 1.2 - 0.6; // de un lado u otro de la barra
          src.connect(g).connect(pan).connect(s.out);
          src.start(s.t, tr.desde, tr.hasta - tr.desde);
        }
        siguiente();
      },
      10_000 + Math.random() * 15_000,
    );
  };
  siguiente();
}

/** Lo que pide el juego, y lo que se prueba desde el banco de sonidos (manda mientras está puesto). */
let delJuego: Escena | null = null;
let dePrueba: Escena | null = null;

function aplicar() {
  escena = dePrueba ?? delJuego;
  const e = escena;
  // con la pestaña oculta el contexto está suspendido: nada que cambiar (al volver se aplica)
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
  try {
    ponerMusica(e);
    ponerCapas(e);
  } catch {
    /* un navegador raro no tumba el juego por el fondo */
  }
}

/** Lo que tiene que sonar ahora según el bar (o null: nada). Se puede llamar a menudo: solo cambia lo que cambia. */
export function ponerEscena(e: Escena | null) {
  delJuego = e;
  aplicar();
}

/** Banco de sonidos: fija una escena para oírla (null: vuelve la del juego). Necesita el sonido encendido. */
export function probarEscena(e: Escena | null) {
  dePrueba = e;
  aplicar();
}

// al cambiar las preferencias (encender, callar, un volumen a 0 o de vuelta) o al volver a la pestaña
if (typeof window !== 'undefined') {
  onAudioPrefs(aplicar);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') aplicar();
  });
}

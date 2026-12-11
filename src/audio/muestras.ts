// Las muestras grabadas (CC0, de Freesound; origen y licencia en public/audio/CREDITOS.md).
// Se piden solo cuando se crea el contexto de audio, es decir, cuando el jugador enciende el sonido
// (o prueba el banco de sonidos): quien juega en silencio no descarga nada. No van en la precarga del
// service worker (están en una subcarpeta de public/); el SW las guarda la primera vez que se piden.
// Mientras no llegan, suena la síntesis.

export type MuestraId = 'grifo' | 'remate' | 'vaso';

export const ARCHIVOS: Record<MuestraId, string> = {
  grifo: 'audio/grifo.mp3',
  remate: 'audio/remate.mp3',
  vaso: 'audio/vaso.mp3',
};

/**
 * Los tramos de cada muestra (en segundos del archivo) y su ganancia. Los archivos van tal cual los
 * sirve Freesound, sin recodificar: aquí se recorta y se iguala el volumen de cada parte.
 */
export const TRAMOS = {
  /** «Pouring a Beer from the Tap» (zembacraftworks): la palanca al abrir y el primer golpe de cerveza */
  grifoAbre: { m: 'grifo', desde: 0.62, hasta: 1.3, vol: 0.55 },
  /** …el chorro llenando el vaso (se grabó flojo: va subido) */
  grifoChorro: { m: 'grifo', desde: 1.3, hasta: 4.05, vol: 3.4 },
  /** …la palanca al cerrar y las últimas gotas */
  grifoCierra: { m: 'grifo', desde: 4.12, hasta: 5.4, vol: 0.6 },
  /** «remate_soleá.wav» (miguelgc96): el remate por soleá en Mi, entero */
  remate: { m: 'remate', desde: 0, hasta: 4.78, vol: 0.85 },
  /** …solo el último golpe, el acorde de Mi que se deja sonar */
  remateFinal: { m: 'remate', desde: 2.42, hasta: 4.78, vol: 0.85 },
  /** «Glass_On_Bar.aif» (bhweber): dos pasadas de una pinta deslizándose por la barra (recortadas
   *  de la grabación de 50 s, sin el golpe de plantarla). Se grabó flojo: va subido. */
  vasoA: { m: 'vaso', desde: 0.55, hasta: 1.75, vol: 7 },
  vasoB: { m: 'vaso', desde: 2.2, hasta: 3.55, vol: 7 },
} as const satisfies Record<string, { m: MuestraId; desde: number; hasta: number; vol: number }>;

export type Tramo = (typeof TRAMOS)[keyof typeof TRAMOS];

const cargadas = new Map<MuestraId, AudioBuffer>();
let pedidas = false;

/** Pide y decodifica todas las muestras (una vez por sesión). Si falla alguna, se sigue con la síntesis. */
export function cargarMuestras(ctx: AudioContext) {
  if (pedidas) return;
  pedidas = true;
  for (const [id, ruta] of Object.entries(ARCHIVOS) as [MuestraId, string][]) {
    fetch(new URL(ruta, document.baseURI))
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${r.status}`))))
      .then(
        (datos) =>
          new Promise<AudioBuffer>((ok, mal) => {
            // Safari antiguo solo entiende la forma con callbacks
            const p = ctx.decodeAudioData(datos, ok, mal);
            if (p && typeof p.then === 'function') p.then(ok, mal);
          }),
      )
      .then((buf) => cargadas.set(id, buf))
      .catch(() => {
        /* sin muestra: la síntesis cubre */
      });
  }
}

export const muestra = (id: MuestraId) => cargadas.get(id) ?? null;

// Las muestras grabadas (CC0, de Freesound; origen y licencia en public/audio/CREDITOS.md) y la música.
// Nada se pide hasta que hay contexto de audio, es decir, hasta que el jugador enciende el sonido (o prueba
// el banco de sonidos): quien juega en silencio no descarga nada. Las de los efectos se piden al crearlo;
// las del ambiente y cada pista de música, solo cuando van a sonar (con su volumen a 0, nunca). No van en
// la precarga del service worker (están en una subcarpeta de public/); el SW las guarda la primera vez que
// se piden, así que luego suenan sin conexión. Mientras no llegan, suena la síntesis (o nada, el ambiente).

export type MuestraId = 'grifo' | 'remate' | 'vaso' | 'cristal' | 'manana' | 'murmullo' | 'gentio';

export const ARCHIVOS: Record<MuestraId, string> = {
  grifo: 'audio/grifo.mp3',
  remate: 'audio/remate.mp3',
  vaso: 'audio/vaso.mp3',
  cristal: 'audio/cristal.mp3',
  manana: 'audio/manana.mp3',
  murmullo: 'audio/murmullo.mp3',
  gentio: 'audio/gentio.mp3',
};

/** Las que se piden al encender el sonido: las de los efectos (pesan poco y se oyen enseguida). */
const DE_EFECTOS: MuestraId[] = ['grifo', 'remate', 'vaso', 'cristal'];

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
  /** «Breaking Glass 2» y «3» (Bricklover): dos vasos distintos contra el suelo (cristal.mp3, hecho con `npm run audio`) */
  cristalA: { m: 'cristal', desde: 0, hasta: 0.63, vol: 0.9 },
  cristalB: { m: 'cristal', desde: 0.88, hasta: 1.54, vol: 0.9 },
  /** «spoon_cup_stiring» (estupe): la cucharilla dando vueltas en la taza */
  cucharilla: { m: 'manana', desde: 0, hasta: 2.06, vol: 0.8 },
  /** «Coffee Espresso Machine» (Cafezz): la cafetera sacando un café, sin el ruido de poner el filtro */
  cafetera: { m: 'manana', desde: 2.31, hasta: 15.51, vol: 0.7 },
} as const satisfies Record<string, { m: MuestraId; desde: number; hasta: number; vol: number }>;

export type Tramo = (typeof TRAMOS)[keyof typeof TRAMOS];

const cargadas = new Map<string, AudioBuffer>();
const pedidas = new Map<string, Promise<AudioBuffer | null>>();

/**
 * Pide y decodifica un archivo de audio (una vez por sesión; las siguientes, la misma promesa).
 * Si falla, da null y se sigue sin él: en los efectos, con la síntesis.
 */
export function cargarAudio(ctx: AudioContext, ruta: string): Promise<AudioBuffer | null> {
  let p = pedidas.get(ruta);
  if (!p) {
    p = fetch(new URL(ruta, document.baseURI))
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${r.status}`))))
      .then(
        (datos) =>
          new Promise<AudioBuffer>((ok, mal) => {
            // Safari antiguo solo entiende la forma con callbacks
            const d = ctx.decodeAudioData(datos, ok, mal);
            if (d && typeof d.then === 'function') d.then(ok, mal);
          }),
      )
      .then((buf) => {
        cargadas.set(ruta, buf);
        return buf;
      })
      .catch(() => {
        pedidas.delete(ruta); // se puede volver a intentar (p. ej. al recuperar la conexión)
        return null;
      });
    pedidas.set(ruta, p);
  }
  return p;
}

/** Pide las muestras de los efectos (al crear el contexto). */
export function cargarMuestras(ctx: AudioContext) {
  for (const id of DE_EFECTOS) void cargarAudio(ctx, ARCHIVOS[id]);
}

/** Pide una muestra concreta (las del ambiente, cuando van a sonar). */
export const pedirMuestra = (ctx: AudioContext, id: MuestraId) => cargarAudio(ctx, ARCHIVOS[id]);

export const muestra = (id: MuestraId) => cargadas.get(ARCHIVOS[id]) ?? null;

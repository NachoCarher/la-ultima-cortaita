// Prepara el audio de public/audio/ a partir de sus fuentes: recorta, normaliza el volumen, hace los bucles
// sin costura y lo pasa a MP3 ligero. Necesita ffmpeg instalado (no es una dependencia del proyecto).
//
//   npm run audio
//
// - Las muestras de Freesound (todas CC0) se bajan solas a .audio-fuentes/ la primera vez: son las vistas
//   previas que sirve Freesound. Su origen, licencia y huella van en public/audio/CREDITOS.md.
// - La música no se baja: las pistas de Suno se dejan a mano en .audio-fuentes/musica/ con los nombres de
//   MUSICA (abajo). Si faltan, el script se las salta y deja la que haya en public/audio/musica/.
//
// Las muestras ya hechas antes de este script (grifo, vaso y remate) no se tocan: van tal cual (ver CREDITOS.md).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const FUENTES = '.audio-fuentes';
const SALIDA = 'public/audio';

/** Vistas previas de Freesound (HQ, MP3 128 kbps): id → URL. Licencia comprobada en la página de cada una. */
const FREESOUND: Record<string, string> = {
  '560767': 'https://cdn.freesound.org/previews/560/560767_8919922-hq.mp3', // Breaking Glass 2 (Bricklover)
  '560768': 'https://cdn.freesound.org/previews/560/560768_8919922-hq.mp3', // Breaking Glass 3 (Bricklover)
  '461062': 'https://cdn.freesound.org/previews/461/461062_8423797-hq.mp3', // Ambiente bar Bizietes (Juan.Solo)
  '450646': 'https://cdn.freesound.org/previews/450/450646_612689-hq.mp3', // Spanish restaurant, Madrid (kyles)
  '186346': 'https://cdn.freesound.org/previews/186/186346_2657289-hq.mp3', // spoon_cup_stiring (estupe)
  '333948': 'https://cdn.freesound.org/previews/333/333948_5415212-hq.mp3', // Coffee Espresso Machine (Cafezz)
};

/** Las pistas de Suno que se esperan en .audio-fuentes/musica/ → su archivo en public/audio/musica/. */
const MUSICA = ['barra', 'manana', 'brunchify'] as const;

const ff = (...args: string[]) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
const fuente = (id: string) => join(FUENTES, `${id}.mp3`);

async function bajar() {
  mkdirSync(FUENTES, { recursive: true });
  for (const [id, url] of Object.entries(FREESOUND)) {
    if (existsSync(fuente(id))) continue;
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    writeFileSync(fuente(id), Buffer.from(await r.arrayBuffer()));
    console.log(`bajada ${id}`);
  }
}

/** MP3 mono con el volumen igualado (EBU R128) a `lufs`. */
const mono = (kbps: number) => ['-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', `${kbps}k`];
const norma = (lufs: number) => `loudnorm=I=${lufs}:TP=-1.5:LRA=11`;

/**
 * Bucle sin costura de `dura` s que empieza en `desde`: los últimos `xf` s (los que siguen al tramo)
 * se funden con los primeros, así que al volver al principio el sonido sigue donde iba.
 */
function bucleSinCostura(id: string, desde: number, dura: number, xf: number, lufs: number, sale: string) {
  // dos entradas del mismo archivo (el cuerpo y la cola que le sigue): con asplit + atrim, ffmpeg se queda sin datos
  ff(
    '-ss', `${desde}`, '-t', `${dura}`, '-i', fuente(id),
    '-ss', `${desde + dura}`, '-t', `${xf}`, '-i', fuente(id),
    '-filter_complex',
    `[0:a]aformat=channel_layouts=mono,aresample=44100,afade=t=in:d=${xf}:curve=qsin[cuerpo];` +
      `[1:a]aformat=channel_layouts=mono,aresample=44100,afade=t=out:d=${xf}:curve=qsin[cola];` +
      `[cuerpo][cola]amix=inputs=2:normalize=0:duration=first,${norma(lufs)},aresample=44100[s]`,
    '-map', '[s]', ...mono(64), join(SALIDA, sale),
  );
}

/** Varios golpes en un solo archivo, uno tras otro con `hueco` s de silencio; devuelve dónde empieza cada uno. */
function golpes(partes: { id: string; desde: number; hasta: number }[], hueco: number, lufs: number, kbps: number, sale: string) {
  const ins = partes.flatMap((p) => ['-i', fuente(p.id)]);
  const cadenas = partes.map(
    (p, i) => `[${i}:a]aformat=channel_layouts=mono,aresample=44100,atrim=${p.desde}:${p.hasta},asetpts=PTS-STARTPTS,afade=t=in:d=0.005,afade=t=out:st=${Math.max(0, p.hasta - p.desde - 0.08)}:d=0.08,${norma(lufs)},aresample=44100,apad=pad_dur=${hueco}[p${i}]`,
  );
  ff(...ins, '-filter_complex', `${cadenas.join(';')};${partes.map((_, i) => `[p${i}]`).join('')}concat=n=${partes.length}:v=0:a=1[s]`, '-map', '[s]', ...mono(kbps), join(SALIDA, sale));
  let t = 0;
  return partes.map((p) => {
    const empieza = t;
    t += p.hasta - p.desde + hueco;
    return [empieza, empieza + (p.hasta - p.desde)].map((x) => Math.round(x * 1000) / 1000);
  });
}

/** Música: sin el silencio del final, el volumen igualado y en estéreo a 96 kbps. */
function musica(nombre: string) {
  const ent = join(FUENTES, 'musica', `${nombre}.mp3`);
  if (!existsSync(ent)) return console.log(`(sin ${ent}: se deja la de public/audio/musica/)`);
  mkdirSync(join(SALIDA, 'musica'), { recursive: true });
  ff(
    '-i', ent,
    '-af', `areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,${norma(-18)},aresample=44100`,
    // sin la carátula que traen las pistas de Suno (va como un flujo de vídeo) ni sus metadatos
    '-vn', '-map_metadata', '-1', '-ac', '2', '-c:a', 'libmp3lame', '-b:a', '96k', join(SALIDA, 'musica', `${nombre}.mp3`),
  );
}

async function main() {
  await bajar();
  // cristal: dos roturas distintas, para que dos vasos seguidos no suenen igual
  const cristal = golpes([{ id: '560767', desde: 0.05, hasta: 0.68 }, { id: '560768', desde: 0.02, hasta: 0.68 }], 0.25, -16, 128, 'cristal.mp3');
  // la mañana: la cucharilla en la taza y la cafetera sacando un café (sin el ruido de poner el filtro)
  const manana = golpes([{ id: '186346', desde: 0, hasta: 2.06 }, { id: '333948', desde: 8.4, hasta: 21.6 }], 0.25, -22, 96, 'manana.mp3');
  // el murmullo del bar (Huesca, hora del almuerzo) y el gentío de una terraza de Madrid: bucles de un minuto
  bucleSinCostura('461062', 20, 60, 3, -24, 'murmullo.mp3');
  bucleSinCostura('450646', 95, 60, 3, -24, 'gentio.mp3');
  for (const m of MUSICA) musica(m);

  console.log('tramos (s): cristal', cristal, '· mañana', manana);
  for (const f of ['cristal', 'manana', 'murmullo', 'gentio', ...MUSICA.map((m) => `musica/${m}`)]) {
    const ruta = join(SALIDA, `${f}.mp3`);
    if (existsSync(ruta)) console.log(`${f}.mp3  ${createHash('sha256').update(readFileSync(ruta)).digest('hex')}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

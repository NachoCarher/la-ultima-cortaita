// Los sonidos del bar, sintetizados: guitarra de nailon (Karplus-Strong afinado, con caja y sala), cerveza
// cayendo en el vaso (burbujas una a una, gas y la resonancia del vaso que sube al llenarse), el vaso
// corriendo por el mármol, monedas, cristales, caja registradora y clics de madera.
import { ACORDE_FA, ACORDE_LAM, ACORDE_MI, ACORDE_SOL, MI3, notaDeRacha, semitono } from './escala';
import type { Hito } from './hitos';
import { agacharFondo, bucle, callarFondo, tocar, type Bucle, type Receta, type Salida } from './motor';
import { muestra, TRAMOS, type Tramo } from './muestras';

// ───────── Piezas ─────────

const azar = (a: number, b: number) => a + Math.random() * (b - a);

/** Envolvente corta: sube en `a` s y cae exponencial hasta `fin` s. */
function env(g: GainNode, t: number, pico: number, a: number, fin: number) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, pico), t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + fin);
}

function ganancia(s: Salida, destino: AudioNode = s.out) {
  const g = s.ctx.createGain();
  g.connect(destino);
  return g;
}

function filtro(ctx: AudioContext, tipo: BiquadFilterType, hz: number, q = 0.7, gainDb = 0) {
  const f = ctx.createBiquadFilter();
  f.type = tipo;
  f.frequency.value = hz;
  f.Q.value = q;
  f.gain.value = gainDb;
  return f;
}

/** Un tono con envolvente (campanas, monedas, golpes). */
function tono(s: Salida, hz: number, t: number, pico: number, fin: number, tipo: OscillatorType = 'sine', hzFin?: number, destino?: AudioNode) {
  const o = s.ctx.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(hz, t);
  if (hzFin) o.frequency.exponentialRampToValueAtTime(hzFin, t + fin);
  const g = ganancia(s, destino);
  env(g, t, pico, 0.003, fin);
  o.connect(g);
  o.start(t);
  o.stop(t + fin + 0.02);
}

/** Un golpe de ruido filtrado. */
function ruido(s: Salida, t: number, pico: number, fin: number, tipo: BiquadFilterType, hz: number, q = 1, destino?: AudioNode) {
  const src = s.ctx.createBufferSource();
  src.buffer = s.ruido;
  src.playbackRate.value = azar(0.9, 1.1);
  const g = ganancia(s, destino);
  env(g, t, pico, 0.002, fin);
  src.connect(filtro(s.ctx, tipo, hz, q)).connect(g);
  src.start(t, Math.random() * 1.5);
  src.stop(t + fin + 0.02);
}

/** Una burbuja: un seno corto cuyo tono sube al reventar (así suena el líquido, y no a ruido). */
function burbuja(s: Salida, t: number, hz: number, vol: number, dura: number, destino: AudioNode) {
  const o = s.ctx.createOscillator();
  o.frequency.setValueAtTime(hz, t);
  o.frequency.exponentialRampToValueAtTime(hz * azar(1.15, 1.6), t + dura);
  const g = s.ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(destino);
  o.start(t);
  o.stop(t + dura + 0.01);
}

/**
 * Suena un tramo de una muestra grabada, o devuelve null si aún no ha llegado (y entonces suena la síntesis).
 * `bucle`: repite el tramo entero mientras dure (para el chorro).
 */
function tocarTramo(s: Salida, tr: Tramo, t: number, opc: { vol?: number; destino?: AudioNode; bucle?: boolean; entra?: number } = {}) {
  const buf = muestra(tr.m);
  if (!buf) return null;
  const src = s.ctx.createBufferSource();
  src.buffer = buf;
  const g = s.ctx.createGain();
  const vol = tr.vol * (opc.vol ?? 1);
  g.gain.setValueAtTime(opc.entra ? 0.0001 : vol, t);
  if (opc.entra) g.gain.exponentialRampToValueAtTime(vol, t + opc.entra);
  src.connect(g).connect(opc.destino ?? s.out);
  if (opc.bucle) {
    src.loop = true;
    src.loopStart = tr.desde;
    src.loopEnd = tr.hasta;
    src.start(t, tr.desde);
  } else {
    // un desvanecido corto al final del tramo, para no cortar en seco
    const fin = t + (tr.hasta - tr.desde);
    g.gain.setValueAtTime(vol, Math.max(t, fin - 0.08));
    g.gain.linearRampToValueAtTime(0.0001, fin);
    src.start(t, tr.desde, tr.hasta - tr.desde);
  }
  return { src, g, vol };
}

// ───────── La sala y la guitarra ─────────

/** Por contexto: la sala (reverberación corta de bar) y la caja de la guitarra, creadas una vez. */
const cadenas = new WeakMap<AudioContext, { sala: AudioNode; guitarra: AudioNode }>();

/** Una sala pequeña de azulejo y madera: respuesta de ruido que se apaga en medio segundo. */
function respuestaSala(ctx: AudioContext) {
  const dura = 0.7;
  const buf = ctx.createBuffer(2, Math.floor(ctx.sampleRate * dura), ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < d.length; i++) {
      const x = i / d.length;
      // el ruido se oscurece con el tiempo, como en una sala de verdad
      lp = lp * (0.3 + 0.6 * x) + (Math.random() * 2 - 1) * (0.7 - 0.6 * x);
      d[i] = lp * Math.pow(1 - x, 3.2) * (i < 120 ? i / 120 : 1);
    }
  }
  return buf;
}

function cadena(s: Salida) {
  const hecha = cadenas.get(s.ctx);
  if (hecha) return hecha;
  const ctx = s.ctx;
  // sala: va en paralelo, a poco volumen
  const conv = ctx.createConvolver();
  conv.buffer = respuestaSala(ctx);
  const salaVol = ctx.createGain();
  salaVol.gain.value = 0.22;
  conv.connect(salaVol).connect(s.out);
  const sala = ctx.createGain();
  sala.connect(conv);
  // caja de la guitarra: sin graves de más, con sus modos de madera y la tapa
  const entrada = ctx.createGain();
  const graves = filtro(ctx, 'highpass', 70, 0.7);
  const aire = filtro(ctx, 'peaking', 105, 2.2, 5);
  const tapa = filtro(ctx, 'peaking', 220, 3, 3.5);
  const medios = filtro(ctx, 'peaking', 480, 1.8, 2);
  const brillo = filtro(ctx, 'peaking', 2600, 1.2, 1.5);
  const techo = filtro(ctx, 'lowpass', 6000, 0.6);
  entrada.connect(graves).connect(aire).connect(tapa).connect(medios).connect(brillo).connect(techo);
  techo.connect(s.out);
  techo.connect(sala);
  const c = { sala, guitarra: entrada };
  cadenas.set(ctx, c);
  return c;
}

/** Cuerdas calculadas, por frecuencia y variante (dos por nota: que no suenen idénticas). */
const cuerdas = new Map<string, AudioBuffer>();

/**
 * Cuerda de nailon por Karplus-Strong «extendido»:
 * - la excitación lleva el filtro del punto de pulsación (un peine), que da el color de la guitarra;
 * - un paso todo-pasa afina la fracción de muestra que falta (sin él, las agudas desafinan);
 * - la pérdida por vuelta sale del tiempo que tarda en apagarse cada nota (las graves duran más).
 */
function cuerda(ctx: AudioContext, hz: number, variante: number, brillo: number): AudioBuffer {
  const k = `${ctx.sampleRate}:${hz.toFixed(2)}:${variante}:${brillo}`;
  const hecha = cuerdas.get(k);
  if (hecha) return hecha;
  const sr = ctx.sampleRate;
  const t60 = hz < 110 ? 3.2 : hz < 220 ? 2.6 : hz < 400 ? 1.9 : 1.3;
  const dura = Math.min(2.6, t60 * 0.85);
  const buf = ctx.createBuffer(1, Math.floor(sr * dura), sr);
  const d = buf.getChannelData(0);
  // largo del lazo: el filtro de media añade media muestra
  const L = sr / hz - 0.5;
  const N = Math.max(2, Math.floor(L));
  const frac = L - N;
  const C = (1 - frac) / (1 + frac);
  const rho = Math.pow(10, -3 / (hz * t60));
  // excitación: ruido suavizado (nailon: poco brillo), con el peine del punto de pulsación
  const exc = new Float32Array(N);
  let lp = 0;
  for (let i = 0; i < N; i++) {
    lp = lp * (1 - brillo) + (Math.random() * 2 - 1) * brillo;
    exc[i] = lp;
  }
  const P = Math.max(1, Math.round(N * azar(0.12, 0.2)));
  const linea = new Float32Array(N);
  for (let i = 0; i < N; i++) linea[i] = exc[i] - (i >= P ? exc[i - P] : 0) * 0.9;
  let ap = 0;
  let apIn = 0;
  let prev = linea[N - 1];
  let idx = 0;
  let max = 0;
  for (let i = 0; i < d.length; i++) {
    const x = linea[idx];
    // pérdida: media de dos muestras (quita agudos vuelta a vuelta) y amortiguación
    const y = rho * 0.5 * (x + prev);
    prev = x;
    // todo-pasa de primer orden: afina la fracción
    const z = C * y + apIn - C * ap;
    apIn = y;
    ap = z;
    linea[idx] = z;
    idx = (idx + 1) % N;
    d[i] = x;
    max = Math.max(max, Math.abs(x));
  }
  if (max > 0) for (let i = 0; i < d.length; i++) d[i] /= max;
  // ataque de 2 ms: sin clic al empezar
  const at = Math.floor(sr * 0.002);
  for (let i = 0; i < at && i < d.length; i++) d[i] *= i / at;
  cuerdas.set(k, buf);
  return buf;
}

/** Pulsa una cuerda. `bend` < 1 la desafina hacia abajo (la cortaita que no sale). */
function pulsar(s: Salida, hz: number, t: number, vol: number, opc: { bend?: number; brillo?: number; pan?: number; corta?: number } = {}) {
  const c = cadena(s);
  const src = s.ctx.createBufferSource();
  src.buffer = cuerda(s.ctx, hz, Math.floor(Math.random() * 2), opc.brillo ?? 0.5);
  src.detune.value = azar(-4, 4);
  if (opc.bend && opc.bend !== 1) {
    src.playbackRate.setValueAtTime(1, t + 0.06);
    src.playbackRate.exponentialRampToValueAtTime(opc.bend, t + 0.5);
  }
  const g = s.ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  // apagada con la mano (la siguiente pasada del rasgueo corta la anterior)
  if (opc.corta) g.gain.setTargetAtTime(0.0001, t + opc.corta, 0.03);
  const pan = s.ctx.createStereoPanner();
  pan.pan.value = opc.pan ?? 0;
  src.connect(g).connect(pan).connect(c.guitarra);
  src.start(t);
}

/** El golpe flamenco en la tapa: un toque sordo de madera con el anular. */
function golpe(s: Salida, t: number, vol: number) {
  const c = cadena(s);
  tono(s, 150, t, vol * 0.6, 0.07, 'sine', 90, c.guitarra);
  ruido(s, t, vol * 0.5, 0.05, 'bandpass', 900, 1.5, c.guitarra);
  ruido(s, t, vol * 0.25, 0.03, 'highpass', 3500, 0.7, c.guitarra);
}

/** Una pasada de un dedo por las seis cuerdas, de grave a agudo (hacia abajo). */
function pasada(s: Salida, acorde: number[], t: number, vol: number, separa: number, desde = 0, corta?: number) {
  for (let i = desde; i < acorde.length; i++) {
    const dt = (i - desde) * separa * azar(0.8, 1.2);
    pulsar(s, acorde[i], t + dt, vol * (i === desde ? 0.85 : 1) * azar(0.85, 1.05), { brillo: 0.62, pan: (i - 2.5) * 0.08, corta });
  }
  // la uña rozando las cuerdas
  ruido(s, t, vol * 0.18, separa * 6 + 0.03, 'bandpass', 3200, 0.9, cadena(s).guitarra);
}

/**
 * Rasgueo en abanico: los cuatro dedos (meñique, anular, medio, índice) salen uno detrás de otro,
 * cada vez más fuerte, con golpe en la tapa al principio. El último deja sonar el acorde.
 */
function abanico(s: Salida, acorde: number[], t: number, vol: number) {
  golpe(s, t, vol);
  const dedos = [0, 0.048, 0.092, 0.132];
  dedos.forEach((dt, i) => {
    const ultimo = i === dedos.length - 1;
    pasada(s, acorde, t + dt + azar(0, 0.006), vol * (0.55 + i * 0.15), 0.007, i === 0 ? 1 : 0, ultimo ? undefined : 0.05 + (dedos[i + 1] - dt));
  });
}

/**
 * Una palmada: el golpe de aire entre las manos (ruido por un paso banda) y su chasquido agudo.
 * `gente`: cuántos dan la palma a la vez (cada uno un pelín desfasado, como en un tablao).
 */
function palma(s: Salida, t: number, vol: number, gente = 3) {
  const sala = cadena(s).sala;
  for (let i = 0; i < gente; i++) {
    const dt = i === 0 ? 0 : azar(0.004, 0.022);
    const hz = azar(1100, 1700);
    const v = vol * azar(0.7, 1);
    ruido(s, t + dt, v, azar(0.05, 0.08), 'bandpass', hz, 1.1);
    ruido(s, t + dt, v * 0.5, 0.06, 'bandpass', hz, 1.1, sala); // y su eco en la sala
    ruido(s, t + dt, vol * 0.35, 0.02, 'highpass', 3800, 0.7);
  }
}

/** Una campana pequeña: parciales inarmónicos, para que suene a metal y no a pitido. */
function campana(s: Salida, hz: number, t: number, vol: number) {
  for (const [r, v, d] of [[1, 1, 0.9], [2.4, 0.35, 0.5], [3.9, 0.18, 0.3], [5.2, 0.08, 0.2]] as const) tono(s, hz * r, t, vol * v, d);
}

/** Una copa fina de cristal: un «clinc» limpio con parciales inarmónicos que tarda en apagarse. */
function copa(s: Salida, hz: number, t: number, vol: number) {
  // el golpe del borde contra la otra copa
  ruido(s, t, vol * 0.35, 0.02, 'highpass', 5000, 0.8);
  for (const [r, v, d] of [[1, 1, 0.9], [2.32, 0.3, 0.55], [4.25, 0.12, 0.3], [6.1, 0.05, 0.18]] as const) tono(s, hz * r, t + 0.002, vol * v, d);
}

/** La persiana metálica del bar que baja: lamas que traquetean cada vez más deprisa y el golpe contra el suelo. Devuelve cuándo toca el suelo. */
function persiana(s: Salida, t: number) {
  const dura = 1.15;
  // el rumor de la chapa enrollada, que baja de tono según cae
  const src = s.ctx.createBufferSource();
  src.buffer = s.ruido;
  src.loop = true;
  const bp = filtro(s.ctx, 'bandpass', 1400, 1.4);
  bp.frequency.setValueAtTime(1400, t);
  bp.frequency.exponentialRampToValueAtTime(380, t + dura);
  const g = ganancia(s);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.09, t + 0.12);
  g.gain.setValueAtTime(0.09, t + dura - 0.1);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura + 0.05);
  src.connect(bp).connect(g);
  src.start(t, Math.random() * 1.5);
  src.stop(t + dura + 0.1);
  // las lamas: un traqueteo metálico que acelera y baja de tono
  let dt = 0;
  for (let i = 0; dt < dura - 0.04; i++) {
    const x = dt / dura;
    const hz = 2300 - 1400 * x;
    ruido(s, t + dt, 0.12 + 0.06 * x, 0.025, 'bandpass', hz * azar(0.92, 1.08), 3);
    if (i % 2 === 0) tono(s, hz * 0.37 * azar(0.97, 1.03), t + dt, 0.025, 0.06, 'triangle');
    dt += 0.075 - 0.04 * x + azar(-0.006, 0.006);
  }
  // el golpe contra el suelo: grave, y la chapa que vibra un poco
  const suelo = t + dura;
  tono(s, 95, suelo, 0.5, 0.25, 'sine', 42);
  ruido(s, suelo, 0.3, 0.12, 'lowpass', 700, 0.8);
  for (const [hz, v] of [[183, 0.06], [437, 0.04], [712, 0.025], [1290, 0.012]] as const) tono(s, hz, suelo + 0.004, v, 0.45);
  return suelo;
}

/** La cadencia andaluza entera desde `t`, La m → Sol → Fa → Mi, y la palma final. */
function cadenciaAndaluza(s: Salida, t: number) {
  pasada(s, ACORDE_LAM, t, 0.32, 0.012);
  pasada(s, ACORDE_SOL, t + 0.3, 0.32, 0.012);
  pasada(s, ACORDE_FA, t + 0.6, 0.36, 0.012);
  // el Mi de llegada: el remate grabado si está; si no, abanico y a dejarlo sonar
  if (!tocarTramo(s, TRAMOS.remateFinal, t + 0.9)) {
    golpe(s, t + 0.9, 0.4);
    abanico(s, ACORDE_MI, t + 0.9, 0.34);
  }
  palma(s, t + 0.9, 0.55, 4);
}

/** Los dos «clinc» del brindis, con el tono un poco distinto cada vez (que no canse). */
function brindis(s: Salida) {
  const v = azar(0.95, 1.05);
  copa(s, 2950 * v, s.t, 0.1);
  copa(s, 3320 * v, s.t + 0.14, 0.08);
}

// ───────── Recetas ─────────

const R = {
  /** La cortaita de libro: la nota de la racha (y rasgueo al cerrar la octava). */
  libro: (racha: number): Receta => ({
    limite: { hueco: 40, prioridad: true },
    dura: 1800,
    tocar: (s) => {
      const { hz, rasgueo } = notaDeRacha(racha);
      pulsar(s, hz, s.t, 0.5, { brillo: 0.55 });
      // la octava, suave: que brille como un armónico
      pulsar(s, hz * 2, s.t + 0.012, 0.09, { brillo: 0.4 });
      // el rasgueo: el acorde final del remate grabado, o el abanico sintetizado si no ha llegado
      if (rasgueo && !tocarTramo(s, TRAMOS.remateFinal, s.t + 0.18)) abanico(s, ACORDE_MI, s.t + 0.18, 0.3);
    },
  }),
  /** Buena: la misma nota de la racha, sin subir y más flojita. */
  buena: (racha: number): Receta => ({
    limite: { hueco: 40, prioridad: true },
    dura: 1400,
    tocar: (s) => pulsar(s, racha > 0 ? notaDeRacha(racha).hz : MI3, s.t, 0.3, { brillo: 0.4 }),
  }),
  /** Corta o pasada: dos cuerdas a un semitono que se desafinan para abajo. */
  mala: (): Receta => ({
    limite: { hueco: 40, prioridad: true },
    dura: 1200,
    tocar: (s) => {
      pulsar(s, semitono(MI3, 5), s.t, 0.4, { bend: 0.9 });
      pulsar(s, semitono(MI3, 6), s.t + 0.012, 0.22, { bend: 0.9 });
    },
  }),
  /** Propina: monedas cayendo en el platillo. */
  propina: (): Receta => ({
    limite: { hueco: 60, prioridad: true },
    dura: 700,
    tocar: (s) => {
      [0, 0.07, 0.15].forEach((dt, i) => {
        const base = azar(2600, 3300) + i * 120;
        // parciales inarmónicos: suena a metal, no a pitido
        for (const [r, v] of [[1, 0.16], [2.76, 0.07], [5.4, 0.035]] as const) tono(s, base * r, s.t + dt, v, azar(0.22, 0.32));
        ruido(s, s.t + dt, 0.05, 0.03, 'highpass', 6000);
      });
    },
  }),
  /** Llega al cliente: el vaso se planta en el mármol (golpe de cristal grueso, con su «clinc»). */
  llega: (): Receta => ({
    limite: { hueco: 60, prioridad: true },
    dura: 300,
    tocar: (s) => {
      tono(s, 210, s.t, 0.4, 0.08, 'sine', 95);
      ruido(s, s.t, 0.16, 0.05, 'bandpass', 1500, 1.2);
      tono(s, azar(3900, 4400), s.t + 0.003, 0.035, 0.14);
      tono(s, azar(6100, 6600), s.t + 0.003, 0.02, 0.09);
    },
  }),
  /** Vaso al suelo: cristales. */
  rota: (): Receta => ({
    limite: { hueco: 80, prioridad: true },
    dura: 900,
    tocar: (s) => {
      tono(s, 120, s.t, 0.35, 0.08, 'sine', 60);
      // y la cerveza al suelo
      ruido(s, s.t + 0.02, 0.18, 0.3, 'lowpass', 900, 0.8);
      // el cristal grabado (una de dos roturas); si aún no ha llegado, el sintetizado
      if (tocarTramo(s, Math.random() < 0.5 ? TRAMOS.cristalA : TRAMOS.cristalB, s.t)) return;
      ruido(s, s.t, 0.4, 0.35, 'highpass', 2500, 0.7);
      for (let i = 0; i < 14; i++) {
        const dt = Math.random() * 0.35 + (i > 7 ? 0.12 : 0);
        tono(s, azar(2200, 7400), s.t + dt, azar(0.04, 0.09), azar(0.05, 0.3));
      }
    },
  }),
  /** Compra a mano: la caja registradora, con el tono un poco distinto cada vez (que no canse). */
  compra: (): Receta => ({
    limite: { hueco: 70 },
    dura: 450,
    tocar: (s) => {
      const v = azar(0.95, 1.05);
      ruido(s, s.t, 0.08, 0.05, 'bandpass', 900 * v, 1.5);
      tono(s, 1760 * v, s.t + 0.04, 0.12, 0.4);
      tono(s, 1760 * 2.41 * v, s.t + 0.04, 0.05, 0.25);
      tono(s, 1760 * 1.5 * v, s.t + 0.05, 0.05, 0.3);
    },
  }),
  /** Salto de compra (cada 25 niveles): arpegio de Mi mayor para arriba. */
  salto: (): Receta => ({
    limite: { hueco: 300 },
    dura: 1600,
    tocar: (s) => [0, 4, 7, 12].forEach((n, i) => pulsar(s, semitono(MI3 * 2, n), s.t + i * 0.075, 0.38, { brillo: 0.55, pan: (i - 1.5) * 0.15 })),
  }),
  /** Clic de madera muy suave (botones y pestañas). Se calla si acaba de sonar otra cosa. */
  clic: (): Receta => ({
    limite: { hueco: 40, cedeA: 80 },
    dura: 40,
    tocar: (s) => {
      tono(s, azar(1100, 1220), s.t, 0.07, 0.025, 'triangle', 700);
      ruido(s, s.t, 0.03, 0.015, 'bandpass', 2400, 2);
    },
  }),
  /** No se puede: un toque sordo. */
  nope: (): Receta => ({
    limite: { hueco: 120 },
    dura: 120,
    tocar: (s) => tono(s, 170, s.t, 0.2, 0.09, 'sine', 110),
  }),
  /** Compra con Solera: un brindis con dos copas finas (distinto de la caja registradora de comprar con caja). */
  brindis: (): Receta => ({
    limite: { hueco: 70 },
    dura: 900,
    tocar: brindis,
  }),
  /** La compra con Solera que deja la criadera completa: el brindis y, encima, el arpegio de campanillas. */
  criaderaLlena: (): Receta => ({
    limite: { hueco: 70 },
    dura: 1600,
    tocar: (s) => {
      brindis(s);
      [0, 4, 7, 12].forEach((n, i) => campana(s, semitono(MI3 * 8, n), s.t + 0.3 + i * 0.07, 0.07 - i * 0.008));
    },
  }),
  /** Al encender el sonido: el remate de la cadencia andaluza, Fa → Mi, en rasgueo. */
  ole: (): Receta => ({
    limite: { hueco: 400, prioridad: true },
    dura: 3000,
    tocar: (s) => {
      // el remate por soleá grabado; si aún no ha llegado, el sintetizado
      if (tocarTramo(s, TRAMOS.remate, s.t)) return;
      abanico(s, ACORDE_FA, s.t, 0.26);
      // el Mi final: una pasada seca y fuerte con golpe, y a dejarlo sonar
      golpe(s, s.t + 0.42, 0.4);
      pasada(s, ACORDE_MI, s.t + 0.42, 0.42, 0.011);
    },
  }),
};

// ───────── Hitos ─────────

const H: Record<Hito, () => Receta> = {
  /**
   * Traspasar (o empezar temporada): se echa la persiana del bar, el fondo se apaga con ella, un respiro, y
   * la cadencia andaluza entera. Mientras, el ambiente y la música pasan al bar nuevo y vuelven despacio.
   */
  traspaso: () => ({
    limite: { hueco: 1500, prioridad: true },
    dura: 4600,
    tocar: (s) => {
      callarFondo(4.6);
      const suelo = persiana(s, s.t);
      cadenciaAndaluza(s, suelo + 0.55);
    },
  }),
  /** Liberar, cerrar a Brunchify, el final: palmas por bulerías y la cadencia andaluza entera, La m → Sol → Fa → Mi. */
  fanfarria: () => ({
    limite: { hueco: 1500, prioridad: true },
    dura: 3200,
    tocar: (s) => {
      agacharFondo(3.2);
      // seis palmas a contratiempo (las fuertes, en 3 y 6), como para arrancar
      [0, 0.13, 0.26, 0.39, 0.52, 0.65].forEach((dt, i) => palma(s, s.t + dt, i === 2 || i === 5 ? 0.5 : 0.28));
      cadenciaAndaluza(s, s.t + 0.8);
    },
  }),
  /** Logros, parroquianos, las cinco estrellas: arpegio de Mi mayor en campanillas, para arriba. */
  campanilla: () => ({
    limite: { hueco: 600 },
    dura: 1400,
    tocar: (s) => [0, 4, 7, 12].forEach((n, i) => campana(s, semitono(MI3 * 8, n), s.t + i * 0.07, 0.07 - i * 0.008)),
  }),
  /** Brunchify saca campaña: la sintonía de anuncio, fría y perfecta (seno con cuadrada suave, en mayor y sin alma). */
  brunchify: () => ({
    limite: { hueco: 1500, prioridad: true },
    dura: 1400,
    tocar: (s) => {
      agacharFondo(1.2);
      const notas = [1046.5, 783.99, 1318.51]; // Do6, Sol5, Mi6: «ding-dong-ding»
      const lp = filtro(s.ctx, 'lowpass', 2600, 0.5);
      const g = ganancia(s);
      g.gain.value = 1;
      lp.connect(g);
      notas.forEach((hz, i) => {
        const t = s.t + i * 0.22;
        tono(s, hz, t, 0.12, 0.45, 'sine', undefined, lp);
        tono(s, hz * 1.003, t, 0.03, 0.3, 'square', undefined, lp);
      });
    },
  }),
  /** Se le contrarresta la campaña, se gana el derbi: ¡olé! Palmas de jaleo y el remate. */
  ole: () => ({
    limite: { hueco: 1500, prioridad: true },
    dura: 2400,
    tocar: (s) => {
      agacharFondo(2.2);
      [0, 0.11, 0.22, 0.33].forEach((dt, i) => palma(s, s.t + dt, i === 3 ? 0.55 : 0.32, 4));
      if (tocarTramo(s, TRAMOS.remate, s.t + 0.42)) return;
      abanico(s, ACORDE_FA, s.t + 0.42, 0.26);
      golpe(s, s.t + 0.84, 0.4);
      pasada(s, ACORDE_MI, s.t + 0.84, 0.42, 0.011);
    },
  }),
};

/** Suena un hito. `forzar`: aunque el sonido esté apagado (banco de sonidos). */
export function hito(id: Hito, forzar = false) {
  tocar(`hito-${id}`, H[id](), forzar);
}

export type Efecto = 'propina' | 'llega' | 'rota' | 'compra' | 'brindis' | 'criaderaLlena' | 'salto' | 'clic' | 'nope' | 'ole' | 'mala';

/** Suena un efecto suelto. `forzar`: suena aunque el sonido esté apagado (banco de sonidos). */
export function efecto(id: Efecto, forzar = false) {
  tocar(id, R[id](), forzar);
}

/** La cortaita que sale del grifo: de libro (con su nota de racha), buena o mala. */
export function nota(calidad: 'perfecta' | 'buena' | 'corta' | 'pasada', racha: number, forzar = false) {
  if (calidad === 'perfecta') tocar('libro', R.libro(racha), forzar);
  else if (calidad === 'buena') tocar('buena', R.buena(racha), forzar);
  else tocar('mala', R.mala(), forzar);
}

// ───────── Bucles ─────────

/** Un ruido en bucle por un filtro, con su ganancia (para los chorros y roces). */
function ruidoBucle(s: Salida, destino: AudioNode, ...filtros: BiquadFilterNode[]) {
  const src = s.ctx.createBufferSource();
  src.buffer = s.ruido;
  src.loop = true;
  src.playbackRate.value = azar(0.95, 1.05);
  const g = s.ctx.createGain();
  g.gain.setValueAtTime(0.0001, s.t);
  let n: AudioNode = src;
  for (const f of filtros) n = n.connect(f);
  n.connect(g).connect(destino);
  src.start(s.t, Math.random() * 1.8);
  return { src, g };
}

/**
 * La cortaita cayendo del grifo: así suena porque son tres cosas a la vez, como en la barra:
 * - el chorro, que choca con la cerveza: ruido grave por la resonancia del vaso, que sube de tono a
 *   medida que se llena (lo que queda de aire es cada vez más corto);
 * - las burbujas, una a una: tonos cortos que suben al reventar; cada vez más agudas y menudas;
 * - el gas: el siseo fino de la espuma, que crece al final.
 */
export function grifo(forzar = false): Bucle {
  return bucle((s) => {
    const ctx = s.ctx;
    const salida = ganancia(s);
    salida.gain.value = 1;
    const sala = cadena(s).sala;
    salida.connect(sala);
    // con la muestra grabada, la síntesis queda de capa: aporta la resonancia que sube y las burbujas
    const real = muestra('grifo') !== null;
    const capa = real ? 0.4 : 1;
    const abre = tocarTramo(s, TRAMOS.grifoAbre, s.t);
    const chorroReal = tocarTramo(s, TRAMOS.grifoChorro, s.t + 0.06, { bucle: true, entra: 0.08, destino: salida });
    const vaso = filtro(ctx, 'bandpass', 380, 5);
    const cuerpo = filtro(ctx, 'lowpass', 2200, 0.5);
    const chorro = ruidoBucle(s, salida, cuerpo, vaso);
    const lavado = ruidoBucle(s, salida, filtro(ctx, 'lowpass', 900, 0.6));
    const gas = ruidoBucle(s, salida, filtro(ctx, 'highpass', 4200, 0.7), filtro(ctx, 'peaking', 7000, 1, 6));
    const t = s.t;
    chorro.g.gain.exponentialRampToValueAtTime(0.5 * capa, t + 0.04);
    lavado.g.gain.exponentialRampToValueAtTime(0.16 * capa, t + 0.03);
    gas.g.gain.exponentialRampToValueAtTime(0.012, t + 0.2);
    // el grifo al abrirse: el «clac» de la palanca y el primer golpe de cerveza en el fondo del vaso
    if (!abre) {
      tono(s, 320, t, 0.14, 0.04, 'triangle', 180);
      ruido(s, t + 0.02, 0.22, 0.12, 'lowpass', 1400, 0.8);
    }
    let antes = ctx.currentTime;
    let nivel = 0;
    let pendiente = 0;
    return {
      mover: (fill) => {
        const ahora = ctx.currentTime;
        const dt = Math.min(0.1, Math.max(0, ahora - antes));
        antes = ahora;
        const f = Math.min(1.12, Math.max(0, fill));
        nivel = f;
        const espuma = Math.max(0, (f - 0.6) / 0.4);
        // resonancia del vaso: de 380 Hz vacío a ~1,7 kHz casi lleno
        vaso.frequency.setTargetAtTime(380 + Math.pow(Math.min(1, f), 1.6) * 1300, ahora, 0.03);
        cuerpo.frequency.setTargetAtTime(2200 + f * 1800, ahora, 0.05);
        chorro.g.gain.setTargetAtTime((0.5 - espuma * 0.2) * capa, ahora, 0.05);
        gas.g.gain.setTargetAtTime(0.012 + espuma * 0.05 + (f > 1 ? 0.04 : 0), ahora, 0.08);
        lavado.g.gain.setTargetAtTime((f > 1 ? 0.3 : 0.16 - f * 0.08) * capa, ahora, 0.06);
        // el chorro grabado también sube un pelín de tono al llenarse (menos aire en el vaso)
        chorroReal?.src.playbackRate.setTargetAtTime(1 + Math.min(1, f) * 0.12, ahora, 0.05);
        // burbujas: muchas al principio (el chorro bate), menudas y agudas cuando sube la espuma
        pendiente += dt * (70 - f * 25);
        while (pendiente >= 1) {
          pendiente -= 1;
          const cuando = ahora + Math.random() * dt;
          const hz = azar(450, 1300) * (1 + f * 1.4);
          burbuja(s, cuando, hz, azar(0.015, 0.06) * (1 - espuma * 0.5) * (real ? 0.6 : 1), azar(0.018, 0.06) * (1.2 - f * 0.5), salida);
        }
      },
      parar: () => {
        const ahora = ctx.currentTime;
        for (const x of [chorro, lavado]) {
          x.g.gain.cancelScheduledValues(ahora);
          x.g.gain.setTargetAtTime(0.0001, ahora, 0.025);
          x.src.stop(ahora + 0.2);
        }
        if (chorroReal) {
          chorroReal.g.gain.cancelScheduledValues(ahora);
          chorroReal.g.gain.setTargetAtTime(0.0001, ahora, 0.03);
          chorroReal.src.stop(ahora + 0.25);
        }
        // la palanca al cerrar y las últimas gotas (grabadas, si están)
        const cierra = tocarTramo(s, TRAMOS.grifoCierra, ahora + 0.01);
        // la espuma se asienta: el gas sigue un momento y caen las últimas gotas
        gas.g.gain.cancelScheduledValues(ahora);
        gas.g.gain.setTargetAtTime(0.0001, ahora + 0.15, 0.18);
        gas.src.stop(ahora + 1.2);
        if (!cierra) for (let i = 0; i < 3; i++) burbuja(s, ahora + 0.06 + i * azar(0.06, 0.12), azar(900, 1800) * (1 + nivel * 0.5), 0.03, 0.04, salida);
      },
    };
  }, forzar);
}

/**
 * El vaso corriendo por el mármol: el roce con grano (el culo del vaso rascando la piedra), un retumbe
 * grave y, de vez en cuando, el cristal que tintinea. Todo baja con la velocidad.
 */
export function barra(forzar = false): Bucle {
  return bucle((s) => {
    const ctx = s.ctx;
    const salida = ganancia(s);
    salida.connect(cadena(s).sala);
    // la pinta grabada deslizándose (una de dos pasadas), con su volumen y tono atados a la velocidad;
    // en la grabación el vaso se acerca y crece, aquí frena y se apaga
    const velG = ctx.createGain();
    velG.connect(salida);
    const real = tocarTramo(s, Math.random() < 0.5 ? TRAMOS.vasoA : TRAMOS.vasoB, s.t, { entra: 0.03, destino: velG });
    const capa = real ? 0.35 : 1;
    // el grano: el volumen del roce tiembla al azar (ruido muy lento que modula una ganancia)
    const granoG = ctx.createGain();
    granoG.gain.value = 0.7;
    granoG.connect(salida);
    const grano = filtro(ctx, 'bandpass', 1700, 0.8);
    const roce = ruidoBucle(s, granoG, filtro(ctx, 'highpass', 500, 0.7), grano);
    const retumbe = ruidoBucle(s, granoG, filtro(ctx, 'lowpass', 220, 1.2));
    const temblor = s.ctx.createBufferSource();
    temblor.buffer = s.ruido;
    temblor.loop = true;
    temblor.playbackRate.value = 0.02;
    const tembG = ctx.createGain();
    tembG.gain.value = 0.9;
    temblor.connect(filtro(ctx, 'lowpass', 60, 0.7)).connect(tembG).connect(granoG.gain);
    temblor.start(s.t, Math.random() * 1.8);
    const t = s.t;
    roce.g.gain.exponentialRampToValueAtTime(0.42 * capa, t + 0.03);
    retumbe.g.gain.exponentialRampToValueAtTime(0.55 * capa, t + 0.03);
    // el empujón al soltarla
    ruido(s, t, 0.25, 0.09, 'bandpass', 800, 0.9, salida);
    let antes = ctx.currentTime;
    let pendiente = 0;
    return {
      // v: lo que le queda de velocidad, de 1 (recién soltado) a 0 (parado)
      mover: (x) => {
        const ahora = ctx.currentTime;
        const dt = Math.min(0.1, Math.max(0, ahora - antes));
        antes = ahora;
        const v = Math.max(0, Math.min(1, x));
        roce.g.gain.setTargetAtTime(0.0001 + 0.42 * v * capa, ahora, 0.04);
        retumbe.g.gain.setTargetAtTime(0.0001 + 0.55 * v * capa, ahora, 0.05);
        if (real) {
          // la grabación sube de volumen al final: se compensa y se apaga con la velocidad
          velG.gain.setTargetAtTime(0.0001 + Math.pow(v, 1.3) * (0.55 + 0.45 * v), ahora, 0.05);
          real.src.playbackRate.setTargetAtTime(0.82 + 0.3 * v, ahora, 0.05);
        }
        grano.frequency.setTargetAtTime(900 + 1300 * v, ahora, 0.05);
        // tintineos del cristal, más cuanto más corre
        pendiente += dt * 14 * v;
        while (pendiente >= 1) {
          pendiente -= 1;
          tono(s, azar(3200, 5200), ahora + Math.random() * dt, azar(0.01, 0.03) * v, azar(0.03, 0.08), 'sine', undefined, salida);
        }
      },
      parar: () => {
        const ahora = ctx.currentTime;
        for (const x of [roce, retumbe]) {
          x.g.gain.cancelScheduledValues(ahora);
          x.g.gain.setTargetAtTime(0.0001, ahora, 0.02);
          x.src.stop(ahora + 0.15);
        }
        temblor.stop(ahora + 0.15);
        if (real) {
          velG.gain.cancelScheduledValues(ahora);
          velG.gain.setTargetAtTime(0.0001, ahora, 0.02);
          real.src.stop(ahora + 0.15);
        }
      },
    };
  }, forzar);
}

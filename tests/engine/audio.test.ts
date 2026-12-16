import { describe, expect, it } from 'vitest';
import { ACORDE_MI, FRIGIO, MI3, notaDeRacha, NOTAS_VUELTA } from '../../src/audio/escala';
import { Limitador, MAX_VOCES } from '../../src/audio/limite';
import { parsePrefs, PREFS_INICIALES } from '../../src/audio/prefs';
import { ARCHIVOS, TRAMOS } from '../../src/audio/muestras';
import { PISTAS } from '../../src/audio/ambiente';
import { CUOTA_GENTIO, escenaDe } from '../../src/audio/escena';
import { Agrupador, hitoDe, PRIORIDAD, VENTANA } from '../../src/audio/hitos';
import { PATRONES } from '../../src/audio/vibra';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

describe('escala de la racha', () => {
  it('empieza en Mi y sube grado a grado sin repetir en las dos octavas', () => {
    expect(notaDeRacha(1).hz).toBeCloseTo(MI3, 2);
    const hz = Array.from({ length: NOTAS_VUELTA }, (_, i) => notaDeRacha(i + 1).hz);
    for (let i = 1; i < hz.length; i++) expect(hz[i]).toBeGreaterThan(hz[i - 1]);
  });

  it('es frigia dominante: Mi, Fa, Sol# (el semitono de entrada y la tercera mayor)', () => {
    expect(notaDeRacha(2).hz / MI3).toBeCloseTo(Math.pow(2, 1 / 12), 4);
    expect(notaDeRacha(3).hz / MI3).toBeCloseTo(Math.pow(2, 4 / 12), 4);
    expect(notaDeRacha(FRIGIO.length + 1).hz).toBeCloseTo(MI3 * 2, 2);
  });

  it('rasguea al cerrar cada octava y vuelve abajo tras dos', () => {
    const rasgueos = Array.from({ length: 30 }, (_, i) => i + 1).filter((n) => notaDeRacha(n).rasgueo);
    expect(rasgueos).toEqual([7, 14, 21, 28]);
    expect(notaDeRacha(NOTAS_VUELTA + 1).hz).toBeCloseTo(MI3, 2);
  });

  it('aguanta rachas raras sin romperse', () => {
    expect(notaDeRacha(0).hz).toBeCloseTo(MI3, 2);
    expect(notaDeRacha(-3).rasgueo).toBe(false);
    expect(Number.isFinite(notaDeRacha(1e9).hz)).toBe(true);
  });

  it('el rasgueo es Mi mayor de grave a agudo', () => {
    for (let i = 1; i < ACORDE_MI.length; i++) expect(ACORDE_MI[i]).toBeGreaterThan(ACORDE_MI[i - 1]);
  });
});

describe('preferencias de sonido', () => {
  it('por defecto, callado (aquí se viene a trabajar)', () => {
    expect(parsePrefs(null)).toEqual(PREFS_INICIALES);
    expect(PREFS_INICIALES.sonido).toBe(false);
  });

  it('lo raro o roto vuelve a su valor inicial', () => {
    expect(parsePrefs('no es json')).toEqual(PREFS_INICIALES);
    expect(parsePrefs('[1,2]')).toEqual(PREFS_INICIALES);
    expect(parsePrefs(JSON.stringify({ sonido: 'sí', efectos: 7 }))).toEqual({ ...PREFS_INICIALES, efectos: 1 });
    expect(parsePrefs(JSON.stringify({ sonido: true, ofrecido: true, efectos: 0.3 }))).toEqual({ ...PREFS_INICIALES, sonido: true, ofrecido: true, efectos: 0.3 });
  });

  it('las preferencias de antes del ambiente y la música ganan sus volúmenes de fábrica', () => {
    const p = parsePrefs(JSON.stringify({ sonido: true, ofrecido: true, efectos: 0.6 }));
    expect(p.ambiente).toBe(PREFS_INICIALES.ambiente);
    expect(p.musica).toBe(PREFS_INICIALES.musica);
    expect(parsePrefs(JSON.stringify({ ambiente: -1, musica: 'alta' }))).toMatchObject({ ambiente: 0, musica: PREFS_INICIALES.musica });
  });

  it('la vibración viene encendida aunque el sonido no (no delata), y se puede quitar', () => {
    expect(PREFS_INICIALES.vibrar).toBe(true);
    expect(parsePrefs(JSON.stringify({ sonido: true, efectos: 0.6 })).vibrar).toBe(true);
    expect(parsePrefs(JSON.stringify({ vibrar: false })).vibrar).toBe(false);
    expect(parsePrefs(JSON.stringify({ vibrar: 'no' })).vibrar).toBe(true);
  });
});

describe('limitador', () => {
  it('deja un hueco mínimo entre dos disparos del mismo efecto', () => {
    const l = new Limitador();
    expect(l.pasa('compra', { hueco: 70 }, 0, 400)).toBe(true);
    expect(l.pasa('compra', { hueco: 70 }, 50, 400)).toBe(false);
    expect(l.pasa('compra', { hueco: 70 }, 80, 400)).toBe(true);
  });

  it('el clic se calla si acaba de sonar otra cosa', () => {
    const l = new Limitador();
    l.pasa('compra', { hueco: 70 }, 0, 400);
    expect(l.pasa('clic', { hueco: 40, cedeA: 80 }, 10, 40)).toBe(false);
    expect(l.pasa('clic', { hueco: 40, cedeA: 80 }, 200, 40)).toBe(true);
  });

  it('tope de voces, salvo la tirada', () => {
    const l = new Limitador();
    for (let i = 0; i < MAX_VOCES; i++) expect(l.pasa(`x${i}`, { hueco: 0 }, i, 10_000)).toBe(true);
    expect(l.pasa('otra', { hueco: 0 }, 20, 100)).toBe(false);
    expect(l.pasa('libro', { hueco: 0, prioridad: true }, 20, 100)).toBe(true);
    // al acabar, vuelve a haber sitio
    expect(l.pasa('otra', { hueco: 0 }, 20_000, 100)).toBe(true);
  });
});

describe('muestras grabadas', () => {
  const creditos = readFileSync('public/audio/CREDITOS.md', 'utf8');
  const enDisco = readdirSync('public/audio').filter((f) => f.endsWith('.mp3'));

  it('cada archivo existe, está en los créditos como CC0 y con su huella', () => {
    for (const ruta of Object.values(ARCHIVOS)) {
      const f = ruta.replace('audio/', '');
      expect(enDisco).toContain(f);
      const fila = creditos.split('\n').find((l) => l.startsWith(`| \`${f}\``));
      expect(fila, f).toBeTruthy();
      expect(fila).toContain('CC0 1.0');
      const huella = createHash('sha256').update(readFileSync(`public/audio/${f}`)).digest('hex');
      expect(fila).toContain(huella);
    }
  });

  it('no hay audio sin acreditar ni sin usar', () => {
    const usados = Object.values(ARCHIVOS).map((r) => r.replace('audio/', ''));
    expect(enDisco.sort()).toEqual(usados.sort());
  });

  it('cada tramo cabe en su archivo', () => {
    // duraciones de los MP3 (ffprobe), con margen: un tramo que se sale sonaría cortado
    const DURA: Record<string, number> = { grifo: 6.42, remate: 4.83, vaso: 3.84, cristal: 1.75, manana: 15.75, murmullo: 60, gentio: 60 };
    for (const t of Object.values(TRAMOS)) expect(t.hasta, t.m).toBeLessThanOrEqual(DURA[t.m]);
  });

  it('los tramos tienen sentido', () => {
    for (const t of Object.values(TRAMOS)) {
      expect(t.desde).toBeGreaterThanOrEqual(0);
      expect(t.hasta).toBeGreaterThan(t.desde + 0.1);
      expect(t.vol).toBeGreaterThan(0);
    }
  });
});

describe('música', () => {
  const creditos = readFileSync('public/audio/CREDITOS.md', 'utf8');
  const enDisco = readdirSync('public/audio/musica').filter((f) => f.endsWith('.mp3'));

  it('cada pista existe y está en los créditos con su origen y su huella', () => {
    for (const ruta of Object.values(PISTAS)) {
      const f = ruta.replace('audio/', '');
      expect(enDisco).toContain(f.replace('musica/', ''));
      const fila = creditos.split('\n').find((l) => l.startsWith(`| \`${f}\``));
      expect(fila, f).toBeTruthy();
      expect(fila).toContain('Suno');
      const huella = createHash('sha256').update(readFileSync(`public/${ruta}`)).digest('hex');
      expect(fila).toContain(huella);
    }
  });

  it('no hay pistas sin acreditar ni sin usar, y no van en la precarga (están en una subcarpeta)', () => {
    expect(enDisco.sort()).toEqual(Object.values(PISTAS).map((r) => r.replace('audio/musica/', '')).sort());
    for (const r of [...Object.values(PISTAS), ...Object.values(ARCHIVOS)]) expect(r.split('/').length).toBeGreaterThan(1);
  });
});

describe('fondo del bar', () => {
  const bar = { franja: 'mediodia' as const, cuota: 0.5, campana: false, abierto: true };

  it('cada franja tiene su música, y Brunchify la suya mientras dura su campaña', () => {
    expect(escenaDe({ ...bar, franja: 'desayuno' }).pista).toBe('manana');
    expect(escenaDe(bar).pista).toBe('barra');
    expect(escenaDe({ ...bar, franja: 'noche' }).pista).toBe('barra');
    expect(escenaDe({ ...bar, franja: 'desayuno', campana: true }).pista).toBe('brunchify');
  });

  it('el gentío crece con la cuota y no se oye de mañana', () => {
    const g = (cuota: number) => escenaDe({ ...bar, franja: 'noche', cuota }).gentio;
    expect(g(CUOTA_GENTIO.desde)).toBe(0);
    expect(g(0.3)).toBeGreaterThan(0);
    expect(g(0.6)).toBeGreaterThan(g(0.3));
    expect(g(1)).toBe(1);
    expect(escenaDe({ ...bar, franja: 'desayuno', cuota: 1 }).gentio).toBe(0);
  });

  it('cucharillas y cafetera solo de mañana; antes de la primera cortaita, el bar casi vacío', () => {
    expect(escenaDe({ ...bar, franja: 'desayuno' }).cafe).toBe(true);
    expect(escenaDe(bar).cafe).toBe(false);
    const vacio = escenaDe({ ...bar, abierto: false });
    expect(vacio.gentio).toBe(0);
    expect(vacio.murmullo).toBeLessThan(escenaDe(bar).murmullo);
  });
});

describe('hitos', () => {
  it('cada hito del juego tiene su sonido; lo de rutina no suena', () => {
    expect(hitoDe({ type: 'liberated', barrio: 1 })).toBe('fanfarria');
    expect(hitoDe({ type: 'traspaso', solera: 3 })).toBe('traspaso');
    expect(hitoDe({ type: 'ending' })).toBe('fanfarria');
    expect(hitoDe({ type: 'achievement', id: 'x' })).toBe('campanilla');
    expect(hitoDe({ type: 'parroquiano', id: 'x' })).toBe('campanilla');
    expect(hitoDe({ type: 'rival', id: 'x' })).toBe('brunchify');
    // #53: el ¡olé! suena al contraprogramar, no al acabar la campaña
    expect(hitoDe({ type: 'rivalContra', id: 'x', quien: 'jugador' })).toBe('ole');
    expect(hitoDe({ type: 'rivalContra', id: 'x', quien: 'gabinete' })).toBe('ole');
    expect(hitoDe({ type: 'rivalEnd', id: 'x', countered: true })).toBeNull();
    expect(hitoDe({ type: 'rivalEnd', id: 'x', countered: false })).toBeNull();
    expect(hitoDe({ type: 'cincoEstrellas', gana: false })).toBeNull();
    for (const e of [{ type: 'jornada', j: 3 }, { type: 'autobuy', id: 'x', kind: 'up' }, { type: 'feature', id: 'x' }, { type: 'milestone', id: 'x', level: 25 }] as const) expect(hitoDe(e)).toBeNull();
  });

  it('si caen varios juntos suena el más importante, y pasada la ventana vuelve a sonar todo', () => {
    const a = new Agrupador();
    expect(a.pasa('campanilla', 0)).toBe(true);
    expect(a.pasa('campanilla', 100)).toBe(false);
    expect(a.pasa('fanfarria', 200)).toBe(true);
    expect(a.pasa('brunchify', 300)).toBe(false);
    expect(a.pasa('campanilla', 200 + VENTANA)).toBe(true);
    expect(PRIORIDAD.fanfarria).toBeGreaterThan(PRIORIDAD.campanilla);
  });

  it('el traspaso tiene su propio sonido y manda sobre todo lo que caiga a la vez', () => {
    for (const h of Object.keys(PRIORIDAD)) if (h !== 'traspaso') expect(PRIORIDAD.traspaso).toBeGreaterThan(PRIORIDAD[h as keyof typeof PRIORIDAD]);
    const a = new Agrupador();
    expect(a.pasa('fanfarria', 0)).toBe(true);
    expect(a.pasa('traspaso', 100)).toBe(true);
    expect(a.pasa('fanfarria', 200)).toBe(false);
    // liberar no cambia: sigue con la fanfarria
    expect(hitoDe({ type: 'liberated', barrio: 2 })).toBe('fanfarria');
  });

  it('cada hito tiene su vibración, y todas son cortas (un toque, no una llamada)', () => {
    for (const h of Object.keys(PRIORIDAD)) expect(PATRONES).toHaveProperty(h);
    for (const p of Object.values(PATRONES)) expect(p.reduce((x: number, y: number) => x + y, 0)).toBeLessThanOrEqual(300);
  });
});

import { describe, expect, it } from 'vitest';
import { ACORDE_MI, FRIGIO, MI3, notaDeRacha, NOTAS_VUELTA } from '../../src/audio/escala';
import { Limitador, MAX_VOCES } from '../../src/audio/limite';
import { parsePrefs, PREFS_INICIALES } from '../../src/audio/prefs';
import { ARCHIVOS, TRAMOS } from '../../src/audio/muestras';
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
    expect(parsePrefs(JSON.stringify({ sonido: true, ofrecido: true, efectos: 0.3 }))).toEqual({ sonido: true, ofrecido: true, efectos: 0.3 });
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

  it('los tramos tienen sentido', () => {
    for (const t of Object.values(TRAMOS)) {
      expect(t.desde).toBeGreaterThanOrEqual(0);
      expect(t.hasta).toBeGreaterThan(t.desde + 0.1);
      expect(t.vol).toBeGreaterThan(0);
    }
  });
});

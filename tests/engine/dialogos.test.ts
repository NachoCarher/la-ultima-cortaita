import { describe, expect, it } from 'vitest';
import { BARRIOS } from '../../src/content/barrios';
import { POR_BARRIO, POR_MOMENTO, REPERTORIO, type Momento } from '../../src/content/dialogos';
import { PARROQUIANOS } from '../../src/content/parroquianos';
import { calendar, EVENT_LABEL, type CalEvent } from '../../src/engine/calendar';
import { JORNADA } from '../../src/engine/calendar';
import { rand } from '../../src/engine/rng';
import { isDerbiDay } from '../../src/engine/twists';
import { createInitialState } from '../../src/engine/state';
import { chatCtx, fraseDelMomento, pickLine, variantesAhora } from '../../src/scene/chatter';

/** Azar con semilla, el mismo generador que el motor. */
const mulberry = (seed: number) => {
  const st = { rng: seed };
  return () => rand(st);
};

/** La barra en un barrio y una quincena del primer año. */
function ctxEn(barrioId: string, q: number) {
  const s = createInitialState(1);
  s.barrio = BARRIOS.findIndex((b) => b.id === barrioId);
  const j = Array.from({ length: 24 }, (_, i) => i).find((i) => calendar(i * JORNADA).q === q)!;
  const cal = calendar(j * JORNADA + 1);
  return { ctx: chatCtx(s, cal), j, derbiDay: isDerbiDay(cal) };
}

const MOMENTOS: Momento[] = [...(Object.keys(EVENT_LABEL) as CalEvent[]), 'derbi'];
const ids = new Set(BARRIOS.map((b) => b.id));
const todas = [
  ...Object.values(POR_BARRIO).flat(),
  ...Object.values(POR_MOMENTO).flat(),
  ...Object.values(REPERTORIO).flatMap((r) => [...r.propias, ...r.variantes.map((v) => v.frase)]),
];

describe('diálogos: repertorio', () => {
  it('el repertorio es solo de parroquianos que existen', () => {
    for (const id of Object.keys(REPERTORIO)) expect(PARROQUIANOS.some((p) => p.id === id), id).toBe(true);
  });

  it('todo parroquiano tiene al menos 4 frases propias y alguna variante', () => {
    for (const p of PARROQUIANOS) {
      const rep = REPERTORIO[p.id];
      expect(rep, p.id).toBeDefined();
      expect(1 + rep.propias.length, p.id).toBeGreaterThanOrEqual(4);
      expect(rep.variantes.length, p.id).toBeGreaterThanOrEqual(1);
      expect(rep.variantes.length, p.id).toBeLessThanOrEqual(3);
    }
  });

  it('todo barrio y todo evento tienen al menos una frase', () => {
    for (const b of BARRIOS) expect(POR_BARRIO[b.id]?.length, b.id).toBeGreaterThan(0);
    for (const m of MOMENTOS) expect(POR_MOMENTO[m]?.length, m).toBeGreaterThan(0);
    for (const k of Object.keys(POR_BARRIO)) expect(ids.has(k), k).toBe(true);
  });

  it('las variantes apuntan a barrios y eventos que existen', () => {
    for (const [id, rep] of Object.entries(REPERTORIO))
      for (const { cuando } of rep.variantes) {
        if ('evento' in cuando) expect(MOMENTOS, id).toContain(cuando.evento);
        else expect(ids.has('barrio' in cuando ? cuando.barrio : cuando.fueraDe), id).toBe(true);
      }
  });

  it('las frases caben en un bocadillo y no se repiten', () => {
    for (const f of todas) expect(f.length, f).toBeLessThanOrEqual(80);
    const sinChistes = todas.filter((f) => !REPERTORIO.cunao.propias.includes(f));
    expect(new Set(sinChistes).size).toBe(sinChistes.length);
  });
});

describe('diálogos: qué se dice y cuándo', () => {
  it('el contexto trae barrio, quincena y eventos con las reglas del motor', () => {
    expect(ctxEn('triana', 13).ctx.evento).toContain('vela');
    expect(ctxEn('macarena', 13).ctx.evento).not.toContain('vela');
    expect(ctxEn('salvador', 13).ctx.evento).toContain('vela');
    for (let q = 0; q < 24; q++) {
      const n = ctxEn('nervion', q);
      expect(n.ctx.evento.includes('derbi'), `q=${q}`).toBe(n.derbiDay);
      expect(ctxEn('salvador', q).ctx.evento.includes('derbi'), `q=${q}`).toBe(n.derbiDay);
      expect(ctxEn('triana', q).ctx.evento).not.toContain('derbi');
    }
    expect(ctxEn('macarena', 6).ctx).toMatchObject({ barrio: 'macarena', quincena: 6 });
    expect(ctxEn('macarena', 6).ctx.evento).toContain('semanaSanta');
  });

  it('al tocarlo sale su variante del momento (turnándose si hay varias) y, si no hay, su frase de siempre', () => {
    const manolo = PARROQUIANOS.find((p) => p.id === 'manolo')!;
    const ss = ctxEn('macarena', 6);
    expect(fraseDelMomento('manolo', ss.ctx, ss.j)).toBe(variantesAhora('manolo', ss.ctx)[0]);
    const mayo = ctxEn('macarena', 9);
    expect(fraseDelMomento('manolo', mayo.ctx, mayo.j)).toBe(manolo.frase);
    const nav = ctxEn('macarena', 23).ctx;
    expect(variantesAhora('manolo', nav)).toHaveLength(2);
    expect(new Set([0, 1].map((j) => fraseDelMomento('manolo', nav, j))).size).toBe(2);
    expect(variantesAhora('trianero', ctxEn('triana', 9).ctx)).toHaveLength(0);
    expect(variantesAhora('trianero', mayo.ctx)).toHaveLength(1);
  });

  it('un parroquiano dice sobre todo lo suyo, y en su evento, su variante', () => {
    const rnd = mulberry(7);
    const { ctx } = ctxEn('macarena', 6);
    const rep = REPERTORIO.maricarmen;
    const suyas = new Set([PARROQUIANOS.find((p) => p.id === 'maricarmen')!.frase, ...rep.propias, ...rep.variantes.map((v) => v.frase)]);
    const dichas = Array.from({ length: 400 }, () => pickLine({ regular: 'maricarmen' }, ctx, rnd));
    expect(dichas.filter((l) => suyas.has(l)).length / dichas.length).toBeGreaterThan(0.6);
    expect(dichas).toContain('¡Que no se me mueva nadie, que viene la cruz de guía!');
  });

  it('un cliente de paso oye el evento y el barrio', () => {
    const rnd = mulberry(3);
    const { ctx } = ctxEn('triana', 13);
    const dichas = new Set(Array.from({ length: 400 }, () => pickLine({ kind: 'normal' }, ctx, rnd)));
    expect([...dichas].some((l) => POR_MOMENTO.vela.includes(l))).toBe(true);
    expect([...dichas].some((l) => POR_BARRIO.triana.includes(l))).toBe(true);
  });

  it('no repite ninguna de las frases recientes de la barra', () => {
    const rnd = mulberry(11);
    const q = Array.from({ length: 24 }, (_, i) => i).find((i) => ctxEn('nervion', i).derbiDay)!;
    const { ctx } = ctxEn('nervion', q);
    const recent: string[] = [];
    for (let i = 0; i < 300; i++) {
      const l = pickLine({ regular: 'pirri', kind: 'betico' }, ctx, rnd, recent);
      expect(recent).not.toContain(l);
      recent.unshift(l);
      recent.length = Math.min(recent.length, 8);
    }
  });
});

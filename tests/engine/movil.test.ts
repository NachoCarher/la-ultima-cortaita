import { peek } from '../../src/engine/tick';
import { describe, expect, it } from 'vitest';
import { deserialize } from '../../src/engine/save';
import { createInitialState, SAVE_VERSION } from '../../src/engine/state';

describe('secciones nuevas como tarjeta (v6)', () => {
  it('lo ya abierto en una partida vieja se da por visto; lo que se abra después, no', () => {
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(6);
    const old = { ...createInitialState(), version: 5, ui: ['mejoras', 'cuello', 'calendario'], uiSeen: ['mejoras'] };
    const s = deserialize(JSON.stringify(old));
    expect(s.uiSeen).toEqual(expect.arrayContaining(['mejoras', 'cuello', 'calendario']));
    expect(s.uiSeen.filter((x) => x === 'mejoras')).toHaveLength(1);

    s.ui.push('datos');
    const again = deserialize(JSON.stringify(s));
    expect(again.uiSeen).not.toContain('datos');
  });
});

describe('foco del tutorial', () => {
  it('las comandas de comprar saben cuándo llega la caja (y ninguna bloquea)', async () => {
    const { STEPS } = await import('../../src/ui/tutorial/steps');
    const s = createInitialState();
    s.stats.pours = 3;
    const { flows, cal } = peek(s);
    const compras = STEPS.filter((st) => st.modo === 'compra');
    expect(compras.map((st) => st.id)).toEqual(['receta', 'fogones', 'tosta', 'cuello']);
    for (const st of compras) expect(st.alcanza, st.id).toBeTruthy();
    s.cash = 0;
    for (const st of compras) expect(st.alcanza!(s, flows, cal), st.id).toBe(false);
    s.cash = 1e9;
    for (const st of compras) expect(st.alcanza!(s, flows, cal), st.id).toBe(true);
    expect(STEPS.filter((st) => st.modo === 'espera').map((st) => st.id)).toEqual(['cuota']);
  });
});

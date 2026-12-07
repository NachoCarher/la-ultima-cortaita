import { describe, expect, it } from 'vitest';
import { deserialize } from '../../src/engine/save';
import { createInitialState, SAVE_VERSION } from '../../src/engine/state';

describe('secciones nuevas como tarjeta (v6)', () => {
  it('lo ya abierto en una partida vieja se da por visto; lo que se abra después, no', () => {
    expect(SAVE_VERSION).toBe(6);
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
  it('las comandas de comprar no ponen foco hasta que llega la caja (hay que poder tirar cortaitas)', async () => {
    const { STEPS } = await import('../../src/ui/tutorial/steps');
    const s = createInitialState();
    const compras = STEPS.filter((st) => st.alcanza);
    expect(compras.map((st) => st.id)).toEqual(['receta', 'carta', 'fogones', 'sala']);
    s.cash = 0;
    for (const st of compras) expect(st.alcanza!(s)).toBe(false);
    s.cash = 1e9;
    for (const st of compras) expect(st.alcanza!(s)).toBe(true);
    // y las de esperar no llevan foco
    expect(STEPS.filter((st) => st.espera).map((st) => st.id)).toEqual(['cuello', 'cuota']);
  });
});

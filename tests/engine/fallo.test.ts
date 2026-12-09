import { describe, expect, it } from 'vitest';
import { createInitialState } from '../../src/engine/state';
import { REPO_ISSUES, urlAviso, type Aparato } from '../../src/ui/fallo';

const aparato: Aparato = { version: '0.1.0+abc1234', navegador: 'Mozilla/5.0 (iPhone)', pantalla: '390×664 (×3)', instalada: true };

describe('avisar de un fallo o dar ideas', () => {
  it('abre una issue nueva con los datos de la partida', () => {
    const s = createInitialState();
    s.barrio = 1;
    const url = new URL(urlAviso('fallo', s, aparato));
    expect(url.origin + url.pathname).toBe(REPO_ISSUES);
    expect(url.searchParams.get('title')).toBe('[Fallo] ');
    expect(url.searchParams.get('labels')).toBe('bug');
    const body = url.searchParams.get('body')!;
    expect(body).toContain('Triana');
    expect(body).toContain('primera temporada');
    expect(body).toContain('0.1.0+abc1234');
    expect(body).toContain('390×664');
    expect(body).toContain('app instalada');
  });

  it('una idea va con su etiqueta y no pregunta cómo repetirlo', () => {
    const s = createInitialState();
    s.season = 1;
    const url = new URL(urlAviso('idea', s, aparato));
    expect(url.searchParams.get('labels')).toBe('enhancement');
    expect(url.searchParams.get('body')).not.toContain('Cómo repetirlo');
    expect(url.searchParams.get('body')).toContain('temporada 2');
  });

  it('no lleva nada de la partida que identifique al jugador', () => {
    const s = createInitialState();
    const body = new URL(urlAviso('fallo', s, aparato)).searchParams.get('body')!;
    expect(body).not.toMatch(/LUC1:|seed|semilla/i);
  });
});

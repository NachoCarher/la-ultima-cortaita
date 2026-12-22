/// <reference types="vite/client" />
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** Navegador de mentira: lo justo para registrar el service worker. */
function navegador(controlador: object | null) {
  const sw = Object.assign(new EventTarget(), {
    controller: controlador,
    register: vi.fn(() => Promise.resolve(Object.assign(new EventTarget(), { waiting: null, installing: null }))),
  });
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', Object.assign(new EventTarget(), { readyState: 'loading', visibilityState: 'visible' }));
  vi.stubGlobal('navigator', { serviceWorker: sw });
  vi.stubGlobal('location', { reload: vi.fn() });
  return sw;
}

/** Registra la app y cuenta los avisos de versión nueva, mirando el estado que lee la interfaz. */
async function arrancar() {
  const leido: { get?: () => { updateReady: boolean } } = {};
  vi.doMock('react', () => ({ useSyncExternalStore: (_: unknown, get: () => { updateReady: boolean }) => ((leido.get = get), get()) }));
  const m = await import('../../src/pwa/register');
  m.registerPwa({ beforeReload: () => {}, canReloadNow: () => true });
  m.usePwa();
  return () => leido.get!().updateReady;
}

describe('aviso de versión nueva', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv('PROD', true);
  });
  afterEach(() => {
    vi.doUnmock('react');
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('en la primera visita no sale; en la siguiente toma de control, sí', async () => {
    const sw = navegador(null);
    const avisa = await arrancar();
    sw.dispatchEvent(new Event('controllerchange'));
    expect(avisa()).toBe(false);
    sw.dispatchEvent(new Event('controllerchange'));
    expect(avisa()).toBe(true);
  });

  it('si ya había versión y la cambia otra pestaña, sale', async () => {
    const sw = navegador({});
    const avisa = await arrancar();
    sw.dispatchEvent(new Event('controllerchange'));
    expect(avisa()).toBe(true);
  });

  it('la primera vez se registra al acabar de cargar; con versión guardada, enseguida', async () => {
    const nueva = navegador(null);
    await arrancar();
    expect(nueva.register).not.toHaveBeenCalled();
    window.dispatchEvent(new Event('load'));
    expect(nueva.register).toHaveBeenCalledOnce();

    vi.resetModules();
    const vuelve = navegador({});
    await arrancar();
    expect(vuelve.register).toHaveBeenCalledOnce();
  });
});

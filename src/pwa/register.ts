// App instalable: registro del service worker, aviso de versión nueva e instalación.
// Solo en producción: en desarrollo, Vite sirve los ficheros al vuelo y un service worker estorbaría.

import { useSyncExternalStore } from 'react';

/** Lo que la interfaz necesita saber de la app instalable. */
interface PwaState {
  /** hay una versión nueva esperando a que el jugador pulse «Actualizar» */
  updateReady: boolean;
  /** Android/Chrome: el navegador ofrece su propio diálogo de instalación */
  canPrompt: boolean;
}
let state: PwaState = { updateReady: false, canPrompt: false };

const listeners = new Set<() => void>();
function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
function set(patch: Partial<PwaState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

/** Para la interfaz: se repinta cuando hay versión nueva lista o el diálogo de instalar está disponible. */
export function usePwa(): PwaState {
  return useSyncExternalStore(subscribe, () => state);
}

/** ¿Está abierta como app instalada (desde la pantalla de inicio)? */
export function isStandalone() {
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
}

/** ¿iPhone o iPad? Allí solo se instala a mano: Compartir → Añadir a pantalla de inicio. */
export function isIOS() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

/** Cómo se instala en este dispositivo, en una frase. */
export function installHowTo() {
  if (isIOS()) return 'En Safari, pulsa Compartir y luego «Añadir a pantalla de inicio».';
  return 'En el menú del navegador, «Instalar app» o «Añadir a pantalla de inicio».';
}

/** En iPhone la app instalada no ve la partida de Safari: hay que llevársela con un código. */
export const IOS_SAVE_NOTE = 'En iPhone la app instalada guarda su propia partida, aparte de la de Safari: exporta la partida en Ajustes («Guardar y cargar») e impórtala dentro de la app.';

let waiting: ServiceWorker | null = null;
let reloading = false;
let beforeReload = () => {};

/** Aplica la versión nueva: se guarda la partida, el service worker nuevo toma el mando y la página se recarga. */
export function applyUpdate() {
  reloading = true;
  beforeReload();
  // si otra pestaña ya la activó, no queda nada esperando: basta con recargar
  if (waiting) waiting.postMessage('skipWaiting');
  else location.reload();
}

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
let deferred: InstallPrompt | null = null;

/** Android/Chrome: abre el diálogo de instalación del navegador. Devuelve si el jugador aceptó. */
export async function promptInstall() {
  const d = deferred;
  if (!d) return false;
  deferred = null;
  set({ canPrompt: false });
  try {
    await d.prompt();
    return (await d.userChoice).outcome === 'accepted';
  } catch {
    return false;
  }
}

/**
 * Registra el service worker.
 * Una versión nueva que se encuentra antes de que el jugador toque nada se aplica sin preguntar,
 * salvo que `canReloadNow` diga que no (hay algo en pantalla que se perdería, como el informe de ausencia).
 * Si llega con la partida ya en marcha, se avisa y el jugador decide cuándo.
 */
export function registerPwa(opts: { beforeReload: () => void; canReloadNow: () => boolean }) {
  beforeReload = opts.beforeReload;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as InstallPrompt;
    set({ canPrompt: true });
  });
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;

  let touched = false;
  const touch = () => (touched = true);
  window.addEventListener('pointerdown', touch, { capture: true, once: true });
  window.addEventListener('keydown', touch, { capture: true, once: true });

  // en la primera visita nadie manda aún en la página: cuando el service worker recién instalado la toma
  // (clients.claim) también salta controllerchange, pero no hay versión nueva que anunciar
  let conControl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    const primera = !conControl;
    conControl = true;
    if (primera && !reloading) return;
    if (reloading) location.reload();
    // la activó otra pestaña: esta sigue con ficheros viejos, que conviene cambiar cuanto antes
    else set({ updateReady: true });
  });

  const onWaiting = (w: ServiceWorker) => {
    // sin controlador es la primera instalación: no hay versión vieja que cambiar
    if (!navigator.serviceWorker.controller) return;
    waiting = w;
    if (!touched && opts.canReloadNow()) applyUpdate();
    else set({ updateReady: true });
  };

  const registrar = () => navigator.serviceWorker
    .register('./sw.js')
    .then((reg) => {
      if (reg.waiting) onWaiting(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w?.addEventListener('statechange', () => {
          if (w.state === 'installed') onWaiting(w);
        });
      });
      // al volver a la app, mirar si hay versión nueva (iOS deja la app viva en segundo plano días)
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    })
    .catch(() => {
      /* sin service worker se juega igual, solo que no sin conexión */
    });
  // la primera vez descarga el juego entero para guardarlo: que no compita con lo que se está pintando
  if (conControl || document.readyState === 'complete') registrar();
  else window.addEventListener('load', registrar, { once: true });
}

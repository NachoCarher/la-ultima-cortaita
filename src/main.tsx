// solo el alfabeto latino (con sus tildes y eñes): los demás engordan la hoja de estilos, que bloquea el primer pintado
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/silkscreen/latin-400.css';
import { lazy, startTransition, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { registerPwa } from './pwa/register';
import { game } from './store/game';
import './styles/index.css';

// Herramientas de prueba: en desarrollo, o en la web publicada con ?debug en la dirección.
const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug') || (import.meta.env.DEV && params.has('fixture'));
const DebugPanel = DEBUG ? lazy(() => import('./dev/DebugPanel')) : null;
if (import.meta.env.DEV || DEBUG) import('./dev/overflow').then((m) => m.watchOverflow());

// App instalable: service worker para jugar sin conexión y versión nueva (antes de recargar, se guarda).
// Con el informe de ausencia en pantalla no se recarga sola: se perdería (solo vive en memoria).
registerPwa({ beforeReload: () => game.save(), canReloadNow: () => !game.offlineReport });

const root = createRoot(document.getElementById('root')!);
// como transición, React reparte el primer pintado en trozos cortos en vez de bloquear la página de un tirón
startTransition(() =>
  root.render(
    <StrictMode>
      <App />
      {DebugPanel && (
        <Suspense fallback={null}>
          <DebugPanel />
        </Suspense>
      )}
    </StrictMode>,
  ),
);

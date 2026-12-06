import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/silkscreen/400.css';
import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/index.css';

// Herramientas de prueba: en desarrollo, o en la web publicada con ?debug en la dirección.
const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug') || (import.meta.env.DEV && params.has('fixture'));
const DebugPanel = DEBUG ? lazy(() => import('./dev/DebugPanel')) : null;
if (import.meta.env.DEV || DEBUG) import('./dev/overflow').then((m) => m.watchOverflow());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {DebugPanel && (
      <Suspense fallback={null}>
        <DebugPanel />
      </Suspense>
    )}
  </StrictMode>,
);

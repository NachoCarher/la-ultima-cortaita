// Panel de pruebas: solo aparece con ?debug en la dirección (también en la web publicada).
// Carga partidas de prueba para revisar la interfaz; antes guarda una copia de la partida de verdad.
import { useEffect, useState } from 'react';
import { fixtureMark } from '../engine/save';
import { game } from '../store/game';
import { useGame } from '../store/useGame';
import { buildFixture, FIXTURE_MAP, FIXTURES } from './fixtures';
import { overflowReport } from './overflow';
import { BancoSonidos } from './BancoSonidos';

/** StrictMode monta dos veces en desarrollo: que ?fixture solo cargue una. */
let autoLoaded = false;

export default function DebugPanel() {
  useGame();
  const [open, setOpen] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [desbordes, setDesbordes] = useState(0);
  const loaded = fixtureMark();

  useEffect(() => {
    const id = setInterval(() => setDesbordes(overflowReport().length), 1500);
    return () => clearInterval(id);
  }, []);

  const load = (id: string, ask = true) => {
    const f = FIXTURE_MAP[id];
    if (!f) return;
    if (ask && !window.confirm(`Cargar «${f.name}» sustituye la partida que estás jugando.\n\nAntes se guarda una copia y puedes volver a ella desde este panel.`)) return;
    setBusy(id);
    // un respiro para que se pinte el «cargando…» antes de generar la partida
    setTimeout(() => {
      const s = buildFixture(id);
      if (s && !game.loadFixture(id, s)) window.alert('No se pudo guardar la copia de seguridad. No se ha cargado nada.');
      setBusy(null);
    }, 30);
  };

  // En desarrollo, ?fixture=arenal carga directamente (sin preguntar) al abrir la página.
  useEffect(() => {
    if (!import.meta.env.DEV || autoLoaded) return;
    autoLoaded = true;
    const id = new URLSearchParams(location.search).get('fixture');
    if (id && FIXTURE_MAP[id]) load(id, false);
  }, []);

  if (!open) {
    return (
      <button
        data-debug-panel
        onClick={() => setOpen(true)}
        className="pixel fixed bottom-[76px] left-2 z-[60] rounded-[4px] border border-gold-2/60 bg-bg-2/95 px-2 py-1 text-[10px] text-gold shadow-lg md:bottom-3"
      >
        Debug{desbordes > 0 ? ` · ${desbordes}` : ''}
      </button>
    );
  }

  return (
    <div data-debug-panel className="fixed bottom-[76px] left-2 z-[60] w-[min(300px,calc(100vw-16px))] rounded-[7px] border border-gold-2/60 bg-bg-2/95 p-2.5 text-[12px] text-ink-2 shadow-xl shadow-black/50 md:bottom-3">
      <div className="flex items-center justify-between gap-2">
        <span className="pixel text-[11px] text-gold">Partidas de prueba</span>
        <button onClick={() => setOpen(false)} className="rounded-[3px] px-1.5 text-ink-3 hover:text-ink" aria-label="Plegar el panel de pruebas">
          —
        </button>
      </div>
      <div className="mt-2 space-y-1">
        {FIXTURES.map((f) => (
          <button
            key={f.id}
            disabled={!!busy}
            onClick={() => load(f.id)}
            className={`block w-full rounded-[5px] border px-2 py-1.5 text-left ${loaded === f.id ? 'border-gold-2 bg-gold-3/40' : 'border-line bg-surface-2 hover:border-line-2'}`}
          >
            <span className="font-semibold text-ink">{busy === f.id ? 'Preparando…' : f.name}</span>
            <span className="block text-[11px] leading-snug text-ink-3">{f.blurb}</span>
          </button>
        ))}
      </div>
      {loaded && (
        <button
          onClick={() => {
            if (!window.confirm('¿Volver a tu partida de verdad? La de prueba se pierde.')) return;
            if (!game.restoreBackup()) window.alert('No hay copia de tu partida guardada en este navegador.');
          }}
          className="mt-2 block w-full rounded-[5px] border border-olive-2 bg-olive-3/50 px-2 py-1.5 text-left font-semibold text-ink"
        >
          Volver a mi partida
        </button>
      )}
      <div className={`mt-2 text-[11px] ${desbordes ? 'text-bad' : 'text-ink-4'}`}>
        {desbordes ? `${desbordes} elementos se salen por los lados (detalle en la consola).` : 'Nada se sale por los lados.'}
      </div>
      <BancoSonidos />
    </div>
  );
}

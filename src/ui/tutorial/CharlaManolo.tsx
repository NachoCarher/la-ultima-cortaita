// La charla de Er Manolo que toque (ver charlas.ts), con el foco paso a paso.
import { useState } from 'react';
import { game } from '../../store/game';
import { useGame } from '../../store/useGame';
import { charlaId, charlaPendiente } from './charlas';
import { Foco } from './Foco';

export function Charlas() {
  const g = useGame();
  const c = charlaPendiente(g.state);
  const [paso, setPaso] = useState({ id: '', i: 0 });
  if (!c) return null;
  const i = paso.id === c.id ? paso.i : 0;
  const p = c.pasos[i];
  const ultimo = i === c.pasos.length - 1;
  const terminar = () => game.tipSeen(charlaId(c.id));
  return (
    <Foco
      key={`${c.id}-${i}`}
      bloquea
      sel={p.target}
      tab={p.tab}
      saltar={
        <button type="button" onClick={terminar} className="toque min-h-6 text-[11px] text-ink-4 underline-offset-2 hover:text-ink-2 hover:underline">
          Ya lo sé
        </button>
      }
    >
      {(via) => (
        <>
          <p className="font-semibold text-ink">{p.goal}</p>
          {!via && (
            <>
              <p className="mt-0.5 text-ink-3">{p.say(g.state)}</p>
              <button
                type="button"
                onClick={() => (ultimo ? terminar() : setPaso({ id: c.id, i: i + 1 }))}
                className="toque press press-3d pixel mt-2 rounded-[5px] border border-gold-2/70 bg-gold-3/60 px-3 py-1 text-[11px] text-gold"
              >
                {ultimo ? 'Entendido' : 'Sigue'}
              </button>
            </>
          )}
        </>
      )}
    </Foco>
  );
}

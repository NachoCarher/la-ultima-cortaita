import { useMemo } from 'react';
import { TICKER_BARRIO, TICKER_GENERIC, TICKER_RESENA } from '../../content/ticker';
import { useGame } from '../../store/useGame';

function shuffle<T>(arr: T[], seed: number) {
  const a = [...arr];
  let x = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    const j = x % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function Ticker() {
  const g = useGame();
  const barrio = g.state.barrio;
  const j = g.cal.j;
  // Se baraja una vez por jornada y barrio: el teletipo cambia sin marear.
  const lines = useMemo(() => {
    const local = TICKER_BARRIO[barrio] ?? [];
    const mixed = shuffle([...TICKER_GENERIC], j * 31 + barrio);
    const out: string[] = [];
    mixed.forEach((l, i) => {
      out.push(l);
      if (i % 3 === 1 && local.length) out.push(local[(i + j) % local.length]);
    });
    return out.slice(0, 18);
  }, [barrio, j]);
  // la última reseña de Vera abre el teletipo mientras dura lo que deja
  const r = g.state.empujones.resenaEfecto;
  const resena = r && g.state.time < r.hasta ? TICKER_RESENA[r.estrellas][g.state.empujones.resenas % TICKER_RESENA[r.estrellas].length] : null;
  const todas = resena ? [resena, ...lines] : lines;

  return (
    <div className="ticker-wrap relative flex min-w-0 flex-1 items-center overflow-hidden">
      <span className="pixel z-10 mr-3 shrink-0 rounded-[3px] bg-wood-2/70 px-1.5 py-[3px] text-[9px] uppercase tracking-wider text-beer">Teletipo</span>
      <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)]">
        <div className="ticker-track flex w-max gap-10 whitespace-nowrap text-[12px] text-ink-3">
          {[...todas, ...todas].map((l, i) => (
            <span key={i} className="flex items-center gap-10">
              {l}
              <span className="text-gold-2/60">◆</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

import { BARRIOS } from '../../content/barrios';
import { duration, fmt } from '../../engine/format';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { PressButton } from '../kit/PressButton';
import { useFocoDentro } from '../kit/useFocoDentro';

export function Ending({ onGoSolera }: { onGoSolera: () => void }) {
  const g = useGame();
  const s = g.state;
  const visible = s.ending.pending && !s.ending.seen;
  const panel = useFocoDentro<HTMLDivElement>(visible);
  if (!visible) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[3px] animate-fade-in">
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="final-titulo" className="card animate-rise w-[460px] outline-none max-w-full overflow-hidden shadow-2xl shadow-black/70">
        <div className="flex items-end justify-center gap-6 border-b border-line bg-bg-2 px-6 pb-4 pt-6">
          <PixelSprite name="pelayo" size={56} />
          <PixelSprite name="cortaita" size={40} className="mb-1" />
          <PixelSprite name="p_manolo" size={56} />
        </div>
        <div className="space-y-3 px-6 py-5 text-center">
          <div className="pixel text-[11px] uppercase tracking-[0.2em] text-gold">Sevilla liberada</div>
          <h2 id="final-titulo" className="text-[19px] font-semibold text-ink">La última cortaita</h2>
          <p className="text-[13px] leading-relaxed text-ink-2">{BARRIOS[10].liberatedText}</p>
          <p className="text-[12.5px] leading-relaxed text-ink-3">
            Er Manolo levanta la vista del periódico, asiente una vez y vuelve a su crucigrama. En Sevilla eso es una ovación.
          </p>
          <div className="mx-auto grid max-w-[340px] grid-cols-3 gap-2 pt-1 text-left">
            <div>
              <div className="text-[11px] text-ink-4">Ganado</div>
              <div className="num text-[13px] text-ink">{fmt(s.totalEarned)} €</div>
            </div>
            <div>
              <div className="text-[11px] text-ink-4">Clientes</div>
              <div className="num text-[13px] text-ink">{fmt(s.stats.customers)}</div>
            </div>
            <div>
              <div className="text-[11px] text-ink-4">Tiempo</div>
              <div className="num text-[13px] text-ink">{duration(s.stats.playTime)}</div>
            </div>
          </div>
          <p className="pt-1 text-[11.5px] text-ink-4">Pero Pelayo ha cerrado otra ronda de financiación. Cuando quieras, en Solera: “Brunchify contraataca”.</p>
        </div>
        <div className="flex justify-center gap-2 border-t border-line px-6 py-3">
          <PressButton variant="ghost" onPress={() => g.markEndingSeen()}>
            Quedarme en la barra
          </PressButton>
          <PressButton
            variant="gold"
            particles
            onPress={() => {
              g.markEndingSeen();
              onGoSolera();
            }}
          >
            Ver la nueva temporada
          </PressButton>
        </div>
      </div>
    </div>
  );
}

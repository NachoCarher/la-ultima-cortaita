// CÁM 2 · BRUNCHIFY: la escena de una vez en la que Brunchify echa la persiana al llegar al 100 % (#26).
import { useEffect, useRef, useState } from 'react';
import { BARRIOS } from '../content/barrios';
import { PixelSprite } from '../sprites/PixelSprite';
import { useGame } from '../store/useGame';
import { PressButton } from '../ui/kit/PressButton';
import { useFocoDentro } from '../ui/kit/useFocoDentro';
import { useMedia } from '../ui/kit/useMedia';
import { azulejoUrl } from './BarScene';

/** Lamas de la persiana metálica, con los tokens de la paleta. */
const LAMAS = 'repeating-linear-gradient(180deg, var(--color-ink-3) 0 5px, var(--color-ink-4) 5px 6px, var(--color-line-2) 6px 7px)';
const BAJA_MS = 2600;

export function Persiana() {
  const g = useGame();
  const s = g.state;
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const persiana = useRef<HTMLDivElement>(null);
  const [abajo, setAbajo] = useState(false);
  // va después del informe sin conexión y del final de El Salvador
  const visible = s.persiana !== null && !g.offlineReport && !(s.ending.pending && !s.ending.seen);

  const panel = useFocoDentro<HTMLDivElement>(visible);

  useEffect(() => {
    if (!visible) return;
    setAbajo(false);
    const el = persiana.current;
    if (!el || reduced) {
      setAbajo(true);
      return;
    }
    const a = el.animate(
      [{ height: '0%' }, { height: '38%', offset: 0.35 }, { height: '34%', offset: 0.45 }, { height: '100%' }],
      { duration: BAJA_MS, delay: 700, easing: 'cubic-bezier(.5,0,.75,1)', fill: 'both' },
    );
    a.onfinish = () => setAbajo(true);
    return () => a.cancel();
  }, [visible, reduced]);

  if (!visible || s.persiana === null) return null;
  const barrio = BARRIOS[s.persiana];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[3px] animate-fade-in outline-none" ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Brunchify cierra en ${barrio.name}`}>
      <div className="card animate-rise w-[420px] max-w-full overflow-hidden shadow-2xl shadow-black/70">
        <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-1.5">
          <div className="pixel flex min-w-0 items-center gap-2 text-[10px] uppercase tracking-[0.06em] text-ink-3">
            <span className="soft-blink inline-block h-[7px] w-[7px] rounded-full bg-bad" />
            <span className="text-ink-2">Cám 2</span>
            <span className="text-ink-4">·</span>
            <span className="truncate">Brunchify</span>
          </div>
          <span className="pixel truncate text-[10px] uppercase tracking-[0.06em] text-ink-3">{barrio.name}</span>
        </div>

        {/* la fachada de Brunchify, con el azulejo del barrio de fondo */}
        <div className="p-[6px]" style={{ backgroundImage: azulejoUrl(s.persiana), backgroundSize: '16px 16px', imageRendering: 'pixelated' }}>
          <div className="relative h-[176px] overflow-hidden border-2 border-bg bg-bg-2">
            {/* rótulo */}
            <div className="absolute inset-x-0 top-0 flex h-[34px] items-center justify-center gap-2 border-b-2 border-olive-2 bg-olive-3">
              <PixelSprite name="aguacate" size={20} />
              <span className="pixel text-[11px] uppercase tracking-[0.14em] text-foam">Brunchify</span>
            </div>
            {/* escaparate */}
            <div className="absolute inset-x-[18px] bottom-[14px] top-[44px] overflow-hidden border-2 border-olive-3 bg-surface-3">
              <div className="absolute bottom-0 left-[22%]">
                <PixelSprite name="pelayo" size={64} />
              </div>
              <div className="absolute bottom-[10px] right-[18%] flex gap-1 opacity-80">
                <PixelSprite name="aguacate" size={24} />
                <PixelSprite name="aguacate" size={24} />
              </div>
              {/* la persiana */}
              <div ref={persiana} className="absolute inset-x-0 top-0 border-b-2 border-bg" style={{ height: reduced ? '100%' : '0%', background: LAMAS }}>
                {abajo && (
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-3 animate-rise border-2 border-bg bg-foam px-2 py-1 text-center shadow-[0_2px_0_rgba(0,0,0,.45)]">
                    <div className="pixel text-[10px] uppercase leading-[14px] tracking-[0.08em] text-bad-2">Se traspasa</div>
                    <div className="text-[10px] leading-tight text-bg">Razón: aquí al lado</div>
                  </div>
                )}
              </div>
            </div>
            {/* acera */}
            <div className="absolute inset-x-0 bottom-0 h-[14px] bg-line" />
          </div>
        </div>

        <div className="space-y-2 px-5 py-4 text-center">
          <div className="pixel text-[11px] uppercase tracking-[0.2em] text-gold">100 % del barrio</div>
          <h2 className="text-[17px] font-semibold text-ink">Brunchify echa la persiana en {barrio.name}</h2>
          <p className="text-[12.5px] leading-relaxed text-ink-2">
            Pelayo se lleva el aguacate y la tote bag. Aquí ya no vuelven: la cuota se queda en el 100 % y se acabaron sus campañas en este barrio, hasta la próxima temporada.
          </p>
        </div>
        <div className="flex justify-center border-t border-line px-5 py-3">
          <PressButton variant="gold" particles onPress={() => g.verPersiana()}>
            A la barra
          </PressButton>
        </div>
      </div>
    </div>
  );
}

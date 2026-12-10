import { useEffect, useRef, useState } from 'react';
import { shareTitle, type ShareInfo } from '../../content/compartir';
import { game } from '../../store/game';
import { useGameEvent } from '../../store/useGame';
import { PressButton } from '../kit/PressButton';
import { Sheet } from '../kit/Sheet';
import { canShareImages, cardFile, drawShareCard, shareCard } from './card';

let opener: ((info: ShareInfo) => void) | null = null;

/** Abre la hoja con la tarjeta (la Libreta lo usa con el barrio actual). */
export function openShare(info: ShareInfo) {
  opener?.(info);
}

/** Lo que tarda en abrirse la hoja tras liberar un barrio: primero el confeti y el sello. */
const AFTER_CONFETTI = 1600;

/** Hoja con la tarjeta para compartir: sale sola al liberar un barrio y desde la Libreta. */
export function ShareSheet() {
  const [info, setInfo] = useState<ShareInfo | null>(null);
  const [img, setImg] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const file = useRef<File | null>(null);
  const pending = useRef(0);
  const share = canShareImages();

  useEffect(() => {
    opener = (i) => {
      setStatus('');
      setInfo(i);
    };
    return () => {
      opener = null;
      window.clearTimeout(pending.current);
    };
  }, []);

  useGameEvent((e) => {
    if (e.type !== 'liberated') return;
    window.clearTimeout(pending.current);
    pending.current = window.setTimeout(() => {
      // no tapa el final de la temporada ni el informe de ausencia
      if ((game.state.ending.pending && !game.state.ending.seen) || game.offlineReport) return;
      opener?.({ barrio: e.barrio, j: game.cal.j, liberated: true });
    }, AFTER_CONFETTI);
  });

  useEffect(() => {
    if (!info) return;
    let alive = true;
    setImg(null);
    file.current = null;
    drawShareCard(game.state, game.flows, game.cal, info).then(async (c) => {
      const f = await cardFile(c, info);
      if (!alive) return;
      file.current = f;
      setImg(c.toDataURL('image/png'));
    });
    return () => {
      alive = false;
    };
  }, [info]);

  if (!info) return null;
  const close = () => setInfo(null);
  return (
    <Sheet title={info.racha ? 'Mejor racha' : info.liberated ? 'Barrio liberado' : 'Compartir'} onClose={close}>
      <p className="mb-2.5 text-[12.5px] leading-snug text-ink-2">
        {info.racha
          ? 'Esa la tira mi padre. Mándasela a los tuyos:'
          : info.liberated
            ? 'Que se entere media Sevilla. Mándasela a los tuyos:'
            : 'Así va tu bar. Mándasela a los tuyos:'}
      </p>
      <div className="mx-auto aspect-square w-full max-w-[360px] overflow-hidden rounded-[6px] border border-line bg-bg-2">
        {img ? (
          <img src={img} alt={`Tarjeta de La Última Cortaita: ${shareTitle(info)}`} className="block h-full w-full" style={{ imageRendering: 'pixelated' }} />
        ) : (
          <div className="grid h-full place-items-center text-[12px] text-ink-3">Pintando la tarjeta…</div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        <PressButton variant="ghost" onPress={close}>
          Ahora no
        </PressButton>
        <PressButton
          variant="gold"
          disabled={!img}
          onPress={() => {
            if (!file.current) return false;
            void shareCard(file.current, info).then((r) => {
              if (r === 'shared') close();
              else if (r === 'downloadedCopied') setStatus('Imagen descargada. El texto con el enlace va copiado: pégalo junto a la foto.');
              else if (r === 'downloaded') setStatus('Imagen descargada.');
            });
          }}
        >
          {share ? 'Compartir' : 'Descargar imagen'}
        </PressButton>
      </div>
      <p aria-live="polite" className="mt-2 min-h-[1lh] text-right text-[11.5px] text-ink-3">
        {status}
      </p>
    </Sheet>
  );
}

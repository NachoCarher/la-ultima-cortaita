import { BARRIOS } from '../../content/barrios';
import { applyUpdate, installHowTo, IOS_SAVE_NOTE, isIOS, isStandalone, promptInstall, usePwa } from '../../pwa/register';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { TOUCH } from '../kit/touch';
import { PressButton } from '../kit/PressButton';

/** Marca en `uiSeen`: el aviso de instalar ya se enseñó (sale una sola vez). */
const INSTALL_SEEN = 'pwa-install';
/** Tras liberar Triana el jugador ya está enganchado: es cuando se le sugiere instalar. */
const TRIANA = BARRIOS.findIndex((b) => b.id === 'triana');

/** Avisos de la app instalable: versión nueva lista y, una sola vez, cómo instalarla. */
export function AppNotices() {
  const g = useGame();
  const pwa = usePwa();
  const s = g.state;
  // solo en el móvil, si no la tiene ya instalada, y sin tapar el informe de ausencia
  const suggestInstall = TOUCH && !isStandalone() && !!s.liberated[TRIANA] && !s.uiSeen.includes(INSTALL_SEEN) && !g.offlineReport;
  const seen = () => g.markSeen(INSTALL_SEEN);

  // la región viva está siempre montada para que el lector de pantalla anuncie lo que aparezca dentro
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-3 top-[calc(env(safe-area-inset-top)+72px)] z-50 mx-auto flex max-w-[420px] flex-col gap-2">
      {pwa.updateReady && (
        <div className="card animate-rise pointer-events-auto flex items-center gap-2.5 border-gold-2/60 px-3 py-2.5 shadow-2xl shadow-black/50">
          <PixelSprite name="logo" size={24} />
          <div className="min-w-0 flex-1 text-[12.5px] font-semibold text-ink">Hay versión nueva del bar</div>
          <PressButton variant="gold" onPress={applyUpdate}>
            Actualizar
          </PressButton>
        </div>
      )}
      {suggestInstall && (
        <div className="card animate-rise pointer-events-auto flex items-start gap-2.5 border-olive-2/70 px-3 py-2.5 shadow-2xl shadow-black/50">
          <div className="rounded-[4px] border border-line bg-surface-2 p-0.5">
            <PixelSprite name="p_manolo" size={32} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12.5px] font-semibold text-ink">Er Manolo: «Llévate el bar en el bolsillo»</div>
            <p className="text-[11.5px] leading-snug text-ink-3">Instálalo como una app: se abre a pantalla completa y funciona sin cobertura. {pwa.canPrompt ? '' : installHowTo()}</p>
            {isIOS() && <p className="mt-1 text-[11.5px] leading-snug text-ink-3">{IOS_SAVE_NOTE}</p>}
            <div className="mt-1.5 flex gap-2">
              {pwa.canPrompt && (
                <PressButton variant="olive" onPress={() => void promptInstall().finally(seen)}>
                  Instalar
                </PressButton>
              )}
              <PressButton variant="ghost" onPress={seen}>
                {pwa.canPrompt ? 'Ahora no' : 'Entendido'}
              </PressButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

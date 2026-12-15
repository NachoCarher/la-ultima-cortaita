import { BARRIOS } from '../../content/barrios';
import { fmt, mult, pct } from '../../engine/format';
import { SOLERA_POR_PUNTO, soleraMult, soleraMultAntigua } from '../../engine/solera';
import { applyUpdate, installHowTo, IOS_SAVE_NOTE, isIOS, isStandalone, promptInstall, usePwa } from '../../pwa/register';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { TOUCH } from '../kit/touch';
import { PressButton } from '../kit/PressButton';
import { setAudioPrefs, useAudioPrefs } from '../../audio/prefs';
import { encenderSonido } from '../kit/Altavoz';
import { useTirada } from '../panels/tirada';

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
  // el sonido, una vez por aparato: tras la primera cortaita que tira (ya fuera del tutorial), con la ventana cerrada
  const audio = useAudioPrefs();
  const tirada = useTirada();
  const ofrecerSonido = !audio.sonido && !audio.ofrecido && s.tutorial.done && tirada.n > 0 && tirada.fase === 'quieto' && !g.offlineReport;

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
      {s.soleraConvertida && (
        <div className="card animate-rise pointer-events-auto flex items-start gap-2.5 border-gold-2/60 px-3 py-2.5 shadow-2xl shadow-black/50">
          <div className="rounded-[4px] border border-line bg-surface-2 p-0.5">
            <PixelSprite name="p_manolo" size={32} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12.5px] font-semibold text-ink">Er Manolo: «Te he trasegado la Solera»</div>
            <p className="text-[11.5px] leading-snug text-ink-3">
              Ahora cada punto pesa más: suma un {pct(SOLERA_POR_PUNTO, 2)} a los ingresos, compuesto. Tus <span className="num text-ink-2">{fmt(s.soleraConvertida.antes)}</span> de Solera
              son ahora <span className="num text-gold">{fmt(s.soleraConvertida.despues)}</span>: ingresos {mult(soleraMult(s.soleraConvertida.despues))}, antes{' '}
              {mult(soleraMultAntigua(s.soleraConvertida.antes))}. Brunchify también viene más fuerte, así que estás donde estabas. Las criaderas que tenías se quedan.
            </p>
            <div className="mt-1.5 flex gap-2">
              <PressButton variant="ghost" onPress={() => g.cerrarSoleraConvertida()}>
                Entendido
              </PressButton>
            </div>
          </div>
        </div>
      )}
      {ofrecerSonido && (
        <div className="card animate-rise pointer-events-auto flex items-start gap-2.5 border-gold-2/60 px-3 py-2.5 shadow-2xl shadow-black/50">
          <div className="rounded-[4px] border border-line bg-surface-2 p-0.5">
            <PixelSprite name="p_manolo" size={32} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12.5px] font-semibold text-ink">Er Manolo: «¿Le pongo sonío a la barra?»</div>
            <p className="text-[11.5px] leading-snug text-ink-3">
              El chorro del grifo, la guitarra cuando la clavas, las propinas, los vasos al suelo… Si estás en la oficina, mejor no. Lo tienes siempre en el altavoz de arriba.
            </p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <PressButton variant="gold" onPress={() => encenderSonido()}>
                Ponle sonío
              </PressButton>
              <PressButton variant="ghost" onPress={() => setAudioPrefs({ ofrecido: true })}>
                Mejor no, que estoy currando
              </PressButton>
            </div>
          </div>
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

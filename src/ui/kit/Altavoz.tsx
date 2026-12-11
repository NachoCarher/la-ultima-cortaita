// El altavoz de la cabecera: enciende o calla el sonido al momento. Por defecto, callado.
import { despertarAudio } from '../../audio/motor';
import { setAudioPrefs, useAudioPrefs } from '../../audio/prefs';
import { efecto } from '../../audio/sintes';

/** Enciende el sonido desde un gesto, con su rasgueo de bienvenida. */
export function encenderSonido() {
  setAudioPrefs({ sonido: true, ofrecido: true });
  despertarAudio();
  efecto('ole');
}

/** El altavoz en píxeles (rejilla de 10×8): con ondas si suena, con una equis si no. */
function Icono({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 10 8" width="12" height="10" className="-mt-px" aria-hidden shapeRendering="crispEdges" fill="currentColor">
      <rect x="0" y="3" width="2" height="2" />
      <rect x="2" y="2" width="1" height="4" />
      <rect x="3" y="1" width="1" height="6" />
      <rect x="4" y="0" width="1" height="8" />
      {on ? (
        <>
          <rect x="6" y="3" width="1" height="2" />
          <rect x="7" y="2" width="1" height="1" />
          <rect x="7" y="5" width="1" height="1" />
          <rect x="8" y="1" width="1" height="1" />
          <rect x="8" y="6" width="1" height="1" />
          <rect x="9" y="2" width="1" height="4" />
        </>
      ) : (
        <>
          <rect x="6" y="2" width="1" height="1" />
          <rect x="7" y="3" width="1" height="2" />
          <rect x="8" y="2" width="1" height="1" />
          <rect x="6" y="5" width="1" height="1" />
          <rect x="8" y="5" width="1" height="1" />
        </>
      )}
    </svg>
  );
}

/** Chapita como las de «Nivel» y «Libreta»: dorada si suena, apagada si no. Con más zona de toque de la que se ve. */
export function Altavoz() {
  const p = useAudioPrefs();
  const txt = p.sonido ? 'Quitar el sonido' : 'Poner sonido';
  return (
    <button
      type="button"
      aria-pressed={p.sonido}
      aria-label={txt}
      title={txt}
      onClick={() => (p.sonido ? setAudioPrefs({ sonido: false, ofrecido: true }) : encenderSonido())}
      className={`press pixel relative inline-flex h-[18px] shrink-0 items-center gap-1 whitespace-nowrap rounded-[3px] border px-1.5 pt-px text-[10px] leading-none transition-colors after:absolute after:-inset-x-1.5 after:-inset-y-2.5 after:content-[''] ${
        p.sonido ? 'border-gold-2/50 bg-gold-3/40 text-gold' : 'border-line-2 bg-surface-2/70 text-ink-3 hover:text-ink-2'
      }`}
    >
      <Icono on={p.sonido} />
      <span className="hidden sm:inline">{p.sonido ? 'Sonido' : 'Mudo'}</span>
    </button>
  );
}

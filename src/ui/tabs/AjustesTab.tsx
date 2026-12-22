import { useState } from 'react';
import { SHARE_TO_WIN } from '../../engine/economy';
import { pct } from '../../engine/format';
import { SOLERA_POR_PUNTO } from '../../engine/solera';
import { offlineCap } from '../../engine/offline';
import { useGame } from '../../store/useGame';
import { PressButton } from '../kit/PressButton';
import { Card } from '../kit/Primitives';
import { RACHA_PASO, RACHA_TOPE, RACHA_TOPE_LOGRO, TIP_MULT } from '../../engine/pour';
import { NOVEDADES } from '../../content/novedades';
import { NOVEDADES_ID, VERSION } from '../version';
import { aparatoActual, urlAviso, type TipoAviso } from '../fallo';
import { setAudioPrefs, useAudioPrefs } from '../../audio/prefs';
import { efecto } from '../../audio/sintes';
import { puedeVibrar, vibrar } from '../../audio/vibra';
import { encenderSonido } from '../kit/Altavoz';
import { installHowTo, IOS_SAVE_NOTE, isIOS, isStandalone, promptInstall, usePwa } from '../../pwa/register';

const fmtMult = (x: number) => x.toString().replace('.', ',');

export function AjustesTab() {
  const g = useGame();
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [armed, setArmed] = useState(false);

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @3xl:grid-cols-2">
        <Card title="Guardar y cargar">
          <p className="text-[12px] text-ink-3">
            La partida se guarda sola en este navegador cada pocos segundos. Si quieres llevártela a otro ordenador (o no fiarte del navegador), copia el código.
          </p>
          <div className="mt-2 flex gap-2">
            <PressButton
              onPress={() => {
                const c = g.exportCode();
                setCode(c);
                navigator.clipboard?.writeText(c).then(
                  () => setMsg({ ok: true, text: 'Código copiado al portapapeles.' }),
                  () => setMsg({ ok: true, text: 'Código generado. Cópialo del cuadro.' }),
                );
                return true;
              }}
            >
              Exportar partida
            </PressButton>
            <PressButton
              variant="olive"
              onPress={() => {
                try {
                  g.importCode(code);
                  setMsg({ ok: true, text: 'Partida cargada. De vuelta a la barra.' });
                  return true;
                } catch (e) {
                  setMsg({ ok: false, text: (e as Error).message || 'Código no válido.' });
                  return false;
                }
              }}
              disabled={!code.trim()}
            >
              Importar
            </PressButton>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-label="Código de la partida"
            placeholder="Pega aquí un código LUC1:…"
            className="mt-2 h-[84px] w-full resize-none rounded-[5px] border border-line bg-bg-2 p-2 font-mono text-[11px] text-ink-2 outline-none focus:border-olive-2"
            spellCheck={false}
          />
          {msg && <p className={`mt-1 text-[11.5px] ${msg.ok ? 'text-olive' : 'text-bad'}`}>{msg.text}</p>}
        </Card>
        <div className="space-y-3">
          <SonidoCard />
          <InstallCard />
          <Card title="Cómo se juega">
            <ul className="space-y-1.5 text-[12px] leading-snug text-ink-2">
              <li>· El bar factura solo. Tú decides en qué se invierte. El «+… €/s» verde de cada botón es el beneficio extra que deja cada segundo.</li>
              <li>· Mira el Cuello de botella (aforo, barra, cocina, sala o falta de gente) y mejora eso.</li>
              <li>· Cada cortaita que tiras a mano deja un dinerillo. Las de libro, más, y seguidas hacen racha (solo las tuyas: el grifo automático no cuenta): +{pct(RACHA_PASO)} de ingresos cada una durante un minuto (hasta +{pct(RACHA_TOPE)}, o +{pct(RACHA_TOPE_LOGRO)} con el logro «El grifo es tuyo»). Después se desliza por la barra: frenada justo delante del cliente deja propina (×{fmtMult(TIP_MULT)}); si te pasas, se cae, no cobras y se acaba la racha.</li>
              <li>· Tu cuota es lo que facturas (ajustado por tu reputación) frente a lo que factura Brunchify. Al {pct(SHARE_TO_WIN)}, se va del barrio y queda liberado. Arriba, en «Contra Brunchify», ves cuánto te falta facturar.</li>
              <li>· Traspasa (pestaña Solera) para criar Solera: cada punto multiplica los ingresos un {pct(SOLERA_POR_PUNTO, 2)} más, para siempre. Si el barrio está liberado, abres en el siguiente; si no, en el mismo.</li>
              <li>· Con la pestaña cerrada el bar sigue abierto hasta {Math.round(offlineCap(g.state) / 3600)} h.</li>
              <li>· Cifras a la española: M = millón, mil M = mil millones, B = billón (un millón de millones), T = trillón.</li>
            </ul>
          </Card>
          <AvisoCard />
          <NovedadesCard />
          <Card title="Tutorial">
            <p className="text-[12px] text-ink-3">Er Manolo te vuelve a contar lo básico desde el principio, sin tocar tu partida.</p>
            <PressButton variant="gold" className="mt-2" onPress={() => { g.tutorialRestart(); return true; }}>
              Repetir tutorial
            </PressButton>
          </Card>
          <Card title="Empezar de cero">
            <p className="text-[12px] text-ink-3">Borra la partida de este navegador. No hay vuelta atrás (salvo que tengas un código exportado).</p>
            <PressButton
              variant="danger"
              className="mt-2"
              onPress={() => {
                if (!armed) {
                  setArmed(true);
                  setTimeout(() => setArmed(false), 4000);
                  return;
                }
                g.reset();
                setArmed(false);
                return true;
              }}
            >
              {armed ? '¿Seguro? Pulsa otra vez' : 'Borrar partida'}
            </PressButton>
          </Card>
          <p className="px-1 text-[11px] leading-snug text-ink-4">
            La Última Cortaita · TabernaOS v{VERSION}. Cualquier parecido con cervezas, cafés, equipos o startups reales es pura guasa. Sale de fábrica callado, que aquí se viene a trabajar: el sonido, en el altavoz de arriba.
          </p>
        </div>
      </div>
    </div>
  );
}

/** Un deslizador de volumen del sonido (0–100 %), apagado si el sonido no está puesto. */
function Volumen({ nombre, valor, activo, onCambio, onSuelta }: { nombre: string; valor: number; activo: boolean; onCambio: (v: number) => void; onSuelta?: () => void }) {
  return (
    <label className={`flex items-center gap-2 text-[12px] ${activo ? 'text-ink-2' : 'text-ink-4'}`}>
      <span className="w-[62px] shrink-0">{nombre}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={Math.round(valor * 100)}
        disabled={!activo}
        onChange={(e) => onCambio(Number(e.target.value) / 100)}
        onPointerUp={onSuelta}
        onKeyUp={onSuelta}
        className="h-6 min-w-0 pointer-coarse:h-11 flex-1 accent-gold disabled:opacity-40"
        aria-label={`Volumen de ${nombre.toLowerCase()}`}
      />
      <span className="num w-[44px] shrink-0 whitespace-nowrap text-right">{Math.round(valor * 100)} %</span>
    </label>
  );
}

/** El sonido: encenderlo o callarlo y los volúmenes de efectos, ambiente y música. Es de este aparato, no de la partida. */
function SonidoCard() {
  const p = useAudioPrefs();
  return (
    <Card title="Sonido">
      <p className="text-[12px] text-ink-3">
        El chorro del grifo, la guitarra cuando la clavas, las propinas y los vasos al suelo; de fondo, el murmullo de la barra (más gente cuanta más cuota) y la música de cada franja, que cambia cuando Brunchify saca campaña. El ambiente y la música se descargan solo si los tienes puestos. Se guarda en este aparato: no viaja con el código de la partida. En el iPhone respeta el botón de silencio.
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <PressButton variant={p.sonido ? 'ghost' : 'gold'} onPress={() => (p.sonido ? setAudioPrefs({ sonido: false, ofrecido: true }) : encenderSonido())}>
          {p.sonido ? 'Quitar el sonido' : 'Poner sonido'}
        </PressButton>
        <div className="flex min-w-0 flex-1 basis-[260px] flex-col gap-1">
          {/* al soltar los efectos, una muestra del volumen; el ambiente y la música ya se oyen */}
          <Volumen nombre="Efectos" valor={p.efectos} activo={p.sonido} onCambio={(v) => setAudioPrefs({ efectos: v })} onSuelta={() => efecto('compra')} />
          <Volumen nombre="Ambiente" valor={p.ambiente} activo={p.sonido} onCambio={(v) => setAudioPrefs({ ambiente: v })} />
          <Volumen nombre="Música" valor={p.musica} activo={p.sonido} onCambio={(v) => setAudioPrefs({ musica: v })} />
        </div>
      </div>
      <label className={`mt-2 flex items-center gap-2 text-[12px] ${puedeVibrar() ? 'text-ink-2' : 'text-ink-4'}`}>
        <input
          type="checkbox"
          checked={p.vibrar && puedeVibrar()}
          disabled={!puedeVibrar()}
          onChange={(e) => {
            setAudioPrefs({ vibrar: e.target.checked });
            if (e.target.checked) vibrar('campanilla');
          }}
          className="h-4 w-4 accent-gold"
        />
        <span>
          Vibración{' '}
          <span className="text-ink-4">
            {puedeVibrar()
              ? '· un toque al clavarla, al romper un vaso y en los hitos. Va aparte del sonido: no se oye en la oficina.'
              : '· este navegador no vibra (en el iPhone, Safari no lo permite).'}
          </span>
        </span>
      </label>
    </Card>
  );
}

/** Cómo instalar el juego como una app, y el aviso de que en iPhone la app guarda su propia partida. */
function InstallCard() {
  const pwa = usePwa();
  if (isStandalone()) {
    return (
      <Card title="App instalada">
        <p className="text-[12px] text-ink-3">Ya la tienes en la pantalla de inicio: se abre a pantalla completa y funciona sin cobertura.</p>
        {isIOS() && (
          <p className="mt-1.5 text-[12px] text-ink-3">
            <b className="text-ink-2">¿Venías jugando en Safari?</b> Allí, exporta la partida en Ajustes y pega aquí el código, en «Guardar y cargar».
          </p>
        )}
      </Card>
    );
  }
  return (
    <Card title="Instalar en el móvil">
      <p className="text-[12px] text-ink-3">Se abre como una app, a pantalla completa, y funciona sin cobertura. {pwa.canPrompt ? '' : installHowTo()}</p>
      {isIOS() && (
        <p className="mt-1.5 text-[12px] text-ink-3">
          <b className="text-ink-2">Ojo:</b> {IOS_SAVE_NOTE}
        </p>
      )}
      {pwa.canPrompt && (
        <PressButton variant="olive" className="mt-2" onPress={() => void promptInstall()}>
          Instalar
        </PressButton>
      )}
    </Card>
  );
}

/** «Avisar de un fallo o dar ideas»: abre una issue de GitHub ya rellena con los datos de la partida. */
function AvisoCard() {
  const g = useGame();
  const abrir = (tipo: TipoAviso) => {
    window.open(urlAviso(tipo, g.state, aparatoActual()), '_blank', 'noopener');
    return true;
  };
  return (
    <div data-tuto="aviso-fallo">
      <Card title="Avisar de un fallo o dar ideas">
        <p className="text-[12px] text-ink-3">
          Se abre GitHub con una nota ya empezada: la versión, el barrio, la temporada y el tamaño de la pantalla. Nada personal. Hace falta cuenta de GitHub.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <PressButton onPress={() => abrir('fallo')}>Avisar de un fallo</PressButton>
          <PressButton variant="olive" onPress={() => abrir('idea')}>
            Dar una idea
          </PressButton>
        </div>
      </Card>
    </div>
  );
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/** «2026-12-10» → «10 de diciembre». */
const fechaCorta = (f: string) => {
  const [, m, d] = f.split('-').map(Number);
  return `${d} de ${MESES[m - 1]}`;
};

/** Lo nuevo de las últimas versiones, en palabras de jugador (el registro completo está en CHANGELOG.md). */
function NovedadesCard() {
  const [todas, setTodas] = useState(false);
  const lista = todas ? NOVEDADES : NOVEDADES.slice(0, 2);
  return (
    <Card id={NOVEDADES_ID} title="Novedades" right={<span className="num text-[11px] text-ink-3">v{VERSION}</span>}>
      <ul className="space-y-2.5">
        {lista.map((n) => (
          <li key={n.version}>
            <div className="text-[11.5px] text-gold">
              <span className="num font-semibold">v{n.version}</span> <span className="text-ink-4">· {fechaCorta(n.fecha)}</span>
            </div>
            <ul className="mt-0.5 space-y-1 text-[12px] leading-snug text-ink-2">
              {n.cambios.map((c) => (
                <li key={c}>· {c}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      {NOVEDADES.length > 2 && (
        <button type="button" onClick={() => setTodas((x) => !x)} className="toque mt-2 min-h-6 text-[11.5px] text-ink-3 underline-offset-2 hover:text-gold hover:underline">
          {todas ? 'Ver menos' : 'Ver versiones anteriores'}
        </button>
      )}
    </Card>
  );
}

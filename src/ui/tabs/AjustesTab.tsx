import { useState } from 'react';
import { SHARE_TO_WIN } from '../../engine/economy';
import { pct } from '../../engine/format';
import { SOLERA_POR_PUNTO } from '../../engine/solera';
import { offlineCap } from '../../engine/offline';
import { DE_LIBRO_PARA_VASO } from '../../engine/pour';
import { useGame } from '../../store/useGame';
import { PressButton } from '../kit/PressButton';
import { Card } from '../kit/Primitives';
import { installHowTo, IOS_SAVE_NOTE, isIOS, isStandalone, promptInstall, usePwa } from '../../pwa/register';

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
            placeholder="Pega aquí un código LUC1:…"
            className="mt-2 h-[84px] w-full resize-none rounded-[5px] border border-line bg-bg-2 p-2 font-mono text-[11px] text-ink-2 outline-none focus:border-olive-2"
            spellCheck={false}
          />
          {msg && <p className={`mt-1 text-[11.5px] ${msg.ok ? 'text-olive' : 'text-bad'}`}>{msg.text}</p>}
        </Card>
        <div className="space-y-3">
          <InstallCard />
          <Card title="Cómo se juega">
            <ul className="space-y-1.5 text-[12px] leading-snug text-ink-2">
              <li>· El bar factura solo. Tú decides en qué se invierte. El «+… €/s» verde de cada botón es el beneficio extra que deja cada segundo.</li>
              <li>· Mira el Cuello de botella (aforo, barra, cocina, sala o falta de gente) y mejora eso.</li>
              <li>· Cada cortaita que tiras a mano deja un dinerillo. Las de libro, más, y seguidas hacen racha: +1 % de ingresos cada una durante un minuto (hasta +25 %).</li>
              <li>· Tu cuota es lo que facturas (ajustado por tu reputación) frente a lo que factura Brunchify. Al {pct(SHARE_TO_WIN)}, se va del barrio y queda liberado. Arriba, en «Contra Brunchify», ves cuánto te falta facturar.</li>
              <li>· Traspasa (pestaña Solera) para criar Solera: cada punto multiplica los ingresos un {pct(SOLERA_POR_PUNTO, 2)} más, para siempre. Si el barrio está liberado, abres en el siguiente; si no, en el mismo.</li>
              <li>· Con la pestaña cerrada el bar sigue abierto hasta {Math.round(offlineCap(g.state) / 3600)} h.</li>
              <li>· Cifras a la española: M = millón, mil M = mil millones, B = billón (un millón de millones), T = trillón.</li>
            </ul>
          </Card>
          <Card title="El grifo">
            <label className="flex cursor-pointer items-start gap-2 text-[12px] text-ink-2">
              <input type="checkbox" className="mt-0.5 accent-[var(--color-gold)]" checked={g.state.settings.botonGrifo} onChange={() => g.toggleBotonGrifo()} />
              <span>
                Botón «Mantén pa’ tirar» siempre a la vista.
                <span className="block text-ink-3">Tras {DE_LIBRO_PARA_VASO} cortaitas de libro se quita y se tira manteniendo pulsado el vaso.</span>
              </span>
            </label>
          </Card>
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
            La Última Cortaita · TabernaOS v1.0. Cualquier parecido con cervezas, cafés, equipos o startups reales es pura guasa. Sin sonido a propósito: aquí se viene a trabajar.
          </p>
        </div>
      </div>
    </div>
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

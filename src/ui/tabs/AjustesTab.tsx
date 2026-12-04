import { useState } from 'react';
import { offlineCap } from '../../engine/offline';
import { useGame } from '../../store/useGame';
import { PressButton } from '../kit/PressButton';
import { Card } from '../kit/Primitives';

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
                  setMsg({ ok: true, text: 'Partida cargada. Bienvenido de vuelta a la barra.' });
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
          <Card title="Cómo se juega">
            <ul className="space-y-1.5 text-[12px] leading-snug text-ink-2">
              <li>· El bar factura solo. Tú decides en qué se invierte.</li>
              <li>· Mira qué te limita (aforo, barra, cocina, sala o clientela) y mejora eso.</li>
              <li>· Tira cortaitas de libro para un empujón y una racha de bonus.</li>
              <li>· Llega al 51 % de cuota y Brunchify se va del barrio.</li>
              <li>· Traspasa para criar Solera. Si el barrio ya es tuyo, abres en el siguiente.</li>
              <li>· Con la pestaña cerrada el bar sigue abierto hasta {Math.round(offlineCap(g.state) / 3600)} h.</li>
            </ul>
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

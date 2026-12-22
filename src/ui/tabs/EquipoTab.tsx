import { useState } from 'react';
import { BARRIOS } from '../../content/barrios';
import { CATEGORY_LABEL } from '../../content/upgrades';
import { AUTO_CATS, nombreCompra, type AutoCat } from '../../engine/autobuy';
import { duration, durationCorta, fmt, money } from '../../engine/format';
import { game } from '../../store/game';
import { useGame } from '../../store/useGame';
import { Card } from '../kit/Primitives';
import { PixelSprite } from '../../sprites/PixelSprite';
import { BuyAmount } from './BarraTab';
import { visibleUpgrades } from './visibleUpgrades';
import { UpgradeRow } from './UpgradeRow';
import { hasEncargado } from '../../engine/util';

const AUTO_LABEL: Record<AutoCat, string> = { ...CATEGORY_LABEL, recetas: 'Recetas y carta' };

export function EquipoTab() {
  const g = useGame();
  const s = g.state;
  const staff = visibleUpgrades('equipo', s);
  const auto = visibleUpgrades('automatizacion', s);
  const enc = hasEncargado(s);
  const todas = AUTO_CATS.every((c) => s.settings.autobuy[c]);
  return (
    <div className="@container">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[12px] text-ink-3">Cocineros, camarero de barra, automatización y el encargado, que compra por ti, mires o no. Los camareros de sala están en Mejoras.</p>
        <BuyAmount />
      </div>
      <div className="grid grid-cols-1 gap-3 @3xl:grid-cols-2">
        <Card title="Personal" bodyClass="p-1.5" skin="pizarra">
          {staff.ids.map((id) => (
            <UpgradeRow key={id} id={id} />
          ))}
          {staff.hidden > 0 && <div className="px-2 pb-1.5 pt-1 text-[11.5px] text-ink-4">Más contrataciones cuando crezca el negocio: quedan {staff.hidden}.</div>}
        </Card>
        <div className="space-y-3">
          <Card title="Automatización" bodyClass="p-1.5" skin="pizarra">
            {auto.ids.map((id) => (
              <UpgradeRow key={id} id={id} />
            ))}
            {auto.hidden > 0 && <div className="px-2 pb-1.5 pt-1 text-[11.5px] text-ink-4">Más automatización más adelante: quedan {auto.hidden}.</div>}
          </Card>
          <div data-tuto="ordenes">
          <Card
            title={
              <>
                <PixelSprite name="encargado" size={16} /> Órdenes al encargado
              </>
            }
          >
            {enc ? (
              <>
                <div className="mb-2 flex items-start justify-between gap-2">
                  <p className="text-[11.5px] text-ink-3">Marca qué secciones puede comprar; lo que no marques no lo toca. Compra cada poco: primero lo que antes se paga solo y, si lo bueno aún es caro, espera a juntar.</p>
                  <button
                    type="button"
                    onClick={() => g.setAutobuyTodas(!todas)}
                    className="toque press shrink-0 whitespace-nowrap rounded-[5px] border border-line-2 px-2 py-1 text-[11px] text-ink-2 hover:text-ink"
                  >
                    {todas ? 'Desmarcar todo' : 'Marcar todo'}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5 @lg:grid-cols-3">
                  {AUTO_CATS.map((c) => {
                    const on = !!s.settings.autobuy[c];
                    return (
                      <button
                        key={c}
                        aria-pressed={on}
                        onClick={() => g.toggleAutobuy(c)}
                        className={`toque press flex items-center gap-2 rounded-[5px] border px-2 py-1.5 text-left text-[12px] ${on ? 'border-olive-2 bg-olive-3/40 text-ink' : 'border-line text-ink-3 hover:text-ink-2'}`}
                      >
                        <span className={`h-[8px] w-[8px] rounded-[1px] ${on ? 'bg-olive' : 'bg-line-2'}`} />
                        {AUTO_LABEL[c]}
                      </button>
                    );
                  })}
                </div>
                <EstadoEncargado />
              </>
            ) : (
              <p className="text-[11.5px] text-ink-3">Contrata un encargado (Automatización) y podrás dejar el bar en sus manos mientras trabajas.</p>
            )}
          </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Qué está haciendo el Encargado: su última compra y para qué ahorra. Si no, parece que no hace nada. */
function EstadoEncargado() {
  const g = useGame();
  const s = g.state;
  const { meta, profit } = game.encargado;
  const marcadas = AUTO_CATS.some((c) => s.settings.autobuy[c]);
  const ultima = s.encargadoLog.compras.at(-1);
  const falta = meta ? meta.cost - s.cash : 0;
  return (
    <div className="mt-2 space-y-0.5 border-t border-line pt-2 text-[11.5px] leading-snug text-ink-3">
      {!marcadas && <p className="text-bad">Sin órdenes no compra nada: marca alguna sección.</p>}
      <p>
        {ultima ? (
          <>
            Última compra: <span className="text-ink-2">{nombreCompra(ultima)}</span>, hace {duration(s.runTime - ultima.t)}.
          </>
        ) : (
          `Aún no ha comprado nada en ${BARRIOS[s.barrio].name}.`
        )}
      </p>
      {marcadas && meta && falta > 0 && (
        <p>
          Ahorra para <span className="text-ink-2">{nombreCompra(meta)}</span> ({money(meta.cost)})
          {profit > 0 ? <>: faltan unos {duration(falta / profit)}.</> : '.'} Le compensa más esperar que gastar en algo más barato.
        </p>
      )}
      <HistorialEncargado />
    </div>
  );
}

/** Cuántas compras se ven sin desplegar el historial. */
const HISTORIAL_PLEGADO = 5;

/** Lo que ha comprado el Encargado en este barrio, de lo más nuevo a lo más viejo. */
function HistorialEncargado() {
  const s = useGame().state;
  const [todo, setTodo] = useState(false);
  const log = s.encargadoLog;
  if (!log.compras.length) return null;
  const compras = [...log.compras].reverse();
  const vistas = todo ? compras : compras.slice(0, HISTORIAL_PLEGADO);
  return (
    <div className="pt-1.5">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="pixel text-[9px] uppercase tracking-wide text-ink-4">Historial en {BARRIOS[s.barrio].name}</span>
        <span className="num shrink-0 text-[10.5px] text-ink-4">
          {fmt(log.total)} {log.total === 1 ? 'compra' : 'compras'} · {money(log.gastado)}
        </span>
      </div>
      <ul className="space-y-0.5">
        {vistas.map((c) => (
          <li key={`${c.t}-${c.kind}-${c.id}`} className="flex items-baseline gap-2">
            <span className="min-w-0 flex-1 truncate text-ink-2">{nombreCompra(c)}</span>
            <span className="num shrink-0 text-ink-3">{money(c.coste)}</span>
            <span className="num w-[3.6rem] shrink-0 text-right text-ink-4">hace {durationCorta(s.runTime - c.t)}</span>
          </li>
        ))}
      </ul>
      {compras.length > HISTORIAL_PLEGADO && (
        <button type="button" onClick={() => setTodo(!todo)} className="toque press mt-1 min-h-6 text-[11px] text-gold hover:text-ink">
          {todo ? 'Ver menos' : `Ver las ${compras.length} últimas`}
        </button>
      )}
    </div>
  );
}

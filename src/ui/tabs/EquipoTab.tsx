import { CATEGORY_LABEL } from '../../content/upgrades';
import { AUTO_CATS, type AutoCat } from '../../engine/autobuy';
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
                    className="press shrink-0 whitespace-nowrap rounded-[5px] border border-line-2 px-2 py-1 text-[11px] text-ink-2 hover:text-ink"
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
                        onClick={() => g.toggleAutobuy(c)}
                        className={`press flex items-center gap-2 rounded-[5px] border px-2 py-1.5 text-left text-[12px] ${on ? 'border-olive-2 bg-olive-3/40 text-ink' : 'border-line text-ink-3 hover:text-ink-2'}`}
                      >
                        <span className={`h-[8px] w-[8px] rounded-[1px] ${on ? 'bg-olive' : 'bg-line-2'}`} />
                        {AUTO_LABEL[c]}
                      </button>
                    );
                  })}
                </div>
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

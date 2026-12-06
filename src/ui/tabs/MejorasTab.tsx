import { CATEGORY_LABEL, UPGRADES } from '../../content/upgrades';
import { isUpgradeOffered, upgradeCost } from '../../engine/actions';
import { fmt } from '../../engine/format';
import { hasFeature } from '../../engine/reveal';
import type { Station, UpgradeCategory } from '../../engine/types';
import { useGame } from '../../store/useGame';
import { ProgressBar } from '../kit/ProgressBar';
import { Card } from '../kit/Primitives';
import { BuyAmount } from './BarraTab';
import { UpgradeRow } from './UpgradeRow';

const GROUPS: { cat: UpgradeCategory; station?: Station; sprite: string; unit: string; staff?: string }[] = [
  { cat: 'barra', station: 'barra', sprite: 'grifo', unit: 'bebidas/min', staff: 'El camarero de barra también suma aquí: está en Equipo.' },
  { cat: 'cocina', station: 'cocina', sprite: 'fogon', unit: 'tapas/min', staff: 'Los cocineros también suman aquí: están en Equipo.' },
  { cat: 'aforo', station: 'aforo', sprite: 'mesa', unit: 'clientes/min' },
  { cat: 'clientela', sprite: 'pizarra', unit: 'clientes/min' },
];

/** Mejoras visibles: las que tienes, las asequibles pronto y la siguiente por descubrir. */
export function visibleUpgrades(cat: UpgradeCategory, s: ReturnType<typeof useGame>['state']) {
  const list = UPGRADES.filter((u) => u.category === cat && isUpgradeOffered(s, u.id));
  const out: string[] = [];
  let hidden = 0;
  let teaserShown = false;
  for (const u of list) {
    const lvl = s.upgrades[u.id] ?? 0;
    const near = upgradeCost(s, u.id, 1) <= Math.max(s.cash, s.runEarned * 0.5, 50) * 4;
    if (lvl > 0 || near) out.push(u.id);
    else if (!teaserShown) {
      out.push(u.id);
      teaserShown = true;
    } else hidden++;
  }
  return { ids: out, hidden };
}

export function MejorasTab() {
  const g = useGame();
  const s = g.state;
  const f = g.flows;
  return (
    <div className="@container">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[12px] text-ink-3">El beneficio solo sube si mejoras lo que te limita. El «+… €/s» verde de cada botón es el beneficio extra que te deja cada segundo.</p>
        <BuyAmount />
      </div>
      <div className="grid grid-cols-1 gap-3 @3xl:grid-cols-2">
        {GROUPS.map((gr) => {
          const { ids, hidden } = visibleUpgrades(gr.cat, s);
          const st = gr.station;
          const load = st ? f.load[st] : f.arrivals;
          const cap = st ? f.capacity[st] : f.capacity.aforo;
          const isLim = st ? f.limiter === st : f.limiter === 'clientela';
          return (
            <Card
              key={gr.cat}
              title={
                <>
                  {CATEGORY_LABEL[gr.cat]}
                  {isLim && <span className="pixel rounded-[2px] bg-gold-3/70 px-1 text-[9px] text-gold">Cuello de botella</span>}
                </>
              }
              right={
                <span className="num text-[11px] text-ink-3">
                  {st ? `${fmt(Math.min(load, cap), true)} / ${fmt(cap, true)} ${gr.unit}` : `Llegan ${fmt(f.arrivals, true)} ${gr.unit}`}
                </span>
              }
              bodyClass="p-1.5"
              skin="pizarra"
            >
              {st && <ProgressBar value={cap > 0 ? Math.min(1, load / cap) : 0} tone={isLim ? 'gold' : 'olive'} height={3} className="mx-2 mb-1 mt-1 !w-auto" />}
              {ids.map((id) => (
                <UpgradeRow key={id} id={id} />
              ))}
              {hidden > 0 && <div className="px-2 pb-1.5 pt-1 text-[11.5px] text-ink-4">Más mejoras cuando la caja dé pa’ tanto: quedan {hidden}.</div>}
              {gr.staff && hasFeature(s, 'equipo') && <div className="px-2 pb-1.5 pt-1 text-[11.5px] text-ink-4">{gr.staff}</div>}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

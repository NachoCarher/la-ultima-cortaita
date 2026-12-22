import { MILESTONE_MULT, MILESTONES, UPGRADE_MAP } from '../../content/upgrades';
import { previewDelta, previewRep, upgradeBuyCount, upgradeCost, upgradeLevelCap } from '../../engine/actions';
import { additiveAt, milestonesAt, nextMilestone } from '../../engine/costs';
import { dec, fmt, mult, pct } from '../../engine/format';
import { game } from '../../store/game';
import { useGame } from '../../store/useGame';
import { PixelSprite } from '../../sprites/PixelSprite';
import { purchaseFeedback } from '../kit/feedback';
import { useDestelloEncargado } from '../kit/useDestelloEncargado';
import { PressButton } from '../kit/PressButton';
import { ProgressBar } from '../kit/ProgressBar';
import { BUY_BUTTON_CLASS, BuyLabel } from '../kit/BuyLabel';
import { Badge, Tip, TIP_MARK } from '../kit/Primitives';

const UNIT: Record<string, string> = {
  aforo: 'clientes/min',
  barra: 'bebidas/min',
  cocina: 'tapas/min',
  sala: 'comandas/min',
  trafico: 'clientes/min',
};

const TARGET_LABEL: Record<string, string> = {
  aforo: 'aforo',
  barra: 'barra',
  cocina: 'cocina',
  sala: 'sala (camareros)',
  trafico: 'clientes',
  todas: 'toda la capacidad',
  coste: 'de coste de materia prima',
  precio: 'precios',
};

/**
 * A qué etapa del flujo afecta (engine/economy.ts): la barra despacha todas las bebidas,
 * la cocina todas las tapas y la sala lleva las dos cosas a las mesas.
 */
const ETAPA: Record<string, string> = {
  aforo: 'más sitio en el bar',
  barra: 'toda la barra: todas las bebidas',
  cocina: 'toda la cocina: todas las tapas',
  sala: 'la sala: bebidas y tapas a las mesas',
  trafico: 'más gente en la puerta',
};

/** 2,5 % con su decimal; 25 % sin él. */
const pctFino = (x: number) => pct(x, Number.isInteger(Math.round(x * 1000) / 10) ? 0 : 1);

const FRANJA_TXT: Record<string, string> = { mediodia: 'a mediodía', noche: 'de noche' };

export function effectText(id: string, level: number): string {
  const u = UPGRADE_MAP[id];
  if (u.fama?.rep) return `+${dec(u.fama.rep)} de reputación por nivel · siempre`;
  if (u.fama?.perdon) return `Perdona un ${pctFino(u.fama.perdon)} más del servicio que falla por nivel · ${u.fama.franja ? `solo ${FRANJA_TXT[u.fama.franja]}` : 'siempre'}`;
  if (u.station && u.perLevel)
    return `+${fmt(additiveAt(Math.max(1, level), u.perLevel) / Math.max(1, level), true)} ${UNIT[u.station]} por nivel · ${ETAPA[u.station]}`;
  if (u.mult && u.mult.factor !== 1) {
    const f = u.mult.factor;
    const etapa = ETAPA[u.mult.target] ? ` · ${ETAPA[u.mult.target]}` : '';
    return f > 1 ? `${mult(f)} ${TARGET_LABEL[u.mult.target]} por nivel${etapa}` : `−${Math.round((1 - f) * 100)} % ${TARGET_LABEL[u.mult.target]} por nivel`;
  }
  return '';
}

export function totalText(id: string, level: number): string {
  const u = UPGRADE_MAP[id];
  if (!level) return '';
  if (u.fama?.rep) return `+${dec(u.fama.rep * level)} ★`;
  if (u.fama?.perdon) return `${pctFino(u.fama.perdon * level)} perdonado`;
  if (u.station && u.perLevel) return `${fmt(additiveAt(level, u.perLevel), true)} ${UNIT[u.station]}`;
  if (u.mult && u.mult.factor !== 1) return mult(Math.pow(u.mult.factor, level));
  return '';
}

export function UpgradeRow({ id, extra }: { id: string; extra?: string }) {
  const g = useGame();
  const s = g.state;
  const u = UPGRADE_MAP[id];
  const lvl = s.upgrades[id] ?? 0;
  const cap = upgradeLevelCap(id);
  const maxed = lvl >= cap;
  const n = maxed ? 0 : upgradeBuyCount(s, id, s.settings.buyAmount);
  const cost = maxed ? 0 : upgradeCost(s, id, n);
  const can = !maxed && s.cash >= cost;
  const fama = u.category === 'fama';
  const delta = maxed || fama ? 0 : previewDelta(s, g.cal, g.flows, (d) => (d.upgrades[id] = (d.upgrades[id] ?? 0) + n));
  const estrellas = fama && !maxed ? previewRep(s, g.cal, id, n) : undefined;
  const rowRef = useDestelloEncargado<HTMLDivElement>(id);
  const additive = !!(u.station && u.perLevel);
  const nextM = nextMilestone(lvl);
  const prevM = MILESTONES.filter((m) => m <= lvl).pop() ?? 0;
  const oneShot = cap === 1;
  const hire = id === 'encargado';

  return (
    <div ref={rowRef} data-up={id} className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-[6px] px-2 py-2 transition-colors hover:bg-surface-2/60">
      <div className="rounded-[5px] border border-line bg-surface-2 p-1">
        <PixelSprite name={u.sprite} size={32} muted={lvl === 0 && !can} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <Tip tip={u.blurb} className="toque min-w-0">
            <span className={`text-[13px] font-semibold leading-tight ${TIP_MARK} ${lvl > 0 ? 'text-ink' : 'text-ink-2'}`}>{u.name}</span>
          </Tip>
          {lvl > 0 && !oneShot && <span className="pixel shrink-0 whitespace-nowrap text-[9px] text-gold-2">Nv {lvl}</span>}
          {oneShot && lvl > 0 && <Badge tone="olive">{hire ? 'Contratado' : 'Instalado'}</Badge>}
          {lvl === 0 && can && <Badge tone="new">Nuevo</Badge>}
        </div>
        {/* mt-1: el subrayado punteado del nombre va 3 px por debajo y necesita aire hasta el efecto */}
        <div className="mt-1 text-[11.5px] leading-snug text-ink-3">
          {extra ?? (effectText(id, lvl) || u.blurb)}
          {lvl > 0 && totalText(id, lvl) && <span className="text-ink-4"> · total {totalText(id, lvl)}</span>}
        </div>
        {additive && lvl > 0 && (
          <div className="mt-1 flex items-center gap-2">
            <ProgressBar value={(lvl - prevM) / Math.max(1, nextM - prevM)} tone="gold" height={3} className="max-w-[160px]" />
            <span className="shrink-0 whitespace-nowrap text-[10.5px] text-ink-4">aporte {mult(MILESTONE_MULT)} al nivel {nextM}</span>
          </div>
        )}
      </div>
      {maxed ? (
        <span className="pixel shrink-0 text-[10px] text-olive">{oneShot ? 'Listo' : 'Al máximo'}</span>
      ) : (
        <PressButton
          data-tuto={`up-${id}`}
          affordable={can}
          onPress={(btn) => {
            const before = milestonesAt(lvl);
            const ok = g.buyUpgrade(id);
            if (ok) purchaseFeedback(btn, rowRef.current, delta, { milestone: additive && milestonesAt(game.state.upgrades[id]) > before });
            return ok;
          }}
          className={BUY_BUTTON_CLASS}
        >
          <BuyLabel verb={buyVerb(id, lvl, oneShot)} n={n} delta={delta} cost={cost} can={can} estrellas={estrellas} />
        </PressButton>
      )}
    </div>
  );
}

/** «Contratar» solo para personas; lo que se compra una vez queda instalado; lo demás se mejora tras la primera compra. */
function buyVerb(id: string, lvl: number, oneShot: boolean) {
  if (oneShot) return id === 'encargado' ? 'Contratar' : 'Comprar';
  return lvl === 0 ? 'Comprar' : 'Mejorar';
}

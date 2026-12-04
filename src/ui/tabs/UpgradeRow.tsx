import { useRef } from 'react';
import { UPGRADE_MAP } from '../../content/upgrades';
import { previewDelta, upgradeBuyCount, upgradeCost, upgradeLevelCap } from '../../engine/actions';
import { additiveAt, milestonesAt, nextMilestone } from '../../engine/costs';
import { fmt, fmtFine, money } from '../../engine/format';
import { game } from '../../store/game';
import { useGame } from '../../store/useGame';
import { PixelSprite } from '../../sprites/PixelSprite';
import { purchaseFeedback } from '../kit/feedback';
import { PressButton } from '../kit/PressButton';
import { ProgressBar } from '../kit/ProgressBar';
import { Badge, Tip } from '../kit/Primitives';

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

export function effectText(id: string, level: number): string {
  const u = UPGRADE_MAP[id];
  if (u.station && u.perLevel) return `+${fmt(additiveAt(Math.max(1, level), u.perLevel) / Math.max(1, level), true)} ${UNIT[u.station]} por nivel`;
  if (u.mult && u.mult.factor !== 1) {
    const f = u.mult.factor;
    return f > 1 ? `×${fmt(f, true)} ${TARGET_LABEL[u.mult.target]} por nivel` : `−${Math.round((1 - f) * 100)} % ${TARGET_LABEL[u.mult.target]} por nivel`;
  }
  return '';
}

export function totalText(id: string, level: number): string {
  const u = UPGRADE_MAP[id];
  if (!level) return '';
  if (u.station && u.perLevel) return `${fmt(additiveAt(level, u.perLevel), true)} ${UNIT[u.station]}`;
  if (u.mult && u.mult.factor !== 1) return `×${fmt(Math.pow(u.mult.factor, level), true)}`;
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
  const delta = maxed ? 0 : previewDelta(s, g.cal, g.flows, (d) => (d.upgrades[id] = (d.upgrades[id] ?? 0) + n));
  const rowRef = useRef<HTMLDivElement>(null);
  const additive = !!(u.station && u.perLevel);
  const nextM = nextMilestone(lvl);
  const prevM = [0, 10, 25, 50, 100, 150, 200, 300, 400, 500].filter((m) => m <= lvl).pop() ?? 0;
  const oneShot = cap === 1;
  // "Contratar" solo para personas; los aparatos se compran y quedan instalados.
  const hire = id === 'encargado';

  return (
    <div ref={rowRef} className="flex items-center gap-2.5 rounded-[6px] px-2 py-2 transition-colors hover:bg-surface-2/60">
      <div className="rounded-[5px] border border-line bg-surface-2 p-1">
        <PixelSprite name={u.sprite} size={32} muted={lvl === 0 && !can} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <Tip tip={u.blurb} className="min-w-0">
            <span className={`block truncate text-[13px] font-semibold ${lvl > 0 ? 'text-ink' : 'text-ink-2'}`}>{u.name}</span>
          </Tip>
          {lvl > 0 && !oneShot && <span className="pixel shrink-0 whitespace-nowrap text-[9px] text-gold-2">Nv {lvl}</span>}
          {oneShot && lvl > 0 && <Badge tone="olive">{hire ? 'Contratado' : 'Instalado'}</Badge>}
          {lvl === 0 && can && <Badge tone="new">Nuevo</Badge>}
        </div>
        <div className="truncate text-[11.5px] text-ink-3">
          {extra ?? (effectText(id, lvl) || u.blurb)}
          {lvl > 0 && totalText(id, lvl) && <span className="text-ink-4"> · total {totalText(id, lvl)}</span>}
        </div>
        {additive && lvl > 0 && (
          <div className="mt-1 flex items-center gap-2">
            <ProgressBar value={(lvl - prevM) / Math.max(1, nextM - prevM)} tone="gold" height={3} className="max-w-[160px]" />
            <span className="shrink-0 whitespace-nowrap text-[10.5px] text-ink-4">aporte ×1,6 al nivel {nextM}</span>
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
          className="w-[124px] shrink-0 text-left"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="pixel text-[11px] leading-[15px]">{oneShot ? (hire ? 'Contratar' : 'Comprar') : lvl === 0 ? 'Comprar' : 'Mejorar'}{n > 1 ? ` ×${n}` : ''}</span>
            {delta >= 0.0005 && <span className="num text-[10.5px] text-olive">+{fmtFine(delta)}</span>}
          </div>
          <div className={`num text-[11px] ${can ? 'text-gold' : 'text-ink-3'}`}>{money(cost)}</div>
        </PressButton>
      )}
    </div>
  );
}

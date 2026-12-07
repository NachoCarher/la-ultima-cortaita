import { bestUpgradeFor } from '../../engine/autobuy';
import { LIMITER_LABEL } from '../../engine/economy';
import { fmt } from '../../engine/format';
import type { Limiter } from '../../engine/types';
import { game } from '../../store/game';
import { useGame } from '../../store/useGame';
import { PressButton } from '../kit/PressButton';
import { ProgressBar } from '../kit/ProgressBar';
import { goToUpgrade } from '../nav';
import { hasFeature } from '../../engine/reveal';
import { visibleUpgrades } from '../tabs/visibleUpgrades';

const ADVICE: Record<Limiter, string> = {
  clientela: 'Atrae más gente: pizarra, altramuces, tele.',
  aforo: 'Se quedan en la puerta: más mesas, barra pa’ apoyarse o terraza.',
  barra: 'La barra no da abasto: grifos, cafetera o camarero de barra (en Equipo).',
  cocina: 'La cocina va ahogada: fogones, freidora o cocineros (en Equipo).',
  sala: 'Faltan camareros que lleven las comandas: en Mejoras, apartado Sala.',
};

/** Texto del botón que lleva a Mejoras, al grupo que frena. */
const GO_LABEL: Record<Limiter, string> = {
  clientela: 'Atraer clientela',
  aforo: 'Ampliar el aforo',
  barra: 'Mejorar la barra',
  cocina: 'Mejorar la cocina',
  sala: 'Mejorar la sala',
};

/** Lleva a la mejora que antes se amortiza para lo que frena (de Mejoras o, si ya se ve, el personal de Equipo). */
function GoToFix({ limiter }: { limiter: Limiter }) {
  const g = useGame();
  const s = g.state;
  // el grupo de Mejoras se llama igual que lo que frena (aforo, barra, cocina, sala, clientela)
  const ids = visibleUpgrades(limiter, s).ids;
  if (!ids.length) return null;
  const shown = hasFeature(s, 'equipo') ? [...ids, ...visibleUpgrades('equipo', s).ids] : ids;
  return (
    <PressButton
      variant="ghost"
      onPress={() => goToUpgrade(bestUpgradeFor(game.state, game.cal, limiter, shown) ?? ids[0])}
      className="shrink-0 whitespace-nowrap"
    >
      {GO_LABEL[limiter]} →
    </PressButton>
  );
}

const ROWS: { id: Exclude<Limiter, 'clientela'>; unit: string }[] = [
  { id: 'aforo', unit: 'clientes/min' },
  { id: 'barra', unit: 'bebidas/min' },
  { id: 'cocina', unit: 'tapas/min' },
  { id: 'sala', unit: 'comandas/min' },
];

/** "Limitado por X"; si lo que falta es gente, se dice tal cual. */
function LimiterTitle({ limiter }: { limiter: Limiter }) {
  if (limiter === 'clientela') return <>Sobra sitio: <span className="text-gold">falta gente</span></>;
  return <>Limitado por <span className="text-gold">{LIMITER_LABEL[limiter].toLowerCase()}</span></>;
}

export function Bottleneck({ compact = false }: { compact?: boolean }) {
  const g = useGame();
  const f = g.flows;
  if (compact) {
    return (
      <div data-tuto="cuello">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <div className="min-w-0 text-[12.5px] font-semibold text-ink">
            <LimiterTitle limiter={f.limiter} />
            <span className="ml-2 font-normal text-ink-3">{ADVICE[f.limiter]}</span>
          </div>
          <GoToFix limiter={f.limiter} />
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
          {ROWS.map((r) => {
            const load = f.load[r.id];
            const cap = f.capacity[r.id];
            const u = cap > 0 ? load / cap : load > 0 ? 9 : 0;
            const isLim = f.limiter === r.id;
            return (
              <div key={r.id}>
                <div className="flex items-baseline justify-between text-[11px]">
                  <span className={isLim ? 'font-semibold text-ink' : 'text-ink-3'}>{LIMITER_LABEL[r.id]}</span>
                  <span className="num text-ink-4">
                    {fmt(Math.min(load, cap), true)}/{fmt(cap, true)}
                  </span>
                </div>
                <ProgressBar value={Math.min(1, u)} tone={u >= 0.999 ? (isLim ? 'gold' : 'beer') : 'olive'} height={4} className="mt-1" />
              </div>
            );
          })}
        </div>
        <p className="mt-1.5 text-[10.5px] text-ink-4">Por minuto, lo que se despacha / el máximo: aforo en clientes, barra en bebidas, cocina en tapas y sala (camareros) en comandas.</p>
      </div>
    );
  }
  return (
    <div data-tuto="cuello" className="space-y-2.5">
      <div className="flex items-baseline justify-between">
        <div className="text-[13px] font-semibold text-ink">
          <LimiterTitle limiter={f.limiter} />
        </div>
        <div className="num text-[11px] text-ink-3">{Math.round(f.serviceRatio * 100)} % servido</div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
        <p className="min-w-0 text-[11.5px] leading-snug text-ink-3">{ADVICE[f.limiter]}</p>
        <GoToFix limiter={f.limiter} />
      </div>
      <div className="space-y-2">
        {ROWS.map((r) => {
          const load = f.load[r.id];
          const cap = f.capacity[r.id];
          const u = cap > 0 ? load / cap : load > 0 ? 9 : 0;
          const isLim = f.limiter === r.id;
          return (
            <div key={r.id}>
              <div className="flex items-baseline justify-between text-[11.5px]">
                <span className={isLim ? 'font-semibold text-ink' : 'text-ink-2'}>{LIMITER_LABEL[r.id]}</span>
                <span className="num text-ink-3">
                  {fmt(Math.min(load, cap), true)} / {fmt(cap, true)} <span className="text-ink-4">{r.unit}</span>
                </span>
              </div>
              <ProgressBar value={Math.min(1, u)} tone={u >= 0.999 ? (isLim ? 'gold' : 'beer') : 'olive'} height={5} className="mt-1" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

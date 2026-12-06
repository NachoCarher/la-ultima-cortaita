import { BARRIOS } from '../../content/barrios';
import { LIMITER_LABEL } from '../../engine/economy';
import { fmt, pct, rate } from '../../engine/format';
import { hasFeature } from '../../engine/reveal';
import { useGame } from '../../store/useGame';
import { AnimatedNumber } from '../kit/AnimatedNumber';
import { Sparkline } from '../kit/Charts';
import { ProgressBar } from '../kit/ProgressBar';
import { Stars, Tip } from '../kit/Primitives';
import type { ReactNode } from 'react';

const rateFmt = (n: number) => rate(n);
const clFmt = (n: number) => `${fmt(n, true)} /min`;
/** Cifra de un KPI: Inter con números tabulares. El pixel queda para la Caja y los sellos. */
const KPI_NUM = 'num text-[15px] font-semibold leading-[20px] md:text-[18px] md:leading-[24px]';

function Tile({ id, label, children, foot, className = '' }: { id?: string; label: ReactNode; children: ReactNode; foot?: ReactNode; className?: string }) {
  return (
    <div id={id} className={`card min-w-0 rounded-[7px] px-2.5 py-1.5 md:px-3 md:py-2 ${className}`}>
      <div className="flex items-center justify-between gap-2 text-[10px] uppercase leading-tight tracking-[0.08em] text-ink-3 md:text-[11px]">{label}</div>
      <div className="mt-0.5 flex min-w-0 items-end justify-between gap-2 whitespace-nowrap">{children}</div>
      {/* en móvil, sin pie: lo importante es la cifra */}
      {foot && <div className="mt-1 hidden truncate text-[11px] text-ink-4 md:block">{foot}</div>}
    </div>
  );
}

export function KpiStrip() {
  const g = useGame();
  const s = g.state;
  const f = g.flows;
  const samples = s.history.samples;
  const profitSeries = samples.slice(-40).map((x) => x.profit);
  const custSeries = samples.slice(-40).map((x) => x.customers);
  const liberated = s.liberated[s.barrio];

  return (
    <div className="grid shrink-0 grid-cols-2 gap-1.5 px-3 pt-2 md:gap-2 md:pt-3 md:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] md:px-4">
      <Tile id="kpi-profit" label={<>Beneficio</>} foot={<>Ingresos {fmt(f.revenue, true)} €/s · gastos {fmt(f.costs, true)} €/s</>}>
        <AnimatedNumber value={f.profit} format={rateFmt} className={`${KPI_NUM} ${f.profit >= 0 ? 'text-ink' : 'text-bad'}`} />
        <span className="hidden sm:inline-flex"><Sparkline data={profitSeries} color="var(--color-olive)" /></span>
      </Tile>
      <Tile label="Clientes" foot={
          f.arrivals > 0 && f.lost / f.arrivals > 0.1 ? (
            <span className="text-bad/90">Se van sin servir: {fmt(f.lost, true)}/min</span>
          ) : f.lost > 0.05 ? (
            <>Se va alguno sin servir: {fmt(f.lost, true)}/min</>
          ) : (
            <>Nadie se va. Así da gusto.</>
          )
        }>
        <AnimatedNumber value={f.customers} format={clFmt} className={`${KPI_NUM} text-ink`} />
        <span className="hidden sm:inline-flex"><Sparkline data={custSeries} color="var(--color-beer)" /></span>
      </Tile>
      {hasFeature(s, 'barrio') && (
      <Tile
        id="kpi-cuota"
        className="animate-rise"
        label={<>Cuota en {BARRIOS[s.barrio].name}</>}
        foot={<>Meta: 51 % · Brunchify factura {fmt(f.rivalStrength)} €/s</>}
      >
        <span className={`${KPI_NUM} text-ink`}>{pct(s.share, 1)}</span>
        <div className="relative mb-1 w-[46%]">
          <ProgressBar value={s.share} marker={0.51} tone={liberated ? 'gold' : 'olive'} height={5} />
          {liberated && (
            <span className="pixel absolute bottom-[3px] left-1/2 -translate-x-1/2 -rotate-6 whitespace-nowrap rounded-[3px] border border-gold bg-bg-2/90 px-1 pb-px pt-[2px] text-[9px] leading-none text-gold shadow-md shadow-black/40">
              Liberado
            </span>
          )}
        </div>
      </Tile>
      )}
      {hasFeature(s, 'reputacion') && (
      <Tile className="animate-rise" label="Reputación" foot={<>Tiende a {f.repTarget.toFixed(1).replace('.', ',')} (objetivo) · sirve a todos</>}>
        <span className={`${KPI_NUM} text-ink`}>{s.reputation.toFixed(2).replace('.', ',')}</span>
        <span className="mb-1">
          <Stars value={s.reputation} />
        </span>
      </Tile>
      )}
      {hasFeature(s, 'cuello') && (
      <Tile
        className="hidden 2xl:block"
        label="Servicio"
        foot={
          f.limiter === 'clientela' ? <>Sobra sitio: falta gente</> : <>Limitado por {LIMITER_LABEL[f.limiter].toLowerCase()}</>
        }
      >
        <span className={`${KPI_NUM} text-ink`}>{pct(f.serviceRatio)}</span>
        <div className="mb-1 w-[46%]">
          <ProgressBar value={f.serviceRatio} tone={f.serviceRatio > 0.9 ? 'olive' : f.serviceRatio > 0.6 ? 'beer' : 'bad'} height={5} />
        </div>
      </Tile>
      )}
      {hasFeature(s, 'solera') && (
      <Tile className="hidden 2xl:block" label="Solera" foot={<>+{Math.round(s.soleraTotal * 2)} % a todo lo que entra</>}>
        <Tip tip="Solera criada en todos los traspasos. Cada punto suma un 2 % de ingresos, aunque la gastes.">
          <span className={`${KPI_NUM} text-gold`}>{fmt(s.soleraTotal)}</span>
        </Tip>
        <span className="mb-0.5 text-[11px] text-ink-3">{fmt(s.solera)} para gastar</span>
      </Tile>
      )}
    </div>
  );
}

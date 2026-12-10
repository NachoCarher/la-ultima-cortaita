import { barAbierto, CINCO_ESTRELLAS, LIMITER_LABEL, SHARE_TO_WIN } from '../../engine/economy';
import { fmt, mult, pct, perMin, rate, reloj } from '../../engine/format';
import { SOLERA_POR_PUNTO, soleraMult } from '../../engine/solera';
import { hasFeature } from '../../engine/reveal';
import { useGame } from '../../store/useGame';
import { AnimatedNumber } from '../kit/AnimatedNumber';
import { Sparkline } from '../kit/Charts';
import { ProgressBar } from '../kit/ProgressBar';
import { Stars, Tip, TIP_MARK } from '../kit/Primitives';
import type { ReactNode } from 'react';
import { fechaCorta } from '../../engine/calendar';
import { eventoActual, opcionElegida } from '../../engine/eventos';
import { PixelSprite } from '../../sprites/PixelSprite';
import { SKY } from '../panels/sky';
import { CalendarStrip } from '../panels/CalendarStrip';
import { cuotaState, faltaTexto, TugBar } from '../panels/CuotaPulse';
import { perdidas } from '../panels/Bottleneck';
import type { Flows } from '../../engine/types';

const rateFmt = (n: number) => rate(n);
/** Cifra de un KPI: Inter con números tabulares. El pixel queda para la Caja y los sellos. */
const KPI_NUM = 'num text-[15px] font-semibold leading-[20px] md:text-[18px] md:leading-[24px]';

function Tile({ id, label, children, foot, className = '', ...rest }: { id?: string; label: ReactNode; children: ReactNode; foot?: ReactNode; className?: string; 'data-kpi'?: string }) {
  return (
    <div id={id} {...rest} className={`card min-w-0 rounded-[7px] px-2.5 py-1.5 md:px-3 md:py-2 ${className}`}>
      <div className="flex items-center justify-between gap-2 text-[10px] uppercase leading-tight tracking-[0.08em] text-ink-3 md:text-[11px]">{label}</div>
      <div className="mt-0.5 flex min-w-0 items-end justify-between gap-2 whitespace-nowrap">{children}</div>
      {/* en móvil, sin pie: lo importante es la cifra */}
      {foot && <div className="mt-1 hidden truncate text-[11px] text-ink-4 md:block">{foot}</div>}
    </div>
  );
}

/** KPI en una sola fila (móvil): beneficio, cuota y calendario. Al tocarla se despliegan las tarjetas. */
function KpiLinea({ onOpen }: { onOpen: () => void }) {
  const g = useGame();
  const s = g.state;
  const f = g.flows;
  const cal = g.cal;
  const cuota = cuotaState(s, f);
  const evento = hasFeature(s, 'calendario') ? eventoActual(cal) : null;
  const elige = !!evento && !opcionElegida(s, cal);
  return (
    <div className="shrink-0 px-3 pt-2">
      <button
        type="button"
        onClick={onOpen}
        aria-expanded={false}
        aria-label="Desplegar beneficio, clientes, cuota, reputación y calendario"
        className="card press flex w-full items-center gap-2.5 rounded-[7px] px-2.5 py-1.5 text-left"
      >
        <span id="kpi-profit" className="min-w-0 shrink-0">
          <span className="block text-[9.5px] uppercase leading-tight tracking-[0.08em] text-ink-3">Beneficio</span>
          <AnimatedNumber value={f.profit} format={rateFmt} className={`num text-[14px] font-semibold leading-[18px] ${f.profit >= 0 ? 'text-ink' : 'text-bad'}`} />
        </span>
        {hasFeature(s, 'barrio') && (
          <span data-kpi="cuota" className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-1 text-[9.5px] uppercase leading-tight tracking-[0.08em] text-ink-3">
              Cuota
              {cuota.peligro ? (
                <span className="num text-[11px] font-semibold normal-case tracking-normal text-bad">Vuelven · {reloj(cuota.quedan)}</span>
              ) : cuota.liberated ? (
                <span className="pixel normal-case tracking-normal text-gold">{cuota.cerrado ? 'Cerrado' : 'Liberado'}</span>
              ) : (
                <span className="num text-[11px] normal-case tracking-normal text-ink-2">
                  {pct(s.share)} <span className="text-gold">/ {pct(SHARE_TO_WIN)}</span>
                </span>
              )}
            </span>
            <span className="mt-1 block">
              <TugBar share={s.share} liberated={cuota.liberated} height={4} />
            </span>
          </span>
        )}
        {hasFeature(s, 'reputacion') && (
          <span data-kpi="reputacion" className="shrink-0 text-[11px] text-ink-2">
            <span className="text-gold">★</span> <span className={`num ${s.cincoEstrellas ? 'text-gold' : ''}`}>{s.reputation.toFixed(1).replace('.', ',')}</span>
          </span>
        )}
        {hasFeature(s, 'calendario') && (
          <span data-kpi="calendario" className="flex shrink-0 items-center gap-1 text-[11px] text-ink-2">
            <PixelSprite name={SKY[cal.franjaIndex].sprite} size={16} />
            <span className="whitespace-nowrap">{fechaCorta(cal)}</span>
            {elige && <span className="rounded-[3px] bg-gold/20 px-1 text-[10px] font-semibold text-gold">Elige</span>}
          </span>
        )}
        <span aria-hidden className="ml-auto shrink-0 text-[13px] leading-none text-ink-3">▾</span>
      </button>
    </div>
  );
}

/**
 * KPI del bar. En móvil se pueden plegar en una sola fila (`plegable`), y lo que elija el jugador se recuerda.
 */
export function KpiStrip({ plegable = false, abierto = true, onToggle }: { plegable?: boolean; abierto?: boolean; onToggle?: () => void }) {
  if (plegable && !abierto) return <KpiLinea onOpen={() => onToggle?.()} />;
  return <KpiTarjetas onClose={plegable ? onToggle : undefined} />;
}

function KpiTarjetas({ onClose }: { onClose?: () => void }) {
  const g = useGame();
  const s = g.state;
  const f = g.flows;
  const samples = s.history.samples;
  const profitSeries = samples.slice(-40).map((x) => x.profit);
  const custSeries = samples.slice(-40).map((x) => x.customers);
  const cuota = cuotaState(s, f);
  const liberated = cuota.liberated;

  // tarjetas que se ven en móvil (Servicio y Solera solo salen en pantallas muy anchas)
  const tarjetas = 2 + (hasFeature(s, 'barrio') ? 1 : 0) + (hasFeature(s, 'reputacion') ? 1 : 0);

  return (
    <div className="grid shrink-0 grid-cols-2 gap-1.5 px-3 pt-2 md:gap-2 md:pt-3 md:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] md:px-4">
      <Tile id="kpi-profit" label={<>Beneficio</>} foot={<>Ingresos {fmt(f.revenue, true)} €/s · gastos {fmt(f.costs, true)} €/s</>}>
        <AnimatedNumber value={f.profit} format={rateFmt} className={`${KPI_NUM} ${f.profit >= 0 ? 'text-ink' : 'text-bad'}`} />
        <span className="hidden sm:inline-flex"><Sparkline data={profitSeries} color="var(--color-olive)" /></span>
      </Tile>
      <Tile label="Clientes" foot={<PieClientes f={f} abierto={barAbierto(s)} />}>
        <AnimatedNumber value={f.customers} format={perMin} className={`${KPI_NUM} text-ink`} />
        <span className="hidden sm:inline-flex"><Sparkline data={custSeries} color="var(--color-beer)" /></span>
      </Tile>
      {hasFeature(s, 'barrio') && (
      <Tile
        id="kpi-cuota"
        data-kpi="cuota"
        className="animate-rise"
        label={<>Contra Brunchify</>}
        foot={
          <>
            Cuota {pct(s.share, 1)} · {cuota.peligro ? `vuelve al ${pct(SHARE_TO_WIN)} o lo pierdes` : cuota.cerrado ? 'persiana echada' : liberated ? 'Brunchify se fue' : faltaTexto(s.share) || `se van al ${pct(SHARE_TO_WIN)}`}
          </>
        }
      >
        {/* lo principal es cuánto falta facturar; el porcentaje queda de detalle (pie y Barrio) */}
        <div className="w-full min-w-0">
          {cuota.peligro ? (
            <span className="flex min-w-0 items-baseline gap-1">
              <span className={`${KPI_NUM} text-bad`}>{reloj(cuota.quedan)}</span>
              <span className="truncate text-[10.5px] text-ink-3">Brunchify vuelve</span>
            </span>
          ) : liberated ? (
            <span className="pixel inline-block -rotate-3 rounded-[3px] border border-gold px-1 pb-px pt-[2px] text-[11px] leading-[16px] text-gold md:text-[12px]">{cuota.cerrado ? 'Cerrado' : 'Liberado'}</span>
          ) : cuota.gap > 0 ? (
            <span className="flex min-w-0 items-baseline gap-1">
              <span className={`${KPI_NUM} text-ink`}>{rate(cuota.gap)}</span>
              <span className="truncate text-[10.5px] text-ink-3">por facturar</span>
            </span>
          ) : (
            <span className="flex min-w-0 items-baseline gap-1">
              <span className={`${KPI_NUM} text-olive`}>Ya basta</span>
              <span className="truncate text-[10.5px] text-ink-3">la cuota sube sola</span>
            </span>
          )}
          <div className="mb-0.5 mt-1">
            <TugBar share={s.share} liberated={liberated} height={4} />
          </div>
          {/* en móvil no hay pie: lo que falta para el 51 % va aquí */}
          {(!liberated || cuota.peligro) && <div className="num truncate text-[10px] leading-tight text-ink-3 md:hidden">{pct(s.share)} · {faltaTexto(s.share)}</div>}
        </div>
      </Tile>
      )}
      {hasFeature(s, 'reputacion') && (
      <Tile data-kpi="reputacion" className="animate-rise" label={s.cincoEstrellas ? <>Reputación <span className="num normal-case tracking-normal text-gold">5★ · +{pct(CINCO_ESTRELLAS.ingresos)}</span></> : 'Reputación'} foot={s.cincoEstrellas ? <span className="text-gold">Cinco estrellas · +{pct(CINCO_ESTRELLAS.ingresos)} de ingresos · tiende a {f.repTarget.toFixed(1).replace('.', ',')}</span> : <>Tiende a {f.repTarget.toFixed(1).replace('.', ',')} (objetivo) · sirve a todos</>}>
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
      <Tile className="hidden 2xl:block" label="Solera" foot={<>{mult(soleraMult(s.soleraTotal))} a todo lo que entra</>}>
        <Tip tip={`Solera criada en todos los traspasos. Cada punto multiplica los ingresos un ${pct(SOLERA_POR_PUNTO, 2)} más (compuesto), aunque la gastes.`}>
          <span className={`${KPI_NUM} ${TIP_MARK} text-gold`}>{fmt(s.soleraTotal)}</span>
        </Tip>
        <span className="mb-0.5 text-[11px] text-ink-3">{fmt(s.solera)} para gastar</span>
      </Tile>
      )}
      {/* en móvil, el calendario es una tarjeta más: rellena el hueco si quedan impares y, si no, va a lo ancho */}
      {onClose && hasFeature(s, 'calendario') && <CalendarStrip enTarjeta className={tarjetas % 2 === 1 ? '' : 'col-span-2'} />}
      {onClose && (
        <button type="button" onClick={onClose} aria-expanded className="col-span-2 -mt-0.5 flex items-center justify-center gap-1 py-0.5 text-[10.5px] text-ink-3">
          Plegar <span aria-hidden>▴</span>
        </button>
      )}
    </div>
  );
}

/**
 * Pie de Clientes: cuánta gente se va y por dónde, con el mismo criterio que el cuello de botella.
 * El número grande son los atendidos; con lo que se va, suman los que llegan.
 */
function PieClientes({ f, abierto }: { f: Flows; abierto: boolean }) {
  if (!abierto) return <>Esperan a que tires la primera.</>;
  const p = perdidas(f);
  if (f.lost <= 0.05) return <>Nadie se va. Así da gusto.</>;
  const donde = LIMITER_LABEL[p.donde].toLowerCase();
  if (p.grave) return <span className="text-bad/90">Se van sin servir: {fmt(f.lost, true)}/min, por {donde}</span>;
  if (p.normal) return <>Se va alguno en hora punta: {fmt(f.lost, true)}/min</>;
  return <>Se va alguno: {fmt(f.lost, true)}/min; lo más justo, {donde}</>;
}

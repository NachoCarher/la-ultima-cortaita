import { useEffect, useRef } from 'react';
import { BARRIOS } from '../../content/barrios';
import { datedEvents, EVENT_EFFECT, EVENT_LABEL, FRANJAS } from '../../engine/calendar';
import { libreta } from '../../engine/completion';
import { fmt, moneyCaja } from '../../engine/format';
import { PixelSprite } from '../../sprites/PixelSprite';
import { game } from '../../store/game';
import { hasFeature } from '../../engine/reveal';
import { useGame } from '../../store/useGame';
import { AnimatedNumber } from '../kit/AnimatedNumber';
import { Altavoz } from '../kit/Altavoz';
import { cajaFloat } from '../kit/fx';
import { ProgressBar } from '../kit/ProgressBar';
import { Tip, TIP_MARK } from '../kit/Primitives';
import { EVENT_CHIP } from '../panels/sky';
import { barLevel } from '../../engine/level';
import { azulejoUrl } from '../../scene/BarScene';

const moneyFmt = (n: number) => moneyCaja(n);

export function Header() {
  const g = useGame();
  const s = g.state;
  const cal = g.cal;
  const lib = libreta(s);
  const lvl = barLevel(s.totalEarned);
  const cajaRef = useRef<HTMLDivElement>(null);
  const lastEarned = useRef(s.totalEarned);

  // Goteo de caja: cada pocos segundos, un "+X €" discreto junto al saldo.
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const now = game.state.totalEarned;
      const d = now - lastEarned.current;
      lastEarned.current = now;
      if (d > 0.01) cajaFloat(`+${fmt(d, true)} €`, 'rate', true);
    }, 4000);
    return () => clearInterval(id);
  }, []);

  const barrio = BARRIOS[s.barrio];
  const franja = FRANJAS[cal.franjaIndex];
  const mainEvent = datedEvents(cal)[0];

  return (
    // mb: la cenefa cuelga bajo el header (6 px en móvil, 8 en adelante, más el borde) y deja 4 px de aire antes de los KPI.
    // pt con safe-area: con la barra de estado opaca es 0, pero en horizontal o en Android puede haber muesca.
    // En móvil va todo en una línea (logo, nivel, barrio y caja): el título solo lo lee el lector de pantalla.
    <header className="relative mb-[11px] flex shrink-0 items-center gap-3 border-b border-line px-3 pb-1.5 pt-[max(6px,env(safe-area-inset-top))] md:mb-[13px] md:px-4 md:pb-2 md:pt-[max(8px,env(safe-area-inset-top))]">
      <div className="flex min-w-0 items-center gap-2.5">
        <PixelSprite name="logo" size={24} className="shrink-0 md:hidden" />
        <div className="flex min-w-0 items-center gap-2 md:block">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-[14px] font-semibold leading-[20px] tracking-tight text-ink max-md:sr-only sm:text-[15px]">La Última Cortaita</h1>
            <Tip tip={<>Nivel del bar: pura honra, no cambia nada. Sube con lo ganado en toda su historia.</>} side="bottom" className="min-h-6 items-center">
              <span className="pixel inline-flex h-6 items-center shrink-0 whitespace-nowrap rounded-[3px] border border-gold-2/50 bg-gold-3/40 px-1.5 pt-px text-[10px] leading-none text-gold"><span className="sm:hidden">Nv</span><span className="hidden sm:inline">Nivel</span>&nbsp;{lvl.level}</span>
            </Tip>
            <Altavoz />
            {/* libreta en la misma línea que el título: fija, no baila con la caja */}
            {hasFeature(s, 'libreta') && (
              <div className="hidden shrink-0 sm:block">
                <Tip tip={<>Libreta: {lib.done} de {lib.total} entradas apuntadas (barrios, productos, parroquianos y logros).</>} side="bottom" className="min-h-6 items-center">
                  <div className="flex h-6 items-center gap-1.5 whitespace-nowrap rounded-[3px] border border-line-2 bg-surface-2/70 px-1.5 text-[11px] text-ink-3">
                    <PixelSprite name="libreta" size={12} />
                    <span>Libreta</span>
                    <ProgressBar value={lib.pct} tone="gold" height={4} className="w-[56px]" />
                    <span className="num w-[36px] whitespace-nowrap text-right text-ink-2">{Math.floor(lib.pct * 100)} %</span>
                  </div>
                </Tip>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-1.5 text-[11.5px] text-ink-3">
            <span className="text-ink-2">{barrio.name}</span>
            {s.season > 0 && (
              <Tip tip={<>Brunchify contraataca: tras liberar El Salvador, Sevilla vuelve a empezar con reglas extra más duras.</>} side="bottom" className="min-h-6 items-center">
                <span className="text-gold-2">· <span className={TIP_MARK}>Temporada {s.season + 1}</span></span>
              </Tip>
            )}
            {/* sin columna lateral, el calendario va en su franja bajo los KPI (CalendarStrip) */}
            {hasFeature(s, 'calendario') && (
              <span className="hidden flex-wrap items-center gap-x-1.5 xl:inline-flex">
                <span className="text-ink-4">·</span>
                <Tip tip={<>Cada jornada dura 30 minutos reales y cuenta como una quincena del calendario.</>} side="bottom" className="min-h-6 items-center">
                  <span className={TIP_MARK}>Jornada {cal.j + 1}</span>
                </Tip>
                <span className="text-ink-4">·</span>
                <span>{cal.label}</span>
                <span className="text-ink-4">·</span>
                <span>{franja.label}</span>
                {mainEvent && (
                  <Tip tip={<>{EVENT_LABEL[mainEvent]}: {EVENT_EFFECT[mainEvent]}.</>} side="bottom" className="min-h-6 items-center">
                    <span className={`ml-1 ${EVENT_CHIP}`}>{EVENT_LABEL[mainEvent]}</span>
                  </Tip>
                )}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="ml-auto flex items-center">
        <div ref={cajaRef} id="kpi-caja" className="shrink-0 whitespace-nowrap rounded-[6px] px-1.5 text-right">
          <div className="text-[11px] uppercase tracking-[0.08em] text-ink-3 max-md:sr-only">Caja</div>
          <AnimatedNumber value={s.cash} format={moneyFmt} flashOnJump className="pixel text-[16px] leading-tight text-ink [text-shadow:0_2px_0_rgb(0_0_0/0.45)] sm:text-[18px] md:text-[20px]" />
        </div>
      </div>
      {/* cenefa de azulejo del barrio, como en la pared del bar */}
      <div aria-hidden className="cenefa pointer-events-none absolute inset-x-0 -bottom-[7px] z-10 max-md:h-[6px] md:-bottom-[9px] border-b border-black/40" style={{ backgroundImage: azulejoUrl(s.barrio) }} />
      <div className="pointer-events-none absolute inset-x-0 top-0 opacity-40">
        <ProgressBar value={lvl.progress} tone="gold" height={1} segmented={false} className="!rounded-none" />
      </div>
    </header>
  );
}

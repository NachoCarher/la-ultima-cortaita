// Comandas del aprendiz: tarjeta con el objetivo actual y la voz de Er Manolo. Solo las dos primeras cortaitas
// oscurecen todo menos el grifo (ver Foco.tsx); en lo demás, Manolo habla junto a lo señalado sin tapar nada,
// o en la comanda si no está a la vista (con «Llévame» cuando ya alcanza para comprarlo).
import { useEffect, useState } from 'react';
import { PixelSprite } from '../../sprites/PixelSprite';
import { game } from '../../store/game';
import { useGame } from '../../store/useGame';
import { TOUCH } from '../kit/touch';
import type { TabId } from '../tabs';
import { Foco, objetivo, SaltarTutorial, useEnPantalla } from './Foco';
import { FINAL_SAY, leidoId, SECTION_TIPS, STEPS, texto, type Donde } from './steps';
import { FEATURE_INFO, pasoIndex, TUTO_FIN, type Feature } from '../../engine/reveal';
import { goToTab, senalar } from '../nav';
import { TABS } from '../tabs';

/** Pone el señalado dorado sobre el objetivo (o sobre su pestaña si no está a la vista). */
function useSpotlight(sel: string | null, tab?: TabId) {
  useEffect(() => {
    if (!sel) return;
    let cur: HTMLElement | null = null;
    const tick = () => {
      const el = objetivo(sel, tab)?.el ?? null;
      if (el === cur) return;
      // atributo y no clase: React reescribe className en cada render y la borraría
      cur?.removeAttribute('data-spot');
      cur = el;
      cur?.setAttribute('data-spot', '');
    };
    tick();
    const id = setInterval(tick, 400);
    return () => {
      clearInterval(id);
      cur?.removeAttribute('data-spot');
    };
  }, [sel, tab]);
}

function Manolo({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <div className="shrink-0 rounded-[4px] border border-line-2 bg-surface-2 p-0.5">
        <PixelSprite name="p_manolo" size={32} />
      </div>
      <p className="relative rounded-[5px] bg-[#fbf6e9] px-2 py-1.5 text-[12px] leading-snug text-[#2a1f17] before:absolute before:-left-[5px] before:top-3 before:border-y-[5px] before:border-r-[5px] before:border-y-transparent before:border-r-[#fbf6e9]">
        {children}
      </p>
    </div>
  );
}

const boton = 'toque press press-3d pixel rounded-[5px] border border-gold-2/70 bg-gold-3/60 px-3 py-1 text-[11px] text-gold';

export function Tutorial() {
  const g = useGame();
  const s = g.state;
  const t = s.tutorial;
  const [min, setMin] = useState(false);

  // Avanza solo: se salta lo que el jugador ya haya hecho por su cuenta
  let step = pasoIndex(t.paso);
  while (step < STEPS.length && STEPS[step].done(s, g.flows)) step++;
  const paso = step < STEPS.length ? STEPS[step].id : TUTO_FIN;
  useEffect(() => {
    if (!t.done) game.tutorialStep(paso);
  }, [paso, t.done]);

  const cur = !t.done && step < STEPS.length ? STEPS[step] : null;
  // en las de comprar, cuando llega la caja se señala la compra (que puede estar en otro sitio, como en la del cuello)
  const alcanza = cur?.modo === 'compra' && !!cur.alcanza?.(s, g.flows, g.cal);
  const donde: Donde | null = cur ? (alcanza ? (cur.compra?.(s, g.flows, g.cal) ?? cur) : cur) : null;
  // antes de nada, la bienvenida del barrio: se lee y se le da a «Al lío»
  const intro = s.seenBarrioIntro !== s.barrio * 100 + s.season;
  const activo = !!cur && !min && !intro;
  const bloquea = activo && cur!.modo === 'bloquea';
  const habla = activo && (cur!.modo === 'leer' || cur!.modo === 'accion' || alcanza);
  const aLaVista = useEnPantalla(activo && !bloquea ? donde!.target : null);
  // Manolo habla junto al objetivo si está a la vista; si no, en la comanda
  const bocadillo = habla && aLaVista;
  useSpotlight(activo && !bloquea ? donde!.target : null, donde?.tab);
  if (t.done) return null;
  const finished = step >= STEPS.length;
  const base = finished ? FINAL_SAY : texto(TOUCH ? (cur!.sayTouch ?? cur!.say) : cur!.say, s);
  const say = alcanza && cur!.sayAlcanza ? texto(cur!.sayAlcanza, s) : base;
  const entendido = cur?.modo === 'leer' ? (
    <button type="button" onClick={() => game.tipSeen(leidoId(cur.id))} className={`${boton} mt-2`}>
      Entendido
    </button>
  ) : null;
  // si lo señalado no se ve, «Llévame» cambia de pestaña y baja hasta ello (en las de comprar, cuando ya alcanza)
  const llevame =
    activo && !bloquea && !aLaVista && (alcanza || cur!.modo !== 'compra' || !!cur!.compra) ? (
      <button type="button" onClick={() => senalar(donde!.target, donde!.tab)} className={`${boton} mt-2`}>
        Llévame
      </button>
    ) : null;
  // con Manolo hablando fuera (bocadillo o foco), la comanda se queda en el objetivo y la lista
  const plegada = bocadillo || bloquea || (intro && !!cur);
  const focoEl = !cur || min ? null : intro ? (
    <Foco sel='[data-tuto="intro"]' bloquea>
      {() => <p>Lee lo que pasa en el barrio y dale a «Al lío».</p>}
    </Foco>
  ) : bloquea ? (
    <Foco key={cur.id} sel={cur.target} tab={cur.tab} bloquea>
      {(via) => (
        <>
          <p className="font-semibold text-ink">{cur.goal}</p>
          {!via && <p className="mt-0.5 text-ink-3">{say}</p>}
        </>
      )}
    </Foco>
  ) : bocadillo ? (
    <Foco key={`${cur.id}-${donde!.target}`} sel={donde!.target} tapa={cur.modo === 'leer'}>
      {() => (
        <>
          <p className="font-semibold text-ink">{cur.goal}</p>
          <p className="mt-0.5 text-ink-3">{say}</p>
          {entendido}
        </>
      )}
    </Foco>
  ) : null;

  if (min)
    return (
      <button
        type="button"
        onClick={() => setMin(false)}
        className="toque press press-3d pixel mb-3 flex items-center gap-2 rounded-[5px] border border-gold-2/70 bg-surface-3 px-2 py-1 text-[10px] uppercase text-gold"
      >
        <PixelSprite name="p_manolo" size={16} /> Comandas {Math.min(step, STEPS.length)}/{STEPS.length}
      </button>
    );

  return (
    <div className="mb-1">
    {focoEl}
    <section aria-label="Comandas del aprendiz" data-tuto="comanda" className="comanda animate-rise">
      <header className="flex items-center justify-between gap-2 px-3 py-1.5">
        <h2 className="pixel text-[10px] uppercase leading-[16px] tracking-[0.06em]">
          Comandas del aprendiz · {Math.min(step, STEPS.length)}/{STEPS.length}
        </h2>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setMin(true)} className="toque h-6 min-w-6 rounded-[3px] px-1.5 text-[11px] text-ink-3 hover:bg-surface-3 hover:text-ink" aria-label="Minimizar" title="Minimizar">
            ▁
          </button>
        </div>
      </header>
      <div className="space-y-2 px-3 pb-2.5 pt-2">
        {!plegada && <Manolo>{say}</Manolo>}
        {!plegada && (entendido || llevame) && (
          <div className="flex justify-end gap-2">
            {llevame}
            {entendido}
          </div>
        )}
        <ol className="space-y-0.5 text-[12px]">
          {STEPS.map((st, i) => {
            const doneI = i < step;
            const now = i === step;
            if (i > step + 1 || i < step - 1) return null; // solo el anterior, el actual y el siguiente
            return (
              <li key={st.id} className={`flex items-center gap-1.5 ${now ? 'font-semibold text-ink' : doneI ? 'text-ink-3 line-through' : 'text-ink-4'}`}>
                <span className="pixel w-3 text-[10px]">{doneI ? '✓' : now ? '▶' : '·'}</span>
                {st.goal}
              </li>
            );
          })}
        </ol>
        <div className="flex items-center justify-between pt-0.5">
          <SaltarTutorial />
          {finished && (
            <button type="button" onClick={() => game.tutorialDone()} className={boton}>
              ¡Vamos!
            </button>
          )}
        </div>
      </div>
    </section>
    </div>
  );
}

/** Explicación de Manolo la primera vez que se abre una sección. */
export function SectionTip({ tab }: { tab: TabId }) {
  const g = useGame();
  const text = SECTION_TIPS[tab];
  // durante el tutorial ya habla Manolo en la comanda: no se pisan
  if (!text || !g.state.tutorial.done || g.state.tutorial.tips.includes(tab)) return null;
  return (
    <div className="card animate-rise mb-3 flex items-start gap-2 border-gold-2/50 px-3 py-2.5">
      <div className="min-w-0 flex-1">
        <Manolo>{text}</Manolo>
      </div>
      <button
        type="button"
        onClick={() => game.tipSeen(tab)}
        className="toque press press-3d pixel shrink-0 self-center rounded-[5px] border border-gold-2/70 bg-gold-3/60 px-2.5 py-1 text-[10px] text-gold"
      >
        Entendido
      </button>
    </div>
  );
}

/** Dónde mirar cada sección que no es una pestaña. */
const VER: Partial<Record<Feature, { selector: string; tab?: TabId }>> = {
  cuello: { selector: '[data-tuto="cuello"]', tab: 'barra' },
  reputacion: { selector: '[data-kpi="reputacion"]' },
  calendario: { selector: '[data-kpi="calendario"]' },
};

/**
 * Sección recién abierta: Er Manolo la presenta en una tarjeta que no caduca hasta que la ves o la dejas
 * para luego (antes era un aviso de unos segundos que se cerraba sin leer). De una en una, y no durante el tutorial.
 */
export function SeccionNueva() {
  const g = useGame();
  const s = g.state;
  if (!s.tutorial.done) return null;
  const f = (s.ui as Feature[]).find((x) => FEATURE_INFO[x] && !s.uiSeen.includes(x));
  if (!f) return null;
  const info = FEATURE_INFO[f];
  const tab = TABS.find((t) => t.feature === f);
  const ver = () => {
    game.markSeen(f);
    if (tab) goToTab(tab.id);
    else if (VER[f]) senalar(VER[f].selector, VER[f].tab);
  };
  return (
    <div className="card animate-rise mb-3 border-olive-2/70 px-3 py-2.5" role="status">
      <div className="mb-1.5 flex items-center gap-1.5">
        <PixelSprite name={tab?.sprite ?? 'star'} size={16} />
        <span className="pixel text-[10px] uppercase tracking-[0.06em] text-olive">Nueva sección · {info.title}</span>
      </div>
      <Manolo>{info.text}</Manolo>
      <div className="mt-2 flex justify-end gap-2">
        <button type="button" onClick={() => game.markSeen(f)} className="toque rounded-[5px] px-2.5 py-1 text-[11.5px] text-ink-3 hover:text-ink-2">
          Luego
        </button>
        <button type="button" onClick={ver} className="toque press press-3d pixel rounded-[5px] border border-gold-2/70 bg-gold-3/60 px-3 py-1 text-[10.5px] text-gold">
          Ver
        </button>
      </div>
    </div>
  );
}

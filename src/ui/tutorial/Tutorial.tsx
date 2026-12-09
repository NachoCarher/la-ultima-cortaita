// Comandas del aprendiz: tarjeta con el objetivo actual y la voz de Er Manolo. En las comandas de tocar,
// un foco oscurece todo menos lo que hay que pulsar (ver Foco.tsx); en las de esperar, solo se señala.
import { useEffect, useState } from 'react';
import { PixelSprite } from '../../sprites/PixelSprite';
import { game } from '../../store/game';
import { useGame } from '../../store/useGame';
import { TOUCH } from '../kit/touch';
import type { TabId } from '../tabs';
import { Foco, objetivo, SaltarTutorial } from './Foco';
import { FINAL_SAY, leidoId, SECTION_TIPS, STEPS } from './steps';
import { FEATURE_INFO, type Feature } from '../../engine/reveal';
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

export function Tutorial() {
  const g = useGame();
  const s = g.state;
  const t = s.tutorial;
  const [min, setMin] = useState(false);

  // Avanza solo: se salta lo que el jugador ya haya hecho por su cuenta
  let step = t.step;
  while (step < STEPS.length && STEPS[step].done(s, g.flows)) step++;
  useEffect(() => {
    if (!t.done) game.tutorialStep(step);
  }, [step, t.done]);

  const cur = !t.done && step < STEPS.length ? STEPS[step] : null;
  // antes de nada, la bienvenida del barrio: se lee y se le da a «Al lío»
  const intro = s.seenBarrioIntro !== s.barrio * 100 + s.season;
  const foco = !!cur && !cur.espera && (cur.alcanza?.(s) ?? true) && !min;
  // en partidas nuevas, también las de esperar apagan lo demás (sin bloquear: hay que seguir tirando)
  const suave = !!cur && !foco && !min && !intro && t.v2;
  useSpotlight(cur && !min && !foco && !suave ? cur.target : null, cur?.tab);
  if (t.done) return null;
  const finished = step >= STEPS.length;
  const say = finished ? FINAL_SAY : TOUCH ? (cur!.sayTouch ?? cur!.say) : cur!.say;
  const entendido = cur?.leer ? (
    <button
      type="button"
      onClick={() => game.tipSeen(leidoId(cur.id))}
      className="press press-3d pixel mt-2 rounded-[5px] border border-gold-2/70 bg-gold-3/60 px-3 py-1 text-[11px] text-gold"
    >
      Entendido
    </button>
  ) : null;
  const focoEl = suave ? (
    <Foco sel={cur!.target} tab={cur!.tab} suave tambien={['[data-tuto="grifo"]', '[data-tuto="comanda"]']} />
  ) : !foco ? null : intro ? (
    <Foco sel='[data-tuto="intro"]'>
      {() => <p>Lee lo que pasa en el barrio y dale a «Al lío».</p>}
    </Foco>
  ) : (
    <Foco sel={cur!.target} tab={cur!.tab}>
      {(via) => (
        <>
          <p className="font-semibold text-ink">{cur!.goal}</p>
          {!via && <p className="mt-0.5 text-ink-3">{say}</p>}
          {!via && entendido}
        </>
      )}
    </Foco>
  );

  if (min)
    return (
      <button
        type="button"
        onClick={() => setMin(false)}
        className="press press-3d pixel mb-3 flex items-center gap-2 rounded-[5px] border border-gold-2/70 bg-surface-3 px-2 py-1 text-[10px] uppercase text-gold"
      >
        <PixelSprite name="p_manolo" size={16} /> Comandas {Math.min(step, STEPS.length)}/{STEPS.length}
      </button>
    );

  return (
    <div className="mb-1">
    {focoEl}
    <section aria-label="Comandas del aprendiz" data-tuto="comanda" className="comanda animate-rise">
      <header className="flex items-center justify-between gap-2 px-3 py-1.5">
        <h3 className="pixel text-[10px] uppercase leading-[16px] tracking-[0.06em]">
          Comandas del aprendiz · {Math.min(step, STEPS.length)}/{STEPS.length}
        </h3>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setMin(true)} className="rounded-[3px] px-1.5 text-[11px] text-ink-3 hover:bg-surface-3 hover:text-ink" aria-label="Minimizar" title="Minimizar">
            ▁
          </button>
        </div>
      </header>
      <div className="space-y-2 px-3 pb-2.5 pt-2">
        <Manolo>{say}</Manolo>
        {entendido && <div className="text-right">{entendido}</div>}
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
            <button
              type="button"
              onClick={() => game.tutorialDone()}
              className="press press-3d pixel rounded-[5px] border border-gold-2/70 bg-gold-3/60 px-3 py-1 text-[11px] text-gold"
            >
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
  if (!text || g.state.tutorial.tips.includes(tab)) return null;
  return (
    <div className="card animate-rise mb-3 flex items-start gap-2 border-gold-2/50 px-3 py-2.5">
      <div className="min-w-0 flex-1">
        <Manolo>{text}</Manolo>
      </div>
      <button
        type="button"
        onClick={() => game.tipSeen(tab)}
        className="press press-3d pixel shrink-0 self-center rounded-[5px] border border-gold-2/70 bg-gold-3/60 px-2.5 py-1 text-[10px] text-gold"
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
        <button type="button" onClick={() => game.markSeen(f)} className="rounded-[5px] px-2.5 py-1 text-[11.5px] text-ink-3 hover:text-ink-2">
          Luego
        </button>
        <button type="button" onClick={ver} className="press press-3d pixel rounded-[5px] border border-gold-2/70 bg-gold-3/60 px-3 py-1 text-[10.5px] text-gold">
          Ver
        </button>
      </div>
    </div>
  );
}

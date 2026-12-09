// Foco del tutorial: oscurece la pantalla menos lo que hay que tocar y no deja tocar nada más.
// En las comandas de esperar, un velo más suave que no bloquea: se sigue jugando, pero se ve qué mirar.
// Siempre se puede saltar el tutorial.
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { PixelSprite } from '../../sprites/PixelSprite';
import { game } from '../../store/game';
import { visible } from '../nav';
import { TABS, TABS_ABAJO, type TabId } from '../tabs';

const PAD = 6;

/**
 * Lo que hay que tocar ahora: el objetivo si está pintado; si no, su pestaña (en móvil, «Más» si va dentro).
 * Devuelve también si es la pestaña, para decir «vete a…».
 */
export function objetivo(sel: string, tab?: TabId): { el: HTMLElement; via?: TabId } | null {
  const el = visible(sel);
  if (el) return { el };
  if (!tab) return null;
  const t = visible(`[data-tuto="tab-${tab}"]`) ?? (TABS_ABAJO.includes(tab) ? null : visible('[data-tuto="tab-mas"]'));
  return t ? { el: t, via: tab } : null;
}

// ── ¿Hay un foco que bloquea? Los avisos esperan mientras tanto (si no, caerían dentro del hueco, tapando el objetivo) ──
let bloqueando = 0;
const subs = new Set<() => void>();
const avisar = () => subs.forEach((f) => f());
export const focoBloquea = () => bloqueando > 0;
export function useFocoBloquea() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    focoBloquea,
  );
}

interface Hole {
  top: number;
  left: number;
  width: number;
  height: number;
}

const igual = (a: Hole, b: Hole) => a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height;

function holeOf(el: HTMLElement): Hole {
  const r = el.getBoundingClientRect();
  return { top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 };
}

/** Rectángulo de esquinas redondeadas como subtrazado (con evenodd, hace de agujero en el velo). */
function rrect({ top: y, left: x, width: w, height: h }: Hole, r = 8) {
  const k = Math.min(r, w / 2, h / 2);
  return `M${x + k} ${y}H${x + w - k}A${k} ${k} 0 0 1 ${x + w} ${y + k}V${y + h - k}A${k} ${k} 0 0 1 ${x + w - k} ${y + h}H${x + k}A${k} ${k} 0 0 1 ${x} ${y + h - k}V${y + k}A${k} ${k} 0 0 1 ${x + k} ${y}Z`;
}

/**
 * Velo del tutorial. Con `suave` (comandas de esperar, o de comprar mientras llega la caja) no bloquea nada y deja
 * a la vista, además del objetivo, lo que se señale en `tambien` (el grifo y la propia comanda); sin bocadillo.
 */
export function Foco({ sel, tab, suave = false, tambien = [], saltar, children }: { sel: string; tab?: TabId; suave?: boolean; tambien?: string[]; saltar?: ReactNode; children?: (via?: TabId) => ReactNode }) {
  const [hole, setHole] = useState<Hole | null>(null);
  const [extra, setExtra] = useState<Hole[]>([]);
  const [via, setVia] = useState<TabId | undefined>();
  const cur = useRef<HTMLElement | null>(null);
  const tambienKey = tambien.join('|');

  useEffect(() => {
    if (suave) return;
    bloqueando++;
    avisar();
    return () => {
      bloqueando--;
      avisar();
    };
  }, [suave]);

  useEffect(() => {
    let raf = 0;
    const frame = () => {
      const o = objetivo(sel, tab);
      if (o?.el !== cur.current) {
        cur.current = o?.el ?? null;
        // que se vea entero: si está fuera, se baja hasta él (en las de esperar, no se le mueve la pantalla al jugador)
        if (!suave) o?.el.scrollIntoView({ block: 'center' });
        setVia(o?.via);
      }
      if (!o) setHole((h) => (h ? null : h));
      else {
        const n = holeOf(o.el);
        setHole((h) => (h && igual(h, n) ? h : n));
      }
      const otros: Hole[] = [];
      for (const s of tambienKey ? tambienKey.split('|') : []) {
        const el = visible(s);
        if (el && el !== o?.el && !el.contains(o?.el ?? null)) otros.push(holeOf(el));
      }
      setExtra((prev) => (prev.length === otros.length && prev.every((h, i) => igual(h, otros[i])) ? prev : otros));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [sel, tab, suave, tambienKey]);

  if (!hole) return null;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const bottom = hole.top + hole.height;
  // el bocadillo, donde haya más sitio: encima o debajo del hueco. Si el objetivo es tan alto que no cabe
  // en ninguno de los dos, va abajo del todo, por encima del objetivo; y si no cabe entero, con scroll.
  const arriba = hole.top > vh - bottom;
  const sitio = Math.max(hole.top, vh - bottom) - 18;
  const bocadillo: React.CSSProperties =
    sitio < 170 ? { bottom: 8, maxHeight: vh * 0.5 } : arriba ? { bottom: vh - hole.top + 10, maxHeight: sitio } : { top: bottom + 10, maxHeight: sitio };
  const velo = `M0 0H${vw}V${vh}H0Z` + [hole, ...extra].map((h) => rrect(h)).join('');

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[60] animate-fade-in" aria-live="polite">
      <svg className="absolute inset-0" width={vw} height={vh} aria-hidden>
        {/* con evenodd, los huecos no se pintan y los toques pasan por ellos; el resto del velo, en las de tocar, los para */}
        <path d={velo} fillRule="evenodd" className={suave ? 'fill-black/60' : 'fill-black/85'} style={{ pointerEvents: suave ? 'none' : 'visiblePainted' }} />
      </svg>
      <div className="absolute rounded-[8px] ring-2 ring-gold shadow-[0_0_18px_2px_color-mix(in_srgb,var(--color-gold)_45%,transparent)]" style={hole} />
      {!suave && children && (
        <div
          className="pointer-events-auto absolute left-3 right-3 mx-auto max-w-[360px] overflow-y-auto rounded-[8px] border border-gold-2/60 bg-surface p-2.5 shadow-2xl shadow-black/60"
          style={bocadillo}
        >
          <div className="flex items-start gap-2">
            <div className="shrink-0 rounded-[4px] border border-line-2 bg-surface-2 p-0.5">
              <PixelSprite name="p_manolo" size={24} />
            </div>
            <div className="min-w-0 flex-1 text-[12px] leading-snug text-ink-2">
              {via && <p className="mb-1 font-semibold text-gold">Primero, vete a {TABS.find((t) => t.id === via)?.label}.</p>}
              {children(via)}
            </div>
          </div>
          <div className="mt-1.5 text-right">
            {saltar ?? <SaltarTutorial />}
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}

/** «Saltar tutorial», con confirmación: el primer toque pregunta y el segundo lo salta. */
export function SaltarTutorial() {
  const [armed, setArmed] = useState(false);
  const desarmar = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(desarmar.current), []);
  return (
    <button
      type="button"
      onClick={() => {
        if (!armed) {
          setArmed(true);
          desarmar.current = setTimeout(() => setArmed(false), 4000);
          return;
        }
        game.tutorialDone();
      }}
      className="text-[11px] text-ink-4 underline-offset-2 hover:text-ink-2 hover:underline"
    >
      {armed ? '¿Seguro? Pulsa otra vez para saltarlo' : 'Saltar tutorial'}
    </button>
  );
}

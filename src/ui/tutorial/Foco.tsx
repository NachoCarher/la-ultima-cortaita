// Foco del tutorial: oscurece la pantalla menos lo que hay que tocar y no deja tocar nada más.
// Solo en las comandas de tocar; en las de esperar no hay foco. Siempre se puede saltar el tutorial.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { PixelSprite } from '../../sprites/PixelSprite';
import { game } from '../../store/game';
import { visible } from '../nav';
import { TABS, TABS_ABAJO, type TabId } from '../tabs';

const PAD = 6;
const DARK = 'bg-black/70';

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

interface Hole {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function Foco({ sel, tab, children }: { sel: string; tab?: TabId; children: (via?: TabId) => ReactNode }) {
  const [hole, setHole] = useState<Hole | null>(null);
  const [via, setVia] = useState<TabId | undefined>();
  const cur = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const frame = () => {
      const o = objetivo(sel, tab);
      if (o?.el !== cur.current) {
        cur.current = o?.el ?? null;
        // que se vea entero: si está fuera, se baja hasta él
        o?.el.scrollIntoView({ block: 'center' });
        setVia(o?.via);
      }
      if (!o) setHole((h) => (h ? null : h));
      else {
        const r = o.el.getBoundingClientRect();
        const n = { top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 };
        setHole((h) => (h && h.top === n.top && h.left === n.left && h.width === n.width && h.height === n.height ? h : n));
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [sel, tab]);

  if (!hole) return null;
  const vh = window.innerHeight;
  const bottom = hole.top + hole.height;
  const right = hole.left + hole.width;
  // el bocadillo, donde haya más sitio: encima o debajo del hueco
  const arriba = hole.top > vh - bottom;
  const block = (style: React.CSSProperties) => <div className={`pointer-events-auto absolute ${DARK}`} style={style} />;

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[60] animate-fade-in" aria-live="polite">
      {block({ top: 0, left: 0, right: 0, height: Math.max(0, hole.top) })}
      {block({ top: bottom, left: 0, right: 0, bottom: 0 })}
      {block({ top: hole.top, left: 0, width: Math.max(0, hole.left), height: hole.height })}
      {block({ top: hole.top, left: right, right: 0, height: hole.height })}
      <div className="absolute rounded-[8px] ring-2 ring-gold shadow-[0_0_18px_2px_color-mix(in_srgb,var(--color-gold)_45%,transparent)]" style={hole} />
      <div
        className="pointer-events-auto absolute left-3 right-3 mx-auto max-w-[360px] rounded-[8px] border border-gold-2/60 bg-surface p-2.5 shadow-2xl shadow-black/60"
        style={arriba ? { bottom: vh - hole.top + 10 } : { top: bottom + 10 }}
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
          <SaltarTutorial />
        </div>
      </div>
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

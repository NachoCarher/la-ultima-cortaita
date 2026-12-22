// Foco del tutorial: Er Manolo junto a lo que hay que mirar. Solo al principio oscurece la pantalla menos lo que hay
// que tocar y no deja tocar nada más; después habla sin tapar nada. Siempre se puede saltar el tutorial.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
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

/** ¿Se ve lo bastante del rectángulo (entero, o al menos 48 px de alto) como para hablar a su lado? */
function enVista(h: Hole) {
  const alto = Math.min(h.top + h.height, window.innerHeight) - Math.max(h.top, 0);
  return alto >= Math.min(h.height, 48) && h.left + h.width > 0 && h.left < window.innerWidth;
}

/** ¿Está el objetivo pintado y dentro de la pantalla? (para saber si Manolo puede hablar a su lado) */
export function useEnPantalla(sel: string | null) {
  const [v, setV] = useState(false);
  useEffect(() => {
    if (!sel) {
      setV(false);
      return;
    }
    let raf = 0;
    const frame = () => {
      const el = visible(sel);
      setV(!!el && enVista(holeOf(el)));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [sel]);
  return v;
}

/**
 * Manolo junto a lo que hay que mirar.
 * - Con `bloquea` (solo las dos primeras cortaitas y la bienvenida), un velo oscurece todo menos el objetivo y no deja
 *   tocar nada más; si el objetivo está fuera, se baja hasta él.
 * - Sin `bloquea`, no hay velo: solo el bocadillo, que no tapa el objetivo, y se sigue jugando. El marco dorado lo pone
 *   `data-spot`. Con `tapa`, lo señalado no se puede tocar (en las de leer solo vale «Entendido»).
 */
export function Foco({ sel, tab, bloquea = false, tapa = false, saltar, children }: { sel: string; tab?: TabId; bloquea?: boolean; tapa?: boolean; saltar?: ReactNode; children?: (via?: TabId) => ReactNode }) {
  const [hole, setHole] = useState<Hole | null>(null);
  const [via, setVia] = useState<TabId | undefined>();
  const cur = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!bloquea) return;
    bloqueando++;
    avisar();
    return () => {
      bloqueando--;
      avisar();
    };
  }, [bloquea]);

  // la primera medida, antes de pintar: así Manolo sale con la página y no un fotograma después
  useLayoutEffect(() => {
    let raf = 0;
    cur.current = null;
    const frame = () => {
      // sin bloquear, solo se habla junto al objetivo si está a la vista (no junto a su pestaña: eso lo dice la comanda)
      const o = bloquea ? objetivo(sel, tab) : ((el) => (el ? { el, via: undefined } : null))(visible(sel));
      if (o?.el !== cur.current) {
        cur.current = o?.el ?? null;
        // que se vea entero: si está fuera, se baja hasta él (sin bloquear, nunca se le mueve la pantalla al jugador)
        if (bloquea) o?.el.scrollIntoView({ block: 'center' });
        setVia(o?.via);
      }
      if (!o) setHole((h) => (h ? null : h));
      else {
        const n = holeOf(o.el);
        setHole((h) => (h && igual(h, n) ? h : n));
      }
      raf = requestAnimationFrame(frame);
    };
    frame();
    return () => cancelAnimationFrame(raf);
  }, [sel, tab, bloquea]);

  if (!hole) return null;
  if (!bloquea && !enVista(hole)) return null;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  // lo que se ve del hueco (si se sale por arriba o por abajo, el bocadillo no debe irse con él)
  const top = Math.max(0, hole.top);
  const bottom = Math.min(vh, hole.top + hole.height);
  // el bocadillo, donde haya más sitio: encima o debajo del hueco. Si el objetivo es tan alto que no cabe
  // en ninguno de los dos, va abajo del todo, por encima del objetivo; y si no cabe entero, con scroll.
  const arriba = top > vh - bottom;
  const sitio = Math.max(top, vh - bottom) - 18;
  // en horizontal, centrado sobre el objetivo (sin salirse): en escritorio no queda en mitad de la pantalla
  const ancho = Math.min(360, vw - 24);
  const left = Math.max(12, Math.min(vw - ancho - 12, hole.left + hole.width / 2 - ancho / 2));
  const vertical: React.CSSProperties =
    sitio < 170 ? { bottom: 8, maxHeight: vh * 0.5 } : arriba ? { bottom: vh - top + 10, maxHeight: sitio } : { top: bottom + 10, maxHeight: sitio };
  const bocadillo: React.CSSProperties = { ...vertical, left, width: ancho };
  const velo = `M0 0H${vw}V${vh}H0Z` + rrect(hole);

  return createPortal(
    // sin fundido de entrada: en la primera visita es el texto principal, y transparente no cuenta como pintado
    <div className="pointer-events-none fixed inset-0 z-[60]" aria-live="polite">
      {bloquea && (
        <>
          <svg className="absolute inset-0" width={vw} height={vh} aria-hidden>
            {/* con evenodd, el hueco no se pinta y los toques pasan por él; el resto del velo los para */}
            <path d={velo} fillRule="evenodd" className="fill-black/85" style={{ pointerEvents: 'visiblePainted' }} />
          </svg>
          <div className="absolute rounded-[8px] ring-2 ring-gold shadow-[0_0_18px_2px_color-mix(in_srgb,var(--color-gold)_45%,transparent)]" style={hole} />
        </>
      )}
      {tapa && <div className="pointer-events-auto absolute" style={hole} aria-hidden />}
      {children && (
        <div
          className="pointer-events-auto absolute overflow-y-auto rounded-[8px] border border-gold-2/60 bg-surface p-2.5 shadow-2xl shadow-black/60"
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
          {bloquea && <div className="mt-1.5 text-right">{saltar ?? <SaltarTutorial />}</div>}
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
      className="toque min-h-6 text-[11px] text-ink-4 underline-offset-2 hover:text-ink-2 hover:underline"
    >
      {armed ? '¿Seguro? Pulsa otra vez para saltarlo' : 'Saltar tutorial'}
    </button>
  );
}

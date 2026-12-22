import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Subrayado punteado para los textos que abren globo: se sabe que hay más sin ocupar sitio. */
export const TIP_MARK = 'underline decoration-dotted decoration-ink-3 underline-offset-[3px]';

const MARGIN = 8;
const GAP = 6;

type Pos = { left: number; top: number };

/**
 * Globo con más información (lore, chistes, detalle).
 * - Ratón: se abre al pasar por encima.
 * - Dedo: un toque lo abre; otro toque en cualquier sitio lo cierra (y ese toque no pulsa lo de debajo).
 * - Teclado: se abre con el foco o con Intro/Espacio y se cierra con Escape.
 * - Lector de pantalla: el texto es la descripción del disparador (aria-describedby a un nodo oculto).
 * Se pinta en un portal con posición fija y ajustado a la pantalla, así que nunca ensancha la página.
 */
export function Tip({ children, tip, className = '', side = 'top', nombre }: { /** nombre del disparador si lo de dentro no tiene texto (una barra, un dibujo) */ nombre?: string; children: ReactNode; tip: ReactNode; className?: string; side?: 'top' | 'bottom' }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  /** Tipo del último puntero que tocó el disparador; vacío si el clic no vino de un puntero (teclado, VoiceOver). */
  const lastPointer = useRef<PointerEvent['pointerType'] | ''>('');
  const id = useId();

  // Colocar el globo encima (o debajo si no cabe) y dentro de la pantalla.
  useLayoutEffect(() => {
    if (!open || !anchor.current || !bubble.current) {
      setPos(null);
      return;
    }
    const a = anchor.current.getBoundingClientRect();
    const b = bubble.current.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const left = Math.min(Math.max(a.left + a.width / 2 - b.width / 2, MARGIN), Math.max(MARGIN, vw - MARGIN - b.width));
    const fitsAbove = a.top - GAP - b.height >= MARGIN;
    const fitsBelow = a.bottom + GAP + b.height <= vh - MARGIN;
    const below = side === 'bottom' ? fitsBelow || !fitsAbove : !fitsAbove && fitsBelow;
    const top = below ? a.bottom + GAP : a.top - GAP - b.height;
    setPos({ left, top: Math.max(MARGIN, Math.min(top, vh - MARGIN - b.height)) });
  }, [open, side, tip]);

  // Abierto: cualquier toque fuera del disparador, el desplazamiento o Escape lo cierran.
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e.type === 'pointerdown') {
        if (anchor.current?.contains(e.target as Node)) return;
        // con el dedo, el toque que cierra el globo no debe pulsar también el botón que haya debajo
        if ((e as PointerEvent).pointerType !== 'mouse') swallowNextClick();
      }
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', close, true);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', close, true);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <span
      ref={anchor}
      tabIndex={0}
      role="button"
      aria-label={nombre}
      aria-expanded={open}
      aria-describedby={id}
      className={`relative inline-flex outline-none focus-visible:rounded-[3px] focus-visible:ring-1 focus-visible:ring-gold-2 ${className}`}
      onPointerDown={(e) => (lastPointer.current = e.pointerType)}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      onClick={() => {
        if (lastPointer.current !== 'mouse') setOpen((o) => !o);
        lastPointer.current = '';
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        setOpen((o) => !o);
      }}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {/* oculto: no suma al nombre del disparador, pero aria-describedby lo lee igual */}
      <span id={id} hidden>
        {tip}
      </span>
      {open &&
        createPortal(
          <div
            ref={bubble}
            aria-hidden
            style={{ left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? 'visible' : 'hidden' }}
            className="pointer-events-none fixed z-[70] w-max max-w-[min(260px,calc(100vw-16px))] rounded-[5px] border border-line-2 bg-bg-2 px-2 py-1.5 text-left text-[12px] font-normal normal-case leading-snug tracking-normal text-ink-2 shadow-xl shadow-black/40"
          >
            {tip}
          </div>,
          document.body,
        )}
    </span>
  );
}

/** Se come el próximo clic (el que sigue al toque que cierra un globo). Si no llega pronto, se olvida. */
function swallowNextClick() {
  const eat = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    done();
  };
  const done = () => {
    document.removeEventListener('click', eat, true);
    clearTimeout(timer);
  };
  const timer = setTimeout(done, 500);
  document.addEventListener('click', eat, true);
}

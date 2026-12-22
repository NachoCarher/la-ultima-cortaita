import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Hojas abiertas, de abajo arriba: una hoja puede abrir otra (el calendario abre «Ver el año»). */
const pila: object[] = [];

/**
 * Hoja que sube desde abajo (móvil y tableta), o menú que entra por la derecha (`lado="derecha"`). Se cierra con la ✕, tocando fuera o con Escape.
 * Al abrirse, el foco entra en la hoja y la página de detrás queda inerte (ni foco ni toques);
 * al cerrarse, vuelve a quien la abrió.
 */
export function Sheet({ title, onClose, children, lado = 'abajo' }: { title: string; onClose: () => void; children: ReactNode; lado?: 'abajo' | 'derecha' }) {
  const derecha = lado === 'derecha';
  const panel = useRef<HTMLDivElement>(null);
  // el padre se repinta a menudo (bucle del juego): el efecto no depende de la identidad de onClose
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const root = document.getElementById('root');
    const yo = {};
    pila.push(yo);
    root?.setAttribute('inert', '');
    panel.current?.focus();
    // Escape cierra solo la de arriba
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && pila[pila.length - 1] === yo) close.current();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      pila.splice(pila.indexOf(yo), 1);
      if (pila.length === 0) root?.removeAttribute('inert');
      opener?.focus?.();
    };
  }, []);

  return createPortal(
    <div className={`fixed inset-0 z-[65] flex bg-black/50 backdrop-blur-[2px] animate-fade-in ${derecha ? 'items-stretch justify-end' : 'items-end justify-center'}`} onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`card overflow-y-auto shadow-2xl shadow-black/60 outline-none ${
          derecha
            ? 'animate-slide-in h-full w-[min(280px,85vw)] rounded-none border-y-0 border-r-0 pb-[max(12px,env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)]'
            : 'animate-rise max-h-[85vh] w-full max-w-[520px] rounded-b-none border-b-0 pb-[max(12px,env(safe-area-inset-bottom))]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
          <h2 className="pixel text-[10px] uppercase leading-[16px] tracking-[0.06em] text-ink-3">{title}</h2>
          <button onClick={onClose} aria-label="Cerrar" className="toque grid h-8 w-8 place-items-center rounded-[4px] text-ink-3 hover:bg-surface-3 hover:text-ink">
            ✕
          </button>
        </div>
        <div className={derecha ? 'p-2' : 'p-3'}>{children}</div>
      </div>
    </div>,
    document.body,
  );
}

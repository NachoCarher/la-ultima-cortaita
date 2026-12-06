import { money, rateFine } from '../../engine/format';

/**
 * Contenido de un botón de compra: acción, lo que da (con su unidad) y precio.
 * En móvil el botón ocupa todo el ancho y va en una línea; desde `sm`, en dos.
 */
export function BuyLabel({ verb, n, delta, cost, can }: { verb: string; n: number; delta: number; cost: number; can: boolean }) {
  const gain = delta >= 0.0005 && (
    <span className="num whitespace-nowrap text-[10.5px] text-olive" title="Beneficio extra por segundo">
      {rateFine(delta)}
    </span>
  );
  const price = <span className={`num whitespace-nowrap text-[11px] ${can ? 'text-gold' : 'text-ink-3'}`}>{money(cost)}</span>;
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="pixel whitespace-nowrap text-[11px] leading-[15px]">{n > 1 ? `${verb} ×${n}` : verb}</span>
        {gain}
        <span className="sm:hidden">{price}</span>
      </div>
      <div className="hidden sm:block">{price}</div>
    </>
  );
}

/** Clases del botón de compra en una fila: ancho completo debajo en móvil, columna fija desde `sm`. */
export const BUY_BUTTON_CLASS = 'shrink-0 text-left max-sm:basis-full sm:min-w-[132px]';

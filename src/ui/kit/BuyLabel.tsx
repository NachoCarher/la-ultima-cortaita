import { dec, fmtFine, money, rateFine } from '../../engine/format';

/** Por debajo de esto (en €/s, en valor absoluto), comprar no cambia el beneficio. */
export const GAIN_MIN = 0.0005;

/**
 * Contenido de un botón de compra: acción, lo que da (con su unidad) y precio.
 * En móvil el botón ocupa todo el ancho y va en una línea; desde `sm`, en dos.
 */
export function BuyLabel({ verb, n, delta, cost, can, estrellas }: { verb: string; n: number; delta: number; cost: number; can: boolean; estrellas?: number }) {
  // Siempre se dice qué hace la compra: verde si sube el beneficio, gris si no lo mueve (eso no te frena ahora)
  // y rojo si lo baja (p. ej., más tapas baratas quitándole camareros a las cortaitas con la sala llena).
  // Las de Fama no tocan la caja: dicen cuánta reputación objetivo ganas.
  const gain =
    estrellas !== undefined ? (
      <span className={`num whitespace-nowrap text-[10.5px] ${estrellas >= 0.005 ? 'text-olive' : 'text-ink-4'}`} title="Reputación objetivo que gana el bar">
        +{dec(Math.max(0, estrellas))} ★
      </span>
    ) : delta >= GAIN_MIN ? (
      <span className="num whitespace-nowrap text-[10.5px] text-olive" title="Beneficio extra por segundo">
        {rateFine(delta)}
      </span>
    ) : delta <= -GAIN_MIN ? (
      <span className="num whitespace-nowrap text-[10.5px] text-bad" title="Baja el beneficio: esto no es lo que te frena y le quita sitio a lo que más deja">
        −{fmtFine(-delta)} €/s
      </span>
    ) : (
      <span className="num whitespace-nowrap text-[10.5px] text-ink-4" title="No cambia el beneficio: ahora mismo esto no te frena">
        +0 €/s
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

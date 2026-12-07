import { useState } from 'react';
import { EVENT_LABEL, fechaCorta, FRANJAS } from '../../engine/calendar';
import { eventoActual, opcionElegida } from '../../engine/eventos';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { Sheet } from '../kit/Sheet';
import { CalendarCard } from './CalendarCard';
import { EVENT_CHIP, SKY } from './sky';

/**
 * Franja fina del calendario bajo los KPI, para pantallas sin columna lateral.
 * Dice en qué franja, jornada, quincena y evento estás; al tocarla abre el calendario completo.
 */
export function CalendarStrip({ enTarjeta = false, className = '' }: { enTarjeta?: boolean; className?: string }) {
  const g = useGame();
  const cal = g.cal;
  const [open, setOpen] = useState(false);
  const p = cal.progress;
  // todos los eventos, también verano e invierno: en el móvil no hay otro sitio donde verlos
  const events = cal.events;
  const evento = eventoActual(cal);
  const elegida = opcionElegida(g.state, cal);

  return (
    <div className={enTarjeta ? `min-w-0 ${className}` : 'shrink-0 px-3 pt-1.5 md:px-4'}>
      <button
        data-kpi="calendario"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`Calendario: ${FRANJAS[cal.franjaIndex].label}, jornada ${cal.j + 1}, ${cal.label}${events.length ? `, ${events.map((e) => EVENT_LABEL[e]).join(', ')}` : ''}${evento ? (elegida ? `, el bar ha elegido ${elegida.opcion.nombre}` : ', elige qué hace el bar') : ''}. Abrir el calendario completo.`}
        className={`card press block w-full rounded-[7px] px-2.5 py-1.5 text-left ${enTarjeta ? 'h-full' : ''}`}
      >
        <span className="flex items-center gap-2">
          <PixelSprite name={SKY[cal.franjaIndex].sprite} size={16} className="shrink-0" />
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11.5px] leading-tight">
            <span className="font-semibold text-ink">{FRANJAS[cal.franjaIndex].label}</span>
            <span className="text-ink-4">·</span>
            {/* en la tarjeta no cabe la fecha larga: la quincena en corto y sin jornada */}
            {enTarjeta ? (
              <span className="text-ink-3">{fechaCorta(cal)}</span>
            ) : (
              <>
                <span className="text-ink-2">Jornada {cal.j + 1}</span>
                <span className="text-ink-4">·</span>
                <span className="text-ink-3">{cal.label}</span>
              </>
            )}
            {events.map((e) => (
              <span key={e} className={EVENT_CHIP}>
                {EVENT_LABEL[e]}
              </span>
            ))}
            {evento &&
              (elegida ? (
                <span className="whitespace-nowrap text-[10.5px] text-olive">{elegida.opcion.nombre}</span>
              ) : (
                <span className="whitespace-nowrap rounded-[3px] bg-gold/20 px-1 text-[10.5px] font-semibold text-gold">Elige qué hacer</span>
              ))}
          </span>
          <span aria-hidden className="shrink-0 text-[14px] leading-none text-ink-3">›</span>
        </span>
        {/* tira de cielo en mini: lo que queda de jornada, en penumbra; la aguja marca la hora */}
        <span aria-hidden className="relative mt-1.5 block">
          <span className="relative flex h-[6px] overflow-hidden rounded-full ring-1 ring-line-2">
            {FRANJAS.map((fr, i) => (
              <span key={fr.id} className="block h-full" style={{ width: `${((FRANJAS[i + 1]?.from ?? 1) - fr.from) * 100}%`, background: SKY[i].bg }} />
            ))}
            <span className="absolute inset-y-0 right-0 bg-bg/55 transition-[width] duration-500" style={{ width: `${(1 - p) * 100}%` }} />
          </span>
          <span className="absolute -bottom-[2px] -top-[2px] w-[2px] -translate-x-1/2 rounded-full bg-gold shadow-[0_0_4px_var(--color-gold)] transition-[left] duration-500" style={{ left: `${p * 100}%` }} />
        </span>
      </button>
      {open && (
        <Sheet title="Calendario" onClose={() => setOpen(false)}>
          <CalendarCard />
        </Sheet>
      )}
    </div>
  );
}

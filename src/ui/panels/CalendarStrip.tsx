import { useState } from 'react';
import { EVENT_LABEL, FRANJAS } from '../../engine/calendar';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { Sheet } from '../kit/Sheet';
import { CalendarCard, SKY } from './CalendarCard';

/**
 * Franja fina del calendario bajo los KPI, para pantallas sin columna lateral.
 * Dice en qué franja, jornada, quincena y evento estás; al tocarla abre el calendario completo.
 */
export function CalendarStrip() {
  const g = useGame();
  const cal = g.cal;
  const [open, setOpen] = useState(false);
  const p = cal.progress;
  // invierno y verano duran meses: el chip es para lo que tiene fecha
  const events = cal.events.filter((e) => e !== 'invierno' && e !== 'verano');

  return (
    <div className="shrink-0 px-3 pt-1.5 md:px-4">
      <button
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`Calendario: ${FRANJAS[cal.franjaIndex].label}, jornada ${cal.j + 1}, ${cal.label}${events.length ? `, ${events.map((e) => EVENT_LABEL[e]).join(', ')}` : ''}. Abrir el calendario completo.`}
        className="card press block w-full rounded-[7px] px-2.5 py-1.5 text-left"
      >
        <span className="flex items-center gap-2">
          <PixelSprite name={SKY[cal.franjaIndex].sprite} size={16} className="shrink-0" />
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11.5px] leading-tight">
            <span className="font-semibold text-ink">{FRANJAS[cal.franjaIndex].label}</span>
            <span className="text-ink-4">·</span>
            <span className="text-ink-2">Jornada {cal.j + 1}</span>
            <span className="text-ink-4">·</span>
            <span className="text-ink-3">{cal.label}</span>
            {events.map((e) => (
              <span key={e} className="whitespace-nowrap rounded-[3px] bg-wood-2/60 px-1 text-[10.5px] text-beer">
                {EVENT_LABEL[e]}
              </span>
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
          <span className="absolute -bottom-[2px] -top-[2px] w-[2px] -translate-x-1/2 rounded-full bg-gold shadow-[0_0_4px_rgba(201,162,74,.7)] transition-[left] duration-500" style={{ left: `${p * 100}%` }} />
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

import { clockAt, EVENT_EFFECT, EVENT_LABEL, FRANJAS, hourPos, JORNADA } from '../../engine/calendar';
import { duration } from '../../engine/format';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';

// Cielo de cada franja: del alba al cierre. `dark` = texto claro encima.
export const SKY: { sprite: string; bg: string; dark: boolean }[] = [
  { sprite: 'sol_alba', bg: 'linear-gradient(90deg,#3d3a4f 0%,#8a5f55 45%,#c79a63 100%)', dark: true },
  { sprite: 'sol', bg: 'linear-gradient(90deg,#c9ae6e 0%,#dcc68f 50%,#cdb173 100%)', dark: false },
  { sprite: 'sol_tarde', bg: 'linear-gradient(90deg,#c08a4c 0%,#94553a 55%,#5e3644 100%)', dark: true },
  { sprite: 'luna', bg: 'linear-gradient(90deg,#3a3049 0%,#232637 45%,#181b25 100%)', dark: true },
];

const HOURS = [8, 12, 16, 20];

export function CalendarCard() {
  const g = useGame();
  const cal = g.cal;
  const left = (1 - cal.progress) * JORNADA;
  const p = cal.progress;
  const sky = SKY[cal.franjaIndex];
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PixelSprite name={sky.sprite} size={24} />
          <div className="leading-tight">
            <div className="text-[13px] font-semibold text-ink" title="Cada jornada dura 30 minutos de verdad y en el calendario cuenta una quincena. De desayuno a cierre.">Jornada {cal.j + 1}</div>
            <div className="text-[11px] text-ink-3">{cal.label}</div>
          </div>
        </div>
        <div className="text-right leading-tight">
          <div className="text-[10.5px] uppercase tracking-[0.08em] text-ink-4">Son las</div>
          <div className="pixel num text-[15px] text-gold">{clockAt(p)}</div>
        </div>
      </div>

      {/* Tira de cielo */}
      <div className="relative">
        <div className="relative flex h-[26px] overflow-hidden rounded-[4px] ring-1 ring-line-2">
          {FRANJAS.map((fr, i) => {
            const to = FRANJAS[i + 1]?.from ?? 1;
            const active = i === cal.franjaIndex;
            const s = SKY[i];
            return (
              <div
                key={fr.id}
                className="relative flex min-w-0 items-center gap-1 px-1.5"
                style={{ width: `${(to - fr.from) * 100}%`, background: s.bg }}
              >
                <span className={`flex min-w-0 items-center gap-1 ${active ? '' : 'w-full justify-center'}`} title={fr.label}>
                  <PixelSprite name={s.sprite} size={14} className={active ? '' : 'opacity-60'} />
                  {active && (
                    <span
                      className={`truncate text-[10.5px] font-semibold ${s.dark ? 'text-ink' : 'text-[#2a2418]'}`}
                      style={{ textShadow: s.dark ? '0 1px 0 rgba(0,0,0,.5)' : '0 1px 0 rgba(255,255,255,.25)' }}
                    >
                      {fr.label}
                    </span>
                  )}
                </span>
                {i > 0 && <span className="absolute inset-y-0 left-0 w-px bg-black/25" />}
              </div>
            );
          })}
          {/* lo que queda de jornada, en penumbra */}
          <div
            className="absolute inset-y-0 right-0 bg-bg/55 transition-[width] duration-500"
            style={{ width: `${(1 - p) * 100}%` }}
          />
        </div>
        {/* aguja del reloj de barra */}
        <div className="pointer-events-none absolute -top-[3px] -bottom-[3px] transition-[left] duration-500" style={{ left: `${p * 100}%` }}>
          <div className="absolute inset-y-0 -left-px w-[2px] rounded-full bg-gold shadow-[0_0_6px_rgba(201,162,74,.7)]" />
          <div className="absolute -top-[3px] -left-[4px] h-[8px] w-[8px] rotate-45 rounded-[1px] bg-gold" />
        </div>
      </div>

      {/* Horas */}
      <div className="relative h-[12px] text-[10px] text-ink-4">
        {HOURS.map((h) => {
          const x = hourPos(h);
          return (
            <span
              key={h}
              className="num absolute"
              style={{ left: `${x * 100}%`, transform: x === 0 ? 'none' : 'translateX(-50%)' }}
            >
              {String(h).padStart(2, '0')}:00
            </span>
          );
        })}
        <span className="num absolute right-0">02:00</span>
      </div>

      <div className="text-[11px] text-ink-3">Cierra en {duration(left)} reales. Cada jornada dura 30 min y cuenta como una quincena.</div>
      {cal.events.length > 0 && (
        <ul className="space-y-0.5 text-[11px] text-ink-3">
          {cal.events.map((e) => (
            <li key={e}>
              <span className="rounded-[3px] bg-wood-2/50 px-1 text-[10.5px] text-beer">{EVENT_LABEL[e]}</span> {EVENT_EFFECT[e]}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

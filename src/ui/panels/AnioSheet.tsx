import { anio, EVENT_EFFECT, EVENT_LABEL, MESES } from '../../engine/calendar';
import { PRODUCTS } from '../../content/products';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { Sheet } from '../kit/Sheet';
import { EVENT_CHIP } from './sky';

const ESTACION = { invierno: 'Invierno', verano: 'Verano' } as const;

/** «Ver el año»: las 24 quincenas con sus eventos y productos de temporada, todo leído del motor. */
export function AnioSheet({ onClose }: { onClose: () => void }) {
  const g = useGame();
  const s = g.state;
  const hoy = g.cal.q;
  const quincenas = anio();
  return (
    <Sheet title="El año en la taberna" onClose={onClose}>
      <p className="mb-2 text-[11.5px] text-ink-3">
        Cada jornada es una quincena. Así va el año, de septiembre a septiembre. Las estaciones mueven lo que se pide;
        {' '}los eventos, además, traen decisiones.
      </p>
      <ol className="space-y-1">
        {quincenas.map((x) => {
          const actual = x.q === hoy;
          const temporada = PRODUCTS.filter((p) => p.seasonal?.includes(x.q));
          const empiezaMes = x.q % 2 === 0;
          return (
            <li
              key={x.q}
              aria-current={actual ? 'date' : undefined}
              className={`rounded-[4px] px-2 py-1 ${actual ? 'bg-gold/10 ring-1 ring-gold' : empiezaMes ? 'bg-surface-2/60' : ''}`}
            >
              <div className="flex items-baseline gap-2">
                <span className={`num w-[48px] shrink-0 text-[11px] ${actual ? 'font-semibold text-gold' : 'text-ink-3'}`} title={`${x.q % 2 === 0 ? '1ª' : '2ª'} quincena de ${MESES[Math.floor(x.q / 2)]}`}>
                  {x.corta}
                </span>
                <div className="min-w-0 flex-1 space-y-0.5 text-[11px] text-ink-3">
                  {x.eventos.map((e) => (
                    <div key={e}>
                      <span className={EVENT_CHIP}>{EVENT_LABEL[e]}</span> {EVENT_EFFECT[e]}
                    </div>
                  ))}
                  {temporada.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      {temporada.map((p) => {
                        const conocido = !!s.libreta.products[p.id];
                        return (
                          <span key={p.id} className="inline-flex items-center gap-1 text-ink-2">
                            <PixelSprite name={p.sprite} size={14} muted={!conocido} />
                            {conocido ? p.name : '¿?'}
                          </span>
                        );
                      })}
                      <span className="text-ink-4">de temporada</span>
                    </div>
                  )}
                  {x.eventos.length === 0 && temporada.length === 0 && <span className="text-ink-4">Quincena tranquila</span>}
                </div>
                <span className="shrink-0 text-right text-[10px] leading-tight text-ink-4">
                  {actual && <span className="block font-semibold text-gold">Hoy</span>}
                  {x.estacion && ESTACION[x.estacion]}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      {(['invierno', 'verano'] as const).map((e) => (
        <p key={e} className="mt-2 text-[11px] text-ink-3">
          <span className={EVENT_CHIP}>{EVENT_LABEL[e]}</span> {EVENT_EFFECT[e]}
        </p>
      ))}
    </Sheet>
  );
}

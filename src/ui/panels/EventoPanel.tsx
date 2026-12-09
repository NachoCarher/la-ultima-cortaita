import { BARRIOS, LAST_BARRIO } from '../../content/barrios';
import { EVENT_LABEL } from '../../engine/calendar';
import { EVENTO_TUTORIAL, type OpcionEvento } from '../../content/eventos';
import { efectoTexto, eventoActual, GUION_SIN_EFECTO, guionPendiente, opcionElegida, opcionesDe, opcionNivel, sinElegirTexto } from '../../engine/eventos';
import { barrioDelGiro } from '../../engine/twists';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { PressButton } from '../kit/PressButton';

/**
 * Tarjeta del evento con decisión (Semana Santa, Feria, Navidad): qué puede hacer el bar,
 * lo que da cada opción y, una vez elegida, lo que está dando. Nada si no hay evento.
 */
export function EventoPanel() {
  const g = useGame();
  const s = g.state;
  const def = eventoActual(g.cal);
  if (!def) return null;
  const elegida = opcionElegida(s, g.cal);
  const enSalvador = s.barrio === LAST_BARRIO;

  if (elegida) {
    return (
      <div className="rounded-[6px] border border-olive-2/60 bg-olive-3/20 p-2.5">
        <div className="flex items-center gap-2">
          <PixelSprite name={def.sprite} size={24} />
          <div className="min-w-0 leading-tight">
            <div className="text-[10.5px] uppercase tracking-wider text-ink-3">{EVENT_LABEL[def.id]} · el bar ha elegido</div>
            <div className="text-[13px] font-semibold text-ink">{elegida.opcion.nombre}</div>
          </div>
        </div>
        <p className="mt-1 text-[11.5px] leading-snug text-olive">{efectoTexto(elegida.opcion, elegida.nivel)}</p>
        <p className="mt-0.5 text-[10.5px] leading-snug text-ink-4">Dura todo el evento. El año que viene se vuelve a elegir.</p>
      </div>
    );
  }

  return (
    <div className="rounded-[6px] border border-gold-2/60 bg-wood-2/25 p-2.5">
      <div className="flex items-start gap-2">
        <PixelSprite name={def.sprite} size={32} className="shrink-0" />
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-ink">{EVENT_LABEL[def.id]}</div>
          <p className="text-[11.5px] leading-snug text-ink-3">{def.entrada}</p>
        </div>
      </div>
      <div className="mt-2 space-y-1.5">
        {opcionesDe(s, def).map((o) => {
          const nivel = opcionNivel(s, o);
          return (
            <OpcionBoton
              key={o.id}
              o={o}
              nivel={nivel}
              onPress={() => g.elegirOpcionEvento(o.id)}
              extra={
                o.giro && (
                  <span className="rounded-[3px] bg-wood-2/70 px-1 text-[10px] text-gold">
                    {enSalvador ? `de ${BARRIOS[barrioDelGiro(o.giro)].name}, a medias` : `solo en ${BARRIOS[s.barrio].name}`}
                  </span>
                )
              }
            />
          );
        })}
      </div>
      <p className="mt-1.5 text-[10.5px] leading-snug text-ink-4">
        Lo que elijas dura todo el evento.{' '}
        {sinElegirTexto(s, g.cal, def)}
      </p>
    </div>
  );
}

/** Una opción para elegir: nombre, «la segura», lo que cuenta y lo que hace (texto generado de los números). */
function OpcionBoton({ o, nivel = 1, extra, sinEfecto, onPress }: { o: OpcionEvento; nivel?: number; extra?: React.ReactNode; sinEfecto?: string; onPress: () => void }) {
  return (
    <PressButton variant={o.giro ? 'gold' : 'olive'} onPress={onPress} className="w-full text-left">
      <span className="block">
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span className="font-semibold">{o.nombre}</span>
          {o.segura && <span className="rounded-[3px] bg-olive-3/60 px-1 text-[10px] text-olive">la segura</span>}
          {extra}
        </span>
        <span className="mt-0.5 block text-[11px] font-normal leading-snug text-ink-3">{o.lore}</span>
        <span className="mt-0.5 block text-[11px] font-normal leading-snug text-ink-2">{efectoTexto(o, nivel, sinEfecto)}</span>
      </span>
    </PressButton>
  );
}

/** El evento con guion del final del tutorial: una vez por partida, hasta que acaba la franja. */
export function EventoGuionPanel() {
  const g = useGame();
  if (!guionPendiente(g.state)) return null;
  const ev = EVENTO_TUTORIAL;
  return (
    <div data-tuto="evento-guion" className="rounded-[6px] border border-gold-2/60 bg-wood-2/25 p-2.5">
      <div className="flex items-start gap-2">
        <PixelSprite name={ev.sprite} size={32} className="shrink-0" />
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-ink">{ev.nombre}</div>
          <p className="text-[11.5px] leading-snug text-ink-3">{ev.entrada}</p>
        </div>
      </div>
      <div className="mt-2 space-y-1.5">
        {ev.opciones.map((o) => (
          <OpcionBoton key={o.id} o={o} sinEfecto={GUION_SIN_EFECTO} onPress={() => g.elegirGuion(o.id)} />
        ))}
      </div>
      <p className="mt-1.5 text-[10.5px] leading-snug text-ink-4">Lo que elijas dura hasta que acabe la franja.</p>
    </div>
  );
}

/** La tarjeta para elegir sale arriba de cada pestaña mientras no hayas elegido (en móvil y en escritorio). */
export function EventoPendiente() {
  const g = useGame();
  const guion = guionPendiente(g.state);
  const evento = !!eventoActual(g.cal) && !opcionElegida(g.state, g.cal);
  if (!guion && !evento) return null;
  return (
    <div className="mb-3 space-y-3 animate-rise">
      {guion && <EventoGuionPanel />}
      {evento && <EventoPanel />}
    </div>
  );
}

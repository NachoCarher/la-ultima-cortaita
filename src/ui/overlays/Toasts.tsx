import { useEffect, useRef, useState } from 'react';
import { ACHIEVEMENT_MAP } from '../../content/achievements';
import { BARRIOS } from '../../content/barrios';
import { CAMPAIGN_MAP } from '../../content/brunchify';
import { EVENTO_MAP, EVENTO_TUTORIAL } from '../../content/eventos';
import { EVENT_LABEL } from '../../engine/calendar';
import { efectoTexto, GUION_SIN_EFECTO } from '../../engine/eventos';
import { PARROQUIANO_MAP } from '../../content/parroquianos';
import { CINCO_ESTRELLAS, SHARE_TO_WIN } from '../../engine/economy';
import { EMPUJONES } from '../../content/upgrades';
import { quedaQueja, quedaResena } from '../../engine/empujones';
import { dec, fmt, pct } from '../../engine/format';
import type { GameEvent } from '../../engine/types';
import { PixelSprite } from '../../sprites/PixelSprite';
import { game } from '../../store/game';
import { useGame, useGameEvent } from '../../store/useGame';
import { tutorialEnCurso } from '../../engine/reveal';
import { burst, confetti, PALETTES, shake, stamp } from '../kit/fx';
import { hitoFeedback } from '../kit/feedback';
import { PressButton } from '../kit/PressButton';
import { senalarGrifo, tiradaActual, useTirada } from '../panels/tirada';
import { openShare } from '../share/ShareSheet';
import { focoBloquea, useFocoBloquea } from '../tutorial/Foco';

interface Toast {
  id: number;
  sprite: string;
  title: string;
  text: string;
  tone: 'gold' | 'olive' | 'bad' | 'muted';
  /** botón opcional del aviso (p. ej., compartir la racha) */
  accion?: { label: string; run: () => void };
}

let seq = 0;

/** Cuánto dura un aviso en pantalla (se puede cerrar antes). */
export const TOAST_MS = 30_000;
/** Cuántos se ven a la vez; los demás esperan su turno sin caducar. */
const VISIBLES = 3;

function toToast(e: GameEvent): Omit<Toast, 'id'> | null {
  switch (e.type) {
    case 'achievement': {
      const a = ACHIEVEMENT_MAP[e.id];
      return a ? { sprite: 'star', title: `Logro · ${a.name}`, text: `${a.blurb} (+1 % de ingresos)`, tone: 'gold' } : null;
    }
    case 'parroquiano': {
      const p = PARROQUIANO_MAP[e.id];
      return p ? { sprite: p.sprite, title: `Nuevo parroquiano · ${p.name}`, text: p.bonusText, tone: 'olive' } : null;
    }
    case 'liberated':
      return { sprite: 'giralda', title: `¡${BARRIOS[e.barrio].name} liberado!`, text: 'Brunchify hace las maletas. Ya puedes traspasar (en Solera) y abrir en el siguiente barrio.', tone: 'gold' };
    case 'cierre':
      return { sprite: 'aguacate', title: `Brunchify cierra en ${BARRIOS[e.barrio].name}`, text: 'Persiana abajo: la cuota se queda en el 100 % y no vuelven hasta la próxima temporada.', tone: 'gold' };
    case 'cincoEstrellas':
      return e.gana
        ? { sprite: 'star', title: '¡Cinco estrellas!', text: `Media Sevilla habla de tu bar: +${pct(CINCO_ESTRELLAS.ingresos)} de ingresos mientras la reputación no baje de ${dec(CINCO_ESTRELLAS.pierde)}.`, tone: 'gold' }
        : { sprite: 'star', title: 'Adiós a las cinco estrellas', text: `La reputación ha bajado de ${dec(CINCO_ESTRELLAS.pierde)}. Vuelve a ${dec(CINCO_ESTRELLAS.gana)} para recuperar el +${pct(CINCO_ESTRELLAS.ingresos)}.`, tone: 'muted' };
    case 'defensa': {
      const b = BARRIOS[e.barrio].name;
      switch (e.fase) {
        case 'empieza':
          return { sprite: 'aguacate', title: `Brunchify vuelve a ${b}`, text: `Tu cuota ha bajado del ${pct(SHARE_TO_WIN)}. Tienes una jornada para recuperarla; si no, el barrio vuelve a ser suyo. Mientras tanto aún puedes traspasar al siguiente.`, tone: 'bad' };
        case 'aguanta':
          return { sprite: 'giralda', title: 'Brunchify se retira otra vez', text: `${b} sigue siendo tuyo.`, tone: 'olive' };
        case 'pierde':
          return { sprite: 'aguacate', title: 'Brunchify recupera el barrio', text: `${b} vuelve a ser suyo. Hasta que llegues otra vez al ${pct(SHARE_TO_WIN)}, el traspaso reabre aquí mismo.`, tone: 'bad' };
        case 'reconquista':
          return { sprite: 'giralda', title: `${b}, otra vez tuyo`, text: 'Brunchify se vuelve a ir. Ya puedes traspasar al siguiente.', tone: 'gold' };
      }
      return null;
    }
    case 'rival': {
      const c = CAMPAIGN_MAP[e.id];
      return c ? { sprite: 'aguacate', title: `Brunchify lanza “${c.name}”`, text: `${c.effect}. Contraprográmala en la tarjeta de Brunchify antes de que te haga pupa.`, tone: 'bad' } : null;
    }
    case 'derbi':
      return { sprite: 'tele', title: e.won ? '¡Derbi ganado!' : 'Derbi perdido', text: e.won ? 'El barrio, de celebración.' : 'Luto en la barra. O manque pierda.', tone: e.won ? 'olive' : 'muted' };
    // las secciones nuevas no van aquí: Er Manolo las presenta en una tarjeta fija (SeccionNueva)
    case 'evento': {
      const ev = EVENTO_MAP[e.id];
      return e.fase === 'entrada'
        ? { sprite: ev.sprite, title: EVENT_LABEL[e.id], text: `${ev.entrada} Elige en la tarjeta de arriba.`, tone: 'gold' }
        : { sprite: ev.sprite, title: `Se acaba ${EVENT_LABEL[e.id]}`, text: ev.salida, tone: 'muted' };
    }
    case 'eventoGuion': {
      const ev = EVENTO_TUTORIAL;
      // la entrada la presenta Er Manolo en su comanda
      if (e.fase === 'entrada') return null;
      if (e.fase === 'salida') return { sprite: ev.sprite, title: `Se acaba la ${ev.nombre.toLowerCase()}`, text: ev.salida, tone: 'muted' };
      const o = ev.opciones.find((x) => x.id === e.opcion);
      return o ? { sprite: ev.sprite, title: `${ev.nombre}: «${o.nombre}»`, text: `Hasta que acabe el turno. ${efectoTexto(o, 1, GUION_SIN_EFECTO)}`, tone: 'olive' } : null;
    }
    case 'eventoOpcion': {
      if (e.quien !== 'encargado') return null;
      const ev = EVENTO_MAP[e.id];
      const o = ev.opciones.find((x) => x.id === e.opcion);
      return o ? { sprite: ev.sprite, title: `El Encargado elige «${o.nombre}»`, text: `Para ${EVENT_LABEL[e.id]}. ${efectoTexto(o)}`, tone: 'olive' } : null;
    }
    case 'queja':
      if (e.fase === 'caduca')
        return { sprite: 'boca', title: 'Se fue quejándose', text: `Nadie le hizo caso: −${dec(EMPUJONES.queja.rep)} ★ durante ${EMPUJONES.queja.dura / 60} min.`, tone: 'bad' };
      if (e.fase === 'atendida')
        return { sprite: 'cortaita', title: 'Atendido', text: `Le llegó su cortaita y se le pasó el berrinche: +${dec(EMPUJONES.queja.rep)} ★ durante ${EMPUJONES.queja.dura / 60} min.`, tone: 'olive' };
      return null;
    case 'racha': {
      const n = e.n;
      return {
        sprite: 'cortaita',
        title: `Nueva mejor racha: ×${n}`,
        text: `${n} cortaitas de libro seguidas. Er Manolo dice que esa la tira su padre.`,
        tone: 'gold',
        accion: { label: 'Compartir', run: () => openShare({ barrio: game.state.barrio, j: game.cal.j, liberated: false, racha: n }) },
      };
    }
    case 'resena': {
      const R = EMPUJONES.resena;
      const min = `${R.dura / 60} min`;
      if (e.fase === 'caduca') return { sprite: 'p_influencer', title: 'Vera se fue sin reseñar', text: 'No le llegó su cortaita a tiempo. No pasa nada… esta vez.', tone: 'muted' };
      if (e.fase !== 'hecha') return null;
      if (e.estrellas === 5) return { sprite: 'p_influencer', title: 'Vera Filter: ★★★★★', text: `«La mejor cortaita de Sevilla.» Se ha hecho viral: +${pct(R.clientes5)} de clientes durante ${min}.`, tone: 'gold' };
      if (e.estrellas === 4) return { sprite: 'p_influencer', title: 'Vera Filter: ★★★★☆', text: `«Rica, pero la espuma no era de foto.» +${pct(R.clientes4)} de clientes durante ${min}.`, tone: 'olive' };
      return { sprite: 'p_influencer', title: 'Vera Filter: ★☆☆☆☆', text: `«La peor cortaita de Sevilla.» −${dec(R.rep1)} ★ de reputación durante ${min}.`, tone: 'bad' };
    }
    case 'traspaso':
      return { sprite: 'bota', title: 'Bar traspasado', text: `+${fmt(e.solera)} de Solera criada. A empezar con más arte.`, tone: 'gold' };
    default:
      return null;
  }
}

/** Celebraciones a pantalla completa para los hitos gordos (nada con movimiento reducido). */
function juice(e: GameEvent) {
  switch (e.type) {
    case 'unlockProduct':
      confetti(45);
      // la tarjeta nueva aparece en el siguiente render
      setTimeout(() => stamp(document.querySelector(`[data-product="${e.id}"]`)), 80);
      break;
    case 'liberated':
      confetti(120);
      shake();
      break;
    case 'cierre':
      confetti(100);
      break;
    case 'traspaso':
      confetti(90);
      break;
    case 'achievement':
      confetti(36);
      break;
  }
}

const TONE: Record<Toast['tone'], string> = {
  gold: 'border-gold-2/60',
  olive: 'border-olive-2/70',
  bad: 'border-bad/50',
  muted: 'border-line-2',
};

export function Toasts() {
  const [items, setItems] = useState<Toast[]>([]);
  // mientras se tira (grifo abierto, vaso deslizando o el resultado en pantalla) los avisos esperan en cola,
  // y también mientras el foco del tutorial bloquea (los de antes se esconden hasta que se quita).
  // Durante el tutorial esperan todos: tapaban lo que señala Manolo. Salen juntos al acabar las comandas
  const foco = useFocoBloquea();
  const enTutorial = tutorialEnCurso(useGame().state);
  const tirando = useTirada().fase !== 'quieto' || foco || enTutorial;
  const cola = useRef<GameEvent[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const close = (id: number) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setItems((xs) => xs.filter((x) => x.id !== id));
  };
  const closeAll = () => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current.clear();
    setItems([]);
  };

  const show = (e: GameEvent) => {
    juice(e);
    hitoFeedback(e);
    const t = toToast(e);
    if (!t) return;
    const id = ++seq;
    setItems((xs) => [...xs, { ...t, id }]);
    if (e.type === 'liberated') burst(window.innerWidth - 160, window.innerHeight - 120, { count: 24, colors: PALETTES.oro, up: 230, spread: 200 });
  };

  // el manejador se apunta una vez: lee la tirada en el momento, no la del primer render
  useGameEvent((e) => {
    if (tiradaActual().fase !== 'quieto' || focoBloquea() || tutorialEnCurso(game.state)) cola.current.push(e);
    else show(e);
  });

  // al acabar la tirada sale lo que estaba esperando
  useEffect(() => {
    if (tirando || !cola.current.length) return;
    const pend = cola.current;
    cola.current = [];
    pend.forEach(show);
  });

  // el reloj de cada aviso empieza cuando se ve, no cuando llega
  const visibles = items.slice(0, VISIBLES);
  useEffect(() => {
    for (const t of visibles) if (!timers.current.has(t.id)) timers.current.set(t.id, setTimeout(() => close(t.id), TOAST_MS));
  });
  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), []);

  const esperan = items.length - visibles.length;
  if (foco) return null;
  return (
    <div className="pointer-events-none fixed bottom-[136px] right-3 z-50 flex w-[300px] max-w-[calc(100vw-24px)] flex-col gap-2 md:bottom-16">
      {items.length > 1 && (
        <button
          type="button"
          onClick={closeAll}
          className="pointer-events-auto self-end rounded-[4px] border border-line-2 bg-surface px-2 py-1 text-[11px] text-ink-2 shadow-lg shadow-black/40 transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold"
        >
          Cerrar todos{esperan > 0 ? ` (${esperan} más esperando)` : ''}
        </button>
      )}
      <QuejaAviso />
      <ResenaAviso />
      {visibles.map((t) => (
        <div key={t.id} className={`card animate-rise pointer-events-auto relative flex items-start gap-2.5 border px-3 py-2.5 shadow-2xl shadow-black/50 ${TONE[t.tone]}`}>
          <div className="rounded-[4px] border border-line bg-surface-2 p-0.5">
            <PixelSprite name={t.sprite} size={32} />
          </div>
          <div className="min-w-0 flex-1 pr-4">
            <div className="text-[12.5px] font-semibold text-ink">{t.title}</div>
            <div className="text-[11.5px] leading-snug text-ink-3">{t.text}</div>
            {t.accion && (
              <PressButton
                variant="gold"
                onPress={() => {
                  t.accion!.run();
                  close(t.id);
                }}
                className="mt-1.5 w-full"
              >
                <span className="pixel text-[11px]">{t.accion.label}</span>
              </PressButton>
            )}
          </div>
          <button
            type="button"
            onClick={() => close(t.id)}
            aria-label="Cerrar aviso"
            title="Cerrar"
            className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-[3px] text-ink-3 transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold"
          >
            <svg viewBox="0 0 8 8" width="8" height="8" shapeRendering="crispEdges" aria-hidden>
              <path d="M0 0h1v1h-1zM7 0h1v1h-1zM1 1h1v1h-1zM6 1h1v1h-1zM2 2h1v1h-1zM5 2h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM4 4h1v1h-1zM3 4h1v1h-1zM5 5h1v1h-1zM2 5h1v1h-1zM6 6h1v1h-1zM1 6h1v1h-1zM7 7h1v1h-1zM0 7h1v1h-1z" fill="currentColor" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}

/** La queja de ahora: no espera en la cola de avisos, que caduca a los pocos segundos. */
function QuejaAviso() {
  const g = useGame();
  const queda = quedaQueja(g.state);
  if (!g.state.empujones.queja || queda <= 0) return null;
  const Q = EMPUJONES.queja;
  return (
    <div data-tuto="queja" className="card animate-rise pointer-events-auto flex items-start gap-2.5 border border-bad/60 px-3 py-2.5 shadow-2xl shadow-black/50">
      <div className="rounded-[4px] border border-line bg-surface-2 p-0.5">
        <PixelSprite name="boca" size={32} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-[12.5px] font-semibold text-ink">¡Un cliente se queja!</span>
          <span className="num ml-auto text-[11px] text-bad">{Math.ceil(queda)} s</span>
        </div>
        <div className="text-[11.5px] leading-snug text-ink-3">
          Tírale una cortaita y frénala delante de él: si le llega, la reputación sube +{dec(Q.rep)} ★ durante {Q.dura / 60} min. Si no, baja lo mismo.
        </div>
        <PressButton variant="olive" onPress={senalarGrifo} className="mt-1.5 w-full">
          <span className="pixel text-[11px]">Tírale una cortaita</span>
        </PressButton>
      </div>
    </div>
  );
}

/** Vera Filter grabando: como la queja, no espera en la cola; caduca a los pocos segundos. */
function ResenaAviso() {
  const g = useGame();
  const queda = quedaResena(g.state);
  if (!g.state.empujones.resena || queda <= 0) return null;
  const R = EMPUJONES.resena;
  return (
    <div data-tuto="resena" className="card animate-rise pointer-events-auto flex items-start gap-2.5 border border-gold-2/70 px-3 py-2.5 shadow-2xl shadow-black/50">
      <div className="rounded-[4px] border border-line bg-surface-2 p-0.5">
        <PixelSprite name="p_influencer" size={32} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-[12.5px] font-semibold text-ink">Vera Filter está grabando</span>
          <span className="num ml-auto text-[11px] text-gold">{Math.ceil(queda)} s</span>
        </div>
        <div className="text-[11.5px] leading-snug text-ink-3">
          «Lunch en mi barrio»: tírale una cortaita. De libro, 5 ★ y +{pct(R.clientes5)} de clientes; buena, 4 ★ y +{pct(R.clientes4)}; si se queda corta, se pasa o se cae, 1 ★ y −{dec(R.rep1)} de reputación.
        </div>
        <PressButton variant="gold" onPress={senalarGrifo} className="mt-1.5 w-full">
          <span className="pixel text-[11px]">Tírale una de libro</span>
        </PressButton>
      </div>
    </div>
  );
}

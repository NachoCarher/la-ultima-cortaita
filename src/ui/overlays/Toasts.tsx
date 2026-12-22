import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { ACHIEVEMENT_MAP } from '../../content/achievements';
import { BARRIOS } from '../../content/barrios';
import { CAMPAIGN_MAP } from '../../content/brunchify';
import { cropProgress, CROPS, huertoEfecto } from '../../engine/twists';
import { EVENTO_MAP, EVENTO_TUTORIAL } from '../../content/eventos';
import { EVENT_LABEL } from '../../engine/calendar';
import { efectoTexto, GUION_SIN_EFECTO } from '../../engine/eventos';
import { PARROQUIANO_MAP } from '../../content/parroquianos';
import { CINCO_ESTRELLAS, SHARE_TO_WIN } from '../../engine/economy';
import { EMPUJONES } from '../../content/upgrades';
import { quedaQueja, quedaResena } from '../../engine/empujones';
import { dec, fmt, money, pct } from '../../engine/format';
import { counterCost, rivalEnabled } from '../../engine/rival';
import type { GameEvent, GameState } from '../../engine/types';
import { PixelSprite } from '../../sprites/PixelSprite';
import { game } from '../../store/game';
import { useGame, useGameEvent } from '../../store/useGame';
import { tutorialEnCurso } from '../../engine/reveal';
import { burst, confetti, entradaAviso, PALETTES, pulse, shake, stamp } from '../kit/fx';
import { hitoFeedback } from '../kit/feedback';
import { PressButton } from '../kit/PressButton';
import { MOVIL, useMedia } from '../kit/useMedia';
import { AppNotices } from './AppNotices';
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
  accion?: { label: string; run: () => void; variant?: 'gold' | 'olive' };
  /** #61: cultivos de un aviso de cosecha lista; el aviso se va si ya no queda ninguno por recoger */
  cosecha?: number[];
  /** #53: campaña de Brunchify que se puede contraprogramar desde el aviso; se queda fija mientras siga sin contraprogramar */
  campana?: string;
}

let seq = 0;

/** «papas, pimientos y espinacas» */
const lista = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);

/** Cuánto dura un aviso en pantalla (se puede cerrar antes). El reloj se para con el ratón o el dedo encima y con la pestaña oculta. */
export const TOAST_MS = 30_000;
/** Cuántos se ven a la vez (en el móvil, uno y los demás asoman detrás); los demás esperan su turno sin caducar. */
const VISIBLES = 3;
/** El título de la pestaña, al que se le pone «(!)» con una campaña sin contraprogramar. */
const TITULO = typeof document !== 'undefined' ? document.title : 'La Última Cortaita';

/** ¿Sigue en curso y sin contraprogramar esa campaña? Si no, su aviso ya no pinta nada. */
const campanaViva = (s: GameState, id: string) => rivalEnabled(s) && s.rival.active === id && !s.rival.countered;

function toToast(e: GameEvent, s: GameState): Omit<Toast, 'id'> | null {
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
      // si el Gabinete ya la ha contraprogramado (o tú, mientras el aviso esperaba), lo cuenta su propio aviso
      const c = CAMPAIGN_MAP[e.id];
      if (!c || !campanaViva(s, e.id)) return null;
      return { sprite: 'aguacate', title: `Brunchify lanza “${c.name}”`, text: `${c.effect} mientras dure la campaña. Contraprográmala antes de que te haga pupa.`, tone: 'bad', campana: e.id };
    }
    case 'rivalCaja': {
      const c = CAMPAIGN_MAP[e.id];
      if (!c || !campanaViva(s, e.id)) return null;
      return { sprite: 'aguacate', title: `Ya te llega para contraprogramar “${c.name}”`, text: `${c.effect} mientras dure la campaña. Con «${c.counter}» la anulas.`, tone: 'bad', campana: e.id };
    }
    case 'rivalContra': {
      // si la contraprogramas tú, su aviso se cierra con el ¡olé! y ya está
      const c = CAMPAIGN_MAP[e.id];
      if (!c || e.quien !== 'gabinete') return null;
      return { sprite: 'tele', title: `El Gabinete de prensa contraprograma “${c.name}”`, text: `${c.counter}. ${c.counterBlurb}`, tone: 'olive' };
    }
    case 'rivalEnd': {
      // contraprogramada no hace falta decir nada, y si se va porque Brunchify cierra, ya lo cuenta ese aviso
      const c = CAMPAIGN_MAP[e.id];
      if (!c || e.countered || e.cierre) return null;
      return { sprite: 'aguacate', title: `Se acaba “${c.name}”`, text: `Brunchify recoge la campaña (${c.effect}) y el barrio vuelve a lo de siempre. La próxima, contraprográmala.`, tone: 'muted' };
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
    case 'cosechaLista': {
      const listos = e.crops.filter((i) => cropProgress(s, i) >= 1);
      if (!listos.length) return null;
      const h = huertoEfecto(s);
      return {
        sprite: CROPS[listos[0]].sprite,
        title: `Cosecha lista: ${lista(listos.map((i) => CROPS[i].name.toLowerCase()))}`,
        text: `Recógela y sus tapas serán del huerto del bar ${h.jornadas} jornadas: se piden +${pct(h.demanda)} y se cobran +${pct(h.precio)}. Y +${dec(h.rep)} ★ por cultivo.`,
        tone: 'olive',
        cosecha: listos,
        accion: { label: 'Recoger y replantar', run: () => game.recogerYReplantar(listos), variant: 'olive' },
      };
    }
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

/**
 * Color de cada tono: tiñe el fondo, el borde, la franja y el halo del aviso (`.aviso`). Lo malo lleva además
 * el título en rojo, para distinguirlo de un vistazo.
 */
const TONE: Record<Toast['tone'], { color: string; titulo: string }> = {
  gold: { color: 'var(--color-gold)', titulo: 'text-ink' },
  olive: { color: 'var(--color-olive)', titulo: 'text-ink' },
  bad: { color: 'var(--color-bad)', titulo: 'text-bad' },
  muted: { color: 'var(--color-ink-4)', titulo: 'text-ink' },
};

/** Dónde va la pila: arriba de la columna principal, bajo los KPI (y la franja del calendario). */
function useAncla() {
  const [r, setR] = useState<{ top: number; left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const ancla = document.querySelector<HTMLElement>('[data-avisos-ancla]');
    if (!ancla) return;
    const medir = () => {
      const b = (ancla.querySelector('main') ?? ancla).getBoundingClientRect();
      setR((p) => (p && p.top === b.top && p.left === b.left && p.width === b.width ? p : { top: b.top, left: b.left, width: b.width }));
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(ancla);
    ro.observe(document.body);
    window.addEventListener('resize', medir);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', medir);
    };
  }, []);
  return r;
}

export function Toasts() {
  const g = useGame();
  const s = g.state;
  const movil = useMedia(MOVIL);
  const ancla = useAncla();
  const [items, setItems] = useState<Toast[]>([]);
  // mientras se tira (grifo abierto, vaso deslizando o el resultado en pantalla) los avisos esperan en cola,
  // y también mientras el foco del tutorial bloquea (los de antes se esconden hasta que se quita).
  // Durante el tutorial esperan todos: tapaban lo que señala Manolo. Salen juntos al acabar las comandas
  const foco = useFocoBloquea();
  const enTutorial = tutorialEnCurso(s);
  const tirando = useTirada().fase !== 'quieto' || foco || enTutorial;
  const cola = useRef<GameEvent[]>([]);
  const pila = useRef<HTMLDivElement>(null);
  /** lo que le queda a cada aviso (ms); el reloj solo corre si se ve, sin el ratón o el dedo encima y con la pestaña a la vista */
  const restante = useRef(new Map<number, number>());
  const parados = useRef(new Set<number>());

  const close = (id: number) => {
    restante.current.delete(id);
    parados.current.delete(id);
    setItems((xs) => xs.filter((x) => x.id !== id));
  };
  const closeAll = () => {
    restante.current.clear();
    parados.current.clear();
    setItems([]);
  };

  const show = (e: GameEvent) => {
    juice(e);
    // una campaña que el Gabinete ya ha contraprogramado no suena a Brunchify: solo el ¡olé! de la contra
    if (e.type !== 'rival' || campanaViva(game.state, e.id)) hitoFeedback(e);
    const t = toToast(e, game.state);
    if (!t) return;
    const id = ++seq;
    if (t.campana) {
      // la campaña va delante de todo; «ya te llega» sustituye al aviso de esa campaña si sigue en pantalla, y lo hace brillar
      setItems((xs) => [{ ...t, id }, ...xs.filter((x) => x.campana !== t.campana)]);
      setTimeout(() => pulse(document.querySelector<HTMLElement>(`[data-aviso="${id}"]`), 'kpi-pulse'), 60);
    } else setItems((xs) => [...xs, { ...t, id }]);
    if (e.type === 'liberated') {
      const b = pila.current?.getBoundingClientRect();
      burst(b ? b.left + b.width / 2 : window.innerWidth / 2, b ? b.top + 40 : 120, { count: 24, colors: PALETTES.oro, up: 230, spread: 200 });
    }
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

  // el aviso de la campaña se va solo en cuanto se contraprograma (aquí o en la tarjeta) o se acaba
  useEffect(() => {
    if (items.some((t) => t.campana && !campanaViva(s, t.campana))) setItems((xs) => xs.filter((t) => !t.campana || campanaViva(game.state, t.campana)));
  });

  // el de cosecha lista se va en cuanto se recoge todo lo suyo (aquí o en la pestaña Barrio)
  const recogida = (t: Toast) => !!t.cosecha && !t.cosecha.some((i) => cropProgress(game.state, i) >= 1);
  useEffect(() => {
    if (items.some(recogida)) setItems((xs) => xs.filter((t) => !recogida(t)));
  });

  // «(!)» en la pestaña mientras haya campaña sin contraprogramar
  const pendiente = rivalEnabled(s) && !!s.rival.active && !s.rival.countered;
  useEffect(() => {
    document.title = pendiente ? `(!) ${TITULO}` : TITULO;
  }, [pendiente]);
  useEffect(() => () => void (document.title = TITULO), []);

  // el reloj de cada aviso empieza cuando se ve, no cuando llega, y se para con el ratón o el dedo encima
  // en el móvil se ve uno; si delante está la campaña fija, también el siguiente, para que no los tape toda la campaña
  const visibles = items.slice(0, movil ? (items[0]?.campana ? 2 : 1) : VISIBLES);
  const vistos = useRef(visibles);
  vistos.current = visibles;
  useEffect(() => {
    let antes = performance.now();
    const reloj = setInterval(() => {
      const ahora = performance.now();
      const dt = ahora - antes;
      antes = ahora;
      if (document.hidden) return;
      for (const t of vistos.current) {
        if (t.campana || parados.current.has(t.id)) continue;
        const queda = (restante.current.get(t.id) ?? TOAST_MS) - dt;
        if (queda <= 0) close(t.id);
        else restante.current.set(t.id, queda);
      }
    }, 250);
    return () => clearInterval(reloj);
  }, []);

  const parar = (id: number, si: boolean) => (si ? parados.current.add(id) : parados.current.delete(id));
  const esperan = items.length - visibles.length;
  // móvil: arriba, bajo los KPI, sin bajar hasta la barra de pestañas (y el grifo); PC: abajo a la derecha
  const top = ancla ? ancla.top + 6 : 72;
  return (
    <>
    {!movil && (
      <div className="pointer-events-none fixed inset-x-3 top-[calc(env(safe-area-inset-top)+72px)] z-50 mx-auto max-w-[420px]">
        <AppNotices />
      </div>
    )}
    <div
      ref={pila}
      style={movil ? { top, maxHeight: `calc(100dvh - ${top}px - 96px)` } : undefined}
      className={`pointer-events-none fixed z-50 flex flex-col gap-2 ${movil ? 'inset-x-4 mx-auto max-w-[420px] overflow-y-auto' : 'bottom-16 right-3 w-[340px] max-w-[calc(100vw-24px)]'}`}
    >
      {movil && <AppNotices />}
      {!foco && (
        <>
          <QuejaAviso />
          <ResenaAviso />
          <div role="status" aria-live="polite" className="flex flex-col gap-2">
            {visibles.map((t) => (
              <Aviso
                key={t.id}
                t={t}
                deslizable={movil}
                detras={movil ? Math.min(2, esperan) : 0}
                onClose={() => close(t.id)}
                onParar={(si) => parar(t.id, si)}
              />
            ))}
          </div>
          {items.length > 1 && (
            <button
              style={movil ? undefined : { order: -1 }}
              type="button"
              onClick={closeAll}
              className="toque pointer-events-auto self-end rounded-[4px] border border-line-2 bg-surface px-2 py-1 text-[11px] text-ink-2 shadow-lg shadow-black/40 transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold"
            >
              Cerrar todos{esperan > 0 ? ` (${esperan} más esperando)` : ''}
            </button>
          )}
        </>
      )}
    </div>
    </>
  );
}

/** Un aviso. En el móvil se cierra deslizándolo hacia un lado y los que esperan asoman por debajo. */
function Aviso({ t, deslizable, detras, onClose, onParar }: { t: Toast; deslizable: boolean; detras: number; onClose: () => void; onParar: (si: boolean) => void }) {
  const tono = TONE[t.tone];
  const [dx, setDx] = useState(0);
  const desde = useRef<number | null>(null);
  const caja = useRef<HTMLDivElement>(null);
  // en PC entra deslizando con dos ondas de su color (en el móvil, sube como siempre)
  useLayoutEffect(() => {
    if (!deslizable) entradaAviso(caja.current);
  }, []);
  // si sale de la vista con el ratón encima (lo empuja una campaña), no se queda parado para siempre
  const pararRef = useRef(onParar);
  pararRef.current = onParar;
  useEffect(() => () => pararRef.current(false), []);
  const down = (e: RPointerEvent) => {
    if (e.pointerType !== 'mouse') onParar(true);
    if (deslizable && !(e.target as HTMLElement).closest('button')) desde.current = e.clientX;
  };
  const move = (e: RPointerEvent) => {
    if (desde.current !== null) setDx(e.clientX - desde.current);
  };
  const up = (e: RPointerEvent) => {
    if (e.pointerType !== 'mouse') onParar(false);
    if (desde.current === null) return;
    desde.current = null;
    if (Math.abs(dx) > 80) onClose();
    else setDx(0);
  };
  return (
    <div className="pointer-events-auto relative isolate">
      <div
        ref={caja}
        data-aviso={t.id}
        onPointerEnter={(e) => e.pointerType === 'mouse' && onParar(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && onParar(false)}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        style={{
          ['--aviso-c' as string]: tono.color,
          ...(dx ? { transform: `translateX(${dx}px)`, opacity: Math.max(0.3, 1 - Math.abs(dx) / 240) } : null),
        }}
        className={`aviso relative z-[1] flex items-start gap-2.5 px-3 py-2.5 ${deslizable ? 'animate-rise touch-pan-y' : ''}`}
      >
        <div className="rounded-[4px] border border-line bg-surface-2 p-0.5">
          <PixelSprite name={t.sprite} size={32} />
        </div>
        <div className="min-w-0 flex-1 pr-4">
          <div className={`text-[12.5px] font-semibold ${tono.titulo}`}>{t.title}</div>
          <div className="text-[11.5px] leading-snug text-ink-2">{t.text}</div>
          {t.campana && <ContraBoton />}
          {t.accion && (
            <PressButton
              variant={t.accion.variant ?? 'gold'}
              onPress={() => {
                t.accion!.run();
                onClose();
              }}
              className="mt-1.5 w-full"
            >
              <span className="pixel text-[11px]">{t.accion.label}</span>
            </PressButton>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar aviso"
          title="Cerrar"
          className="toque absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-[3px] text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold"
        >
          <svg viewBox="0 0 8 8" width="8" height="8" shapeRendering="crispEdges" aria-hidden>
            <path d="M0 0h1v1h-1zM7 0h1v1h-1zM1 1h1v1h-1zM6 1h1v1h-1zM2 2h1v1h-1zM5 2h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM4 4h1v1h-1zM3 4h1v1h-1zM5 5h1v1h-1zM2 5h1v1h-1zM6 6h1v1h-1zM1 6h1v1h-1zM7 7h1v1h-1zM0 7h1v1h-1z" fill="currentColor" />
          </svg>
        </button>
      </div>
      {/* los que esperan asoman por debajo */}
      {Array.from({ length: detras }, (_, i) => (
        <div key={i} aria-hidden className="relative -mt-[4px] h-[11px] rounded-b-[7px] border border-t-0 border-line-2 bg-surface-3 shadow-lg shadow-black/40" style={{ marginInline: 10 * (i + 1), zIndex: -i }} />
      ))}
    </div>
  );
}

/** El botón de contraprogramar del aviso de campaña: el mismo que en la tarjeta de Brunchify, con su coste en vivo. */
function ContraBoton() {
  const g = useGame();
  const c = g.state.rival.active ? CAMPAIGN_MAP[g.state.rival.active] : null;
  if (!c) return null;
  const cost = counterCost(g.flows);
  return (
    <PressButton variant="olive" affordable={g.state.cash >= cost} onPress={() => g.counterRival()} particles className="mt-1.5 w-full text-left">
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 text-[11.5px]">{c.counter}</span>
        <span className="num shrink-0 text-gold">{money(cost)}</span>
      </div>
    </PressButton>
  );
}

/** La queja de ahora: no espera en la cola de avisos, que caduca a los pocos segundos. */
function QuejaAviso() {
  const g = useGame();
  const queda = quedaQueja(g.state);
  if (!g.state.empujones.queja || queda <= 0) return null;
  const Q = EMPUJONES.queja;
  return (
    <div data-tuto="queja" style={{ ['--aviso-c' as string]: 'var(--color-bad)' }} className="aviso animate-rise pointer-events-auto flex items-start gap-2.5 px-3 py-2.5">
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
    <div data-tuto="resena" style={{ ['--aviso-c' as string]: 'var(--color-gold)' }} className="aviso animate-rise pointer-events-auto flex items-start gap-2.5 px-3 py-2.5">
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

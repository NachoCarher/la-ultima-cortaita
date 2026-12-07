// Tirar una cortaita: mantén pulsado (o la barra espaciadora) y suelta con dos deos de espuma.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { fmt } from '../../engine/format';
import { perfectHalfWidth, POUR_COOLDOWN, POUR_GOOD as GOOD, POUR_TARGET } from '../../engine/pour';
import type { PourQuality } from '../../engine/types';
import { game } from '../../store/game';
import { TOUCH } from '../kit/touch';
import { useGame } from '../../store/useGame';
import { burstAt, cajaFloat, floatText, flyChip, PALETTES, type FloatVariant } from '../kit/fx';
import { sceneBus } from '../../scene/bus';
import { PixelSprite } from '../../sprites/PixelSprite';

const FILL_TIME = 1.35; // s hasta llenar el vaso
const MAX_FILL = 1.12;
/** grosor visual de la espuma (fracción del vaso) */
const FOAM = 0.11;

const VERDICT: Record<PourQuality, { text: string; float: FloatVariant }> = {
  perfecta: { text: '¡De libro!', float: 'gold' },
  buena: { text: 'Buena, pero no de libro', float: 'muted' },
  corta: { text: 'Le falta espuma', float: 'muted' },
  pasada: { text: 'Pa’l cuñao', float: 'bad' },
};

const RACHA_TIP = 'Racha: cortaitas de libro seguidas. Cada una te da +1 % de ingresos durante un minuto (hasta +25 %). Una buena no la rompe; si te quedas corto o te pasas, se acaba.';

/** Tamaño del vaso según dónde va el grifo. */
const VASO = { lateral: 'h-[88px] w-[62px]', franja: 'h-[52px] w-[38px]', barra: 'h-[112px] w-[78px]' } as const;

/**
 * El grifo, en tres sitios: la columna lateral (escritorio), la franja de abajo (tableta)
 * y el botón del centro de la barra de pestañas (móvil).
 */
export function Grifo({ modo }: { modo: keyof typeof VASO }) {
  const g = useGame();
  const s = g.state;
  const [fill, setFill] = useState(0);
  const holding = useRef(false);
  const start = useRef(0);
  const raf = useRef(0);
  const glassRef = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  // dónde está el botón de la barra al empezar a tirar: el vaso grande sale justo encima
  const [centro, setCentro] = useState<{ x: number; top: number } | null>(null);
  const fillRef = useRef(0);
  const [, force] = useState(0);

  const cooldownLeft = Math.max(0, s.pour.readyAt - s.time);
  const ready = cooldownLeft <= 0;
  const half = perfectHalfWidth(s);

  const tickFill = useCallback((t: number) => {
    if (!holding.current) return;
    const f = Math.min(MAX_FILL, (t - start.current) / 1000 / FILL_TIME);
    fillRef.current = f;
    sceneBus.fill = f;
    setFill(f);
    raf.current = requestAnimationFrame(tickFill);
  }, []);

  const begin = useCallback(() => {
    if (holding.current || game.state.time < game.state.pour.readyAt) return;
    holding.current = true;
    sceneBus.holding = true;
    start.current = performance.now();
    raf.current = requestAnimationFrame(tickFill);
  }, [tickFill]);

  const release = useCallback(() => {
    if (!holding.current) return;
    holding.current = false;
    sceneBus.holding = false;
    cancelAnimationFrame(raf.current);
    const f = fillRef.current;
    const res = game.pour(f);
    if (res) {
      const el = glassRef.current;
      const txt = `+${fmt(res.amount, true)} €`;
      const perfect = res.quality === 'perfecta';
      // por encima del vaso, no tapando la espuma
      const r = el?.getBoundingClientRect();
      if (r) {
        floatText(r.left + r.width / 2, r.top - 12, txt, perfect ? 'gold' : 'money', { size: perfect ? 15 : 13, duration: 1800 });
        // el veredicto flota encima del dinero: no ocupa sitio en la fila, que así no cambia de tamaño
        floatText(r.left + r.width / 2, r.top - 32, VERDICT[res.quality].text, VERDICT[res.quality].float, { size: 11, duration: 1800 });
      }
      if (perfect) burstAt(el, { count: 16, colors: PALETTES.espuma, up: 190 });
      // El dinero viaja a la caja y allí se apunta, con tiempo pa leerlo
      setTimeout(() => flyChip(el, '#kpi-caja', txt, () => cajaFloat(txt, perfect ? 'gold' : 'money')), 260);
    }
    // el vaso se va al lavavajillas
    setTimeout(() => {
      fillRef.current = 0;
      sceneBus.fill = 0;
      setFill(0);
    }, 380);
  }, []);

  // Barra espaciadora (salvo si se escribe en un campo)
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      // El espacio es del grifo: que no "pulse" el último botón con foco
      e.preventDefault();
      if (tag === 'BUTTON') (e.target as HTMLElement).blur();
      if (!e.repeat) begin();
    };
    const up = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      release();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [begin, release]);

  const tirando = fill > 0;
  useLayoutEffect(() => {
    if (modo !== 'barra') return;
    const r = tirando ? boton.current?.getBoundingClientRect() : null;
    setCentro(r ? { x: r.left + r.width / 2, top: r.top } : null);
  }, [modo, tirando]);

  // refresco suave del enfriamiento del vaso
  useEffect(() => {
    if (ready) return;
    const id = setInterval(() => force((x) => x + 1), 100);
    return () => clearInterval(id);
  }, [ready]);

  const buffOn = s.pour.buffUntil > s.time;
  const level = Math.min(1, fill);
  // Cabeza de espuma de grosor fijo: su borde de arriba ES el nivel que puntúa.
  const foam = Math.min(level, FOAM);
  const overflow = fill > 1;
  const inZone = holding.current && Math.abs(fill - POUR_TARGET) <= half;
  const pct = (v: number) => `${v * 100}%`;

  const pointer = {
    onPointerDown: (e: React.PointerEvent) => {
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      begin();
    },
    onPointerUp: release,
    onPointerCancel: release,
    onPointerLeave: () => holding.current && release(),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };
  const estado = ready ? (holding.current ? 'Tirando…' : 'Mantén pa’ tirar') : 'Vaso al lavavajillas…';
  const pista = ready ? `Suelta con dos deos de espuma${TOUCH ? '' : ' · tecla espacio'}` : `${cooldownLeft.toFixed(1).replace('.', ',')} s`;
  const enfriado = 1 - cooldownLeft / POUR_COOLDOWN;
  const racha = (
    <span className="text-ink-3" title={RACHA_TIP}>
      Racha <span className="num text-ink-2">{s.pour.streak}</span>
      {buffOn && <span className="text-gold"> · +{Math.round(s.pour.buffPct * 100)} %</span>}
    </span>
  );

  // Todo (líquido, espuma y marcas) vive en la misma caja interior: lo que ves es lo que puntúa.
  // El vaso solo enseña: se tira con el botón (o la barra espaciadora).
  const glass = (
    <div ref={glassRef} aria-hidden className={`relative shrink-0 select-none ${VASO[modo]}`}>
      {/* vaso */}
      <div className="absolute inset-0 overflow-hidden rounded-b-[6px] border-2 border-t-0 border-[#d6d0bf]/70 bg-[#e9e3d1]/[0.06]" style={{ clipPath: 'polygon(0 0, 100% 0, 88% 100%, 12% 100%)' }}>
        <div className="absolute inset-0">
          {/* zona "dos deos" grabada en el cristal */}
          <div className="absolute inset-x-0 bg-gold/[0.09]" style={{ bottom: pct(POUR_TARGET - half), height: pct(half * 2) }} />
          <div className="absolute inset-x-0 border-t border-dashed border-gold/45" style={{ bottom: pct(POUR_TARGET + half) }} />
          <div className="absolute inset-x-0 border-t border-dashed border-gold/45" style={{ bottom: pct(POUR_TARGET - half) }} />
          {/* cerveza */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#c98a26] to-[#e2ad48]" style={{ height: pct(level - foam) }} />
          {/* espuma */}
          <div data-pour="foam" className="absolute inset-x-0 bg-[#f6f0e0]" style={{ bottom: pct(level - foam), height: pct(foam) }}>
            <div className="absolute inset-x-0 bottom-0 h-px bg-[#e8dcbf]" />
          </div>
          {overflow && <div className="absolute inset-x-0 top-0 h-[3px] bg-[#f6f0e0]" />}
        </div>
      </div>
      {/* regla lateral: misma escala que el vaso */}
      <div className="absolute bottom-[2px] top-0 -right-[9px] w-[5px]">
        <div className="absolute inset-x-0 rounded-[1px] bg-gold/20" style={{ bottom: pct(POUR_TARGET - GOOD), height: pct(GOOD * 2) }} />
        <div
          data-pour="zone"
          className={`absolute inset-x-0 rounded-[1px] transition-[background-color,box-shadow] duration-100 ${inZone ? 'bg-[#f3d98a] shadow-[0_0_8px_rgba(227,192,106,.8)]' : 'bg-gold/85'}`}
          style={{ bottom: pct(POUR_TARGET - half), height: pct(half * 2) }}
        />
        {/* aguja: el borde de la espuma, cruzando la regla de lado a lado */}
        {fill > 0 && (
          <div
            data-pour="needle"
            className={`absolute -left-[4px] -right-[3px] h-[2px] rounded-[1px] ${inZone ? 'bg-[#fff6dc] shadow-[0_0_6px_rgba(243,217,138,.9)]' : 'bg-[#f6f0e0] shadow-[0_0_0_1px_rgba(0,0,0,.45)]'}`}
            style={{ bottom: `calc(${pct(Math.min(1, fill))} - 1px)` }}
          />
        )}
      </div>
      {overflow && <div className="absolute -left-1 top-0 h-full w-[2px] bg-[#f6f0e0]/60" />}
    </div>
  );

  // Móvil: botón redondo en el centro de la barra de pestañas. Mientras se mantiene, el vaso sale
  // en grande encima de la barra, donde el dedo no lo tapa.
  if (modo === 'barra') {
    return (
      <div className="relative flex flex-1 justify-center">
        {/* en un portal y por encima de todo: que no lo tape ni el foco del tutorial */}
        {fill > 0 &&
          centro &&
          createPortal(
            <div
              className="pointer-events-none fixed z-[70] flex -translate-x-1/2 items-end gap-4 rounded-[8px] border border-gold-2/60 bg-surface px-4 pb-3 pt-4 shadow-2xl shadow-black/60"
              style={{ left: centro.x, bottom: window.innerHeight - centro.top + 14 }}
            >
              {glass}
              <div className="w-[92px] pb-1 text-[11px] leading-tight text-ink-3">
                Suelta con la espuma en la <span className="text-gold">franja dorada</span>
              </div>
            </div>,
            document.body,
          )}
        <button
          ref={boton}
          data-tuto="grifo"
          {...pointer}
          disabled={!ready && !holding.current}
          aria-label={ready ? `Tirar una cortaita: mantén pulsado y suelta con dos deos de espuma. Racha ${s.pour.streak}` : 'Vaso al lavavajillas'}
          className={`press relative -mt-5 grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full border-2 shadow-lg shadow-black/50 ${
            holding.current ? 'border-gold bg-gold-3' : 'border-gold-2/70 bg-surface-3'
          }`}
          style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
        >
          {/* el vaso vuelve del lavavajillas: el aro se va llenando */}
          {!ready && (
            <span aria-hidden className="absolute -inset-[2px] rounded-full" style={{ background: `conic-gradient(var(--color-olive) ${enfriado * 360}deg, transparent 0)`, mask: 'radial-gradient(circle, transparent 26px, black 27px)' }} />
          )}
          <span className={`flex flex-col items-center ${ready ? '' : 'opacity-50'}`}>
            <PixelSprite name="cortaita" size={24} />
            <span className="pixel -mt-0.5 text-[9px] uppercase text-gold">Tirar</span>
          </span>
          {/* la racha, en una chapita centrada encima del botón: sin tapar el «Tirar» */}
          {s.pour.streak > 0 && (
            <span title={RACHA_TIP} className={`num absolute -top-[15px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border px-1.5 text-[9.5px] font-semibold leading-[14px] ${buffOn ? 'border-gold bg-gold-3 text-gold' : 'border-line-2 bg-surface-2 text-ink-2'}`}>
              Racha {s.pour.streak}
              {buffOn && <> · +{Math.round(s.pour.buffPct * 100)} %</>}
            </span>
          )}
        </button>
      </div>
    );
  }

  const button = (
    <button
      data-tuto="grifo"
      {...pointer}
      disabled={!ready && !holding.current}
      className={`press press-3d relative w-full overflow-hidden rounded-[6px] border px-3 py-2 text-left disabled:cursor-default ${
        holding.current ? 'border-gold-2 bg-gold-3/50' : 'border-line-2 bg-surface-3 hover:border-gold-2/60'
      }`}
      style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
    >
      <div className="text-[12.5px] font-semibold text-ink">{estado}</div>
      <div className="text-[11px] text-ink-3">{pista}</div>
      {!ready && (
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-line">
          <div className="h-full bg-olive" style={{ width: `${enfriado * 100}%` }} />
        </div>
      )}
    </button>
  );

  if (modo === 'franja') {
    return (
      <div className="flex min-w-0 flex-none items-center gap-3">
        {glass}
        <div className="w-[190px]">{button}</div>
        {/* ancho fijo: que la fila no baile cuando cambia la racha */}
        <div className="w-[58px] shrink-0 text-right text-[11px] leading-tight">{racha}</div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <div className="pl-1 pt-1">{glass}</div>
      <div className="min-w-0 flex-1 space-y-2">
        {button}
        <div className="text-right text-[11.5px]">{racha}</div>
      </div>
    </div>
  );
}

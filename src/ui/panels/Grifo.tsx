// El botón de tirar, en tres sitios: la columna lateral (escritorio), la franja de abajo (tableta)
// y el centro de la barra de pestañas (móvil). Lo que pasa al tirar vive en tirada.ts y VentanaTirada.tsx.
import { useEffect, useRef, useState } from 'react';
import { quedaQueja, quedaResena } from '../../engine/empujones';
import { pct } from '../../engine/format';
import { perfectHalfWidth, POUR_COOLDOWN, RACHA_PASO, topeRacha } from '../../engine/pour';
import { useGame } from '../../store/useGame';
import { PixelSprite } from '../../sprites/PixelSprite';
import { pulse } from '../kit/fx';
import { TOUCH } from '../kit/touch';
import { apretar, soltar, useTirada } from './tirada';
import { Vaso } from './VentanaTirada';

const rachaTip = (tope: number) =>
  `Racha: cortaitas de libro seguidas. Cada una te da +${pct(RACHA_PASO)} de ingresos durante un minuto (hasta +${pct(tope)}). Solo cuentan las que tiras tú: el grifo automático no la sube ni la corta. Una buena no la rompe; si te quedas corto, te pasas o se te cae el vaso, se acaba.`;

/** Tamaño del vaso según dónde va el grifo (en móvil no hay: sale la ventana grande). */
const VASO = { lateral: 'h-[88px] w-[62px]', franja: 'h-[52px] w-[38px]', barra: '' } as const;

export function Grifo({ modo }: { modo: keyof typeof VASO }) {
  const g = useGame();
  const s = g.state;
  const t = useTirada();
  const [, force] = useState(0);
  const tirando = t.fase !== 'quieto';
  const holding = t.fase === 'llenando';

  const cooldownLeft = Math.max(0, s.pour.readyAt - s.time);
  const ready = cooldownLeft <= 0 && !tirando;

  // refresco suave del enfriamiento del vaso
  const enfriando = cooldownLeft > 0;
  useEffect(() => {
    if (!enfriando) return;
    const id = setInterval(() => force((x) => x + 1), 100);
    return () => clearInterval(id);
  }, [enfriando]);

  const buffOn = s.pour.buffUntil > s.time;
  // la racha se nota: salta al subir y se pone roja un momento al romperse
  const rachaRef = useRef<HTMLSpanElement>(null);
  const antes = useRef(s.pour.streak);
  const [rota, setRota] = useState(false);
  const streak = s.pour.streak;
  useEffect(() => {
    const p = antes.current;
    antes.current = streak;
    if (streak > p) return pulse(rachaRef.current, 'racha-sube');
    if (streak >= p || p === 0) return;
    setRota(true);
    pulse(rachaRef.current, 'racha-rota');
    const id = setTimeout(() => setRota(false), 1200);
    return () => clearTimeout(id);
  }, [streak]);
  // alguien se queja: el grifo se marca y la próxima tirada va a él
  const queja = quedaQueja(s) > 0;
  // Vera graba: el grifo se marca en dorado y la próxima tirada es para su reseña
  const vera = !queja && quedaResena(s) > 0;
  const marcaQueja = queja ? (
    <span aria-hidden title="Alguien se queja: tírale una cortaita" className="pixel absolute -right-1 -top-1 z-[1] grid h-[16px] w-[16px] place-items-center rounded-[3px] border border-bad bg-bad-2 text-[11px] leading-none text-bad">
      !
    </span>
  ) : (
    vera && (
      <span aria-hidden title="Vera Filter está grabando: tírale una de libro" className="pixel absolute -right-1 -top-1 z-[1] grid h-[16px] w-[16px] place-items-center rounded-[3px] border border-gold bg-gold-3 text-[10px] leading-none text-gold">
        ★
      </span>
    )
  );

  const pointer = {
    onPointerDown: (e: React.PointerEvent) => {
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      apretar();
    },
    onPointerUp: soltar,
    onPointerCancel: soltar,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };
  const estado = holding ? 'Tirando…' : tirando ? 'Deslizando…' : ready ? 'Mantén pa’ tirar' : 'Vaso al lavavajillas…';
  const pista = ready || tirando ? `Suelta con dos deos de espuma${TOUCH ? '' : ' · tecla espacio'}` : `${cooldownLeft.toFixed(1).replace('.', ',')} s`;
  const enfriado = 1 - cooldownLeft / POUR_COOLDOWN;
  const racha = (
    <span ref={rachaRef} className={`inline-block ${rota ? 'text-bad' : 'text-ink-3'}`} title={rachaTip(topeRacha(s))}>
      Racha <span className={`num ${rota ? 'text-bad' : 'text-ink-2'}`}>{s.pour.streak}</span>
      {buffOn && <span className="text-gold"> · +{Math.round(s.pour.buffPct * 100)} %</span>}
    </span>
  );

  // el vaso de la columna solo enseña: lleno mientras tiras y, si no, dónde cae la franja de la próxima
  const glass = <Vaso fill={holding ? t.fill : 0} target={holding ? t.target : s.pour.target} half={holding ? t.half : perfectHalfWidth(s)} className={VASO[modo]} />;

  // Móvil: botón redondo en el centro de la barra de pestañas. Al tirar sale la ventana grande.
  if (modo === 'barra') {
    return (
      <div className="relative flex flex-1 justify-center">
        <button
          data-tuto="grifo"
          {...pointer}
          disabled={!ready && !tirando}
          aria-label={`${queja ? 'Alguien se queja: tírale una cortaita. ' : vera ? 'Vera Filter está grabando: tírale una de libro. ' : ''}${ready ? `Tirar una cortaita: mantén pulsado y suelta con dos deos de espuma. Racha ${s.pour.streak}` : 'Vaso al lavavajillas'}`}
          className={`press relative -mt-5 grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full border-2 shadow-lg shadow-black/50 ${
            holding ? 'border-gold bg-gold-3' : queja ? 'border-bad bg-surface-3' : vera ? 'border-gold bg-surface-3' : 'border-gold-2/70 bg-surface-3'
          }`}
          style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
        >
          {/* el vaso vuelve del lavavajillas: el aro se va llenando */}
          {cooldownLeft > 0 && !tirando && (
            <span aria-hidden className="absolute -inset-[2px] rounded-full" style={{ background: `conic-gradient(var(--color-olive) ${enfriado * 360}deg, transparent 0)`, mask: 'radial-gradient(circle, transparent 26px, black 27px)' }} />
          )}
          <span className={`flex flex-col items-center ${ready || tirando ? '' : 'opacity-50'}`}>
            <PixelSprite name="cortaita" size={24} />
            <span className="pixel -mt-0.5 text-[9px] uppercase text-gold">Tirar</span>
          </span>
          {marcaQueja}
          {/* la racha, en una chapita centrada encima del botón: sin tapar el «Tirar» */}
          {(s.pour.streak > 0 || rota) && (
            <span ref={rachaRef} title={rachaTip(topeRacha(s))} className={`num absolute -top-[15px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border px-1.5 text-[9.5px] font-semibold leading-[14px] ${rota ? 'border-bad bg-bad-2 text-bad' : buffOn ? 'border-gold bg-gold-3 text-gold' : 'border-line-2 bg-surface-2 text-ink-2'}`}>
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
      disabled={!ready && !tirando}
      className={`press press-3d relative w-full overflow-hidden rounded-[6px] border px-3 py-2 text-left disabled:cursor-default ${
        holding ? 'border-gold-2 bg-gold-3/50' : queja ? 'border-bad bg-surface-3' : vera ? 'border-gold bg-surface-3' : 'border-line-2 bg-surface-3 hover:border-gold-2/60'
      }`}
      style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
    >
      <div className="text-[12.5px] font-semibold text-ink">{estado}</div>
      <div className={`text-[11px] ${queja && !tirando ? 'text-bad' : vera && !tirando ? 'text-gold' : 'text-ink-3'}`}>
        {queja && !tirando ? '¡Tírale una al que se queja!' : vera && !tirando ? '¡Una de libro pa’ Vera, que graba!' : pista}
      </div>
      {cooldownLeft > 0 && !tirando && (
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

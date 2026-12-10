// La ventana grande de la tirada: el vaso en grande mientras llenas y, al soltar, la barra por donde se desliza.
// Va por encima de todo (también del foco del tutorial). Se juega con el botón de tirar, tocando la ventana
// o con la barra espaciadora.
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { EMPUJONES } from '../../content/upgrades';
import { dec, fmt } from '../../engine/format';
import { POUR_GOOD, tipHalfWidth } from '../../engine/pour';
import type { PourQuality } from '../../engine/types';
import { lienzoDe, personSprite, regularSprite, type Pose } from '../../scene/people';
import { PixelSprite } from '../../sprites/PixelSprite';
import { game } from '../../store/game';
import { burst, cajaFloat, floatText, flyChip, PALETTES, shake, type FloatVariant } from '../kit/fx';
import { TOUCH } from '../kit/touch';
import { apretar, hablaManolo, soltar, useTirada, type Cliente } from './tirada';

/** grosor visual de la espuma (fracción del vaso) */
const FOAM = 0.11;
const pct = (v: number) => `${v * 100}%`;

export const VERDICT: Record<PourQuality, { text: string; float: FloatVariant }> = {
  perfecta: { text: '¡De libro!', float: 'gold' },
  buena: { text: 'Buena, pero no de libro', float: 'muted' },
  corta: { text: 'Le falta espuma', float: 'muted' },
  pasada: { text: 'Pa’l cuñao', float: 'bad' },
};

/** El sello del vaso roto: va cambiando. */
const CRASH_SELLO = ['¡Crash!', '¡Cataplán!', '¡Plof!', '¡Ojú!', '¡Al suelo!', '¡Zas!'];

/** Lo que suelta Er Manolo cuando se rompe un vaso (no siempre: que no canse). */
const CRASH_MANOLO = [
  'Eso va a tu cuenta, miarma.',
  'Quillo, que la barra no es el tobogán de Isla Mágica.',
  'Has roto más vasos que una boda en Dos Hermanas.',
  'Al suelo no se le sirve, que no paga.',
  'Que es una cortaita, niño, no una bola de petanca.',
  'Con ese pulso, mejor ponte a pelar papas.',
  'Ni en la Feria se rompen tantos, chiquillo.',
  'Ese vaso tenía más años que yo. Bueno, casi.',
  'La próxima la sirves con la mano, como en el 82.',
];

/**
 * El vaso: líquido, espuma y franja en la misma caja interior, así que lo que ves es lo que puntúa.
 * Solo enseña; se tira con el botón, la ventana o la barra espaciadora.
 */
export function Vaso({ fill, target, half, className, regla = true }: { fill: number; target: number; half: number; className: string; regla?: boolean }) {
  const level = Math.min(1, fill);
  // cabeza de espuma de grosor fijo: su borde de arriba ES el nivel que puntúa
  const foam = Math.min(level, FOAM);
  const overflow = fill > 1;
  const inZone = fill > 0 && Math.abs(fill - target) <= half;
  return (
    <div aria-hidden className={`relative shrink-0 select-none ${className}`}>
      <div className="absolute inset-0 overflow-hidden rounded-b-[6px] border-2 border-t-0 border-[#d6d0bf]/70 bg-[#e9e3d1]/[0.06]" style={{ clipPath: 'polygon(0 0, 100% 0, 88% 100%, 12% 100%)' }}>
        <div className="absolute inset-0">
          {/* zona "dos deos" grabada en el cristal */}
          <div className={`absolute inset-x-0 transition-colors duration-100 ${inZone ? 'bg-gold/25' : 'bg-gold/[0.09]'}`} style={{ bottom: pct(target - half), height: pct(half * 2) }} />
          <div className="absolute inset-x-0 border-t border-dashed border-gold/60" style={{ bottom: pct(target + half) }} />
          <div className="absolute inset-x-0 border-t border-dashed border-gold/60" style={{ bottom: pct(target - half) }} />
          {/* cerveza */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#c98a26] to-[#e2ad48]" style={{ height: pct(level - foam) }} />
          {/* espuma */}
          <div data-pour="foam" className="absolute inset-x-0 bg-[#f6f0e0]" style={{ bottom: pct(level - foam), height: pct(foam) }}>
            <div className="absolute inset-x-0 bottom-0 h-px bg-[#e8dcbf]" />
          </div>
          {overflow && <div className="absolute inset-x-0 top-0 h-[3px] bg-[#f6f0e0]" />}
        </div>
      </div>
      {regla && (
        // regla lateral: misma escala que el vaso
        <div className="absolute bottom-[2px] top-0 -right-[9px] w-[5px]">
          <div className="absolute inset-x-0 rounded-[1px] bg-gold/20" style={{ bottom: pct(target - POUR_GOOD), height: pct(POUR_GOOD * 2) }} />
          <div
            data-pour="zone"
            className={`absolute inset-x-0 rounded-[1px] transition-[background-color,box-shadow] duration-100 ${inZone ? 'bg-[#f3d98a] shadow-[0_0_8px_rgba(227,192,106,.8)]' : 'bg-gold/85'}`}
            style={{ bottom: pct(target - half), height: pct(half * 2) }}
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
      )}
      {overflow && <div className="absolute -left-1 top-0 h-full w-[2px] bg-[#f6f0e0]/60" />}
    </div>
  );
}

/** El cliente de la tira, de perfil mirando al grifo, con los mismos píxeles que en la cámara. */
function Persona({ c, pose }: { c: Cliente; pose: Pose }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const b = c.regular ? regularSprite(c.regular, c.cfg, pose, true, 0) : personSprite(c.cfg, pose, true);
    cv.width = b.w;
    cv.height = b.h;
    const ctx = cv.getContext('2d')!;
    ctx.clearRect(0, 0, b.w, b.h);
    ctx.drawImage(b.c, 0, 0);
  }, [c, pose]);
  // 72 px son los 24 de alto de una persona; si sobresale (el palo selfie), el lienzo crece y el cuerpo no se mueve
  const L = c.regular ? lienzoDe(c.regular, pose) : { top: 0, right: 0 };
  return (
    <canvas
      ref={ref}
      className="crisp relative block w-auto"
      style={{ imageRendering: 'pixelated', height: 72 + L.top * 3, left: -L.right * 1.5 }}
    />
  );
}

export function VentanaTirada() {
  const t = useTirada();
  const vaso = useRef<HTMLDivElement>(null);
  const vasito = useRef<HTMLDivElement>(null);
  const tira = useRef<HTMLDivElement>(null);
  const clienteRef = useRef<HTMLDivElement>(null);
  const hechos = useRef({ n: 0, pour: false, final: false });

  // Barra espaciadora: mantener para tirar, soltar para cerrar el grifo y pulsar otra vez para frenar el vaso
  useEffect(() => {
    const campo = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    };
    const down = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || campo(e)) return;
      // el espacio es del grifo: que no "pulse" el último botón con foco
      e.preventDefault();
      if ((e.target as HTMLElement)?.tagName === 'BUTTON') (e.target as HTMLElement).blur();
      if (!e.repeat) apretar();
    };
    const up = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || campo(e)) return;
      e.preventDefault();
      soltar();
    };
    // si se pierde el foco con el grifo abierto, se cierra; y se suelta el dedo donde se suelte
    // (al empezar tocando la ventana, esta deja de recibir toques mientras llenas)
    const blur = () => soltar();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    window.addEventListener('pointerup', blur);
    window.addEventListener('pointercancel', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
      window.removeEventListener('pointerup', blur);
      window.removeEventListener('pointercancel', blur);
    };
  }, []);

  // Efectos, una vez por tirada: la espuma al clavarla, y el dinero (o los cristales) al acabar
  useEffect(() => {
    const h = hechos.current;
    if (h.n !== t.n) hechos.current = { n: t.n, pour: false, final: false };
    const hh = hechos.current;
    if (t.fase === 'llenando' || t.fase === 'quieto') return;
    if (!hh.pour && t.pour) {
      hh.pour = true;
      const r = vaso.current?.getBoundingClientRect();
      if (r && t.pour === 'perfecta') {
        // rebosa: más espuma cuanta más racha
        const racha = Math.min(25, game.state.pour.streak);
        const y = r.bottom - r.height * Math.min(1, t.fill);
        burst(r.left + r.width / 2, y, { count: 22 + racha * 3, colors: PALETTES.espuma, width: r.width * 0.8, spread: 260, up: 300, size: 2, life: 1.5 });
      }
    }
    if (!hh.final && t.fase === 'final' && t.res) {
      hh.final = true;
      const res = t.res;
      const txt = `+${fmt(res.amount, true)} €`;
      const de = (t.desliza ? (res.slide === 'rota' ? tira.current : clienteRef.current) : vaso.current)?.getBoundingClientRect();
      if (res.slide === 'rota') {
        // el vaso cae por la punta: cristales y temblor
        setTimeout(() => {
          const r = tira.current?.getBoundingClientRect();
          if (r) burst(r.right - 14, r.top + r.height - 18, { count: 30, colors: PALETTES.cristal, spread: 240, up: 220, size: 2, life: 1.3 });
          shake();
        }, 260);
        return;
      }
      if (de) {
        const propina = res.slide === 'propina';
        floatText(de.left + de.width / 2, de.top - 8, txt, propina || res.quality === 'perfecta' ? 'gold' : 'money', { size: propina ? 18 : 15, duration: 1800 });
        if (propina) burst(de.left + de.width / 2, de.top + 10, { count: 18, colors: PALETTES.oro, spread: 160, up: 200, size: 2 });
      }
      const el = t.desliza ? clienteRef.current : vaso.current;
      setTimeout(() => flyChip(el, '#kpi-caja', txt, () => cajaFloat(txt, res.quality === 'perfecta' || res.slide === 'propina' ? 'gold' : 'money')), 300);
      // el que se quejaba, atendido: la estrella se va a la reputación
      if (res.atendida) setTimeout(() => flyChip(el, '[data-kpi="reputacion"]', `+${dec(EMPUJONES.queja.rep)} ★`), 650);
    }
  }, [t]);

  if (t.fase === 'quieto') return null;
  const corriendo = t.fase === 'deslizando';
  const final = t.fase === 'final';
  const rota = final && t.res?.slide === 'rota';
  const llega = final && !rota && t.desliza;
  const c = t.cliente;
  const tip = tipHalfWidth(game.state);
  // dónde se pinta el vaso en la tira (al llegar se lo queda el cliente en la mano)
  const pos = rota ? 1.04 : t.pos;
  const crash = rota ? CRASH_MANOLO[Math.floor(t.n / 3) % CRASH_MANOLO.length] : null;
  const sello = CRASH_SELLO[t.n % CRASH_SELLO.length];
  const habla = hablaManolo(t);

  const titulo =
    t.fase === 'llenando'
      ? <>Suelta con la espuma en la <span className="text-gold">raya dorada</span></>
      : corriendo
        ? <>¡Frénala delante {c?.manolo ? 'de Er Manolo' : c?.queja ? 'del que se queja' : c?.resena ? 'de Vera, que graba' : 'del cliente'}! <span className="text-ink-3">{TOUCH ? 'Toca' : 'Pulsa espacio'}</span></>
        : rota
          ? <span className="text-bad">{c?.queja ? 'Se ha caído… y ahora se queja más' : c?.resena ? 'Se ha caído… y Vera lo ha grabado todo' : 'Se ha caído de la barra'}</span>
          : t.res?.estrellas
            ? <span className={t.res.estrellas === 1 ? 'text-bad' : 'text-gold'}>Vera la reseña: {'★'.repeat(t.res.estrellas)}{'☆'.repeat(5 - t.res.estrellas)}</span>
          : t.res?.atendida
            ? <span className="text-olive">¡Atendido! Se le pasa el berrinche</span>
            : t.res?.slide === 'propina'
            ? <span className="text-gold">¡Justo delante! Propina</span>
            : t.pour
              ? <span className={t.pour === 'perfecta' ? 'text-gold' : 'text-ink-2'}>{VERDICT[t.pour].text}</span>
              : null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tirando una cortaita"
      onPointerDown={(e) => {
        if (!corriendo && !final) return;
        e.preventDefault();
        apretar();
      }}
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center gap-3 bg-bg/90 px-4 backdrop-blur-[2px] pb-6 animate-fade-in max-md:pb-[92px] ${corriendo || final ? 'cursor-pointer' : 'pointer-events-none'}`}
      style={{ touchAction: 'none' }}
    >
      <p className="min-h-[18px] text-center text-[13px] font-semibold leading-tight text-ink" aria-live="polite">
        {titulo}
      </p>

      {/* el vaso en grande; al soltar se encoge para dejar paso a la barra */}
      <div
        className="relative grid place-items-center transition-[transform,opacity] duration-300 ease-out"
        style={t.desliza && t.fase !== 'llenando' ? { transform: 'scale(.55) translateY(18%)', opacity: 0.35 } : undefined}
      >
        <div ref={vaso}>
          <Vaso fill={t.fill} target={t.target} half={t.half} className="h-[min(52dvh,440px)] w-[calc(min(52dvh,440px)*0.68)]" />
        </div>
        {/* ¡Clavá!: el sello grande encima del vaso */}
        {t.pour === 'perfecta' && t.fase !== 'llenando' && !rota && (
          <span className="pointer-events-none absolute inset-0 grid place-items-center">
            <span key={t.n} className="sello sello-grande">
              ¡Clavá!
            </span>
          </span>
        )}

      </div>

      {/* la barra: el grifo a la izquierda y el cliente donde esté en la cámara */}
      {t.desliza && c && (
        <div ref={tira} className="relative h-[100px] w-[min(92vw,560px)] shrink-0">
          {/* zona de propina */}
          <div
            className={`absolute bottom-[22px] h-[78px] rounded-t-[4px] border-x border-dashed border-gold/60 transition-colors ${llega && t.res?.slide === 'propina' ? 'bg-gold/30' : 'bg-gold/[0.12]'}`}
            style={{ left: `calc(24px + (100% - 48px) * ${c.frac - tip})`, width: `calc((100% - 48px) * ${tip * 2})` }}
          />
          {/* el cliente */}
          <div ref={clienteRef} className="absolute bottom-[22px] -translate-x-1/2" style={{ left: `calc(24px + (100% - 48px) * ${c.frac})` }}>
            <Persona c={c} pose={llega ? 'drink' : 'stand'} />
            {/* el que se queja lleva su «!» hasta que le llega; luego, el sello */}
            {c.queja && !(llega && t.res?.atendida) && (
              <span aria-hidden className="pixel absolute -top-[14px] left-1/2 grid h-[16px] w-[16px] -translate-x-1/2 place-items-center rounded-[3px] border border-bad bg-bad-2 text-[11px] leading-none text-bad">
                !
              </span>
            )}
            {/* Vera graba: su estrella encima hasta que la prueba; luego, las estrellas de la reseña */}
            {c.resena && !(llega && t.res?.estrellas) && (
              <span aria-hidden className="pixel absolute -top-[14px] left-1/2 grid h-[16px] w-[16px] -translate-x-1/2 place-items-center rounded-[3px] border border-gold bg-gold-3 text-[10px] leading-none text-gold">
                ★
              </span>
            )}
            {llega && t.res?.estrellas && (
              <span key={t.n} className={`sello sello-atendido top-[6px] whitespace-nowrap ${c.frac > 0.6 ? 'right-full mr-2' : 'left-full ml-2'}`}>
                {'★'.repeat(t.res.estrellas)}
              </span>
            )}
            {llega && t.res?.atendida && (
              // al lado del cliente (por el lado con sitio), que encima sube el dinero
              <span key={t.n} className={`sello sello-atendido top-[6px] whitespace-nowrap ${c.frac > 0.6 ? 'right-full mr-2' : 'left-full ml-2'}`}>
                ¡Atendido!
              </span>
            )}
          </div>
          {/* la barra de mármol y su frente de madera */}
          <div className="absolute inset-x-0 bottom-0 h-[22px] overflow-hidden rounded-[3px] border border-wood-2 bg-wood">
            <div className="h-[6px] bg-[#e6dfcf]" />
            <div className="h-px bg-wood-2/60" />
          </div>
          {/* el grifo */}
          <div className="absolute bottom-[20px] left-0">
            <PixelSprite name="grifo" size={28} />
          </div>
          {/* el vaso roto: el sello, justo encima de la punta de la barra (fuera del vaso, que está apagado,
              y lejos de la frase de Er Manolo, que va debajo) */}
          {rota && (
            <span key={t.n} className="sello sello-crash" style={{ right: '2px', top: '-38px' }}>
              {sello}
            </span>
          )}
          {/* el vaso que corre */}
          {!llega && (
            <div
              ref={vasito}
              className="absolute bottom-[18px] -translate-x-1/2"
              style={{
                left: `calc(24px + (100% - 48px) * ${pos})`,
                transform: rota ? 'translate(-50%, 70px) rotate(75deg)' : undefined,
                opacity: rota ? 0 : 1,
                transition: rota ? 'left .25s linear, transform .5s .2s ease-in, opacity .25s .55s' : undefined,
              }}
            >
              <PixelSprite name="cortaita" size={30} />
            </div>
          )}
        </div>
      )}

      {/* Er Manolo, de vez en cuando, cuando se rompe uno */}
      {habla && crash && (
        <div className="flex max-w-[340px] items-center gap-2 rounded-[6px] border border-line-2 bg-surface px-2.5 py-1.5 text-[12px] text-ink-2 animate-fade-in">
          <PixelSprite name="p_manolo" size={22} />
          <span>«{crash}»</span>
        </div>
      )}
    </div>,
    document.body,
  );
}

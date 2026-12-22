// CÁM 1 · BARRA: la ventana de TabernaOS que enseña el bar en directo.
import { useEffect, useMemo, useRef, useState } from 'react';
import { BARRIOS } from '../content/barrios';
import { PARROQUIANO_MAP } from '../content/parroquianos';
import { clockAt } from '../engine/calendar';
import { game } from '../store/game';
import { useGame } from '../store/useGame';
import { Tip } from '../ui/kit/Primitives';
import { useMedia } from '../ui/kit/useMedia';
import { chatCtx, fraseDelMomento } from './chatter';
import { AZULEJO } from './pal';
import { mix } from './world';
import { BarWorld, H, PERSON_Y } from './world';

const FPS = 15;

/** Azulejo de 8×8 como imagen de fondo (para el marco de la cámara). */
const azulejos = new Map<number, string>();
export function azulejoUrl(barrio: number) {
  let url = azulejos.get(barrio);
  if (!url) azulejos.set(barrio, (url = `url("${azulejoDataUri(barrio)}")`));
  return url;
}

/** El mismo azulejo como data URI de SVG (la tarjeta para compartir lo pinta en un canvas). */
export function azulejoDataUri(barrio: number) {
  const pal = AZULEJO[barrio] ?? AZULEJO[0];
  const T = ['31000013', '11022011', '00211200', '02133120', '02133120', '00211200', '11022011', '31000013'];
  // en el marco, más apagado que en la pared: que no le robe protagonismo a la escena
  const dim = (c: string, t: number) => mix(c, '#2a1f17', t);
  const col: Record<string, string> = { '0': dim(pal[3], 0.45), '1': dim(pal[0], 0.3), '2': dim(pal[1], 0.4), '3': dim(pal[2], 0.3) };
  let rects = '';
  T.forEach((r, y) => [...r].forEach((c, x) => (rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${col[c]}"/>`)));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">${rects}<rect x="0" y="0" width="8" height="1" fill="#000" opacity=".12"/><rect x="0" y="0" width="1" height="8" fill="#000" opacity=".12"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function BarScene() {
  const g = useGame();
  const s = g.state;
  // lo que pasa en la barra solo cambia con el barrio y la jornada
  const ctxAhora = useMemo(() => chatCtx(s, g.cal), [s.barrio, g.cal.j]);
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useMemo(() => new BarWorld(), []);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const [dims, setDims] = useState({ W: 300, scale: 3, crop: 0 });
  const [bubbles, setBubbles] = useState<ReturnType<BarWorld['speechBubbles']>>([]);
  const speechVer = useRef(-1);
  const [regulars, setRegulars] = useState<ReturnType<BarWorld['regularSpots']>>([]);
  const regularsVer = useRef(-1);

  // Tamaño: escala entera (×3 en grande, ×2 en compacto) y ancho nativo según el hueco
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      if (!w) return;
      const short = window.innerHeight < 760;
      const scale = w >= 720 && !short ? 3 : 2;
      const W = Math.max(170, Math.min(460, Math.ceil(w / scale)));
      const crop = short ? 22 : 0;
      setDims((d) => (d.W === W && d.scale === scale && d.crop === crop ? d : { W, scale, crop }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    world.reduced = reduced;
  }, [world, reduced]);

  useEffect(
    () =>
      game.onEvent((e) => {
        if (e.type === 'pour') world.onPour(e.slide);
        else if (e.type === 'queja' && (e.fase === 'atendida' || e.fase === 'falla')) world.onQueja(e.fase);
        else if (e.type === 'resena' && e.fase === 'hecha') world.onResena(e.estrellas);
      }),
    [world],
  );

  // Bucle a 15 fps (1 fps con movimiento reducido); se para con la pestaña oculta
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    world.setSize(dims.W);
    const ctx = c.getContext('2d')!;
    let raf = 0;
    let last = performance.now();
    const step = 1000 / (reduced ? 1 : FPS);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < step) return;
      const dt = Math.min(reduced ? 1 : 0.1, (now - last) / 1000);
      last = now;
      world.update(dt, { state: game.state, flows: game.flows, cal: game.cal });
      ctx.setTransform(1, 0, 0, 1, 0, -dims.crop);
      world.render(ctx);
      if (world.speechVersion !== speechVer.current) {
        speechVer.current = world.speechVersion;
        setBubbles(world.speechBubbles());
      }
      if (world.regularsVersion !== regularsVer.current) {
        regularsVer.current = world.regularsVersion;
        setRegulars(world.regularSpots());
      }
    };
    const start = () => {
      cancelAnimationFrame(raf);
      last = performance.now() - step;
      raf = requestAnimationFrame(frame);
    };
    const vis = () => (document.hidden ? cancelAnimationFrame(raf) : start());
    start();
    document.addEventListener('visibilitychange', vis);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [world, dims, reduced]);

  const hora = clockAt(g.cal.progress);
  const scale = dims.scale;

  return (
    <section className="card overflow-hidden" aria-label="Cámara de la barra">
      <header className="flex items-center justify-between gap-2 border-b border-line px-3 py-1.5">
        <div className="pixel flex min-w-0 items-center gap-2 text-[10px] uppercase tracking-[0.06em] text-ink-3">
          <span className="soft-blink inline-block h-[7px] w-[7px] rounded-full bg-[#d0442f] shadow-[0_0_6px_rgba(208,68,47,.8)]" />
          <span className="text-ink-2">Cám 1</span>
          <span className="text-ink-4">·</span>
          <span className="truncate">Barra</span>
        </div>
        <div className="pixel flex shrink-0 items-center gap-2 text-[10px] uppercase tracking-[0.06em] text-ink-3">
          <span className="hidden truncate sm:inline">{BARRIOS[s.barrio].name}</span>
          <span className="text-ink-4">·</span>
          <span className="text-bad">En directo</span>
        </div>
      </header>
      <div className="p-[6px]" style={{ backgroundImage: azulejoUrl(s.barrio), backgroundSize: `${8 * scale}px ${8 * scale}px`, imageRendering: 'pixelated' }}>
        <div ref={wrap} className="relative overflow-hidden border-2 border-[#1c140f] bg-[#1c140f] shadow-[inset_0_0_0_1px_rgba(0,0,0,.6)]">
          <canvas
            ref={canvas}
            width={dims.W}
            height={H - dims.crop}
            className="block"
            style={{ width: dims.W * scale, height: (H - dims.crop) * scale, imageRendering: 'pixelated' }}
          />
          {/* cristal de cámara: viñeta y líneas muy suaves */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(120% 90% at 50% 45%, transparent 60%, rgba(10,6,4,.45) 100%), repeating-linear-gradient(0deg, rgba(0,0,0,.07) 0 1px, transparent 1px ${scale}px)`,
            }}
          />
          {/* los parroquianos se tocan: globo con su nombre y lo que dicen ahora (su variante del evento o del barrio) */}
          {regulars.map((r) => {
            const p = PARROQUIANO_MAP[r.id];
            if (!p) return null;
            const frase = fraseDelMomento(r.id, ctxAhora, g.cal.j);
            return (
              <div key={r.id} className="absolute" style={{ left: r.x * scale, top: (PERSON_Y - dims.crop) * scale, width: 16 * scale, height: 24 * scale }}>
                <Tip
                  tip={
                    <>
                      <span className="block font-semibold text-ink">{p.name}</span>
                      <span className="italic">{frase}</span>
                    </>
                  }
                  className="h-full w-full cursor-pointer"
                >
                  <span className="sr-only">{p.name}</span>
                </Tip>
              </div>
            );
          })}
          {/* lo que se dice en la barra */}
          {bubbles.map((b) => {
            const half = 96;
            const x = b.x * scale;
            const cx = Math.max(half + 4, Math.min(dims.W * scale - half - 4, x));
            const song = b.text.includes('♪');
            return (
              <div key={b.id} className="pointer-events-none absolute z-10 animate-rise" style={{ left: cx, top: (b.y - dims.crop) * scale - 6, transform: 'translate(-50%, -100%)' }}>
                <div
                  className={`relative w-max max-w-[192px] rounded-[4px] border-2 border-[#1c140f] px-2 py-1 text-center text-[11.5px] font-semibold leading-snug shadow-[0_2px_0_rgba(0,0,0,.45)] ${
                    song ? 'bg-[#f3e3b5] italic text-[#5a3a12]' : 'bg-[#fbf6e9] text-[#2a1f17]'
                  }`}
                >
                  {b.text}
                  <span
                    className="absolute top-full h-0 w-0 border-x-[5px] border-t-[6px] border-x-transparent border-t-[#1c140f]"
                    style={{ left: `calc(50% + ${x - cx}px - 5px)` }}
                  />
                </div>
              </div>
            );
          })}
          <div className="pixel pointer-events-none absolute right-2 top-1.5 rounded-[2px] bg-[#0f0b08]/55 px-1.5 py-px text-[10px] leading-[14px] text-[#f6f0e0]/85">
            J{g.cal.j + 1} · {hora}
          </div>
        </div>
      </div>
    </section>
  );
}

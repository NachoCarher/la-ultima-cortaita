// Plano pixel de Sevilla, estilizado (no a escala) y con el norte arriba.
// Los barrios ocupan toda la ciudad (regiones con bordes orgánicos) y se pintan como tejados vistos desde arriba:
// azoteas encaladas, tejas y patios. Lo que aún es de Brunchify sale apagado, en gris.
// Al oeste, el Guadalquivir y el Aljarafe; en medio, la dársena; entre ambos, la Cartuja, Triana y Los Remedios.
import { useEffect, useMemo, useRef, useState } from 'react';
import { BARRIOS } from '../../content/barrios';
import { SP } from '../../scene/pal';
import { useGame } from '../../store/useGame';
import { TOUCH } from '../kit/touch';

const H = 84;
const WATER = -1;
const COUNTRY = -2;
const PARK = -3;

/** Centro de cada barrio (x como fracción del ancho, y en píxeles), en el orden de BARRIOS. */
const SEEDS: [number, number][] = [
  [0.75, 64], // San Bernardo
  [0.22, 46], // Triana
  [0.55, 11], // La Macarena
  [0.87, 13], // Miraflores
  [0.5, 27], // Alameda
  [0.64, 55], // Santa Cruz
  [0.88, 41], // Nervión
  [0.23, 72], // Los Remedios
  [0.45, 57], // El Arenal
  [0.21, 15], // Cartuja
  [0.6, 39], // El Salvador
];
const WEST = new Set([1, 7, 9]);

type Style = { bw: number; bh: number; ox: number; oy: number; green: number; old: boolean };
const STYLE: Style[] = [
  { bw: 6, bh: 4, ox: 1, oy: 2, green: 0.08, old: false }, // San Bernardo
  { bw: 5, bh: 4, ox: 2, oy: 1, green: 0.1, old: true }, // Triana
  { bw: 4, bh: 3, ox: 0, oy: 1, green: 0.12, old: true }, // La Macarena
  { bw: 7, bh: 5, ox: 3, oy: 0, green: 0.5, old: false }, // Miraflores: huertos
  { bw: 4, bh: 3, ox: 1, oy: 0, green: 0.12, old: true }, // Alameda
  { bw: 4, bh: 3, ox: 2, oy: 2, green: 0.2, old: true }, // Santa Cruz: patios
  { bw: 7, bh: 5, ox: 0, oy: 3, green: 0.06, old: false }, // Nervión
  { bw: 6, bh: 5, ox: 2, oy: 0, green: 0.08, old: false }, // Los Remedios: cuadrícula
  { bw: 5, bh: 3, ox: 0, oy: 0, green: 0.06, old: true }, // El Arenal
  { bw: 8, bh: 6, ox: 1, oy: 1, green: 0.3, old: false }, // Cartuja
  { bw: 4, bh: 3, ox: 3, oy: 1, green: 0.1, old: true }, // El Salvador
];

// [luz, base, sombra]
const WARM = {
  street: ['#e0cfa6', '#cdb98f', '#b29d74'],
  azotea: ['#f6efdc', '#e4d8bb', '#c6b896'],
  teja: ['#dc8a56', '#bf6a3d', '#93492a'],
  patio: ['#78a85c', '#558447', '#3e6337'],
};
const GREY = {
  street: ['#4a504c', '#424845', '#3a3f3c'],
  azotea: ['#6c736f', '#5f6662', '#525855'],
  teja: ['#626965', '#565d59', '#4a504d'],
  patio: ['#506157', '#46564d', '#3c4a42'],
};

function hash(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function vnoise(x: number, y: number, s: number) {
  const gx = Math.floor(x / s);
  const gy = Math.floor(y / s);
  const fx = x / s - gx;
  const fy = y / s - gy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash(gx, gy);
  const b = hash(gx + 1, gy);
  const c = hash(gx, gy + 1);
  const d = hash(gx + 1, gy + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
const rgb = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
};

/** Río actual (canal) y dársena: centro en x para cada fila. */
const canal = (W: number, y: number) => W * 0.065 + 2 * Math.sin((y / H) * Math.PI);
const darsena = (W: number, y: number) => W * 0.355 + W * 0.025 * Math.sin((y / H) * Math.PI * 1.3 - 0.4);
const PARK_C = (W: number) => [W * 0.585, 79, W * 0.085, 7] as const;

/** Qué hay en cada píxel: agua, campo, parque o el índice del barrio. */
function buildRegions(W: number) {
  const out = new Int8Array(W * H);
  const [pcx, pcy, prx, pry] = PARK_C(W);
  for (let y = 0; y < H; y++) {
    const c1 = canal(W, y);
    const c2 = darsena(W, y);
    for (let x = 0; x < W; x++) {
      let r: number;
      if (Math.abs(x - c1) <= 3) r = WATER;
      else if (Math.abs(x - c2) <= 2.5) r = WATER;
      else if (x < c1) r = COUNTRY;
      else if (x > c2 && ((x - pcx) / prx) ** 2 + ((y - pcy) / pry) ** 2 < 1) r = PARK;
      else {
        const west = x < c2;
        const jitter = (vnoise(x, y, 7) - 0.5) * 8 + (vnoise(x + 50, y, 3) - 0.5) * 2;
        let best = 0;
        let bd = Infinity;
        SEEDS.forEach(([fx, sy], i) => {
          if (WEST.has(i) !== west) return;
          const d = Math.hypot(x - fx * W, (y - sy) * 1.15) + jitter;
          if (d < bd) {
            bd = d;
            best = i;
          }
        });
        r = best;
      }
      out[y * W + x] = r;
    }
  }
  return out;
}

// ───────── Hitos (paleta SP de la escena) ─────────
const GIRALDA = ['...Y...', '...j...', '..khk..', '..h2h..', '..khk..', '.kdddk.', '.kdDdk.', '.kdddk.', '.kdDdk.', '.kdddk.', '.kdDdk.', '.kdddk.', '.kdDdk.', '.kdddk.', '.kDDDk.'];
const TORRE_ORO = ['..Y..', '.kGk.', '.kYk.', 'kGYGk', 'kGjGk', 'kYGYk', 'kGjGk', 'kGGGk'];
const SETAS = ['hhhhhhhhhhh', 'h2h2h2h2h2h', '.h...h...h.', '.h...h...h.'];
const ARCO = ['.yyyyyyy.', 'yhyyyyyhy', 'yyykkkyyy', 'yyykkkyyy', 'zzzkkkzzz'];
const ESTADIO = ['...hhhhh...', '.hzzzzzzzh.', 'hzgggggggzh', 'hzgggggggzh', 'hzggghgggzh', 'hzgggggggzh', '.hzzzzzzzh.', '...hhhhh...'];
const FERIA = ['.Y.Y.Y.Y.', 'zhzhzhzhz', 'hzhzhzhzh', 'zhk.k.khz', 'hz.....zh'];
const TORRE_SEVILLA = ['..Z..', '.kqk.', '.qlq.', 'kqqQk', 'kqlQk', 'kqqQk', 'kqlQk', 'kqqQk', 'kqlQk', 'kqqQk', 'kQQQk'];
const PLAZA = ['dD.......Dd', 'dd.......dd', '.dd..b..dd.', '..ddddddd..'];

function drawRows(d: Uint8ClampedArray, W: number, rows: string[], cx: number, baseY: number) {
  const w = rows[0].length;
  const x0 = Math.round(cx - w / 2);
  const y0 = Math.round(baseY - rows.length);
  rows.forEach((r, j) =>
    [...r].forEach((c, i) => {
      if (c === '.') return;
      const x = x0 + i;
      const y = y0 + j;
      if (x < 0 || x >= W || y < 0 || y >= H) return;
      const [R, G, B] = rgb(SP[c]);
      const o = (y * W + x) * 4;
      d[o] = R;
      d[o + 1] = G;
      d[o + 2] = B;
      d[o + 3] = 255;
    }),
  );
}

/** Pinta el plano entero en un ImageData. */
function paint(W: number, reg: Int8Array, warm: boolean[]): ImageData {
  const img = new ImageData(W, H);
  const d = img.data;
  const set = (x: number, y: number, hex: string) => {
    const [R, G, B] = rgb(hex);
    const o = (y * W + x) * 4;
    d[o] = R;
    d[o + 1] = G;
    d[o + 2] = B;
    d[o + 3] = 255;
  };
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? COUNTRY : reg[y * W + x]);
  const [pcx, pcy] = PARK_C(W);

  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const r = reg[y * W + x];
      if (r === WATER) {
        const ripple = (x * 2 + y * 5) % 17 === 0;
        set(x, y, hash(x, y) < 0.035 ? '#6f9fc8' : ripple ? '#3d6a8f' : '#2f5677');
        continue;
      }
      // orilla: muelle de albero junto al agua
      if (at(x - 1, y) === WATER || at(x + 1, y) === WATER) {
        set(x, y, r === COUNTRY ? '#5c6a3f' : x > darsena(W, y) ? '#b49a6a' : '#9c845a');
        continue;
      }
      if (r === COUNTRY) {
        const band = Math.floor((x * 0.7 + y) / 4) % 3;
        const tree = hash(x, y) < 0.06;
        set(x, y, tree ? '#2b3a22' : ['#3a4a2b', '#425430', '#4b5c36'][band]);
        continue;
      }
      if (r === PARK) {
        const path = Math.abs(x - pcx) < 0.6 || Math.abs(y - pcy) < 0.6;
        const tree = vnoise(x, y, 2) > 0.62;
        set(x, y, path ? '#cdb98f' : tree ? '#2e4d2a' : (x + y) % 2 ? '#3f6236' : '#456a3a');
        continue;
      }
      // frontera entre barrios
      const right = at(x + 1, y);
      const down = at(x, y + 1);
      if ((right >= 0 && right !== r) || (down >= 0 && down !== r)) {
        set(x, y, '#241a13');
        continue;
      }
      const st = STYLE[r];
      const P = warm[r] ? WARM : GREY;
      const warp = st.old ? Math.floor((vnoise(x, y, 5) - 0.5) * 3) : 0;
      const bx = x + st.ox + warp + 40;
      const by = y + st.oy + 40;
      const lx = bx % st.bw;
      const ly = by % st.bh;
      if (lx === 0 || ly === 0) {
        set(x, y, P.street[hash(x, y) < 0.15 ? 2 : 1]);
        continue;
      }
      const half = Math.ceil(st.bw / 2);
      const cell = hash(Math.floor(bx / st.bw) * 2 + (lx >= half ? 1 : 0), Math.floor(by / st.bh));
      const kind = cell < st.green ? P.patio : cell < st.green + 0.47 ? P.azotea : P.teja;
      const tone = ly === 1 ? 0 : ly === st.bh - 1 || lx === st.bw - 1 ? 2 : 1;
      set(x, y, kind[tone]);
    }

  // Hitos, de atrás adelante
  const dx = (y: number) => darsena(W, y);
  drawRows(d, W, TORRE_SEVILLA, W * 0.27, 30);
  drawRows(d, W, ARCO, W * 0.6, 7);
  drawRows(d, W, SETAS, W * 0.5, 36);
  drawRows(d, W, GIRALDA, W * 0.67, 48);
  drawRows(d, W, TORRE_ORO, dx(68) + 5, 70);
  drawRows(d, W, ESTADIO, W * 0.9, 56);
  drawRows(d, W, FERIA, W * 0.16, 84);
  drawRows(d, W, PLAZA, pcx, pcy + 5);
  // Puente de Triana sobre la dársena
  const py = 49;
  const bx0 = Math.round(dx(py) - 5);
  for (let i = 0; i < 11; i++) {
    set(bx0 + i, py, '#646a6a');
    set(bx0 + i, py - 1, i % 2 ? '#a3a8a6' : '#646a6a');
    if (i % 3 === 1) set(bx0 + i, py + 1, '#a3a8a6');
  }
  return img;
}

/** Contorno (anillo exterior) de un barrio. */
function outline(W: number, reg: Int8Array, r: number, color: string) {
  const img = new ImageData(W, H);
  const [R, G, B] = rgb(color);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (reg[y * W + x] !== r) continue;
      const edge = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([a, b]) => {
        const nx = x + a;
        const ny = y + b;
        return nx < 0 || ny < 0 || nx >= W || ny >= H || reg[ny * W + nx] !== r;
      });
      if (!edge) continue;
      const o = (y * W + x) * 4;
      img.data[o] = R;
      img.data[o + 1] = G;
      img.data[o + 2] = B;
      img.data[o + 3] = 255;
    }
  return img;
}

export function SevillaMap() {
  const g = useGame();
  const s = g.state;
  const cur = s.barrio;
  const wrap = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLCanvasElement>(null);
  const ring = useRef<HTMLCanvasElement>(null);
  const hoverC = useRef<HTMLCanvasElement>(null);
  const [dims, setDims] = useState({ W: 150, scale: 3 });
  const [hover, setHover] = useState<{ r: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      if (!w) return;
      const scale = w >= 420 ? 3 : 2;
      const W = Math.max(110, Math.ceil(w / scale));
      setDims((d) => (d.W === W && d.scale === scale ? d : { W, scale }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { W, scale } = dims;
  const reg = useMemo(() => buildRegions(W), [W]);
  const warmKey = BARRIOS.map((_, i) => (s.liberated[i] || i === cur ? 1 : 0)).join('');

  useEffect(() => {
    const warm = [...warmKey].map((c) => c === '1');
    base.current?.getContext('2d')?.putImageData(paint(W, reg, warm), 0, 0);
    ring.current?.getContext('2d')?.putImageData(outline(W, reg, cur, '#fff6dc'), 0, 0);
  }, [W, reg, warmKey, cur]);

  useEffect(() => {
    const ctx = hoverC.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    if (hover && hover.r !== cur) ctx.putImageData(outline(W, reg, hover.r, '#ecc76c'), 0, 0);
  }, [hover?.r, W, reg, cur]); // eslint-disable-line react-hooks/exhaustive-deps

  const onMove = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / scale);
    const y = Math.floor((e.clientY - rect.top) / scale);
    const r = x >= 0 && y >= 0 && x < W && y < H ? reg[y * W + x] : -9;
    setHover(r >= 0 ? { r, x: e.clientX - rect.left, y: e.clientY - rect.top } : null);
  };

  const status = (i: number) => (s.liberated[i] ? 'Liberado' : i === cur ? 'Aquí estás' : 'De Brunchify');
  const cv = { width: W, height: H, className: 'absolute inset-0 block', style: { width: W * scale, height: H * scale, imageRendering: 'pixelated' as const } };

  return (
    <div>
      <div ref={wrap} className="relative overflow-hidden bg-[#2f5677]" style={{ height: H * scale }}>
        <div className="relative" style={{ width: W * scale, height: H * scale }} onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label={`Plano de Sevilla. Estás en ${BARRIOS[cur].name}.`}>
          <canvas ref={base} {...cv} />
          <canvas ref={hoverC} {...cv} />
          <canvas ref={ring} {...cv} className="soft-blink absolute inset-0 block" />

          {/* Nombres sobre el plano */}
          {BARRIOS.map((b, i) => {
            const [fx, sy] = SEEDS[i];
            const lib = s.liberated[i];
            const here = i === cur;
            return (
              <div
                key={b.id}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap"
                style={{ left: fx * W * scale, top: sy * scale }}
              >
                <span
                  className={`pixel inline-flex items-center gap-1 rounded-[2px] px-1 py-px text-[9px] leading-[11px] ${
                    here ? 'bg-[#1c140f]/90 text-[#fff6dc] ring-1 ring-[#fff6dc]/80' : lib ? 'bg-[#1c140f]/80 text-gold' : 'bg-[#1c140f]/60 text-[#b9bdb4]'
                  }`}
                >
                  <span className={here ? 'text-olive' : lib ? 'text-gold' : 'text-[#8a918a]'}>{lib ? '★' : i + 1}</span>
                  {b.name}
                </span>
              </div>
            );
          })}

          {hover && (
            <div
              className="pointer-events-none absolute z-10 w-max max-w-[220px] rounded-[5px] border border-line-2 bg-bg-2 px-2 py-1.5 text-[12px] leading-snug text-ink-2 shadow-xl shadow-black/40"
              style={{ left: Math.min(hover.x + 12, W * scale - 200), top: hover.y + 14 > H * scale - 60 ? hover.y - 62 : hover.y + 14 }}
            >
              <div className="font-semibold text-ink">
                {hover.r + 1}. {BARRIOS[hover.r].name}
              </div>
              <div className={s.liberated[hover.r] ? 'text-gold' : hover.r === cur ? 'text-olive' : 'text-ink-3'}>{status(hover.r)}</div>
              <div className="text-ink-3">Giro: {BARRIOS[hover.r].twist}</div>
            </div>
          )}
        </div>
      </div>

      {/* Leyenda */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line bg-bg-2/60 px-2.5 py-1.5 text-[11px] text-ink-3">
        <span className="flex items-center gap-1.5">
          <span className="h-[9px] w-[9px] rounded-[1px] border border-[#fff6dc] bg-[#bf6a3d]" /> Aquí estás
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-[9px] w-[9px] rounded-[1px] bg-[#bf6a3d]" /> <span className="text-gold">★</span> Liberado
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-[9px] w-[9px] rounded-[1px] bg-[#565d59]" /> De Brunchify
        </span>
        <span className="text-ink-4">Número = orden de los barrios</span>
        {!TOUCH && <span className="ml-auto hidden text-ink-4 sm:inline">Pasa el ratón por un barrio para ver su giro</span>}
      </div>
      <ol className="sr-only">
        {BARRIOS.map((b, i) => (
          <li key={b.id}>
            {i + 1}. {b.name}: {status(i)}. Giro: {b.twist}.
          </li>
        ))}
      </ol>
    </div>
  );
}

import { BARRIOS } from '../../content/barrios';
import { PALETTE } from '../../sprites/palette';
import { useGame } from '../../store/useGame';

// Plano pixel de Sevilla, estilizado (no a escala) y con el norte arriba.
// Al oeste, el Guadalquivir canalizado; en medio, la dársena; entre ambos, la Cartuja, Triana y Los Remedios.
// Al este, el casco antiguo dentro de la muralla y, fuera, San Bernardo, Nervión y Miraflores.

type R = [number, number, number, number]; // x, y, w, h

/** Regiones (en el mismo orden que BARRIOS) como uniones de bloques. */
const AREAS: R[][] = [
  [[104, 54, 14, 10]], // San Bernardo
  [[26, 34, 22, 10], [28, 44, 20, 8]], // Triana
  [[74, 4, 24, 12]], // La Macarena
  [[106, 4, 24, 14]], // Miraflores
  [[70, 19, 16, 12]], // Alameda
  [[82, 52, 18, 12]], // Santa Cruz
  [[118, 33, 22, 14]], // Nervión
  [[30, 62, 20, 10], [32, 72, 18, 9]], // Los Remedios
  [[60, 44, 12, 18]], // El Arenal
  [[22, 4, 24, 12], [24, 16, 22, 11]], // Cartuja
  [[74, 34, 14, 14]], // El Salvador
];

// Hitos en pixel (1 unidad = 1 píxel). [x, y, filas]
const LANDMARKS: { name: string; x: number; y: number; rows: string[] }[] = [
  { name: 'La Giralda', x: 76, y: 43, rows: ['.g.', '.g.', 'ggg', 'gGg', 'gGg', 'gGg', 'gGg', 'gGg', 'ggg'] },
  { name: 'Torre del Oro', x: 58, y: 59, rows: ['.i.', 'iii', 'iGi', 'GGG', 'GGG'] },
  { name: 'Las Setas', x: 79, y: 30, rows: ['bbbbbbb', '.b.b.b.', '.b.b.b.'] },
  { name: 'Arco de la Macarena', x: 82, y: 12, rows: ['wwwww', 'w...w', 'w...w'] },
  { name: 'El estadio', x: 125, y: 40, rows: ['.lllll.', 'leeeeel', 'leEeEel', 'leeeeel', '.lllll.'] },
  { name: 'Portada de la Feria', x: 37, y: 76, rows: ['r.i.r', 'rrirr', 'r...r', 'r...r'] },
  { name: 'Torre Sevilla (sede de Brunchify)', x: 40, y: 15, rows: ['.u.', 'uUu', 'uUu', 'uUu', 'uUu', 'uUu', 'uUu', 'uUu', 'UUU'] },
  { name: 'Huertos del parque', x: 109, y: 7, rows: ['e.e.e', '.....', 'e.e.e'] },
];

const TREES: [number, number][] = [
  [82, 75], [86, 78], [90, 75], [94, 79], [98, 76], [84, 83], [92, 84], [97, 85], [124, 10], [126, 14], [114, 15],
];

// Muralla del casco antiguo
const WALL = '58,42 62,18 72,2 99,2 104,18 104,50 102,67 80,69 57,65';

function Pixels({ x, y, rows }: { x: number; y: number; rows: string[] }) {
  return (
    <g>
      {rows.flatMap((r, j) =>
        [...r].map((ch, i) => (ch === '.' ? null : <rect key={`${i}-${j}`} x={x + i} y={y + j} width="1" height="1" fill={PALETTE[ch]} />)),
      )}
    </g>
  );
}

function center(rs: R[]): [number, number] {
  // centro del bloque más grande
  const big = rs.reduce((a, b) => (b[2] * b[3] > a[2] * a[3] ? b : a));
  return [big[0] + big[2] / 2, big[1] + big[3] / 2];
}

export function SevillaMap() {
  const g = useGame();
  const s = g.state;
  const cur = s.barrio;
  return (
    <div>
      <svg viewBox="0 0 160 90" className="crisp block h-auto w-full" role="img" aria-label="Plano de barrios de Sevilla">
        <defs>
          <pattern id="map-dots" width="3" height="3" patternUnits="userSpaceOnUse">
            <rect x="1" y="1" width="1" height="1" fill="var(--color-line-2)" />
          </pattern>
          <pattern id="map-hatch" width="3" height="3" patternUnits="userSpaceOnUse">
            <rect x="0" y="0" width="1" height="1" fill="#e3c06a" opacity="0.55" />
            <rect x="1" y="1" width="1" height="1" fill="#e3c06a" opacity="0.35" />
          </pattern>
          <pattern id="map-water" width="8" height="4" patternUnits="userSpaceOnUse">
            <rect x="1" y="1" width="3" height="0.6" fill="#6a86a3" opacity="0.45" />
            <rect x="5" y="3" width="2" height="0.6" fill="#6a86a3" opacity="0.3" />
          </pattern>
        </defs>

        <rect x="0" y="0" width="160" height="90" fill="var(--color-bg-2)" />
        {/* manzanas: rejilla tenue */}
        {Array.from({ length: 20 }, (_, i) => (
          <line key={`v${i}`} x1={i * 8} x2={i * 8} y1="0" y2="96" stroke="var(--color-line)" strokeWidth="0.2" opacity="0.6" />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <line key={`h${i}`} y1={i * 8} y2={i * 8} x1="0" x2="160" stroke="var(--color-line)" strokeWidth="0.2" opacity="0.6" />
        ))}

        {/* Guadalquivir y dársena */}
        <path d="M14 0 L15 20 L17 40 L20 60 L24 80 L27 96 L20 96 L17 80 L13 60 L10 40 L8 20 L7 0 Z" fill="#2f3f52" />
        <path d="M14 0 L15 20 L17 40 L20 60 L24 80 L27 96 L20 96 L17 80 L13 60 L10 40 L8 20 L7 0 Z" fill="url(#map-water)" />
        <path d="M49 0 L51 20 L53 40 L55 60 L56 80 L57 96 L52 96 L51 80 L50 60 L48 40 L46 20 L44 0 Z" fill="#33465c" />
        <path d="M49 0 L51 20 L53 40 L55 60 L56 80 L57 96 L52 96 L51 80 L50 60 L48 40 L46 20 L44 0 Z" fill="url(#map-water)" />

        {/* Parque de María Luisa */}
        <rect x="80" y="73" width="21" height="15" fill="#2c3a22" />

        {/* Muralla y rondas */}
        <polygon points={WALL} fill="none" stroke="var(--color-wood)" strokeWidth="0.7" strokeDasharray="2 1.2" opacity="0.7" />
        <line x1="104" y1="40" x2="160" y2="40" stroke="var(--color-line-2)" strokeWidth="1.2" opacity="0.6" />
        <line x1="104" y1="12" x2="160" y2="12" stroke="var(--color-line-2)" strokeWidth="1.2" opacity="0.4" />

        {/* Barrios */}
        {BARRIOS.map((b, i) => {
          const lib = s.liberated[i];
          const current = i === cur;
          const fill = lib ? '#5d4f26' : current ? '#46542a' : '#24271f';
          const hi = lib ? '#a8863a' : current ? '#8a9a55' : '#33372c';
          const lo = lib ? '#3a3118' : current ? '#2c351a' : '#191b16';
          const pattern = lib || current ? undefined : 'url(#map-dots)';
          const stroke = lib ? 'var(--color-gold)' : current ? 'var(--color-ink)' : 'var(--color-line-2)';
          return (
            <g key={b.id}>
              <title>
                {i + 1}. {b.name} · {lib ? 'liberado' : current ? 'en juego' : 'en manos de Brunchify'} · {b.twist}
              </title>
              {AREAS[i].map(([x, y, w, h], k) => (
                <g key={k}>
                  <rect x={x} y={y} width={w} height={h} fill={fill} />
                  {pattern && <rect x={x} y={y} width={w} height={h} fill={pattern} />}
                  {/* relieve pixel: luz arriba e izquierda, sombra abajo y derecha */}
                  <rect x={x} y={y} width={w} height="1" fill={hi} opacity="0.8" />
                  <rect x={x} y={y} width="1" height={h} fill={hi} opacity="0.5" />
                  <rect x={x} y={y + h - 1} width={w} height="1" fill={lo} />
                  <rect x={x + w - 1} y={y} width="1" height={h} fill={lo} opacity="0.8" />
                  {lib && <rect x={x + 2} y={y + 2} width={w - 4} height={h - 4} fill="url(#map-hatch)" opacity="0.35" />}
                </g>
              ))}
              {AREAS[i].map(([x, y, w, h], k) => (
                <rect key={`o${k}`} x={x} y={y} width={w} height={h} fill="none" stroke={stroke} strokeWidth={current ? 0.8 : 0.4} strokeOpacity={lib || current ? 1 : 0.6} className={current ? 'soft-blink' : undefined} />
              ))}
            </g>
          );
        })}

        {/* Hitos */}
        {TREES.map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="2" height="2" fill="#56622f" />
        ))}
        {LANDMARKS.map((l) => (
          <g key={l.name}>
            <title>{l.name}</title>
            <Pixels x={l.x} y={l.y} rows={l.rows} />
          </g>
        ))}
        {/* Puente de Triana */}
        <rect x="46" y="42.6" width="15" height="1.4" fill="var(--color-wood)" />
        {[48, 52, 56].map((x) => (
          <path key={x} d={`M${x} 44 q1.5 2 3 0`} fill="none" stroke="var(--color-wood)" strokeWidth="0.5" />
        ))}

        {/* Números de barrio */}
        {BARRIOS.map((b, i) => {
          const [cx, cy] = center(AREAS[i]);
          const lib = s.liberated[i];
          const current = i === cur;
          return (
            <g key={b.id} pointerEvents="none">
              <rect x={cx - 3} y={cy - 3} width="6" height="6" rx="0.6" fill={lib ? 'var(--color-gold)' : current ? 'var(--color-olive)' : 'var(--color-bg)'} stroke={current ? 'var(--color-ink)' : lib ? 'var(--color-gold-2)' : 'var(--color-line-2)'} strokeWidth="0.4" />
              <text x={cx} y={cy + 1.5} textAnchor="middle" fontSize="4" fontFamily="Silkscreen, monospace" fill={lib || current ? '#1b1813' : 'var(--color-ink-3)'}>
                {i + 1}
              </text>
            </g>
          );
        })}

        {/* Cartel del barrio en juego */}
        {(() => {
          const [cx, cy] = center(AREAS[cur]);
          const name = BARRIOS[cur].name;
          const w = name.length * 2.3 + 6;
          const x = Math.max(1, Math.min(160 - w - 1, cx - w / 2));
          const y = cy + 5 + 8 > 90 ? cy - 14 : cy + 5;
          return (
            <g pointerEvents="none">
              <rect x={x} y={y} width={w} height="7" rx="1" fill="var(--color-bg)" stroke="var(--color-olive)" strokeWidth="0.5" opacity="0.95" />
              <text x={x + w / 2} y={y + 4.9} textAnchor="middle" fontSize="4" fontWeight="600" fontFamily="Inter, sans-serif" fill="var(--color-ink)">
                {name}
              </text>
            </g>
          );
        })()}
        {/* Rosa de los vientos */}
        <text x="153" y="87" textAnchor="middle" fontSize="3.4" fontFamily="Silkscreen, monospace" fill="var(--color-ink-4)">N</text>
        <path d="M153 78 l-1.5 4 h3 z" fill="var(--color-ink-4)" />
      </svg>

      {/* Leyenda */}
      <ol className="grid grid-cols-2 gap-x-3 gap-y-1 border-t border-line bg-bg-2/60 px-2.5 py-2 text-[11.5px] sm:grid-cols-3">
        {BARRIOS.map((b, i) => {
          const lib = s.liberated[i];
          const current = i === cur;
          return (
            <li key={b.id} title={`${b.name} · ${b.twist}`} className={`flex min-w-0 items-center gap-1.5 ${current ? 'text-ink' : lib ? 'text-gold' : 'text-ink-4'}`}>
              <span
                className={`pixel inline-flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-[2px] border text-[9px] leading-none ${
                  lib ? 'border-gold-2 bg-gold text-[#1b1813]' : current ? 'border-ink bg-olive text-[#1b1813]' : 'border-line-2 text-ink-4'
                }`}
              >
                {i + 1}
              </span>
              <span className="truncate">{b.name}</span>
              {current && <span className="ml-auto shrink-0 text-[10px] text-olive">aquí</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

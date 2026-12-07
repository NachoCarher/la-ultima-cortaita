// Iconos de la app instalable a partir del sprite `logo` (16×16), en pixel nítido y sin dependencias:
// el PNG se escribe a mano con el zlib de Node.
// Uso: npm run icons   (escribe en public/; los PNG se suben al repo)
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { PALETTE } from '../src/sprites/palette';
import { SPRITES } from '../src/sprites/sprites';

/** «Madera de noche»: el fondo del juego (--color-bg). */
const BG = '#16110d';

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf: Buffer) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/**
 * Icono cuadrado de `size` px: fondo de madera y el logo centrado ocupando `fill` del lado.
 * El logo se escala por un entero para que cada pixel del sprite sea un bloque nítido.
 */
function icon(size: number, fill: number) {
  const rows = SPRITES.logo;
  const scale = Math.max(1, Math.floor((size * fill) / 16));
  const off = Math.floor((size - 16 * scale) / 2);
  const bg = rgb(BG);
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // sin filtro
    for (let x = 0; x < size; x++) {
      const sx = Math.floor((x - off) / scale);
      const sy = Math.floor((y - off) / scale);
      const ch = sx >= 0 && sx < 16 && sy >= 0 && sy < 16 ? rows[sy][sx] : '.';
      const [r, g, b] = ch === '.' ? bg : rgb(PALETTE[ch]);
      const i = y * (size * 4 + 1) + 1 + x * 4;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
      raw[i + 3] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bits por canal
  ihdr[9] = 6; // RGBA
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const OUT = new URL('../public/', import.meta.url);
const files: [string, number, number][] = [
  ['icon-192.png', 192, 0.84],
  ['icon-512.png', 512, 0.84],
  // maskable: Android recorta en círculo o squircle; el logo cabe en la zona segura (80 % central)
  ['icon-maskable-512.png', 512, 0.63],
  // iOS redondea las esquinas por su cuenta
  ['apple-touch-icon.png', 180, 0.8],
];
for (const [name, size, fill] of files) {
  writeFileSync(new URL(name, OUT), icon(size, fill));
  console.log(`public/${name}`);
}

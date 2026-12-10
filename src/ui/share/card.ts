// La tarjeta para compartir: 1080×1080 en pixel art. Arriba, la cámara de la barra (la misma escena
// del juego, con medio minuto de vida para que haya gente); debajo, el barrio, la jornada y una frase.
import { BARRIOS } from '../../content/barrios';
import { shareQuote, shareText, shareTitle, type ShareInfo } from '../../content/compartir';
import type { Calendar } from '../../engine/calendar';
import { rate } from '../../engine/format';
import { barLevel } from '../../engine/level';
import type { Flows, GameState } from '../../engine/types';
import { bake } from '../../scene/bake';
import { azulejoDataUri } from '../../scene/BarScene';
import { SP } from '../../scene/pal';
import { BarWorld, H } from '../../scene/world';
import { PALETTE } from '../../sprites/palette';
import { SPRITES } from '../../sprites/sprites';

export const CARD = 1080;
const SCENE_W = 248;
const SCALE = 4; // 248 × 4 = 992 px de escena
const PAD = 44;

/** Color del tema activo (los tokens de Tailwind viven como variables CSS). */
function token(name: string, fallback: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim() || fallback;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** La escena del bar a resolución nativa, tras medio minuto de servicio. */
function scene(state: GameState, flows: Flows, cal: Calendar) {
  const world = new BarWorld();
  world.setSize(SCENE_W);
  const snap = { state, flows, cal };
  for (let i = 0; i < 300; i++) world.update(0.1, snap);
  const c = document.createElement('canvas');
  c.width = SCENE_W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  world.render(ctx);
  return c;
}

/** Parte un texto en líneas que quepan en `max` px. */
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > max) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Fuente al tamaño más grande (hasta `size`) con el que el texto cabe en `max` px. */
function fit(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, size: number, max: number) {
  let px = size;
  ctx.font = font(px);
  while (px > 24 && ctx.measureText(text).width > max) ctx.font = font(--px);
  return px;
}

export async function drawShareCard(state: GameState, flows: Flows, cal: Calendar, info: ShareInfo): Promise<HTMLCanvasElement> {
  await Promise.all(['600 64px Inter', '400 32px Inter', '28px Silkscreen'].map((f) => document.fonts.load(f).catch(() => [])));
  const c = document.createElement('canvas');
  c.width = CARD;
  c.height = CARD;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const col = {
    bg: token('bg', '#16110d'),
    ink: token('ink', '#f1e7d1'),
    ink2: token('ink-2', '#c9bba1'),
    ink3: token('ink-3', '#92826b'),
    gold: token('gold', '#c9a24a'),
    olive: token('olive', '#8a9a55'),
    bad: token('bad', '#b86a4f'),
  };
  const pixel = (px: number) => `${px}px Silkscreen, monospace`;
  const sans = (px: number, w = 400) => `${w} ${px}px Inter, system-ui, sans-serif`;

  ctx.fillStyle = col.bg;
  ctx.fillRect(0, 0, CARD, CARD);

  // ── Cabecera de la cámara ──
  ctx.textBaseline = 'alphabetic';
  ctx.font = pixel(24);
  ctx.fillStyle = col.ink3;
  ctx.fillText('TABERNAOS · CÁM 1 · BARRA', PAD, 70);
  ctx.textAlign = 'right';
  ctx.fillStyle = col.bad;
  ctx.fillText('EN DIRECTO', CARD - PAD, 70);
  ctx.beginPath();
  ctx.arc(CARD - PAD - ctx.measureText('EN DIRECTO').width - 18, 62, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'left';

  // ── La escena, en su marco de azulejos ──
  const top = 96;
  const sw = SCENE_W * SCALE;
  const sh = H * SCALE;
  const frame = 20;
  const fx = (CARD - sw) / 2 - frame;
  const tile = await loadImage(azulejoDataUri(info.barrio)).catch(() => null);
  if (tile) {
    // el azulejo es un SVG de 8×8: se pinta a 8 × SCALE px para que case con los píxeles de la escena
    const t = document.createElement('canvas');
    t.width = 8 * SCALE;
    t.height = 8 * SCALE;
    const tctx = t.getContext('2d')!;
    tctx.imageSmoothingEnabled = false;
    tctx.drawImage(tile, 0, 0, t.width, t.height);
    ctx.fillStyle = ctx.createPattern(t, 'repeat') ?? col.gold;
  } else ctx.fillStyle = col.gold;
  ctx.fillRect(fx, top, sw + frame * 2, sh + frame * 2);
  ctx.fillStyle = SP.k; // el borde oscuro de la cámara, como en el juego
  ctx.fillRect(fx + frame - 4, top + frame - 4, sw + 8, sh + 8);
  ctx.drawImage(scene(state, flows, cal), fx + frame, top + frame, sw, sh);

  // ── Barrio, jornada y frase, centrados entre la escena y el pie ──
  ctx.font = `italic ${sans(32)}`;
  const quote = wrap(ctx, `«${shareQuote(info)}»`, CARD - PAD * 2 - 28).slice(0, 3);
  const foot = CARD - 56;
  const blockH = 26 + 78 + 52 + 64 + (quote.length - 1) * 44;
  const free = foot - 64 - (top + sh + frame * 2);
  let y = top + sh + frame * 2 + Math.max(48, (free - blockH) / 2 + 26);
  ctx.font = pixel(26);
  ctx.fillStyle = col.gold;
  ctx.fillText(`${BARRIOS[info.barrio].name} · Jornada ${info.j + 1}`.toUpperCase(), PAD, y);
  y += 78;
  const title = shareTitle(info);
  fit(ctx, title, (px) => sans(px, 600), 64, CARD - PAD * 2);
  ctx.fillStyle = col.ink;
  ctx.fillText(title, PAD, y);
  y += 52;
  ctx.font = sans(30);
  ctx.fillStyle = col.ink3;
  const extra = [cal.label, `bar nivel ${barLevel(state.totalEarned).level}`, state.season > 0 ? `temporada ${state.season + 1}` : ''].filter(Boolean).join(' · ');
  ctx.fillText(extra.charAt(0).toUpperCase() + extra.slice(1), PAD, y);
  y += 64;
  ctx.font = `italic ${sans(32)}`;
  ctx.fillStyle = col.gold;
  ctx.fillRect(PAD, y - 30, 6, quote.length * 44 - 6);
  ctx.fillStyle = col.ink2;
  quote.forEach((l, i) => ctx.fillText(l, PAD + 28, y + i * 44));

  // ── Pie: el juego ──
  const logo = bake('ui:logo', SPRITES.logo, PALETTE);
  ctx.drawImage(logo.c, PAD, foot - 52, 64, 64);
  ctx.font = pixel(30);
  ctx.fillStyle = col.gold;
  ctx.fillText('La Última Cortaita', PAD + 80, foot);
  ctx.textAlign = 'right';
  ctx.font = sans(30, 600);
  ctx.fillStyle = col.olive;
  ctx.fillText(rate(Math.max(0, flows.profit)), CARD - PAD, foot);
  ctx.textAlign = 'left';
  return c;
}

/** Dirección del juego, sin la partida de prueba ni nada detrás. */
export function gameUrl() {
  return new URL('./', location.origin + location.pathname).href;
}

/** La tarjeta como PNG listo para compartir (se prepara al pintarla, antes de que se pulse el botón). */
export async function cardFile(card: HTMLCanvasElement, info: ShareInfo): Promise<File | null> {
  const blob = await new Promise<Blob | null>((r) => card.toBlob(r, 'image/png'));
  return blob && new File([blob], info.racha ? `cortaita-racha-${info.racha}.png` : `cortaita-${BARRIOS[info.barrio].id}-jornada-${info.j + 1}.png`, { type: 'image/png' });
}

export type ShareResult = 'shared' | 'cancelled' | 'downloaded' | 'downloadedCopied';

/**
 * Comparte la tarjeta con el menú del sistema (móvil) o, si el navegador no deja compartir imágenes,
 * la descarga como PNG e intenta copiar el texto con el enlace. `navigator.share` se llama sin esperar
 * a nada antes, para no gastar el permiso que da el toque (Safari lo exige).
 */
export async function shareCard(file: File, info: ShareInfo): Promise<ShareResult> {
  const text = `${shareText(info)} ${gameUrl()}`;
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text, title: 'La Última Cortaita' });
      return 'shared';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'cancelled';
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  const copied = await (navigator.clipboard?.writeText(text).then(() => true, () => false) ?? Promise.resolve(false));
  return copied ? 'downloadedCopied' : 'downloaded';
}

/** ¿El navegador abre el menú de compartir con imágenes? (si no, el botón dice «Descargar»). */
export function canShareImages() {
  try {
    return !!navigator.canShare?.({ files: [new File([''], 'x.png', { type: 'image/png' })] });
  } catch {
    return false;
  }
}

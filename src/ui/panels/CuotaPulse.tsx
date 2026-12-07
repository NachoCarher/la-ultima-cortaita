import { BARRIOS } from '../../content/barrios';
import { revenueToWin, SHARE_TO_WIN } from '../../engine/economy';
import { fmt, pct } from '../../engine/format';
import type { Flows, GameState } from '../../engine/types';

/** En qué punto está el pulso con Brunchify en el barrio actual. */
export function cuotaState(s: GameState, f: Flows) {
  const liberated = !!s.liberated[s.barrio];
  const gap = revenueToWin(s, f);
  return { liberated, gap, barrio: BARRIOS[s.barrio].name };
}

/** La frase principal del pulso: cuánto falta facturar, o que ya basta, o que el barrio es tuyo. */
export function cuotaHeadline(s: GameState, f: Flows): string {
  const { liberated, gap, barrio } = cuotaState(s, f);
  if (liberated) return `${barrio} es tuyo: traspasa cuando quieras.`;
  if (gap > 0) return `Factura ${fmt(gap, true)} €/s más para echar a Brunchify de ${barrio}.`;
  return `Ya facturas bastante: la cuota sube sola hasta el ${pct(SHARE_TO_WIN)}.`;
}

/**
 * Tira y afloja «Tu bar ↔ Brunchify»: tu parte de la cuota a la izquierda, la de Brunchify a la derecha
 * y una marca en el 51 %.
 */
export function TugBar({ share, liberated, height = 6, labels = false }: { share: number; liberated: boolean; height?: number; labels?: boolean }) {
  const v = Math.max(0, Math.min(1, share));
  return (
    <div className="w-full">
      <div
        className="relative flex w-full overflow-hidden rounded-[2px] bg-bad/55"
        style={{ height }}
        role="img"
        aria-label={`Tu cuota: ${pct(v, 1)} de ${pct(SHARE_TO_WIN)}`}
      >
        <div className={`h-full transition-[width] duration-500 ${liberated ? 'bg-gold' : 'bg-olive'}`} style={{ width: `${v * 100}%` }} />
        <div className="absolute inset-y-0 w-px bg-ink" style={{ left: `${SHARE_TO_WIN * 100}%` }} />
      </div>
      {labels && (
        <div className="mt-0.5 flex justify-between text-[10.5px] leading-tight">
          <span className={liberated ? 'text-gold' : 'text-olive'}>Tu bar · {pct(v, 1)}</span>
          <span className="text-bad">Brunchify · {pct(1 - v, 1)}</span>
        </div>
      )}
    </div>
  );
}

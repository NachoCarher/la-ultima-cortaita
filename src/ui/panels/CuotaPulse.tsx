import { BARRIOS } from '../../content/barrios';
import { revenueToWin, SHARE_TO_WIN } from '../../engine/economy';
import { fmt, pct, reloj } from '../../engine/format';
import type { Flows, GameState } from '../../engine/types';

/** En qué punto está el pulso con Brunchify en el barrio actual. */
export function cuotaState(s: GameState, f: Flows) {
  const liberated = !!s.liberated[s.barrio];
  const gap = revenueToWin(s, f);
  // #39: liberado pero por debajo del 51 %: lo que queda para recuperarlo antes de que Brunchify vuelva
  const quedan = liberated ? s.defensa.quedan : 0;
  return { liberated, gap, barrio: BARRIOS[s.barrio].name, peligro: quedan > 0, quedan, perdido: !liberated && s.defensa.perdido, cerrado: !!s.cerrados[s.barrio] };
}

/** La frase principal del pulso: cuánto falta facturar, o que ya basta, o que el barrio es tuyo. */
export function cuotaHeadline(s: GameState, f: Flows): string {
  const { liberated, gap, barrio, peligro, quedan, perdido, cerrado } = cuotaState(s, f);
  if (cerrado) return `Brunchify ha echado la persiana en ${barrio}: el barrio es tuyo hasta la próxima temporada.`;
  if (peligro) return `Brunchify vuelve a ${barrio}: quedan ${reloj(quedan)} para recuperar el ${pct(SHARE_TO_WIN)}.`;
  if (liberated) return `${barrio} es tuyo, pero no te duermas: por debajo del ${pct(SHARE_TO_WIN)} vuelven. Al 100 % cierran para siempre.`;
  if (perdido) return `Brunchify ha recuperado ${barrio}. Vuelve al ${pct(SHARE_TO_WIN)} para echarlos otra vez.`;
  if (gap > 0) return `Factura ${fmt(gap, true)} €/s más para echar a Brunchify de ${barrio}.`;
  return `Ya facturas bastante: la cuota sube sola hasta el ${pct(SHARE_TO_WIN)}.`;
}

/** Puntos de cuota que faltan para el 51 % (redondeados hacia arriba: «falta 1» hasta llegar). */
export function puntosQueFaltan(share: number) {
  return Math.max(0, Math.ceil((SHARE_TO_WIN - share) * 100 - 1e-9));
}

/** «faltan 47 puntos para el 51 %», o nada si ya se ha llegado. */
export function faltaTexto(share: number) {
  const n = puntosQueFaltan(share);
  if (n <= 0) return '';
  return `${n === 1 ? 'falta 1 punto' : `faltan ${fmt(n)} puntos`} para el ${pct(SHARE_TO_WIN)}`;
}

/**
 * Tira y afloja «Tu bar ↔ Brunchify»: tu parte de la cuota a la izquierda, la de Brunchify a la derecha
 * y una marca dorada en el 51 % (con `marca`, rotulada encima).
 */
export function TugBar({ share, liberated, height = 6, labels = false, marca = false }: { share: number; liberated: boolean; height?: number; labels?: boolean; marca?: boolean }) {
  const v = Math.max(0, Math.min(1, share));
  return (
    <div className="w-full">
      {marca && (
        <div className="relative mb-0.5 h-[13px] text-[10px] leading-[13px]">
          <span className="num absolute -translate-x-1/2 font-semibold text-gold" style={{ left: `${SHARE_TO_WIN * 100}%` }}>
            {pct(SHARE_TO_WIN)}
          </span>
        </div>
      )}
      <div className="relative" role="img" aria-label={`Tu cuota: ${pct(v, 1)} de ${pct(SHARE_TO_WIN)}`}>
        <div className="flex w-full overflow-hidden rounded-[2px] bg-bad/55" style={{ height }}>
          <div className={`h-full transition-[width] duration-500 ${liberated ? 'bg-gold' : 'bg-olive'}`} style={{ width: `${v * 100}%` }} />
        </div>
        {/* la meta: sobresale un poco de la barra para que se vea también en la fina */}
        <div className="absolute -bottom-[2px] -top-[2px] w-[2px] -translate-x-1/2 rounded-[1px] bg-gold" style={{ left: `${SHARE_TO_WIN * 100}%` }} />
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

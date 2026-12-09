import { CAMPAIGN_MAP, CEO } from '../../content/brunchify';
import { duration, fmt, money, mult, pct } from '../../engine/format';
import { reputationFactor, SHARE_TO_WIN } from '../../engine/economy';
import { counterCost, rivalEnabled } from '../../engine/rival';
import { hasP } from '../../engine/util';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { PressButton } from '../kit/PressButton';
import { cuotaHeadline, cuotaState, faltaTexto, TugBar } from './CuotaPulse';

export function RivalCard() {
  const g = useGame();
  const s = g.state;
  const f = g.flows;
  const active = s.rival.active ? CAMPAIGN_MAP[s.rival.active] : null;
  const cost = counterCost(f);
  const next = CAMPAIGN_MAP[s.rival.next];
  const seesNext = hasP(s, 'becario');
  const cuota = cuotaState(s, f);
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2.5">
        <PixelSprite name="aguacate" size={32} />
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold text-ink">Brunchify</div>
          <div className="text-[11px] leading-snug text-ink-3">“Brunch con propósito™” · CEO {CEO}</div>
        </div>
        <PixelSprite name="pelayo" size={32} />
      </div>
      <div>
        <p className={`text-[12.5px] font-semibold leading-snug ${cuota.peligro ? 'text-bad' : cuota.liberated ? 'text-gold' : 'text-ink'}`}>{cuotaHeadline(s, f)}</p>
        <div className="mt-1.5">
          <TugBar share={s.share} liberated={cuota.liberated} height={8} labels marca />
        </div>
        {(!cuota.liberated || cuota.peligro) && <p className="mt-0.5 text-[11px] font-semibold text-gold">Objetivo: el {pct(SHARE_TO_WIN)} del barrio · {faltaTexto(s.share)}</p>}
        <div className="mt-1 flex justify-between gap-2 text-[11px] text-ink-4">
          <span className="num">Tú: {fmt(f.attraction, true)} €/s</span>
          <span className="num">Brunchify: {fmt(f.rivalStrength, true)} €/s</span>
        </div>
        <p className="mt-0.5 text-[10.5px] leading-snug text-ink-4">
          Lo tuyo es lo que facturas ({fmt(f.revenue, true)} €/s) ajustado por la reputación: con 3 estrellas cuenta tal cual y con {s.reputation.toFixed(1).replace('.', ',')}, {mult(reputationFactor(s))}. Tu cuota tiende a tu parte del total; al {pct(SHARE_TO_WIN)}, Brunchify se va del barrio.
        </p>
      </div>
      {rivalEnabled(s) &&
        (active ? (
          <div className={`rounded-[6px] border p-2.5 ${s.rival.countered ? 'border-olive-2/60 bg-olive-3/25' : 'border-bad/40 bg-bad-2/25'}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10.5px] uppercase tracking-wider text-ink-3">{s.rival.countered ? 'Contraprogramada' : 'Campaña en curso'}</div>
                <div className="text-[13px] font-semibold text-ink">{active.name}</div>
              </div>
              <span className="num shrink-0 text-[11px] text-ink-3">quedan {duration(s.rival.activeUntil - s.time)}</span>
            </div>
            <p className="mt-0.5 text-[11.5px] leading-snug text-ink-3">{active.blurb}</p>
            <div className={`mt-1 text-[11.5px] ${s.rival.countered ? 'text-ink-4 line-through' : 'text-bad'}`}>{active.effect}</div>
            {!s.rival.countered ? (
              <>
              <div className="mt-2 text-[10.5px] uppercase tracking-wider text-ink-3">Contraprogramar (anula la campaña)</div>
              <PressButton variant="olive" affordable={s.cash >= cost} onPress={() => g.counterRival()} particles className="mt-1 w-full text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0">{active.counter}</span>
                  <span className="num shrink-0 text-gold">{money(cost)}</span>
                </div>
              </PressButton>
              </>
            ) : (
              <div className="mt-1.5 text-[11.5px] text-olive">{active.counter}. {active.counterBlurb}</div>
            )}
          </div>
        ) : (
          <div className="rounded-[6px] border border-line p-2.5 text-[11.5px] text-ink-3">
            Brunchify prepara su próxima campaña en {duration(Math.max(0, s.rival.nextAt - s.time))}.
            {seesNext && next && (
              <div className="mt-1 text-ink-2">
                El becario filtra: <span className="text-gold">“{next.name}”</span> ({next.effect}).
              </div>
            )}
          </div>
        ))}
    </div>
  );
}

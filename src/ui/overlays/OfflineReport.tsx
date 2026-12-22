import { BARRIOS } from '../../content/barrios';
import { PARROQUIANO_MAP } from '../../content/parroquianos';
import { SHARE_TO_WIN } from '../../engine/economy';
import { duration, fmt, money, pct, reloj } from '../../engine/format';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { PressButton } from '../kit/PressButton';
import { useFocoDentro } from '../kit/useFocoDentro';

export function OfflineReport() {
  const g = useGame();
  const r = g.offlineReport;
  const panel = useFocoDentro<HTMLDivElement>(!!r);
  if (!r) return null;
  const capped = r.simulated < r.away - 1;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px] animate-fade-in">
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="cierre-titulo" className="comanda animate-rise w-[380px] outline-none max-w-full shadow-2xl shadow-black/60">
        <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
          <PixelSprite name="tpv" size={32} />
          <div>
            <h2 id="cierre-titulo" className="pixel text-[13px] uppercase leading-[18px] text-ink">Informe de cierre de caja</h2>
            <div className="text-[11.5px] text-ink-3">Mientras no estabas, el bar siguió abierto.</div>
          </div>
        </div>
        <div className="space-y-2 px-4 py-3 text-[12.5px]">
          <Row label="Tiempo fuera" value={duration(r.away)} />
          {capped && <Row label="Contabilizado" value={`${duration(r.simulated)} (tope)`} muted />}
          <Row label="Jornadas cerradas" value={String(r.jornadas)} />
          <Row label="Ganado" value={money(r.earned)} strong />
          <Row label="Clientes atendidos" value={fmt(r.customers)} />
          {r.lost > 1 && <Row label="Se fueron sin servir" value={fmt(r.lost)} muted />}
          {r.purchases > 0 && <Row label="Compras del encargado" value={String(r.purchases)} />}
          {r.campaigns > 0 && <Row label="Campañas de Brunchify" value={String(r.campaigns)} muted />}
          {r.liberated.length > 0 && <Row label="Barrios liberados" value={r.liberated.map((b) => BARRIOS[b].name).join(', ')} strong />}
          {r.perdido !== null && <Row label="Brunchify recupera" value={BARRIOS[r.perdido].name} muted />}
          {r.reconquistado !== null && <Row label="Reconquistado" value={BARRIOS[r.reconquistado].name} strong />}
          {r.cerrado !== null && <Row label="Brunchify cierra" value={BARRIOS[r.cerrado].name} strong />}
          {r.defensaQuedan > 0 && <Row label="Brunchify vuelve" value={`quedan ${reloj(r.defensaQuedan)} para el ${pct(SHARE_TO_WIN)}`} />}
          {r.parroquianos.length > 0 && <Row label="Nuevos parroquianos" value={r.parroquianos.map((p) => PARROQUIANO_MAP[p]?.name).join(', ')} />}
          {capped && <p className="pt-1 text-[11.5px] text-ink-4">Con la Siesta reparadora (una criadera de Solera) el bar aguanta más horas sin ti.</p>}
        </div>
        <div className="flex justify-end border-t border-line px-4 py-3">
          <PressButton variant="gold" onPress={() => g.dismissOffline()} particles className="px-4 py-1.5">
            A la barra
          </PressButton>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, strong, muted }: { label: string; value: string; strong?: boolean; muted?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-ink-3">{label}</span>
      <span className={`num text-right ${strong ? 'font-semibold text-gold' : muted ? 'text-ink-3' : 'text-ink'}`}>{value}</span>
    </div>
  );
}

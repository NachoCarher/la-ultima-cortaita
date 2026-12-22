import { CATEGORY_LABEL, EMPUJONES } from '../../content/upgrades';
import { PRODUCT_MAP } from '../../content/products';
import { especialidadRep, variedadRep } from '../../engine/carta';
import { costeInvita, esperaInvita, invitaActiva, puedeInvitar } from '../../engine/empujones';
import { dec, duration, fmt, money } from '../../engine/format';
import { PixelSprite } from '../../sprites/PixelSprite';
import { BUY_BUTTON_CLASS } from '../kit/BuyLabel';
import { PressButton } from '../kit/PressButton';
import { senalar } from '../nav';
import { hasFeature } from '../../engine/reveal';
import type { Station, UpgradeCategory } from '../../engine/types';
import { useGame } from '../../store/useGame';
import { ProgressBar } from '../kit/ProgressBar';
import { AceitePanel } from '../panels/AceitePanel';
import { Badge, Card } from '../kit/Primitives';
import { BuyAmount } from './BarraTab';
import { UpgradeRow } from './UpgradeRow';
import { visibleUpgrades } from './visibleUpgrades';

const GROUPS: { cat: UpgradeCategory; station?: Station; sprite: string; unit: string; staff?: string }[] = [
  { cat: 'barra', station: 'barra', sprite: 'grifo', unit: 'bebidas/min', staff: 'El camarero de barra también suma aquí: está en Equipo.' },
  { cat: 'cocina', station: 'cocina', sprite: 'fogon', unit: 'tapas/min', staff: 'Los cocineros también suman aquí: están en Equipo.' },
  { cat: 'aforo', station: 'aforo', sprite: 'mesa', unit: 'clientes/min' },
  { cat: 'sala', station: 'sala', sprite: 'camarero', unit: 'comandas/min' },
  { cat: 'clientela', sprite: 'pizarra', unit: 'clientes/min' },
  { cat: 'fama', sprite: 'star', unit: '' },
];

const uno = (x: number) => x.toFixed(1).replace('.', ',');

export function MejorasTab() {
  const g = useGame();
  const s = g.state;
  const f = g.flows;
  return (
    <div className="@container">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[12px] text-ink-3">El beneficio solo sube si mejoras lo que te limita. El «+… €/s» verde de cada botón es el beneficio extra que te deja cada segundo; en gris («+0 €/s»), eso ahora no te frena, y en rojo, lo empeora.</p>
        <BuyAmount />
      </div>
      <div className="grid grid-cols-1 gap-3 @3xl:grid-cols-2">
        {GROUPS.map((gr) => {
          const { ids, hidden } = visibleUpgrades(gr.cat, s);
          const st = gr.station;
          const load = st ? f.load[st] : f.arrivals;
          const cap = st ? f.capacity[st] : f.capacity.aforo;
          const fama = gr.cat === 'fama';
          const isLim = !fama && (st ? f.limiter === st : f.limiter === 'clientela');
          return (
            <Card
              key={gr.cat}
              title={
                <>
                  {CATEGORY_LABEL[gr.cat]}
                  {isLim && <span className="pixel rounded-[2px] bg-gold-3/70 px-1 text-[9px] text-gold">Cuello de botella</span>}
                </>
              }
              right={
                <span className="num text-[11px] text-ink-3">
                  {fama ? `Reputación ${uno(s.reputation)} ★ · tiende a ${uno(f.repTarget)}` : st ? `${fmt(Math.min(load, cap), true)} / ${fmt(cap, true)} ${gr.unit}` : `Llegan ${fmt(f.arrivals, true)} ${gr.unit}`}
                </span>
              }
              bodyClass="p-1.5"
              skin="pizarra"
            >
              {/* la barra de carga, pegada al título: la freidora va debajo */}
              {st && <ProgressBar value={cap > 0 ? Math.min(1, load / cap) : 0} tone={isLim ? 'gold' : 'olive'} height={3} className="mx-2 mb-1 mt-1 !w-auto" />}
              {gr.cat === 'cocina' && <AceitePanel />}
              {fama && <FamaEnLaCarta />}
              {fama && <InvitaLaCasa />}
              {ids.map((id) => (
                <UpgradeRow key={id} id={id} />
              ))}
              {fama && <div className="px-2 pb-1.5 pt-1 text-[11.5px] text-ink-4">No suben la caja: suben la reputación, que atrae clientes y cuota. El Encargado no las compra: son cosa tuya.</div>}
              {hidden > 0 && <div className="px-2 pb-1.5 pt-1 text-[11.5px] text-ink-4">Más mejoras cuando la caja dé pa’ tanto: quedan {hidden}.</div>}
              {gr.staff && hasFeature(s, 'equipo') && <div className="px-2 pb-1.5 pt-1 text-[11.5px] text-ink-4">{gr.staff}</div>}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/** En Fama, lo que aporta la Carta y un atajo a ella: que no se olvide entre tanta mejora. */
function FamaEnLaCarta() {
  const s = useGame().state;
  const esp = s.especialidad.id ? PRODUCT_MAP[s.especialidad.id] : null;
  return (
    <div className="mx-2 mb-1 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[6px] border border-dashed border-line px-2 py-1.5 text-[11.5px] text-ink-3">
      <span>
        {esp ? <>Tu especialidad ({esp.name}): +{dec(especialidadRep(s))} ★</> : 'Sin especialidad de la casa todavía'} · variedad +{dec(variedadRep(s))} ★
      </span>
      <button type="button" onClick={() => senalar('[data-tuto="carta-fama"]', 'barra')} className="toque ml-auto min-h-6 whitespace-nowrap text-gold hover:underline">
        {esp ? 'Mejorar en la Carta →' : 'Elegirla en la Carta →'}
      </button>
    </div>
  );
}

/** «Invita la casa»: una ronda que sube la reputación hasta que acaba la franja; luego, una jornada de espera. */
function InvitaLaCasa() {
  const g = useGame();
  const s = g.state;
  const coste = costeInvita(g.flows);
  const espera = esperaInvita(s);
  const activa = invitaActiva(s);
  const puede = puedeInvitar(s, g.flows);
  return (
    <div data-tuto="invita" className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-[6px] px-2 py-2">
      <div className="rounded-[5px] border border-line bg-surface-2 p-1">
        <PixelSprite name="cortaita" size={32} muted={!activa && !puede} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-1.5">
          <span className="text-[13px] font-semibold leading-tight text-ink">Invita la casa</span>
          {activa && <Badge tone="olive">Ronda en marcha</Badge>}
        </div>
        <div className="mt-1 text-[11.5px] leading-snug text-ink-3">
          {activa
            ? `+${dec(EMPUJONES.invita.rep)} ★ hasta que acabe la franja (${duration(s.empujones.invitaHasta - s.time)}).`
            : `Una ronda pa’ to’ el bar: +${dec(EMPUJONES.invita.rep)} ★ hasta que acabe la franja. Cuesta ${EMPUJONES.invita.segundos} s de lo que facturas.`}
          {espera > 0 && <span className="text-ink-4"> Otra ronda dentro de {duration(espera)}.</span>}
        </div>
      </div>
      <PressButton affordable={puede} disabled={espera > 0} onPress={() => g.invitar()} particles className={BUY_BUTTON_CLASS}>
        <div className="flex items-center justify-between gap-2">
          <span className="pixel whitespace-nowrap text-[11px] leading-[15px]">Invitar</span>
          <span className={`num whitespace-nowrap text-[11px] ${puede ? 'text-gold' : 'text-ink-3'}`}>{money(coste)}</span>
        </div>
      </PressButton>
    </div>
  );
}

import { useRef } from 'react';
import { BARRIOS } from '../../content/barrios';
import { PRODUCT_MAP, PRODUCTS } from '../../content/products';
import { recipeBuyCount, recipeCost, unlockCost, previewDelta } from '../../engine/actions';
import { seasonText, vuelveText } from '../../engine/calendar';
import { FAMA, MILESTONE_MULT, MILESTONES } from '../../content/upgrades';
import { cartaDelBarrio, cartaRep, especialidadRep, esperaEspecialidad, puedeSerEspecialidad, variedadRep } from '../../engine/carta';
import { milestonesAt, nextMilestone, recipeDemand, recipeMult } from '../../engine/costs';
import { isAvailable, isOffered, unitPrice } from '../../engine/economy';
import { dec, duration, fmt, money, mult, rate } from '../../engine/format';
import { deTemporada } from '../../engine/eventos';
import { pricingEnabled } from '../../engine/mods';
import { hasFeature } from '../../engine/reveal';
import type { GameEvent, ProductDef } from '../../engine/types';
import { game } from '../../store/game';
import { useGame, useGameEvent } from '../../store/useGame';
import { Bottleneck } from '../panels/Bottleneck';
import { BarScene } from '../../scene/BarScene';
import { purchaseFeedback } from '../kit/feedback';
import { useDestelloEncargado } from '../kit/useDestelloEncargado';
import { burstAt, floatAt, PALETTES, pulse } from '../kit/fx';
import { HopSprite } from '../kit/HopSprite';
import { PixelSprite } from '../../sprites/PixelSprite';
import { PressButton } from '../kit/PressButton';
import { ProgressBar } from '../kit/ProgressBar';
import { BUY_BUTTON_CLASS, BuyLabel } from '../kit/BuyLabel';
import { Badge, Card, Segmented, Tip, TIP_MARK } from '../kit/Primitives';

export function BuyAmount() {
  const g = useGame();
  return (
    <Segmented
      nombre="Cuánto comprar de una vez"
      value={String(g.state.settings.buyAmount)}
      options={[
        { value: '1', label: '×1' },
        { value: '10', label: '×10' },
        { value: 'max', label: 'Máx' },
      ]}
      onChange={(v) => g.setBuyAmount(v === 'max' ? 'max' : (Number(v) as 1 | 10))}
    />
  );
}

export function BarraTab({ showBottleneck }: { showBottleneck: boolean }) {
  const g = useGame();
  const s = g.state;
  const unlocked = PRODUCTS.filter((p) => !p.special && s.products[p.id].unlocked);
  const allUnlockable = PRODUCTS.filter((p) => !p.special && !s.products[p.id].unlocked && isOffered(s, p)).sort((a, b) => a.unlockCost - b.unlockCost);
  // Revelación progresiva: lo asequible y los dos siguientes; el resto, como incógnita.
  const shownN = Math.max(2, allUnlockable.filter((p) => unlockCost(s, p.id) <= s.cash).length + 2);
  const unlockable = allUnlockable.slice(0, shownN);
  const mystery = allUnlockable.length - unlockable.length;
  const later = PRODUCTS.filter((p) => !p.special && !isOffered(s, p));
  const paella = g.mods.available.paella ? PRODUCTS.find((p) => p.id === 'paella')! : null;
  const totalRev = Math.max(1e-9, g.flows.revenue);

  return (
    <div className="space-y-3">
      <BarScene />
      {showBottleneck && hasFeature(s, 'cuello') && (
        <Card>
          <Bottleneck compact />
        </Card>
      )}
      <Card
        title={
          <>
            <PixelSprite name="cortaita" size={16} /> Carta · {unlocked.length} productos
          </>
        }
        right={<BuyAmount />}
        bodyClass="p-2"
        skin="pizarra"
      >
        <p className="mb-2 px-1 text-[11.5px] leading-snug text-ink-3">
          Mejorar una receta sube el precio y lo que se pide, pero también lo que cuesta el género. En los niveles {MILESTONES.slice(0, 3).join(', ')}… precio y coste saltan {mult(MILESTONE_MULT)}.
        </p>
        <FamaDeLaCarta />
        <div className="@container">
          <div className="grid grid-cols-1 gap-2 @2xl:grid-cols-2 @6xl:grid-cols-3">
            {unlocked.map((p) => (
              <ProductCard key={p.id} p={p} share={(g.flows.revenueByProduct[p.id] ?? 0) / totalRev} />
            ))}
            {paella && <ProductCard p={paella} share={(g.flows.revenueByProduct.paella ?? 0) / totalRev} />}
            {unlockable.map((p) => (
              <LockedCard key={p.id} p={p} />
            ))}
          </div>
          {mystery > 0 && (
            <div className="mt-2 rounded-[6px] border border-dashed border-line px-2.5 py-2 text-[11.5px] text-ink-4">
              Quedan {mystery} productos más por poner en carta. Se irán dejando ver según crezca la caja.
            </div>
          )}
          {later.length > 0 && hasFeature(s, 'solera') && (
            <div className="mt-2 flex flex-wrap items-center gap-2 rounded-[6px] border border-dashed border-line px-2.5 py-2 text-[11.5px] text-ink-4">
              <span>Llegarán con otros barrios:</span>
              {later.map((p) => (
                <span key={p.id} className="inline-flex items-center gap-1 text-ink-3">
                  <PixelSprite name={p.sprite} size={16} muted />
                  {p.name} ({BARRIOS[p.fromBarrio].name})
                </span>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

/** Lo que la Carta aporta a la reputación: la especialidad de la casa y la variedad. */
function FamaDeLaCarta() {
  const g = useGame();
  const s = g.state;
  const esp = s.especialidad.id ? PRODUCT_MAP[s.especialidad.id] : null;
  const { puestos, total } = cartaDelBarrio(s);
  const espera = esperaEspecialidad(s);
  const nivel = esp ? Math.min(FAMA.especialidadNiveles, s.products[esp.id].recipe) : 0;
  return (
    <div data-tuto="carta-fama" className="mb-2 rounded-[6px] border border-line bg-bg-2/60 px-2.5 py-2 text-[11.5px] leading-snug text-ink-3">
      <div className="flex items-center gap-1.5">
        <PixelSprite name="star" size={16} />
        <span className="font-semibold text-ink-2">La Carta también da fama</span>
        <span className="num ml-auto whitespace-nowrap text-olive">+{dec(cartaRep(s))} ★</span>
      </div>
      {esp ? (
        <p className="mt-1">
          Especialidad: <span className="text-ink-2">{esp.name}</span>, +{dec(especialidadRep(s))} ★ (receta {nivel} de {FAMA.especialidadNiveles}).{' '}
          {espera > 0 ? `Podrás cambiarla dentro de ${duration(espera)}.` : 'Puedes cambiarla con el «☆ Especialidad» de otro producto.'}
        </p>
      ) : (
        <p className="mt-1">
          Elige tu especialidad con el botón «☆ Especialidad» de un producto: cada nivel de su receta suma +{dec(FAMA.especialidad)} de reputación, hasta +{dec(FAMA.especialidad * FAMA.especialidadNiveles)}. Si luego la cambias, hay que esperar una jornada para volver a cambiarla.
        </p>
      )}
      <p className="mt-0.5">
        Variedad: {puestos} de {total} productos del barrio en carta, +{dec(variedadRep(s))} ★ (hasta +{dec(FAMA.variedad)}).
      </p>
    </div>
  );
}

/** La ★ de cada producto: hacerlo especialidad de la casa. */
function BotonEspecialidad({ id }: { id: ProductDef['id'] }) {
  const g = useGame();
  const s = g.state;
  if (s.especialidad.id === id) return <Badge tone="gold">★ Especialidad</Badge>;
  const espera = esperaEspecialidad(s);
  const puede = puedeSerEspecialidad(s, id);
  return (
    <button
      type="button"
      data-tuto={`esp-${id}`}
      disabled={!puede}
      onClick={() => g.elegirEspecialidad(id)}
      title={puede ? 'Hacerla especialidad de la casa' : `Podrás cambiar de especialidad dentro de ${duration(espera)}`}
      className="toque pixel min-h-6 shrink-0 whitespace-nowrap rounded-[4px] border border-line px-1.5 py-0.5 text-[9px] text-ink-3 transition-colors hover:border-gold-2 hover:text-gold disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink-3"
    >
      ☆ Especialidad
    </button>
  );
}

function ProductCard({ p, share }: { p: ProductDef; share: number }) {
  const g = useGame();
  const s = g.state;
  const ps = s.products[p.id];
  const rowRef = useDestelloEncargado<HTMLDivElement>(p.id);
  const served = g.flows.served[p.id] ?? 0;
  const demand = g.flows.demand[p.id] ?? 0;
  const available = isAvailable(s, p, g.cal, g.mods);
  const price = unitPrice(s, p, g.mods);
  const n = recipeBuyCount(s, p.id, s.settings.buyAmount);
  const cost = recipeCost(s, p.id, n);
  const can = s.cash >= cost;
  const special = !!p.special;
  const delta = special ? 0 : previewDelta(s, g.cal, g.flows, (d) => (d.products[p.id].recipe += n));
  const lvl = ps.recipe;
  const nextM = nextMilestone(lvl);
  const prevM = MILESTONES.filter((m) => m <= lvl).pop() ?? 0;
  const mProgress = (lvl - prevM) / Math.max(1, nextM - prevM);
  const noKitchen = p.kind !== 'bebida' && g.flows.capacity.cocina <= 0;

  useGameEvent((e: GameEvent) => {
    if (e.type === 'milestone' && e.id === `receta:${p.id}`) {
      burstAt(rowRef.current?.querySelector('button') ?? null, { count: 18, colors: PALETTES.oro, up: 200 });
    }
  });

  return (
    <div ref={rowRef} data-product={p.id} className={`rounded-[7px] border border-line bg-bg-2/60 p-2.5 transition-colors hover:border-line-2 ${available ? '' : 'border-dashed'}`}>
      <div className="flex items-start gap-2.5">
        <div className={`mt-0.5 rounded-[5px] border border-line bg-surface-2 p-1 ${available ? '' : 'opacity-50 grayscale'}`}>
          <HopSprite name={p.sprite} perMin={served} size={32} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <span className="text-[13px] font-semibold leading-tight text-ink">{p.name}</span>
            {!special && lvl > 0 && <span className="pixel shrink-0 whitespace-nowrap text-[9px] text-gold-2">Nv {lvl}</span>}
            {!special && <BotonEspecialidad id={p.id} />}
            {special && <Badge tone="bad">Guiris</Badge>}
            {!available && <Badge>Fuera de temporada</Badge>}
            {available && deTemporada(g.cal, p.id) && <Badge tone="gold">De temporada</Badge>}
            {noKitchen && <SinCocina />}
          </div>
          {noKitchen ? (
            <p className="text-[11.5px] leading-snug text-bad">Sin fogones no sale ni una. Cómpralos en Mejoras → Cocina.</p>
          ) : !available && p.seasonal ? (
            <p className="text-[11.5px] leading-snug text-ink-3">
              Fuera de temporada: se sirve {seasonText(p.seasonal)}. Vuelve {vuelveText(p.seasonal, g.cal.q)}.
            </p>
          ) : (
            <>
              <Tip tip={p.blurb} className="block min-h-6 w-full">
                {/* pb: que line-clamp no corte el subrayado punteado */}
                <p className={`mt-1 line-clamp-1 pb-[3px] text-[11.5px] text-ink-3 ${TIP_MARK}`}>{p.blurb}</p>
              </Tip>
              {p.seasonal && <p className="text-[10.5px] leading-snug text-ink-4">De temporada: se sirve {seasonText(p.seasonal)}.</p>}
            </>
          )}
        </div>
        <div className="shrink-0 text-right">
          <div className="num text-[13px] font-semibold text-ink">{money(price)}</div>
          <div className="text-[10.5px] text-ink-4">por {p.kind === 'bebida' ? 'unidad' : 'ración'}</div>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2 text-[11px]">
        <div>
          <div className="text-ink-4">Vende</div>
          <div className="num text-ink-2">{fmt(served, true)}/min</div>
        </div>
        <div>
          <div className="text-ink-4">Factura</div>
          <div className="num text-ink-2">{rate(g.flows.revenueByProduct[p.id] ?? 0).replace('+', '')}</div>
        </div>
        <div>
          <div className="text-ink-4">De lo que entra</div>
          <div className="num text-ink-2">{Math.round(share * 100)} %</div>
        </div>
      </div>
      <Tip tip={<>Servido {fmt(served, true)} de {fmt(demand, true)} pedidos/min</>} nombre="Pedidos servidos" className="-mb-2.5 -mt-1 block w-full py-2.5">
        <ProgressBar value={demand > 0 ? served / demand : 0} tone={demand > 0 && served / demand < 0.85 ? 'beer' : 'olive'} height={4} />
      </Tip>

      {pricingEnabled(s) && !special && <PriceSlider id={p.id} />}

      {!special && (
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <div className="min-w-0 flex-1">
            <div className="text-[10.5px] leading-snug text-ink-3">
              <span className="text-ink-2">Receta nivel {lvl}:</span> precio {mult(recipeMult(lvl))} · se pide {mult(recipeDemand(lvl))} · coste {mult(recipeMult(lvl))}
            </div>
            <ProgressBar value={mProgress} tone="gold" height={3} className="mt-1" />
            <div className="mt-0.5 text-[10.5px] leading-snug text-ink-4">
              Al nivel {nextM}: precio y coste {mult(MILESTONE_MULT)}
            </div>
          </div>
          <PressButton
            data-tuto={`receta-${p.id}`}
            affordable={can}
            onPress={(btn) => {
              const before = milestonesAt(lvl);
              const ok = g.buyRecipe(p.id);
              if (ok) purchaseFeedback(btn, rowRef.current, delta, { milestone: milestonesAt(game.state.products[p.id].recipe) > before });
              return ok;
            }}
            className={BUY_BUTTON_CLASS}
          >
            <BuyLabel verb="Mejorar" n={n} delta={delta} cost={cost} can={can} />
          </PressButton>
        </div>
      )}
      {special && <PaellaToggle />}
    </div>
  );
}

/** Aviso: hay tapa en carta (o a punto) pero no hay cocina que la saque. */
function SinCocina() {
  return (
    <Tip tip={<>Sin fogones no sale ni una tapa. Cómpralos en Mejoras → Cocina.</>} className="min-h-6 items-center">
      <Badge tone="bad">Sin cocina</Badge>
    </Tip>
  );
}

function PriceSlider({ id }: { id: ProductDef['id'] }) {
  const g = useGame();
  const pm = g.state.products[id].priceMult;
  return (
    <div className="mt-2 flex items-center gap-2 text-[11px]">
      <span className="w-[52px] text-ink-4">Precio</span>
      <input
        type="range"
        min={0.5}
        max={3}
        step={0.05}
        value={pm}
        onChange={(e) => g.setPrice(id, Number(e.target.value))}
        className="slider flex-1"
        aria-label={`Multiplicador de precio: ${PRODUCT_MAP[id].name}`}
      />
      <span className={`num w-[38px] text-right ${pm > 1 ? 'text-gold' : pm < 1 ? 'text-olive' : 'text-ink-2'}`}>×{pm.toFixed(2).replace('.', ',')}</span>
    </div>
  );
}

function PaellaToggle() {
  const g = useGame();
  return (
    <div className="mt-2 flex items-center justify-between gap-2 text-[11.5px] text-ink-3">
      <span>Autenticidad {Math.round(g.state.twist.autenticidad * 100)} %</span>
      <PressButton variant="danger" onPress={() => g.togglePaella()}>
        Quitar paella de la carta
      </PressButton>
    </div>
  );
}


function LockedCard({ p }: { p: ProductDef }) {
  const g = useGame();
  const s = g.state;
  const cost = unlockCost(s, p.id);
  const can = s.cash >= cost;
  const ref = useRef<HTMLDivElement>(null);
  // de temporada: se avisa antes de comprar; si ahora no se sirve, bien a la vista
  const fuera = !!p.seasonal && !p.seasonal.includes(g.cal.q);
  const seasonal = p.seasonal && !fuera ? ` · ${seasonText(p.seasonal)}` : '';
  return (
    <div
      ref={ref}
      className={`flex items-center gap-2.5 rounded-[7px] border border-dashed p-2.5 transition-colors ${can ? 'border-gold-2/60 bg-gold-3/10 animate-glow' : 'border-line bg-transparent'}`}
    >
      <div className="rounded-[5px] border border-line bg-surface-2/50 p-1">
        <PixelSprite name={p.sprite} size={32} muted={!can} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span className={`text-[13px] font-semibold leading-tight ${can ? 'text-ink' : 'text-ink-3'}`}>{p.name}</span>
          {can && <Badge tone="new">Nuevo</Badge>}
          {deTemporada(g.cal, p.id) && <Badge tone="gold">De temporada</Badge>}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-[11.5px] text-ink-4">
          <span>
            {p.kind === 'bebida' ? 'Bebida' : 'Tapa'} · {money(p.price)}
            {seasonal}
          </span>
          {p.kind !== 'bebida' && g.flows.capacity.cocina <= 0 && <SinCocina />}
        </div>
        {fuera && p.seasonal && (
          <p className="mt-0.5 text-[11.5px] leading-snug text-gold-2">
            Se sirve {seasonText(p.seasonal)}. Si la pones ahora, no empieza a venderse {vuelveText(p.seasonal, g.cal.q)}.
          </p>
        )}
      </div>
      <PressButton
        data-tuto={`carta-${p.id}`}
        variant={can ? 'gold' : 'buy'}
        affordable={can}
        particles
        onPress={(btn) => {
          const ok = g.unlockProduct(p.id);
          if (ok) {
            floatAt(btn, '¡A la carta!', 'gold', { dy: -16 });
            burstAt(btn, { count: 20, colors: PALETTES.oro, up: 210, spread: 150 });
            pulse(ref.current, 'row-flash');
          }
          return ok;
        }}
        className="shrink-0 text-left"
      >
        <div className="pixel text-[11px] leading-[15px]">Poner en carta</div>
        <div className={`num text-[11px] ${can ? 'text-gold' : 'text-ink-3'}`}>{money(cost)}</div>
      </PressButton>
    </div>
  );
}

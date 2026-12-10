import { PRODUCT_MAP } from '../../content/products';
import { duration, fmt, money, pct, rate } from '../../engine/format';
import type { ProductId } from '../../engine/types';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { AreaChart, Columns } from '../kit/Charts';
import { ProgressBar } from '../kit/ProgressBar';
import { Card, Stat } from '../kit/Primitives';

export function DatosTab() {
  const g = useGame();
  const s = g.state;
  const f = g.flows;
  const samples = s.history.samples;
  const jornadas = s.history.jornadas.slice(-24);
  const acc = s.history.acc;
  const liberados = s.libreta.barrios.filter(Boolean).length;

  const sold = Object.entries(f.revenueByProduct)
    .filter(([, v]) => (v ?? 0) > 0)
    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0)) as [ProductId, number][];
  const maxSold = Math.max(1e-9, ...sold.map(([, v]) => v));
  const spanMin = samples.length > 1 ? (samples[samples.length - 1].t - samples[0].t) / 60 : 0;

  const pl = [
    { label: 'Ingresos', v: f.revenue, tone: 'text-ink' },
    { label: 'Materia prima', v: -f.ingredients, tone: 'text-ink-3' },
    { label: 'Personal', v: -f.wages, tone: 'text-ink-3' },
    { label: 'Alquiler y luz', v: -f.rent, tone: 'text-ink-3' },
  ];

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @3xl:grid-cols-[1.4fr_1fr]">
        <Card title="Evolución" right={<span className="text-[11px] text-ink-3">últimos {Math.round(spanMin)} min</span>}>
          <AreaChart
            height={150}
            format={(n) => `${fmt(n, true)} €/s`}
            series={[
              { label: 'Ingresos €/s', color: 'var(--color-gold)', data: samples.map((x) => x.revenue) },
              { label: 'Gastos €/s', color: 'var(--color-wood)', data: samples.map((x) => x.costs) },
              { label: 'Beneficio €/s', color: 'var(--color-olive)', data: samples.map((x) => x.profit) },
            ]}
          />
        </Card>
        <Card title="Cuenta de resultados" right={<span className="text-[11px] text-ink-3">por segundo</span>}>
          <div className="space-y-1.5">
            {pl.map((r) => (
              <div key={r.label} className="flex justify-between text-[12.5px]">
                <span className="text-ink-3">{r.label}</span>
                <span className={`num ${r.tone}`}>{rate(r.v)}</span>
              </div>
            ))}
            <div className="my-1 h-px bg-line" />
            <div className="flex justify-between text-[13.5px] font-semibold">
              <span className="text-ink-2">Beneficio</span>
              <span className={`num ${f.profit >= 0 ? 'text-olive' : 'text-bad'}`}>{rate(f.profit)}</span>
            </div>
            <div className="flex justify-between text-[11.5px] text-ink-4">
              <span>Margen</span>
              <span className="num">{pct(f.revenue > 0 ? f.profit / f.revenue : 0, 1)}</span>
            </div>
          </div>
          <div className="mt-3 border-t border-line pt-2">
            <div className="mb-1 flex justify-between text-[11px] text-ink-3">
              <span>Beneficio por jornada</span>
              <span>esta jornada: {money(acc.revenue - acc.costs)}</span>
            </div>
            {jornadas.length > 0 ? (
              <Columns data={[...jornadas.map((j) => Math.max(0, j.revenue - j.costs)), Math.max(0, acc.revenue - acc.costs)]} />
            ) : (
              <p className="text-[11.5px] text-ink-4">Cierra tu primera jornada para ver el histórico.</p>
            )}
          </div>
        </Card>
        <Card title="Ventas por producto" right={<span className="text-[11px] text-ink-3">ahora mismo</span>}>
          <div className="space-y-1.5">
            {sold.length === 0 && <p className="text-[11.5px] text-ink-4">Aún no se vende nada. Tira una cortaita, hombre.</p>}
            {sold.map(([id, v]) => (
              <div key={id} className="flex items-center gap-2">
                <PixelSprite name={PRODUCT_MAP[id].sprite} size={16} />
                <span className="w-[120px] shrink-0 text-[12px] leading-tight text-ink-2 max-sm:w-[96px]">{PRODUCT_MAP[id].name}</span>
                <div className="flex-1">
                  <ProgressBar value={v / maxSold} tone="gold" height={5} />
                </div>
                <span className="num w-[70px] text-right text-[11.5px] text-ink-3">{fmt(v, true)} €/s</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Toda la vida">
          <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 @lg:grid-cols-3">
            <Stat label="Ganado" value={`${fmt(s.totalEarned)} €`} />
            <Stat label="Clientes atendidos" value={fmt(s.stats.customers)} />
            <Stat label="Se fueron sin servir" value={fmt(s.stats.lost)} />
            <Stat label="Cortaitas a mano" value={fmt(s.stats.pours)} sub={`${fmt(s.stats.perfectPours)} de libro`} />
            <Stat label="Mejor racha a mano" value={`${s.stats.mejorRachaAMano} de libro`} sub={s.stats.bestStreak > s.stats.mejorRachaAMano ? `${s.stats.bestStreak} con el grifo automático` : undefined} />
            <Stat label="Propinas" value={fmt(s.stats.propinas)} sub={`${fmt(s.stats.vasosRotos)} vasos rotos`} />
            <Stat label="Mejor beneficio" value={rate(s.stats.maxProfit)} />
            <Stat label="Traspasos" value={s.stats.traspasos} />
            <Stat label="Niveles comprados" value={fmt(s.stats.purchases)} />
            <Stat label="Tiempo de barra" value={duration(s.stats.playTime)} />
            <Stat label="Cafés servidos" value={fmt(s.stats.sold.cafe ?? 0)} />
            <Stat label="Cortaitas servidas" value={fmt(s.stats.sold.cortaita ?? 0)} />
            <Stat label="Campañas contraprogramadas" value={s.stats.countered} />
            <Stat label="Cortaitas desperdiciadas" value={fmt(s.stats.desperdiciadas)} sub={`${money(s.stats.dineroDesperdiciado)} sin cobrar`} />
            <Stat label="Barrios liberados" value={liberados} sub={s.stats.liberaciones > liberados ? `${fmt(s.stats.liberaciones)} veces, con las temporadas` : undefined} />
            <Stat label="Eventos vividos" value={fmt(s.stats.eventosVividos)} sub={`${fmt(s.stats.eventosElegidos)} elegidos por ti`} />
            <Stat label="Cobrado sin conexión" value={money(s.stats.cobradoSinConexion)} />
          </div>
        </Card>
      </div>
    </div>
  );
}

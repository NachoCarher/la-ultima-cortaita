import { ACHIEVEMENTS } from '../../content/achievements';
import { BARRIOS } from '../../content/barrios';
import { PARROQUIANOS } from '../../content/parroquianos';
import { PRODUCTS } from '../../content/products';
import { libreta } from '../../engine/completion';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { ProgressBar } from '../kit/ProgressBar';
import { Card, Tip } from '../kit/Primitives';

export function LibretaTab() {
  const g = useGame();
  const s = g.state;
  const lib = libreta(s);
  const complete = lib.done === lib.total;
  return (
    <div className="@container space-y-3">
      <Card skin="comanda">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative">
            <PixelSprite name="libreta" size={44} />
            {complete && <span className="pixel absolute -right-3 -top-2 rotate-12 rounded-[3px] border border-gold bg-gold-3 px-1 text-[9px] text-gold">100 %</span>}
          </div>
          <div className="min-w-[200px] flex-1">
            <div className="text-[13px] font-semibold text-ink">La libreta del bar</div>
            <p className="text-[12px] text-ink-3">
              {complete
                ? 'Completa. Sevilla entera cabe en estas páginas. Lo que venga ahora es por gusto.'
                : 'Donde se apunta todo lo que importa: barrios, carta, parroquianos y hazañas. Rellénala entera.'}
            </p>
            <ProgressBar value={lib.pct} tone="gold" height={6} className="mt-2" />
          </div>
          <div className="text-right">
            <div className="num text-[26px] font-semibold text-gold">{Math.floor(lib.pct * 100)} %</div>
            <div className="num text-[11px] text-ink-3">
              {lib.done}/{lib.total} entradas
            </div>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 @xl:grid-cols-4">
          {[
            ['Barrios', lib.barrios],
            ['Carta', lib.products],
            ['Parroquianos', lib.parroquianos],
            ['Logros', lib.achievements],
          ].map(([label, [a, b]]) => (
            <div key={label as string} className="rounded-[6px] border border-line px-2.5 py-2">
              <div className="text-[11px] text-ink-3">{label as string}</div>
              <div className="num text-[14px] text-ink">
                {a as number}
                <span className="text-ink-4">/{b as number}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-3 @4xl:grid-cols-2">
        <Card skin="comanda" title="Parroquianos" right={<span className="num text-[11px] text-ink-3">{lib.parroquianos[0]}/20</span>} bodyClass="p-2">
          <div className="grid grid-cols-1 gap-1.5 @lg:grid-cols-2">
            {PARROQUIANOS.map((p) => {
              const has = s.parroquianos[p.id] !== undefined;
              return (
                <div key={p.id} className={`flex items-start gap-2 rounded-[6px] border px-2 py-1.5 ${has ? 'border-line bg-bg-2/50' : 'border-dashed border-line/70'}`}>
                  <div className={`rounded-[4px] border border-line bg-surface-2 p-0.5 ${has ? '' : 'brightness-0 opacity-30'}`}>
                    <PixelSprite name={p.sprite} size={32} />
                  </div>
                  <div className="min-w-0">
                    <div className={`truncate text-[12.5px] font-semibold ${has ? 'text-ink' : 'text-ink-4'}`}>{has ? p.name : '¿Quién será?'}</div>
                    <div className="text-[11.5px] leading-snug text-ink-3">{has ? p.blurb : p.hint}</div>
                    {has && <div className="text-[11px] text-olive">{p.bonusText}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
        <div className="space-y-3">
          <Card skin="comanda" title="Barrios" right={<span className="num text-[11px] text-ink-3">{lib.barrios[0]}/11</span>}>
            <div className="grid grid-cols-1 gap-1 @md:grid-cols-2">
              {BARRIOS.map((b, i) => {
                const done = s.libreta.barrios[i];
                return (
                  <div key={b.id} className="flex items-center gap-2 text-[12px]">
                    <span className={`h-[8px] w-[8px] rounded-[1px] ${done ? 'bg-gold' : i === s.barrio ? 'bg-olive' : 'bg-line-2'}`} />
                    <span className={done ? 'text-ink' : 'text-ink-3'}>
                      {i + 1}. {b.name}
                    </span>
                    <span className="truncate text-[11px] text-ink-4">· {b.twist}</span>
                  </div>
                );
              })}
            </div>
          </Card>
          <Card skin="comanda" title="Carta" right={<span className="num text-[11px] text-ink-3">{lib.products[0]}/20</span>}>
            <div className="flex flex-wrap gap-1.5">
              {PRODUCTS.filter((p) => !p.special).map((p) => {
                const has = !!s.libreta.products[p.id];
                return (
                  <Tip key={p.id} tip={has ? <><b className="text-ink">{p.name}</b> · {p.blurb}</> : '¿?'}>
                    <span className={`rounded-[5px] border p-1 ${has ? 'border-line bg-surface-2' : 'border-dashed border-line/70'}`}>
                      <PixelSprite name={p.sprite} size={32} muted={!has} />
                    </span>
                  </Tip>
                );
              })}
            </div>
          </Card>
          <Card skin="comanda" title="Logros" right={<span className="num text-[11px] text-ink-3">{lib.achievements[0]}/30 · +1 % cada uno</span>} bodyClass="p-2">
            <div className="grid grid-cols-1 gap-1 @md:grid-cols-2">
              {ACHIEVEMENTS.map((a) => {
                const has = s.achievements[a.id] !== undefined;
                return (
                  <div key={a.id} className="flex items-start gap-2 rounded-[5px] px-1.5 py-1">
                    <PixelSprite name="star" size={16} muted={!has} className="mt-0.5" />
                    <div className="min-w-0">
                      <div className={`truncate text-[12px] font-medium ${has ? 'text-ink' : 'text-ink-3'}`}>{a.name}</div>
                      <div className="text-[11px] leading-snug text-ink-4">{a.blurb}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

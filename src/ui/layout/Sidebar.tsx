import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { tabHints } from '../hints';
import { useState } from 'react';
import { Sheet } from '../kit/Sheet';
import { Grifo } from '../panels/Grifo';
import { TABS, TABS_ABAJO, visibleTabs, type TabId } from '../tabs';
import { senalar } from '../nav';
import { NOVEDADES_ID, VERSION } from '../version';

export function Sidebar({ tab, onTab }: { tab: TabId; onTab: (t: TabId) => void }) {
  const g = useGame();
  const hints = tabHints(g.state);
  return (
    <nav className="hidden w-[52px] shrink-0 flex-col gap-1 border-r border-line bg-bg-2/80 px-1.5 py-2 md:flex xl:w-[176px] xl:px-2">
      <div className="mb-2 flex items-center gap-2.5 px-1 py-1.5" title={`TabernaOS v${VERSION} · edición barra`}>
        <PixelSprite name="logo" size={32} />
        <div className="hidden leading-tight xl:block">
          <div className="text-[16px] font-semibold tracking-tight text-ink">
            Taberna<span className="font-bold text-gold">OS</span>
          </div>
          <button
            type="button"
            onClick={() => {
              onTab('ajustes');
              setTimeout(() => document.getElementById(NOVEDADES_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
            }}
            title="Edición barra · novedades de esta versión"
            className="min-h-6 whitespace-nowrap text-[11px] text-ink-4 underline-offset-2 transition-colors hover:text-gold hover:underline focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold"
          >
            v{VERSION} · novedades
          </button>
        </div>
      </div>
      {visibleTabs(g.state.ui).map((t) => {
        const active = t.id === tab;
        const h = hints[t.id];
        const fresh = !!t.feature && !g.state.uiSeen.includes(t.feature);
        return (
          <button
            key={t.id}
            data-tuto={`tab-${t.id}`}
            aria-current={active ? 'page' : undefined}
            onClick={() => onTab(t.id)}
            title={`${t.label} · ${t.hint}`}
            className={`press group relative flex animate-rise items-center gap-2.5 rounded-[6px] px-2 py-[7px] text-left text-[13px] ${
              active ? 'bg-surface-2 text-ink shadow-[inset_0_0_0_1px_var(--color-line-2)]' : 'text-ink-3 hover:bg-surface/70 hover:text-ink-2'
            } ${fresh ? 'animate-glow' : ''}`}
          >
            {active && <span className="absolute -left-1.5 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-gold xl:-left-2" />}
            <PixelSprite name={t.sprite} size={24} className={active ? '' : 'opacity-70 transition-opacity group-hover:opacity-100'} />
            <span className="hidden flex-1 xl:inline">{t.label}</span>
            {fresh && <span className="pixel hidden rounded-[3px] border border-gold/70 px-1 text-[9px] uppercase text-gold xl:inline">Nuevo</span>}
            {h && !fresh && (
              <span
                className={`absolute right-1 top-1 h-[6px] w-[6px] rounded-[1px] xl:static ${h === 'alert' ? 'soft-blink bg-gold' : 'bg-olive'}`}
              />
            )}
          </button>
        );
      })}
      <div className="mt-auto hidden px-2 pb-1 text-[11px] leading-snug text-ink-4 xl:block">
        Hecho en Sevilla con
        <br />
        mucha cortaita.
      </div>
    </nav>
  );
}

export function BottomNav({ tab, onTab }: { tab: TabId; onTab: (t: TabId) => void }) {
  const g = useGame();
  const hints = tabHints(g.state);
  const [mas, setMas] = useState(false);
  const tabs = visibleTabs(g.state.ui);
  const abajo = tabs.filter((t) => TABS_ABAJO.includes(t.id));
  const resto = tabs.filter((t) => !TABS_ABAJO.includes(t.id));
  const fresh = (t: (typeof tabs)[number]) => !!t.feature && !g.state.uiSeen.includes(t.feature);
  /** Punto de aviso de una pestaña: dorado si es nueva o urge, verde si hay algo que hacer. */
  const aviso = (t: (typeof tabs)[number]) => (fresh(t) ? 'alert' : hints[t.id]);
  // el punto de «Más» es el más urgente de lo que lleva dentro
  const restoHints = resto.map(aviso);
  const masHint = restoHints.includes('alert') ? 'alert' : restoHints.find(Boolean);
  const dentro = resto.some((t) => t.id === tab);
  const mitad = Math.floor((abajo.length + (resto.length > 0 ? 1 : 0)) / 2);
  const item = 'press relative flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-[5px] py-1 text-[10.5px]';
  const boton = (t: (typeof tabs)[number]) => (
    <button key={t.id} data-tuto={`tab-${t.id}`} aria-current={t.id === tab ? 'page' : undefined} onClick={() => onTab(t.id)} className={`${item} ${t.id === tab ? 'bg-surface-2 text-ink' : 'text-ink-3'}`}>
      <PixelSprite name={t.sprite} size={16} />
      <span className="max-w-full truncate">{t.label}</span>
      {dot(aviso(t), 'right-3 top-1')}
    </button>
  );
  const dot = (h: string | undefined, cls: string) => h && <span className={`absolute h-[5px] w-[5px] rounded-[1px] ${cls} ${h === 'alert' ? 'bg-gold' : 'bg-olive'}`} />;
  return (
    <nav className="flex shrink-0 justify-between border-t border-line bg-bg-2 px-1 pt-1 pb-[max(4px,env(safe-area-inset-bottom))] md:hidden">
      {/* el grifo, en medio: tantas a cada lado como se pueda, contando «Más» */}
      {abajo.slice(0, mitad).map(boton)}
      <Grifo modo="barra" />
      {abajo.slice(mitad).map(boton)}
      {resto.length > 0 && (
        <button
          data-tuto="tab-mas"
          onClick={() => setMas(true)}
          aria-haspopup="dialog"
          aria-label={`Más: ${resto.map((t) => t.label).join(', ')}`}
          className={`${item} ${dentro ? 'bg-surface-2 text-ink' : 'text-ink-3'}`}
        >
          <span aria-hidden className="pixel flex h-4 items-center text-[13px] leading-none">≡</span>
          <span className="max-w-full truncate">{dentro ? TABS.find((t) => t.id === tab)?.label : 'Más'}</span>
          {dot(masHint, 'right-3 top-1')}
        </button>
      )}
      {mas && (
        <Sheet title="Más" lado="derecha" onClose={() => setMas(false)}>
          <ul className="space-y-1">
            {resto.map((t) => {
              const h = aviso(t);
              return (
                <li key={t.id}>
                  <button
                    data-tuto={`tab-${t.id}`}
                    aria-current={t.id === tab ? 'page' : undefined}
                    onClick={() => {
                      setMas(false);
                      onTab(t.id);
                    }}
                    className={`press flex w-full items-center gap-3 rounded-[6px] px-2.5 py-2.5 text-left ${t.id === tab ? 'bg-surface-2 text-ink' : 'text-ink-2'}`}
                  >
                    <PixelSprite name={t.sprite} size={24} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] font-semibold">{t.label}</span>
                      <span className="block text-[11.5px] leading-snug text-ink-3">{t.hint}</span>
                    </span>
                    {fresh(t) ? (
                      <span className="pixel rounded-[3px] border border-gold/70 px-1 text-[9px] uppercase text-gold">Nuevo</span>
                    ) : (
                      h && <span className={`h-[6px] w-[6px] rounded-[1px] ${h === 'alert' ? 'bg-gold' : 'bg-olive'}`} />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            onClick={() => {
              setMas(false);
              senalar('[data-tuto="aviso-fallo"]', 'ajustes');
            }}
            className="press mt-3 flex w-full items-center gap-3 rounded-[6px] border-t border-line px-2.5 py-2.5 text-left text-ink-2"
          >
            <PixelSprite name="pizarra" size={24} />
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-semibold">Avisar de un fallo o dar ideas</span>
              <span className="block text-[11.5px] leading-snug text-ink-3">Abre GitHub con los datos de la partida</span>
            </span>
          </button>
        </Sheet>
      )}
    </nav>
  );
}

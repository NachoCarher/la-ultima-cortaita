import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { tabHints } from '../hints';
import { visibleTabs, type TabId } from '../tabs';

export function Sidebar({ tab, onTab }: { tab: TabId; onTab: (t: TabId) => void }) {
  const g = useGame();
  const hints = tabHints(g.state);
  return (
    <nav className="hidden w-[52px] shrink-0 flex-col gap-1 border-r border-line bg-bg-2/80 px-1.5 py-2 md:flex xl:w-[176px] xl:px-2">
      <div className="mb-2 flex items-center gap-2.5 px-1 py-1.5" title="TabernaOS v1.0 · edición barra">
        <PixelSprite name="logo" size={32} />
        <div className="hidden leading-tight xl:block">
          <div className="text-[16px] font-semibold tracking-tight text-ink">
            Taberna<span className="font-bold text-gold">OS</span>
          </div>
          <div className="text-[11px] text-ink-4">v1.0 · edición barra</div>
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
  return (
    <nav className="flex shrink-0 justify-between border-t border-line bg-bg-2 px-1 pt-1 pb-[max(4px,env(safe-area-inset-bottom))] md:hidden">
      {visibleTabs(g.state.ui).map((t) => (
        <button
          key={t.id}
          data-tuto={`tab-${t.id}`}
          onClick={() => onTab(t.id)}
          className={`press relative flex flex-1 flex-col items-center gap-0.5 rounded-[5px] py-1 text-[10px] ${t.id === tab ? 'bg-surface-2 text-ink' : 'text-ink-3'}`}
        >
          <PixelSprite name={t.sprite} size={16} />
          <span className="max-w-full truncate">{t.label}</span>
          {hints[t.id] && <span className={`absolute right-2 top-1 h-[5px] w-[5px] rounded-[1px] ${hints[t.id] === 'alert' ? 'bg-gold' : 'bg-olive'}`} />}
        </button>
      ))}
    </nav>
  );
}

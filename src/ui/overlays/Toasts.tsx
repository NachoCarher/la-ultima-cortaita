import { useState } from 'react';
import { ACHIEVEMENT_MAP } from '../../content/achievements';
import { BARRIOS } from '../../content/barrios';
import { CAMPAIGN_MAP } from '../../content/brunchify';
import { PARROQUIANO_MAP } from '../../content/parroquianos';
import { fmt } from '../../engine/format';
import { FEATURE_INFO, type Feature } from '../../engine/reveal';
import type { GameEvent } from '../../engine/types';
import { TABS } from '../tabs';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGameEvent } from '../../store/useGame';
import { burst, PALETTES } from '../kit/fx';

interface Toast {
  id: number;
  sprite: string;
  title: string;
  text: string;
  tone: 'gold' | 'olive' | 'bad' | 'muted';
}

let seq = 0;

function toToast(e: GameEvent): Omit<Toast, 'id'> | null {
  switch (e.type) {
    case 'achievement': {
      const a = ACHIEVEMENT_MAP[e.id];
      return a ? { sprite: 'star', title: `Logro · ${a.name}`, text: `${a.blurb} (+1 % de ingresos)`, tone: 'gold' } : null;
    }
    case 'parroquiano': {
      const p = PARROQUIANO_MAP[e.id];
      return p ? { sprite: p.sprite, title: `Nuevo parroquiano · ${p.name}`, text: p.bonusText, tone: 'olive' } : null;
    }
    case 'liberated':
      return { sprite: 'giralda', title: `¡${BARRIOS[e.barrio].name} liberado!`, text: 'Brunchify hace las maletas. Ya puedes traspasar y abrir en el siguiente barrio.', tone: 'gold' };
    case 'rival': {
      const c = CAMPAIGN_MAP[e.id];
      return c ? { sprite: 'aguacate', title: `Brunchify lanza “${c.name}”`, text: `${c.effect}. Puedes contraprogramar.`, tone: 'bad' } : null;
    }
    case 'derbi':
      return { sprite: 'tele', title: e.won ? '¡Derbi ganado!' : 'Derbi perdido', text: e.won ? 'El barrio, de celebración.' : 'Luto en la barra. O manque pierda.', tone: e.won ? 'olive' : 'muted' };
    case 'feature': {
      const info = FEATURE_INFO[e.id as Feature];
      const sprite = TABS.find((t) => t.feature === e.id)?.sprite ?? 'star';
      return info ? { sprite, title: `Nueva sección · ${info.title}`, text: info.text, tone: 'olive' } : null;
    }
    case 'traspaso':
      return { sprite: 'bota', title: 'Bar traspasado', text: `+${fmt(e.solera)} de Solera criada. A empezar con más arte.`, tone: 'gold' };
    default:
      return null;
  }
}

const TONE: Record<Toast['tone'], string> = {
  gold: 'border-gold-2/60',
  olive: 'border-olive-2/70',
  bad: 'border-bad/50',
  muted: 'border-line-2',
};

export function Toasts() {
  const [items, setItems] = useState<Toast[]>([]);
  useGameEvent((e) => {
    const t = toToast(e);
    if (!t) return;
    const id = ++seq;
    setItems((xs) => [...xs.slice(-2), { ...t, id }]);
    if (e.type === 'liberated') burst(window.innerWidth - 160, window.innerHeight - 120, { count: 24, colors: PALETTES.oro, up: 230, spread: 200 });
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), e.type === 'liberated' ? 7000 : e.type === 'feature' ? 6500 : 4200);
  });
  return (
    <div className="pointer-events-none fixed bottom-14 right-3 z-50 flex w-[300px] max-w-[calc(100vw-24px)] flex-col gap-2 md:bottom-16">
      {items.map((t) => (
        <div key={t.id} className={`card animate-rise pointer-events-auto flex items-start gap-2.5 border px-3 py-2.5 shadow-2xl shadow-black/50 ${TONE[t.tone]}`}>
          <div className="rounded-[4px] border border-line bg-surface-2 p-0.5">
            <PixelSprite name={t.sprite} size={32} />
          </div>
          <div className="min-w-0">
            <div className="text-[12.5px] font-semibold text-ink">{t.title}</div>
            <div className="text-[11.5px] leading-snug text-ink-3">{t.text}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

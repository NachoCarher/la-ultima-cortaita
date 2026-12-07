import { BARRIOS } from '../../content/barrios';
import { useGame } from '../../store/useGame';
import { PixelSprite } from '../../sprites/PixelSprite';
import { PressButton } from '../kit/PressButton';
import { TOUCH } from '../kit/touch';

/** Aviso al estrenar barrio (no modal): qué cambia aquí. */
export function BarrioIntro() {
  const g = useGame();
  const s = g.state;
  const key = s.barrio * 100 + s.season;
  if (s.seenBarrioIntro === key) return null;
  const b = BARRIOS[s.barrio];
  return (
    <div data-tuto="intro" className="card animate-rise mb-3 flex items-start gap-3 border-gold-2/50 px-3 py-2.5">
      <PixelSprite name="giralda" size={32} />
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold text-ink">
          {s.barrio === 0 && s.season === 0 ? 'Bienvenido a La Última Cortaita' : `Nuevo barrio: ${b.name}`}
          <span className="ml-2 text-[11.5px] font-normal text-gold">{b.twist}</span>
        </div>
        <p className="text-[12px] leading-snug text-ink-3">
          {s.barrio === 0 && s.season === 0
            ? `Brunchify ha prometido que en Sevilla no se tirará ni una cortaita más: todo kombucha de jengibre y cerveza craft a 9 €. Tu bar es el último. Empieza por lo básico: ${TOUCH ? 'mantén el dedo en el grifo y suéltalo' : 'mantén pulsado el grifo (o la barra espaciadora) y suelta'} cuando el borde de la espuma esté dentro de la franja dorada: dos deos y pa’ dentro.`
            : `${b.lore} ${b.twistBlurb}`}
        </p>
      </div>
      <PressButton variant="gold" onPress={() => g.markBarrioIntro()} className="shrink-0">
        Al lío
      </PressButton>
    </div>
  );
}

import { ACEITE_AUTO, ACEITE_LLENO, ACEITE_TRAMOS, aceiteAuto, aceiteChangeCost, aceiteTramo, aceiteWear, hasFreidora, type AceiteTramo } from '../../engine/freidora';
import { dec, duration, money, mult, pct } from '../../engine/format';
import { hasP } from '../../engine/util';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { PressButton } from '../kit/PressButton';
import { ProgressBar } from '../kit/ProgressBar';

const NOMBRE: Record<AceiteTramo, string> = { nuevo: 'Nuevo', aguanta: 'Aguanta', sucio: 'Sucio', quemado: 'Negro como el café' };
const TONE: Record<AceiteTramo, 'olive' | 'beer' | 'bad'> = { nuevo: 'olive', aguanta: 'beer', sucio: 'bad', quemado: 'bad' };
const TEXT: Record<AceiteTramo, string> = { nuevo: 'text-olive', aguanta: 'text-ink-2', sucio: 'text-bad', quemado: 'text-bad' };

/** Lo que da o quita un tramo del aceite, en corto. */
function efecto(t: AceiteTramo) {
  const { fried, rep } = ACEITE_TRAMOS[t];
  const partes = [fried === 1 ? 'fritos como siempre' : `fritos ${mult(fried)}`];
  if (rep) partes.push(`${dec(rep)} de reputación`);
  return partes.join(' y ');
}

/** El aceite de la freidora, en Mejoras → Cocina: color, qué da, cuánto dura y quién lo cambia. */
export function AceitePanel() {
  const g = useGame();
  const s = g.state;
  if (!hasFreidora(s)) return null;
  const a = s.twist.aceite;
  const t = aceiteTramo(a);
  const cost = aceiteChangeCost(g.flows);
  const wear = aceiteWear(g.flows);
  const toca = a < ACEITE_TRAMOS.aguanta.from;
  const auto = aceiteAuto(s);
  const quien = auto === 'granel' ? 'El aceite a granel lo cambia solo' : auto === 'encargado' ? 'El Encargado lo cambia' : null;
  return (
    <div className="mx-1 mb-1.5 mt-1 rounded-[5px] border border-line bg-bg-2/60 px-2 py-1.5">
      <div className="flex items-center justify-between gap-2 text-[12px]">
        <span className="flex items-center gap-1.5 font-semibold text-ink">
          <PixelSprite name="freidora" size={16} /> Aceite de la freidora
        </span>
        <span className={`num ${TEXT[t]}`}>
          {NOMBRE[t]} · {pct(a)}
        </span>
      </div>
      <ProgressBar value={a} tone={TONE[t]} height={6} className="mt-1.5" />
      <p className="mt-1.5 text-[11.5px] leading-snug text-ink-3">
        Nuevo: {efecto('nuevo')}. Sucio: {efecto('sucio')}. Quemado: {efecto('quemado')}.{' '}
        {wear > 0 ? `Al ritmo que fríes, un aceite dura ${duration(1 / wear)}.` : 'Ahora no fríes nada: no se gasta.'}
      </p>
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
        <span className={`text-[11.5px] ${toca && !quien ? 'font-semibold text-bad' : 'text-ink-3'}`}>
          {quien
            ? `${quien} al bajar del ${pct(ACEITE_AUTO)}.`
            : toca
              ? 'Toca cambiarlo: la clientela ya lo nota.'
              : hasP(s, 'trianero')
                ? 'Curro vigila el color del aceite.'
                : 'Cámbialo a mano o deja la Cocina al Encargado.'}
        </span>
        {a >= ACEITE_LLENO ? (
          <span className="pixel shrink-0 rounded-[5px] border border-dashed border-olive-2/60 px-2 py-1 text-[10px] text-olive">Aceite recién cambiado</span>
        ) : (
          <PressButton variant="olive" affordable={s.cash >= cost} particles onPress={() => g.changeAceite()} className="shrink-0">
            Cambiar aceite · <span className="num text-gold">{money(cost)}</span>
          </PressButton>
        )}
      </div>
    </div>
  );
}

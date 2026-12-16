import { useState } from 'react';
import { efecto } from '../../audio/sintes';
import { BARRIOS, LAST_BARRIO } from '../../content/barrios';
import { MUTATOR_MAP } from '../../content/brunchify';
import { CRIADERAS, TIER_LABEL } from '../../content/criaderas';
import { criaderaCost } from '../../engine/actions';
import { duration, fmt, money, mult, pct, reloj } from '../../engine/format';
import { SHARE_TO_WIN } from '../../engine/economy';
import { cuandoCompensa, SOLERA_DECADA, SOLERA_POR_PUNTO, soleraMult, traspasoCompensa } from '../../engine/solera';
import { canTraspasar, earnedForSolera, nextBarrio, soleraGain } from '../../engine/prestige';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { burst, floatAt, PALETTES } from '../kit/fx';
import { PressButton } from '../kit/PressButton';
import { Badge, Card } from '../kit/Primitives';

export function SoleraTab() {
  const g = useGame();
  const s = g.state;
  const gain = soleraGain(s);
  const nb = nextBarrio(s);
  const can = canTraspasar(s);
  const [armed, setArmed] = useState(false);
  const lib = s.liberated[s.barrio];
  const finale = s.barrio === LAST_BARRIO && lib;
  const passiveNow = soleraMult(s.soleraTotal);
  const passiveAfter = soleraMult(s.soleraTotal + gain);
  // Lo que hay que ganar en la apertura para criar el primer punto (la Bodega lo rebaja).
  const missing = Math.max(0, earnedForSolera(s, 1) - s.runEarned);
  const compensa = traspasoCompensa(s);
  // Er Manolo: «ahora sí» con los mismos umbrales que traspasoCompensa; si no, cuánto aguantar y cuánto dará entonces
  const ahora = <span className="num text-gold">{mult(passiveAfter / passiveNow)}</span>;
  const cuando = cuandoCompensa(s);
  const consejo =
    compensa === 'liberado' && s.defensa.quedan > 0 ? (
      <>¡Espabila, que vuelve Brunchify! Si traspasas antes de que acabe la cuenta atrás, te multiplica lo que ganas {ahora} para siempre y abres en {BARRIOS[nb].name}. Si te pilla el reloj, reabres aquí.</>
    ) : compensa === 'liberado' ? (
      <>¡Barrio liberado, olé! Traspasa cuando quieras: ahora te multiplica lo que ganas {ahora} para siempre y abres en {BARRIOS[nb].name}. Sin prisa: cuanto más ganes aquí antes, más Solera te llevas.</>
    ) : compensa ? (
      <>
        Ahora sí, niño: {compensa === 'atasco' ? 'llevas un rato sin poder comprar nada, así que' : 'aquí ya has criado mucha Solera:'} traspasar te multiplica lo que ganas {ahora} para siempre. El bar nuevo arranca más rápido y recuperas lo de aquí enseguida.
      </>
    ) : (
      <>
        Aún no merece la pena.{gain >= 1 && <> Traspasar ahora solo daría {ahora}: con poco ganado se cría poquita Solera, y por ganar el doble no te llevas el doble.</>} Aguanta: cuando lleves{' '}
        <span className="num text-ink">{money(cuando.ganado)}</span> ganados desde el último traspaso (te faltan <span className="num text-ink">{money(cuando.falta)}</span>), traspasar dará{' '}
        <span className="num text-olive">{mult(cuando.mult)}</span>. Si te atascas una hora sin poder comprar nada, puede compensar antes.
      </>
    );

  const doTraspaso = () => {
    const ok = finale ? g.startSeason() : g.traspaso();
    if (ok) {
      burst(window.innerWidth / 2, window.innerHeight / 3, { count: 26, colors: PALETTES.oro, up: 240, spread: 260 });
      setArmed(false);
    }
    return ok;
  };

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @4xl:grid-cols-[380px_1fr]">
        <div className="space-y-3">
          <div data-tuto="traspaso">
          <Card skin="comanda" title={<><PixelSprite name="bota" size={16} /> {finale ? 'Brunchify contraataca' : 'Traspaso'}</>}>
            {finale ? (
              <p className="text-[12.5px] leading-relaxed text-ink-2">
                Sevilla es tuya. Pero Pelayo ha conseguido otra ronda de financiación… Empieza la <span className="text-gold">temporada {s.season + 2}</span>: Brunchify vuelve a todos los barrios, más fuerte y con
                nuevas reglas. Tú te llevas toda tu Solera.
                {s.defensa.quedan > 0 && (
                  <>
                    {' '}<span className="text-bad">Ojo, que Brunchify vuelve a por {BARRIOS[s.barrio].name}</span>: empieza la temporada antes de perderlo. Quedan{' '}
                    <span className="num text-ink">{reloj(s.defensa.quedan)}</span>.
                  </>
                )}
              </p>
            ) : (
              <p className="text-[12.5px] leading-relaxed text-ink-2">
                Traspasas el bar: lo vendes todo y vuelves a empezar con la experiencia criada en <span className="text-gold">Solera</span>.
                {lib && s.defensa.quedan > 0 ? (
                  <>
                    {' '}<span className="text-bad">Brunchify vuelve a por {BARRIOS[s.barrio].name}</span>: si traspasas ahora, abres en <span className="text-ink">{BARRIOS[nb].name}</span> antes de perderlo. Quedan{' '}
                    <span className="num text-ink">{reloj(s.defensa.quedan)}</span> para recuperar el {pct(SHARE_TO_WIN)}.
                  </>
                ) : lib ? (
                  <> Como has liberado {BARRIOS[s.barrio].name}, abrirás en <span className="text-ink">{BARRIOS[nb].name}</span>.</>
                ) : s.defensa.perdido ? (
                  <> Brunchify ha recuperado {BARRIOS[s.barrio].name}: reabrirías aquí mismo. Vuelve al {pct(SHARE_TO_WIN)} para abrir en el siguiente.</>
                ) : (
                  <> Aún no has liberado {BARRIOS[s.barrio].name}: reabrirías aquí mismo, pero con más Solera.</>
                )}
              </p>
            )}
            <div className="mt-3 grid grid-cols-3 gap-2 rounded-[6px] border border-line bg-bg-2/60 p-2.5">
              <div>
                <div className="text-[11px] text-ink-3">Solera a criar</div>
                <div className="num text-[16px] font-semibold text-gold">+{fmt(gain)}</div>
              </div>
              <div>
                <div className="text-[11px] text-ink-3">Bonus ingresos</div>
                <div className="num text-[14px] text-ink-2">{mult(passiveNow)}</div>
              </div>
              <div>
                <div className="text-[11px] text-ink-3">Tras traspasar</div>
                <div className="num text-[14px] text-olive">{mult(passiveAfter)}</div>
              </div>
            </div>
            <div className="mt-2 text-[11.5px] text-ink-4">
              Esta apertura (desde el último traspaso): {duration(s.runTime)} · ganado {fmt(s.runEarned)} €. Cada punto de Solera cuesta algo más de ganar que el anterior.
            </div>
            {!finale && (
              <div className={`mt-2 flex items-start gap-2 rounded-[6px] border px-2.5 py-2 ${compensa ? 'border-gold-2/50 bg-gold-3/10' : 'border-line bg-bg-2/40'}`}>
                <PixelSprite name="p_manolo" size={24} className="shrink-0" />
                <p className="text-[12px] leading-snug text-ink-2">{consejo}</p>
              </div>
            )}
            {s.mutators.length > 0 && (
              <div className="mt-2 space-y-1">
                <div className="text-[11.5px] font-semibold text-ink-2">Esta temporada, Brunchify juega con:</div>
                {s.mutators.map((m) => (
                  <div key={m} className="text-[11.5px] text-ink-3">
                    <span className="text-bad">◆</span> {MUTATOR_MAP[m].name}: {MUTATOR_MAP[m].blurb}
                  </div>
                ))}
              </div>
            )}
            <PressButton
              variant={armed ? 'danger' : 'gold'}
              disabled={!can && !finale}
              onPress={() => {
                if (!armed) {
                  setArmed(true);
                  setTimeout(() => setArmed(false), 4000);
                  return;
                }
                return doTraspaso();
              }}
              className="mt-3 w-full py-2 text-[13px]"
            >
              {!can && !finale ? `Aún no compensa: te falta ganar ${money(missing)} en esta apertura` : armed ? 'Pulsa otra vez para confirmar' : finale ? 'Empezar nueva temporada' : lib ? `Traspasar y abrir en ${BARRIOS[nb].name}` : 'Traspasar y reabrir'}
            </PressButton>
          </Card>
          </div>
          <Card title="Solera">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-[11px] text-ink-3">Para gastar</div>
                <div className="num text-[21px] font-semibold text-gold">{fmt(s.solera)}</div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-ink-3">Criada en total</div>
                <div className="num text-[14px] text-ink-2">{fmt(s.soleraTotal)}</div>
              </div>
            </div>
            <p className="mt-2 text-[11.5px] leading-snug text-ink-3">
              Como en las bodegas de Jerez: lo viejo se mezcla con lo nuevo. Cada punto criado multiplica tus ingresos un {pct(SOLERA_POR_PUNTO, 2)} más, para siempre y aunque lo gastes en criaderas. Se va componiendo: {fmt(SOLERA_DECADA)} puntos son ingresos {mult(soleraMult(SOLERA_DECADA))}.
            </p>
          </Card>
        </div>
        <Card title="Criaderas" right={<span className="text-[11px] text-ink-3">Se pagan con Solera · para siempre</span>} bodyClass="p-2">
          <SoleraExample gain={gain} />
          {[1, 2, 3, 4].map((tier) => (
            <div key={tier} className="mb-2 last:mb-0">
              <div className="mb-1 flex items-center gap-2 px-1 text-[11px] uppercase tracking-wider text-ink-4">
                <span>{TIER_LABEL[tier]}</span>
                <span className="h-px flex-1 bg-line" />
              </div>
              <div className="grid grid-cols-1 gap-1.5 @2xl:grid-cols-2">
                {CRIADERAS.filter((c) => c.tier === tier).map((c) => {
                  const lvl = s.criaderas[c.id] ?? 0;
                  const maxed = lvl >= c.maxLevel;
                  const cost = criaderaCost(s, c.id);
                  const afford = s.solera >= cost;
                  return (
                    <div key={c.id} className={`flex items-center gap-2 rounded-[6px] border px-2.5 py-2 ${lvl > 0 ? 'border-gold-2/40 bg-gold-3/10' : 'border-line'}`}>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                          <span className="text-[12.5px] font-semibold leading-tight text-ink">{c.name}</span>
                          {c.maxLevel > 1 && <span className="pixel text-[9px] text-gold-2">{lvl}/{c.maxLevel}</span>}
                          {c.maxLevel === 1 && lvl > 0 && <Badge tone="gold">Hecho</Badge>}
                        </div>
                        <div className="text-[11.5px] leading-snug text-ink-3">{c.blurb}</div>
                        {c.effect && (lvl > 0 || !maxed) && (
                          <div className="mt-0.5 flex flex-wrap gap-x-3 text-[11px] leading-snug">
                            {lvl > 0 && (
                              <span className="text-ink-2">
                                <span className="text-ink-4">Ahora:</span> {c.effect(lvl)}
                              </span>
                            )}
                            {!maxed && (
                              <span className="text-olive">
                                <span className="text-ink-4">{lvl > 0 ? 'Siguiente nivel:' : 'Nivel 1:'}</span> {c.effect(lvl + 1)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      {!maxed && (
                        <PressButton
                          variant="gold"
                          affordable={afford}
                          particles
                          onPress={(btn) => {
                            const ok = g.buyCriadera(c.id);
                            if (ok) {
                              efecto((g.state.criaderas[c.id] ?? 0) >= c.maxLevel ? 'criaderaLlena' : 'brindis');
                              floatAt(btn, `−${fmt(cost)}`, 'gold', { dy: -12, size: 10 });
                            }
                            return ok;
                          }}
                          className="w-[70px] shrink-0 text-center"
                        >
                          <span className="num">{fmt(cost)}</span>
                        </PressButton>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

/** La Solera con los números de esta partida: lo ganado, lo que daría traspasar y cuánto falta para el siguiente punto. */
function SoleraExample({ gain }: { gain: number }) {
  const s = useGame().state;
  const next = earnedForSolera(s, gain + 1);
  return (
    <p className="mb-2 rounded-[6px] border border-line bg-bg-2/60 px-2.5 py-2 text-[11.5px] leading-snug text-ink-3">
      Llevas <span className="num text-ink-2">{money(s.runEarned)}</span> ganados en esta apertura.{' '}
      {gain > 0 ? (
        <>
          Traspasar ahora te da <span className="num text-gold">{fmt(gain)} de Solera</span>: ingresos {mult(soleraMult(gain))} para siempre, o {fmt(gain)} para gastar aquí. El siguiente punto llega con{' '}
          <span className="num text-ink-2">{money(next)}</span>.
        </>
      ) : (
        <>
          El primer punto de Solera llega con <span className="num text-ink-2">{money(next)}</span>.
        </>
      )}
    </p>
  );
}

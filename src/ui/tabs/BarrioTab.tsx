import { BARRIOS } from '../../content/barrios';
import { PRODUCT_MAP } from '../../content/products';
import { JORNADA } from '../../engine/calendar';
import { SHARE_TO_WIN } from '../../engine/economy';
import { dec, duration, durationCorta, pct } from '../../engine/format';
import { activeTwists, cropGrowTime, cropProgress, CROPS, canteEfecto, delHuerto, huertoEfecto, cuadroLevels, isDerbiDay, velaEfecto, type TwistId } from '../../engine/twists';
import { hasP } from '../../engine/util';
import { PixelSprite } from '../../sprites/PixelSprite';
import { useGame } from '../../store/useGame';
import { burstAt, floatAt, PALETTES } from '../kit/fx';
import { PressButton } from '../kit/PressButton';
import { ProgressBar } from '../kit/ProgressBar';
import { Badge, Card } from '../kit/Primitives';
import { RivalCard } from '../panels/RivalCard';
import { SevillaMap } from '../panels/SevillaMap';

function untilQ(q: number, curQ: number, progress: number) {
  const j = (q - curQ + 24) % 24;
  return Math.max(0, (j - progress) * JORNADA);
}

export function BarrioTab({ showRival }: { showRival: boolean }) {
  const g = useGame();
  const s = g.state;
  const b = BARRIOS[s.barrio];
  const twists = activeTwists(s);
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @3xl:grid-cols-[1.1fr_1fr]">
        <Card
          title={
            <>
              <PixelSprite name="giralda" size={16} /> {s.barrio + 1}/11 · {b.name}
              {s.liberated[s.barrio] && <Badge tone="gold">Liberado</Badge>}
            </>
          }
          right={<span className="text-[11px] text-ink-3">Giro: {b.twist}</span>}
        >
          <p className="text-[13px] leading-relaxed text-ink-2">{b.lore}</p>
          <p className="mt-2 border-l-2 border-gold-2/60 pl-2 text-[12px] text-ink-3">{b.twistBlurb}</p>
          {s.liberated[s.barrio] && <p className="mt-2 text-[12px] italic text-gold">{b.liberatedText}</p>}
          <div className="mt-3 overflow-hidden rounded-[6px] border border-line">
            <SevillaMap />
          </div>
        </Card>
        <div className="space-y-3">
          {twists.length === 0 && (
            <Card title="Cómo se gana un barrio">
              <p className="text-[12.5px] leading-relaxed text-ink-2">
                Cuando tu bar se lleve más del <span className="text-gold">{pct(SHARE_TO_WIN)}</span> del negocio del barrio, Brunchify hace las maletas. La cuota sale de lo que facturas y de tu reputación.
                Luego podrás <span className="text-ink">traspasar</span> el bar y abrir en el siguiente barrio, con la Solera que hayas criado.
              </p>
            </Card>
          )}
          {twists.map((t) => (
            <TwistPanel key={t} t={t} />
          ))}
          {showRival && (
            <Card title="Brunchify">
              <RivalCard />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function TwistPanel({ t }: { t: TwistId }) {
  const g = useGame();
  const s = g.state;
  const cal = g.cal;
  switch (t) {
    case 'cante': {
      const c = cuadroLevels(s);
      const e = canteEfecto(s);
      const noche = cal.franja === 'noche';
      const vela = pct(velaEfecto(s) - 1);
      return (
        <Card title={<><PixelSprite name="guitarra" size={16} /> Noche de cante</>}>
          <p className="text-[12px] text-ink-2">
            {!c.total
              ? 'Contrata un cuadro flamenco en Equipo: de noche llena el bar, aunque ocupa sitio.'
              : noche
                ? '¡Hay cante! El cuadro está actuando esta noche.'
                : 'El cuadro sale cuando cae la noche.'}
          </p>
          <ul className="mt-1.5 space-y-0.5 text-[11.5px] text-ink-3">
            <li>Cantaor (nivel {c.cantaor}): +{dec(e.rep)} de reputación de noche.</li>
            <li>Guitarrista (nivel {c.guitarrista}): +{pct(e.bebida - 1)} de demanda de bebida de noche.</li>
            <li>Bailaora (nivel {c.bailaora}): +{pct(e.clientes - 1)} de clientes de noche.</li>
            <li>El tablao ocupa {pct(1 - e.aforo)} del aforo mientras actúan.</li>
          </ul>
          <p className="mt-1.5 text-[11.5px] text-ink-3">{cal.events.includes('vela') ? `Es la Velá de Santa Ana: +${vela} de clientes y de fritos.` : `En julio llega la Velá de Santa Ana: +${vela} de clientes y de fritos.`}</p>
        </Card>
      );
    }
    case 'semanaSanta': {
      const cuaresma = untilQ(4, cal.q, cal.progress);
      const ss = untilQ(6, cal.q, cal.progress);
      const inSS = cal.events.includes('semanaSanta');
      const inC = cal.events.includes('cuaresma');
      return (
        <Card title={<><PixelSprite name="costal" size={16} /> Semana Santa</>}>
          <p className="text-[12px] text-ink-2">
            {inSS
              ? cal.franja === 'noche'
                ? '¡La Madrugá! Esta noche viene cuatro veces más gente.'
                : 'Semana Santa: la ciudad en la calle (+60 % de clientes). Esta noche, la Madrugá.'
              : inC
                ? 'Cuaresma: +30 % de clientes, y pavías y espinacas a tope.'
                : `Cuaresma en ${duration(cuaresma)} · Semana Santa en ${duration(ss)}.`}
          </p>
          <p className="mt-1.5 text-[11.5px] text-ink-3">Por las noches hay ensayos de costaleros (+30 % de clientes). La Cuadrilla de costaleros (en Equipo) da capacidad extra en Cuaresma y Semana Santa.</p>
        </Card>
      );
    }
    case 'huerto': {
      const h = huertoEfecto(s);
      return (
        <div data-tuto="huertos">
          <Card title={<><PixelSprite name="c_espinaca" size={16} /> Huertos del parque</>} right={hasP(s, 'abuelo') && <span className="text-[11px] text-olive">El abuelo se encarga</span>}>
            <p className="mb-2 border-l-2 border-olive-2/70 pl-2 text-[11.5px] leading-snug text-ink-2">
              Lo que recoges es <span className="text-olive">del huerto del bar</span> durante {h.jornadas} jornadas: sus tapas se piden <span className="num text-ink">+{pct(h.demanda)}</span> y se cobran <span className="num text-ink">+{pct(h.precio)}</span>, y cada cultivo da <span className="num text-ink">+{dec(h.rep)} ★</span>.
            </p>
            <div className="grid grid-cols-2 gap-2 @md:grid-cols-4">
              {CROPS.map((c, i) => {
                const p = cropProgress(s, i);
                const km0 = delHuerto(s, i);
                const ready = p >= 1;
                return (
                  <div key={c.id} className={`rounded-[6px] border p-2 ${km0 ? 'border-olive-2/70 bg-olive-3/20' : 'border-line'}`}>
                    <div className="flex items-center gap-2">
                      <PixelSprite name={p < 0 ? 'c_brote' : p < 0.5 ? 'c_brote' : c.sprite} size={32} muted={p < 0} />
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold text-ink">{c.name}</div>
                        <div className="text-[10.5px] leading-snug text-ink-4">{c.products.map((id) => PRODUCT_MAP[id].name).join(', ')}</div>
                      </div>
                    </div>
                    {km0 && <div className="mt-1 text-[10.5px] leading-snug text-olive">Del huerto del bar · {duration(s.twist.km0Until[i] - s.time)}</div>}
                    {p >= 0 && !ready && <ProgressBar value={p} tone="olive" height={4} className="mt-1.5" />}
                    {p >= 0 && !ready && <div className="mt-1 text-[10.5px] text-ink-4">Cosecha en {duration((1 - p) * cropGrowTime(s))}</div>}
                    {p < 0 && (
                      <PressButton variant="ghost" onPress={() => g.plant(i)} className="mt-1.5 w-full">
                        Plantar
                      </PressButton>
                    )}
                    {ready && (
                      <PressButton
                        variant="olive"
                        onPress={(btn) => {
                          const ok = g.harvest(i);
                          if (ok) {
                            burstAt(btn, { count: 14, colors: PALETTES.oliva, up: 160 });
                            floatAt(btn, 'Del huerto', 'rate', { dy: -14 });
                          }
                          return ok;
                        }}
                        className="mt-1.5 w-full"
                      >
                        Recoger
                      </PressButton>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-[11.5px] text-ink-3">Planta, espera a que crezca ({durationCorta(cropGrowTime(s))}) y recoge. Plantar es gratis.</p>
          </Card>
        </div>
      );
    }
    case 'resenas': {
      const top = s.service >= 0.98;
      return (
        <Card title={<><PixelSprite name="star" size={16} /> Tripadvisón</>}>
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-ink-2">Servicio {pct(s.service)}</span>
            {top ? <Badge tone="gold">Top Tripadvisón +25 %</Badge> : <Badge>Por debajo del 98 %</Badge>}
          </div>
          <ProgressBar value={s.service} marker={0.98} tone={top ? 'gold' : 'olive'} height={5} className="mt-1.5" />
          <p className="mt-2 text-[11.5px] italic text-ink-3">
            {top ? '“Auténtico. El camarero me llamó ‘mi arma’. Cinco estrellas.”' : '“Bien, pero tardaron siglos con la ensaladilla. Tres estrellas.”'}
          </p>
          <p className="mt-1 text-[11.5px] text-ink-4">Servicio es el % de pedidos que llegas a servir: con 98 % o más, +25 % de ingresos. Aquí la reputación vuela: cada cliente que se va sin servir cuenta doble.</p>
        </Card>
      );
    }
    case 'guiris': {
      const aut = s.twist.autenticidad;
      return (
        <Card title={<><PixelSprite name="paella" size={16} /> Guiris</>}>
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-ink-2">Autenticidad</span>
            <span className={`num ${aut > 0.7 ? 'text-olive' : aut < 0.4 ? 'text-bad' : 'text-ink-2'}`}>{pct(aut)}</span>
          </div>
          <ProgressBar value={aut} tone={aut > 0.7 ? 'olive' : aut < 0.4 ? 'bad' : 'beer'} height={6} className="mt-1.5" />
          <p className="mt-2 text-[11.5px] text-ink-3">Los guiris pagan un 35 % más. La paella deja mucho dinero, pero espanta a la gente del barrio y baja la reputación.</p>
          <PressButton variant={s.twist.paella ? 'danger' : 'gold'} onPress={() => g.togglePaella()} className="mt-2 w-full">
            {s.twist.paella ? 'Quitar la paella de la carta' : 'Poner paella de sobre'}
          </PressButton>
        </Card>
      );
    }
    case 'derbi': {
      const derbi = isDerbiDay(cal);
      const nextDerbi = derbi ? 0 : ((1 - (cal.j % 3) + 3) % 3) * JORNADA - cal.progress * JORNADA;
      return (
        <Card title={<><PixelSprite name="tele" size={16} /> El derbi</>}>
          {!s.twist.bando ? (
            <>
              <p className="text-[12px] text-ink-2">En Nervión hay que mojarse. ¿De qué equipo es la casa?</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <PressButton variant="olive" onPress={() => g.chooseBando('betis')} className="py-2">
                  Los verdiblancos
                </PressButton>
                <PressButton variant="danger" onPress={() => g.chooseBando('sevilla')} className="py-2">
                  Los rojiblancos
                </PressButton>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-ink-2">Bar {s.twist.bando === 'betis' ? 'verdiblanco' : 'rojiblanco'}</span>
                {derbi ? <Badge tone="gold">Hoy hay derbi</Badge> : <span className="text-ink-3">Derbi en {duration(Math.max(0, nextDerbi))}</span>}
              </div>
              {s.twist.derbiMoodUntil > s.time && (
                <p className={`mt-1.5 text-[12px] ${s.twist.derbiMood > 0 ? 'text-olive' : 'text-bad'}`}>
                  {s.twist.derbiMood > 0 ? 'Ganamos el derbi: el barrio está de celebración.' : s.twist.bando === 'betis' ? 'Perdimos. Manque pierda: aquí se sigue bebiendo.' : 'Perdimos. Luto en la barra.'}
                </p>
              )}
              <p className="mt-1.5 text-[11.5px] text-ink-3">Hay derbi cada tres jornadas: viene mucha más gente y se piden el triple de cortaitas y tercios. Cuidado con el aforo. Si gana tu equipo, una jornada de celebración (más clientes); si pierde, menos.</p>
            </>
          )}
        </Card>
      );
    }
    case 'feria': {
      const inF = cal.events.includes('feria');
      return (
        <Card title={<><PixelSprite name="farolillo" size={16} /> La Feria</>}>
          <p className="text-[12px] text-ink-2">{inF ? '¡Feria! Rebujito a jarras y el barrio entero de farolillos.' : `Feria en ${duration(untilQ(7, cal.q, cal.progress))}. Mientras, se monta la portada.`}</p>
          <p className="mt-1.5 text-[11.5px] text-ink-3">La Caseta de Feria (en Mejoras, Barra) multiplica barra y aforo durante la Feria. Sin caseta, la barra no da abasto con tanto rebujito.</p>
        </Card>
      );
    }
    case 'precios':
      return (
        <Card title={<><PixelSprite name="tpv" size={16} /> Clientela pudiente</>}>
          <p className="text-[12px] text-ink-2">Desde aquí puedes tocar los precios en la Carta. En El Arenal la gente apenas mira lo que paga: sube precios donde vayas justo de capacidad.</p>
          <p className="mt-1.5 text-[11.5px] text-ink-3">Fuera del Arenal la clientela es más sensible al precio. Ajusta con cabeza.</p>
        </Card>
      );
    case 'sede':
      return (
        <Card title={<><PixelSprite name="aguacate" size={16} /> La sede</>}>
          <p className="text-[12px] text-ink-2">Brunchify juega en casa: lanza campañas el triple de a menudo y pegan más fuerte.</p>
          <p className="mt-1.5 text-[11.5px] text-ink-3">{hasP(s, 'becario') ? 'El becario te filtra la próxima campaña. Prepara la caja.' : 'Dicen que hay un becario que filtra cosas…'}</p>
        </Card>
      );
  }
}

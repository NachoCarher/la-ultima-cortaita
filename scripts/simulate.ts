// Simulador de balance con dos perfiles de jugador:
//  · oficina (por defecto): voraz, 9 h/día con la pestaña abierta y mira cada 20 min; el resto, offline con su tope.
//  · casual (PERFIL=casual): 2 h/día abiertas, mira cada hora y traspasa menos
//    (solo da el bar por atascado si lleva 4 h *jugando* sin poder comprar).
// Uso: npm run simulate [-- días]   ·   PERFIL=casual npm run simulate -- 200
// RESUMEN=1 imprime solo el resumen y las métricas de ritmo (npm run ritmo lanza los dos perfiles).
import { BARRIOS, LAST_BARRIO } from '../src/content/barrios';
import { CRIADERAS } from '../src/content/criaderas';
import { buyCriadera, buyUpgrade, changeAceite, chooseBando, criaderaCost, harvest, plant, setPrice, togglePaella, upgradeCost } from '../src/engine/actions';
import { autobuy, AUTO_CATS, bestCandidates } from '../src/engine/autobuy';
import { calendar } from '../src/engine/calendar';
import { elegirSegura } from '../src/engine/eventos';
import { computeFlows } from '../src/engine/economy';
import { fmt } from '../src/engine/format';
import { collectMods, pricingEnabled } from '../src/engine/mods';
import { simulateOffline } from '../src/engine/offline';
import { applyPour } from '../src/engine/pour';
import { canTraspasar, soleraGain, traspaso } from '../src/engine/prestige';
import { ATASCO_SIN_COMPRAR, CRIA_ATASCO, CRIA_MINIMA, CRIA_MUCHO, crianzaGanada } from '../src/engine/solera';
import { counterRival } from '../src/engine/rival';
import { createInitialState } from '../src/engine/state';
import { peek, tick } from '../src/engine/tick';
import { cropProgress, CROPS, twistLevel } from '../src/engine/twists';
import type { GameEvent, GameState, ProductId, SlideQuality } from '../src/engine/types';

const DAYS = Number(process.argv[2] ?? 70);
// CAL=1: Brunchify invencible; se libera a la fuerza en los días objetivo y se anota la fuerza que debería tener.
const CAL = !!process.env.CAL;
const TARGET_DAYS = [0.012, 0.4, 1.7, 3.8, 6.5, 10, 14, 19, 25, 32, 40];
const suggested: number[] = [];
let runMaxAttraction = 0;
const dailyMax: number[] = [];
// RIVALES='[…]': prueba otros valores de rival sin tocar barrios.ts (para calibrar).
if (process.env.RIVALES) (JSON.parse(process.env.RIVALES) as number[]).forEach((r, i) => (BARRIOS[i].rival = r));
if (CAL) for (const b of BARRIOS) b.rival = 1e300;
const PERFILES = {
  // atascoJugando: el «atascado» cuenta solo horas con la pestaña abierta. El de oficina cuenta
  // también la noche, como cuando se calibraron los barrios (unos 40 días hasta El Salvador).
  // primeraMin: cada cuánto mira en la primera sesión (la del tutorial, cuando se juega con más ganas).
  oficina: { online: 9, checkMin: 20, primeraMin: 20, atascoJugando: false },
  casual: { online: 2, checkMin: 60, primeraMin: 5, atascoJugando: true },
} as const;
const PERFIL = (process.env.PERFIL ?? 'oficina') as keyof typeof PERFILES;
if (!PERFILES[PERFIL]) throw new Error(`Perfil desconocido: ${PERFIL} (oficina | casual)`);
const RESUMEN = !!process.env.RESUMEN;
const ONLINE_H = PERFILES[PERFIL].online;
const CHECK_EVERY = PERFILES[PERFIL].checkMin * 60;
const CHECK_PRIMERA = PERFILES[PERFIL].primeraMin * 60;
const ATASCO_JUGANDO = PERFILES[PERFIL].atascoJugando;
const DT = 10;

const s: GameState = createInitialState(12345);
const cats = new Set(AUTO_CATS);
const liberatedAt: (number | null)[] = BARRIOS.map(() => null);
let clock = 0; // segundos reales desde el inicio
let liberatedRunAt: number | null = null;
let lastBuyAt = 0;
// Ritmo: tiempo jugado (con la pestaña abierta) y huecos sin poder comprar nada mientras se juega
let online = 0;
let onlineSinceBuy = 0;
let maxOnlineGap = 0;
let firstTraspaso = null as { clock: number; online: number } | null;
let lastPurchases = 0;
const log: string[] = [];

function day(t: number) {
  return `día ${(t / 86400).toFixed(2)}`;
}

function botCheck() {
  const ev: GameEvent[] = [];
  const cal = calendar(s.time);
  let { flows, mods } = peek(s);

  // Unas cortaitas a mano (2 de cada 3 de libro), deslizadas como un jugador normal:
  // 3 con propina, 2 normales y 1 que se cae
  const DESLIZ: SlideQuality[] = ['propina', 'normal', 'propina', 'normal', 'propina', 'rota'];
  for (let i = 0; i < 6; i++) applyPour(s, flows, mods, i % 3 === 2 ? 'buena' : 'perfecta', true, ev, DESLIZ[i]);

  // Únicos: encargado y grifo automático
  for (const id of ['encargado', 'tiradorAuto']) {
    if ((s.upgrades[id] ?? 0) === 0 && upgradeCost(s, id, 1) <= s.cash * 0.6) buyUpgrade(s, id, 1, ev);
  }
  // Giros
  if (s.twist.aceite < 0.5) changeAceite(s, flows, mods);
  elegirSegura(s, cal, 'tu');
  if (twistLevel(s, 'huerto')) CROPS.forEach((_, i) => (cropProgress(s, i) >= 1 ? harvest(s, i, ev) : plant(s, i)));
  if (twistLevel(s, 'guiris')) {
    if (!s.twist.paella && s.twist.autenticidad > 0.75) togglePaella(s);
    if (s.twist.paella && s.twist.autenticidad < 0.45) togglePaella(s);
  }
  if (twistLevel(s, 'derbi') && !s.twist.bando) chooseBando(s, 'betis');
  if (pricingEnabled(s)) optimizePrices();
  if (s.rival.active && !s.rival.countered && flows.revenue * 45 < s.cash * 0.2) counterRival(s, flows);

  autobuy(s, cal, cats, ev, 400);
  for (const k of AUTO_CATS) s.settings.autobuy[k] = true;

  // Criaderas: lo más barato primero (prioridad a ingresos)
  for (let guard = 0; guard < 200; guard++) {
    const opts = CRIADERAS.filter((c) => (s.criaderas[c.id] ?? 0) < c.maxLevel).sort((a, b) => criaderaCost(s, a.id) - criaderaCost(s, b.id));
    const c = opts.find((o) => criaderaCost(s, o.id) <= s.solera);
    if (!c || !buyCriadera(s, c.id)) break;
  }

  // Traspaso
  const gain = soleraGain(s);
  if (canTraspasar(s)) {
    const lib = s.liberated[s.barrio];
    const sinceLib = liberatedRunAt === null ? 0 : clock - liberatedRunAt;
    const stalledHours = s.runTime / 3600;
    const stalled = (ATASCO_JUGANDO ? onlineSinceBuy : clock - lastBuyAt) > ATASCO_SIN_COMPRAR;
    // Se compara en «crianza» (lo que pesa en los ingresos), no en puntos: con la Solera en cientos,
    // lo que da un traspaso siempre es poco al lado del total, pero multiplica igual que antes.
    const { cria, total } = crianzaGanada(s, gain);
    if (
      (lib && ((gain >= 1 && cria >= total * 0.5) || sinceLib > 3 * 3600)) ||
      (!lib && stalledHours > 2 && gain >= 1 && (cria >= Math.max(CRIA_MINIMA, total * CRIA_MUCHO) || (stalled && cria >= Math.max(CRIA_MINIMA, total * CRIA_ATASCO))))
    ) {
      log.push(`  ${day(clock)}  traspaso en ${BARRIOS[s.barrio].name}${lib ? '' : ' (sin liberar)'} → +${gain} solera (total ${s.soleraTotal + gain})`);
      traspaso(s, ev);
      if (!firstTraspaso) firstTraspaso = { clock, online };
      liberatedRunAt = null;
      runMaxAttraction = 0;
    }
  }
  ({ flows } = peek(s));
  if (s.stats.purchases > lastPurchases) {
    lastPurchases = s.stats.purchases;
    lastBuyAt = clock;
    onlineSinceBuy = 0;
  }
}

function optimizePrices() {
  const cal = calendar(s.time);
  for (const id of Object.keys(s.products) as (keyof GameState['products'])[]) {
    if (!s.products[id].unlocked) continue;
    let best = s.products[id].priceMult;
    let bestP = -Infinity;
    for (const pm of [0.75, 1, 1.25, 1.5, 2, 2.5, 3]) {
      setPrice(s, id, pm);
      const p = computeFlows(s, collectMods(s, cal), cal).profit;
      if (p > bestP) {
        bestP = p;
        best = pm;
      }
    }
    setPrice(s, id, best);
  }
}

function onEvents(events: GameEvent[]) {
  for (const e of events) {
    if (e.type === 'liberated') {
      liberatedAt[e.barrio] = clock;
      liberatedRunAt = clock;
      log.push(`★ ${day(clock)}  LIBERADO ${BARRIOS[e.barrio].name}  (solera ${s.soleraTotal}, ${fmt(peek(s).flows.profit)} €/s)`);
    }
  }
}

const t0 = Date.now();
outer: for (let d = 0; d < DAYS; d++) {
  // Jornada laboral
  const checkEvery = d === 0 ? CHECK_PRIMERA : CHECK_EVERY;
  let sinceCheck = checkEvery;
  for (let t = 0; t < ONLINE_H * 3600; t += DT) {
    if (sinceCheck >= checkEvery) {
      const nuevoMax = onlineSinceBuy > maxOnlineGap;
      maxOnlineGap = Math.max(maxOnlineGap, onlineSinceBuy);
      botCheck();
      sinceCheck = 0;
      if (nuevoMax && onlineSinceBuy > 3 * 3600 && process.env.GAP) {
        const f = peek(s).flows;
        if (process.env.GAP === '2') {
          const { list } = bestCandidates(s, calendar(s.time), cats);
          const top = list.filter((c) => c.delta > 0).sort((x, y) => x.cost / x.delta - y.cost / y.delta).slice(0, 4);
          console.log('  candidatos', top.map((c) => `${c.id} coste ${fmt(c.cost)} (+${fmt(c.delta)} €/s) nv ${s.upgrades[c.id] ?? s.products[c.id as ProductId]?.recipe}`).join(' | '));
        }
        console.log('GAP', day(clock), BARRIOS[s.barrio].name, (onlineSinceBuy / 3600).toFixed(1), 'h jugadas', 'cash', fmt(s.cash), 'profit', fmt(f.profit), 'lim', f.limiter, 'util', JSON.stringify(Object.fromEntries(Object.entries(f.utilization).map(([k, v]) => [k, +v.toFixed(2)]))));
      }
    }
    const cb = s.cash;
    const r = tick(s, DT);
    onEvents(r.events);
    runMaxAttraction = Math.max(runMaxAttraction, r.flows.attraction);
    const dd = Math.floor(clock / 86400);
    dailyMax[dd] = Math.max(dailyMax[dd] ?? 0, r.flows.attraction);
    if (CAL && !s.liberated[s.barrio] && clock >= TARGET_DAYS[s.barrio] * 86400) {
      const d0 = Math.floor(clock / 86400);
      suggested[s.barrio] = Math.max(runMaxAttraction, dailyMax[d0 - 1] ?? 0, dailyMax[d0] ?? 0) / 1.08;
      s.liberated[s.barrio] = true;
      s.libreta.barrios[s.barrio] = true;
      onEvents([{ type: 'liberated', barrio: s.barrio }]);
    }
    clock += DT;
    sinceCheck += DT;
    online += DT;
    onlineSinceBuy += DT;
    if (s.liberated[LAST_BARRIO]) break outer;
  }
  maxOnlineGap = Math.max(maxOnlineGap, onlineSinceBuy);
  botCheck();
  // Fuera de la oficina
  const away = (24 - ONLINE_H) * 3600;
  const rep = simulateOffline(s, away);
  for (const b of rep.liberated) {
    liberatedAt[b] = clock + rep.simulated;
    liberatedRunAt = clock + rep.simulated;
    log.push(`★ ${day(clock + rep.simulated)}  LIBERADO ${BARRIOS[b].name} (offline)`);
  }
  clock += away;
  if (s.liberated[LAST_BARRIO]) break;
  if (d % 5 === 4) {
    const { flows } = peek(s);
    log.push(`  · ${day(clock)}  ${BARRIOS[s.barrio].name}  cuota ${(s.share * 100).toFixed(1)} %  ${fmt(flows.profit)} €/s  rival ${fmt(flows.rivalStrength)}  solera ${s.soleraTotal}  limitado por ${flows.limiter}`);
  }
}

if (!RESUMEN) console.log(log.join('\n'));
console.log(`\n── Resumen · perfil ${PERFIL} (${ONLINE_H} h/día, mira cada ${CHECK_EVERY / 60} min${CHECK_PRIMERA !== CHECK_EVERY ? `; la primera sesión, cada ${CHECK_PRIMERA / 60}` : ''}) ──`);
BARRIOS.forEach((b, i) => console.log(`${String(i + 1).padStart(2)}. ${b.name.padEnd(14)} ${liberatedAt[i] === null ? '—' : day(liberatedAt[i]!)}`));
console.log(`Traspasos: ${s.stats.traspasos} · Solera total: ${s.soleraTotal}`);

// Métricas de ritmo (umbrales en docs/PLAN.md, «Ritmo y Solera»)
const hm = (secs: number) => (secs < 3600 ? `${Math.round(secs / 60)} min` : `${(secs / 3600).toFixed(1).replace('.', ',')} h`);
const fin = liberatedAt[LAST_BARRIO];
console.log('\n── Ritmo ──');
console.log(`Primer traspaso: ${firstTraspaso ? `${hm(firstTraspaso.online)} jugados (${day(firstTraspaso.clock)})` : 'no llega'}`);
console.log(`Hueco máximo sin compras jugando: ${hm(maxOnlineGap)}`);
console.log(`Final de la temporada 1: ${fin === null ? `no llega en ${DAYS} días` : `${day(fin)} · ${hm(online)} jugados`}`);
console.log(`Solera al final: ${s.soleraTotal}${fin === null ? ' (sin terminar)' : ''}`);
if (CAL) console.log('Máx. atracción por día:', dailyMax.map((v) => fmt(v)).join(' | '));
if (CAL) console.log('Rival sugerido (€/s):', JSON.stringify(suggested.map((v) => Number(v.toPrecision(2)))));
console.log(`Simulado en ${((Date.now() - t0) / 1000).toFixed(1)} s`);

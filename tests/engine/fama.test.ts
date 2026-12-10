import { describe, expect, it } from 'vitest';
import { BARRIOS } from '../../src/content/barrios';
import { PRODUCTS } from '../../src/content/products';
import { EMPUJONES, FAMA, UPGRADES } from '../../src/content/upgrades';
import { buyUpgrade, pourAction, previewRep, upgradeCost } from '../../src/engine/actions';
import { AUTO_CATS, autobuy } from '../../src/engine/autobuy';
import { calendar, FRANJAS, JORNADA } from '../../src/engine/calendar';
import { cartaDelBarrio, elegirEspecialidad, especialidadRep, esperaEspecialidad, puedeSerEspecialidad, variedadRep } from '../../src/engine/carta';
import { computeFlows, isOffered, reputacionObjetivo } from '../../src/engine/economy';
import { atenderQueja, costeInvita, esperaInvita, invitaActiva, invitar, quedaQueja, quejaTick, ritmoQuejas } from '../../src/engine/empujones';
import { simulateOffline } from '../../src/engine/offline';
import { baseMods, collectMods } from '../../src/engine/mods';
import { traspaso } from '../../src/engine/prestige';
import { serialize } from '../../src/engine/save';
import { createInitialState, migrate } from '../../src/engine/state';
import type { GameEvent } from '../../src/engine/types';
import { charlaId, charlaPendiente } from '../../src/ui/tutorial/charlas';

const FAMAS = UPGRADES.filter((u) => u.category === 'fama').map((u) => u.id);

/** Calendario de la primera jornada en la franja `id`. */
const enFranja = (id: string) => calendar(FRANJAS.find((f) => f.id === id)!.from * JORNADA + 1);

describe('Fama en Mejoras', () => {
  it('hay cinco mejoras de Fama y ninguna se pasa de su tope', () => {
    expect(FAMAS).toEqual(['limpieza', 'resenas', 'trato', 'refuerzoMediodia', 'refuerzoNoche']);
    for (const id of FAMAS) expect(UPGRADES.find((u) => u.id === id)!.maxLevel).toBeGreaterThan(0);
  });

  it('cuestan en proporción a lo que factura Brunchify en el barrio', () => {
    const s = createInitialState(1);
    const sb = upgradeCost(s, 'limpieza', 1);
    expect(sb).toBeCloseTo(FAMA.base.limpieza * BARRIOS[0].rival);
    s.barrio = 1;
    expect(upgradeCost(s, 'limpieza', 1) / sb).toBeCloseTo(BARRIOS[1].rival / BARRIOS[0].rival);
    s.season = 1;
    expect(upgradeCost(s, 'limpieza', 1) / sb).toBeCloseTo((BARRIOS[1].rival / BARRIOS[0].rival) * 60);
  });

  it('Limpieza y Reseñas al máximo suman +0,6 de reputación, a cualquier hora', () => {
    const s = createInitialState(1);
    s.upgrades.limpieza = FAMA.niveles;
    s.upgrades.resenas = FAMA.niveles;
    for (const f of FRANJAS) expect(collectMods(s, enFranja(f.id)).repBonus - collectMods(createInitialState(1), enFranja(f.id)).repBonus).toBeCloseTo(0.6);
  });

  it('el Trato perdona hasta un 25 % siempre y cada Refuerzo otro 25 % solo en su franja', () => {
    const s = createInitialState(1);
    s.upgrades.trato = FAMA.niveles;
    s.upgrades.refuerzoMediodia = FAMA.nivelesRefuerzo;
    s.upgrades.refuerzoNoche = FAMA.nivelesRefuerzo;
    expect(collectMods(s, enFranja('desayuno')).perdon).toBeCloseTo(0.25);
    expect(collectMods(s, enFranja('tarde')).perdon).toBeCloseTo(0.25);
    expect(collectMods(s, enFranja('mediodia')).perdon).toBeCloseTo(0.5);
    expect(collectMods(s, enFranja('noche')).perdon).toBeCloseTo(0.5);
  });

  it('el perdón quita parte de lo que falla antes de la fórmula, que no cambia', () => {
    const m = baseMods();
    const sin = reputacionObjetivo(0.6, 0.2, m);
    expect(sin).toBeCloseTo(0.6 + 4.4 * Math.pow(0.6, 1.5));
    m.perdon = 0.5;
    expect(reputacionObjetivo(0.6, 0.2, m)).toBeCloseTo(0.6 + 4.4 * Math.pow(0.8, 1.5));
    m.perdon = 1;
    expect(reputacionObjetivo(0.1, 0.9, m)).toBeCloseTo(5);
    // con el servicio perfecto, el perdón no da nada
    expect(reputacionObjetivo(1, 0, m)).toBeCloseTo(reputacionObjetivo(1, 0, baseMods()));
  });

  it('el Refuerzo de noche dice lo que da de noche aunque ahora sea mediodía', () => {
    const s = createInitialState(1);
    s.stats.pours = 1;
    s.upgrades.pizarra = 30; // más gente de la que cabe: el servicio falla
    const mediodia = enFranja('mediodia');
    expect(previewRep(s, mediodia, 'refuerzoNoche', 1)).toBeGreaterThan(0);
    expect(previewRep(s, mediodia, 'limpieza', 1)).toBeCloseTo(FAMA.rep);
  });

  it('el Encargado no compra Fama y comprarla no da saltos de hito', () => {
    const s = createInitialState(1);
    s.stats.pours = 1;
    s.cash = 1e9;
    autobuy(s, calendar(s.time), new Set(AUTO_CATS), [], 200);
    for (const id of FAMAS) expect(s.upgrades[id] ?? 0).toBe(0);
    const ev: GameEvent[] = [];
    s.cash = 1e12;
    expect(buyUpgrade(s, 'limpieza', FAMA.niveles, ev)).toBe(true);
    expect(ev.some((e) => e.type === 'milestone')).toBe(false);
  });

  it('Manolo la cuenta una vez, cuando se puede pagar la primera y no durante el tutorial', () => {
    const s = createInitialState(1);
    s.stats.pours = 1;
    s.seenBarrioIntro = 0;
    s.cash = upgradeCost(s, 'limpieza', 1);
    expect(charlaPendiente(s)).toBeNull(); // tutorial en curso
    s.tutorial.done = true;
    expect(charlaPendiente(s)?.id).toBe('fama');
    s.tutorial.tips.push(charlaId('fama'));
    expect(charlaPendiente(s)).toBeNull();
    s.tutorial.tips = [];
    s.cash = 0;
    expect(charlaPendiente(s)).toBeNull();
  });
});

describe('Fama en la Carta', () => {
  const conCarta = () => {
    const s = createInitialState(1);
    s.stats.pours = 1;
    s.tutorial.done = true;
    return s;
  };

  it('la especialidad suma +0,01 por nivel de su receta, hasta +0,25', () => {
    const s = conCarta();
    expect(especialidadRep(s)).toBe(0);
    expect(elegirEspecialidad(s, 'cortaita', [])).toBe(true);
    s.products.cortaita.recipe = 12;
    expect(especialidadRep(s)).toBeCloseTo(0.12);
    s.products.cortaita.recipe = 80;
    expect(especialidadRep(s)).toBeCloseTo(0.25);
    // un producto que no está en carta no puede ser especialidad
    expect(puedeSerEspecialidad(s, 'croquetas')).toBe(false);
  });

  it('cambiarla obliga a esperar una jornada desde el último cambio', () => {
    const s = conCarta();
    expect(elegirEspecialidad(s, 'cortaita', [])).toBe(true);
    expect(esperaEspecialidad(s)).toBe(JORNADA);
    expect(elegirEspecialidad(s, 'cafe', [])).toBe(false);
    s.time += JORNADA;
    const ev: GameEvent[] = [];
    expect(elegirEspecialidad(s, 'cafe', ev)).toBe(true);
    expect(ev).toEqual([{ type: 'especialidad', id: 'cafe' }]);
    expect(s.especialidad.id).toBe('cafe');
  });

  it('al traspasar se borra y en el bar nuevo se elige sin esperar', () => {
    const s = conCarta();
    elegirEspecialidad(s, 'cortaita', []);
    s.liberated[0] = true;
    expect(traspaso(s, [])).toBe(true);
    expect(s.especialidad).toEqual({ id: null, cambio: null });
    expect(elegirEspecialidad(s, 'cafe', [])).toBe(true);
  });

  it('la variedad va en proporción a la carta del barrio, hasta +0,15', () => {
    const s = conCarta();
    const { puestos, total } = cartaDelBarrio(s);
    expect(puestos).toBe(2);
    expect(variedadRep(s)).toBeCloseTo((FAMA.variedad * 2) / total);
    for (const p of PRODUCTS) if (isOffered(s, p)) s.products[p.id].unlocked = true;
    expect(variedadRep(s)).toBeCloseTo(FAMA.variedad);
  });

  it('lo fijo de la Fama y la Carta juntos da +1 justo, y no más', () => {
    const s = conCarta();
    const cal = calendar(s.time);
    const antes = collectMods(s, cal).repBonus - variedadRep(s);
    s.upgrades.limpieza = FAMA.niveles;
    s.upgrades.resenas = FAMA.niveles;
    for (const p of PRODUCTS) if (isOffered(s, p)) s.products[p.id].unlocked = true;
    elegirEspecialidad(s, 'cortaita', []);
    s.products.cortaita.recipe = 500;
    expect(collectMods(s, cal).repBonus - antes).toBeCloseTo(1);
  });

  it('el Encargado no elige especialidad', () => {
    const s = conCarta();
    s.cash = 1e9;
    autobuy(s, calendar(s.time), new Set(AUTO_CATS), [], 200);
    expect(s.especialidad.id).toBeNull();
  });

  it('una partida vieja sin especialidad la recibe vacía', () => {
    const old = JSON.parse(serialize(createInitialState(3)));
    delete old.especialidad;
    expect(migrate(old).especialidad).toEqual({ id: null, cambio: null });
  });
});

describe('Empujones de Fama', () => {
  const abierto = () => {
    const s = createInitialState(7);
    s.stats.pours = 1;
    s.tutorial.done = true;
    return s;
  };
  const flowsOf = (s: ReturnType<typeof createInitialState>, cal = calendar(s.time)) => computeFlows(s, collectMods(s, cal), cal);

  it('«Invita la casa» cuesta 60 s de lo que facturas, da +0,3 hasta el final de la franja y espera una jornada', () => {
    const s = abierto();
    const cal = enFranja('mediodia');
    s.time = cal.progress * JORNADA + cal.j * JORNADA;
    const f = flowsOf(s, cal);
    const coste = costeInvita(f);
    expect(coste).toBeCloseTo(EMPUJONES.invita.segundos * f.revenue);
    s.cash = coste;
    const antes = collectMods(s, cal).repBonus;
    expect(invitar(s, f, cal, [])).toBe(true);
    expect(s.cash).toBeCloseTo(0);
    expect(collectMods(s, cal).repBonus - antes).toBeCloseTo(EMPUJONES.invita.rep);
    // acaba con la franja de mediodía
    expect(s.empujones.invitaHasta).toBeCloseTo(FRANJAS.find((x) => x.id === 'tarde')!.from * JORNADA + cal.j * JORNADA);
    s.cash = 1e12;
    expect(invitar(s, f, cal, [])).toBe(false);
    expect(esperaInvita(s)).toBeCloseTo(JORNADA);
  });

  it('la espera de la ronda corre también sin conexión', () => {
    const s = abierto();
    s.cash = 1e12;
    const cal = calendar(s.time);
    invitar(s, flowsOf(s), cal, []);
    simulateOffline(s, JORNADA + 60, true);
    expect(esperaInvita(s)).toBe(0);
    expect(invitaActiva(s)).toBe(false);
  });

  it('las quejas solo llegan si se va gente, y más en hora punta', () => {
    const f = { arrivals: 100, lost: 0 } as never;
    expect(ritmoQuejas(f, enFranja('mediodia'))).toBe(0);
    const mal = { arrivals: 100, lost: 20 } as never;
    const punta = ritmoQuejas(mal, enFranja('noche'));
    expect(punta).toBeCloseTo(1 / EMPUJONES.queja.cada);
    expect(ritmoQuejas(mal, enFranja('tarde'))).toBeCloseTo(punta * EMPUJONES.queja.fueraPunta);
  });

  it('una queja atendida a tiempo da +0,2 un rato; sin atender, caduca a los 30 s y quita 0,2', () => {
    const s = abierto();
    const cal = calendar(s.time);
    const f = { ...flowsOf(s), arrivals: 100, lost: 50 };
    const ev: GameEvent[] = [];
    // forzar que llegue: con dt grande la probabilidad pasa de 1
    quejaTick(s, f, enFranja('noche'), EMPUJONES.queja.cada * 2, ev);
    expect(ev).toEqual([{ type: 'queja', fase: 'llega' }]);
    expect(quedaQueja(s)).toBe(EMPUJONES.queja.atender);
    expect(atenderQueja(s, [])).toBe(true);
    expect(collectMods(s, cal).repBonus - collectMods(abierto(), cal).repBonus).toBeCloseTo(EMPUJONES.queja.rep);

    const t = abierto();
    quejaTick(t, f, enFranja('noche'), EMPUJONES.queja.cada * 2, []);
    t.time += EMPUJONES.queja.atender;
    const ev2: GameEvent[] = [];
    quejaTick(t, f, enFranja('noche'), 1, ev2);
    expect(ev2).toEqual([{ type: 'queja', fase: 'caduca' }]);
    expect(atenderQueja(t, [])).toBe(false);
    expect(collectMods(t, calendar(t.time)).repBonus - collectMods(abierto(), calendar(t.time)).repBonus).toBeCloseTo(-EMPUJONES.queja.rep);
    t.time += EMPUJONES.queja.dura;
    expect(collectMods(t, calendar(t.time)).repBonus - collectMods(abierto(), calendar(t.time)).repBonus).toBeCloseTo(0);
  });

  it('la queja se atiende tirándole una cortaita que le llegue; si se cae, sigue esperando', () => {
    const s = abierto();
    const f = { ...flowsOf(s), arrivals: 100, lost: 50 };
    const m = collectMods(s, calendar(s.time));
    quejaTick(s, f, enFranja('noche'), EMPUJONES.queja.cada * 2, []);
    s.stats.pours = Math.max(1, s.stats.pours);

    // a otro cliente: la queja sigue ahí
    let ev: GameEvent[] = [];
    expect(pourAction(s, s.pour.target, f, m, ev, { stop: 0.5, cliente: 0.5 })?.atendida).toBe(false);
    expect(s.empujones.queja).not.toBeNull();

    // se le cae por la punta: se enfada más, pero aún se puede
    s.time = s.pour.readyAt;
    ev = [];
    expect(pourAction(s, s.pour.target, f, m, ev, { stop: null, cliente: 0.5, queja: true })?.atendida).toBe(false);
    expect(ev).toContainEqual({ type: 'queja', fase: 'falla' });
    expect(s.empujones.queja).not.toBeNull();

    // le llega (sin propina vale): atendida
    s.time = s.pour.readyAt;
    ev = [];
    expect(pourAction(s, s.pour.target, f, m, ev, { stop: 0.3, cliente: 0.6, queja: true })?.atendida).toBe(true);
    expect(ev).toContainEqual({ type: 'queja', fase: 'atendida' });
    expect(s.empujones.queja).toBeNull();
    expect(s.empujones.efecto?.rep).toBe(EMPUJONES.queja.rep);

    // ya no hay queja: una tirada «a la queja» no hace nada más
    s.time = s.pour.readyAt;
    expect(pourAction(s, s.pour.target, f, m, [], { stop: 0.6, cliente: 0.6, queja: true })?.atendida).toBe(false);
  });

  it('el tope de 5 estrellas se mantiene con todos los empujones', () => {
    const m = baseMods();
    m.repBonus = 1 + EMPUJONES.invita.rep + EMPUJONES.queja.rep;
    expect(reputacionObjetivo(1, 0, m)).toBe(5);
  });

  it('al traspasar, la ronda y las quejas se quedan atrás, pero no la espera', () => {
    const s = abierto();
    s.cash = 1e12;
    invitar(s, flowsOf(s), calendar(s.time), []);
    s.empujones.queja = { n: 1, desde: s.time };
    s.liberated[0] = true;
    traspaso(s, []);
    expect(invitaActiva(s)).toBe(false);
    expect(s.empujones.queja).toBeNull();
    expect(esperaInvita(s)).toBeGreaterThan(0);
  });

  it('una partida vieja recibe los empujones vacíos', () => {
    const old = JSON.parse(serialize(createInitialState(3)));
    delete old.empujones;
    expect(migrate(old).empujones).toEqual({ invitaHasta: 0, invitaEn: null, queja: null, quejas: 0, efecto: null, resena: null, resenas: 0, resenaEfecto: null });
  });
});

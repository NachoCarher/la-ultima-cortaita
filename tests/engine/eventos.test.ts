import { describe, expect, it } from 'vitest';
import { EVENTOS, EVENTO_MAP } from '../../src/content/eventos';
import { calendar, JORNADA, START_Q } from '../../src/engine/calendar';
import { efectoTexto, elegirOpcion, ENCARGADO_ELIGE, eventoActual, opcionElegida, opcionesDe } from '../../src/engine/eventos';
import { mult } from '../../src/engine/format';
import { collectMods } from '../../src/engine/mods';
import { simulateOffline } from '../../src/engine/offline';
import { traspaso } from '../../src/engine/prestige';
import { serialize } from '../../src/engine/save';
import { createInitialState, migrate } from '../../src/engine/state';
import { tick } from '../../src/engine/tick';
import type { GameEvent, GameState } from '../../src/engine/types';

const MACARENA = 2;
const REMEDIOS = 7;
const SALVADOR = 10;
/** Jornada (del primer año) en que cae una quincena. */
const jDe = (q: number) => (q - START_Q + 24) % 24;
/** Un momento de la quincena `q`: 0,1 es por la mañana; 0,8, de noche. */
const en = (q: number, progress = 0.1) => calendar((jDe(q) + progress) * JORNADA);
const SEMANA_SANTA = 6;
const FERIA = 7;
const NAVIDAD = 23;

function estado(barrio = 0, q = SEMANA_SANTA, progress = 0.1) {
  const s = createInitialState(9);
  s.barrio = barrio;
  s.time = (jDe(q) + progress) * JORNADA;
  return s;
}
const mods = (s: GameState, progress = 0.1) => collectMods(s, calendar(Math.floor(s.time / JORNADA) * JORNADA + progress * JORNADA));

describe('eventos con decisión', () => {
  it('Semana Santa, Feria y Navidad traen decisión; el resto del año, no', () => {
    expect(eventoActual(en(SEMANA_SANTA))?.id).toBe('semanaSanta');
    expect(eventoActual(en(FERIA))?.id).toBe('feria');
    expect(eventoActual(en(NAVIDAD))?.id).toBe('navidad');
    expect(eventoActual(en(9))).toBeNull();
  });

  it('cada evento tiene 2 o 3 opciones para todos, una segura y «lo de siempre», y como mucho una exclusiva', () => {
    for (const e of EVENTOS) {
      const comunes = e.opciones.filter((o) => !o.giro);
      expect(comunes.length).toBeGreaterThanOrEqual(2);
      expect(comunes.length).toBeLessThanOrEqual(3);
      expect(e.opciones.filter((o) => o.segura)).toHaveLength(1);
      expect(e.opciones.find((o) => o.segura)?.giro).toBeUndefined();
      expect(e.opciones.some((o) => o.id === 'nada' && !Object.keys(o.efecto).length && !o.noche)).toBe(true);
      expect(e.opciones.filter((o) => o.giro).length).toBeLessThanOrEqual(1);
      expect(e.temporada.length).toBeGreaterThan(0);
    }
  });

  it('la opción exclusiva sale en La Macarena y Los Remedios (y en El Salvador), no en otro barrio', () => {
    const ids = (s: GameState) => opcionesDe(s, eventoActual(calendar(s.time))!).map((o) => o.id);
    expect(ids(estado(0, SEMANA_SANTA))).not.toContain('palco');
    expect(ids(estado(MACARENA, SEMANA_SANTA))).toContain('palco');
    expect(ids(estado(SALVADOR, SEMANA_SANTA))).toContain('palco');
    expect(ids(estado(REMEDIOS, FERIA))).toContain('sevillanas');
    expect(ids(estado(0, FERIA))).not.toContain('sevillanas');
    expect(elegirOpcion(estado(0, SEMANA_SANTA), en(SEMANA_SANTA), 'palco', 'tu')).toBe(false);
  });

  it('se elige una vez y dura todo el evento; «lo de siempre» no cambia nada', () => {
    const s = estado(0, SEMANA_SANTA);
    const sinElegir = { dia: mods(s, 0.1), noche: mods(s, 0.8) };
    const nada = estado(0, SEMANA_SANTA);
    expect(elegirOpcion(nada, calendar(nada.time), 'nada', 'tu')).toBe(true);
    expect(mods(nada, 0.8)).toEqual(sinElegir.noche);

    expect(elegirOpcion(s, calendar(s.time), 'madrugada', 'tu')).toBe(true);
    expect(elegirOpcion(s, calendar(s.time), 'torrijas', 'tu')).toBe(false);
    expect(s.eventos.semanaSanta).toEqual({ year: calendar(s.time).year, opcion: 'madrugada' });
    const dia = mods(s, 0.1);
    const noche = mods(s, 0.8);
    expect(dia.cost / sinElegir.dia.cost).toBeCloseTo(1.1);
    expect(dia.traffic / sinElegir.dia.traffic).toBeCloseTo(1);
    expect(noche.traffic / sinElegir.noche.traffic).toBeCloseTo(1.5);
    expect(noche.station.aforo / sinElegir.noche.station.aforo).toBeCloseTo(1.2);
  });

  it('pasado el evento, la opción ya no cuenta; al año siguiente se vuelve a elegir', () => {
    const s = estado(0, FERIA);
    elegirOpcion(s, calendar(s.time), 'caseta', 'tu');
    s.time += JORNADA;
    expect(opcionElegida(s, calendar(s.time))).toBeNull();
    s.time += 23 * JORNADA; // Feria del año que viene
    expect(eventoActual(calendar(s.time))?.id).toBe('feria');
    expect(opcionElegida(s, calendar(s.time))).toBeNull();
    expect(elegirOpcion(s, calendar(s.time), 'jarras', 'tu')).toBe(true);
    expect(Object.keys(s.eventos)).toHaveLength(1);
  });

  it('en El Salvador, la exclusiva funciona a medias', () => {
    const s = estado(SALVADOR, SEMANA_SANTA);
    const antes = mods(s);
    elegirOpcion(s, calendar(s.time), 'palco', 'tu');
    expect(mods(s).price / antes.price).toBeCloseTo(1.125);
    expect(mods(s).repBonus - antes.repBonus).toBeCloseTo(0.15);
  });

  it('con el Encargado, si no eliges, coge la segura al llegar el mediodía; sin él, nadie elige', () => {
    const solo = estado(0, NAVIDAD, 0.05);
    for (let i = 0; i < 600; i++) tick(solo, 1);
    expect(opcionElegida(solo, calendar(solo.time))).toBeNull();

    const s = estado(0, NAVIDAD, 0.05);
    s.upgrades.encargado = 1;
    const ev: GameEvent[] = [];
    while (calendar(s.time).progress < ENCARGADO_ELIGE - 0.01) ev.push(...tick(s, 1).events);
    expect(opcionElegida(s, calendar(s.time))).toBeNull();
    for (let i = 0; i < 40; i++) ev.push(...tick(s, 1).events);
    expect(opcionElegida(s, calendar(s.time))?.opcion.id).toBe('cenas');
    expect(ev).toContainEqual({ type: 'eventoOpcion', id: 'navidad', opcion: 'cenas', quien: 'encargado' });
  });

  it('si el evento empieza con el bar cerrado, se coge la segura; si ya había empezado, a la vuelta aún eliges tú', () => {
    const fuera = estado(0, SEMANA_SANTA, 0.95);
    simulateOffline(fuera, 0.3 * JORNADA);
    expect(eventoActual(calendar(fuera.time))?.id).toBe('feria');
    expect(opcionElegida(fuera, calendar(fuera.time))?.opcion.id).toBe('jarras');

    const recarga = estado(0, FERIA, 0.1);
    simulateOffline(recarga, 60);
    expect(opcionElegida(recarga, calendar(recarga.time))).toBeNull();
  });

  it('al traspasar, el bar nuevo vuelve a elegir (y puede coger la exclusiva de su barrio)', () => {
    const s = estado(1, SEMANA_SANTA);
    elegirOpcion(s, calendar(s.time), 'torrijas', 'tu');
    s.liberated[1] = true;
    s.share = 0.6;
    s.runEarned = 1e9;
    expect(traspaso(s, [])).toBe(true);
    expect(s.barrio).toBe(MACARENA);
    expect(opcionElegida(s, calendar(s.time))).toBeNull();
    expect(elegirOpcion(s, calendar(s.time), 'palco', 'tu')).toBe(true);
  });

  it('avisa al entrar y al salir del evento', () => {
    const s = estado(0, SEMANA_SANTA - 1, 0.999);
    const ev: GameEvent[] = [];
    for (let i = 0; i < 5; i++) ev.push(...tick(s, 1).events);
    expect(ev).toContainEqual({ type: 'evento', id: 'semanaSanta', fase: 'entrada' });
    s.time = (jDe(SEMANA_SANTA) + 0.999) * JORNADA;
    const ev2: GameEvent[] = [];
    for (let i = 0; i < 5; i++) ev2.push(...tick(s, 1).events);
    expect(ev2).toContainEqual({ type: 'evento', id: 'semanaSanta', fase: 'salida' });
    expect(ev2).toContainEqual({ type: 'evento', id: 'feria', fase: 'entrada' });
  });

  it('el texto del efecto sale de los números', () => {
    const madrugada = EVENTO_MAP.semanaSanta.opciones.find((o) => o.id === 'madrugada')!;
    expect(efectoTexto(madrugada)).toBe(`Todo el evento: coste ${mult(1.1)}. De noche: clientes ${mult(1.5)} y aforo ${mult(1.2)}.`);
    const palco = EVENTO_MAP.semanaSanta.opciones.find((o) => o.id === 'palco')!;
    expect(efectoTexto(palco, 0.5)).toContain(mult(1.125));
    expect(efectoTexto(EVENTO_MAP.navidad.opciones.find((o) => o.id === 'nada')!)).toMatch(/Nada cambia/);
  });

  it('las partidas de antes empiezan sin opciones elegidas y con los mantecados en la carta', () => {
    const old = JSON.parse(serialize(createInitialState(3)));
    delete old.eventos;
    delete old.products.mantecados;
    const m = migrate(old);
    expect(m.eventos).toEqual({});
    expect(m.products.mantecados).toEqual({ unlocked: false, recipe: 0, priceMult: 1 });
  });
});

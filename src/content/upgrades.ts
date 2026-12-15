import type { UpgradeCategory, UpgradeDef } from '../engine/types';
import { dec, pct } from '../engine/format';

/**
 * Noche de cante (Triana; El Salvador a medias): lo que da cada nivel de cada artista, solo de noche.
 * El motor (engine/twists.ts) y los textos leen estos números.
 */
export const CANTE = {
  /** reputación por nivel de cantaor */
  cantaor: 0.06,
  /** demanda de bebida por nivel de guitarrista */
  guitarrista: 0.08,
  /** clientes por nivel de bailaora */
  bailaora: 0.06,
  /** aforo que ocupa cada nivel de cualquier artista */
  aforo: 0.015,
  /** el tablao nunca se come más de esto del aforo */
  aforoMin: 0.6,
};

/**
 * Fama: lo que da cada mejora de la categoría `fama`. El motor (mods.ts) y los textos leen estos números.
 * Los costes base van en segundos de lo que factura Brunchify en el barrio (actions.ts los escala).
 */
export const FAMA = {
  /** reputación fija por nivel de Limpieza y de Reseñas */
  rep: 0.03,
  niveles: 10,
  nivelesRefuerzo: 5,
  /** perdón por nivel: Trato hasta el 25 % siempre; cada Refuerzo otro 25 % en su franja */
  perdon: { trato: 0.025, refuerzo: 0.05 },
  base: { limpieza: 20, resenas: 40, trato: 30, refuerzo: 60 },
  growth: 1.45,
  growthRefuerzo: 1.8,
  /** Carta: la especialidad suma por nivel de su receta, hasta `especialidadNiveles`; cambiarla obliga a esperar una jornada */
  especialidad: 0.01,
  especialidadNiveles: 25,
  /** Carta: hasta tanto, en proporción a la carta del barrio que tienes puesta */
  variedad: 0.15,
};

/**
 * Empujones de Fama: temporales y aparte del +1 fijo (el tope de 5 estrellas se mantiene).
 * El motor (engine/empujones.ts) y los textos leen estos números.
 */
export const EMPUJONES = {
  /** «Invita la casa»: la ronda cuesta `segundos` de lo que facturas, da `rep` hasta que acaba la franja y espera una jornada */
  invita: { rep: 0.3, segundos: 60 },
  queja: {
    /** de media, una cada tanto en hora punta mientras se va gente (fuera de punta, `fueraPunta` veces menos) */
    cada: 180,
    fueraPunta: 0.5,
    /** con esta parte de los clientes yéndose sin servir sale al ritmo de `cada`; con menos, menos; por debajo de `perdidosMin`, no sale */
    perdidosRef: 0.2,
    perdidosMin: 0.02,
    /** segundos para atenderla */
    atender: 30,
    /** lo que da atenderla (o quita dejarla) y cuánto dura */
    rep: 0.2,
    dura: 180,
  },
  /** «Lunch en mi barrio»: Vera Filter entra a grabar y reseña la cortaita que le tiras */
  resena: {
    /** de media, una visita cada tanto (s de juego con el bar a la vista): una por jornada */
    cada: 1800,
    /** segundos que espera su cortaita; si no llega, se va sin reseñar */
    esperar: 30,
    /** cuánto dura lo que deja la reseña */
    dura: 240,
    /** 5 ★ (de libro) y 4 ★ (buena): más clientes; 1 ★ (corta, pasada o rota): menos reputación */
    clientes5: 0.25,
    clientes4: 0.1,
    rep1: 0.15,
  },
};

export const UPGRADES: UpgradeDef[] = [
  // ───── Barra ─────
  { id: 'grifos', name: 'Grifos de Cruzcarpo', category: 'barra', sprite: 'grifo', station: 'barra', perLevel: 6, base: 10, growth: 1.14,
    blurb: 'Un grifo más, una cola menos (capacidad de barra). La espuma no se tira sola.' },
  { id: 'cafetera', name: 'Cafetera profesional', category: 'barra', sprite: 'cafetera', station: 'barra', perLevel: 5, base: 45, growth: 1.15,
    blurb: 'Sube la capacidad de toda la barra: todas las bebidas, no solo el café. Dos brazos, presión de submarino y un ruido que despierta a San Bernardo entero.' },
  { id: 'camara', name: 'Cámara de botellines', category: 'barra', sprite: 'camara', station: 'barra', perLevel: 45, base: 6_000, growth: 1.16,
    blurb: 'Sube la capacidad de toda la barra, no solo los botellines. Tercios a temperatura de “se me congela la mano”.' },
  { id: 'serpentin', name: 'Serpentín nuevo', category: 'barra', sprite: 'serpentin', mult: { target: 'barra', factor: 1.4 }, base: 150_000, growth: 12, maxLevel: 30,
    blurb: 'Enfría la cortaita desde el barril. Multiplica lo que despacha la barra.' },

  // ───── Cocina ─────
  { id: 'fogones', name: 'Fogones', category: 'cocina', sprite: 'fogon', station: 'cocina', perLevel: 4, base: 18, growth: 1.14,
    blurb: 'Butano, olla exprés y fe en el puchero.' },
  { id: 'freidora', name: 'Freidora industrial', category: 'cocina', sprite: 'freidora', station: 'cocina', perLevel: 14, base: 700, growth: 1.15,
    blurb: 'Freír es un arte. Freír a escala industrial es otro arte, pero con extintor. Su aceite se gasta: vigílalo aquí mismo.' },
  { id: 'plancha', name: 'Plancha de hierro', category: 'cocina', sprite: 'plancha', station: 'cocina', perLevel: 70, base: 20_000, growth: 1.16,
    blurb: 'Hierro colao de los de antes. Ha visto más serranitos que tú.' },
  { id: 'reformaCocina', name: 'Mejora de cocina', category: 'cocina', sprite: 'reforma', mult: { target: 'cocina', factor: 1.4 }, base: 200_000, growth: 12, maxLevel: 30,
    blurb: 'Azulejos nuevos, campana extractora y un cocinero que ya no llora.' },

  // ───── Aforo ─────
  { id: 'mesas', name: 'Mesas de dentro', category: 'aforo', sprite: 'mesa', station: 'aforo', perLevel: 4, base: 12, growth: 1.14,
    blurb: 'Mesa de mármol y taburete cojo. Lo clásico.' },
  { id: 'barraPie', name: 'Barra pa’ apoyarse', category: 'aforo', sprite: 'barril', station: 'aforo', perLevel: 12, base: 500, growth: 1.15,
    blurb: 'Un barril de pie y la gente se apaña. Sevilla se toma de pie.' },
  { id: 'terraza', name: 'Ampliación de terraza', category: 'aforo', sprite: 'terraza', station: 'aforo', perLevel: 45, base: 9_000, growth: 1.16,
    blurb: 'Veladores, sombrilla y una licencia que el Ayuntamiento revisará en 2041.' },
  { id: 'tabique', name: 'Más aforo', category: 'aforo', sprite: 'tabique', mult: { target: 'aforo', factor: 1.4 }, base: 250_000, growth: 12, maxLevel: 30,
    blurb: 'Tirar un tabique. El arquitecto dice que era maestro. El arquitecto es tu primo.' },

  // ───── Clientela ─────
  { id: 'pizarra', name: 'Pizarra en la puerta', category: 'clientela', sprite: 'pizarra', station: 'trafico', perLevel: 3, base: 15, growth: 1.14,
    blurb: '“Hoy: caracoles”. Aunque sea noviembre. (No lo hagas).' },
  { id: 'altramuces', name: 'Altramuces de cortesía', category: 'clientela', sprite: 'altramuz', station: 'trafico', perLevel: 11, base: 800, growth: 1.15,
    blurb: 'Gratis. Salados. Te obligan a pedir otra. Economía circular.' },
  { id: 'tele', name: 'Tele con el fúrbol', category: 'clientela', sprite: 'tele', station: 'trafico', perLevel: 50, base: 25_000, growth: 1.16,
    blurb: 'Una tele de tubo de 1998. Se ve verde. Para los verdiblancos, perfecta.' },
  { id: 'bocaABoca', name: 'Incremento de clientes', category: 'clientela', sprite: 'boca', mult: { target: 'trafico', factor: 1.4 }, base: 300_000, growth: 12, maxLevel: 30,
    blurb: 'Boca a boca: el algoritmo original. Sin cookies, con croquetas.' },

  // ───── Sala ─────
  { id: 'camareros', name: 'Camareros', category: 'sala', sprite: 'camarero', station: 'sala', perLevel: 8, base: 20, growth: 1.15,
    blurb: 'Bandeja, bolígrafo en la oreja y memoria de elefante: nunca apuntan y nunca fallan.' },
  { id: 'pda', name: 'Comandas en PDA', category: 'sala', sprite: 'pda', mult: { target: 'sala', factor: 1.4 }, base: 100_000, growth: 12, maxLevel: 30,
    blurb: 'Transformación digital. Los camareros siguen sin apuntar nada, pero ahora con pantalla.' },

  // ───── Equipo ─────
  { id: 'cocineros', name: 'Cocineros', category: 'equipo', sprite: 'cocinero', station: 'cocina', perLevel: 6, base: 35, growth: 1.15,
    blurb: 'Saben más de sofrito que de nóminas. Mejor.' },
  { id: 'barman', name: 'Camarero de barra', category: 'equipo', sprite: 'barman', station: 'barra', perLevel: 20, base: 1_500, growth: 1.16,
    blurb: 'Tira tres cortaitas a la vez y te cuenta la vida del Papa mientras.' },
  { id: 'friegaplatos', name: 'Friegaplatos', category: 'equipo', sprite: 'fregadero', mult: { target: 'todas', factor: 1.1 }, base: 40_000, growth: 4, maxLevel: 40,
    blurb: 'El verdadero motor del negocio. Sin vasos limpios no hay KPI que valga.' },

  // ───── De barrio ─────
  { id: 'cuadrilla', name: 'Cuadrilla de costaleros', category: 'equipo', sprite: 'costal', mult: { target: 'todas', factor: 1 }, base: 4_000, growth: 3, maxLevel: 12, onlyBarrio: [2, 10],
    blurb: 'En Cuaresma y Semana Santa, +35 % de capacidad por nivel. “¡Al cielo con ella!”' },
  { id: 'caseta', name: 'Caseta de Feria', category: 'barra', sprite: 'farolillo', mult: { target: 'barra', factor: 1 }, base: 1_000_000, growth: 3, maxLevel: 12, onlyBarrio: [7, 10],
    blurb: 'Solo en Feria: +60 % de capacidad de barra y aforo por nivel, pa’ despachar tanto rebujito.' },

  { id: 'cantaor', name: 'Cantaor', category: 'equipo', sprite: 'cantaor', base: 3_000, growth: 2.2, maxLevel: 10, onlyBarrio: [1, 10],
    blurb: `De noche, +${dec(CANTE.cantaor)} de reputación por nivel. Canta por soleá y se calla cuando quiere.` },
  { id: 'guitarrista', name: 'Guitarrista', category: 'equipo', sprite: 'guitarra', base: 4_500, growth: 2.2, maxLevel: 10, onlyBarrio: [1, 10],
    blurb: `De noche, +${pct(CANTE.guitarrista)} de demanda de bebida por nivel. Afina entre cortaita y cortaita.` },
  { id: 'bailaora', name: 'Bailaora', category: 'equipo', sprite: 'bailaora', base: 6_000, growth: 2.2, maxLevel: 10, onlyBarrio: [1, 10],
    blurb: `De noche, +${pct(CANTE.bailaora)} de clientes por nivel. Taconea y medio barrio se asoma a la puerta.` },

  // ───── Fama (no suben la caja: suben la reputación; el Encargado no las compra) ─────
  { id: 'limpieza', name: 'Limpieza y azulejos', category: 'fama', sprite: 'azulejo', fama: { rep: FAMA.rep }, base: FAMA.base.limpieza, growth: FAMA.growth, maxLevel: FAMA.niveles,
    blurb: `+${dec(FAMA.rep)} de reputación por nivel, siempre. Azulejo de Triana fregado con lejía: que se vea la cara en la pared.` },
  { id: 'resenas', name: 'Reseñas y cartelería', category: 'fama', sprite: 'resena', fama: { rep: FAMA.rep }, base: FAMA.base.resenas, growth: FAMA.growth, maxLevel: FAMA.niveles,
    blurb: `+${dec(FAMA.rep)} de reputación por nivel, siempre. Un cartel con letra bonita y tu prima poniendo cinco estrellas desde tres móviles.` },
  { id: 'trato', name: 'Trato de la casa', category: 'fama', sprite: 'bandeja', fama: { perdon: FAMA.perdon.trato }, base: FAMA.base.trato, growth: FAMA.growth, maxLevel: FAMA.niveles,
    blurb: `Cada nivel perdona un ${pct(FAMA.perdon.trato, 1)} del servicio que falla: quien se queda sin mesa o sin tapa se va menos enfadado. «Perdona, mi arma, ahora mismo te pongo».` },
  { id: 'refuerzoMediodia', name: 'Refuerzo de mediodía', category: 'fama', sprite: 'sol', fama: { perdon: FAMA.perdon.refuerzo, franja: 'mediodia' }, base: FAMA.base.refuerzo, growth: FAMA.growthRefuerzo, maxLevel: FAMA.nivelesRefuerzo,
    blurb: `Solo a mediodía, cada nivel perdona otro ${pct(FAMA.perdon.refuerzo)} del servicio que falla. Un sobrino que echa una mano en la hora punta.` },
  { id: 'refuerzoNoche', name: 'Refuerzo de noche', category: 'fama', sprite: 'luna', fama: { perdon: FAMA.perdon.refuerzo, franja: 'noche' }, base: FAMA.base.refuerzo, growth: FAMA.growthRefuerzo, maxLevel: FAMA.nivelesRefuerzo,
    blurb: `Solo de noche, cada nivel perdona otro ${pct(FAMA.perdon.refuerzo)} del servicio que falla. Alguien que recoge vasos y pone buena cara hasta el cierre.` },

  // ───── Automatización ─────
  { id: 'proveedor', name: 'Automatización de pedidos', category: 'automatizacion', sprite: 'camion', mult: { target: 'coste', factor: 0.92 }, base: 20_000, growth: 6, maxLevel: 10,
    blurb: 'El proveedor viene solo. Con el albarán ya firmado y un chascarrillo.' },
  { id: 'encargado', name: 'Encargado', category: 'automatizacion', sprite: 'encargado', base: 50_000, growth: 1, maxLevel: 1,
    blurb: 'Compra por ti, mires o no. Configurable por sección.' },
  { id: 'tiradorAuto', name: 'Grifo con temporizador', category: 'automatizacion', sprite: 'reloj', base: 120_000, growth: 1, maxLevel: 1,
    blurb: 'Tira una cortaita buena cada 20 segundos. No de libro, pero buena.' },
  { id: 'tpv', name: 'TPV que no se cuelga', category: 'automatizacion', sprite: 'tpv', mult: { target: 'precio', factor: 1.25 }, base: 500_000, growth: 10, maxLevel: 25,
    blurb: 'Un datáfono que funciona a la primera. La gente paga de la emoción.' },
];

export const UPGRADE_MAP = Object.fromEntries(UPGRADES.map((u) => [u.id, u])) as Record<string, UpgradeDef>;

export const CATEGORY_LABEL: Record<UpgradeCategory, string> = {
  barra: 'Barra',
  cocina: 'Cocina',
  aforo: 'Aforo',
  sala: 'Sala',
  clientela: 'Clientela',
  equipo: 'Equipo',
  automatizacion: 'Automatización',
  fama: 'Fama',
};

/** Niveles en los que una mejora (o receta) multiplica su aporte por MILESTONE_MULT. */
export const MILESTONE_MULT = 1.4;
/** Cada cuántos niveles hay hito (desde el 25; el primero, al 10). */
export const MILESTONE_STEP = 25;
export const MILESTONES = [10, ...Array.from({ length: 40 }, (_, i) => MILESTONE_STEP * (i + 1))];

// Eventos con decisión: al empezar Semana Santa, Feria o Navidad, el bar elige qué hacer.
// Las opciones solo retocan modificadores que ya existen (engine/mods.ts); el texto de su efecto
// se genera a partir de estos números (engine/eventos.ts), así que aquí no se escribe ninguna cifra.
import type { DecisionEvent } from '../engine/calendar';
import type { TwistId } from '../engine/twists';
import type { ProductId } from '../engine/types';

/** Lo que retoca una opción: multiplicadores (1 = nada) y reputación sumada. */
export interface EfectoEvento {
  clientes?: number;
  aforo?: number;
  barra?: number;
  cocina?: number;
  coste?: number;
  precio?: number;
  ingresos?: number;
  bebidas?: number;
  tapas?: number;
  rep?: number;
  productos?: Partial<Record<ProductId, number>>;
}

export interface OpcionEvento {
  id: string;
  nombre: string;
  lore: string;
  /** La que cogen el Encargado, el modo sin conexión y el simulador si no eliges tú. */
  segura?: boolean;
  /** Opción exclusiva del giro de un barrio (y de El Salvador, a medias). */
  giro?: TwistId;
  /** Todo el evento. */
  efecto: EfectoEvento;
  /** Además, solo de noche. */
  noche?: EfectoEvento;
}

export interface EventoDef {
  id: DecisionEvent;
  sprite: string;
  entrada: string;
  salida: string;
  /** Productos de temporada: la carta los marca mientras dura el evento. */
  temporada: ProductId[];
  opciones: OpcionEvento[];
}

const NADA: OpcionEvento = { id: 'nada', nombre: 'Lo de siempre', lore: 'El bar abre a su hora y cierra a su hora. Sin inventos, que pa’ eso ya está el evento.', efecto: {} };

export const EVENTOS: EventoDef[] = [
  {
    id: 'semanaSanta',
    sprite: 'costal',
    entrada: 'Huele a incienso y a cera: llega la Semana Santa. ¿Cómo la vive el bar?',
    salida: 'Se recogen los pasos. La barra vuelve a oler a fritura.',
    temporada: ['torrijas'],
    opciones: [
      {
        id: 'madrugada',
        nombre: 'Abrir de madrugada',
        lore: 'La Madrugá no cierra, y el bar tampoco. Más gente de noche, a costa de horas extra.',
        efecto: { coste: 1.1 },
        noche: { clientes: 1.5, aforo: 1.2 },
      },
      {
        id: 'torrijas',
        nombre: 'Torrijas y vela',
        lore: 'Torrijas de la abuela y un cirio en la barra. Lo de toda la vida, que nunca falla.',
        segura: true,
        efecto: { tapas: 1.15, productos: { torrijas: 1.5 } },
      },
      NADA,
      {
        id: 'palco',
        nombre: 'Palco en la carrera oficial',
        lore: 'Sillas buenas con vistas a la Esperanza. Se cobra como palco, aunque entre menos gente por la bulla.',
        giro: 'semanaSanta',
        efecto: { precio: 1.25, rep: 0.3, clientes: 0.9 },
      },
    ],
  },
  {
    id: 'feria',
    sprite: 'farolillo',
    entrada: 'Se encienden las bombillas del Real: es Feria. ¿Qué hace el bar?',
    salida: 'Se apaga el alumbrao. Mañana, resaca y a barrer albero.',
    temporada: ['rebujito'],
    opciones: [
      {
        id: 'caseta',
        nombre: 'Montar caseta',
        lore: 'Farolillos, toldo de rayas y una barra el doble de larga. El alquiler no es barato.',
        efecto: { barra: 1.3, aforo: 1.3, clientes: 1.2, coste: 1.15 },
      },
      {
        id: 'jarras',
        nombre: 'Rebujito a jarras',
        lore: 'Jarras de rebujito para quien pase. Sin montar nada, que el que quiera Feria ya sabe dónde está.',
        segura: true,
        efecto: { bebidas: 1.1, productos: { rebujito: 1.5 } },
      },
      NADA,
      {
        id: 'sevillanas',
        nombre: 'Caseta de sevillanas',
        lore: 'De noche se arranca todo Los Remedios. La cocina, eso sí, está más pendiente del baile que de las tapas.',
        giro: 'feria',
        efecto: { cocina: 0.85 },
        noche: { clientes: 1.6, rep: 0.4 },
      },
    ],
  },
  {
    id: 'navidad',
    sprite: 'mantecados',
    entrada: 'Turrón en el mostrador y villancicos en la radio: es Navidad. ¿Qué hace el bar?',
    salida: 'Se descuelga el espumillón. Hasta el año que viene, cuñao.',
    temporada: ['mantecados'],
    opciones: [
      {
        id: 'cenas',
        nombre: 'Cenas de empresa',
        lore: 'Mesas reservadas para toda la quincena: ocupan sitio, pero son ingresos seguros.',
        segura: true,
        efecto: { aforo: 0.85, ingresos: 1.15 },
      },
      {
        id: 'loteria',
        nombre: 'Lotería en la barra',
        lore: 'Un décimo pegado en el espejo y medio barrio pidiendo participaciones. Las participaciones hay que imprimirlas.',
        efecto: { clientes: 1.3, coste: 1.1 },
      },
      NADA,
    ],
  },
];

/** Evento con guion del final del tutorial: sale una vez por partida, fuera del calendario. */
export interface EventoGuion {
  id: 'derbi';
  sprite: string;
  nombre: string;
  entrada: string;
  salida: string;
  opciones: OpcionEvento[];
}

export const EVENTO_TUTORIAL: EventoGuion = {
  id: 'derbi',
  sprite: 'tele',
  nombre: 'Noche de derbi',
  entrada: '¡Que hay derbi esta noche y en el barrio no se habla de otra cosa! ¿Qué hace el bar?',
  salida: 'Se acaba el partido. Unos cantan, otros pagan la ronda.',
  opciones: [
    {
      id: 'tele',
      nombre: 'Sacar la tele a la puerta',
      lore: 'Pantalla grande y sillas en la acera. Se llena hasta la bandera, pero hay que poner más manos.',
      efecto: { clientes: 1.4, aforo: 1.2, coste: 1.15 },
    },
    {
      id: 'tapa',
      nombre: 'Tapa del derbi',
      lore: 'Montaito y cortaita a precio de partido. Lo seguro: el que entra, repite.',
      segura: true,
      efecto: { bebidas: 1.15, rep: 0.2 },
    },
    NADA,
  ],
};

export const EVENTO_MAP = Object.fromEntries(EVENTOS.map((e) => [e.id, e])) as Record<DecisionEvent, EventoDef>;

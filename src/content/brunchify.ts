import type { MutatorDef, RivalCampaignDef } from '../engine/types';

export const CEO = 'Pelayo Brunchez';

// Campañas: efectos implementados en engine/mods.ts (mismo id). Duran media jornada.
export const CAMPAIGNS: RivalCampaignDef[] = [
  { id: 'mimosas', name: 'Mimosas ilimitadas', blurb: '“Brunch sin límites, propósito sin fin”.',
    effect: '−25 % demanda de bebidas', counter: 'Cortaita y tapa a 2 €, como Dios manda', counterBlurb: 'Lo de toda la vida, pero anunciado en pizarra.' },
  { id: 'masaMadre', name: 'Masa madre disruptiva', blurb: 'Tostadas a 12 € con “storytelling”.',
    effect: '−25 % demanda de tapas', counter: 'Pringá con pan de Alcalá', counterBlurb: 'Pan de verdad, de un pueblo de verdad.' },
  { id: 'influencers', name: 'Influencers con gafas de sol dentro', blurb: 'Treinta stories de un huevo poché.',
    effect: '−0,8 al objetivo de reputación', counter: 'Er Manolo sale en la tele local', counterBlurb: 'Habla diez minutos del Corpus de 1974. Viral.' },
  { id: 'flatWhite', name: 'Flat white de avena 2×1', blurb: '“El café de bar ha muerto, larga vida al flat white”.',
    effect: '−50 % demanda de café', counter: 'Café con cariño', counterBlurb: 'Igual que siempre, pero el camarero sonríe. Desconcierta.' },
  { id: 'mantas', name: 'Terraza con mantitas de cuadros', blurb: 'Estufas de seta y mantas de las de montarlas tú.',
    effect: '−20 % de aforo', counter: 'Ventiladores con agua pulverizá', counterBlurb: 'Fresquito sevillano. Algo moja, nadie se queja.' },
  { id: 'proveedor', name: 'Ha comprado tu proveedor de aceitunas', blurb: 'Integración vertical, lo llaman.',
    effect: '+30 % coste de materia prima', counter: 'Aceitunas de la cuñá de Utrera', counterBlurb: 'Aliñás en casa. Sin factura. Shh.' },
  { id: 'conceptStore', name: 'Concept store enfrente', blurb: 'Vende tazas a 40 € y velas que huelen a “Sevilla”.',
    effect: '−20 % de clientes', counter: 'Tapa gratis con la cortaita', counterBlurb: 'El arma definitiva. Y lo saben.' },
  { id: 'app', name: 'App con gamificación', blurb: 'Puntos, insignias y rachas por pedir brunch. Qué cosa más rara.',
    effect: '−15 % de clientes, −0,4 al objetivo de reputación', counter: 'Tarjeta de sellos de cartón', counterBlurb: 'Diez cafés, uno gratis. Sin descargar ná.' },
];

export const CAMPAIGN_MAP = Object.fromEntries(CAMPAIGNS.map((c) => [c.id, c])) as Record<string, RivalCampaignDef>;

// Mutadores de "Brunchify contraataca" (temporadas NG+). Efectos en engine/mods.ts.
export const MUTATORS: MutatorDef[] = [
  { id: 'ayuntamiento', name: 'Brunchify compra el Ayuntamiento', blurb: 'Aforo un 30 % menos: las licencias de terraza, en el cajón.' },
  { id: 'metro', name: 'Inauguran la línea 3 de Metro', blurb: '(Dicen.) +25 % de clientes. Esta vez, de verdad.' },
  { id: 'algoritmo', name: 'Brunchify tiene algoritmo', blurb: 'Sus campañas duran el doble.' },
  { id: 'calor', name: 'Verano de 48 grados', blurb: 'Se piden un 40 % más de bebidas y un 20 % menos de tapas calientes.' },
  { id: 'inflacion', name: 'Inflación del altramuz', blurb: 'Materia prima +40 %. Precios +15 %.' },
  { id: 'turismo', name: 'Récord de cruceros en el puerto', blurb: 'Clientes +40 %; la reputación sube y baja el doble de rápido.' },
  { id: 'ia', name: 'Brunchify lanza un camarero con IA', blurb: 'Sala (camareros) −25 %. Tus camareros, ofendidísimos.' },
  { id: 'nostalgia', name: 'Ola de nostalgia', blurb: 'Se piden un 50 % más los clásicos: cortaita, café y pringá.' },
];

export const MUTATOR_MAP = Object.fromEntries(MUTATORS.map((m) => [m.id, m])) as Record<string, MutatorDef>;

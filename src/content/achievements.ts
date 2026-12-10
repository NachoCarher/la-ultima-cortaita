import type { AchievementDef } from '../engine/types';
import { CARTA_IDS } from './products';

// Las condiciones viven en engine/unlocks.ts (mismo id). Cada logro da +1 % de ingresos.
export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'primeraCana', name: 'Dos deos de espuma', blurb: 'Tira tu primera cortaita de libro.' },
  { id: 'racha10', name: 'Mano de tirador', blurb: 'Racha de 10 cortaitas de libro.' },
  { id: 'racha25', name: 'El grifo te habla', blurb: 'Racha de 25 cortaitas de libro.' },
  { id: 'racha100', name: 'El grifo es tuyo', blurb: 'Racha de 100 cortaitas de libro, a mano. Cruzcarpo pregunta por ti. La racha llega hasta +30 %.' },
  { id: 'tendinitis', name: 'Tendinitis de tirador', blurb: 'Tira 500 cortaitas a mano.' },
  { id: 'mantequilla', name: 'Manos de mantequilla', blurb: 'Se te caen 25 cortaitas de la barra.' },
  { id: 'cash1k', name: 'La cuenta en tiza', blurb: 'Junta 1.000 € en caja.' },
  { id: 'cash1M', name: 'Millonario de barra', blurb: 'Junta 1 millón en caja.' },
  { id: 'cash1B', name: 'Mil millones sin franquiciar', blurb: 'Junta mil millones en caja.' },
  { id: 'cash1T', name: 'Un billón, con B de barra', blurb: 'Junta un billón (de los españoles) en caja.' },
  { id: 'profit100', name: 'Rentable', blurb: 'Gana 100 €/s de beneficio.' },
  { id: 'profit1M', name: 'OKR cumplío', blurb: 'Gana 1 millón €/s de beneficio.' },
  { id: 'carta10', name: 'Carta de verdad', blurb: '10 productos en la carta a la vez.' },
  { id: 'carta20', name: 'De tó', blurb: `Apunta los ${CARTA_IDS.length} productos en la Libreta.` },
  { id: 'receta100', name: 'Receta de la abuela', blurb: 'Lleva una receta al nivel 100.' },
  { id: 'liberado1', name: 'Primera reconquista', blurb: 'Libera tu primer barrio.' },
  { id: 'liberado6', name: 'Media Sevilla', blurb: 'Libera 6 barrios.' },
  { id: 'liberadoAll', name: 'Sevilla liberada', blurb: 'Libera El Salvador.' },
  { id: 'persiana', name: 'Echa la persiana, Pelayo', blurb: 'Llega al 100 % de cuota en un barrio: Brunchify cierra el local.' },
  { id: 'traspaso1', name: 'Se traspasa por jubilación', blurb: 'Haz tu primer traspaso.' },
  { id: 'traspaso10', name: 'Coleccionista de llaves', blurb: 'Haz 10 traspasos.' },
  { id: 'contra10', name: 'Gabinete de crisis', blurb: 'Contraprograma 10 campañas de Brunchify.' },
  { id: 'aceite', name: 'Aceite de una sola fritura', blurb: 'Cambia el aceite 25 veces.' },
  { id: 'cosecha', name: 'Kilómetro cero de verdad', blurb: 'Cosecha 15 veces en los huertos.' },
  { id: 'paella', name: 'Arroz amarillo', blurb: 'Vende 2.000 paellas. No te sientas orgulloso.' },
  { id: 'sinPaella', name: 'Aquí no se sirve paella', blurb: 'Libera Santa Cruz sin poner nunca paella.' },
  { id: 'manquePierda', name: 'Manque pierda', blurb: 'Pierde un derbi. Forma parte de la vida.' },
  { id: 'reyDerbi', name: 'Rey del derbi', blurb: 'Gana 3 derbis.' },
  { id: 'sinColas', name: 'Ni una cola', blurb: 'Servicio del 100 % con más de 200 clientes/min.' },
  { id: 'habitantes', name: 'Más clientes que habitantes', blurb: 'Atiende a 700.000 clientes en total.' },
  { id: 'criaderas10', name: 'Venencia en mano', blurb: 'Compra 10 niveles de criaderas.' },
  { id: 'madruga', name: 'Toda la Madrugá abierto', blurb: 'Despacha en la noche de la Madrugá en La Macarena.' },
  { id: 'contraataca', name: 'Brunchify contraataca', blurb: 'Empieza una nueva temporada.' },
];

export const ACHIEVEMENT_MAP = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a])) as Record<string, AchievementDef>;

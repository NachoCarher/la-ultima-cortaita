// La Solera: cuánta se cría al traspasar y cuánto multiplica los ingresos.
//
// Cada punto multiplica los ingresos (+SOLERA_POR_PUNTO, compuesto): SOLERA_DECADA puntos son ×10.
// Lo que da un traspaso sale de la «crianza» de la apertura (la raíz cúbica de lo ganado), sumada a la de
// antes: así el poder crece como siempre, pero los puntos crecen despacio y la Solera se cuenta en cientos.
// Traspasar mil veces seguidas con cuatro perras no da nada: lo que cuenta es lo que pesa la apertura.
import type { GameState } from './types';
import { crl, crPer } from './util';

/** Puntos de Solera que multiplican los ingresos por 10. */
export const SOLERA_DECADA = 75;
/** Lo que hay que ganar en una apertura para la primera crianza entera (la raíz cúbica cuenta desde aquí). */
export const SOLERA_DIVISOR = 1_000;
/** Lo que pesa cada unidad de crianza en los ingresos (antes, lo que daba un punto). */
const CRIANZA = 0.02;

/** Multiplicador de ingresos con `total` puntos de Solera criada. */
export const soleraMult = (total: number) => Math.pow(10, total / SOLERA_DECADA);
/** Lo que suma cada punto, compuesto (la UI lo enseña con `pct`). */
export const SOLERA_POR_PUNTO = soleraMult(1) - 1;

/** Crianza acumulada que corresponde a un total de Solera (lo inverso de `totalDeCrianza`). */
export const crianzaDe = (total: number) => (soleraMult(total) - 1) / CRIANZA;
const totalDeCrianza = (crianza: number) => SOLERA_DECADA * Math.log10(1 + CRIANZA * crianza);

const bodegaMult = (s: GameState) => 1 + crPer('bodega') * crl(s, 'bodega');

/** Crianza de la apertura en curso: la raíz cúbica de lo ganado. */
const crianzaApertura = (s: GameState) => Math.cbrt(Math.max(0, s.runEarned) / SOLERA_DIVISOR);

/**
 * Solera que da traspasar ahora (la Bodega en la Cartuja suma su parte a los puntos).
 * Traspasar un barrio liberado cría al menos un punto: abrir en el siguiente siempre se nota.
 */
export function soleraGain(s: GameState): number {
  const puntos = totalDeCrianza(crianzaDe(s.soleraTotal) + crianzaApertura(s)) - s.soleraTotal;
  const gain = Math.max(0, Math.floor(puntos * bodegaMult(s) + 1e-9));
  return s.liberated[s.barrio] ? Math.max(1, gain) : gain;
}

/** Lo que hay que haber ganado en esta apertura para que el traspaso dé `n` puntos de Solera. */
export function earnedForSolera(s: GameState, n: number): number {
  const crianza = crianzaDe(s.soleraTotal + n / bodegaMult(s)) - crianzaDe(s.soleraTotal);
  return SOLERA_DIVISOR * Math.pow(crianza, 3);
}

/** Lo que hay que ganar en la primera apertura para criar el primer punto (sin Bodega). */
export const PRIMERA_SOLERA = SOLERA_DIVISOR * Math.pow(crianzaDe(1), 3);

/** Lo que multiplicaba la Solera antes de la fase 8: cada punto sumaba un 2 %, sin componer. */
export const soleraMultAntigua = (antigua: number) => 1 + CRIANZA * antigua;

/**
 * Cuánto más pesa ahora la Solera, en escala logarítmica: los barrios se recalibraron con la Solera nueva, que
 * al final de la temporada 1 da ×1,9·10⁷ (546 puntos) donde la vieja daba ×11.400 (570.053 puntos). Medido con
 * `npm run ritmo`, perfil oficina, antes y después de la fase 8.
 */
const ESCALA_ANTIGUA = Math.log10(soleraMult(546)) / Math.log10(soleraMultAntigua(570_053));

/**
 * Partidas de antes de la fase 8: la Solera se convierte de forma proporcional al camino de la temporada
 * (en logaritmo, que es como crece), para que quien estaba en El Arenal quede donde estaría con la Solera nueva.
 */
export const soleraDesdeAntigua = (antigua: number) => Math.floor(totalDeCrianza(antigua) * ESCALA_ANTIGUA + 1e-9);

/** Tiempo de apertura sin comprar nada a partir del cual el bar está atascado (en segundos). */
export const ATASCO_SIN_COMPRAR = 3600;
/** Crianza mínima para que un traspaso sin liberar compense, y cuánto respecto a la ya criada: */
export const CRIA_MINIMA = 3;
/** … sin más, si duplica de sobra lo que pesa la que tienes… */
export const CRIA_MUCHO = 1.2;
/** … o, con el bar atascado, si suma algo que se note. */
export const CRIA_ATASCO = 0.1;

/** Crianza que suma traspasar ahora y la que ya pesa la Solera criada (para comparar traspasos). */
export function crianzaGanada(s: GameState, gain = soleraGain(s)) {
  const total = crianzaDe(s.soleraTotal);
  return { cria: crianzaDe(s.soleraTotal + gain) - total, total };
}

/**
 * ¿Merece la pena traspasar ya? 'liberado': el barrio es tuyo; 'mucho': la Solera criada pesa más que
 * la que tienes; 'atasco': llevas un rato sin comprar y traspasar ya se nota.
 * Los umbrales son los mismos con los que traspasa el bot del simulador, con el que está medido el ritmo.
 */
export function traspasoCompensa(s: GameState): 'liberado' | 'mucho' | 'atasco' | null {
  if (s.liberated[s.barrio]) return 'liberado';
  const gain = soleraGain(s);
  if (gain < 1) return null;
  const { cria, total } = crianzaGanada(s, gain);
  if (cria >= Math.max(CRIA_MINIMA, total * CRIA_MUCHO)) return 'mucho';
  if (s.runTime - s.ultimaCompra >= ATASCO_SIN_COMPRAR && cria >= Math.max(CRIA_MINIMA, total * CRIA_ATASCO)) return 'atasco';
  return null;
}

/** Lo que multiplica los ingresos traspasar con `gain` puntos (frente a la Solera que ya tienes). */
export const multTraspaso = (s: GameState, gain = soleraGain(s)) => soleraMult(s.soleraTotal + gain) / soleraMult(s.soleraTotal);

/**
 * Para el consejo de Er Manolo cuando aún no compensa: cuántos puntos hacen falta para que traspasar
 * compense sin estar atascado (el umbral 'mucho' de `traspasoCompensa`), cuánto hay que haber ganado en
 * la apertura para criarlos y cuánto multiplicarían entonces.
 */
export function cuandoCompensa(s: GameState): { puntos: number; ganado: number; falta: number; mult: number } {
  const total = crianzaDe(s.soleraTotal);
  const objetivo = total + Math.max(CRIA_MINIMA, total * CRIA_MUCHO);
  let puntos = Math.max(1, Math.ceil(totalDeCrianza(objetivo) - s.soleraTotal - 1e-9));
  while (crianzaDe(s.soleraTotal + puntos) - total < objetivo - total - 1e-9) puntos++;
  const ganado = earnedForSolera(s, puntos);
  return { puntos, ganado, falta: Math.max(0, ganado - s.runEarned), mult: multTraspaso(s, puntos) };
}

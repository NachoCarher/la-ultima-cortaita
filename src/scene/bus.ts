// Señales entre el grifo y la cámara (solo presentación, no toca el motor).
import type { PersonCfg } from './people';

/** Un cliente de pie en la barra, a la derecha del grifo. `frac`: dónde está, de 0 (grifo) a 1 (punta). */
export interface EnBarra {
  id: number;
  frac: number;
  cfg: PersonCfg;
  regular?: string;
}

export const sceneBus = {
  holding: false,
  fill: 0,
  /** quién está en la barra, según la cámara; `barraAt` dice cuándo se apuntó (si la cámara no está, se queda viejo) */
  barra: [] as EnBarra[],
  barraAt: 0,
  /** a quién va la próxima cortaita que se desliza (id de la escena) */
  destino: null as number | null,
  /** el cliente que se queja (id de la escena), si la cámara le ha puesto cara: las tiradas van a él */
  quejica: null as number | null,
  /** Vera Filter grabando la reseña (id de la escena): las tiradas van a ella */
  vera: null as number | null,
};

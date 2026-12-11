// Que el sonido no canse: cada efecto tiene un hueco mínimo entre dos disparos y hay un tope de voces
// a la vez. Puro (recibe la hora), para poder probarlo.

export interface Limite {
  /** ms mínimos entre dos disparos del mismo efecto */
  hueco: number;
  /** si suena otra cosa hace menos de esto (ms), se calla (los clics, que no pisen lo importante) */
  cedeA?: number;
  /** las de la tirada pasan aunque se llegue al tope de voces */
  prioridad?: boolean;
}

export const MAX_VOCES = 10;

export class Limitador {
  private ultimo = new Map<string, number>();
  private ultimoCualquiera = -Infinity;
  private fines: number[] = [];

  /** ¿Puede sonar `id` a la hora `ahora` (ms) durante `dura` ms? Si puede, lo apunta. */
  pasa(id: string, l: Limite, ahora: number, dura: number): boolean {
    this.fines = this.fines.filter((f) => f > ahora);
    if (ahora - (this.ultimo.get(id) ?? -Infinity) < l.hueco) return false;
    if (l.cedeA !== undefined && ahora - this.ultimoCualquiera < l.cedeA) return false;
    if (!l.prioridad && this.fines.length >= MAX_VOCES) return false;
    this.ultimo.set(id, ahora);
    this.ultimoCualquiera = ahora;
    this.fines.push(ahora + dura);
    return true;
  }
}

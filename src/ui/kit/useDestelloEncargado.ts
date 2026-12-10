import { useRef } from 'react';
import { useGameEvent } from '../../store/useGame';
import { pulse } from './fx';

/**
 * Destello de la fila cuando el Encargado compra lo suyo (mejora, receta o producto nuevo),
 * igual que cuando compras tú: así se ve que está trabajando. Devuelve la ref de la fila.
 */
export function useDestelloEncargado<T extends HTMLElement>(id: string) {
  const ref = useRef<T>(null);
  useGameEvent(
    (e) => {
      if (e.type === 'autobuy' && e.id.split('+').includes(id)) pulse(ref.current, 'row-flash');
    },
    [id],
  );
  return ref;
}

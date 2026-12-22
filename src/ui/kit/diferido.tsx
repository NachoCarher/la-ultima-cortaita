// Trozos del juego que no se ven al entrar: van en ficheros aparte y se traen cuando hacen falta,
// o antes, en cuanto el navegador está desocupado (así cambiar de pestaña sigue siendo inmediato).
import { useEffect, useState, type ComponentType } from 'react';
import { game } from '../../store/game';
import { PressButton } from './PressButton';

const pendientes: (() => Promise<unknown>)[] = [];

/** Componente que se descarga aparte. Si ya está descargado se pinta al momento, sin parpadeo. */
export function diferido<P extends object>(traer: () => Promise<ComponentType<P>>): ComponentType<P> {
  let listo: ComponentType<P> | null = null;
  const cargar = () =>
    traer().then((c) => {
      listo = c;
    });
  pendientes.push(cargar);

  return function Diferido(props: P) {
    const [, repintar] = useState(0);
    const [fallo, setFallo] = useState(false);
    useEffect(() => {
      if (listo) return;
      let vivo = true;
      cargar().then(
        () => vivo && repintar((n) => n + 1),
        () => vivo && setFallo(true),
      );
      return () => {
        vivo = false;
      };
    }, []);
    const C = listo;
    if (C) return <C {...props} />;
    if (!fallo) return null;
    return (
      <div role="alert" className="card flex flex-wrap items-center gap-3 p-3 text-[12.5px] text-ink-2">
        <span className="min-w-0 flex-1">Esto no ha llegado del almacén. Mira si tienes conexión.</span>
        <PressButton
          variant="gold"
          onPress={() => {
            game.save();
            location.reload();
          }}
        >
          Recargar
        </PressButton>
      </div>
    );
  };
}

/** Trae lo diferido de uno en uno, con la página ya cargada y en ratos muertos. Devuelve cómo pararlo. */
export function precargar() {
  let parado = false;
  const libre = (f: () => void) => ('requestIdleCallback' in window ? window.requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 300));
  const cola = [...pendientes];
  const siguiente = () => {
    const f = parado ? undefined : cola.shift();
    // si falla (sin red), ya lo pedirá quien lo necesite
    if (f) libre(() => void f().catch(() => {}).then(siguiente));
  };
  if (document.readyState === 'complete') siguiente();
  else window.addEventListener('load', siguiente, { once: true });
  return () => {
    parado = true;
    window.removeEventListener('load', siguiente);
  };
}

// Banco de sonidos (panel ?debug): cada efecto a un toque, para afinarlos de oído. Suena aunque el sonido
// del juego esté apagado; no toca las preferencias del jugador.
import { useState } from 'react';
import { NOTAS_VUELTA } from '../audio/escala';
import { barra, efecto, grifo, nota, type Efecto } from '../audio/sintes';
import { FILL_TIME, SLIDE_TIME } from '../engine/pour';

const EFECTOS: [Efecto, string][] = [
  ['llega', 'Llega al cliente'],
  ['propina', 'Propina'],
  ['rota', 'Vaso roto'],
  ['compra', 'Compra'],
  ['salto', 'Salto ×2'],
  ['clic', 'Clic'],
  ['nope', 'No se puede'],
  ['ole', 'Rasgueo'],
];

/** Abre el grifo de mentira el tiempo de llenar el vaso (o lo corre por la barra). */
function bucleDePrueba(cual: 'grifo' | 'barra') {
  const b = cual === 'grifo' ? grifo(true) : barra(true);
  const dura = (cual === 'grifo' ? FILL_TIME : SLIDE_TIME) * 1000;
  const t0 = performance.now();
  const paso = () => {
    const x = (performance.now() - t0) / dura;
    if (x >= 1) return b.parar();
    b.mover(cual === 'grifo' ? x : 1 - x);
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

export function BancoSonidos() {
  const [abierto, setAbierto] = useState(false);
  const [racha, setRacha] = useState(0);
  const boton = 'rounded-[4px] border border-line bg-surface-2 px-1.5 py-1 text-[11px] text-ink-2 hover:border-line-2';

  const rachaEntera = () => {
    for (let i = 1; i <= NOTAS_VUELTA; i++) setTimeout(() => nota('perfecta', i, true), (i - 1) * 380);
  };

  return (
    <div className="mt-2 border-t border-line pt-2">
      <button onClick={() => setAbierto((x) => !x)} className="pixel text-[11px] text-gold">
        {abierto ? '▾' : '▸'} Banco de sonidos
      </button>
      {abierto && (
        <div className="mt-1.5 space-y-1.5">
          <div className="flex flex-wrap gap-1">
            <button className={boton} onClick={() => bucleDePrueba('grifo')}>Grifo</button>
            <button className={boton} onClick={() => bucleDePrueba('barra')}>Barra</button>
            <button
              className={boton}
              onClick={() => {
                const n = racha + 1;
                setRacha(n);
                nota('perfecta', n, true);
              }}
            >
              De libro (racha {racha + 1})
            </button>
            <button className={boton} onClick={() => nota('buena', racha, true)}>Buena</button>
            <button className={boton} onClick={() => nota('corta', 0, true)}>Corta</button>
            <button className={boton} onClick={rachaEntera}>Racha entera</button>
            <button className={boton} onClick={() => setRacha(0)}>Racha a 0</button>
          </div>
          <div className="flex flex-wrap gap-1">
            {EFECTOS.map(([id, txt]) => (
              <button key={id} className={boton} onClick={() => efecto(id, true)}>
                {txt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

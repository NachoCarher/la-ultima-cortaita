// El fondo sonoro del bar (música y ambiente): lee cómo va el bar y se lo pasa al audio. No pinta nada.
// Con el sonido apagado, ponerEscena no crea ni descarga nada.
import { useEffect } from 'react';
import { ponerEscena } from '../../audio/ambiente';
import { escenaDe } from '../../audio/escena';
import { useAudioPrefs } from '../../audio/prefs';
import { barAbierto } from '../../engine/economy';
import { useGame } from '../../store/useGame';

export function FondoSonoro() {
  const g = useGame();
  const p = useAudioPrefs();
  const e = escenaDe({ franja: g.cal.franja, cuota: g.state.share, campana: g.state.rival.active !== null, abierto: barAbierto(g.state) });
  // la escena cambia pocas veces (franja, campaña, cuota en pasos de 5 %): solo entonces se toca el audio
  const clave = `${e.pista}|${e.murmullo}|${e.gentio}|${e.cafe}|${p.sonido}`;
  useEffect(() => {
    ponerEscena(p.sonido ? e : null);
  }, [clave]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => ponerEscena(null), []);
  return null;
}

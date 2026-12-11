# Créditos de las muestras de audio

Todas las muestras son **CC0 1.0** (dominio público, <https://creativecommons.org/publicdomain/zero/1.0/>): se pueden copiar, modificar y usar, también con fines comerciales, sin pedir permiso ni citar. Aun así, se dejan aquí apuntadas con su origen, por agradecimiento y para poder auditarlas.

Son las vistas previas MP3 (128 kbps) que sirve Freesound, sin recodificar, salvo `vaso.mp3`: de una grabación de 50 s solo se guardan dos deslizamientos (recortados con ffmpeg, con fundidos de entrada y salida, en mono a 128 kbps). Los recortes y volúmenes se hacen en el código (`TRAMOS` en [src/audio/muestras.ts](../../src/audio/muestras.ts)). La licencia se comprobó en la página de cada sonido el 2026-12-11.

| Archivo | Sonido original | Autor | Licencia | SHA-256 |
|---|---|---|---|---|
| `grifo.mp3` | [Pouring a Beer from the Tap](https://freesound.org/people/zembacraftworks/sounds/428334/) (Freesound #428334) | zembacraftworks | CC0 1.0 | `817483c167cf3cd29b222efc8cc109f08dab8531df2a4810d1731660126fb07c` |
| `vaso.mp3` | [Glass_On_Bar.aif](https://freesound.org/people/bhweber/sounds/148169/) (Freesound #148169), dos pasadas recortadas (9,95–11,85 s y 46,75–48,55 s), mono | bhweber | CC0 1.0 | `4123adfb31248626b151c2090551517c1a45961db9293cc5092e17f65faab6e5` |
| `remate.mp3` | [remate_soleá.wav](https://freesound.org/people/miguelgc96/sounds/447805/) (Freesound #447805) | miguelgc96 | CC0 1.0 | `9dbcac06ee3476eb5b1f7cf4a51607993302aca2dc2316c437f62182a9b09f7e` |

Para añadir una muestra: que sea CC0 (comprobado en su página, no en el buscador), apúntala en esta tabla con su huella y en `ARCHIVOS` de `muestras.ts`. El test `audio.test.ts` falla si falta alguna.

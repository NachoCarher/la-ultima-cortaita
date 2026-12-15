# Créditos de las muestras de audio

Todas las muestras de esta carpeta son **CC0 1.0** (dominio público, <https://creativecommons.org/publicdomain/zero/1.0/>): se pueden copiar, modificar y usar, también con fines comerciales, sin pedir permiso ni citar. Aun así, se dejan aquí apuntadas con su origen, por agradecimiento y para poder auditarlas.

`grifo.mp3` y `remate.mp3` son las vistas previas MP3 (128 kbps) que sirve Freesound, sin recodificar. `vaso.mp3`: de una grabación de 50 s solo se guardan dos deslizamientos (recortados con ffmpeg, con fundidos de entrada y salida, en mono a 128 kbps). Las demás las hace `npm run audio` ([scripts/audio.ts](../../scripts/audio.ts)) a partir de las vistas previas: recorta, iguala el volumen, hace los bucles sin costura y las pasa a MP3 mono. Los recortes y volúmenes finos se hacen en el código (`TRAMOS` en [src/audio/muestras.ts](../../src/audio/muestras.ts)). La licencia se comprobó en la página de cada sonido: las tres primeras el 2026-12-11; las demás, el 2026-12-12.

| Archivo | Sonido original | Autor | Licencia | SHA-256 |
|---|---|---|---|---|
| `grifo.mp3` | [Pouring a Beer from the Tap](https://freesound.org/people/zembacraftworks/sounds/428334/) (Freesound #428334) | zembacraftworks | CC0 1.0 | `817483c167cf3cd29b222efc8cc109f08dab8531df2a4810d1731660126fb07c` |
| `vaso.mp3` | [Glass_On_Bar.aif](https://freesound.org/people/bhweber/sounds/148169/) (Freesound #148169), dos pasadas recortadas (9,95–11,85 s y 46,75–48,55 s), mono | bhweber | CC0 1.0 | `4123adfb31248626b151c2090551517c1a45961db9293cc5092e17f65faab6e5` |
| `cristal.mp3` | [Breaking Glass 2](https://freesound.org/people/Bricklover/sounds/560767/) (Freesound #560767) y [Breaking Glass 3](https://freesound.org/people/Bricklover/sounds/560768/) (#560768), una detrás de otra | Bricklover | CC0 1.0 | `10ea7bb41c7b2e3dbd4c2977f9a7a07f9cbad2d0e64d10e58031a22ee33b9a0f` |
| `manana.mp3` | [spoon_cup_stiring.wav](https://freesound.org/people/estupe/sounds/186346/) (Freesound #186346), entera, y [Coffee Espresso Machine Wave 44100hz.wav](https://freesound.org/people/Cafezz/sounds/333948/) (#333948), de 8,4 a 21,6 s | estupe y Cafezz | CC0 1.0 | `2c3832a7e1213a9acf4cc620b18bc6feae2acd22c63de12ad27d8c0f76aa4b76` |
| `murmullo.mp3` | [Ambiente bar Bizietes viernes hora del almuerzo .wav](https://freesound.org/people/Juan.Solo/sounds/461062/) (Freesound #461062), de 20 a 83 s, en bucle de 60 s | Juan.Solo | CC0 1.0 | `ff3e8c4d4daf5628252598f87e8930f6724491d29ec7d3d9ff00287d67867c5a` |
| `gentio.mp3` | [crowd ext medium close active walla spanish restaurant Madrid, Spain.flac](https://freesound.org/people/kyles/sounds/450646/) (Freesound #450646), de 95 a 158 s, en bucle de 60 s | kyles | CC0 1.0 | `2801770fb9ae3789b01737dcb26bea4a40fe4961d07e8b1b21ef36415d3f6016` |
| `remate.mp3` | [remate_soleá.wav](https://freesound.org/people/miguelgc96/sounds/447805/) (Freesound #447805) | miguelgc96 | CC0 1.0 | `9dbcac06ee3476eb5b1f7cf4a51607993302aca2dc2316c437f62182a9b09f7e` |

Para añadir una muestra: que sea CC0 (comprobado en su página, no en el buscador), apúntala en esta tabla con su huella y en `ARCHIVOS` de `muestras.ts`. El test `audio.test.ts` falla si falta alguna.

## Música (`musica/`)

**No es CC0 ni va bajo la licencia MIT del repositorio.** Son tres pistas instrumentales generadas para el juego con el **plan gratuito** de [Suno](https://suno.com) el 2026-12-11, con los prompts de estilo de abajo (sin nombres de artistas). Según la ayuda de Suno («Does Suno own the music I make?» y «What rights do I have with the free plan?», consultadas el 2026-12-11):

- las canciones del plan gratuito **son de Suno**, no del autor del juego;
- solo se pueden usar en proyectos personales que no ganen dinero, sin monetizarlas de ninguna forma;
- suscribirse después **no** da derechos sobre las pistas ya hechas.

Este juego es gratis, no tiene anuncios ni donaciones y no se monetiza. Si eso cambia, estas pistas tienen que salir antes, o generarse de nuevo con un plan de pago. No copies estas pistas a otro proyecto ni las reutilices fuera del juego.

`npm run audio` les quita el silencio del final y la carátula, iguala el volumen (−18 LUFS) y las pasa a MP3 estéreo de 96 kbps.

| Archivo | Pista | Cuándo suena | Origen | SHA-256 |
|---|---|---|---|---|
| `musica/barra.mp3` | «Barra» (rumba flamenca instrumental, 112 BPM) | Mediodía, tarde y noche | Suno (plan gratuito) | `7cdb80787a0fa10f3c48bdf7d16759d3c2ff719989bd371bedbf1e0c7ab19df9` |
| `musica/manana.mp3` | «Mañana de café» (tanguillo lento instrumental) | Desayuno | Suno (plan gratuito) | `b6d54640811c5e14f5cdb7e11b501f3277e74487a8a9e33a3c81cb45bc983364` |
| `musica/brunchify.mp3` | «Brunchify» (parodia de sintonía corporativa) | Mientras dura una campaña de Brunchify | Suno (plan gratuito) | `be798e7a732114f28d3b94ead88567da792c1ef3e70d60c8324ed4963ec04c8c` |

Para cambiar una pista: deja la nueva en `.audio-fuentes/musica/` con el mismo nombre, ejecuta `npm run audio` y actualiza su huella aquí. El test `audio.test.ts` falla si falta alguna.

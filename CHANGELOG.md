# Registro de versiones

Lo que cambia en cada versión de *La Última Cortaita* (TabernaOS). La versión vive en `package.json` y el juego la enseña bajo el título del menú y en Ajustes («Novedades», en [src/content/novedades.ts](src/content/novedades.ts)).

**Numeración `1.x.y`:**
- el segundo número sube con contenido o sistemas nuevos;
- el tercero, con arreglos, textos y ajustes de balance;
- el 2.0 se guarda para un salto grande.

## [1.19.1] · 2026-12-22

- **Accesibilidad de todo el juego** (PR #70). Decidido con `/grill-me` el 22 de diciembre. Auditado con axe en todas las pestañas y partidas de prueba, a 390, 900 y 1350 px.
  - **Contraste:** `ink-3`, `ink-4`, `olive`, `gold-2` y `bad` se aclaran hasta 4,5:1 sobre todos los fondos; la pizarra gana sus propios `olive`, `gold-2` y `bad`, y en la comanda se oscurecen `ink-4` y `beer`. Lo vigila `tests/engine/contraste.test.ts`. Lo que aún no te puedes permitir y lo que está fuera de temporada ya no se apagan bajando la opacidad (el texto dejaba de leerse).
  - **Zona de toque:** clase `.toque`, 44 px con el dedo aunque el botón se vea más pequeño; 24 px como mínimo con ratón.
  - **Estructura:** los títulos de las tarjetas pasan a `h2`; nombres accesibles que coinciden con lo que se ve; `aria-pressed` y `aria-current` donde tocan; el informe de cierre, el final y la persiana reciben el foco al abrirse (`useFocoDentro`).
- **Arranque más ligero:** las pestañas que no se ven al entrar, el final y la persiana van en ficheros aparte y se traen en ratos muertos (`diferido.tsx`). Cada sprite es un trazo por color en vez de un `<rect>` por tramo, solo se cargan las fuentes latinas, el primer pintado se reparte (`startTransition`) y Er Manolo sale con la página.
- **Aviso falso de versión nueva:** en la primera visita, `clients.claim()` dispara `controllerchange` y se tomaba por una actualización. Test en `tests/engine/pwa.test.ts`. Además, esa primera descarga para jugar sin conexión espera a que la página haya cargado.
- **Al compartir el enlace** sale una tarjeta con la escena del bar, y la página tiene descripción para los buscadores.

## [1.19.0] · 2026-12-16

- **Los huertos de Miraflores se explican y avisan** (#61, PR #69). Decidido con `/grilling` el 16 de diciembre. El efecto en la economía no cambia (el ritmo sale igual: oficina, El Salvador el día 38,00; casual, el 86,75).
  - **«Del huerto del bar» en vez de «Km 0»:** no se entendía. Lo recogido es «del huerto del bar» durante 2 jornadas en la tarjeta, el aviso, el blurb del barrio y Er Manolo; el chiste del kilómetro cero se queda en el blurb y en Manolo. El logro «Kilómetro cero de verdad» pasa a «Del huerto a la barra». Por dentro sigue siendo `km0Until`.
  - **Cifras del motor:** la constante `HUERTO` (`content/barrios.ts`: 2 jornadas, +30 % de demanda, +25 % de precio, +0,15 ★ por cultivo) la leen `twistMods`, `harvestCrop` y los textos. `huertoEfecto(s)` da los valores a la intensidad del giro (a la mitad en El Salvador).
  - **Tarjeta «Huertos del parque»:** una línea arriba con lo que da cada cosecha; cada cultivo dice «Del huerto del bar · tiempo que le queda» además de sus tapas; abajo, cuánto tarda en crecer.
  - **Aviso de cosecha lista:** evento nuevo `cosechaLista` (en `twistTick`), una vez por cultivo y cosecha, con los que maduran a la vez juntos (campo nuevo `twist.cosechaAvisada`, que se borra al plantar y al recoger). Aviso verde de 30 s, «Cosecha lista: papas y pimientos», con el botón «Recoger y replantar» (`g.recogerYReplantar`). Se cierra solo si recoges en la pestaña. No suena. Con el abuelo del huerto no hay aviso, y lo que madura con el juego cerrado no avisa al volver.
  - **Pestaña Barrio:** punto dorado que parpadea con cosecha lista y verde con un huerto vacío; nada con el abuelo.
  - **Er Manolo** presenta los huertos al llegar a Miraflores: charla de dos pasos con foco sobre la tarjeta (`huertos` en `charlas.ts`), una vez por partida y sin el abuelo.
  - **Partida de prueba** `?fixture=miraflores`: dos cultivos para recoger, uno creciendo y otro vacío.

## [1.18.0] · 2026-12-16

- **Avisos a la vista y contracampaña desde el aviso** (#53). Decidido con `/grilling` el 16 de diciembre.
  - **Dónde salen:** en PC (≥768 px), abajo a la derecha como antes, en una pila de 340 px con 3 avisos a la vez. Entran deslizando desde la derecha con un rebote y lanzan dos ondas de su color (`entradaAviso` en `fx.ts`, nada con movimiento reducido). En el móvil van arriba, bajo los KPI y a todo el ancho (la posición se mide sobre `[data-avisos-ancla]`), con tope de alto para no bajar hasta la barra de pestañas ni el grifo. Se ve uno, o la campaña fija y el siguiente; los que esperan asoman por debajo y el de delante se cierra deslizándolo hacia un lado. Ahí los avisos de la app (versión nueva, instalar, sonido, la Solera trasegada) van en la misma pila; en PC siguen arriba.
  - **Cuánto duran:** siguen siendo 30 s (`TOAST_MS`), pero el reloj se para con el ratón encima, con el dedo pulsando y con la pestaña oculta. Solo corre en los que se ven, y la pausa se suelta si el aviso sale de la vista.
  - **Contraste y tonos:** tarjeta propia (`.aviso`) más clara que el fondo y tintada con el color del tono (`--aviso-c`), con el borde de ese color, una franja de 4 px, un anillo oscuro y un halo. El texto pasa a `ink-2`. Lo malo es rojo y lleva el título en rojo. La queja y Vera usan la misma tarjeta. Antes los tonos casi no se distinguían porque `.card`, al estar fuera de las capas de Tailwind, pisaba las utilidades `border-*`.
  - **Campaña de Brunchify:** el aviso lleva el botón de contraprogramar con su coste en vivo (`counterCost`, el mismo `g.counterRival()` que la tarjeta) y se queda fijo, delante de los demás, hasta que se contraprograma (aquí o en la tarjeta) o se acaba. La × lo quita.
  - **Eventos nuevos en `rival.ts`:** `rivalContra` (`quien`: jugador o gabinete) al contraprogramar, y `rivalCaja` cuando no llegaba la caja al lanzarse la campaña y ahora sí, una sola vez por campaña (campo nuevo `rival.cajaAvisada`; las partidas de antes cargan sin aviso pendiente). El Gabinete de prensa sigue intentándolo solo al empezar. `rivalEnd` lleva `cierre` cuando la campaña acaba porque Brunchify echa la persiana.
  - **Avisos nuevos:** «Ya te llega para contraprogramar» (sustituye al de la campaña si seguía en pantalla y brilla, o vuelve a salir si lo cerraste); «El Gabinete de prensa contraprograma…», en oliva; y «Se acaba…», en gris, solo si no la contraprogramaste. Si la contraprogramas tú, el aviso se cierra sin sacar otro.
  - **Sonido:** el «¡olé!» suena al contraprogramar, a mano o con el Gabinete (`rivalContra` en `hitos.ts`), y ya no al acabar la campaña. Si el Gabinete la contraprograma al lanzarse, no suena la sintonía de Brunchify. Lo demás no suena.
  - **Pestaña:** «(!) La Última Cortaita» mientras haya una campaña sin contraprogramar.
  - Sin historial de avisos (la campanita), por ahora.

## [1.17.1] · 2026-12-16

- **Sonido al traspasar y al comprar con Solera** (#60).
  - El traspaso (y «Brunchify contraataca», que lanza el mismo evento) tiene un hito propio en `hitos.ts`, `traspaso`, con la prioridad más alta: la persiana metálica que baja, con lamas que traquetean cada vez más deprisa y el golpe contra el suelo, un respiro y la cadencia andaluza entera. Liberar un barrio se queda con la fanfarria. Sigue sonando cuando sale el aviso, como los demás hitos.
  - Con la persiana, el ambiente y la música caen casi a silencio (`callarFondo` en `motor.ts`) y vuelven despacio con el bar nuevo, para que el cambio de barrio no suene a corte. La vibración es la de la fanfarria.
  - Comprar una criadera suena a brindis, dos copas finas con el tono un poco distinto cada vez (`efecto('brindis')`), y ya no a caja registradora. Si con esa compra la criadera llega a su nivel máximo, suena además el arpegio de campanillas (`criaderaLlena`). No vibra, como las demás compras.
  - Todo sintetizado y en el banco de sonidos de `?debug`.

## [1.17.0] · 2026-12-15

- **La racha es de quien tira** (#57, #58; PR #64).
  - `pour.streak` solo cambia con tiradas a mano. El grifo automático cobra lo suyo, pero no suma racha ni bonus y tampoco la corta.
  - `aMano` se une a `streak`, y el récord con el automático (`stats.bestStreak`) desaparece. La migración v7 → v8 (`SAVE_VERSION` 8) conserva la racha a mano.
  - Los logros «Mano de tirador» (10) y «El grifo te habla» (25), y El cuñao, pasan a contar `mejorRachaAMano`. Quien ya los tiene los conserva.
  - Un vaso roto corta la racha a 0 (antes la dejaba a la mitad). Frenarlo antes del cliente no la corta.
  - El chip de la racha salta al subir y tiembla en rojo un segundo al romperse (`racha-sube`/`racha-rota`, con `scale` y `rotate` para no pisar el centrado de la chapita en móvil).
  - Textos de la racha en el grifo, Ajustes y Datos.
- **Recalibrado de Brunchify** (`rival` de barrios.ts). Con la racha solo a mano, el grifo automático con «El tirador del abuelo» ya no mantiene gratis el bonus al tope, y El Salvador se iba del día 39 al 51 (oficina) y del 85 al 128 (casual). Medido por separado, «solo a mano» ponía casi todo (50 · 116) y «vaso roto a 0» menos (38 · 95). Brunchify factura menos en La Macarena (÷2), Alameda (÷2), de Santa Cruz a El Arenal (÷5), Cartuja (÷8) y El Salvador (÷10).
  - `npm run ritmo`, antes → después: oficina, El Salvador día 39,00 → 38,00, hueco máximo 2,3 h → 2,3 h; casual, día 84,75 → 86,75, hueco 2,0 h → 2,0 h, primer traspaso 25 → 40 min.

## [1.16.1] · 2026-12-15

- **Fuera marcas reales** (#59, PR #63). Los clubes del derbi pasan a ser «los verdiblancos» y «los rojiblancos». También desaparecen sus himnos, sus estadios y sus siglas en frases, pistas y parroquianos. «La del Sevici» pasa a ser «La de la bici», con la del Ayuntamiento. Las mantas de la campaña de Brunchify ya no son de Ikea. Los ids internos (`betis`, `sevilla`, `sevici`) no cambian, así que las partidas no necesitan migración. Cruzcarpo y la calle Betis se quedan.

## [1.16.0] · 2026-12-12

- **Hitos, vibración y mezcla** (fase 12c). Con esto se cierra la fase del sonido, a falta de probarla en un iPhone y un Android.
  - **Hitos con sonido**, todo sintetizado:
    - Liberar un barrio, echar la persiana a Brunchify, traspasar y el final suenan con una fanfarria flamenca: seis palmas por bulerías y la cadencia andaluza entera (La m → Sol → Fa → Mi), rematada con el remate por soleá grabado.
    - Logros, parroquianos nuevos, ganar las cinco estrellas y reconquistar un barrio suenan con un arpegio de campanillas en Mi mayor.
    - Una campaña nueva de Brunchify, o un barrio que empieza a perderse, suena con su sintonía: un «ding-dong-ding» corporativo, frío y sin alma.
    - Contrarrestar una campaña o ganar el derbi suena con un ¡olé! de palmas y el remate.
  - Los hitos suenan **cuando sale su aviso**, así que esperan, como el aviso, a que acabe la tirada o el tutorial. Si caen varios en 1,5 s (al volver de estar fuera, al traspasar) suena solo el más importante. Lo automático sigue callado: las compras del Encargado, los saltos de producto que no compras tú, las jornadas y las secciones nuevas.
  - **Mezcla**: mientras suena un hito, el ambiente y la música bajan unos 8 dB y vuelven poco a poco.
  - **Vibración** en Android (`navigator.vibrate`; Safari en el iPhone no la tiene): un toque al clavarla, al llevarse propina y al romper un vaso, y en los hitos, con un patrón para cada uno de menos de 0,3 s. Tiene su interruptor en Ajustes y viene encendida aunque el sonido esté apagado, porque no se oye. Con `prefers-reduced-motion` no vibra. Va en `luc.audio`, como el resto de las preferencias de sonido.
  - El banco de sonidos de `?debug` deja oír los cuatro hitos y probar cada vibración.

## [1.15.0] · 2026-12-12

- **Ambiente y música** (fase 12b). Con el sonido encendido, el bar tiene fondo. Cada parte tiene su volumen en Ajustes (Efectos, Ambiente y Música) y solo se descarga si está puesta.
  - **Ambiente**: el murmullo de la barra, más alto a mediodía y por la noche que en el desayuno y la tarde, y un gentío de terraza que crece con la cuota del barrio (nada por debajo del 10 %, entero desde el 70 %). En el desayuno, cada 10–25 s, la cucharilla en la taza o la cafetera sacando un café, a un lado u otro de la barra. Antes de la primera cortaita el bar suena casi vacío. Son bucles de un minuto sin costura, hechos con `npm run audio` a partir de grabaciones CC0 de Freesound: un bar de Huesca a la hora del almuerzo (Juan.Solo), una terraza de Madrid (kyles), una cucharilla (estupe) y una cafetera (Cafezz).
  - **Música**: tres pistas instrumentales hechas con Suno para el juego. «Mañana de café» (tanguillo lento) suena en el desayuno, «Barra» (rumba flamenca) el resto del día y «Brunchify» (una sintonía corporativa que acaba en palmas) mientras dura una campaña del rival. Al cambiar de pista, una se funde con la otra en 3 s. La música no pasa por el compresor de los efectos y no va bajo la licencia MIT: los términos están en `public/audio/CREDITOS.md`.
  - **El vaso roto, grabado**: dos roturas CC0 (Bricklover) que se alternan, más el golpe y la cerveza al suelo sintetizados. La síntesis de antes queda de respaldo mientras llega la muestra.
  - Las muestras de los efectos se siguen pidiendo al encender el sonido. Las del ambiente (unos 1,1 MB) y cada pista de música (de 0,4 a 2,5 MB) se piden cuando van a sonar. Ninguna va en la precarga del service worker, que las guarda la primera vez para jugar sin conexión. Las preferencias de antes ganan los volúmenes de fábrica (ambiente 50 %, música 40 %).
  - `npm run audio` (necesita ffmpeg) baja las vistas previas de Freesound a `.audio-fuentes/`, recorta, iguala el volumen y hace los bucles. La música se deja a mano en `.audio-fuentes/musica/`.
  - El banco de sonidos de `?debug` deja oír el fondo de la mañana, el mediodía, la noche y Brunchify.

## [1.14.0] · 2026-12-11

- **Sonido** (fase 12a), sintetizado con Web Audio y sin dependencias. Sale de fábrica **callado**: se enciende en la chapita del altavoz (junto a «Nivel»), en Ajustes o cuando Er Manolo lo ofrece tras la primera cortaita fuera del tutorial (una sola vez por aparato).
  - La tirada suena entera: la cerveza cae con su chorro, sus burbujas (sintetizadas una a una) y el gas de la espuma, y la resonancia del vaso sube de tono a medida que se llena. El vaso roza el mármol con grano, retumbe y tintineos mientras corre, y al final suena el golpe en la barra, las monedas de la propina o los cristales.
  - La racha es una escala: cada cortaita de libro seguida sube una nota del frigio de Mi en una guitarra de nailon (Karplus-Strong), con caja de resonancia y sala, y al cerrar cada octava suena un rasgueo en abanico (cuatro dedos y golpe) de Mi mayor. Al encender el sonido, el remate de la cadencia andaluza: Fa → Mi. Las buenas repiten nota; las cortas y pasadas desafinan.
  - Compras a mano con caja registradora (tono variado), salto ×2 con arpegio, clic de madera en botones y pestañas. Lo automático (Encargado, Tirador, jornadas) no suena.
  - Las preferencias van en `luc.audio`, fuera de la partida: no viajan con el código LUC1. Se calla al ocultar la pestaña y en Safari respeta el botón de silencio (`audioSession` en «ambient»).
  - Tres muestras grabadas **CC0** de Freesound (unos 320 KB), que se bajan solo con el sonido encendido, en el primer toque (fuera de la precarga del service worker, que las guarda al pedirlas): el grifo de cerveza de zembacraftworks (palanca, chorro y gotas), una pinta deslizándose por la barra de bhweber (dos pasadas recortadas, que se apagan con la velocidad) y el remate por soleá en Mi de miguelgc96 (al encender el sonido y en el rasgueo de cada octava). La síntesis queda de capa y de respaldo mientras llegan. Origen, licencia y huella en `public/audio/CREDITOS.md`; un test exige que cada archivo esté ahí.
  - Banco de sonidos en el panel `?debug`.

## [1.13.0] · 2026-12-10

- «Lunch en mi barrio»: Vera Filter entra a grabar, de media una vez por jornada con el bar a la vista, y espera su cortaita 30 s.
  - De libro da 5 ★ y +25 % de clientes; buena, 4 ★ y +10 %; corta, pasada o rota, 1 ★ y −0,15 de reputación. Todo dura 4 min.
  - Si no le llega, se va sin reseñar y no pasa nada.
  - Nunca coincide con una queja; ni el Encargado ni el simulador la atienden.
- Vera lleva en la visita un sprite propio (`influencerSelfie`): camiseta verde y palo selfie en diagonal con aro de luz, en un lienzo más grande que los 16×24. De parroquiana normal sigue sin palo.
- La reseña sale en un aviso, en la tirada (con sus estrellas) y abre el teletipo mientras dura.

## [1.12.0] · 2026-12-10

- La mejor racha de cortaitas de libro se guarda de por vida. Al romperse una que pasa un peldaño nuevo (10, 25, 50, 75, 100 y después cada 50), un aviso ofrece compartirla con su tarjeta, «Racha de libro ×N».
- Logro nuevo, «El grifo es tuyo»: 100 de libro seguidas. Además del +1 % de ingresos, sube el tope de la racha de +25 % a +30 %.
- La cuenta de logros de la Libreta ya no está escrita a mano.
- Bloque H del plan apuntado, con el informe de tendencias del 10 de diciembre.

## [1.11.0] · 2026-12-10 (#49, #50, #51)

- El Encargado sale con todas las órdenes marcadas al contratarlo. Se ve lo que compra y para qué ahorra, y lleva un historial del barrio que se vacía al traspasar.
- Al cliente que se queja se le atiende tirándole una cortaita que le llegue. Cuando se le pasa el berrinche, cambia el «!» por un corazón.
- Los clientes atendidos y los que se van sin servir suman ya los que llegan.

## [1.10.0] · 2026-12-09 (#46, #47, #48) · Fama

- Categoría Fama en Mejoras: Limpieza, Reseñas, Trato de la casa y Refuerzos de mediodía y de noche.
- La Carta da fama: especialidad de la casa y variedad.
- Empujones: «Invita la casa» y clientes que se quejan.

## [1.9.0] · 2026-12-09 (#44, #45) · Bloques E y F

- Manolo en Triana, aceite a granel más barato y el premio de las cinco estrellas.
- El tutorial deja de bloquear, vuelve la Tostá y el cuello de botella se enseña comprando.

## [1.8.0] · 2026-12-09 (#40, #42) · Bloques C y D

- Er Manolo explica el Encargado y cuándo traspasar. El tutorial es más claro y sin la espera de la Tostá.
- Estadísticas, el año en el calendario, defender el barrio liberado y la persiana de Brunchify al 100 %.

## [1.7.0] · 2026-12-09 (#36, #37) · Bloques A y B

- Los avisos esperan a que acabe la tirada y duran 30 s. Se ve la temporada antes de comprar y la etapa de cada mejora, y hay aviso de fallos.
- La partida empieza con 0 € y nadie paga hasta la primera cortaita. Tutorial por partes, con el objetivo del 51 %, y el evento «Noche de derbi».

## [1.6.1] · 2026-12-09 (#14, #34)

- Limpieza del repo.
- La barra de carga de la cocina va arriba, encima de la freidora.

## [1.6.0] · 2026-12-07 (#11, #12, #13) · Fases 9, 9b y 10

- Pensado para móviles pequeños (iPhone 13 con las barras de Safari).
- El grifo pasa al centro de la barra de pestañas en móvil.
- Tirar y deslizar: la cortaita se frena delante del cliente para la propina; si te pasas, se cae.

## [1.5.0] · 2026-12-07 (#10) · Fase 8

- Balance del ritmo y de la Solera.

## [1.4.0] · 2026-12-07 (#8, #9) · Fases 6 y 7

- La freidora pasa a la Cocina y Triana gana la Noche de cante.
- Eventos con decisión en Semana Santa, Feria y Navidad.

## [1.3.0] · 2026-12-07 (#6, #7) · Fases 4 y 5

- La barra cobra vida: parroquianos con caricatura, objeto y animación, y tarjeta para compartir.
- Los parroquianos hablan con voz propia.

## [1.2.0] · 2026-12-07 (#4, #5) · Fases 2b y 3

- El bar se instala en el móvil y abre sin cobertura, con icono en pixel art.
- Explicaciones de cada sección y efecto.

## [1.1.0] · 2026-12-06 (#1, #2, #3) · Fases 0 a 2

- Banco de pruebas y medición del ritmo (partidas de prueba, simulador).
- Legibilidad en móvil y calendario en móvil.

## [1.0.0] · 2026-12-02

- Primera versión jugable: la taberna, Brunchify, los barrios, el traspaso y la Solera.

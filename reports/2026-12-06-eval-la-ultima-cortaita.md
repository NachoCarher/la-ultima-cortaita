# Evaluación: La Última Cortaita (2026-12-06)

Hecha con la skill `evaluating-game-ideas`, sobre el juego tal como está (publicado y jugable) y con el perfil de [game-trend-profile.md](../game-trend-profile.md): proyecto personal, en español, web y más adelante app móvil.

## 1. Veredicto

**GO, como proyecto personal, afinando el ritmo antes que añadir sistemas.**

El juego tiene lo que el género no tiene: identidad local. Su riesgo no es el mercado, sino que el jugador se aburra en los muros de progreso. El simulador ya lo enseña: hasta **6 h seguidas sin poder comprar nada** estando conectado, y una Solera que crece hasta perder sentido.

Si se puntúa el juego con la rúbrica tal cual, saldría PIVOT (21/35). La diferencia está en tres criterios de mercado (monetización, tendencia y viralidad) que el perfil declara fuera de objetivo. Al final están las dos cuentas.

## 2. Bucle principal

Tiras cortaitas y compras mejoras → sube el beneficio → ganas cuota frente a Brunchify → liberas el barrio → traspasas el bar para ganar Solera y abrir en el siguiente.

No hay estado de derrota: el fallo es estancarse.

## 3. Puntuación

| Criterio | Nota | Motivo (con evidencia) |
|---|---|---|
| Simplicidad | 3 | Ya está publicado, pero el plan añade varios sistemas (eventos con decisión, cuadro flamenco, diálogos). Faltan unos 0 días para tenerlo publicable: ya lo está. |
| Coste del contenido | 2 | Sprites y frases hechos a mano uno a uno. El contenido es *data-driven*, pero no hay generación. |
| Viralidad | 2 | Un vídeo sin sonido de la barra se entiende, pero el juego no produce nada que compartir (ni tarjeta de barrio liberado ni resultado). |
| Monetización | n/a | Fuera de objetivo según el perfil. Con la rúbrica literal sería 1. |
| Hueco frente a la competencia | 4 | Hay muchos *idle* de restaurante genéricos, y el único de bar que aparece ([Idle Bar Tycoon](https://apps.apple.com/us/app/-/id1590309716), consultado dic 2026) tiene 671 valoraciones y no sale en los rankings revisados. Ninguno tiene identidad local española. |
| Momento de la tendencia | 2 | Los *idle tycoon* llenan los rankings regionales con títulos ya asentados (Idle Miner Tycoon, Idle Bank Tycoon…) ([App Store Top Charts](https://apps.apple.com/au/iphone/charts/7015), consultado dic 2026): género maduro. Es una **estimación**, sin datos de crecimiento. |
| Encaje con el creador | 5 | Programación, sistemas, agentes de IA y conocimiento local: justo lo que pide el juego. |

**Total:** 18/30 sin monetización (equivale a 21/35). Con monetización 1, quedaría en 19/35.

**Notas para un juego ya existente:**
- **Distancia a un MVP publicable:** 0 días; ya está publicado.
- **Partes reutilizables:** el motor determinista, el simulador, el sistema de sprites y la escena. Todo sirve para cualquier giro del plan.

## 4. Comparables

| Título | Editor | Monetización | Quejas típicas de jugadores |
|---|---|---|---|
| [Idle Bar Tycoon – Build Your Bar](https://apps.apple.com/us/app/-/id1590309716) | TIPTOP GAME LIMITED | Gratis con compras | No verificado: la búsqueda no devolvió reseñas |
| [Restaurant Tycoon – Idle Game](https://apps.apple.com/us/app/id1612649953?l=en-us) | — | Gratis con compras y moneda premium | Un inspector que exige moneda premium |
| [Dream Restaurant – Idle Tycoon](https://gamebrain.co/game/dream-restaurant-idle-tycoon) | — | Gratis con compras | Progreso lento; poco contenido después de los primeros restaurantes |
| [Idle Burger Empire Tycoon](https://apps.apple.com/us/app/id1642285092) | — | Gratis con compras | Dinero y mejoras se acumulan despacio |
| *Idle* incrementales de itch.io ([1](https://itch.io/post/4811738), [2](https://itch.io/post/14370620)) | Indies | Gratis | Prestigio inútil o demasiado lejos; el progreso se frena muy pronto |

## 5. Huecos que aprovechar

1. **Muros de progreso y prestigio mal medido.** Es la queja más repetida en los comparables. Este juego tiene esos mismos dos síntomas: el hueco de 6 h sin compras y la Solera desbordada.
2. **Poco contenido después de los primeros niveles.** Aquí sobra: 11 barrios con giro propio, calendario y parroquianos. El problema es que no se ve ni se entiende en el móvil (fases 1 a 3 del plan).
3. **Identidad.** Los comparables son intercambiables, y este no.

## 6. Qué afinar

**Un solo cambio que más sube la nota:** medir y fijar el **ritmo** desde la fase 0, y no dejarlo para la fase 8.

- El primer prestigio debería llegar antes de lo que parece cómodo. Un *postmortem* de un *idle* recomienda bajarlo de 25–35 min a 15–20 min ([dev.to, «Aura, data and prestige»](https://dev.to/tanishpaul1106/aura-data-and-prestige-designing-the-economy-of-doomscroll-2077-293f), consultado dic 2026; es anecdótico, úsese como orientación).
- Los temporizadores largos que dominan la progresión crean muros que hunden la retención ([PocketGamer.biz, Gold & Goblins](https://www.pocketgamer.biz/deconstructing-a-100m-idle-game-what-5-years-of-gold-and-goblins-reveals-about-live-ops-and-retention/), consultado dic 2026).
- Los eventos funcionan mejor cuando reutilizan el bucle principal con el balance retocado, no con mecánicas nuevas (misma fuente). Esto refuerza la decisión de «tarjeta con opciones» sobre los `Mods` existentes.
- El juego activo debe rendir más que el pasivo ([Subpixel, «10 rules»](https://www.patreon.com/Subpixel/posts/10-rules-for-160530914), consultado dic 2026). El grifo ya lo hace; hay que mantenerlo cuando se rebalancee.
- La cúbica de la Solera duplica la moneda con unas 8 veces más ganancias ([Game Developer, «The Math of Idle Games, Part III»](https://gamedeveloper.com/design/the-math-of-idle-games-part-iii), consultado dic 2026). Explica la curva actual: el problema no es la raíz, sino el bonus del 2 % por punto, que no tiene techo.

**App móvil:**
- Envolver la web en una app nativa para iOS tiene riesgo alto de rechazo por la guía 4.2: «no se diferencia de navegar por la web» ([foros de Apple Developer](https://developer.apple.com/forums/thread/806726); [MobiLoud](https://www.mobiloud.com/blog/app-store-review-guidelines-webview-wrapper), consultado dic 2026).
- En cambio, una PWA se instala en iPhone con «Añadir a pantalla de inicio», se abre a pantalla completa y funciona sin conexión con un *service worker* ([MobiLoud, PWA en iOS](https://www.mobiloud.com/blog/progressive-web-apps-ios); [slightfuture, PWA 2026](https://slightfuture.com/webdev/progressive-web-apps-2026/), consultado dic 2026; son blogs, hay que confirmarlo con la documentación de Apple).
- **Recomendación:** PWA primero. Envoltorio nativo solo si se añaden funciones nativas de verdad (Game Center, hápticos…), y probando antes con Android.

## 7. Cuándo parar o seguir

Sin analítica, por decisión del perfil. Se usan el simulador y pruebas con amigos. Los umbrales son **estimaciones**, salvo el citado.

| Métrica | Seguir | Iterar | Replantear |
|---|---|---|---|
| Primer traspaso, perfil casual (simulador) | ≤ 30 min | 30–60 min | > 60 min |
| Hueco máximo sin compras estando conectado (simulador) | ≤ 1 h | 1–3 h | > 3 h (hoy: 6 h) |
| Solera al final de la temporada 1 (decisión ya tomada) | cientos | miles | > 10.000 |
| Amigos que vuelven al día siguiente sin que se lo pidas (3–5 personas) | la mayoría | la mitad | casi nadie |

La referencia de 15–20 min para el primer prestigio es del *postmortem* citado. El umbral de 30 min es una estimación más holgada, porque aquí el primer traspaso exige también liberar el barrio.

## 8. Supuestos y lagunas

- **No verificado:** cifras de descargas o ingresos de los comparables, y el estado de la tendencia del género con datos de crecimiento. Solo se han visto rankings sueltos y sin fecha.
- **No verificado:** cuánto cuesta una cuenta de desarrollador en cada tienda. Hay que consultarlo antes de gastar.
- **Supuesto:** el público son amigos y sevillanos que juegan sobre todo en el móvil.
- **Supuesto:** el perfil de «oficina» del simulador es optimista. Hace falta un perfil casual (2 h al día) para juzgar el ritmo.

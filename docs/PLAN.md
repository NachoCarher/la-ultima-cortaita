# Plan de actuación: notas de prueba en móvil (diciembre 2026)

Notas tomadas jugando, sobre todo en un iPhone 14 Pro Max (430×932 pt). Este documento las ordena, explica la causa de cada una en el código y las reparte en fases pequeñas que se pueden entregar una a una.

Las decisiones salen de una sesión de preguntas (`/mattpocock-skills:grilling`) y de una evaluación con las skills de game-trend: [reports/2026-12-06-eval-la-ultima-cortaita.md](../reports/2026-12-06-eval-la-ultima-cortaita.md), con el perfil en [game-trend-profile.md](../game-trend-profile.md).

Estado de cada incidencia: ☐ pendiente · ◐ en curso · ☑ hecha. Al cerrar una, márcala aquí en el mismo commit.

## Objetivo

Proyecto personal, en español, para público sevillano y español. Se juega en la web y, más adelante, instalado en el móvil como PWA. Lo que importa es que sea bueno y divertido, no las métricas ni el dinero. Según la evaluación, el mayor riesgo es el **ritmo**: muros de progreso y una Solera desbordada. No faltan contenidos.

## Decisiones tomadas

| Tema | Decisión |
|---|---|
| Integración | Una rama y un PR por fase. Nada llega a `main` sin revisión. Las fases que tocan el motor (6, 7 y 8) no se fusionan hasta probarlas en el móvil. |
| Orden | 0 → 1 → 2 → 2b → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 9b. |
| Ritmo | Se mide desde la fase 0 con el simulador (perfil casual incluido). Cada PR muestra cómo cambia. Los arreglos de balance van en la fase 8. |
| Partidas de prueba | Se pueden cargar también en la web publicada, escondidas tras `?debug`. Avisan de que sustituyen tu partida y guardan antes una copia de seguridad. |
| Tooltips | Lo esencial, siempre visible: nombres, efectos y lo que da cada compra. Lore y detalles, en un globo que se abre con un toque. |
| Globo (fase 1) | Los textos que abren globo llevan un subrayado punteado discreto, como una abreviatura. En escritorio también se abren al pasar el ratón y con el foco del teclado. |
| Delta de compra (fase 1) | La unidad va dentro del botón: «+82 €/s». En escritorio, al pasar el ratón: «beneficio extra por segundo». |
| «Liberado» (fase 1) | Sello dorado sobre la barra de cuota, no en la etiqueta. |
| Carta de la Libreta (fase 1) | Nombre bajo cada sprite. Los no descubiertos salen apagados con «¿?», y con un toque dan una pista de dónde salen (barrio o temporada). |
| Franja de calendario (fase 2) | Sale en toda pantalla sin columna lateral (< 1280 px). Lleva icono de la franja, jornada, quincena, el evento como chip y una tira de cielo en mini con la aguja. Al tocarla se abre el calendario completo en una hoja inferior. |
| Cabecera (fase 2) | Por debajo de 1280 px, la segunda línea solo dice barrio y temporada; jornada, quincena, franja y evento van en la franja. |
| Día y noche (fase 2) | Por la puerta se ve el cielo de cada franja (alba, día, tarde, noche con farola encendida) y las lámparas del bar brillan más de noche. El interior no se oscurece. |
| Tipografía de cifras | Pixel (Silkscreen) solo en la Caja. El resto de cifras en Inter con `.num`. El pixel se queda para la Caja, los sellos («Nv 12», «Liberado») y los títulos decorativos. |
| Calendario en móvil | Franja fina bajo los KPI. Al tocarla se abre el calendario completo. |
| App móvil | PWA después de la fase 2. Sin envoltorio nativo por ahora: riesgo de rechazo en iOS por la guía 4.2 (ver evaluación). |
| Icono (fase 2b) | El sprite `logo` en pixel nítido sobre la madera de noche. Se genera con `npm run icons`. |
| Nombre en la pantalla de inicio (fase 2b) | «Cortaita». |
| Versión nueva (fase 2b) | Si se encuentra al abrir el juego, antes de tocar nada, se aplica sola (salvo con el informe de ausencia en pantalla). Si llega con la partida ya empezada, aviso «Hay versión nueva del bar» con botón «Actualizar», que guarda antes de recargar. |
| Sugerir instalar (fase 2b) | Una sola vez, en el móvil, tras liberar Triana, con Er Manolo. Además, siempre en Ajustes. |
| Partida en el iPhone (fase 2b) | La app instalada no comparte la partida con Safari: el aviso y Ajustes dicen que se exporta antes y se importa dentro. Dentro de la app, Ajustes lo recuerda. |
| Sala | Camareros y PDA pasan a Mejoras → **Sala**. Se migra lo que el Encargado tenía marcado. |
| Cuota y 51 % | Misma fórmula, contada como pulso «tú vs Brunchify», con lo que falta en €/s. El porcentaje pasa a detalle. |
| Parroquianos | Rehechos para que sean icónicos y divertidos: caricatura exagerada, igual de altos que los clientes, sprite propio, sitio y objeto fijos, y nombre y frase al tocarlos. |
| Tercio | Colores y forma de Cruzcampo (etiqueta roja y dorada, chapa), sin texto ni logotipo. |
| Cuadro de La Macarena | Muralla el resto del año. En Cuaresma y Semana Santa, motivo cofrade. |
| Jamones | De 2 a 6 según el nivel del bar, con dibujo nuevo: enteros y sin empezar. |
| Compartir | Tarjeta pixel art para compartir al liberar un barrio (y desde la Libreta). |
| Diálogos | Primero un borrador en un documento de Claude que editas. Cuando lo apruebes, se pasa al código. |
| Freidora | Pasa a la Cocina en todos los barrios. |
| Triana | Giro nuevo: **Noche de cante**. Mejoras de cuadro flamenco (cantaor, guitarrista, bailaora) que solo actúan de noche, ocupan aforo y suben la reputación y la demanda de bebida. |
| Eventos | Tarjeta con 2 o 3 opciones al empezar el evento, que duran todo el evento. Incluye «no hacer nada» sin castigo. Si no eliges, el Encargado o el modo sin conexión cogen la más segura. Las opciones retocan los `Mods` existentes, sin mecánicas nuevas. |
| Primeros eventos | Semana Santa, Feria y Navidad. |
| Giros de barrio y eventos | En La Macarena (Semana Santa) y Los Remedios (Feria), el giro potencia el evento y añade una opción exclusiva. |
| Sala (fase 3) | El grupo Sala está en Mejoras desde el principio, junto a Barra, Cocina, Aforo y Clientela. El paso del tutorial pide contratar otro camarero ahí. |
| Botón del cuello de botella (fase 3) | Lleva a la mejora que antes se amortiza para lo que frena (mismo criterio que el Encargado), baja hasta ella y la señala. Cuenta el grupo de Mejoras y, si la pestaña Equipo ya se ve, el personal de esa estación (camarero de barra, cocineros). Comprar sigue siendo cosa del jugador. |
| Lo que falta de cuota (fase 3) | «Factura X €/s más para echar a Brunchify de {barrio}»: se habla de facturar, no de beneficio. |
| Hitos de receta (fase 3) | Se dice lo que salta de verdad: «precio y coste ×1,6». Lo que se pide no salta en los hitos, y no se toca el motor. |
| Parroquianos (fase 4) | Salen del generador de personas, pero cada uno con sus rasgos propios encima: silueta exagerada, colores vivos, su objeto y su animación. Nada de variaciones al azar. |
| Globo del parroquiano (fase 4) | Al tocarlo, el mismo globo de la web que los «?», pegado encima de él, con su nombre y una frase. |
| Tarjeta para compartir (fase 4) | Cuadrada, 1080×1080, con la cabecera de la cámara («Cám 1 · En directo»). Arriba la escena del bar; debajo, barrio, jornada (con quincena, nivel del bar y temporada) y una frase sevillana, y al pie el nombre del juego y el beneficio por segundo. |
| Cuándo sale la tarjeta (fase 4) | Al liberar un barrio, tras el confeti, se abre una hoja con la tarjeta y «Compartir» / «Ahora no». La Libreta abre la misma hoja con el barrio actual. |
| Texto al compartir (fase 4) | Frase con barrio y jornada y el enlace al juego. La URL no va en la imagen. |
| Cuadro cofrade (fase 4) | Nazareno con cirio. |
| Cafetera (fase 4) | Se queda el dibujo de la cámara: vive en `sprites.ts` y lo usan la escena y la mejora. |
| Diálogos (fase 5) | Los del documento aprobado, con los retoques del usuario. |
| Globo del parroquiano (fase 5) | La frase del momento: su variante del evento o del barrio si la tiene; si no, la de siempre. |
| Repetición (fase 5) | No se repite ninguna de las 8 últimas frases de la barra. |
| Quién habla (fase 5) | Si hay parroquianos en la barra, uno de cada tres bocadillos es suyo. |
| Quién cambia el aceite (fase 6) | El Encargado, si lleva la Cocina, al bajar del 30 %; antes, a mano. Desde #41, «Aceite a granel» solo abarata el cambio. |
| Desgaste del aceite (fase 6) | Por lo que se fríe: unos 40 minutos en Triana; quien fríe el doble lo gasta el doble de rápido. |
| Cuadro flamenco (fase 6) | Cada artista da una cosa: cantaor, reputación; guitarrista, bebida; bailaora, clientes. Solo de noche y ocupan aforo. |
| Curro (fase 6) | Sale con 10 cambios de aceite hechos en Triana. |
| Aceite sin conexión (fase 6) | Se gasta, pero no baja de «sucio», que es el nuevo nombre de «cansado». |
| Opción segura (fase 7) | Cada evento marca una: la que cogen el Encargado, el modo sin conexión y el simulador. |
| Plazo para elegir (fase 7) | Todo el evento. Una vez elegida, no se cambia hasta el año siguiente. |
| Efecto de siempre (fase 7) | Se queda, y la opción suma encima. |
| Opciones (fase 7) | Semana Santa: «Abrir de madrugada», «Torrijas y vela» (segura) y, en La Macarena, «Palco en la carrera oficial». Feria: «Montar caseta», «Rebujito a jarras» (segura) y, en Los Remedios, «Caseta de sevillanas». Navidad: «Cenas de empresa» (segura) y «Lotería en la barra». Todas con «Lo de siempre». |
| Producto de Navidad (fase 7) | Mantecados de Estepa. |
| Solera | Al final de la temporada 1 se cuenta en **cientos**. Las partidas viejas se convierten de forma proporcional, conservan las criaderas y reciben un aviso al cargar. |
| PRs de la fase 8 | Todo en un PR: hitos, primer barrio, Solera y migración van juntos porque se miden juntos. |
| Muros (fase 8) | Hitos más seguidos: al nivel 10 y luego cada 25, ×1,4 cada uno (antes ×1,6 en 10, 25, 50, 100…). El Encargado se plantea comprar de golpe hasta el siguiente hito. |
| Hueco que queda (fase 8) | Se cierra en la banda «iterar» (unas 2 h) y la pestaña Solera avisa cuando llevas 1 h sin comprar y traspasar ya se nota. |
| Primer barrio (fase 8) | San Bernardo más corto: Brunchify factura 1 €/s. Traspasar un barrio liberado cría al menos 1 punto. |
| Valor de la Solera (fase 8) | Cada punto pesa más: +3,12 % de ingresos, compuesto (75 puntos son ×10). Unos 550–600 al final de la temporada 1. |
| Criaderas (fase 8) | Se abaratan a escala de la Solera nueva: cuestan de 1 a 5 puntos y suben más despacio. |
| Aviso de la Solera nueva (fase 8) | Er Manolo lo cuenta una vez al cargar la partida. |
| Primera sesión (fase 8) | El perfil casual mira cada 5 min el primer día (está jugando de verdad); después, cada hora. |
| PRs de la fase 9 | Todo en un PR, que se prueba en un iPhone real (Safari sin instalar e instalada) antes de mergear. |
| Grifo (fase 9) | ~~El botón sale hasta la 3ª de libro y después se tira con el vaso.~~ Descartado en la 9b: no ganaba sitio y el dedo tapaba la espuma. |
| Grifo (fase 9b) | En móvil, un botón redondo «Tirar» en el centro de la barra de pestañas, sin franja aparte. Mientras se mantiene, sale encima un vaso grande que el dedo no tapa. La racha y el enfriamiento van en el propio botón. Equipo pasa a «Más». En tableta y escritorio vuelve el botón de siempre, y el vaso solo enseña. |
| Cabecera (fase 9b) | En móvil, una sola línea: logo, nivel, barrio y caja, con la cenefa más fina. El título queda para el lector de pantalla. |
| KPI (fase 9) | En móvil, una sola fila (beneficio, cuota y fecha del calendario) que se despliega al tocarla. Se recuerda abierta o cerrada. |
| Navegación (fase 9) | Abajo, Carta, Mejoras, Equipo y Barrio. «Más» abre un menú lateral con Datos, Solera, Libreta y Ajustes, con sus avisos. |
| Secciones nuevas (fase 9) | Tarjeta fija de Er Manolo con «Ver», que no caduca hasta abrirla o cerrarla. Logros y parroquianos siguen como avisos breves. |
| Tutorial (fase 9) | Foco que bloquea: todo oscuro menos lo que hay que tocar, pasando por la pestaña si hace falta. Solo en las comandas de tocar; en las de esperar se quita y la comanda señala el KPI. Siempre hay «Saltar tutorial», con confirmación. |
| App instalada (fase 9) | Barra de estado negra opaca (`apple-mobile-web-app-status-bar-style: black`). La navegación inferior rellena con su fondo el hueco del indicador de inicio. |

## Causas de fondo

Muchas notas de móvil comparten tres causas. Arreglarlas en la base resuelve varias de golpe.

1. **Información esencial escondida en tooltips de ratón.** `Tip` ([Primitives.tsx](../src/ui/kit/Primitives.tsx)) solo se abre con `group-hover`, que en táctil no existe. Ahí viven las descripciones completas de productos y mejoras y los nombres de la carta en la Libreta.
2. **Truncado agresivo.** Nombres y descripciones llevan `truncate` o `line-clamp-1` y, a 430 px, se cortan («Automatización de p…», «Temporada de…», «LIBE»).
3. **Piezas que solo existen en escritorio.** La columna lateral (Calendario, Brunchify, Cuello de botella) solo se pinta a ≥1280 px ([App.tsx](../src/App.tsx)). En móvil, `CalendarCard` no aparece en ningún sitio y el header esconde Jornada y quincena con `hidden sm:inline` / `hidden lg:inline`.

Además, los tooltips invisibles (`opacity-0`, `w-max`, posición absoluta) siguen ocupando sitio. Cerca del borde ensanchan la página. Es la sospechosa principal del desplazamiento lateral de la Libreta.

## Inventario

| # | Nota | Causa encontrada | Fase |
|---|---|---|---|
| 1 | La cafetera de la cámara no se parece a la de la mejora | Son dos dibujos distintos: `CAFETERA` en [props.ts](../src/scene/props.ts) y el sprite `cafetera` de [sprites.ts](../src/sprites/sprites.ts) | 4 ✅ |
| 2 | La Libreta se desplaza en horizontal en móvil | **Confirmado con el detector de la fase 0:** los `Tip` invisibles de la carta de la Libreta ensanchan el `<main>` (489 px de contenido en 406 px, a 430 de ancho). En Mejoras y Equipo hay tooltips que se salen unos px por la izquierda, sin provocar desplazamiento | 1 ✅ |
| 3 | Cifras de los KPI mezclan pixel y letra normal | [KpiStrip.tsx](../src/ui/layout/KpiStrip.tsx): cifra en `.pixel`, unidad («/min») en Inter, estrellas aparte | 1 ✅ |
| 4 | Descripciones de productos ilegibles en móvil | `line-clamp-1` + texto completo solo en `Tip` ([BarraTab.tsx](../src/ui/tabs/BarraTab.tsx)) | 1 ✅ |
| 5 | Poca separación entre la cenefa de azulejos y lo que va debajo | `.cenefa` va absoluta a `-bottom-[9px]` y el `KpiStrip` empieza con `pt-2` | 1 ✅ |
| 6 | En móvil no hay rastro de época, festivo, jornada ni día/noche | `CalendarCard` solo está en la columna lateral; el header esconde Jornada y quincena | 2 ✅ |
| 7 | «Liberado» no se lee en la tarjeta de cuota | La etiqueta del `Tile` lleva `truncate` y comparte línea con «Cuota en San Bernardo» | 1 ✅ |
| 8 | Títulos y descripciones cortados (p. ej. Altramuces) | `truncate` en [UpgradeRow.tsx](../src/ui/tabs/UpgradeRow.tsx), botón fijo de 124 px | 1 ✅ |
| 9 | Número verde «+82,2» en el botón sin explicar | Es `previewDelta`: el beneficio extra en €/s que daría la compra. Sale sin unidad ni etiqueta | 1 ✅ |
| 10 | Parroquianos poco llamativos y poco personalizados | Se pintan como un cliente más ([world.ts](../src/scene/world.ts), `parroquianoCfg`) y no tienen frases propias (salvo el cuñao) | 4 ✅ (lo visual) y 5 ✅ |
| 11 | No se ve la etiqueta de temporada en el header | Es la del evento (`EVENT_LABEL`, p. ej. «Temporada de caracoles»): la línea entera es `truncate` y se corta | 2 ✅ |
| 12 | El «+X €» de la cortaita se sale de pantalla con 4+ cifras | `floatText` ([fx.ts](../src/ui/kit/fx.ts)) centra el texto en el vaso, pegado al borde izquierdo, y no lo ajusta al viewport | 1 ✅ |
| 13 | Criaderas y Solera mal explicadas | `blurb` sueltos en [criaderas.ts](../src/content/criaderas.ts), sin decir qué tienes ahora ni qué ganas con el siguiente nivel | 3 ✅ |
| 14 | No está claro cómo mejorar la Sala | Mejoras tiene grupos para barra, cocina, aforo y clientela, pero no para sala: la sala son Camareros y PDA, en **Equipo** | 3 ✅ |
| 15 | El 51 % de cuota cuesta entenderlo | `shareTarget = atracción / (atracción + Brunchify)` se enseña como porcentaje sin contexto | 3 ✅ |
| 16 | La carta de la Libreta no enseña nombres en móvil | Solo sprites; el nombre está en un `Tip` | 1 ✅ |
| 17 | Pixel art: tercio a lo Cruzcampo, cortaita a medio vaso, croquetas flotando, cuadro de Semana Santa poco reconocible | Sprites `tercio`, `cortaita` y `croquetas` en [sprites.ts](../src/sprites/sprites.ts). El cuadro de La Macarena ([pictures.ts](../src/scene/pictures.ts)) es «el arco y la muralla», no un motivo cofrade | 4 ✅ |
| 18 | La freidora no se entiende; plantear moverla | Giro de Triana en [twists.ts](../src/engine/twists.ts). Decisión: pasa a la Cocina | 6 ✅ |
| 19 | Diálogos de NPC según época y barrio | [chatter.ts](../src/scene/chatter.ts) ya recibe algo de contexto (derbi, feria, navidad…), pero no el barrio ni la quincena | 5 ✅ |
| 20 | ¿Son realistas las cifras de Solera? | Ver «Ritmo y Solera» más abajo | 0 (medir) y 8 ✅ |
| 21 | El camarero sirve la cerveza a nadie | `onPour()` en [world.ts](../src/scene/world.ts): sin cliente en la barra, el vaso va a `barEnd` igualmente | 4 ✅ |
| 22 | Jamones más realistas y más | `JAMON` es un sprite de 9 px de ancho y hay dos fijos | 4 ✅ |
| 23 | Las recetas no se entienden | `recipeMult` = (1 + 0,15·nivel) × 1,6^hitos, más demanda y más coste. Solo se explica en un `Tip` | 3 ✅ |
| 24 | Temporadas y eventos no influyen en el juego | Los efectos existen en `collectMods`, pero son multiplicadores invisibles: no hay nada que decidir | 7 ✅ |

Añadidas tras la evaluación de game-trend:

| # | Nota | Causa encontrada | Fase |
|---|---|---|---|
| 25 | Muros de progreso: hasta 6 h seguidas sin poder comprar nada estando conectado | Medido con `npm run simulate` (perfil de oficina) | 0 (medir) y 8 (mejorada: de 6 h a unas 2 h, con aviso) |
| 26 | El juego no se puede instalar en el móvil ni jugar sin conexión | No hay manifest ni service worker | 2b ✅ (falta probarla en un iPhone) |
| 27 | No hay nada que compartir con los amigos | No existe ningún resultado compartible | 4 ✅ |

Añadidas tras la prueba con un amigo en un iPhone 13 (Safari sin instalar, 390×664 visibles):

| # | Nota | Causa encontrada | Fase |
|---|---|---|---|
| 28 | El botón de tirar es enorme y cambia mucho de tamaño | En [Grifo.tsx](../src/ui/panels/Grifo.tsx) compacto, el botón es `flex-1` y a su derecha aparece y desaparece el veredicto («¡De libro!»), que le roba ancho | 9 ✅ |
| 29 | Poco sitio en pantallas pequeñas; los KPI podrían plegarse | A 390×664, header (54 px), KPI (121), calendario (62), grifo (67) y navegación (50) suman 354 px: al contenido le queda el 42 % | 9 ✅ |
| 30 | Los avisos de sección nueva (p. ej. el calendario) duran poco y la gente los cierra | `Toasts` ([Toasts.tsx](../src/ui/overlays/Toasts.tsx)) los quita a los 6,5 s, y van en una esquina con el resto | 9 ✅ |
| 31 | La barra inferior podría ser un menú lateral | Las 8 pestañas comparten 390 px con etiquetas de 10 px | 9 ✅ |
| 32 | Hay quien no cae en que tiene que explorar: tutorial más guiado | Las comandas resaltan su objetivo, pero si está en otra pestaña no dicen cómo llegar | 9 ✅ |
| 33 | Instalada: arriba se ve difuminado y abajo queda un hueco vacío | Barra de estado `black-translucent`, y la navegación solo reserva `env(safe-area-inset-bottom)` sin taparlo del todo. Sin conexión al iPhone desde aquí: se comprueba en el móvil | 9 ✅ |
| 34 | Tirar en el vaso no gana sitio y se juega peor (tras mergear la fase 9) | La franja del grifo sigue midiendo 65 px, porque la marca el vaso (52 px) y no el botón. Además, al mantener el vaso, el dedo tapa la espuma | 9b ✅ |
| 35 | La cabecera ocupa mucho en móvil | Título, barrio y caja en dos líneas, más la cenefa: 67 px | 9b ✅ |
| 36 | El vaso que sale al tirar es pequeño, clavarla es fácil y celebrarlo sabe a poco; falta algo que hacer después de tirar | El vaso emergente mide 78×112 px, la franja de libro está siempre al 82 % (±3,5 %) y el vaso se llena a ritmo constante: se tira de memoria. La cortaita ya resbala por la barra hasta un cliente, pero solo como dibujo | 10 ✅ |
| 37 | El marco de puntos que señala algo pisa la barra de arriba de la sección | `[data-spot]` usa `outline-offset: 3px`, que se sale del elemento | 10 ✅ |
| 38 | El juego no tiene sonido: tirar, clavarla o romper un vaso sabe a poco | No hay ni una línea de audio y Ajustes lo vende como broma («aquí se viene a trabajar»). Los `GameEvent` del motor ya dan todos los ganchos | 12 |

## Ritmo y Solera

`npm run simulate` con el jugador de oficina de serie (9 h al día con la pestaña abierta, mirando cada 20 min) da:

- 34 traspasos y El Salvador liberado el día 43.
- Solera total al final: **683.063**. Como cada punto suma un 2 % de ingresos, el bonus pasivo es ×13.662.
- **Hueco máximo sin compras estando conectado: 6,3 h.**

Ese perfil ya es optimista.

**Punto de partida medido en la fase 0** (`npm run ritmo`, 2026-12-06, antes de cualquier cambio de balance):

| Métrica | Oficina (9 h/día, mira cada 20 min) | Casual (2 h/día, mira cada hora) |
|---|---|---|
| Primer traspaso | 3,7 h jugadas (día 0,15) | 4,0 h jugadas (día 2) |
| Hueco máximo sin compras jugando | 6,3 h | 6,0 h |
| Final de la temporada 1 | día 43 · 396 h jugadas · 34 traspasos | día 148 · 296 h jugadas · 18 traspasos |
| Solera al final | 683.063 | 339.656 |

El casual traspasa menos: solo da el bar por atascado tras 4 h *jugando* sin poder comprar. El de oficina cuenta también la noche, como cuando se calibraron los barrios.

La evaluación fija estos umbrales para seguir, iterar o replantear (estimaciones, salvo donde se cita fuente en el informe):

| Métrica | Objetivo | Iterar | Replantear |
|---|---|---|---|
| Primer traspaso, perfil casual | ≤ 30 min | 30–60 min | > 60 min |
| Hueco máximo sin compras, conectado | ≤ 1 h | 1–3 h | > 3 h |
| Solera al final de la temporada 1 | cientos | miles | > 10.000 |
| Amigos que vuelven al día siguiente sin pedírselo (3–5 personas) | la mayoría | la mitad | casi nadie |

## Fases

Cada fase es una rama y un PR. Van ordenadas de menos a más riesgo: primero lo que solo toca la UI, después los textos, el arte y, al final, los cambios de motor que exigen migrar partidas y rebalancear.

### Fase 0 · Banco de pruebas y medición del ritmo

Sin esto, cada arreglo de móvil se comprueba a ojo y con una partida recién empezada, donde casi nada está desbloqueado.

- [x] **Partidas de prueba**: 3 o 4 estados (inicio, Triana con freidora, Arenal, temporada 2) generados con el motor (`createInitialState` + `tick`), no a mano, para que no se queden viejos.
  - En local: `?fixture=arenal`.
  - En la web publicada: tras `?debug`, con aviso de que sustituyen tu partida y copia de seguridad antes.
- [x] **Detector de desbordes** en dev y con `?debug`: marca en consola los elementos que se salen por los lados (también los fijos, como la cabecera y la navegación inferior).
- [x] **Lista de comprobación de móvil** en este documento: 430×932 (iPhone 14 Pro Max), 375×667 (iPhone SE), táctil activado (`pointer: coarse`), todas las pestañas con la partida «Arenal».
- [x] **Medición del ritmo** en `scripts/simulate.ts`:
  - perfil casual (2 h al día abiertas, mira cada hora, traspasa menos) junto al de oficina;
  - en el resumen, tiempo hasta el primer traspaso, hueco máximo sin compras y Solera al final de la temporada 1 de los dos perfiles.

**Hecho cuando**:
- Cualquier pestaña se revisa en el navegador a 430 y 375 px en menos de un minuto.
- El simulador da las cuatro métricas de ritmo que se pegarán en cada PR desde ahora.

#### Lista de comprobación de móvil

Para cada fase que toque la interfaz:

1. `npm run dev` y abrir `http://localhost:5173/?fixture=arenal` (en desarrollo carga sin preguntar). En la web publicada: `?debug` y elegir la partida en el panel.
2. Ancho 430×932 (iPhone 14 Pro Max), 390×664 (iPhone 13 en Safari, con sus barras) y 375×667 (iPhone SE), con táctil (`pointer: coarse`).
3. Recorrer las 8 pestañas. En cada una:
   - el panel de pruebas dice «Nada se sale por los lados» (o `window.__desbordes()` en la consola devuelve `[]`);
   - ningún nombre, cifra o etiqueta sale cortado con «…»;
   - lo esencial se lee sin pasar el ratón.
4. Repetir con `?fixture=triana` (giro con panel propio), `?fixture=macarena` (Semana Santa sin elegir: tarjeta del evento) y `?fixture=temporada2` (mutadores, Navidad de noche).
5. Header, KPI, grifo y navegación inferior sin solaparse con la isla dinámica ni con la barra de Safari.

### Fase 1 · Legibilidad en móvil (solo UI) — notas 2, 3, 4, 5, 7, 8, 9, 12, 16

> **Hecha** en la rama `fase-1-legibilidad-movil`. Comprobada con la partida «Arenal» a 430, 375 y 1024 px: ninguna pestaña se desborda (antes, la Libreta medía 489 px en 406).
> Cambios sobre lo previsto:
> - En móvil, el botón de compra baja a su propia línea a todo lo ancho, con la acción, lo que da y el precio en una sola fila. El efecto queda bajo el nombre.
> - El título «La Última Cortaita» y el chip del evento aún se cortan a 375 px. Es el header, y va con la fase 2 (nota 11).
> - Las descripciones de producto siguen en una línea (`line-clamp-1`) porque son lore; con un toque se leen enteras en el globo.
> - El subrayado punteado va en los textos con globo. Las insignias y chips («Nv», «Sin cocina», el evento) se tocan igual, pero no se subrayan.
> - El toque que cierra un globo no pulsa lo que hay debajo (no se compra sin querer). El globo se abre también con Intro o Espacio, y su texto está siempre disponible para lectores de pantalla.

1. **Lo esencial, a la vista.**
   - Nombres sin `truncate` en móvil: hasta 2 líneas.
   - Efecto de cada mejora y lo que da cada compra, siempre visibles.
   - Carta de la Libreta con el nombre bajo cada sprite (nota 16).
2. **Globo con un toque para lo demás** (lore, chistes, detalle).
   - Con `TOUCH`, un toque abre el globo y otro toque fuera lo cierra.
   - Se pinta en un portal ajustado al viewport, para que no desborde la página (nota 2).
   - Se abre también con el foco del teclado, por accesibilidad.
   - Descripciones de producto completas con un toque, en vez de `line-clamp-1` (notas 4 y 8).
3. **Fila de mejora a dos niveles en móvil.**
   - Arriba: icono + nombre + nivel.
   - Abajo: efecto + botón.
   - El botón deja de tener ancho fijo y el nombre gana todo el ancho (nota 8).
4. **Botón de compra con delta explicado.**
   - «+82 €/s» con unidad y título «beneficio extra» (nota 9).
   - Mismo formato en recetas y en el Encargado.
5. **KPI coherentes.**
   - Cifras en Inter `.num` con la unidad en el mismo cuerpo.
   - La Caja sigue en pixel (nota 3).
   - «Liberado» en una línea propia o como sello sobre la barra, no en la etiqueta truncada (nota 7).
6. **Cenefa**: margen inferior del header igual a la altura de la cenefa + 4 px (nota 5).
7. **Textos flotantes dentro de pantalla.**
   - `floatText` ajusta la x para que el texto no se salga del viewport (nota 12).
   - El «+X €» de la cortaita se ancla por encima del vaso, no en su centro.

Usar `design:accessibility-review` sobre el resultado.

**Hecho cuando**:
- A 375 y 430 px ninguna pestaña tiene desplazamiento lateral.
- Ningún nombre de producto, mejora, parroquiano o logro sale cortado.
- Todo lo que había en tooltips se puede leer con el dedo.

Hay que revisar también el teletipo y los toasts.

### Fase 2 · El calendario en móvil — notas 6, 11

- [x] **Franja de calendario compacta** bajo los KPI en móvil:
  - icono de día o noche según la franja;
  - «Jornada 12 · 2ª quincena de abril»;
  - evento activo como chip completo;
  - barra de progreso de la jornada.
- [x] Al tocarla se abre `CalendarCard` en una hoja inferior.
- [x] El chip del evento en el header nunca se trunca: si no cabe, pasa a la franja de calendario.
- [x] Ciclo día/noche en la cámara.
  - Hoy solo el reloj de pared sigue la hora. La calle que se ve por la puerta está siempre de noche (`door()` en [world.ts](../src/scene/world.ts)).
  - Hacer que el cielo, la luz y las farolas sigan la franja, para que se note también sin leer.

> **Hecha** en la rama `fase-2-calendario-movil`. Comprobada a 375, 430 y 1024 px con la partida «Arenal», y la calle en las cuatro franjas.
> Cambios sobre lo previsto:
> - Por debajo de 1280 px, el evento ya no está en la cabecera: va en la franja, con todos los eventos (también verano e invierno, que cambian la carta). Desde 1280 px la línea de la cabecera pasa a dos renglones antes que cortar el chip.
> - Por debajo de 400 px se esconde el logo de la cabecera para que el título quepa entero.
> - La calle cambia de cielo, sol, fachada y ventana; la farola de la esquina se enciende de tarde (ya anochece) y de noche. Las lámparas del bar brillan como siempre de día y más de tarde y de noche. Al cambiar de franja solo se repinta el fondo: nadie se mueve de su sitio.
> - La hoja del calendario deja la página de detrás inerte mientras está abierta (el foco no se escapa).
> - Arreglo de la fase 1: el texto del globo ya no se suma al nombre de lo que lo abre en los lectores de pantalla.

**Hecho cuando** en móvil, sin cambiar de pestaña, se ve en qué jornada, quincena, franja y evento estás.

### Fase 2b · PWA instalable — nota 26

- [x] `manifest.webmanifest` con nombre, colores de la paleta e iconos pixel art (192, 512 y *maskable*).
- [x] *Service worker* que precachea el build para jugar sin conexión. La partida ya vive en `localStorage`.
  - Que funcione con `base: './'` en GitHub Pages.
  - Que una versión nueva se active sin dejar al jugador en una versión vieja: aviso «hay versión nueva» o recarga al volver.
- [x] Pantalla completa en el iPhone: `apple-mobile-web-app-*`, `viewport-fit=cover` y zonas seguras (`env(safe-area-inset-*)`) en el header y la navegación inferior.
- [x] En Ajustes, una nota corta de cómo instalarlo («Compartir → Añadir a pantalla de inicio»).
- [x] Sin dependencias nuevas: el *service worker* se escribe a mano o con lo que Vite ya ofrece. Si hiciera falta un plugin, se pregunta antes.

> **Hecha** en la rama `fase-2b-pwa`, **a falta de probarla en un iPhone** («Hecho cuando» sigue pendiente hasta entonces). Comprobada con `vite preview`: se instala el *service worker*, abre sin servidor (también con `?debug`) y una versión nueva sustituye a la vieja.
> Cambios sobre lo previsto:
> - El *service worker* lo genera un plugin de Vite de pocas líneas en [vite.config.ts](../vite.config.ts) a partir de [sw.template.js](../src/pwa/sw.template.js). La versión es un hash del build.
> - Solo se precachean las fuentes del alfabeto latino. Las demás (cirílico, griego…) se guardan la primera vez que el navegador las pide.
> - Al buscar en la caché se ignora `Vary`: los scripts de módulo mandan `Origin` y, sin eso, no cargaba nada sin conexión.
> - Los iconos son PNG generados por [scripts/icons.ts](../scripts/icons.ts), sin dependencias.
> - Además de la nota, en Android/Chrome hay botón «Instalar» (el diálogo del propio navegador), y dentro de la app instalada Ajustes dice «App instalada».
> - Si otra pestaña activa la versión nueva, esta enseña el aviso «Actualizar» (sus ficheros viejos ya no están guardados).

**Hecho cuando** se instala en el iPhone desde Safari, abre a pantalla completa sin solaparse con la isla dinámica y carga en modo avión.

### Fase 3 · Explicaciones — notas 13, 14, 15, 23

Usar la skill `design:ux-copy` para redactar.

- [x] **Textos generados a partir de los datos.**
  - Las descripciones de criaderas, mejoras y recetas se construyen a partir de los números de `content/` (como ya hace `effectText`), no a mano.
  - Así no se desfasan cuando se rebalancea.
  - Test que compruebe que cada criadera tiene descripción generada.
- [x] **Criaderas** (nota 13). Cada tarjeta dice:
  - qué hace en una frase;
  - qué tienes ahora («+50 % ingresos»);
  - qué da el siguiente nivel;
  - cuánto cuesta.
  - Encima del árbol, explicar la Solera con un ejemplo con números de la partida: «Llevas X € esta apertura → traspasar ahora te da Y de Solera».
- [x] **Sala** (nota 14).
  - Camareros y PDA pasan a la categoría `sala`, nuevo grupo de Mejoras. Equipo se queda con cocineros, barman, Encargado y automatización.
  - Migración: si el Encargado tenía marcado «Equipo», marca también «Sala».
  - El cuello de botella con «Sala» lleva un botón que salta a la mejora. Mismo trato para barra y cocina.
  - Revisar el texto del tutorial que habla de la sala.
- [x] **Cuota como pulso** (nota 15).
  - Barra a dos colores «Tu bar ↔ Brunchify» en la tarjeta de cuota y en Barrio.
  - Texto principal: «Te faltan X €/s para ganarle a Brunchify en San Bernardo». Se calcula despejando `attraction` para que `shareTarget = 0,51`.
  - El porcentaje pasa a detalle.
  - Revisar el paso del tutorial y `FEATURE_INFO.barrio`.
- [x] **Recetas** (nota 23).
  - Bloque fijo en cada producto: «Receta nivel N: precio ×A · se pide ×B · coste ×C».
  - En el próximo hito: «al nivel 25, todo ×1,6».
  - Explicación de una línea en la cabecera de la Carta.

> **Hecha** en la rama `fase-3-explicaciones`, **a falta de probarla con 2 o 3 personas** («Hecho cuando»). Comprobada a 375, 430 y 1024 px con las partidas «Inicio», «Triana» y «Arenal», sin nada que se salga por los lados. El ritmo no cambia (ningún número del balance se ha tocado).
> Cambios sobre lo previsto:
> - Cada criadera lleva `per`, el número que usa el motor, y sus textos se escriben a partir de él. En «Pulso de tirador» solo el premio sale del dato; lo de la franja más ancha sigue siendo texto.
> - El ejemplo de la Solera va dentro de la tarjeta de Criaderas: lo ganado en la apertura, la Solera que daría traspasar y cuánto falta para el siguiente punto.
> - En el móvil, la tarjeta de los KPI («Contra Brunchify») enseña «+X €/s por facturar» y la barra. La frase completa y el detalle (tú, Brunchify, reputación) van en la tarjeta de Brunchify: en Barrio, o en la columna lateral desde 1280 px.
> - El bloque de receta sustituye al globo que lo explicaba. Lo que se pide por la receta (`recipeDemand`) pasa a ser una función del motor para que el texto use la misma.
> - Los multiplicadores se escriben sin ceros de relleno («×1,6», no «×1,60») con `mult` de format.ts.
> - Arreglo: el paso del tutorial de contratar camareros se daba por hecho solo, porque se empieza con uno (tú). Ahora pide otro.
> - La pestaña Equipo cambia el icono del camarero por el del cocinero.
> - La cuota, el bonus de la Solera y el primer punto de Solera ya no van escritos a mano en los textos (tutorial, Ajustes, Barrio): salen de `SHARE_TO_WIN`, `SOLERA_BONUS` y `SOLERA_DIVISOR`.
> - En la tarjeta «Contra Brunchify», el porcentaje nunca es la cifra grande: «+X €/s por facturar», «Ya basta» (la cuota sube sola) o el sello «Liberado».

**Hecho cuando** una persona que no conoce el juego explica, sin ayuda, cómo se libera un barrio, qué hace una receta, cómo se mejora la sala y qué compra con la Solera. Probarlo con 2 o 3 personas.

### Fase 4 · Escena, pixel art y compartir — notas 1, 10 (visual), 17, 21, 22, 27

- [x] **Cafetera**: una sola fuente de verdad. O la escena usa el sprite de la mejora, o se redibuja el sprite para que case con el de la escena (nota 1).
- [x] **Tercio**: botellín con la etiqueta roja y dorada y la chapa de Cruzcampo, sin texto ni logotipo (nota 17).
- [x] **Cortaita**: vaso de caña con la cerveza hasta la mitad y su espuma, para distinguirla del tercio y de la jarra (nota 17).
- [x] **Croquetas**: forma alargada con rebozado y sombra en el plato; que se apoyen en él (nota 17).
- [x] **Cuadro de La Macarena**: muralla el resto del año; en Cuaresma y Semana Santa, cuadro cofrade (paso de palio o nazareno con cirio) (nota 17).
- [x] **Jamones**: sprite nuevo con pezuña y su uve de grasa, enteros y sin empezar (nada de jamones cortados colgando). De 2 a 6 según el nivel del bar (`barLevel`) (nota 22).
- [x] **Cortaita sin cliente**: si `onPour()` no encuentra a nadie en la barra, el camarero se la bebe con su propia animación (nota 21).
- [x] **Parroquianos rehechos** (nota 10, parte visual). Que sean icónicos y divertidos:
  - caricatura exagerada, igual de altos que los clientes: silueta muy marcada (pelo, barriga, bufanda, capirote…) y colores más vivos que el resto;
  - sprite propio para cada uno, no variaciones de `randomCfg`: el generador con su caricatura encima ([regulars.ts](../src/scene/regulars.ts));
  - sitio fijo con su objeto (el periódico de Manolo, la bufanda…) y alguna animación suya;
  - al tocarlos, globo con su nombre y una frase suya (en la fase 5 se amplía el repertorio).
- [x] **Tarjeta para compartir** (nota 27).
  - Al liberar un barrio y desde la Libreta.
  - Imagen pixel art con el barrio, tu bar, la jornada y una frase sevillana.
  - Se genera en un `canvas` reutilizando la escena.
  - Se comparte con `navigator.share` si existe, o se descarga como PNG.

Los sprites nuevos siguen pasando el test de sprites (16×16, paleta). Para los props de escena, comprobar a ×2 y ×3.

> **Hecha** en la rama `fase-4-escena`, **a falta de compartir desde un móvil de verdad** (el navegador de escritorio descarga la imagen). Comprobada a ×2 (375 px) y ×3 (escritorio) con la partida «Arenal», sin nada que se salga por los lados. El ritmo no cambia.
> - Parroquianos: el generador de personas con su caricatura encima ([regulars.ts](../src/scene/regulars.ts)), en una rejilla de 16×24. Cada uno tiene su objeto, su animación (quieta con movimiento reducido) y una `frase` en [parroquianos.ts](../src/content/parroquianos.ts) que sale al tocarlo.
> - Jamones: patas enteras, sin empezar, con caña, uve de grasa, maza abultada, sombra y motas de curación. Con seis y la barra del móvil se solapan un poco.
> - El camarero se bebe la cortaita si no hay nadie en la barra (con movimiento reducido, solo el corazón).
> - Tarjeta: el PNG se prepara al pintarla para que `navigator.share` vaya pegado al toque (Safari). Si el navegador no comparte imágenes, la descarga e intenta copiar el texto con el enlace, y solo dice que lo ha copiado si es verdad.
> - `barLevel` pasa de `src/ui/` a [engine/level.ts](../src/engine/level.ts): lo usan la cabecera y la escena.

### Fase 5 · Parroquianos con voz propia — notas 10 (diálogos), 19

1. **Borrador en un documento de Claude.** Tú lo editas y lo apruebas antes de tocar código. Incluye:
   - frases por barrio (Triana: cerámica y la otra orilla; Nervión: fútbol; Santa Cruz: guiris…);
   - frases por evento (Cuaresma, Semana Santa, Feria, caracoles, verano, Velá, Navidad);
   - el repertorio de cada parroquiano: frases propias y frases que cambian con el evento o el barrio («Er Manolo en Semana Santa»).
2. Con el borrador aprobado:
   - `ChatCtx` gana `barrio`, `quincena` y `evento`.
   - Contenido en `content/dialogos.ts`, separado de la lógica de `chatter.ts`.
   - Prioridad al elegir frase: parroquiano + evento > parroquiano > evento > barrio > genérica, con un poco de azar para no repetir.
   - Test: todo parroquiano tiene al menos N frases, y todo evento y barrio tiene al menos una.

> **Hecha** en la rama `fase-5-parroquianos`. El borrador de los diálogos se aprobó en un documento de Claude, con tus retoques, y pasó tal cual a [content/dialogos.ts](../src/content/dialogos.ts). El ritmo no cambia (la escena no toca el motor).
> Cambios sobre lo previsto:
> - `ChatCtx` lleva `barrio` (id), `quincena` y `evento` (la lista de lo que pasa ahora). `chatCtx` usa las reglas del motor: la Velá cuenta donde está la freidora (Triana y El Salvador) y el derbi, solo los días de partido donde está su giro (Nervión y El Salvador). La escena usa las mismas: las guirnaldas de la Velá ya no salen fuera de Triana y el ambiente de derbi, solo el día del partido.
> - Las variantes de un parroquiano se dan por evento, por barrio o «fuera de» un barrio (Curro fuera de Triana).
> - Al tocar a un parroquiano, el globo enseña su variante del momento si la tiene; si le tocan varias (Navidad e invierno), cambia cada jornada. Si no tiene, sale su frase de siempre.
> - No se repite ninguna de las 8 últimas frases de la barra, tampoco las de quien se va enfadado. Si un montón se queda sin frases nuevas, se pasa al siguiente.
> - La prioridad es un reparto con azar: un parroquiano tira de lo suyo 3 de cada 4 veces y, si tiene variante del momento, la mitad de esas es la variante. Un cliente de paso oye el evento (30 %), el barrio (12 %), su tipo de cliente o una genérica.
> - Si hay parroquianos en la barra, uno de cada tres bocadillos es suyo.
> - Cómo habla cada parroquiano cuando no tira de lo suyo (`tipo` en el repertorio): el Pirri, como bético; Er Bufanda, como sevillista, y los demás como antes.

### Fase 6 · La freidora pasa a la Cocina y Triana gana la Noche de cante — nota 18

Cambio de motor. Requiere migración y rebalanceo.

- [x] **Freidora en la Cocina.**
  - El desgaste del aceite deja de depender de `twistLevel(s, 'freidora')` y pasa a depender de tener la mejora `freidora` (nivel > 0), en todos los barrios.
  - El ritmo de desgaste escala con los fritos servidos, no con el tiempo: «cuanto más fríes, antes se gasta».
- [x] **Panel del aceite** en Mejoras → Cocina:
  - indicador de color del aceite;
  - qué gana el jugador (fritos ×1,3 recién cambiado) y qué pierde (reputación con aceite quemado);
  - aviso cuando toca cambiarlo.
- [x] `aceiteGranel` (criadera), el parroquiano `trianero` y el logro `aceite` siguen funcionando. Revisar sus condiciones.
- [x] **Noche de cante** (giro nuevo de Triana).
  - Mejoras de cuadro flamenco con `onlyBarrio` Triana: cantaor, guitarrista y bailaora.
  - Solo actúan en la franja de noche, ocupan aforo y suben la reputación y la demanda de bebida.
  - Sprites nuevos y su reflejo en la cámara (tablao al fondo de noche).
  - El Salvador (todos los giros en versión suave) lo recibe también.
  - Actualizar `twistBlurb`, `BarrioIntro` y la Libreta.
- [x] Partidas guardadas: `twist.aceite` ya existe; comprobar que una partida a medias en Triana no se rompe. Test de migración.
- [x] `npm run simulate`: recalibrar el `rival` de Triana y los siguientes si cambian los días por barrio.

> **Hecha** en la rama `fase-6-freidora-cante` y probada en un móvil de verdad antes de mergearla. Comprobada con la partida «Triana con cante» a 375 px y en escritorio, sin nada que se salga por los lados.
> Cambios sobre lo previsto:
> - El aceite vive en [engine/freidora.ts](../src/engine/freidora.ts), fuera de los giros. Sus tramos (nuevo, aguanta, sucio, quemado) están en `ACEITE_TRAMOS`, y el panel lee de ahí sus textos.
> - El desgaste va por la parte de fritos entre las tapas servidas. Con un 35 % (Triana con freidora) dura 40 minutos; con el 50 % de El Arenal, unos 28. Por mucho que se fría, nunca dura menos de 20. Con un número de fritos absoluto, en los barrios grandes se quemaría en segundos.
> - Lo cambia solo el Encargado, si lleva la Cocina, al bajar del 30 %. También sin conexión. (Hasta #41 también lo hacía el aceite a granel, que ahora abarata el cambio.)
> - Sin conexión el aceite se gasta, pero no baja de «sucio» (el tramo que antes se llamaba «cansado»): con la freidora desde San Bernardo, quien cierra el juego sin Encargado no se encuentra el bar hundido. Si ya estaba quemado al irse, se queda así.
> - El aviso de «toca cambiarlo» pasa de la pestaña Barrio a Mejoras, y solo sale si nadie lo cambia por ti.
> - Curro sale con 10 cambios hechos en Triana (`stats.aceiteChangesTriana`). La migración v3 → v4 da por hechos en Triana los cambios de antes, porque solo se podía cambiar allí.
> - El cuadro flamenco son tres mejoras de Equipo: cantaor (reputación), guitarrista (demanda de bebida) y bailaora (clientes). Solo actúan de noche, y cada nivel ocupa un 1,5 % del aforo, con un tope del 40 %. Los números están en `CANTE` ([upgrades.ts](../src/content/upgrades.ts)) y los textos salen de ellos.
> - La Velá pasa al giro nuevo de Triana: sigue dando +30 % de clientes y de fritos en Triana y, a medias, en El Salvador.
> - En la cámara, de noche, el cuadro de la pared deja sitio a un tablao con telón y los artistas contratados. Si la pared no da para todo, manda el tablao.
> - Ritmo: Triana no cambia (día 0,71). El perfil oficina llega a El Salvador el día 39 (antes, el 43,4) y el casual, el 145,75 (antes, el 147,75). La Solera final del perfil oficina baja de 683.063 a 571.262, porque son menos días. Queda dentro del objetivo de unos 40 días (con `CAL=1` el simulador cuadra justo en el día 40), así que no se toca ningún `rival`.


### Fase 7 · Eventos con decisión — nota 24 (y refuerza la 19)

Cambio de motor, guiado por datos. Primero Semana Santa, Feria y Navidad; si funcionan, el resto.

- [x] **`content/eventos.ts`**. Cada evento define:
  - texto de entrada y de salida;
  - productos de temporada;
  - 2 o 3 opciones, incluida «no hacer nada» sin castigo.
  - Las opciones **retocan `Mods` existentes** (tráfico, aforo, precios, demanda por producto…), sin mecánicas nuevas.
  - Ejemplos a afinar:
    - Semana Santa: «Abrir de madrugada» (más aforo y clientes de noche, más gasto en personal).
    - Feria: «Montar caseta», que generaliza la caseta de Los Remedios.
    - Navidad: «Cenas de empresa» (reservas que ocupan aforo a cambio de ingresos seguros).
- [x] **Giros de barrio**: en La Macarena (Semana Santa) y Los Remedios (Feria) el evento se amplifica y suma una opción exclusiva. Fuera del evento, el giro hace lo de hoy.
- [x] **Estado**: `GameState.eventos` con la opción elegida por evento y año. Valor inicial en `createInitialState` y test de migración. Todo determinista.
- [x] **Sin elegir**: el Encargado y el modo sin conexión cogen la opción más segura. El simulador hace lo mismo, para que el balance la incluya.
- [x] **UI**:
  - tarjeta al empezar el evento, también en la franja de calendario de la fase 2;
  - toast de entrada y salida;
  - la carta marca los productos de temporada.
  - Textos de efecto generados a partir de los números.

> **Hecha** en la rama `fase-7-eventos-decision`, **a falta de probarla en un móvil de verdad**: es una fase de motor y no se mergea hasta entonces. Comprobada con la partida nueva «La Macarena en Semana Santa» (`?fixture=macarena`) a 375 px, sin nada que se salga por los lados.
> Cambios sobre lo previsto:
> - Los eventos y sus opciones están en [content/eventos.ts](../src/content/eventos.ts), sin ninguna cifra escrita en los textos. La lógica y los textos de efecto, en [engine/eventos.ts](../src/engine/eventos.ts).
> - Las opciones suman encima de lo que el evento ya daba. «Lo de siempre» deja solo eso.
> - Navidad estrena producto de temporada: **mantecados de Estepa**, todo diciembre y desde el primer barrio. El logro «De tó» ahora pide los 21 productos.
> - Con el Encargado, si no has elegido, él coge la segura al empezar el mediodía (12:30 en el reloj de barra); si lo contratas más tarde, la coge en cuanto llega. Sin él, puedes elegir durante toda la jornada del evento.
> - Sin conexión, se coge la segura solo si el evento empieza con el bar cerrado. Si te fuiste a mitad de evento sin elegir (o recargas la página), a la vuelta aún eliges tú.
> - Al traspasar, el bar nuevo vuelve a elegir: así, quien llega a La Macarena en plena Semana Santa puede coger el palco.
> - «Montar caseta» es la caseta para todos los barrios. En Los Remedios se suma a la mejora Caseta de Feria, que sigue siendo lo de su giro.
> - La opción exclusiva de La Macarena y Los Remedios sale también en El Salvador, a medias, como los giros.
> - La tarjeta para elegir sale arriba de cada pestaña hasta que eliges, en el móvil y en escritorio (en escritorio, solo en la tarjeta del calendario costaba encontrarla). Después, lo elegido se resume en el calendario. La franja del calendario dice «Elige qué hacer» o lo elegido.
> - La Navidad sigue dando +30 % de clientes, ahora contado como «compras de Navidad»: las cenas de empresa pasan a ser una opción.

### Fase 8 · Ritmo y Solera — notas 20 y 25

Va al final porque las fases 6 y 7 cambian la economía. Se mide con las métricas de la fase 0 y los umbrales de «Ritmo y Solera».

- [x] **Muros de progreso**: bajar el hueco máximo sin compras de 6 h a ≤ 1 h, por ejemplo con mejoras intermedias más baratas o con picos en la curva de costes. Mantener que el juego activo (el grifo) rinda más que el pasivo. *(Baja a unas 2 h, en la banda «iterar», con aviso de atasco.)*
- [x] **Primer traspaso** del perfil casual en ≤ 30 min.
- [x] **Solera en cientos** al final de la temporada 1. Opciones a medir:
  - bonus pasivo decreciente (p. ej. 2 % por punto hasta 100 y luego raíz);
  - divisor más alto en `soleraGain`;
  - criaderas que escalen sin tope duro.
- [x] Recalibrar los `rival` de [barrios.ts](../src/content/barrios.ts) con `CAL=1 npm run simulate` para mantener unos 40 días (oficina). Apuntar aquí los días del perfil casual.
- [x] **Partidas viejas**: conversión proporcional de la Solera con la fórmula nueva, conservando los niveles de criaderas, con aviso al cargar. Test de migración y subida de `SAVE_VERSION`.
- [ ] Prueba con 3 a 5 amigos: ¿vuelven al día siguiente sin pedírselo?

> **Hecha** en la rama `fase-8-ritmo-solera`, **a falta de probarla en un móvil de verdad** y de la prueba con amigos.
> Cambios sobre lo previsto:
> - **Solera nueva** ([engine/solera.ts](../src/engine/solera.ts)): cada punto multiplica los ingresos un 3,12 %, compuesto (75 puntos son ×10). Un traspaso suma la «crianza» de la apertura (la raíz cúbica de lo ganado) a la que ya pesa tu Solera, así que el poder crece como siempre, pero los puntos se cuentan en cientos y traspasar mil veces con poco no da nada. Traspasar un barrio liberado da al menos 1 punto.
> - **Hitos**: al nivel 10 y luego cada 25, ×1,4 cada uno. El Encargado se plantea comprar de golpe hasta el siguiente hito: era lo que dejaba los muros de 6 h, ahorrando para mejoras que crecen ×12 por nivel.
> - **Criaderas** abaratadas a la escala nueva: de 1 a 5 puntos, con crecimiento más suave.
> - **San Bernardo**: Brunchify factura 1 €/s, y se libera en unos 23 min.
> - **Aviso de atasco**: la pestaña Solera (y su punto en la navegación) avisa cuando llevas 1 h de apertura sin comprar nada y traspasar ya se nota, o cuando la apertura ha criado más de lo que pesa tu Solera. Usa los mismos umbrales que el bot del simulador. El rato sin conexión no cuenta.
> - **Partidas viejas** (`SAVE_VERSION` 5): la Solera se convierte en proporción al camino de la temporada, en escala logarítmica. El final de la temporada 1 de antes (570.053) queda en el de ahora (546), porque los barrios se recalibraron con la Solera nueva y conservar el multiplicador viejo te dejaba unas 1.700 veces más flojo. La Solera sin gastar baja en la misma proporción, las criaderas se quedan y Er Manolo lo cuenta hasta que pulsas «Entendido».
> - **Simulador**: el perfil casual mira cada 5 min en su primera sesión; `RIVALES=[…]` prueba rivales sin tocar barrios.ts; `GAP=1` y `GAP=2` explican el hueco más largo.
>
> Ritmo (`npm run ritmo`):
>
> | Métrica | Oficina | Casual |
> |---|---|---|
> | Primer traspaso | 1,0 h (antes, 3,7 h) | **25 min** (antes, 4,0 h) |
> | Hueco máximo sin compras jugando | 2,3 h (antes, 6,3 h) | 2,0 h (antes, 6,0 h) |
> | Final de la temporada 1 | día 38 · 344 h · 46 traspasos (antes, día 39) | día 88,75 · 178 h · 37 traspasos (antes, día 151) |
> | Solera al final | **546** (antes, 570.053) | **544** (antes, 351.545) |
>
> Pendiente medido: el hueco sigue en la banda «iterar» (2–2,3 h). No se ha medido si el Encargado comprando hasta el hito sin conexión cambia la proporción entre grifo y juego pasivo: el premio del grifo escala con lo que facturas, así que no debería.

### Fase 9 · Móvil pequeño y guiado — notas 28 a 33

Sale de la primera prueba con alguien de fuera, en un iPhone 13 con Safari sin instalar, que es como jugará casi todo el mundo. Se mide a 390×664.

- [x] **Grifo en el vaso** (nota 28):
  - el botón «Mantén pa’ tirar» sale hasta la 3ª cortaita de libro (`stats.perfectPours`); después se tira manteniendo pulsado el vaso, y la barra espaciadora sigue igual;
  - al quitarlo, Er Manolo avisa: «Ya sabes tirar: ahora mantén el vaso»;
  - el veredicto sale flotando sobre el vaso, sin ocupar sitio en la fila: la fila no cambia de tamaño y queda más baja;
  - el enfriamiento se ve en el propio vaso;
  - en Ajustes, una opción para recuperar el botón.
- [x] **KPI en una línea** (nota 29): en móvil, beneficio, cuota y fecha del calendario en una fila; al tocarla se despliegan las tarjetas y la franja del calendario. Se recuerda abierta o cerrada. El tutorial que señala un KPI (`#kpi-cuota`) la despliega.
- [x] **Navegación con «Más»** (nota 31): abajo, Carta, Mejoras, Equipo y Barrio (según se vayan revelando); «Más» abre un menú lateral con Datos, Solera, Libreta y Ajustes, y lleva el punto de aviso si alguna de ellas lo tiene.
- [x] **Secciones nuevas como tarjeta** (nota 30): al revelarse una sección sale una tarjeta fija de Er Manolo con qué es y un botón «Ver» que lleva a ella. No caduca hasta abrirla o cerrarla. Logros, parroquianos y demás siguen como avisos breves.
- [x] **Tutorial con foco** (nota 32):
  - en las comandas de tocar, todo oscuro menos lo que hay que pulsar; si está en otra pestaña, primero la pestaña (o «Más»);
  - en las de esperar (beneficio, cuota) no hay foco: la comanda señala el KPI;
  - siempre hay un «Saltar tutorial» pequeño, con confirmación;
  - cada comanda dice dónde está lo que pide («En Mejoras, compra Fogones»).
- [x] **App instalada** (nota 33): barra de estado negra opaca y navegación inferior que rellena el hueco del indicador de inicio. Comprobarlo en el iPhone.
- [x] Lista de comprobación de móvil, también a 390×664.
- [ ] Prueba en un iPhone real (Safari e instalada) antes de mergear.

> **Hecha** en la rama `fase-9-movil-pequeno`, **a falta de probarla en un iPhone real**, en Safari e instalada.
> A 390×664, el contenido pasa de 278 px (el 42 % de la pantalla) a unos 410 px.
> Cambios sobre lo previsto:
> - **Grifo**:
>   - El vaso tira siempre, también mientras está el botón. Sin botón se llega con el tabulador.
>   - El veredicto flota sobre el vaso, también en escritorio. La racha va en una columna de ancho fijo.
> - **KPI en una línea**:
>   - Lleva también la reputación (★), que es a donde lleva el «Ver» de esa sección.
>   - La fecha va en corto («2ª ago»).
>   - El tutorial no la despliega: la comanda de la cuota señala la cuota de la propia línea.
> - **«Más»**:
>   - Cuando estás en una de sus pestañas, enseña el nombre de esa pestaña.
>   - Las pestañas nuevas llevan el punto dorado, también dentro del menú.
> - **Secciones nuevas**:
>   - No salen mientras dura el tutorial; las que se abren en ese rato esperan su turno.
>   - «Ver» abre la pestaña, o baja hasta el panel y lo señala (cuello de botella, reputación, calendario).
>   - Las partidas viejas dan por vistas las secciones que ya tenían (`SAVE_VERSION` 6).
> - **Foco**:
>   - Primero se pone en la bienvenida del barrio («Al lío»).
>   - En las comandas de comprar, solo se pone cuando ya te llega la caja. Antes cuenta como de esperar, para poder tirar cortaitas.
>   - La comanda del cuello señala el panel del cuello de botella, que es lo que explica.
>   - El foco no atrapa el teclado: solo bloquea toques y clics.
> - **App instalada**: barra de estado `black` y fondo de la navegación (`bg-2`) bajo el `body`, por si iOS deja hueco abajo.

### Fase 9b · El grifo en la barra — notas 34 y 35

Tras mergear la fase 9, en el iPhone 13 seguía faltando sitio y tirar en el vaso se jugaba peor.

- [x] **Grifo en la barra** (nota 34): botón redondo «Tirar» en el centro de la barra de pestañas (Carta, Mejoras, Tirar, Barrio y Más) y sin franja del grifo en móvil.
  - Mientras se mantiene, sale un vaso grande encima, en un portal por encima de todo (también del foco del tutorial).
  - La racha va en una chapita («Racha N · +X %») y el enfriamiento en un aro.
- [x] Se quita lo de aprender a tirar en el vaso (`conBotonGrifo`, la opción de Ajustes y el aviso de Er Manolo). En tableta y escritorio vuelve el botón de siempre.
- [x] **Cabecera en una línea** (nota 35).
- [x] **Calendario dentro de los KPI desplegados (móvil)**: es una tarjeta más de la rejilla. Con un número impar de tarjetas ocupa el hueco de abajo a la derecha, y si no, va a lo ancho. Lleva la quincena en corto y sin jornada, y desaparece la franja aparte.
- [x] La chapita de la racha va en una línea, centrada encima de «Tirar», sin taparlo.
- [ ] Prueba en un iPhone real antes de mergear.

> **Hecha** en la rama `fase-9b-grifo-en-la-barra`, a falta del iPhone.
> A 390×664, el contenido pasa de 409 px a **484 px** (antes de la fase 9 eran 278). Ahora ocupan:
>
> | Parte fija | Alto |
> |---|---|
> | Cabecera | 46 px |
> | Línea de KPI | 53 px |
> | Barra con el grifo | 50 px |

### Fase 10 · Tirar y deslizar — notas 36 y 37

Decidido con `/grilling` el 2026-12-07.

- [x] **Vaso grande** (nota 36): al tirar se oscurece el fondo y el vaso ocupa el 52 % del alto (hasta 440 px), igual en el móvil y en el ordenador; así cabe debajo la tira de la barra a 390×664.
- [x] **Tirada más difícil**:
  - la franja de libro sale en cada tirada a una altura distinta (del 65 al 90 %), elegida por el motor con `rand(s)`;
  - el vaso se llena a ritmo desigual: acelera al final;
  - el margen de libro baja de ±3,5 % a ±2,5 % (la criadera «pulso» lo sigue ensanchando).
- [x] **Deslizar hasta el cliente**:
  - al soltar, el vaso baja a una tira de barra en la misma ventana y hace una sola pasada que se va frenando (de 1 a 1,5 s); se toca, o se pulsa la barra espaciadora, para pararlo;
  - el cliente es uno de los que están en la barra de la escena (cada uno a su distancia); sin nadie, Er Manolo en la punta;
  - tres zonas: delante del cliente, propina (×1,5); un poco antes, lo normal; pasado o sin tocar, se cae, se rompe, no se cobra y la racha se queda a la mitad (al principio era a cero, pero alargaba la partida: ver el ritmo abajo);
  - la criadera «pulso» ensancha también la zona de propina.
- [x] **Celebración**: al clavarla rebosa espuma (más con más racha) y sale el sello «¡Clavá!». Al romperla, cristales, un sello que va cambiando («¡Crash!», «¡Cataplán!», «¡Al suelo!»…) encima de la punta de la barra, un temblor corto y, una de cada tres veces, una frase de Er Manolo debajo de la barra (la ventana aguanta 2,2 s para leerla; pulsar otra vez la cierra y tira la siguiente).
- [x] **Vasos rotos**: contador en las estadísticas y logro «Manos de mantequilla» a los 25.
- [x] **Tutorial**: la primera cortaita le llega sola a Er Manolo («ahora pásamela que estoy seco»); desde ahí van siempre el deslizamiento, la franja que cambia y el ritmo desigual.
- [x] El **Tirador automático** ni rompe ni deja propina.
- [x] **Simulador**: de cada 6 tiradas, el bot hace 3 con propina, 2 normales y 1 rota.
- [x] El marco de puntos del resaltado va por dentro del elemento (nota 37).
- [ ] Prueba en un iPhone real antes de mergear.

> **Hecha** en la rama `fase-10-tirada-y-deslizar`, a falta del iPhone.
> - Todo el gesto vive en [tirada.ts](../src/ui/panels/tirada.ts) (llenar, soltar, frenar) y [VentanaTirada.tsx](../src/ui/panels/VentanaTirada.tsx) (la ventana). El botón de tirar, en sus tres sitios, solo abre y cierra el grifo, y la barra espaciadora la escucha la ventana (una sola vez).
> - La cámara apunta en `sceneBus.barra` quién está en la barra y a qué distancia, y la cortaita va en la escena al mismo cliente. Si la cámara no está pintada (otra pestaña), el cliente sale a una distancia al azar.
> - **Ritmo** (oficina / casual): final de la temporada 1, día 38,1 / 89,75 (antes, 38 / 88,75); hueco máximo, 3,0 h / 2,0 h (antes, 2,3 / 2,0). Con la racha a cero al romper, el casual se iba al día 95,75.
> - Sin nadie en la barra, en la ventana se le desliza a Er Manolo; en la cámara se la sigue bebiendo el camarero, porque Er Manolo no siempre está en la escena.

## Issues abiertas (diciembre 2026): orden de trabajo

Las 14 issues abiertas (#15–#35) se agrupan en cinco bloques; #38 y #39, que llegaron después, van en los bloques E y D, y #41 y #43 (9 de diciembre, tras el bloque D) abren el bloque E. #35 pasa a un bloque propio, el G; antes va el F, que replantea el tutorial tras revisarlo a fondo (9 de diciembre). El orden sale de tres cosas: **primero el motor y el balance, luego la UI que depende de ellos**; los archivos que tocan varias issues (para no pisarse), y que lo que cambia el ritmo se mida una sola vez al final de cada bloque.

**Dónde chocan las issues:**

| Archivo | Issues |
|---|---|
| [steps.ts](../src/ui/tutorial/steps.ts) y [Tutorial.tsx](../src/ui/tutorial/Tutorial.tsx) | #15, #16, #17, #18, #21, #33 |
| [charlas.ts](../src/ui/tutorial/charlas.ts) (Manolo por estado) | #33, #21, #41, #43 |
| [criaderas.ts](../src/content/criaderas.ts) y `SAVE_VERSION` | #41 |
| [Toasts.tsx](../src/ui/overlays/Toasts.tsx) (lo que añade avisos) | #20, y después #17, #22, #26, #33, #35 |
| [RivalCard.tsx](../src/ui/panels/RivalCard.tsx) y [KpiStrip.tsx](../src/ui/layout/KpiStrip.tsx) | #15, #16, #26, #38, #39 |
| `liberated`, la cuota en [tick.ts](../src/engine/tick.ts) y [prestige.ts](../src/engine/prestige.ts) | #26, #39 |
| Reputación (`repBonus`, el Párroco, `FEATURE_INFO.reputacion`) | #35, #38 |
| `types.ts` y `createInitialState` (campos nuevos) | #17, #22, #26, #33, #35, #38, #39 |
| [BarraTab.tsx](../src/ui/tabs/BarraTab.tsx) (la Carta) | #27, #35 |
| [upgrades.ts](../src/content/upgrades.ts) y MejorasTab | #24, #35 |
| Balance (`npm run simulate` y `npm run ritmo`) | #18, #35, #38 (y comprobar #26 y #39) |

### Bloque A · Arreglos rápidos (sin estado ni balance)

1. **#24** · La cafetera y el resto del equipo dicen a qué etapa afectan. Solo textos; mejor si se generan desde `station`. ☑ *Hecha: la línea de efecto de cada mejora dice su etapa (se genera desde `station`/`mult.target` en UpgradeRow); la cafetera y la cámara lo dicen también en su texto.*
2. **#27** · Aviso de temporada antes de comprar. `seasonText` ya existe; solo se cambia la tarjeta de la Carta. Va antes que #23, que lo reutiliza. ☑ *Hecha: la tarjeta sin comprar avisa en dorado de cuándo se sirve y en cuántas jornadas empieza a venderse; ya en la carta, se sigue viendo en pequeño.*
3. **#20** · Toasts de 30 s y en cola mientras se tira. **Va antes que todo lo que añade avisos** (#17, #22, #26, #33, #35) y que el tutorial nuevo (#15), cuyos anuncios de sección salen como toasts. ☑ *Hecha: duran 30 s desde que se ven, como mucho 3 a la vez; mientras la tirada no ha acabado esperan en cola, y con más de uno sale «Cerrar todos».*
4. **#29** · «Avisar de un fallo o dar ideas» en Ajustes y en «Más». Aislado; se puede hacer en cualquier momento. ☑ *Hecha: tarjeta en Ajustes con «Avisar de un fallo» y «Dar una idea», y entrada en «Más» que lleva a ella; la versión sale del package.json y el commit al compilar.*

### Bloque B · Fase 11: primeros minutos sin agobios (épica #19)

5. **#18** · 0 € hasta la primera cortaita y que la carta pese más que Mejoras al principio. **Primero**, porque cambia la economía de los cinco primeros minutos, y de ella cuelgan los umbrales de `reveal.ts` y los `alcanza` de cada paso. Hoy se empieza con `START_CASH = 10` y los clientes cobran solos desde el segundo 0. Ritmo medido en la PR. ☑ *Hecha: la partida nueva empieza con 0 € (`START_CASH_PARTIDA`; tras un traspaso sigue `START_CASH`) y el bar abre con la primera cortaita (`barAbierto`): antes, los clientes esperan sin pagar ni contar como perdidos. Los tres primeros pasos dicen menos y piden «tira otra», la receta de la cortaita se sube dos veces antes de ver Mejoras, y un test mide que en los 5 primeros minutos más de la mitad sale de tirar a mano.*
6. **#15 + #16 juntas** · Tutorial por partes, foco más oscuro, calendario antes, paso del widget de Brunchify y objetivo del 51 % claro (marca en el medidor y lo que falta). Las dos reescriben el orden de `STEPS` y los `data-tuto` de RivalCard y KpiStrip, así que es una sola PR. La revelación pasa a depender del paso del tutorial en partidas nuevas; las viejas siguen con las reglas de `RULES`. Hay que revisar `FEATURE_INFO`, `SECTION_TIPS` y `hints.ts`. ☑ *Hecha: en partidas nuevas (`tutorial.v2`, que `migrate` deja apagada en las de antes) cada sección sale cuando Manolo llega a su paso (`TUTO_PASOS`/`TUTO_FEATURE` en reveal.ts, con test de que coinciden con `STEPS`), y lo que no tiene paso espera al final del tutorial. Pasos nuevos de leer, con «Entendido»: el objetivo del 51 % (tras la primera de libro) y el calendario (antes de la cuota); el de la cuota habla del objetivo. El foco tapa al 85 % y las comandas de esperar ponen un velo suave que no bloquea, con huecos para el objetivo, el grifo y la comanda. El medidor lleva la marca dorada del 51 % y dice cuántos puntos faltan, también en móvil.*
7. **#17** · Evento con guion como último paso. Depende del orden final de #15. Marca de «ya salió» en el estado; las partidas que `migrate` da por tutoriales hechos no lo ven. Con test. ☑ *Hecha: «Noche de derbi» (`EVENTO_TUTORIAL`, sprite `tele`) sale al llegar al último paso, una vez por partida (`tutoEvento` en el estado), y solo en partidas con `tutorial.v2`. El paso no se cumple hasta que eliges; lo elegido dura hasta el final de la franja (al menos 2 min, si no, sigue en la siguiente) y avisa al acabar. Mientras el foco bloquea, los avisos esperan en cola para no caer dentro del hueco.*
8. Cerrar **#19** después de probarlo con 2–3 personas que no hayan jugado nunca, en móvil.

### Bloque C · Er Manolo explica lo que llega después

9. **#33** · El Encargado: comanda al contratarlo, foco en «Órdenes al encargado» y botón «Marcar todo / Desmarcar todo» (método nuevo en `GameStore`). Crea el **disparador por estado** de Manolo, no por abrir una pestaña. Para que salga una vez por partida basta `tutorial.tips` (no se borra al traspasar), así que con `encargadoFijo` no se repite. ☑ *Hecha: `charlas.ts` define las charlas de Manolo que saltan por estado (`charlaPendiente`), una vez por partida, nunca durante el tutorial ni con la bienvenida del barrio delante; `CharlaManolo.tsx` las enseña con el foco paso a paso («Sigue», «Entendido», «Ya lo sé»). La del Encargado explica qué hace (cada `ENCARGADO_CADA` s, sin conexión, la segura a las `clockAt(ENCARGADO_ELIGE)`, el aceite con la Cocina) y señala «Órdenes al encargado», que tiene «Marcar todo / Desmarcar todo» (`setAutobuyTodas`). El bocadillo del foco ya no se sale de la pantalla con objetivos altos.*
10. **#21** · Consejo de Solera («aún no te compensa / ahora sí») con los umbrales de `traspasoCompensa` y cuánto multiplicaría traspasar ahora. Reutiliza el disparador de #33. ☑ *Hecha: en Solera, Manolo dice «ahora sí» con los umbrales de `traspasoCompensa` y cuánto multiplica traspasar (`multTraspaso`); si aún no, cuánto hay que ganar para que compense y cuánto dará entonces (`cuandoCompensa`, con test de que coincide con el umbral). La primera vez que compensa salta la charla «traspasar» con el foco en el traspaso.*

*Ajuste tras probarlo (9 de diciembre): el tutorial ya no pide poner la Tostá (40 €), que dejaba un buen rato con todo apagado y solo el grifo. Tras las dos mejoras de la receta van directos los fogones, y Manolo dice ahí que luego se ponga alguna tapa en la Carta.*

### Bloque D · Estadísticas, calendario y Brunchify

11. **#22** · Estadísticas nuevas (desperdiciadas, barrios liberados, eventos, cobrado sin conexión). Solo campos nuevos en `Stats`: `migrate` los rellena y no hace falta subir `SAVE_VERSION`. Va antes que #26 y #35 para que lo nuevo ya se cuente desde el principio. ☑ *Hecha: «Toda la vida» cuenta las cortaitas a mano que se quedan cortas o rebosan (y lo que se deja de cobrar frente a una de libro), los barrios liberados (y las veces, con las temporadas), los eventos vividos y los que eliges tú, y lo cobrado sin conexión. Se cuenta desde esta versión; las partidas viejas empiezan a cero.*
12. **#23** · «Ver el año» en el calendario, con los datos del motor. Después de #27. ☑ *Hecha: el calendario tiene un «Ver el año» con las 24 quincenas de septiembre a septiembre, sus eventos con efecto, los productos de temporada (los que aún no conoces salen como «¿?»), la estación y la quincena de hoy marcada. Todo sale de `anio()` y `eventsAtQ`. Las hojas se apilan: Escape cierra solo la de arriba.*
13. **#39** · Un barrio liberado hay que mantenerlo: por debajo del 51 % empieza una cuenta atrás de una jornada (en tiempo de juego), y si se acaba, se pierde «liberado» y el traspaso al siguiente. La libreta, los logros y el final visto se conservan; reconquistar da un aviso corto, sin celebración. También sin conexión y al cargar partidas viejas. **Antes que #26**, porque cambia la regla de `liberated` sobre la que #26 pone su excepción. Comprobar el ritmo (el bot traspasa en cuanto libera, así que no debería cambiar). ☑ *Hecha: `defensaTick` en el motor. Con el barrio liberado y la cuota por debajo del 50,5 % (medio punto de margen para que no salte con cada vaivén) empieza una jornada de cuenta atrás. Mientras dura se puede traspasar; al volver al 51 % se cancela, y si se acaba, Brunchify recupera el barrio. Reconquistarlo en el mismo bar da un aviso corto, sin confeti ni logros. Se ve en la casilla de cuota, en la tarjeta de Brunchify, en Solera y en el informe sin conexión. Las partidas de antes empiezan la cuenta atrás al cargar, sin que corra mientras no estabas.*
14. **#26** · Brunchify cierra al 100 %: marca por barrio, cuota fija, escena de la persiana una vez y logro. Un barrio cerrado al 100 % ya no puede entrar en la cuenta atrás de #39. Va después de #16 (RivalCard) y **antes que #35**, porque la reputación alimenta la cuota. Comprobar que el ritmo no cambia. ☑ *Hecha: con el barrio liberado y la cuota en el 99,5 % (se ve como «100 %»), Brunchify cierra (`cierreTick`). En `cerrados[barrio]` la cuota queda fija al 100 %, no hay campañas ni cuenta atrás, y se gana el logro «Echa la persiana, Pelayo». La escena «Cám 2 · Brunchify» con la persiana bajando sale una vez (`persiana`, también si pasa sin conexión), después del informe y del final. La temporada nueva borra las persianas.*

### Bloque E · Avisos y freidora (#43, #41) y Cinco estrellas (#38)

Una sola PR. Las dos issues nuevas son pequeñas y tocan sitios que #35 no toca, así que van primero y el ritmo se mide una vez al final, ya con #38.

15. **#43** · Charla de Manolo al llegar por primera vez a Triana: hay parroquianos y logros que solo salen en ciertos barrios, y se ven en la Libreta. Reutiliza `charlaPendiente` de #33 (una vez por partida, nunca en el tutorial ni con la bienvenida del barrio). El ejemplo sale del `hint` de Curro, que es de Triana, sin texto nuevo con números. ☑ *Hecha: la charla «barrios» salta solo en Triana (`BARRIO_CHARLA`), con la Libreta ya a la vista, y señala la cabecera de Parroquianos (con la pista de Curro tal cual) y la de Logros (con «Toda la Madrugá abierto»). `Card` acepta `tuto` para marcar su cabecera.*
16. **#41** · Verificar con tests que el Encargado cambia el aceite con la Cocina marcada (también sin conexión) y que sin ella nadie lo hace. Después, «Aceite a granel» deja de cambiar el aceite solo y pasa a **abaratar el cambio** (cifra en `per`, entre el 30 y el 40 %), aplicado por `Mods`. Se queda el nombre y el id (comprar a granel es comprar más barato), así que quien ya la tiene la conserva con el efecto nuevo, sin migración. El cambio automático queda solo para el Encargado, que se contrata antes que la Solera. ☑ *Hecha: tests de que el Encargado con la Cocina lo cambia al bajar del 30 % y lo paga, que sin caja o sin la Cocina nadie lo hace, y que sin conexión sigue cambiándolo. «Aceite a granel» abarata el cambio un 40 % (`mods.aceite`, que usa `aceiteChangeCost`); se elige el tope del rango porque el cambio es unos 20 s de ingresos cada ~40 min y el ahorro apenas mueve el ritmo.*
17. **#38** · Premio a las 5 estrellas: +15 % de ingresos con histéresis (se gana con ≥ 4,9 y se pierde con < 4,8), avisos y nota en el KPI; el Párroco pasa a «Bendición» (la reputación baja a mitad de velocidad). **Antes que #35**: es el premio por el que merece la pena cuidar la reputación, y así el ritmo de #35 se mide ya con él. Como la reputación vuelve a 3 al traspasar, la marca se apaga en `resetRun`. Ritmo medido en la PR. ☑ *Hecha: `cincoEstrellas` en el estado y `cincoTick` en el motor (umbrales en `CINCO_ESTRELLAS`, en economy.ts); el +15 % va por `m.income`. Avisa al ganarlo (dorado) y al perderlo (discreto); el KPI de Reputación lo dice en la etiqueta («5★ · +15 %»), también en móvil, y la estrella compacta se pone dorada. El Párroco da la Bendición (`mods.repBajada` = `BENDICION`), que solo frena la bajada, también en la Alameda. Textos de `FEATURE_INFO.reputacion` y del Párroco generados o revisados. Ritmo: oficina igual (El Salvador día 38,11, antes 38,12); casual llega antes a todos los barrios (Cartuja día 62,04, antes 66,75) y libera El Salvador por primera vez el día 84,75 (antes 87,75), pero lo pierde y recupera varias veces hasta el 96,75 (antes 89,75): con la regla de #39, quien mira cada hora no llega a defenderlo. Queda apuntado para revisar con #35.*

### Bloque F · Tutorial sin bloqueos ni esperas (9 de diciembre)

Una sola PR, antes de Fama. Sale de recorrer el tutorial entero con Playwright (móvil a 390×664 y escritorio) y de medir con el motor cuánto espera un jugador que tira cada 4–8 s.

**Lo que se encontró:**
- **Bloqueo sin salida en móvil** (en «Mejora la receta» y «Contrata otro camarero»). Cuando llega la caja con el velo suave puesto, que es lo normal, el velo pasa al 85 % y bloquea, pero no baja hasta el botón. Es el mismo `<Foco>` reutilizado, y `scrollIntoView` solo salta si cambia el elemento. El hueco y el bocadillo quedan fuera de pantalla, el velo no deja hacer scroll y «Saltar tutorial» no se ve. Solo se sale recargando. Es el «se señala pero no se ilumina».
- **El paso del cuello no ilumina nada en móvil.** El objetivo está en Carta y el paso no tiene `tab`. **En escritorio**, los avisos de parroquiano y de logro caen justo encima del hueco.
- **El paso del calendario** ilumina un botón: si se toca, la hoja del calendario tapa el «Entendido».
- **Esperas con velo:** 32–48 s para la receta, 40–80 s para los fogones, y **9–15 min** para llegar a 0,30 €/s si solo se hace lo que pide Manolo (3–5 min comprando libremente). El tutorial completo dura 10–19 min.
- **Textos dobles:** el de Manolo sale en la comanda y en el bocadillo, la bienvenida repite cómo tirar y la tarjeta de «Nueva sección» de Mejoras habla a la vez. **Fogones marca +0 €/s** (aún no hay tapa) mientras Manolo dice que el número verde es lo que se gana. «Raya dorada» es a la vez la del vaso y la meta, y la bienvenida la llama «franja».
- **Referencias:**
  - Antimatter Dimensions (`src/core/tutorial.js`) no oscurece nunca: el botón del paso brilla cuando su condición se cumple.
  - react-joyride separa el velo de dejar tocar el hueco.
  - Las guías de Apple y Roblox: enseñar el bucle principal y lo demás en contexto.

**Decisiones:**

18. **Bloqueo solo al principio.** El foco que bloquea queda solo para la primera cortaita y la primera deslizada. En las comandas de comprar no hay velo, tampoco mientras llega la caja. Mientras se junta el dinero, la comanda dice qué hace falta y una marca dorada late en el objetivo o en su pestaña. Cuando alcanza, la comanda dice «Ya te alcanza» con un botón **«Llévame»**, que cambia de pestaña y baja hasta la compra. Allí brilla con el bocadillo de Manolo. La pantalla nunca se mueve sola. Si se gasta la caja en otra cosa, vuelve a esperar sin parpadeos. ☑ *Hecha: cada paso tiene un `modo` (`bloquea`, `leer`, `compra`, `accion`, `espera`) y solo `tirar` y `pasar` bloquean (con test). Sin bloquear, `Foco` ya no pinta velo: solo el bocadillo, alineado con lo señalado y nunca fuera de pantalla, y el marco lo pone `data-spot`. Manolo habla a su lado si se ve al menos 48 px de él; si no, en la comanda con «Llévame» (`senalar`). En las de comprar sale cuando alcanza, y en las demás siempre que no se vea. El foco que bloquea se monta de nuevo en cada paso (`key`), así que siempre baja hasta el objetivo: se acabó el bloqueo sin salida.*
19. **Pasos:** tirar → pasar → de libro → objetivo → receta ×2 → fogones → **Tostá** → **comprar lo que marca el Cuello de botella** → calendario → cuota del 10 % → derbi.
    - Fogones explica que marca +0 €/s porque aún no hay tapa, y la Tostá (40 €, sin tocar el precio: 1½–2 min tirando, y el beneficio pasa de 0,12 a 0,19 €/s) vuelve como paso.
    - El paso del cuello se cumple al comprar la mejora que marca el limitador. Lleva `tab` para que se señale desde cualquier pestaña.
    - Se quita el paso de la Sala, porque ya lo enseña el cuello.
    ☑ *Hecha: la Tostá vuelve como compra (`carta-tosta`) y el cuello pasa a ser una compra. `mejoraDelCuello` elige la mejora entre las que se ven y la comanda se cumple cuando `GameStore.buyUpgrade` compra algo que `ayudaAlCuello`. Tutorial completo, hasta el derbi: 3,4 min tirando cada 4 s y 6,4 min cada 8 s (antes, de 10 a 19 min).*
20. **Sin duplicados.** Mientras hay bocadillo, la comanda se pliega al objetivo. La bienvenida del barrio deja de explicar el grifo. Las tarjetas de sección no salen durante el tutorial. ☑ *Hecha. Además, Mejoras se da por presentada al acabar, para que su tarjeta no se sume a los avisos del final.*
21. **Avisos en cola** durante todo el tutorial (no solo con el foco que bloquea). Salen juntos con el «¡Vamos!» final. ☑ *Hecha: `tutorialEnCurso` (reveal.ts) los retiene hasta que se cumplen todas las comandas.*
22. **Pasos de leer:** el hueco no es pulsable; solo vale «Entendido». ☑ *Hecha: `Foco` con `tapa` pone una capa transparente encima de lo señalado.*
23. **Términos:** «raya dorada» solo para la del vaso (también en la bienvenida); la meta es «la marca del 51 %». ☑ *Hecha: la bienvenida y la ventana de la tirada dicen «raya dorada».*
24. **Partidas a mitad del tutorial:** el estado guarda el id del paso, no su número. Una migración traduce el número viejo y los pasos ya hechos se saltan solos. ☑ *Hecha: `tutorial.paso` (o `'fin'`), `SAVE_VERSION` 7 y `pasoPorId` en la migración, con test.*
25. **Textos:** antes de programar se pasa un borrador de todos los textos de Manolo (paso, objetivo, lo que dice) para ajustarlos: cortos, claros y con gracia. ☑ *Hecha: borrador aprobado el 9 de diciembre.*
26. **Comprobaciones:**
    - Test de que ninguna comanda de comprar bloquea.
    - Recorrido con Playwright a 390×664 y en escritorio: el hueco siempre en pantalla y nada encima.
    - Tiempo del tutorial con el bot (objetivo: menos de 8 min tirando cada 8 s).
    - `npm run ritmo`.

    ☑ *Hecha: test de modos, recorrido de Playwright sin fallos en los dos tamaños, tutorial de 3,4–6,4 min y ritmo sin cambios (oficina: El Salvador el día 38,11; casual: el 96,75; los bots no pasan por el tutorial).*

### Bloque G · Fama (#35), al final

27. **#35** es la más grande, toca el balance y casi todo (mods, estado, acciones, Mejoras, Carta, escena y avisos). Va al final, con la economía de #18 ya asentada, los avisos de #20, las estadísticas de #22, la cuota fija de #26 y el premio de #38. Se parte en tres PR, midiendo el ritmo en cada una:
    1. ☑ Categoría `fama` en Mejoras: Limpieza, Reseñas, Trato de la casa y Refuerzos de mediodía y de noche.
       - Limpieza y Reseñas: +0,03 de reputación por nivel, 10 niveles cada una (+0,6 entre las dos).
       - «Perdón»: Trato y Refuerzos perdonan parte del servicio que falla antes de la fórmula de la reputación, que no cambia: `servicio' = 1 − (1 − servicio)·(1 − perdón)`, y lo mismo con los clientes perdidos. Trato, hasta el 25 % siempre (10 niveles); cada Refuerzo, otro 25 % en su franja (5 niveles). En hora punta, hasta el 50 %.
       - Los costes van en segundos de lo que factura Brunchify en el barrio (`upgradeBase` en actions.ts), así que escalan con el barrio y la temporada. Las cifras viven en `FAMA` (content/upgrades.ts).
       - El Encargado no las compra (no están en `AUTO_CATS`) y no dan saltos de hito. El botón dice las estrellas que ganas (`previewRep`), y los Refuerzos se miden en su franja.
       - Charla `fama` de Manolo (charlas.ts): la primera vez que alcanza para una, señala Limpieza.
    2. ☑ Carta: especialidad (la elige el jugador, nunca el Encargado) y variedad. Tope del +1 fijo, con test.
       - Especialidad: «☆ Especialidad» en cada producto de la Carta. Suma +0,01 por nivel de su receta, hasta el 25 (+0,25). La primera elección de cada bar es libre; cambiarla obliga a esperar una jornada desde el último cambio (`s.especialidad`, en `engine/carta.ts`). Al traspasar se borra, y la Carta lleva un aviso hasta que se elige otra.
       - Variedad: +0,15 × productos puestos / productos que ofrece el barrio, así que se puede llenar en todos.
       - La Carta lleva el recuadro «La Carta también da fama», y la tarjeta Fama de Mejoras dice lo que aporta y lleva a ella. La charla `fama` de Manolo tiene un segundo paso que señala la Carta.
       - Medido en las partidas de prueba con todo lo fijo comprado: en El Arenal, 5 en las cuatro franjas; en Triana y La Macarena, con el servicio aún flojo, entre 3,4 y 4,2.
    3. ☑ Empujones: «Invita la casa» (espera de una jornada, también sin conexión) y quejas (`rand(s)`, más en hora punta, caducan a los 30 s, con cliente en cámara).
       - Todo en `engine/empujones.ts`, con las cifras en `EMPUJONES` (content/upgrades.ts) y el estado en `s.empujones`.
       - «Invita la casa», arriba de la tarjeta Fama de Mejoras: la ronda cuesta 60 s de lo que facturas y da +0,3 hasta que acaba la franja. Para volver a invitar hay que esperar una jornada, que corre también sin conexión.
       - Quejas: solo si se va gente sin servir (desde el 2 %). Salen, de media, una cada 3 min en hora punta con el 20 % perdiéndose; con menos gente perdida, menos, y fuera de la hora punta, la mitad. Va una a la vez. El aviso lleva cuenta atrás y «Tírale una cortaita», que señala el grifo: mientras dura, todas las tiradas van al que se queja y, si le llega el vaso (con propina o sin ella), queda atendido; si se cae, protesta otra vez y se puede repetir. Atenderla da +0,2 durante 3 min; si caduca a los 30 s, −0,2 durante 3 min. En la cámara, un cliente de la barra se queja con su bocadillo (frases en `QUEJAS`, dialogos.ts); al atenderlo cambia el «!» por un corazón y da las gracias (`GRACIAS`), y en la tirada salen el sello «¡Atendido!», el aviso verde y la estrella que vuela a la reputación.
       - Las quejas las comprueba el store (`quejaTick`), no `tick`: solo con el juego a la vista, nunca sin conexión ni durante el tutorial. Ni el Encargado ni el bot del simulador invitan ni atienden.
       - Al traspasar, la ronda y la queja se quedan en el bar viejo, pero la espera para invitar se mantiene. La charla `fama` de Manolo presenta también «Invita la casa» y las quejas.
    - **Fama y el tutorial (decidido el 9 de diciembre, tras el Bloque F):**
      - La categoría `fama` se ve en Mejoras desde el principio, también durante el tutorial. No es un limitador, así que no cuenta para la comanda del cuello (`ayudaAlCuello`).
      - Manolo la presenta con una charla por estado (`charlas.ts`), una vez por partida y nunca durante el tutorial. Salta la primera vez que alcanza para una mejora de Fama y señala esa compra; si están ya la especialidad de la Carta o «Invita la casa», los presenta también.
      - Las quejas no salen mientras queden comandas (`tutorialEnCurso`).

### Bloque H · Racha para compartir y la reseña de Vera (10 de diciembre)

Sale del [informe de tendencias del 10 de diciembre](../reports/2026-12-10-social-trends.md). Lo decidido en la ronda de preguntas va aquí. Son dos PR; en cada una se mide el ritmo.

28. ☑ **Mejor racha y tarjeta para compartirla.** (v1.12.0)
    - Récord de por vida: `s.stats.mejorRachaAMano`, que el traspaso no borra. La racha actual sí se sigue reiniciando.
    - **Solo a mano** (decidido al medir): el grifo automático también suma a `s.pour.streak`, así que el récord, los avisos, la tarjeta y «El grifo es tuyo» cuentan aparte las tiradas a mano (`s.pour.aMano`). Si no, el bot del simulador se llevaba el logro sin tocar el grifo y el perfil casual tardaba 8 días más. El bonus de ingresos y los logros de 10 y 25 siguen como antes, con el tirador incluido: así el ritmo no cambia (oficina 39,00, casual 84,75). En las partidas viejas, el récord a mano empieza de cero.
    - Aviso al romperse la racha (con una corta, una pasada o un vaso roto), solo si pasa un peldaño que no se había pasado nunca: 10, 25, 50, 75, 100 y, después, cada 50. Dice «Nueva mejor racha: ×N» y lleva «Compartir». No sale mientras se tira.
    - La tarjeta es la de siempre (`drawShareCard`), con otro título («Racha de libro ×N»), el barrio y una frase de cañas. `ShareInfo` gana una variante para la racha, y `shareText` cambia en consonancia.
    - Logro nuevo `racha100`, «El grifo es tuyo»: «Racha de 100 cortaitas de libro. Cruzcarpo pregunta por ti.» Además del +1 % de todos los logros, sube el tope del bonus de la racha de +25 % a +30 %. Hay que actualizar `RACHA_TIP` (Grifo.tsx), el tope en `VentanaTirada.tsx` y el motor, con su test.
29. ☑ **«Lunch en mi barrio»: Vera Filter reseña el bar.** (v1.13.0)
    - Vera entra a grabar y pide una cortaita. La siguiente que se tire es la suya: de libro da 5 ★, buena da 4 ★, y corta, pasada o caída da 1 ★ («la peor cortaita de Sevilla»). Si en 30 s no se tira, se va sin reseñar y no pasa nada.
    - Reutiliza lo de las quejas tras #50: mientras dura, la tirada va a Vera (con el aviso «Tírale una cortaita» y la cuenta atrás). La diferencia es que aquí cuenta la calidad del llenado, no solo que el vaso llegue.
    - Efecto temporal, unos minutos: 5 ★ da más clientes («se ha hecho viral»), 4 ★ da menos que eso, y 1 ★ resta un poco de reputación. Las cifras se ajustan con `npm run ritmo` y van en `Mods`, con un objeto de cifras como `EMPUJONES`.
    - Sale de media una vez por jornada (`rand(s)`), desde el principio de la partida (aunque Vera aún no sea parroquiana), solo con la pestaña visible y nunca durante el tutorial. Lo comprueba el store, como `quejaTick`. Nunca coincide con una queja. Ni el Encargado ni el bot del simulador la atienden.
    - En la cámara entra Vera con su caricatura del evento, `influencerSelfie` (regulars.ts): camiseta verde y un palo selfie el doble de largo, en diagonal, con el móvil, el piloto de grabar y un aro de luz que destella. No cabe en los 16×24, así que esa caricatura lleva `lienzo` (10 filas más arriba y 10 columnas por delante) y la cámara y la ventana de la tirada la colocan con `lienzoDe`. Si ya estaba de parroquiana en la barra, saca el palo allí mismo. Como parroquiana normal sigue con su caricatura de siempre, sin palo. Sale con un aviso con cuenta atrás.
    - Cifras en `EMPUJONES.resena`: 5 ★, +25 % de clientes; 4 ★, +10 %; 1 ★, −0,15 de reputación; 4 min. Motor en `engine/empujones.ts` (`resenaTick`, `resenar`). La reseña sale en un aviso y en el teletipo, y no lleva tarjeta para compartir.
    - Al traspasar, la visita se queda en el bar viejo.

### Decisiones tomadas (9 de diciembre)

- **#18**: la partida empieza con **0 €** (`START_CASH = 0`) y **nadie paga hasta tirar la primera cortaita**: hasta entonces los clientes entran y esperan, pero la caja no se mueve. Hay que mirar en qué afecta a la reputación de esos primeros segundos (que no cuenten como perdidos) y ajustar los `alcanza` del tutorial.
- **#15**: la revelación ligada al tutorial vale **solo para partidas nuevas**. Las que ya existen, también las que van a mitad del tutorial, siguen con las reglas de `RULES` en `reveal.ts`. Hace falta una marca en el estado (por ejemplo `tutorial.v2`) que `createInitialState` pone y `migrate` deja apagada en las viejas.
- **#17**: **evento nuevo**, escrito para el tutorial, fuera del calendario. Borrador abajo.
- **#26**: la cuota fija al 100 % **se mantiene también en las temporadas** de «Brunchify contraataca»: un barrio cerrado al 100 % no vuelve a bajar en esa temporada. Al empezar una temporada nueva la marca **se borra**, como `liberated`: el barrio vuelve a estar en juego.

#### Borrador del evento del tutorial (#17)

Sale una vez por partida, como último paso del tutorial, y dura hasta el final de la franja en curso. Aún no está el Encargado, así que no se elige solo: el paso no se cumple hasta que el jugador elige. Las cifras son orientativas; el texto del efecto lo genera `efectoTexto`, como en los demás.

```ts
{
  id: 'derbi', // fuera de DecisionEvent: va en su propio tipo o en una lista aparte
  sprite: 'tele',
  entrada: '¡Que hay derbi esta noche y en el barrio no se habla de otra cosa! ¿Qué hace el bar?',
  salida: 'Se acaba el partido. Unos cantan, otros pagan la ronda.',
  temporada: [],
  opciones: [
    {
      id: 'tele',
      nombre: 'Sacar la tele a la puerta',
      lore: 'Pantalla grande y sillas en la acera. Se llena hasta la bandera, pero hay que poner más manos.',
      efecto: { clientes: 1.4, aforo: 1.2, coste: 1.15 },
    },
    {
      id: 'tapa',
      nombre: 'Tapa del derbi',
      lore: 'Montaito y cortaita a precio de partido. Lo seguro: el que entra, repite.',
      segura: true,
      efecto: { bebidas: 1.15, rep: 0.2 },
    },
    NADA,
  ],
}
```

Er Manolo lo presenta: «Esto es un evento, niño. Cada uno trae su apaño: elige una opción y mira lo que hace antes de tocar. En Semana Santa, Feria y Navidad vendrán más». Usa el sprite `tele` que ya existe (el de la «Tele con el fúrbol»).

### Fase 12 · Sonido en la taberna — nota 38

Decidido con `/grilling` el 2026-12-11.

**Decisiones**

- **Apagado por defecto y se ofrece.** El disfraz de dashboard es para jugar en la oficina, así que el juego no suena hasta que el jugador quiere. Hay un altavoz en la cabecera y, tras la primera tirada, Er Manolo lo ofrece («¿Le pongo sonío a la barra?»). Al ocultar la pestaña se silencia solo. La broma de Ajustes se reescribe.
- **Alcance:** efectos y un ambiente de bar opcional. La música queda fuera de esta fase.
- **Origen híbrido:** la interfaz, las notas, las monedas y las fanfarrias se sintetizan con Web Audio. Unas 6–10 muestras **CC0** (Kenney, Freesound filtrado a CC0) cubren lo orgánico: chorro del grifo, vaso deslizando, cristal roto, murmullo, cucharilla, cafetera. Yo propongo la lista con enlace, licencia y tamaño, y no se descarga nada sin tu OK. Cada archivo queda apuntado en `public/audio/CREDITOS.md` con su origen y licencia. Un script las recorta, las normaliza y las pasa a un formato ligero.
- **Motor propio** sobre Web Audio nativo, **sin dependencias**. Si hace falta un sintetizador tipo ZzFX (MIT), se copia al repo con su licencia en lugar de instalarlo. El módulo resuelve el desbloqueo en iOS (el contexto se reanuda en el primer gesto), los buses (efectos, ambiente y general con compresor), las variaciones de tono y volumen, y un límite de voces por segundo.
- **El motor del juego no se toca:** el audio escucha los `GameEvent` desde la UI (`useGameEvent`), como el kit de feedback visual.
- **Racha en escala andaluza:** cada tirada buena seguida sube una nota del modo frigio y, al completar la octava, suena un rasgueo.
- **Lo automático no suena** (compras del Encargado, jornadas, ingresos). Solo los hitos, con límite y agrupación.
- **Vibración** en Android con `navigator.vibrate` (Safari en iPhone no la soporta). Tiene su propio interruptor y viene encendida por defecto, aunque el sonido esté apagado, porque no delata.
- **Controles:** el altavoz de la cabecera (silenciar al momento) y, en Ajustes, volumen de Efectos, volumen de Ambiente y el interruptor de vibración.
- **Preferencias por dispositivo:** van en su propia clave de `localStorage`, fuera de `GameState`. No viajan con la exportación `LUC1` ni tocan `SAVE_VERSION`.
- **Carga perezosa:** las muestras se bajan solo al activar el sonido, y mientras tanto suena la parte sintetizada. Hay que sacarlas de la precarga del service worker ([vite.config.ts](../vite.config.ts) precarga todo el build) y guardarlas en caché cuando se usen, para jugar sin conexión.

**Mapa de sonidos**

| Nivel | Evento | Sonido |
|---|---|---|
| Estrella | `pour` perfecta / buena | Chorro del grifo (muestra) + nota de la escala andaluza que sube con la racha; rasgueo al completar la octava |
| | `pour` corta / pasada | Chorro cortado o espuma que rebosa; nota que baja, «desafinada» |
| | `slide` propina / normal / rota | Vaso deslizando (muestra) → monedas al platillo / golpe seco / cristal roto (muestra) |
| Hito | `liberated`, `traspaso`, `ending` | Fanfarria corta en cadencia andaluza (palmas + acorde) |
| | `milestone`, `achievement`, `parroquiano` | Campanilla o arpegio corto |
| | `rival` / `rivalEnd` / `derbi` | Sinte «corporativo» frío para Brunchify; olé para el contraataque |
| Interfaz | `purchase` manual | Caja registradora o moneda con el tono variado (±5 %); las compras «máx» suenan una vez |
| | Pestañas y botones | Clic de madera muy suave |
| Silencio | `autobuy`, `jornada`, `feature`, ingresos | Nada |
| Ambiente | Franja horaria | Mañana: cucharillas y cafetera. Mediodía y noche: murmullo que crece con la cuota del barrio |

**Banco de sonidos:** con `?debug` sale un panel para escuchar cada sonido y la racha entera, y ajustarlos de oído.

**Subfases** (cada una en su rama y su PR)

- [x] **12a · Motor y lo sintetizado**: módulo de audio, buses, desbloqueo en iOS, límite de voces, silencio al ocultar la pestaña; altavoz en la cabecera, oferta de Er Manolo y preferencias en `localStorage`; tirada con racha en escala andaluza, compras e interfaz sintetizadas; banco de sonidos en `?debug`; nueva broma en Ajustes.
- [x] **12b · Muestras y ambiente**: lista CC0 aprobada, descarga, script de proceso, `CREDITOS.md`; chorro, deslizamiento y cristal roto; ambiente por franja y cuota; carga perezosa y caché fuera de la precarga; deslizadores de volumen. *(Y la música, que se adelanta: ver abajo.)*
- [x] **12c · Vibración, hitos y pulido**: vibración con interruptor, fanfarrias e hitos, mezcla final y `prefers-reduced-motion` respetado también en la vibración.
- [ ] Prueba en un iPhone real (desbloqueo de audio y botón de silencio) y en un Android (vibración) antes de mergear.

> **12c hecha** en la rama `claude/cool-johnson-e4ooj3` (v1.16.0), a falta del iPhone y el Android.
> - Qué suena con cada evento lo decide [hitos.ts](../src/audio/hitos.ts) (puro, con tests), que es también el que agrupa: en 1,5 s solo suena el hito más importante. Las recetas (fanfarria, campanilla, sintonía de Brunchify y ¡olé!) están en `sintes.ts`, con palmas sintetizadas y el remate grabado. Suenan desde `hitoFeedback` (ui/kit/feedback.ts) cuando `Toasts` enseña el aviso, así que esperan con él a que acabe la tirada o el tutorial.
> - Vibración en [vibra.ts](../src/audio/vibra.ts): patrones de menos de 0,3 s, interruptor en Ajustes (encendido de fábrica, aunque el sonido no lo esté), y nada con `prefers-reduced-motion` ni con la pestaña oculta.
> - Mezcla: `agacharFondo` baja ambiente y música unos 8 dB mientras dura un hito. El balance fino entre buses sigue pendiente de escucharlo en un móvil.
> - La música se hizo con el plan gratuito de Suno (confirmado el 15 de diciembre): ver la 12b.

> **12a hecha** en la rama `fase-12-sonido` (v1.14.0), a falta del iPhone.
> - Todo vive en [src/audio/](../src/audio): `motor.ts` (contexto perezoso, bus de efectos, compresor, desbloqueo y silencio al ocultar), `sintes.ts` (las recetas), `escala.ts` (la racha) y `prefs.ts` (la clave `luc.audio`). Solo `escala`, `prefs` y `limite` son puros y tienen tests.
> - La tirada suena desde su mando ([tirada.ts](../src/ui/panels/tirada.ts)) y no desde el `GameEvent` `pour`, que también lo emite el Tirador automático. Por lo mismo, las compras suenan en `purchaseFeedback` (solo a mano) y no con el evento `purchase`, que también emite el Encargado.
> - El volumen de Efectos ya está en Ajustes; el de Ambiente llega con la 12b.
> - Tras escucharlo, se adelantan de la 12b tres muestras CC0 (grifo, vaso deslizando y remate por soleá), cargadas al encender el sonido y fuera de la precarga. La síntesis del grifo, el roce y la guitarra se rehízo (burbujas, resonancia del vaso, Karplus-Strong afinado con caja y sala, rasgueo en abanico). El altavoz pasa a ser una chapita junto a «Nivel».
> - Pendiente para la 12b: el cristal roto grabado, el ambiente por franja y su deslizador.

> **12b hecha** en la rama `claude/cool-johnson-e4ooj3` (v1.15.0), a falta del iPhone.
> - **Cambio de decisión (12 de diciembre):** entra la música, que estaba fuera de la fase. Son tres pistas instrumentales hechas con Suno a partir de los prompts propuestos: «Mañana de café» (desayuno), «Barra» (el resto del día) y «Brunchify» (mientras dura una campaña). Van en `public/audio/musica/`, con su propio bus (sin compresor), su deslizador y sus términos en `CREDITOS.md`. **No son CC0 ni MIT**: se generaron con el **plan gratuito** (confirmado el 15 de diciembre), así que Suno es el dueño y solo permite uso personal y no comercial. Mientras el juego no se monetice, se quedan. Si algún día lleva anuncios o donaciones, hay que quitarlas o generarlas de nuevo con un plan de pago, que no da derechos sobre las ya hechas.
> - El ambiente y la música se eligen en [escena.ts](../src/audio/escena.ts) (puro, con tests) y suenan desde [ambiente.ts](../src/audio/ambiente.ts). `FondoSonoro` (ui/kit) le pasa la franja, la cuota, si hay campaña y si el bar ya abrió. Nada se descarga con el sonido apagado o un volumen a 0; cada pista de música, solo cuando va a sonar.
> - Muestras nuevas CC0: dos cristales rotos (Bricklover), el murmullo de un bar de Huesca (Juan.Solo), una terraza de Madrid (kyles), la cucharilla (estupe) y la cafetera (Cafezz). `npm run audio` ([scripts/audio.ts](../scripts/audio.ts), con ffmpeg) las baja, las recorta, iguala el volumen y hace los bucles sin costura.
> - Sin comprobar de oído desde aquí: el volumen relativo de ambiente y música frente a los efectos, el corte de vuelta del bucle de «Brunchify» (la pista de 30 s acaba sin final) y el ligero hueco que Safari podría dejar al repetir un MP3.

## Issues abiertas (15 de diciembre): bloques I y J

Siete issues abiertas: #53, #55 y las cinco que salieron de las notas del 15 de diciembre (#57–#61). El criterio es el de siempre: **primero el motor y el balance, luego la UI que depende de ellos**; no pisarse en los archivos compartidos, y medir el ritmo una sola vez por PR. Cada punto es una PR con su versión.

**Dónde chocan:**

| Archivo | Issues |
|---|---|
| [pour.ts](../src/engine/pour.ts) (`applyPour`, `pourReward`), `unlocks.ts` (logros de racha) | #57, #58 |
| [Grifo.tsx](../src/ui/panels/Grifo.tsx) y `VentanaTirada.tsx` (chip y textos de la racha) | #57, #58 |
| [dialogos.ts](../src/content/dialogos.ts) y `parroquianos.ts` | #59 (nombres), #58 (Manolo y el vaso roto), #61 (Manolo presenta los huertos) |
| [Toasts.tsx](../src/ui/overlays/Toasts.tsx) y eventos de aviso | #53 (lo rehace), #61 (aviso de cosecha) |
| `rival.ts` (eventos nuevos) y `RivalCard.tsx` | #53 |
| `src/audio/` (`sintes.ts`, `hitos.ts`) | #60 y, si suena algo, #53 |
| `save.ts`, `game.ts` (guardado) | #55 |
| Ritmo (`npm run ritmo`) | #57 y #58 (juntas) |

### Bloque I · Notas del 15 de diciembre y avisos

> **Dónde estamos (15 de diciembre).**
> - Hechos: 30 (#59, PR #63) y 31 (#57 + #58, PR #64), los dos fusionados.
> - Hechos también el 32 (#60, v1.17.1), el 33 (#53, v1.18.0) y el 34 (#61, v1.19.0). **El Bloque I está terminado.**
> - Lo siguiente es el Bloque J (#55), que empieza con su propia ronda de preguntas (punto 35) antes de tocar código.
> - **Ritmo de referencia tras la v1.17.0:** oficina, El Salvador el día 38,00, con un hueco máximo de 2,3 h; casual, el día 86,75, con 2,0 h y primer traspaso a los 40 min. Cualquier PR que toque la economía se compara con esto.
> - **Para calibrar los barrios, `CAL=1` ya no sirve:** se queda atascado en el quinto barrio. Hay que probar repartos con `RIVALES='[…]' RESUMEN=1 npx tsx scripts/simulate.ts` (y `PERFIL=casual … 365`). Se pueden lanzar varios en paralelo, porque no tocan archivos. Hay que medir los dos perfiles: un mismo cambio no los mueve igual.

30. ☑ **#59 · Fuera marcas reales.** Va primero: solo cambia textos, no tiene estado ni balance, y deja `dialogos.ts` limpio antes de que lo toquen #58 y #61.
    - Los clubes pasan a «los verdiblancos» y «los rojiblancos», y Sevici a «la bici del Ayuntamiento»; Ikea se quita.
    - Los ids internos (`'betis' | 'sevilla'`) se quedan, así que no hace falta `SAVE_VERSION`.
    - Antes de cerrar, `grep -rni` de los nombres. (v1.16.1)
    - *Hecha:* los textos dicen «los verdiblancos» y «los rojiblancos». También se quitan himnos, estadios (Villamarín, Pizjuán) y «UEFAs». La parroquiana pasa a «La de la bici» y las mantas de Ikea a «de las de montarlas tú».
31. ☑ **#57 + #58 · La racha, solo a mano, y el vaso roto la corta.** Van en una sola PR: las dos tocan `applyPour` y mueven el ritmo, que así se mide una vez.
    - **Motor:**
      - La racha (`streak`) y su bonus solo cambian con tiradas a mano. Hay que unificarla con `aMano` o dejar de tocarla cuando `manual` es falso. Revisar también el `0.04 * streak` de `pourReward`.
      - Un vaso roto deja la racha en 0.
      - Los logros `racha10` y `racha25` pasan a `mejorRachaAMano`; quien ya los tiene los conserva.
      - Tests de las tres cosas.
    - **Textos:**
      - «El tirador del abuelo» no promete racha.
      - Hay que quitar «la racha se queda a la mitad» de `rachaTip`, Ajustes, hints, tutorial y Manolo.
    - **UI:** el chip salta o brilla al sumar y avisa al romperse, con `fx.ts` y respetando `prefers-reduced-motion`.
    - **Ritmo:** pegar el antes y el después de oficina y casual. Si El Salvador se mueve más de un 5 %, se ajusta antes de fusionar. (v1.17.0)
    - *Hecha* (v1.17.0):
      - Sin compensar, El Salvador se iba al día 51 (oficina) y al 128 (casual). Casi todo lo ponía «solo a mano», porque el tirador del abuelo mantenía el bonus al tope gratis.
      - Decidido: mantener los dos cambios y recalibrar Brunchify, dividiendo su `rival` entre 2 en La Macarena y Alameda, entre 5 de Santa Cruz a El Arenal, entre 8 en Cartuja y entre 10 en El Salvador.
      - Queda: oficina 38,00 (antes 39,00) y casual 86,75 (antes 84,75), con los mismos huecos máximos.
      - `aMano` se une a `streak` (SAVE_VERSION 8).
32. ☑ **#60 · Sonido al comprar con Solera** (y revisar el del traspaso).
    - **El traspaso ya suena desde la v1.16.0**: es la misma fanfarria que al liberar un barrio (`hitos.ts`). Queda decidir, con la issue en la mano, si se le da un sonido propio (la persiana que baja) o se cierra esa mitad tal como está.
    - **Comprar con Solera** sí falta: hoy suena como comprar con caja (`feedback.ts` → `efecto('compra')`). Se añade un `Efecto` sintetizado propio y se usa desde `buyCriadera`. (v1.17.1)
    - *Hecha* (v1.17.1). Decidido con `/grilling` el 16 de diciembre:
      - El traspaso tiene hito propio (`traspaso`, prioridad 5): persiana que baja, un respiro y la cadencia andaluza. «Brunchify contraataca» suena igual. Sigue saliendo con el aviso.
      - Con la persiana se calla el fondo (`callarFondo`) y vuelve despacio con el bar nuevo. Vibra como la fanfarria.
      - Comprar criaderas suena a brindis de dos copas (`brindis`). Al completar una, brindis y campanillas (`criaderaLlena`). No vibra.
33. ☑ **#53 · Avisos visibles y contracampaña desde el aviso.** Es la grande del bloque y va antes que #61, porque cambia cómo salen los avisos (igual que #20 iba antes de todo lo que añadía avisos).
    - **Motor:** eventos que faltan en `rival.ts`: el Gabinete de prensa contraprograma solo, «ya te llega para contraprogramar» (una vez por campaña) y el fin de campaña, que llega a `toToast`.
    - **UI:**
      - Avisos más visibles en PC (≥1280 px), con un tono claro para lo malo.
      - Se pausan con el ratón encima y se alargan los que piden acción.
      - El aviso de campaña lleva el botón de contraprogramar con su coste (`g.counterRival()`) y se queda mientras siga sin contraprogramar.
      - «(!)» en el título de la pestaña.
      - El historial de avisos (la campanita) se decide en la ronda de preguntas de la issue.
    - **Cuidar:** el móvil a 390×664, donde los avisos no pueden tapar el grifo. (v1.18.0)
    - *Hecha* (v1.18.0). Decidido con `/grilling` el 16 de diciembre:
      - **Sitio:** en PC, abajo a la derecha (340 px, 3 a la vez), con entrada que llama la atención: desliza desde la derecha y lanza dos ondas de su color (`entradaAviso`). Primero se probaron arriba, bajo los KPI, y se volvió abajo tras verlo. En el móvil, arriba, bajo los KPI (`[data-avisos-ancla]`), a todo el ancho y sin bajar hasta la barra: uno delante (o la campaña y el siguiente) y los demás asomando, y se cierra deslizándolo. Los avisos de la app van en la misma pila.
      - **Duración:** 30 s, con el reloj parado con el ratón o el dedo encima y con la pestaña oculta.
      - **Contraste:** tarjeta propia (`.aviso`), más clara que el fondo y tintada con el color de su tono, con borde, franja, anillo oscuro y halo. Lo malo, rojo y con el título en rojo. `.card` pisaba las utilidades `border-*`.
      - **Campaña:** el aviso lleva el botón con su coste y se queda fijo y delante hasta que se contraprograma o acaba. Se puede cerrar con la ×; si no llegaba la caja, vuelve una vez con «Ya te llega».
      - **Motor:** `rivalContra` (jugador o gabinete) y `rivalCaja` (una vez por campaña, con `rival.cajaAvisada`). El Gabinete no reintenta. `rivalEnd` lleva `cierre` si acaba por la persiana.
      - **Avisos:** el del Gabinete, en oliva; el fin, en gris y solo si no la contraprogramaste; si la contraprogramas tú, no sale otro.
      - **Sonido:** el «¡olé!» pasa a sonar al contraprogramar (tú o el Gabinete), no al acabar.
      - **Pestaña:** «(!)» con campaña sin contraprogramar. **Sin campanita** de historial, por ahora.
34. ☑ **#61 · Los huertos de Miraflores se explican y avisan.** Va detrás de #53 para usar los avisos nuevos.
    - La tarjeta dice qué da cosechar y cuánto: 2 jornadas de Km 0, +30 % de demanda, +25 % de precio y +0,15 de reputación por cultivo, todo × el nivel del giro. Las cifras se leen del motor; no se escriben a mano.
    - Er Manolo lo presenta al llegar a Miraflores.
    - Hay un aviso, una vez por cultivo, cuando hay cosecha lista o un huerto vacío, y una marca en la pestaña Barrio. Nada de eso sale si está el abuelo del huerto.
    - El efecto en la economía no cambia. (v1.19.0)
    - *Hecha* (v1.19.0). Decidido con `/grilling` el 16 de diciembre:
      - **Nombre:** «Km 0» no se entendía; ahora lo recogido es «del huerto del bar». El logro pasa a «Del huerto a la barra».
      - **Cifras:** constante `HUERTO` en `content/barrios.ts` y `huertoEfecto(s)` (a la mitad en El Salvador). Línea de efecto encima de los cultivos y blurb del barrio con las cifras.
      - **Aviso:** solo de cosecha lista (el huerto vacío lo marca la pestaña), uno que junta los cultivos que maduran a la vez, con «Recoger y replantar», 30 s y sin sonido. Evento `cosechaLista` con `twist.cosechaAvisada`.
      - **Pestaña:** dorado que parpadea con cosecha lista; verde con un huerto vacío. Nada con el abuelo.
      - **Er Manolo:** charla con foco al llegar a Miraflores (`huertos`), una vez por partida.
      - Ritmo sin cambios (38,00 y 86,75).

### Bloque J · Dominio propio y guardado en la nube (#55), aparte

No depende de nada del bloque I, pero no se empieza sin decidir antes lo que la issue deja abierto. Es lo único del plan que **cuesta dinero** (el dominio) y que **saca datos del navegador** (la partida, en Cloudflare).

35. **Ronda de preguntas antes de tocar código.**
    - Dominio `.com` o `.es`.
    - GitHub Pages con dominio propio o Cloudflare Pages.
    - Código de partida o cuentas; el código de partida evita el RGPD.
    - Cada cuánto se sincroniza y cómo se resuelven los conflictos.
    - Si se añade `wrangler` como dependencia de desarrollo.
36. **Primero el dominio.** El dominio y la publicación no tocan el juego: hay que revisar el `base` de Vite y el service worker.
37. **Después el guardado en la nube**, en dos PR:
    - el Worker con D1 y su esquema;
    - el cliente: separar el destino del guardado en `save.ts`, la sincronización en `game.ts`, la UI de estado y conflictos, y los tests.
    - El motor sigue puro. Al final se actualizan `AGENTS.md` y el README, que hoy dicen que no hay backend.

## Cómo se trabaja cada fase

1. Rama `fase-N-tema` desde `main` y PR en GitHub. No se fusiona sin tu revisión. Las fases 6, 7 y 8 no se fusionan hasta probarlas en el móvil.
2. Al empezar la fase, `/mattpocock-skills:grilling` sobre lo que quede abierto, con preguntas interactivas.
3. Commits pequeños, en español, uno por incidencia cuando se pueda, marcando ☑ en la tabla de este documento.
4. Antes del PR:
   - `npm test` y `npm run build`;
   - lista de móvil de la fase 0 a 430 y 375 px, en el navegador integrado;
   - métricas de ritmo del simulador (desde la fase 0);
   - `/mattpocock-skills:code-review` sobre el diff.
5. Cambios de `GameState`: campo en `types.ts`, valor en `createInitialState` y test de migración. Si cambia la forma de algo existente, subir `SAVE_VERSION`.
6. Textos que describen efectos: generados a partir de los datos, o revisados en el mismo commit que el efecto.

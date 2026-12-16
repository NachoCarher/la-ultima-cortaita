# ¿Puede dar dinero *La Última Cortaita*?

Informe de rentabilidad, diciembre de 2026. Lo escribe un agente de IA (Claude Code) a partir del repositorio (versión 1.18.0) y de búsquedas web hechas el **16 de diciembre de 2026**. No cambia nada del juego.

> **Cómo leerlo.** Los **datos** llevan siempre su fuente enlazada. Lo marcado con 🔶 **Estimación** es cálculo u opinión mía, con las hipótesis a la vista: no son datos y pueden fallar por mucho. Muchas cifras del sector salen de terceros (agregadores, blogs de portales, estimaciones a partir de reseñas). Donde se contradicen, lo digo.

---

## Resumen ejecutivo

**Veredicto: como negocio, hoy no compensa. Como proyecto personal que se paga sus gastos y quizá deja algo, sí, pero solo si antes se demuestra que retiene jugadores.**

1. **El mercado existe, pero está saturado y el dinero se concentra arriba.** Lo *idle* vive un buen momento en Steam: más listas de deseos y cientos de lanzamientos al año. Pero en Steam salieron más de 27.000 juegos en 2026, y el 65,9 % de los de 2025 no llegó a 1.000 $ de ingresos. En los portales web, la mediana de ingresos «se acerca a cero».
2. **Hay tres frenos de partida que no dependen de la calidad del juego:**
   - **La música de Suno (plan gratuito) no se puede monetizar de ninguna forma**, tampoco con donaciones o anuncios. Antes de cobrar un euro hay que quitarla o sustituirla. Es barato de arreglar, pero es obligatorio.
   - **El juego gira en torno a la cerveza.** Con PEGI, cualquier referencia al alcohol supone PEGI 16 o 18, y CrazyGames exige PEGI 12 e inglés. Los grandes portales web, que son la vía de anuncios más evidente, quedan prácticamente cerrados sin rehacer el tema.
   - **Solo está en español y su gracia es muy sevillana.** Es su mejor baza (nadie lo puede clonar con IA en un fin de semana), pero limita el techo: España tiene unos 22,8 millones de jugadores, y quien le saca todo el jugo a este humor es una fracción pequeña de ellos.
3. **Ingresos realistas (🔶 estimación, combinando las vías viables, a los 12 meses de ponerse en serio):**

   | Escenario | Jugadores activos al mes | Ingresos al año | Qué tendría que pasar |
   |---|---|---|---|
   | Pesimista | 200–500 | **0–150 €** | Lo juegan amigos y conocidos; algún café en Ko‑fi |
   | Medio | 2.000–5.000 | **400–2.500 €** | Se comparte en Sevilla (redes, prensa local), Ko‑fi y una edición de pago en itch.io/Steam |
   | Optimista | 20.000+ | **5.000–20.000 €** | Se hace viral en España, Steam con buenas reseñas y algún patrocinio local |

   Con lo que se sabe hoy, el más probable es el **pesimista**, tirando a medio. Sin medición no se puede saber.
4. **La IA corta en los dos sentidos.** Abarata hacer el juego (este repo lo demuestra), pero también inunda las tiendas: 1 de cada 5 juegos de Steam en 2025 declara IA generativa y el 55 % de los desarrolladores cree que la IA perjudica al sector. La mecánica *idle* se copia en días; la voz, el humor local y el pulido acumulado no.
5. **Recomendación:** primero **medir** (retención D1/D7 sin cookies), después **quitar el bloqueo de la música** y abrir un **Ko‑fi**. **Solo si** la retención supera los umbrales de la sección 9, probar una **edición de pago en itch.io y después en Steam**. Los anuncios y los grandes portales no compensan con este tema y este idioma.

---

## 1. El juego, visto como producto

Resumen a partir de [README.md](../README.md), [AGENTS.md](../AGENTS.md), [docs/PLAN.md](PLAN.md), [CHANGELOG.md](../CHANGELOG.md) y [public/audio/CREDITOS.md](../public/audio/CREDITOS.md):

| Rasgo | Situación en v1.18.0 | Peso para monetizar |
|---|---|---|
| Género | *Idle* incremental con prestigio (traspaso → Solera) y temporadas («Brunchify contraataca») | Género con público fiel y sesiones largas: encaja con anuncios con recompensa y pago único |
| Ritmo | «Jugador de oficina» (9 h/día, mira cada 20 min): El Salvador el **día ~38**. Casual (2 h/día): **día ~87–97** | Mucho contenido para un juego gratuito. Hay más de un mes de vida por jugador comprometido |
| Gancho | Disfraz de dashboard («TabernaOS») para jugar en la oficina | Diferencial claro y fácil de contar, pero con antecedentes (sección 3.3) |
| Idioma y tono | Solo español, humor sevillano | Foso contra clones y techo de público a la vez |
| Tema | Taberna; la «cortaita» es una caña | **PEGI 16+** por alcohol. Choca con portales, publicidad y menores (sección 6) |
| Plataforma | SPA React/Vite en GitHub Pages, PWA instalable | Coste de alojamiento: 0 €. Empaquetar para tiendas es factible |
| Backend | Ninguno (localStorage). Guardado en la nube con Cloudflare planeado (Bloque J) | Sin backend no hay cuentas, compras verificadas ni guardado entre dispositivos |
| Arte | Pixel art propio 16×16 escrito como texto | Tuyo. Monetizable |
| Sonido | Efectos sintetizados y muestras **CC0** | Se pueden monetizar sin problema |
| **Música** | **3 pistas de Suno, plan gratuito** | **Prohíbe cualquier uso comercial** (sección 6.1) |
| Analítica | Ninguna | No se sabe cuánta gente juega ni cuánta vuelve |
| Intención declarada | PLAN.md: «Lo que importa es que sea bueno y divertido, no las métricas ni el dinero» | Este informe no la contradice: busca lo que se puede ganar sin estropear eso |

---

## 2. Mercado en 2026

### 2.1 Idle e incremental

**Datos:**
- En Steam, lo *idle* está en auge. Según el informe de tendencias 2026 de Game Oracle (actualizado el 7 de noviembre de 2026), los juegos *idle*/incrementales ganaron de media un **358 % más de listas de deseos en 90 días** y crecieron un **25 % en ventas**. IncrementalGames.net registra 968 juegos del género, **422 lanzados en 2026** ([DLCompare](https://www.dlcompare.com/gaming-news/bongo-cat-hits-210k-players-as-idle-games-take-over-steam), consultado el 2026-12-16).
- AppMagic señala que Steam da al *idle* más libertad que el móvil, donde el género ha derivado hacia sistemas más grandes y monetización agresiva ([AppMagic, «Idle Games in 2026»](https://appmagic.rocks/research/idle-steam-games-2026?hl=en), 2026). IdleOn supera los 22 M $ estimados en Steam (misma fuente).
- Las cifras del tamaño del mercado *idle* no cuadran entre sí: entre **5,09 mil M $** ([Growth Market Reports](https://growthmarketreports.com/report/idle-games-market)) y **13,2 mil M $** (MarketIntelo, citado por [Genzopia](https://www.genzopia.com/blog/idle-incremental-games-statistics-2026)) en 2025. El móvil supone el 74 % y la web y los minijuegos son lo que más crece (+11 % anual compuesto). La metodología de estos agregadores es opaca: no conviene tomarlas al pie de la letra.
- El gasto en compras dentro de apps móviles se mantuvo en unos 20,5 mil M $ en el primer trimestre de 2026, pero las descargas están en mínimos de varios años ([Aream & Co., Q1 2026](https://investgame.net/wp-content/uploads/2026/04/2026-04-07-aream_amp_co_video_game_market_report_q1_2026_wp.pdf), abril de 2026).

### 2.2 Juego web

**Datos:**
- Poki: más de **100 M de jugadores activos al mes** en 2026 (10 M en 2020). En su encuesta, el 37 % juega a juegos web varias veces al día, el 58 % los elige por ser gratis y el **62 % ha comprado o descargado un juego después de probarlo en la web** ([Poki, «State of Web Gaming 2026»](https://poki.com/blog/state-of-web-gaming-report-2026), 25-06-2026; encuesta encargada por Poki a 2.000 jugadores de EE. UU. y Reino Unido, así que hay sesgo de plataforma).
- La distribución de ingresos en web está «muy concentrada arriba, con la mediana cerca de cero» ([Cinevva, guía de monetización web](https://app.cinevva.com/guides/web-game-monetization), 2026).

### 2.3 España y el público en español

**Datos:** según el Anuario AEVI 2025, España tiene unos **22,8 millones de jugadores** (el 54 % de la población de 6 a 75 años), que juegan 8 h 31 min a la semana. El sector facturó **2.293 M €** en 2025, un 3,2 % menos ([Menorca.info sobre AEVI](https://www.menorca.info/actualidad/tecnologia-videojuegos-1/2026/07/20/2673835/espana-tiene-millones-personas-juegan-videojuegos-dedican-media-horas-semana-jugar.html), 20-07-2026; [Qué!](https://www.que.es/2026/08/29/dia-internacional-del-videojuego/), 29-08-2026). El móvil es la plataforma principal ([Merca2](https://www.merca2.es/2026/07/28/espanoles-juega-videojuegos-2425797/), 28-07-2026).

**Juegos de nicho con sabor local que funcionan:** *Mythic Love: Leyendas Ibéricas* (novela visual con monstruos del folclore ibérico) superó las **33.000 listas de deseos** antes de salir y entró entre lo más vendido de Steam ([Vandal](https://vandal.elespanol.com/noticia/1350791097/este-juego-de-ligar-con-monstruos-del-folclore-espanol-esta-triunfando-en-steam-y-se-cuela-entre-lo-mas-vendido/), 2026). Una identidad cultural fuerte vende, pero ese juego tiene traducciones y una campaña detrás.

🔶 **Estimación:** el público natural son los jugadores españoles de 25 a 50 años que trabajan delante de un ordenador y conocen Sevilla o su humor. Son, como mucho, unos pocos cientos de miles. Llegar al 1 % de ellos ya sería un éxito para un proyecto sin presupuesto.

### 2.4 El disfraz de oficina

El «botón del jefe» es tan viejo como el PC: el Solitario de Microsoft tuvo uno que mostraba una hoja de cálculo falsa, y lo quitaron antes de publicarlo ([Wikipedia, «Boss key»](https://en.wikipedia.org/wiki/Boss_key)). Hoy hay varios juegos que se hacen pasar por hojas de cálculo: *Quarter Close* (*idle* de empresa disfrazado de hoja de cálculo, gratis en GitHub Pages), *Spreadsheet Survivors* o *Spreadcheat* ([Boing Boing](https://boingboing.net/2026/07/16/boss-key.html), 16-07-2026; [Quarter Close](https://kpa-clawbot.github.io/quarter-close/); [Game Developer sobre Spreadcheat](https://gamedeveloper.com/press-release/spreadcheat-the-90s-themed-puzzle-game-for-spreadsheet-nerds-and-corporate-climbers-)). No hay cifras públicas de ventas de ninguno.

**Qué hace distinto a TabernaOS:** no es una hoja de cálculo con un juego escondido detrás de una tecla, sino un **dashboard que es el juego**. A eso se suman el progreso sin conexión (8–16 h), que encaja con una jornada laboral, y un tema local que ninguno de esos juegos tiene. 🔶 **Estimación:** el disfraz es un **gancho de marketing** excelente («el juego para jugar en el curro sin que te pillen» se cuenta en una línea y funciona en TikTok, X o prensa local), pero no basta como foso: copiarlo es fácil.

---

## 3. Comparables con cifras

| Juego | Tipo | Cifra | Fuente | Qué enseña |
|---|---|---|---|---|
| Melvor Idle | *Idle*, web → Steam/móvil, pago único ~10 $ | **3,6–11 M $ brutos** estimados en Steam (424 K–1,1 M copias); pico de 11.867 jugadores simultáneos (oct. 2022) | [Raijin](https://raijin.gg/app/1267910/Melvor_Idle), [Vaporlens](https://vaporlens.app/app/1267910/melvor_idle/stats/details), [SteamDB](https://steamdb.info/app/1267910/charts) | La ruta «web gratis → pago único» funciona, pero con una IP enorme detrás (RuneScape/Jagex) y en inglés |
| Melvor Idle 2 | Secuela en acceso anticipado | ~0,47–1,19 M $ brutos estimados | [Raijin](https://raijin.gg/app/3218350/Melvor_Idle_2_A_RuneScape_Adventure) | Incluso con marca, la secuela vende 10 veces menos |
| IdleOn | *Idle* MMO, F2P en Steam | > 22 M $ estimados | [AppMagic](https://appmagic.rocks/research/idle-steam-games-2026?hl=en) | El techo F2P en Steam, con un equipo y años de trabajo |
| Idle Miner Tycoon (Kolibri) | *Idle* móvil F2P | > 150 M de descargas (2022); estudio comprado por Ubisoft en 2020 | [PocketGamer.biz](https://www.pocketgamer.biz/idle-miner-tycoon-hits-150-million-downloads), [Wikipedia](https://en.wikipedia.org/wiki/Kolibri_Games) | El *idle* móvil a escala exige inversión en captación de usuarios: no es un camino sin presupuesto |
| Universal Paperclips | Incremental web gratis + iOS por 1,99 $ | 287 valoraciones en iOS (4,5★); no hay cifras de ventas públicas | [App Store](https://apps.apple.com/us/app/id1300634274) | El juego web de culto no se traduce en muchas ventas móviles |
| Quarter Close | *Idle* disfrazado de hoja de cálculo, gratis | Sin cifras | [Web](https://kpa-clawbot.github.io/quarter-close/) | Competidor directo del concepto, sin monetizar |
| Juego medio de Steam (2025) | Cualquiera | **65,9 % < 1.000 $** de ingresos; solo el ~17 % pasa de 10 jugadores simultáneos | [GamesRadar](https://gamesradar.com/games/over-5-000-games-released-on-steam-this-year-didnt-make-enough-money-to-recover-the-usd100-fee-to-put-a-game-on-valves-store-research-estimates), [FRVR/Alinea](https://frvr.com/blog/news/as-steam-is-flooded-with-ai-slop-83-of-game-releases-fail-to-gain-even-10-concurrent-players/) | La referencia realista para un primer lanzamiento sin marketing |
| Juegos en portales web | HTML5 con anuncios | ~1,2 €/1.000 partidas (varios juegos, ~2018); ~5 $/1.000 partidas en otro caso; un juego con 25 K $ en total | [Froessell](https://froessell.substack.com/p/15000-from-one-browser-game-the-math), [informe en GitHub](https://github.com/pocketagent98-ai/html5-game-opportunity-report) | Hacen falta **cientos de miles de partidas** para llegar a cifras de cuatro dígitos |

---

## 4. Vías de ingresos, una a una

Las estimaciones de esta sección son mías (🔶). Hipótesis comunes: el juego sigue solo en español, sin presupuesto de marketing, y «jugador activo al mes» (MAU) quiere decir alguien que abre el juego al menos una vez al mes.

### 4.1 Anuncios en la web propia (AdSense u otra red)

- **Pros:** no hay que pedir permiso a nadie. El juego ya está publicado.
- **Contras:**
  - **Rompen el disfraz:** un banner en TabernaOS delata el juego en la oficina.
  - Un *idle* genera pocas páginas vistas (es una SPA que se queda abierta).
  - Hace falta un **CMP certificado por Google e integrado con el TCF de IAB** para servir anuncios personalizados en el EEE ([Google AdSense](https://support.google.com/adsense/answer/13554116)), con su banner de cookies.
  - El contenido sobre alcohol puede limitar a los anunciantes.
- **Esfuerzo:** bajo-medio (1–3 días, más el banner de cookies y la política de privacidad).
- **Ingresos (🔶):** pesimista 0–20 €/año; medio 50–300 €/año; optimista 1.000–3.000 €/año.
- **Conclusión:** **no recomendado**. Destroza el gancho a cambio de calderilla.

### 4.2 Portales web (CrazyGames, Poki, GameDistribution, itch.io…)

- **Datos:**
  - Poki reparte **50/50** lo que viene de su tráfico ([SDK de Poki](https://sdk.poki.com/)) y elige qué juegos publica.
  - En CrazyGames, las bases de su *game jam* de 2026 dicen que el desarrollador se queda con el 60 % de los anuncios y el 70 % de las compras dentro del juego ([Cinevva](https://app.cinevva.com/guides/publish-game-crazygames)), con un pago mínimo de 100 €.
  - CrazyGames **exige localización al inglés** y que el juego sea **PEGI 12** ([requisitos de CrazyGames](https://docs.crazygames.com/requirements/gameplay/)).
  - **Con PEGI, cualquier referencia al uso de alcohol implica PEGI 16 o 18** ([PEGI](https://www.pegi.info/what-do-the-labels-mean)).
  - Su guía para juegos de clics habla de unas 5,5 impresiones de anuncio por partida, la mitad con recompensa ([CrazyGames](https://docs.crazygames.com/resources/monetizing-clicker/)).
- **Pros:** tráfico enorme. Los anuncios con recompensa encajan bien con un *idle* («mira un anuncio y duplica la caja una hora»).
- **Contras:**
  - Con el tema de la cerveza y sin inglés, **CrazyGames y Poki quedan prácticamente descartados**.
  - Habría que reconvertir la taberna en un bar «sin alcohol» (café, refrescos), y eso es otro juego.
  - El público de los portales es internacional y joven: el humor sevillano no le llega.
  - Exigen su SDK y que el juego cargue en pocos segundos.
- **Esfuerzo:** alto (inglés, tema sin alcohol, SDK, adaptar el guardado).
- **Ingresos (🔶):** hasta con 100.000 partidas al año, a 1–5 € por cada 1.000, saldrían **100–500 €/año**.
- **Conclusión:** **no ahora**. Solo tendría sentido una versión internacional y sin alcohol, y eso ya es otro proyecto.

### 4.3 Anuncios con recompensa en una app móvil (AdMob)

- Igual que lo anterior, pero exige publicar en las tiendas (4.5) y tener un CMP. Las tiendas permiten temas de alcohol con calificación por edad (IARC), pero AdMob limita los anuncios en apps para menores.
- **Ingresos (🔶):** sin captación de usuarios de pago, las descargas orgánicas de un juego solo en español serán de cientos o pocos miles: **< 300 €/año** en el escenario medio.

### 4.4 Compras dentro del juego y cosméticos

- **Pros:** el juego tiene sitios naturales para cosméticos (azulejos o temas del dashboard, vestuario de los parroquianos, «skins» de TabernaOS como Excel, Notion o terminal verde) que no rompen el equilibrio.
- **Contras:**
  - **Exige backend:** verificar pagos y conservar las compras si se borra localStorage o se cambia de dispositivo. Eso es el Bloque J y algo más.
  - Las pasarelas de pago web (Stripe o Paddle) obligan a gestionar el IVA de la UE (Paddle hace de «comerciante registrado» y lo resuelve, a cambio de una comisión mayor).
  - Con pocos jugadores, el gasto por jugador activo de un *idle* no compensa el trabajo.
- **Esfuerzo:** alto (2–4 semanas: cuentas, pagos, webhooks, tienda, textos legales).
- **Ingresos (🔶):** si paga el 1–2 % de los activos, con una media de 4 € al año: medio (3.000 MAU) **120–240 €/año**; optimista (20.000) **800–1.600 €/año**.
- **Conclusión:** **más adelante**, y solo si los números de la sección 9 se cumplen.

### 4.5 Pago único: itch.io, Steam y tiendas móviles

| Tienda | Coste de entrada | Comisión | Notas |
|---|---|---|---|
| itch.io | 0 € | La decides tú (10 % por defecto, de 0 a 100 %) + pasarela (~2,9 % + 0,30 $) | [itch.io, pagos](https://itch.io/docs/creators/payments). Admite «paga lo que quieras» y juegos HTML5. Ha borrado contenido generado con IA de baja calidad y exige declarar la IA en los recursos ([Dexerto](https://www.dexerto.com/gaming/indie-game-platform-itch-io-says-it-deleted-a-couple-terabytes-of-ai-slop-3424393/), [PC Gamer](https://pcgamer.com/software/platforms/indie-distribution-platform-itch-io-now-requires-asset-creators-to-disclose-the-use-of-generative-ai-in-their-work)) |
| Steam | 100 $ por juego, recuperables al pasar de 1.000 $ | 30 % (dato conocido, no reconsultado) | [Steamworks](https://partner.steamgames.com/doc/gettingstarted/appfee). Hay que **declarar el contenido generado con IA que llega al jugador**, como la música de Suno; las herramientas internas no ([PC Gamer, enero de 2026](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/)). Hace falta envolverlo con Electron o Tauri |
| Google Play (TWA) | 25 $ una vez (dato conocido) | 15 % en el primer millón (dato conocido) | Las cuentas personales nuevas deben hacer una **prueba cerrada con 12 testers durante 14 días** ([Google](https://support.google.com/googleplay/android-developer/answer/14151465)). Una PWA se empaqueta con Bubblewrap/TWA en poco tiempo |
| App Store (Capacitor) | 99 $/año (dato conocido) | 15 % con el programa para pequeños desarrolladores (dato conocido) | Riesgo alto de rechazo por la **norma 4.2, «Minimum Functionality»**, en apps que envuelven una web ([foros de Apple](https://developer.apple.com/forums/thread/835422)) |

- **Pros:**
  - Encaja con el ritmo largo del juego (38–90 días).
  - El 62 % de los jugadores web dice haber comprado algo después de probarlo gratis (Poki, arriba), así que el modelo «versión web gratis + edición de tienda» (como Melvor) es coherente.
  - No necesita anuncios ni cookies.
- **Contras:**
  - Steam en español y sin marketing: lo normal es no pasar de 1.000 $ (65,9 % de los lanzamientos de 2025).
  - Para que alguien pague por lo que ya tiene gratis hace falta un valor añadido: logros de Steam, guardado en la nube, una temporada extra, banda sonora con derechos o modo pantalla completa «oficina».
  - Hay que sustituir la música sí o sí.
- **Esfuerzo:** itch.io, 1 día. Steam, 1–3 semanas (envoltorio, logros, página de tienda, cápsulas, tráiler, música nueva). Google Play, 3–5 días más los 14 de prueba. iOS, de resultado incierto.
- **Ingresos (🔶, edición a 3–5 €):**

  | Escenario | itch.io | Steam (neto tras el 30 % y el IVA, antes del IRPF) |
  |---|---|---|
  | Pesimista | 0–30 € | 50–150 € (20–50 copias) |
  | Medio | 50–200 € | 600–1.500 € (200–500 copias) |
  | Optimista | 300–1.000 € | 5.000–15.000 € (2.000–5.000 copias) |

- **Conclusión:** **la vía con más potencial**, pero va **después** de medir, y siempre con música sustituida.

### 4.6 Donaciones (Ko‑fi, Patreon, GitHub Sponsors)

- **Datos:** Ko‑fi no cobra comisión por las donaciones puntuales (sí la pasarela) y cobra un 5 % en membresías y tienda sin el plan Gold ([ayuda de Ko‑fi](https://help.ko-fi.com/hc/en-us/articles/360002506494-Does-Ko-fi-Take-a-Fee)). Patreon cobra en torno al 10 % más la pasarela; las fuentes no coinciden ([SchoolMaker](https://schoolmaker.com/blog/patreon-pricing.md)).
- **Pros:**
  - No rompe nada.
  - Encaja con el tono («invita a Er Manolo a una cortaita»).
  - Un enlace en Ajustes o en el final de temporada basta.
- **Contras:**
  - **Pedir donaciones ya es «monetizar»** para la licencia de Suno (sección 6.1).
  - Son ingresos imprevisibles.
- **Esfuerzo:** muy bajo (medio día).
- **Ingresos (🔶):** si dona entre el 0,2 y el 0,5 % de los jugadores activos al año, unos 4 € de media: pesimista **0–20 €/año**; medio **20–100 €/año**; optimista **200–600 €/año**. Los picos llegan con los momentos virales.
- **Conclusión:** **sí, la primera vía**, en cuanto la música esté resuelta.

### 4.7 Patrocinio y marca local (bares, cerveceras, turismo)

- **Idea:** un bar real como «parroquiano», un barrio con su taberna patrocinadora, una campaña de una cervecera local, un acuerdo con turismo de Sevilla o con un festival.
- **Datos que la condicionan:**
  - Las marcas de cerveza sí hacen *advergaming* y concursos de juegos en España: el «Beer Jam» de San Miguel daba 12.000 € y el desarrollo completo del juego ganador ([Millenium](https://www.millenium.gg/noticias/51754.html)); Heineken y DIA sacaron un juego en 2016 ([Reason Why](https://www.reasonwhy.es/actualidad/anunciantes/dia-y-heineken-lanzan-un-videojuego-2016-10-31)).
  - Pero el **proyecto de ley estatal de alcohol y menores** (aprobado en Consejo de Ministros en marzo de 2025 y en trámite en el Congreso como 121/000050) prohíbe la publicidad de alcohol dirigida a menores. El anteproyecto llegaba a prohibirla «en entornos digitales asociados a descargas de videojuegos» ([La Moncloa](https://www.lamoncloa.gob.es/consejodeministros/resumenes/paginas/2025/110325-rueda-de-prensa-ministros.aspx), [The Objective](https://theobjective.com/sanidad/2024-08-06/sanidad-ley-alcohol-menores-restricciones/), [Congreso](https://www.congreso.es/public_oficiales/L15/CONG/BOCG/A/BOCG-15-A-50-1.PDF)). No he podido confirmar si ya está en el BOE ni con qué texto.
  - El texto de 2025 sí **permitiría la publicidad de cervezas 0,0** (misma fuente).
- **Pros:**
  - Es la vía que mejor aprovecha lo local.
  - Un solo acuerdo puede valer más que un año de donaciones.
- **Contras:**
  - Hay que vender, y eso lleva tiempo.
  - Sin audiencia demostrada, nadie paga.
  - El patrocinio de una cervecera en un juego con público potencialmente menor es delicado: mejor marcas 0,0, cafeterías, turismo o comercio local.
  - Puede chocar con el tono paródico (Brunchify se ríe precisamente de las marcas).
- **Esfuerzo:** medio-alto, y repetido (prospección, contrato, integración en el contenido).
- **Ingresos (🔶):** pesimista 0 €; medio 300–1.500 € (1–2 acuerdos pequeños); optimista 3.000–10.000 € (una campaña con una marca regional).
- **Conclusión:** **más adelante**, cuando haya cifras de audiencia que enseñar (sección 9).

### 4.8 Merchandising

- Camisetas o tazas de «TabernaOS», «Brunchify no pasará» o Er Manolo en pixel art, con impresión bajo demanda (Printful, Spreadshirt…) o en Ko‑fi Shop.
- **Pros:** sin inventario, el arte es tuyo y el pixel art queda bien en una taza.
- **Contras:** margen de 3–8 € por pieza y hace falta comunidad. Ojo con usar marcas reales.
- **Ingresos (🔶):** pesimista 0 €; medio 50–200 €/año; optimista 500–2.000 €/año.
- **Conclusión:** **opcional y de bajo esfuerzo**, cuando exista una comunidad.

### 4.9 Licencias y B2B

- Ideas: licenciar el motor o el concepto «idle disfrazado de dashboard» para dinámicas de empresa o para *onboarding*, o una versión de marca blanca para una cadena de hostelería o un ayuntamiento.
- **Pros:** son contratos de importe alto.
- **Contras:**
  - Es venta consultiva y no hay demanda demostrada.
  - Los juegos de marca blanca son proyectos a medida, es decir, trabajo de agencia, no ingresos del juego.
- **Ingresos (🔶):** probablemente 0 €; con suerte, un encargo puntual de 2.000–10.000 €.
- **Conclusión:** **no buscarlo**. Atender si llega.

### 4.10 Resumen de las vías

| Vía | Esfuerzo | Ingresos medios/año (🔶) | Bloqueos | Prioridad |
|---|---|---|---|---|
| Ko‑fi (donaciones) | Muy bajo | 20–100 € | Música de Suno | **1** |
| itch.io (paga lo que quieras / edición) | Bajo | 50–200 € | Música | **2** |
| Steam (pago único 3–5 €) | Medio | 600–1.500 € | Música, envoltorio, declarar la IA | **3 (si la sección 9 da luz verde)** |
| Patrocinio local | Medio-alto | 300–1.500 € | Audiencia, ley del alcohol | 4 |
| Merchandising | Bajo | 50–200 € | Comunidad | 5 |
| Cosméticos / compras | Alto | 120–240 € | Backend, IVA, música | 6 |
| Google Play (TWA) | Medio | < 300 € | Prueba cerrada de 12 testers | 7 |
| Anuncios web / AdMob | Bajo-medio | 50–300 € | CMP, alcohol, rompe el disfraz | No |
| Portales (CrazyGames, Poki) | Alto | 100–500 € | Inglés, PEGI 12 frente a alcohol | No |
| iOS (Capacitor) | Medio | Incierto | Norma 4.2 | No |
| B2B / licencias | Alto | ~0 € | Sin demanda | No |

---

## 5. El efecto de la IA

**Datos:**
- **Más oferta:** en 2025 salieron unos 19.000–21.400 juegos en Steam, y en 2026 se superó esa cifra a mediados de octubre (27.286 en el momento del recuento) ([GamingOnLinux](https://www.gamingonlinux.com/2025/12/over-19000-games-have-released-on-steam-in-2025-with-nearly-half-seeing-less-than-10-reviews), [Kotaku](https://kotaku.com/steams-ai-slop-problem-is-up-500-percent-even-if-nobodys-playing-2001002633)). **1 de cada 5** juegos de 2025 declara IA generativa, casi 7 veces más que el año anterior ([Tom's Hardware](https://www.tomshardware.com/video-games/pc-gaming/1-in-5-steam-games-released-in-2025-use-generative-ai-up-nearly-700-percent-year-on-year-7-818-titles-disclose-genai-asset-usage-7-percent-of-entire-steam-library)).
- **El sector la usa y desconfía de ella:** el 40 % de los profesionales usa IA generativa y el 55 % cree que perjudica a la industria (encuesta de GDC, noviembre de 2026, según [GamingOnLinux](https://www.gamingonlinux.com/2026/11/gdc-november-2026-survey-shows-40-percent-of-developers-using-generative-ai/) y [PC Gamer](https://pcgamer.com/software/ai/40-percent-of-game-developers-use-generative-ai-according-to-a-new-report-but-more-than-half-reckon-the-technology-has-a-negative-impact-on-the-games-industry)). En enero eran el 36 % y el 52 % ([GDC](https://gdconf.com/article/gdc-2026-state-of-the-game-industry-reveals-impact-of-layoffs-generative-ai-and-more/)).
- **Políticas de las tiendas:**
  - **Steam** (reescrita en enero de 2026): hay que declarar el contenido generado con IA que llega al jugador, tanto el pregenerado como el generado en vivo. Las herramientas de productividad no ([VGC](https://www.videogameschronicle.com/news/valve-has-significantly-rewritten-steams-rules-for-how-developers-much-disclose-ai-use)).
  - **itch.io:** restringe el contenido generado en masa con poca intervención humana ([80.lv](https://80.lv/articles/itch-io-revises-ai-content-policies-after-removing-ai-generated-games/)).
  - **CrazyGames:** no tiene una norma pública específica sobre IA, según terceros ([Playgama](https://playgama.com/blog/business-faqs/what-is-the-crazygames-policy-on-publishing-ai-generated-gam/)).
  - En el sector hay rechazo y hasta acusaciones falsas de usar IA ([Plagiarism Today](https://www.plagiarismtoday.com/2026/04/07/game-developer-falsely-accused-of-using-ai/), 07-04-2026).

🔶 **Qué significa para este juego:**
- **Coste:** este repo es la prueba de que la IA abarata producir un juego pulido entre una persona y un agente. Eso baja el umbral de rentabilidad: no hay sueldos que recuperar.
- **Competencia:** el núcleo *idle* (comprar, multiplicar, prestigiar) es lo más fácil de clonar con IA, así que **no compite por mecánica**. Lo que no se clona barato es el humor sevillano escrito con cariño, el lore (Brunchify, Er Manolo, los barrios), el pixel art coherente, el balance calibrado con simulador y, sobre todo, una **comunidad que lo comparte**.
- **Percepción:** la **música de Suno** es el único recurso generado con IA que llega al jugador. En Steam habría que declararla y algunos jugadores penalizan esa etiqueta. Sustituirla por música hecha a mano o CC0 **resuelve a la vez el problema legal y el de imagen**. Que el código se haya escrito con ayuda de IA no hay que declararlo en Steam.

---

## 6. Requisitos y riesgos legales y técnicos

> No es asesoramiento jurídico ni fiscal. Antes de facturar, consulta a un gestor.

### 6.1 Música de Suno (bloqueante)

- **Dato:** las canciones del plan gratuito **son de Suno** y solo pueden usarse en proyectos personales que no generen dinero. **Suscribirse después no da derechos sobre lo ya creado** ([ayuda de Suno](https://help.suno.com/en/articles/9602241); [CREDITOS.md](../public/audio/CREDITOS.md), consultado el 2026-12-11). Suno cambió sus condiciones el 10 de agosto de 2026, con efecto el 3 de septiembre ([blog de Suno](https://suno.com/blog/suno-updates-tos), [FAQ](https://help.suno.com/en/articles/13614785)). Con el plan de pago, los derechos comerciales se limitan a las canciones creadas y descargadas mientras dura la suscripción, dentro de un cupo mensual de descargas (según resúmenes de terceros como [Jack Righteous](https://jackrighteous.com/de-us/blogs/guides-using-suno-ai-music-creation/suno-ai-terms-musicians-guide)).
- 🔶 **Interpretación prudente:** donaciones, anuncios, ventas y patrocinio cuentan como monetizar el proyecto. **Antes de cualquier vía de ingresos hay que sacar las tres pistas**. Opciones:
  1. Música **CC0** o con licencia comercial clara (Freesound, OpenGameArt, bancos libres de derechos), apuntada en CREDITOS.md como las muestras.
  2. **Encargarla** a un músico, a ser posible sevillano (rumba o tanguillo): unos cientos de euros (🔶).
  3. **Regenerarla con un plan de pago** de Suno: rápido, pero sigue siendo contenido de IA, hay que declararlo en Steam y depende de unas condiciones que ya han cambiado una vez.
  4. Solo **música sintetizada** con el motor de audio que ya existe (cero coste legal).

  El test `audio.test.ts` exige que existan los archivos, así que sustituir es más sencillo que quitar.

### 6.2 RGPD, cookies y privacidad

- **Hoy:** el juego guarda la partida en localStorage y no hay analítica ni anuncios. 🔶 Guardar la partida es «estrictamente necesario» para el servicio que pide el usuario, así que no requiere consentimiento según la LSSI y la guía de la AEPD ([Guía de cookies de la AEPD](https://www.aepd.es/es/prensa-y-comunicacion/notas-de-prensa/aepd-actualiza-guia-cookies), actualizada en mayo de 2024; la primera capa del banner debe incluir «Rechazar»).
- **Con anuncios de Google:** hace falta un CMP certificado con TCF en el EEE, Reino Unido y Suiza; sin él, no se sirven anuncios personalizados ([Google](https://support.google.com/adsense/answer/13554116)). Hay que poner banner, política de cookies y política de privacidad.
- **Con analítica:** existen opciones sin cookies y sin identificador (Cloudflare Web Analytics o un contador propio en un Worker que reciba solo «día N desde la primera partida», sin ID). 🔶 Bien diseñada, la medición de la sección 9 puede hacerse sin datos personales y sin banner.
- **Con cuentas o guardado en la nube (Bloque J):** ya hay datos personales (correo o ID), así que hacen falta una política de privacidad, base jurídica, el contrato de encargado con Cloudflare, el derecho de supresión y un registro de actividades.

### 6.3 Parodia de marcas (Brunchify y compañía)

- **Dato:** la ley española no regula expresamente la parodia de marcas; se juzga por la Ley de Marcas 17/2001 y la Ley de Competencia Desleal (denigración) ([estudio en vLex](https://vlex.com.co/vid/parodia-marcas-acto-denigracion-907448659), [Comillas](https://repositorio.comillas.edu/items/ea4101dc-57d5-4a69-af4a-908f4024a0ea)).
- 🔶 **Brunchify es una marca inventada**, así que no hay riesgo por sí misma. El riesgo está en las **marcas reales que quedan**: CHANGELOG 1.16.1 dice que «Cruzcarpo y la calle Betis se quedan». «Cruzcarpo» es una parodia evidente de una marca real de cerveza. Para un proyecto gratuito el riesgo es bajo; **con ingresos sube** (uso «en el tráfico económico»). Antes de vender, conviene cambiarla por un nombre inventado, como ya se hizo con el derbi y la bici (#59). Comprueba también que «La Última Cortaita» y «TabernaOS» no estén registradas por otro en la OEPM o la EUIPO, y plantéate registrarlas tú si el proyecto despega.

### 6.4 Alcohol, edad y publicidad

- PEGI 16 o más por referencias al alcohol ([PEGI](https://www.pegi.info/what-do-the-labels-mean)). Afecta a CrazyGames y Poki (sección 4.2), a la calificación IARC en las tiendas móviles y a la publicidad dirigida a menores.
- La futura ley estatal de alcohol y menores restringe la publicidad de alcohol en entornos digitales (sección 4.7). Un juego **que no anuncia ninguna marca de alcohol** no hace publicidad. 🔶 Un **patrocinio de cervecera dentro del juego** sí la haría.

### 6.5 Fiscalidad básica en España (ingresos pequeños)

- **Alta censal (modelo 036/037):** obligatoria para cualquier actividad económica, aunque se facture poco (🔶 criterio general, a confirmar con un gestor).
- **Alta en autónomos (RETA):** depende de la **habitualidad**. El Supremo (STS 941/2025, 10-07-2025) dice que ingresar menos que el SMI **no exime por sí solo** (el SMI es un indicio y se compara con el rendimiento **neto**). Para pensionistas, el criterio es más favorable ([Consejo General de Gestores](https://www.consejogestores.org/noticias/cuando-debe-darse-de-alta-en-el-reta-un-autonomo-con-ingresos-bajos-el-tribunal-supremo-lo-aclara/), [Idealista](https://www.idealista.com/news/node/876509)). SMI de 2026: **1.221 €/mes en 14 pagas** ([BOE](https://boe.es/boe/dias/2026/02/20/pdfs/BOE-A-2026-3910.pdf)).
- **IRPF:** los ingresos se declaran como rendimientos de actividad económica en la renta anual (🔶).
- **IVA:** 🔶 las ventas a través de tiendas que actúan como «comerciante registrado» (Steam, Google Play, App Store, y Paddle si se usa) suelen dejar el IVA al consumidor en manos de la tienda. Los ingresos de Google AdSense (Google Ireland) son una operación entre empresas de la UE con inversión del sujeto pasivo, que pide el alta en el ROI/VIES. Vender directamente a consumidores de la UE obliga a usar la ventanilla única (OSS). Las donaciones de Ko‑fi pueden considerarse ingresos de la actividad. **Todo esto está a confirmar con un gestor.**
- 🔶 **Consecuencia práctica:** por debajo de unos cientos de euros al año, el coste del gestor y de la cuota de autónomos (si toca) **se come los ingresos**. Las donaciones esporádicas y una venta ocasional en itch.io pesan poco fiscalmente, pero hay que declararlas. Si ya tienes un trabajo por cuenta ajena, pregunta al gestor por la compatibilidad y la habitualidad antes de lanzar ventas en Steam.

### 6.6 Qué obliga a tener backend

| Necesidad | ¿Backend? | Nota |
|---|---|---|
| Donaciones (Ko‑fi), enlace a itch.io | No | Un enlace |
| Medir retención sin datos personales | Mínimo | Un Worker que cuenta pings anónimos |
| Steam con guardado en la nube | No propio | Lo da Steam Cloud |
| Guardado entre dispositivos en la web (Bloque J) | **Sí** | Cuentas, privacidad |
| Compras dentro del juego y cosméticos en la web | **Sí** | Verificar pagos y conservar compras |
| Clasificaciones o temporadas compartidas | **Sí** | Antitrampas básico |
| Ventajas para quien dona en Ko‑fi | **Sí** | Webhook de Ko‑fi y canje de códigos |

**Dato:** el plan gratuito de Cloudflare Workers incluye **100.000 peticiones al día**; KV, 100.000 lecturas y **1.000 escrituras al día**; D1, 5 M de filas leídas y 100.000 escritas al día. Desde el 1 de septiembre de 2026, D1 falla al pasar el límite gratuito ([límites de Workers](https://developers.cloudflare.com/workers/platform/limits), [KV](https://developers.cloudflare.com/kv/platform/limits), [changelog de D1](https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/)). 🔶 Para guardar en la nube cada pocos minutos, **las 1.000 escrituras diarias de KV se quedan cortas** a partir de unas decenas de jugadores: mejor D1, o subir el guardado solo al cerrar o cada 10–15 minutos. El plan de pago de Workers cuesta poco (5 $/mes, dato conocido) si hiciera falta.

---

## 7. Lo que tiene a favor y en contra

| A favor | En contra |
|---|---|
| Coste marginal casi nulo (GitHub Pages, sin servidor) | Sin analítica: hoy no se sabe si retiene |
| Mucho contenido y bien pulido: más de 38 días de juego, tutorial, sonido, escena, temporadas | Solo en español, con humor muy local |
| Gancho fácil de contar («juega en el curro sin que te pillen») | Tema de alcohol: PEGI 16 o más, y portales y publicidad cerrados |
| Arte y sonido propios o CC0; motor determinista con simulador de balance | Música de Suno no monetizable |
| PWA instalable, se puede empaquetar para tiendas | Sin backend: sin compras, cuentas ni guardado en la nube |
| Identidad local difícil de clonar con IA | Mercado inundado; el disfraz de oficina ya existe en otros juegos |
| Prensa local sevillana y andaluza receptiva a historias así (🔶) | Intención declarada de no perseguir dinero (es una decisión legítima, no un fallo) |

---

## 8. Veredicto

**¿Merece la pena intentar vivir de esto?** No. Con los datos del mercado y los frenos de la sección 6, el escenario medio da para unos cientos de euros al año, lejos de cualquier sueldo.

**¿Merece la pena monetizarlo un poco?** Sí, con un objetivo modesto y medible:

> 🎯 **Objetivo realista a 12 meses:** que el juego **se pague sus gastos** (dominio, música con licencia, la cuota de Steam si llega) y deje **entre 300 y 1.500 € al año**. Mientras tanto, se construye una audiencia medible que abre o cierra las demás vías. No vale sacrificar el disfraz, el tono ni lo que hace bueno al juego.

**Lo que no haría:** meter anuncios en la web, adaptarlo a los portales cambiando la cerveza por otra cosa, perseguir iOS o montar compras dentro del juego antes de tener jugadores.

---

## 9. Plan por pasos

Cada paso tiene un coste aproximado (🔶) y una **métrica que decide si se pasa al siguiente**. Las referencias de retención en móvil: mediana de unos 22 % en D1, ~4 % en D7 y ~0,7 % en D30; el 10 % mejor, ~40 %, ~12 % y ~4 % ([GameAnalytics vía InvestGame](https://investgame.net/wp-content/uploads/2026/01/2026-01-20-Mobile_retention_benchmarks_2026.pdf), enero de 2026). Una referencia «buena» actual es 35/15/5 ([Playio](https://blog.playio.co/d1-d7-d30-retention-benchmarks-2026)). Un *idle* con progreso sin conexión debería estar por encima de la mediana.

| # | Paso | Esfuerzo | Coste | Métrica que decide |
|---|---|---|---|---|
| **0** | **Medir sin datos personales.** Un Worker gratuito que recibe pings anónimos («primera partida», «día N», «barrio N liberado», «traspaso»), sin ID ni cookies. Más Cloudflare Web Analytics para las visitas | 1–2 días | 0 € | Que funcione y no haga falta banner |
| **1** | **Prueba con gente de verdad:** 20–50 personas (amigos, compañeros de oficina, Sevilla). Es lo que PLAN.md tiene pendiente («probar con 2 o 3 personas», «la prueba con amigos») | 2–4 semanas | 0 € | **D1 ≥ 35 %, D7 ≥ 12 %**, y que al menos un tercio pase del primer traspaso. Si no, mejorar el juego antes de seguir |
| **2** | **Quitar el bloqueo legal:** sustituir la música de Suno (CC0, encargo o sintetizada) y cambiar «Cruzcarpo» por una marca inventada | 2–5 días | 0–400 € | Ninguna. Es requisito |
| **3** | **Lanzamiento suave en España:** r/sevilla, r/spain, X/Bluesky, TikTok o Reels con el «modo oficina», Menéame, nota a prensa local (Diario de Sevilla, ABC Sevilla, El Correo de Andalucía). Enlace a **Ko‑fi** en Ajustes y en el final de temporada | 1–2 semanas, repartidas | 0 € | **≥ 1.000 jugadores activos al mes** a los 3 meses y **D7 ≥ 12 %** con tráfico frío. Ingresos de Ko‑fi como señal, no como objetivo |
| **4** | **itch.io:** página gratis jugable en el navegador con «paga lo que quieras», o una «edición de barra» (temporada extra, banda sonora) | 2–3 días | 0 € | Pagos o donaciones de ≥ 1 % de los visitantes de la página |
| **5** | **Página de Steam «Próximamente»** (sin juego aún) para medir el interés | 3–5 días (cápsulas, tráiler) | 100 $ | **≥ 2.000 listas de deseos** antes de lanzar. Por debajo de 1.000, no compensa el trabajo del envoltorio |
| **6** | **Edición Steam a 3–5 €:** Electron/Tauri, Steam Cloud para el guardado, logros, pantalla completa «oficina». Declarar la IA solo si queda contenido de IA; el código no hace falta | 2–4 semanas | (ya pagado) | Reseñas ≥ 80 % positivas y ≥ 300 copias el primer trimestre |
| **7** | **Patrocinio local**, solo con métricas en la mano: cafeterías, turismo, comercio, cervezas 0,0. Nunca alcohol en el juego | Continuo | 0 € | Un acuerdo que cubra al menos un año de gastos |
| **8** | **Más adelante:** guardado en la nube (Bloque J), cosméticos con pago, Google Play TWA. Solo con **≥ 5.000 jugadores activos al mes** | Semanas | 0–25 $ (+5 $/mes de Workers si hace falta) | Conversión a pago ≥ 1 % |
| **9** | **Revisar cada 3 meses.** Si en dos revisiones seguidas no se cumplen las métricas del paso 3, dejar de invertir en monetizar y disfrutar del juego como proyecto personal (que es lo que dice PLAN.md) | 1 h | 0 € | — |

**Coste total hasta el paso 6 (🔶):** de **~100 $ a ~500 €**, según cómo se resuelva la música. El tiempo es lo que más cuesta: unas 6–10 semanas de trabajo repartido.

---

## 10. Método y límites de este informe

- Se pidió seguir las skills `game-trend-skills:evaluating-game-ideas`, `game-trend-skills:scanning-game-trends` y `game-trend-skills:launching-on-zero-budget`, pero **no estaban instaladas en esta sesión**. Se ha seguido su estructura a mano: evaluar el juego frente a las tendencias, revisar el mercado y planificar el lanzamiento sin presupuesto. La skill `anthropic-skills:deep-research` lanza subagentes; en su lugar se hicieron directamente unas 30 búsquedas web (estándar y ampliadas) el 16-12-2026.
- Las fuentes son, en buena parte, **secundarias** (prensa, blogs de portales que compiten entre sí, estimaciones de ventas a partir de reseñas). Donde había fuente oficial (Google, Steamworks, PEGI, Cloudflare, ayuda de Suno, Ko‑fi, itch.io, BOE) se ha preferido esa. Las cifras del tamaño del mercado *idle* y los repartos de los portales **no son fiables** más allá del orden de magnitud.
- No he podido confirmar: el texto final de la ley de alcohol y menores; el reparto oficial de CrazyGames fuera de su *jam*; los precios actuales de los planes de pago de Suno; ni el tratamiento fiscal exacto de Ko‑fi y AdSense en España.
- Las cifras marcadas como «dato conocido» (comisiones de Steam, Google Play y Apple, cuotas de Google Play y Apple, plan de pago de Workers) vienen de mi conocimiento y no se han vuelto a consultar en esta búsqueda.
- Este documento **no cambia el juego** ni su versión (según AGENTS.md, los documentos no suben la versión).

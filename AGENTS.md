# AGENTS.md

Guía para agentes de IA (Claude Code, Codex, Cursor…) que trabajen en este repo. Para la visión general del juego, mira el [README](README.md).

## Qué es

*La Última Cortaita*: juego incremental *idle* sobre una taberna sevillana que se disfraza de dashboard («TabernaOS»). Liberas barrios llegando al 51 % de cuota frente a Brunchify, traspasas el bar para ganar Solera y, tras El Salvador, empiezan las temporadas de «Brunchify contraataca». Es una SPA estática (React 18 + Vite 6 + Tailwind v4) que se publica en GitHub Pages con cada push a `main`. No tiene backend: la partida se guarda en `localStorage`.

## Comandos

```bash
npm install --no-package-lock --registry=https://registry.npmjs.org/   # ver «Ojo con el lock»
npm run dev          # http://localhost:5173
npm test             # Vitest (tests/engine)
npm run build        # tsc -b + vite build (también es la comprobación de tipos)
npm run simulate     # simulador de balance; RIVALES='[…]' prueba valores de rival por barrio (CAL=1 ya no llega al final); PERFIL=casual, RESUMEN=1
npm run ritmo        # métricas de ritmo de los perfiles oficina y casual (pegar en cada PR)
npx tsx scripts/growth.ts   # crecimiento dentro de una sola apertura
npm run icons        # regenera los iconos de la app instalable (public/*.png) a partir del sprite logo
npm run audio        # rehace public/audio/ desde sus fuentes (necesita ffmpeg; créditos en public/audio/CREDITOS.md)
```

**Partidas de prueba:** `?fixture=inicio|triana|macarena|miraflores|arenal|temporada2` las carga en desarrollo; en la web publicada, `?debug` abre un panel que las carga guardando antes una copia de la partida. Se generan con el motor en [src/dev/fixtures.ts](src/dev/fixtures.ts). En desarrollo y con `?debug`, `window.__desbordes()` lista lo que se sale por los lados. La lista de comprobación de móvil está en [docs/PLAN.md](docs/PLAN.md).

Antes de dar algo por terminado, ejecuta `npm test` y `npm run build`. En Claude Code lo hace solo el hook `Stop` de [.claude/settings.json](.claude/settings.json) ([.claude/hooks/comprobar.sh](.claude/hooks/comprobar.sh)) cuando hay cambios sin comprobar; el CI de publicación también pasa los tests. No hay linter configurado. TypeScript está en modo `strict` con `noUnusedLocals` y `noUnusedParameters`.

**Ojo con el lock:** `package-lock.json` no se sube al repo (está en `.gitignore`) porque el de esta máquina apunta a un registry privado que no se alcanza desde fuera. Instala con el comando de arriba, que usa el registry público. El CI instala sin lock.

## Arquitectura

```
src/engine/   Motor puro en TS. Sin React ni DOM (salvo save.ts con localStorage).
src/content/  Datos y lore: productos, mejoras, barrios, parroquianos, logros, criaderas, campañas, teletipo.
src/store/    GameStore: bucle a 10 Hz, notifica a ~5 Hz, autoguardado cada 10 s y Encargado cada 2 s.
src/ui/       React: layout, pestañas, paneles, overlays, tutorial y kit de microinteracciones.
src/scene/    «Cámara» de la barra en canvas pixel art. Solo lee el estado y nunca lo cambia.
src/pwa/      App instalable: registro del service worker y su plantilla (el build genera sw.js en vite.config.ts).
src/sprites/  Sprites 16×16 escritos como texto (cada carácter es un color de PALETTE; '.' es transparente).
scripts/      Simulador de balance y generador de iconos (tsx).
tests/engine/ Tests del motor y de los sprites.
```

### Flujo de datos

1. `GameStore.loop()` ([src/store/game.ts](src/store/game.ts)) llama a `tick(state, dt)` en pasos de 1 s como máximo.
2. `tick` ([src/engine/tick.ts](src/engine/tick.ts)) calcula el calendario, luego `collectMods` y luego `computeFlows`. Actualiza caja, estadísticas, reputación y cuota, giros, rival e historial, y devuelve `GameEvent[]`.
3. La UI se suscribe con `useGame()` (`useSyncExternalStore`) y lee `game.state`, `game.flows`, `game.mods` y `game.cal`. Los eventos llegan con `useGameEvent`.
4. Las acciones del jugador pasan **siempre** por métodos de `GameStore`, que llaman a funciones de [src/engine/actions.ts](src/engine/actions.ts) y después a `commit(events)`. La UI nunca muta `state` directamente.

### Piezas clave del motor

- **[economy.ts](src/engine/economy.ts)**: economía de flujo `clientes → aforo → barra|cocina → sala → caja`. Cada etapa usa un mínimo suave (`served(r)`, con `SOFT_P = 6`). Devuelve `Flows`: limitador, beneficio, `shareTarget` y `repTarget`.
- **[mods.ts](src/engine/mods.ts)**: **todo** modificador (franja, calendario, giro del barrio, campaña de Brunchify, criaderas, Solera, logros, parroquianos, mutadores) se suma a un único objeto `Mods`. Si añades un efecto nuevo, va aquí o en `twistMods` ([twists.ts](src/engine/twists.ts)).
- **[calendar.ts](src/engine/calendar.ts)**: 1 jornada = 1800 s reales = 1 quincena. Hay 4 franjas. La partida arranca en la 2ª quincena de septiembre. `EVENT_EFFECT` describe cada evento del calendario para la UI.
- **[prestige.ts](src/engine/prestige.ts)**: traspaso y temporadas. **[solera.ts](src/engine/solera.ts)**: cuánta Solera da un traspaso (la raíz cúbica de lo ganado, sumada como «crianza» a la de antes) y cuánto multiplica: cada punto ×`soleraMult(1)`, compuesto; `SOLERA_DECADA` puntos son ×10. También decide cuándo compensa traspasar (`traspasoCompensa`), con los mismos umbrales que el bot del simulador.
- **[reveal.ts](src/engine/reveal.ts)**: las secciones del dashboard se revelan poco a poco (`s.ui`). Las pestañas de [ui/tabs.ts](src/ui/tabs.ts) dependen de estas *features*.
- **[unlocks.ts](src/engine/unlocks.ts)**: condiciones de parroquianos y logros, comprobadas cada segundo de juego.
- **[autobuy.ts](src/engine/autobuy.ts)**: el Encargado. Es el mismo algoritmo que usa el simulador.
- **[offline.ts](src/engine/offline.ts)**: progreso con la pestaña cerrada (tope de 8 h, ampliable).
- **[state.ts](src/engine/state.ts)** y **[save.ts](src/engine/save.ts)**: estado inicial, migración suave (`deepMerge` sobre un estado nuevo) y exportación `LUC1:…`.

## Reglas para trabajar aquí

- **El motor es puro y determinista.** Nada de `Math.random()`, `Date.now()` ni React dentro de `tick` o la economía: usa `rand(s)` de [rng.ts](src/engine/rng.ts) (la semilla vive en el estado). El test «es determinista» lo comprueba.
- **Primero el motor, luego la UI.** Las reglas del juego viven en `src/engine/`. La UI solo muestra y llama al store. La escena (`src/scene/`) es solo presentación.
- **Los textos tienen que cuadrar con el motor.** Si cambias un efecto, actualiza también el texto que lo explica: `blurb`/`bonusText` en `src/content/`, `EVENT_EFFECT`, `FEATURE_INFO`, [ui/hints.ts](src/ui/hints.ts) y los pasos del tutorial ([ui/tutorial/steps.ts](src/ui/tutorial/steps.ts)). Las criaderas no llevan el número escrito a mano: el motor lee su `per` y el texto se genera a partir de él (`leveled` en [criaderas.ts](src/content/criaderas.ts)).
- **Cambios en `GameState`**: añade el campo en [types.ts](src/engine/types.ts) y su valor inicial en `createInitialState`. `migrate` rellena los campos que falten en partidas viejas. Si cambia la forma de algo que ya existe (renombres, tipos), sube `SAVE_VERSION` y escribe la migración explícita, como `renameProducts`. Añade un test en `tests/engine/engine.test.ts`.
- **Contenido nuevo** (producto, mejora, parroquiano, cultivo): defínelo en `src/content/` y dale un sprite en [sprites.ts](src/sprites/sprites.ts). El test de sprites exige que exista, que sea de 16×16 y que use colores de `PALETTE`. Los productos nuevos también necesitan su `ProductId` en `types.ts`.
- **Balance**: los valores `rival` y `rent` de [barrios.ts](src/content/barrios.ts) están calibrados con `scripts/simulate.ts` (objetivo: unos 40 días de «jugador de oficina» hasta El Salvador). Si tocas la economía o los costes, ejecuta `npm run simulate` y comenta cómo cambian los tiempos.
- **Versiones**: cada PR que cambie el juego sube `version` en `package.json` (`1.x.y`: el segundo número para contenido o sistemas nuevos; el tercero para arreglos, textos y balance) y, en el mismo commit, añade su entrada arriba del todo en [CHANGELOG.md](CHANGELOG.md), con la fecha y los números de PR, y en [src/content/novedades.ts](src/content/novedades.ts), en palabras de jugador. El número sale solo bajo «TabernaOS» en el menú y en Ajustes; un test comprueba que los tres coinciden. Lo que no cambia el juego (documentos, informes, scripts) no sube la versión.
- **Números para el jugador**: usa `fmt`, `money`, `rate`, `pct`, `perMin`… de [format.ts](src/engine/format.ts) (es-ES, escala larga: M, mil M, B = 10¹², T = 10¹⁸). No uses `toLocaleString` a pelo.
- **Estilo**: los colores son tokens de Tailwind en `@theme` ([styles/index.css](src/styles/index.css)), con paleta de «madera de noche»: `bg`, `surface`, `ink`, `gold`, `olive`… Usa esos tokens y no hex sueltos. Las animaciones van con el kit propio ([ui/kit/fx.ts](src/ui/kit/fx.ts), Web Animations API), sin librerías nuevas. Respeta `prefers-reduced-motion`.
- **Accesibilidad**: todo texto llega a 4,5:1 (lo comprueba [contraste.test.ts](tests/engine/contraste.test.ts)); no apagues textos con `opacity`. Los botones pequeños llevan la clase `toque` (44 px con el dedo) y miden al menos 24 px. El `aria-label`, si hace falta, empieza por el texto que se ve, y los títulos de tarjeta son `h2`.
- **Peso al entrar**: lo que no se ve en la primera pantalla (pestañas, ventanas de final) se importa con `diferido` ([ui/kit/diferido.tsx](src/ui/kit/diferido.tsx)).
- **Dependencias**: el proyecto tiene muy pocas a propósito (React y fuentes). No añadas ninguna sin preguntar.
- **Diseño adaptable**: hay columna lateral fija a ≥1280 px y soporte táctil ([ui/kit/touch.ts](src/ui/kit/touch.ts)). En móvil (`MOVIL` en [ui/kit/useMedia.ts](src/ui/kit/useMedia.ts)), la navegación inferior lleva las pestañas de `TABS_ABAJO`, el grifo en medio (`Grifo modo="barra"`) y un «Más» con el resto; la cabecera va en una línea y los KPI se pliegan en otra. Se mide también a 390×664 (iPhone 13 con las barras de Safari), que es como juega casi todo el mundo.
- **Tutorial**: cada comanda de [steps.ts](src/ui/tutorial/steps.ts) tiene un `modo`. Solo las dos primeras cortaitas (`bloquea`) ponen el foco de [tutorial/Foco.tsx](src/ui/tutorial/Foco.tsx), que oscurece todo menos su objetivo (`data-tuto`); en las demás no hay velo y Manolo habla junto a lo señalado, o en la comanda con «Llévame» si no se ve. Si añades una comanda de comprar, dale `alcanza` (y `compra` si lo que se compra no es su `target`). El paso se guarda por `id`: si cambias los pasos, actualiza `TUTO_PASOS` en reveal.ts y la migración.

## Trabajo pendiente

El plan de mejoras en curso (legibilidad en móvil, explicaciones, pixel art, eventos, freidora y balance de la Solera) está en [docs/PLAN.md](docs/PLAN.md). Está ordenado por fases e incluye las decisiones ya tomadas y la causa de cada incidencia. Antes de tocar algo de esa lista, léelo y marca la incidencia como hecha en el mismo commit.

Para trabajar una issue de principio a fin (preguntas, código, comprobaciones y PR) está el agente [`.claude/agents/issue.md`](.claude/agents/issue.md). Como hace preguntas, conviene arrancarlo como agente principal: `claude --agent issue` (o `claude --agent issue "#53"`).

## Idioma y tono

- Código, comentarios, nombres de dominio, textos de UI y mensajes de commit van **en español**. Los identificadores mezclan español del dominio (`barrio`, `franja`, `cuota`, `traspaso`) con inglés técnico (`tick`, `flows`, `mods`).
- El tono es humor sevillano cariñoso. En Sevilla, la **cortaita** es la caña de cerveza; el café es `cafe`. Brunchify es la cadena de brunch rival y Er Manolo es el parroquiano que da el tutorial.
- Mensajes de commit: una frase en español, en presente, que describa el cambio desde el punto de vista del juego (mira `git log`).

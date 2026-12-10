# Tendencias sociales → contenido para La Última Cortaita (2026-12-10)

Hecho con la skill `scouting-social-trends`, a partir del perfil ([game-trend-profile.md](../game-trend-profile.md)): proyecto personal, en español, público sevillano, sin monetización. Se busca contenido para **eventos de temporada, parroquianos, giros de barrio y frases del teletipo**, no un juego nuevo.

Pendientes que vienen de la [evaluación del 6 de diciembre](2026-12-06-eval-la-ultima-cortaita.md): el juego activo debe rendir más que el pasivo; no hay nada que compartir salvo la tarjeta de barrio liberado (Viralidad 2/5); y no hay analítica, así que los umbrales se miden con pruebas con amigos.

## Veredicto

**La mejor apuesta es «Lunch en mi barrio»**: una *influencer* gastronómica original entra al bar y graba durante 60 s. Si no hay cuello de botella mientras graba, la reseña sale de 5 ★. Es contenido nuevo de verdad, está al alza este mes y reutiliza el esqueleto de las quejas del bloque G.

**El arreglo más barato es la tarjeta «Racha de libro ×N»**, junto con un récord de mejor racha. El verbo de la tendencia de «tirar bien la caña» ya está en el juego: el grifo es exactamente eso, con racha, bonus y deslizamiento (`src/engine/pour.ts`). Lo que falta es lo que se comparte. Hoy solo hay tarjeta de barrio liberado, y la evaluación dio Viralidad 2/5.

Lo demás es teletipo o, como mucho, una opción nueva en los eventos que ya existen.

## Qué ya tiene el juego (para no repetir)

- **Eventos con decisión** (`src/content/eventos.ts`): Semana Santa, Feria y Navidad, esta con la opción «Lotería en la barra». Además está el derbi.
- **Parroquianos** (`src/content/parroquianos.ts`): 20, entre ellos Vera Filter (*influencer*), el costalero, Er Bufanda y el inspector de Sanidad.
- **Grifo** (`src/engine/pour.ts`): mantener y soltar en la franja, racha de libro (+1 % de ingresos por cortaita, hasta +25 %) y deslizamiento hasta el cliente. No se guarda una mejor racha ni hay tarjeta para compartirla.
- **Brunchify** (`src/content/brunchify.ts`): ya tiene «Terraza con mantitas» y «Brunchify compra el Ayuntamiento», que va de licencias de terraza.

## Tabla

| Tendencia | Fuente (fecha) | Verbo → recompensa | Filtros (n/5) | Uso | Ventana | Gancho concreto |
|---|---|---|---|---|---|---|
| Camareros que enseñan a «tirar bien la caña» y el «en España no sabemos tirar cañas» | [Directo al Paladar](https://www.directoalpaladar.com/actualidad-1/belga-experto-cerveza-demuestra-que-espana-no-sabemos-tirar-cana-bien-cuando-vayas-a-bar-explicaselo) y [Periódico de Ibiza](https://www.periodicodeibiza.es/noticias/te-puede-interesar/2025/05/11/2384483/error-mas-comun-servir-cerveza-arruina-sabor-que-notes-grifo.html) (may 2025; consultado dic 2026) | tirar → espuma perfecta | **5/5** | **Ya existe** (el grifo). Solo falta el resultado compartible | Perenne: es un formato recurrente, no un pico. **Estimación**, no hay datos de crecimiento. | Guardar la mejor racha y, al batirla, ofrecer una tarjeta «Racha de libro ×N» con la frase de Manolo («esa la tira mi padre»). Es la misma infraestructura que la de barrio liberado. |
| «Lunch in my city»: buscas comida de tu ciudad en TikTok, vas al primer sitio y lo reseñas | [Spoon University](https://spoonuniversity.com/news/lunch-in-my-city-trend/) y [Diario Qué!](https://www.que.es/2026/12/01/trends-tiktok-diciembre-2026/) (dic 2026) | reseñar → estrellas | 4/5 (falla «lectura muda» si no se ven las estrellas) | **Tema + evento pequeño** | Al alza en dic 2026 según Qué!; como formato de reseña local es duradero (**estimación**) | «Lunch en mi barrio»: entra una creadora (original, no Vera, o Vera de vuelta) y graba durante 60 s. Si no hay cuello de botella mientras graba, la reseña es de 5 ★ y da reputación temporal. Si lo hay, sale el vídeo «la peor cortaita de Sevilla» y el rival sube. Usa el mismo esqueleto que las quejas del bloque G. |
| Ordenanza de veladores de Sevilla: terrazas en aparcamientos, senda peatonal de 1,8 m y horario de cierre | [Xataka](https://www.xataka.com/magnet/sevilla-se-ha-lanzado-a-regular-gran-invasion-ciudades-siglo-xxi-terrazas-bares) (sin fecha visible; consultado dic 2026) | ampliar → aforo | 3/5 (no se lee en 3 s muda ni da nada que compartir) | **Tema / giro de barrio** | Larga: es un conflicto de años en la ciudad | Giro para Santa Cruz o El Arenal, «La senda de 1,80»: más aforo de terraza, pero el cierre llega una franja antes. Teletipo: «El Ayuntamiento mide tu terraza con una cinta métrica de 1,80. Te sobran dos sillas y un turista». |
| Navidad «whimsy», #pinkchristmas (+210 %) y zambombas de barrio | [Metricool](https://metricool.com/es/tiktok-trends-virales/) y [newengen](https://newengen.com/insights/tiktok-trends/) (dic 2026); [Sevilla Secreta, zambombas](https://sevillasecreta.co/zambombas-barrios-sevilla-musica-en-los-distritos-navidad/) (sin año) | decorar → bar bonito | 3/5 | **Reskin estacional** | Fija: acaba el 6 de enero. Solo da tiempo a textos | Una opción nueva en el evento de Navidad: «Zambomba en la puerta», con más clientes en la franja de noche y algo menos en la cocina. Y frases de teletipo («Brunchify ha puesto el árbol rosa. Rosa palo. Con *matcha*»). |
| Semana Santa (21–28 mar 2027) y Feria (13–18 abr 2027), con fechas reales | [tripprof](https://tripprof.com/es/blog/seville-holy-week-2027-cost-guide/) y [seville-traveller](https://www.seville-traveller.com/seville-april-fair/) (consultado dic 2026) | — | 3/5 (tema, sin verbo propio) | **Tema + formato de vídeo** | Fija. Planificar hacia atrás: listo a principios de marzo | El calendario del juego es inventado, por quincenas. Se puede añadir una capa «en la vida real»: si la fecha del móvil cae en Semana Santa o Feria, sale un cartel en la barra y frases propias. Es el momento natural para enseñar el juego a sevillanos. |
| Charla viral de vestuario antes del 6-1 del Sevilla FC | [Vamos Mi Sevilla](https://www.vamosmisevillafc.com/la-charla-viral-de-garcia-plaza-antes-del-6-1-del-sevilla-fc-al-malaga/) (10 dic 2026) | arengar → goleada | 2/5 (fallan propiedad intelectual y duración) | **Solo teletipo**, con personaje propio | Días | Regla de los memes: nada de club ni de entrenador real. Una frase para el derbi: «Er Bufanda da una charla de vestuario a la freidora. La freidora no la escucha». |
| Baile «Dame Hombro» | [Metricool](https://metricool.com/es/tiktok-trends-virales/) (dic 2026) | bailar → — | 1/5 | **Descartado** (la canción es de terceros; solo serviría la estructura) | Semanas | — |
| Memes de las elecciones del 29-N | [El Independiente](https://www.elindependiente.com/tendencias/2026/11/30/mejores-memes-deja-29-n/) (30 nov 2026) | — | 0/5 | **Descartado** | Días | Dividen al público y chocan con el tono «cariñoso» del juego. |

## Cuándo parar o seguir

No hay analítica, así que se mide en el simulador y con pruebas con amigos. Los umbrales son **estimaciones**.

| Señal | Seguir | Iterar | Quitar |
|---|---|---|---|
| Al probar con amigos, alguno ve a la *influencer* y entiende sin explicación qué tiene que hacer | la mayoría | la mitad: mejorar el aviso | casi nadie: quitarla |
| `npm run ritmo`, día de El Salvador (hoy: oficina 39,0; casual 84,75) | ±5 % | Se acelera más de un 10 %: bajar el premio | — |
| Alguien comparte la tarjeta de racha por su cuenta | Sí: hacer más tarjetas | — | Nadie: dejarla, que cuesta poco |

El premio de la reseña tiene que ser pequeño frente al flujo pasivo de las fases altas, o el ritmo ya calibrado se rompe. Va por `Mods`, como todo.

## Supuestos y lagunas

- **No verificado:** datos de TikTok por país (el Creative Center no se ha consultado). Las tendencias de diciembre vienen de medios y blogs de marketing, casi todos globales.
- **No verificado:** que «tirar la caña» sea una tendencia en crecimiento en 2026. Es un formato recurrente de camareros, con piezas de 2024 y 2025.
- **Supuesto:** el público son amigos y sevillanos que juegan en el móvil, como en la evaluación.
- **Excluido a propósito:** personas reales (*influencers*, entrenadores), clubes, canciones y política.

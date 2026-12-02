# La Última Cortaita

Juego incremental *idle* de gestión de una taberna sevillana, disfrazado de dashboard («TabernaOS»).
Brunchify ha prometido que en Sevilla no se tirará ni una cortaita más (todo kombucha y cerveza craft a 9 €): tu bar es el último. Reconquista los 11 barrios.

## Arrancar

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # tests del motor (Vitest)
npm run build      # comprobación de tipos + build de producción
npm run simulate   # simulador de balance (jugador de oficina, ~40 días hasta El Salvador)
```

## Cómo está hecho

- `src/engine/`: motor puro en TypeScript, sin React. `tick(state, dt)` es determinista (RNG con semilla en el estado).
  - `economy.ts`: economía de flujo con cuellos de botella suaves (clientes → aforo → barra/cocina → sala → caja).
  - `mods.ts` / `twists.ts`: todos los modificadores (franja, calendario, giros de barrio, campañas de Brunchify, Solera, parroquianos).
  - `prestige.ts`: traspaso, Solera (raíz cúbica de lo facturado) y temporadas de «Brunchify contraataca».
  - `autobuy.ts`: el Encargado. Es el mismo algoritmo que usa el simulador.
  - `offline.ts`: progreso con la pestaña cerrada (8 h, ampliable a 16 h).
  - `save.ts`: `localStorage` con migración suave, y exportación/importación (`LUC1:…`).
- `src/content/`: datos y lore (productos, mejoras, barrios, parroquianos, logros, criaderas, teletipo, campañas).
- `src/sprites/`: pixel art 16×16 definido como texto y renderizado a SVG `crispEdges`; retratos generados por capas.
- `src/store/`: store externo con bucle de 10 Hz, notificaciones a 5 Hz y autoguardado.
- `src/ui/`: React y Tailwind v4. El kit de microinteracciones (`ui/kit/fx.ts`) usa Web Animations API y un canvas de partículas, sin dependencias.

## Balance

Los números de Brunchify por barrio (`content/barrios.ts`) están calibrados con `scripts/simulate.ts`
(`CAL=1 npm run simulate` sugiere valores para unos días objetivo). `scripts/growth.ts` mide el crecimiento dentro de una sola apertura.

/* Service worker de La Última Cortaita. Lo genera el build (vite.config.ts) a partir de esta plantilla:
 * El build rellena VERSION (cambia con cualquier fichero) y PRECACHE (lo imprescindible para jugar).
 * - Al instalarse, guarda lo imprescindible: el juego abre en modo avión. La partida vive en localStorage.
 *   Lo demás (fuentes de otros alfabetos, por ejemplo) se guarda la primera vez que se pide.
 * - Una versión nueva espera hasta que el jugador pulsa «Actualizar» (mensaje 'skipWaiting')
 *   o hasta la próxima vez que abre el juego (lo decide src/pwa/register.ts).
 */
const VERSION = '__VERSION__';
const PRECACHE = __PRECACHE__;
const CACHE = `luc-${VERSION}`;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('luc-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});

/* ignoreVary: el servidor puede responder con «Vary: Origin» y los <script type="module"> y la hoja
 * de estilos (crossorigin) mandan Origin; sin esto no casarían con lo guardado y sin red no cargaría nada. */
const MATCH = { cacheName: CACHE, ignoreVary: true };

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // la página (con ?debug o sin él) es siempre el index guardado; si no está, a la red
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./', MATCH).then((r) => r || fetch(req)));
    return;
  }
  e.respondWith(
    caches.match(req, MATCH).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          // lo que no estaba precacheado (otras fuentes) se guarda la primera vez; waitUntil para que dé tiempo
          if (res.ok) {
            const copy = res.clone();
            e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy)));
          }
          return res;
        }),
    ),
  );
});

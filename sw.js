const CACHE_NAME = 'codice-arton-v154.11-fcdad3a1';
const PRECACHE = ['./', './index.html', './manifest.json', './assets/icons/icon-192.png', './assets/icons/icon-512.png', './assets/mapas/AHLEN.webp', './assets/mapas/AREA_TORMENTA.webp', './assets/mapas/ARTON_WORLD.webp', './assets/mapas/ARTON_WORLD_ATLAS.webp', './assets/mapas/ASLOTHIA.webp', './assets/mapas/BIELEFELD.webp', './assets/mapas/CONFLAGRACAO_ACO.webp', './assets/mapas/DEHEON.webp', './assets/mapas/DESERTO_PERDICAO.webp', './assets/mapas/DOHERIMM.webp', './assets/mapas/ERMOS_PURPURAS.webp', './assets/mapas/GALRASIA.webp', './assets/mapas/IMPERIO_TAURON.webp', './assets/mapas/KHUBAR.webp', './assets/mapas/LAMNOR.webp', './assets/mapas/MOREANIA.webp', './assets/mapas/NAMALKAH.webp', './assets/mapas/PONDSMANIA.webp', './assets/mapas/SALISTICK.webp', './assets/mapas/SAMBURDIA.webp', './assets/mapas/SANGUINARIAS.webp', './assets/mapas/SCKHARSHANTALLAS.webp', './assets/mapas/SUPREMACIA_PURISTA.webp', './assets/mapas/SVALAS.webp', './assets/mapas/TAMU_RA.webp', './assets/mapas/TOLLON.webp', './assets/mapas/TREBUCK.webp', './assets/mapas/TYRONDIR.webp', './assets/mapas/UBANI.webp', './assets/mapas/UIVANTES.webp', './assets/mapas/WYNLLA.webp', './assets/mapas/ZAKHAROV.webp', './assets/suplementos/manifesto.json'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const ehSuplementoJson =
    url.pathname.includes('/assets/suplementos/') &&
    url.pathname.endsWith('.json');

  const ehHtmlOuManifest =
    req.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html') ||
    url.pathname.endsWith('/manifest.json');

  // Network-First para index.html, navegação, manifest.json e JSONs de suplementos (sempre atualizados online)
  if (ehHtmlOuManifest || ehSuplementoJson) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok) {
            const copia = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copia));
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || (ehHtmlOuManifest ? caches.match('./index.html') : new Response('[]', { status: 503, headers: { 'Content-Type': 'application/json' } }))))
    );
    return;
  }

  // Cache-First apenas para mapas .webp e ícones .png
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copia = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copia));
        }
        return res;
      });
    })
  );
});

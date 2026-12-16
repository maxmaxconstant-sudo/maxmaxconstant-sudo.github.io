// Service worker de la page d'accueil : elle s'ouvre même sans réseau.
// Le site est à la racine (https://maxmaxconstant-sudo.github.io/) : ce service worker ne touche
// QUE ses propres fichiers, jamais ceux des autres applis (/Courses/, /CAP/…).
const VERSION = 'jarvis-v3';
const COQUILLE = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icones/icone-192.png'];
const BASE = new URL('./', self.location).pathname;
const A_MOI = /^(|index\.html|style\.css|app\.js|manifest\.webmanifest|icones\/.+|textures\/.+)$/;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k.startsWith('jarvis-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const garder = (req, rep) => { const copie = rep.clone(); caches.open(VERSION).then((c) => c.put(req, copie)); return rep; };

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === location.origin) {
    if (!url.pathname.startsWith(BASE)) return;
    const chemin = url.pathname.slice(BASE.length);
    if (!A_MOI.test(chemin)) return; // une autre appli : on laisse passer
    if (chemin.startsWith('textures/') || chemin.startsWith('icones/')) {
      // Images lourdes qui ne changent pas : cache d'abord.
      e.respondWith(caches.match(req).then((r) => r || fetch(req).then((rep) => garder(req, rep))));
    } else {
      // Pages et code : réseau d'abord (dernière version), cache si hors ligne.
      e.respondWith(fetch(req, { cache: 'no-cache' }).then((rep) => garder(req, rep))
        .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
    }
    return;
  }

  // Bibliothèque 3D (version figée) et polices : cache d'abord.
  const statique = (url.hostname === 'cdn.jsdelivr.net' && url.pathname.startsWith('/npm/three@0.160.0/'))
    || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (statique) e.respondWith(caches.match(req).then((r) => r || fetch(req).then((rep) => garder(req, rep))));
});

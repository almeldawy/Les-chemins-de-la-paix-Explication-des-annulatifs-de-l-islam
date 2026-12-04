/* Service worker — Subul as-Salâm : tout le livre est mis en cache pour une lecture hors réseau. */
'use strict';
var CACHE = 'subul-as-salam-4ee22a974e';
var FILES = [
 "./",
 "01-presentation.html",
 "02-introduction.html",
 "03-biographie.html",
 "04-ouverture.html",
 "05-nombre.html",
 "06-naqid1.html",
 "07-ibada.html",
 "08-chirk.html",
 "09-farq.html",
 "10-tawhid.html",
 "11-dhabh.html",
 "12-sultan.html",
 "13-invite.html",
 "14-ayant-droit.html",
 "15-tombe.html",
 "16-nadhr.html",
 "17-maasi.html",
 "18-khulud.html",
 "19-naqid2.html",
 "20-hadith-salat.html",
 "21-aveugle.html",
 "22-naqid3.html",
 "23-naqid4.html",
 "24-tahkim.html",
 "25-mudtarr.html",
 "26-rasul.html",
 "27-naqid5.html",
 "28-naqid6.html",
 "29-naqid7.html",
 "30-nushra.html",
 "31-naqid8.html",
 "32-istiana.html",
 "33-kafir-muhibb.html",
 "34-tanasur.html",
 "35-hatib.html",
 "36-naqid9.html",
 "37-naqid10.html",
 "38-mawani.html",
 "39-jahl.html",
 "40-mithaq.html",
 "41-khata.html",
 "42-tawil.html",
 "43-muayyan.html",
 "44-khatar.html",
 "45-conclusion.html",
 "assets/app.js",
 "assets/icons/apple-touch-icon.png",
 "assets/icons/favicon-32.png",
 "assets/icons/favicon-64.png",
 "assets/icons/icon-192.png",
 "assets/icons/icon-512.png",
 "assets/icons/icon-maskable-192.png",
 "assets/icons/icon-maskable-512.png",
 "assets/style.css",
 "fonts/amiri-arabic-400-normal.woff2",
 "fonts/amiri-arabic-700-normal.woff2",
 "fonts/eb-garamond-latin-400-italic.woff2",
 "fonts/eb-garamond-latin-400-normal.woff2",
 "fonts/eb-garamond-latin-600-italic.woff2",
 "fonts/eb-garamond-latin-600-normal.woff2",
 "fonts/eb-garamond-latin-ext-400-italic.woff2",
 "fonts/eb-garamond-latin-ext-400-normal.woff2",
 "fonts/eb-garamond-latin-ext-600-italic.woff2",
 "fonts/eb-garamond-latin-ext-600-normal.woff2",
 "fonts/fonts.css",
 "index.html",
 "manifest.webmanifest"
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    // on ajoute les fichiers un par un pour qu'un seul échec ne bloque pas tout
    return Promise.all(FILES.map(function (f) {
      return c.add(new Request(f, { cache: 'reload' })).catch(function (err) { console.warn('cache', f, err); });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('subul-as-salam-') === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('message', function (e) {
  if (e.data === 'status') {
    caches.open(CACHE).then(function (c) { return c.keys(); }).then(function (k) {
      e.source.postMessage({ type: 'status', cached: k.length, total: FILES.length });
    });
  }
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        if (req.mode === 'navigate') return caches.match('index.html');
        return new Response('', { status: 503, statusText: 'Hors ligne' });
      });
    })
  );
});

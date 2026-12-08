/**
 * KAGI (鍵) — Service Worker for Offline App Shell Caching
 * Caches core HTML, CSS, JS, and icons so KAGI works offline after first load.
 * ElevenLabs TTS requests are bypassed (managed by audio.js Cache API).
 */

const CACHE_NAME = 'kagi-shell-v7';
const SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/app.js',
  './js/audio.js',
  './js/class_notes.js',
  './js/conjugation.js',
  './js/curriculum.js',
  './js/furigana.js',
  './js/grammar.js',
  './js/kanji_data.js',
  './js/phrase_blocks.js',
  './js/srs.js',
  './js/storage.js',
  './js/sync.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('kagi-shell-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept ElevenLabs or GitHub Cloud Sync API calls
  if (
    url.hostname.includes('elevenlabs.io') ||
    url.hostname.includes('api.github.com') ||
    url.hostname.includes('gist.githubusercontent.com')
  ) {
    return;
  }

  // Same-origin app shell: network-first with cache fallback so updates arrive promptly while still working offline
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Google Fonts: cache-first fallback for offline typography
  if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req)
          .then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
            }
            return res;
          })
          .catch(() => new Response('', { status: 200 }));
      })
    );
  }
});

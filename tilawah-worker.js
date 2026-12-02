// Benteng Cahaya — service worker tunggal:
//  1) PWA: menyimpan seluruh cangkang game agar bisa dibuka tanpa internet.
//  2) Tilawah: melayani rekaman yang disimpan lewat tombol "Unduh Offline" (offline.js).
// Nama file ini sengaja dipertahankan karena dicek oleh offline.js.
const AUDIO_CACHE = 'benteng-tilawah-v1'; // jangan diubah: dipakai offline.js
const SHELL_PREFIX = 'benteng-shell-';

/*GEN:START*/
const VERSION = '37f0405e0f';
const PRECACHE = [
  "./",
  "./assetlinks.json",
  "./assets/cutscene/gerbang-cahaya-poster.jpg",
  "./assets/cutscene/gerbang-cahaya.mp4",
  "./assets/fonts/OFL-crimson.txt",
  "./assets/fonts/OFL.txt",
  "./assets/fonts/crimson-semibold-italic.ttf",
  "./assets/fonts/crimson-semibold.ttf",
  "./assets/fonts/naskh.ttf",
  "./assets/icons/apple-touch-icon.png",
  "./assets/icons/favicon-32.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/maskable-192.png",
  "./assets/icons/maskable-512.png",
  "./assets/image_6.png",
  "./assets/media/6a8338eb21090aeeb8ccc3b3dd71a7ac1d2413b074add7143ba6e28cfab441f1/seruan_fajar.m2a",
  "./assets/media/8517d504d489e9918cac3ac7887f88b6c96e44750d11fc061b71458530437704/victory.m2a",
  "./assets/media/a1cfd2baadbb564f533abda67cb7a45211f59039128d0e80479d1e878c86814f/courtyard.m2a",
  "./assets/media/ba3e4625c5083fabfa1048593dfa02cb059f3e8cc9eee85aced70e192c87460b/panji_menang.m2a",
  "./assets/media/bf1de6982a6f1096c813ffe9f2e98f26b3de48a6661ee5a40dfab1152bb41e1b/chime.m2a",
  "./assets/media/e50f833a3ec9f9ebdb18d8dd9c9ebeed4b88c28aaf9a49599e2ef807e5ea33e2/zap.m2a",
  "./assets/reliq-logo.png",
  "./assets/screenshots/narrow-game.png",
  "./assets/screenshots/narrow-menu.png",
  "./assets/screenshots/wide-game.png",
  "./assets/screenshots/wide-menu.png",
  "./assets/surah/100.json",
  "./assets/surah/101.json",
  "./assets/surah/102.json",
  "./assets/surah/103.json",
  "./assets/surah/104.json",
  "./assets/surah/105.json",
  "./assets/surah/106.json",
  "./assets/surah/107.json",
  "./assets/surah/108.json",
  "./assets/surah/109.json",
  "./assets/surah/110.json",
  "./assets/surah/111.json",
  "./assets/surah/112.json",
  "./assets/surah/113.json",
  "./assets/surah/114.json",
  "./assets/surah/78.json",
  "./assets/surah/79.json",
  "./assets/surah/80.json",
  "./assets/surah/81.json",
  "./assets/surah/82.json",
  "./assets/surah/83.json",
  "./assets/surah/84.json",
  "./assets/surah/85.json",
  "./assets/surah/86.json",
  "./assets/surah/87.json",
  "./assets/surah/88.json",
  "./assets/surah/89.json",
  "./assets/surah/90.json",
  "./assets/surah/91.json",
  "./assets/surah/92.json",
  "./assets/surah/93.json",
  "./assets/surah/94.json",
  "./assets/surah/95.json",
  "./assets/surah/96.json",
  "./assets/surah/97.json",
  "./assets/surah/98.json",
  "./assets/surah/99.json",
  "./assets/user/narasi_awal.mp3",
  "./assets/user/narasi_menang.mp3",
  "./audio.js",
  "./boot.js",
  "./bosses.js",
  "./credits.js",
  "./cutscene.js",
  "./downloads.js",
  "./favicon.ico",
  "./game-params.json",
  "./game.js",
  "./index.html",
  "./mable-assets.js",
  "./manifest.webmanifest",
  "./offline.js",
  "./orientation.js",
  "./pwa.js",
  "./reader.js",
  "./share.js",
  "./stages.js",
  "./style.css",
  "./theme.css",
  "./world.js"
];
/*GEN:END*/

const SHELL_CACHE = SHELL_PREFIX + VERSION;

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(SHELL_CACHE);
  await cache.addAll(PRECACHE.map(url => new Request(url, { cache: 'reload' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(SHELL_PREFIX) && key !== SHELL_CACHE) await caches.delete(key);
  }
  await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET') return;

  // Tilawah dari CDN: hanya rekaman yang sengaja disimpan.
  if (url.origin === 'https://cdn.islamic.network') {
    if (req.mode !== 'no-cors' || !url.pathname.startsWith('/quran/audio/')) return;
    event.respondWith((async () => {
      const cache = await caches.open(AUDIO_CACHE);
      const hit = await cache.match(req.url);
      return hit?.type === 'opaque' ? hit : fetch(req);
    })());
    return;
  }

  if (url.origin !== location.origin) return;
  event.respondWith(req.mode === 'navigate' ? navigate(req) : asset(req));
});

// Halaman: coba jaringan dulu (agar versi baru cepat terlihat), jatuh ke cache bila offline/lambat.
async function navigate(req) {
  const cache = await caches.open(SHELL_CACHE);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(req, { signal: controller.signal });
    if (res.ok) cache.put('./index.html', res.clone());
    return res;
  } catch {
    return (await cache.match('./index.html')) || Response.error();
  } finally { clearTimeout(timer); }
}

// Aset: cache dulu (sudah di-precache), jaringan sebagai cadangan.
async function asset(req) {
  const cache = await caches.open(SHELL_CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return req.headers.has('range') ? rangeResponse(req, hit) : hit;
  try {
    const res = await fetch(req);
    if (res.status === 200 && !req.headers.has('range')) cache.put(req, res.clone());
    return res;
  } catch { return Response.error(); }
}

// Safari meminta audio dengan header Range; cache harus menjawab 206.
async function rangeResponse(req, res) {
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  if (!m || (m[1] === '' && m[2] === '')) return res;
  const buf = await res.clone().arrayBuffer(), size = buf.byteLength;
  const start = m[1] === '' ? Math.max(0, size - Number(m[2])) : Number(m[1]);
  const end = m[1] === '' || m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg',
    'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
    'Content-Length': String(end - start + 1)
  } });
}

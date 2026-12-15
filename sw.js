// 입학 통계 앱 오프라인 지원: 앱 화면과 엑셀·도표 프로그램을 기기에 보관해 인터넷 없이도 열리게 함.
// 앱을 고쳐 다시 올리면 VERSION을 바꿔 새 화면을 받게 함.
const VERSION = 'v3';
const CACHE = 'ust-admission-' + VERSION;
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
const LIBS = [
  'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js',
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE);
    for (const u of LIBS) { try { await c.add(new Request(u, { mode: 'no-cors' })); } catch (err) {} }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isLib = LIBS.includes(req.url);
  if (url.origin === location.origin) {
    // 앱 화면: 인터넷이 되면 새 버전, 안 되면 보관본
    // cache:'no-cache' → 기기에 저장된 옛 파일을 쓰지 말고 서버에 늘 새 버전이 있는지 확인
    // (페이지 열기 요청은 옵션을 붙여 다시 만들 수 없어서 주소로 새로 요청함)
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
  } else if (isLib) {
    // 엑셀·도표 프로그램: 보관본 먼저
    e.respondWith(caches.match(req).then(r => r || fetch(req)));
  }
});

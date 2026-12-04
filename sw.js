/* DevToolbox Service Worker
   更新时修改 VERSION，旧缓存会自动清理；skipWaiting 让新版本立即生效。
   注意：烟雾视频不进入缓存，避免离线包过大。 */
var VERSION = 'v7';
var CACHE = 'devtoolbox-' + VERSION;

var CORE = [
  './',
  './index.html',
  './manifest.json',
  './assets/css/app.css',
  './assets/media/icon-192.png',
  './assets/media/icon-512.png',
  './assets/media/smoke-poster.jpg',
  './assets/media/smoke-poster-light.jpg',
  './assets/js/theme-init.js',
  './assets/js/store.js',
  './assets/js/ui.js',
  './assets/js/ai-sites.js',
  './assets/js/search.js',
  './assets/js/app.js',
  './assets/js/tools/json.js',
  './assets/js/tools/csv.js',
  './assets/js/tools/base.js',
  './assets/js/tools/naming.js',
  './assets/js/tools/encode.js',
  './assets/js/tools/hash.js',
  './assets/js/tools/jwt.js',
  './assets/js/tools/image.js',
  './assets/js/tools/timestamp.js',
  './assets/js/tools/uuid.js',
  './assets/js/tools/password.js',
  './assets/js/tools/timezone.js',
  './assets/js/tools/text.js',
  './assets/js/tools/stats.js',
  './assets/js/tools/diff.js',
  './assets/js/tools/regex.js',
  './assets/js/tools/color.js',
  './assets/js/tools/url.js',
  './assets/js/tools/http.js',
  './assets/js/tools/chmod.js',
  './assets/js/tools/snippets.js',
  './assets/js/tools/unit.js',
  './assets/js/tools/statcalc.js',
  './assets/js/tools/chem.js',
  './assets/js/tools/cite.js',
  './assets/js/tools/wordfreq.js',
  './assets/js/tools/group.js',
  './assets/js/tools/finance.js',
  './assets/js/tools/health.js',
  './assets/js/tools/medical.js',
  './assets/js/tools/imgcompress.js',
  './assets/js/tools/imgcrop.js',
  './assets/js/tools/imggrid.js',
  './assets/js/tools/imgwatermark.js',
  './assets/js/tools/photo.js',
  './assets/js/tools/pixel.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      /* 逐个预缓存：单个资源 404 不会让整个安装失败。
         使用 cache: 'reload' 绕过浏览器 HTTP 缓存，避免把旧版本脚本重新装进缓存。 */
      return Promise.all(CORE.map(function (url) {
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () {
          return null;
        });
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE) return caches.delete(key);
        return null;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;

  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  /* 视频不缓存，避免离线包过大 */
  if (url.pathname.indexOf('/assets/media/smoke') !== -1 || url.pathname.slice(-4) === '.mp4') return;
  if (request.headers.get('range')) return;

  /* 页面导航：网络优先并绕过 HTTP 缓存，断网回退到缓存的首页 */
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-store' }).catch(function () {
        return caches.match('./index.html');
      })
    );
    return;
  }

  /* 静态资源：网络优先并绕过 HTTP 缓存，失败时用缓存，保证线上更新立即生效 */
  event.respondWith(
    fetch(request, { cache: 'no-store' }).then(function (response) {
      if (response && response.ok && response.type === 'basic') {
        var copy = response.clone();
        caches.open(CACHE).then(function (cache) {
          cache.put(request, copy);
        });
      }
      return response;
    }).catch(function () {
      return caches.match(request).then(function (hit) {
        return hit || Response.error();
      });
    })
  );
});

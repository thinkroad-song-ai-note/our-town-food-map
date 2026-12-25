/* 나의 맛집 노트 — 기본 캐시 서비스워커 (v6: 목록 2개 높이·노트 쓰기 버튼·내 노트 요약 위치 이동, 외부 링크 복귀 시 높이 고정)
   앱 껍데기(index.html, 히어로 이미지, 아이콘, manifest)만 캐시하고
   네이버 지도 스크립트·타일 같은 외부 요청은 그대로 인터넷으로 보냅니다. */
var CACHE_NAME = 'our-town-food-map-v6';
var APP_SHELL = ['./', './index.html', './data/top30.js', './data/cafes30.js', './hero-food.jpg', './manifest.json', './icon-192.png', './icon-512.png'];

function scopeUrl(path) {
  return new URL(path, self.registration.scope).href;
}

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        return Promise.all(APP_SHELL.map(function (p) {
          return cache.add(scopeUrl(p)).catch(function () {});
        }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (k) {
          if (k !== CACHE_NAME && k.indexOf('our-town-food-map-') === 0) return caches.delete(k);
          return undefined;
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; // 네이버 지도 타일·API 등 외부 요청은 캐시하지 않음

  if (req.mode === 'navigate') {
    // 화면은 네트워크 우선, 오프라인이면 캐시된 index.html
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(scopeUrl('./index.html'), copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(scopeUrl('./index.html')).then(function (cached) {
          return cached || caches.match(scopeUrl('./'));
        });
      })
    );
    return;
  }

  // 그 밖의 같은 출처 파일은 캐시 우선 + 백그라운드 갱신
  event.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});

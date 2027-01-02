/* MS Scooter - offline support for the Scooter Passport. Written by the desk app at each publish : do not edit. */
var V = 'ms-pp-26df59a6', IMG = 'ms-pp-img', CORE = ["./", "passport.html", "passport.js", "data.js", "pubkey.js", "qr.js", "bg.js", "receipt.js", "Cairo.ttf", "logo.webp", "manifest.webmanifest", "icon-192.png", "apple-touch-icon.png", "brand-aima.webp", "brand-eziride.webp", "brand-niu.webp", "brand-scoozer.webp"];
function key(u) { u = new URL(u, self.registration.scope); return u.origin + u.pathname; }
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) {
    return Promise.all(CORE.map(function (u) {
      return fetch(new Request(u, { cache: 'reload' })).then(function (r) { if (r && r.ok) return c.put(key(u), r); }).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('ms-pp-') === 0 && k !== V && k !== IMG; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function trim(c, n) { return c.keys().then(function (ks) { return Promise.all(ks.slice(0, Math.max(0, ks.length - n)).map(function (k) { return c.delete(k); })); }); }
/* pages, scripts, data.js : the network first (fresh warranty / repair status), the phone's copy when offline or slower than 4 s */
function netFirst(req, ms) {
  var k = key(req.url);
  return new Promise(function (ok) {
    var settled = false, timer;
    function fallback() {
      return caches.open(V).then(function (c) {
        return c.match(k).then(function (r) {
          if (r || req.mode !== 'navigate') return r;
          return c.match(key('passport.html')).then(function (p) { return p || c.match(key('./')); });
        });
      });
    }
    var net = fetch(req).then(function (r) {
      if (r && r.ok && r.status === 200) { var cp = r.clone(); caches.open(V).then(function (c) { return c.put(k, cp); }); }
      return r;
    });
    timer = setTimeout(function () { fallback().then(function (r) { if (r && !settled) { settled = true; ok(r); } }); }, ms);
    net.then(function (r) { if (!settled) { settled = true; clearTimeout(timer); ok(r); } },
      function () { clearTimeout(timer); if (settled) return; fallback().then(function (r) { settled = true; ok(r || Response.error()); }); });
  });
}
/* pictures and fonts : the phone's copy at once, refreshed in the background */
function swr(req) {
  var k = key(req.url);
  return caches.match(k).then(function (hit) {
    var net = fetch(req).then(function (r) {
      if (r && r.ok && r.status === 200) { var cp = r.clone(); caches.open(IMG).then(function (c) { return c.put(k, cp).then(function () { return trim(c, 150); }); }); }
      return r;
    }).catch(function () { return hit || Response.error(); });
    return hit || net;
  });
}
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin || r.headers.get('range') || /\/sw\.js$/.test(u.pathname)) return;
  if (r.destination === 'image' || r.destination === 'font' || /\.(webp|png|jpe?g|gif|svg|ico|ttf|woff2?)$/i.test(u.pathname)) e.respondWith(swr(r));
  else e.respondWith(netFirst(r, 4000));
});

// Khung app lưu sẵn trên máy: mở app là hiện NGAY bản đã lưu (không chờ mạng), bản mới tải ngầm cho lần mở sau.
// Có bản mới thì app tự hỏi (kiemBanMoi) và hiện hộp "Có phiên bản mới" bắt cập nhật; bấm cập nhật = xoá bộ nhớ đệm rồi tải lại bản mới nhất.
// Các trang lẻ (thuNNN.html, thumaytinh.html…) và tệp khác vẫn hỏi mạng trước như cũ.
var KHO = 'vlta-v621', FILE = ['./', 'index.html', 'config.js', 'jsqr.js', 'zxing_reader.js', 'zxing_reader.wasm', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
var KHUNG = ['index.html', 'config.js', 'jsqr.js', 'zxing_reader.js', 'zxing_reader.wasm', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];   // tệp mở trước, hiện bản lưu sẵn rồi cập nhật ngầm
// cài đặt: lấy bản mới nhất (bỏ qua bộ nhớ đệm 10 phút của GitHub Pages), không để bản cũ lọt vào kho mới
self.addEventListener('install', function (e) { e.waitUntil(caches.open(KHO).then(function (c) { return Promise.all(FILE.map(function (f) { return fetch(f, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(f); return c.put(f, r); }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== KHO; }).map(function (k) { return caches.delete(k); })); })); self.clients.claim(); });
function tenTep(u) { var t = u.pathname.replace(/^.*\//, ''); return t || 'index.html'; }   // "/" và "/index.html" là một
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/sw\.js$/.test(u.pathname)) return;   // b619: câu hỏi bản mới đi thẳng ra mạng, không cất vào kho (2 phút hỏi một lần, cất là đầy dần)
  var ten = tenTep(u), khung = KHUNG.indexOf(ten) >= 0;
  var moi = function () { return fetch(u.origin + u.pathname.replace(/[^\/]*$/, '') + ten, { cache: 'no-cache' }).then(function (r) { if (r && r.ok) { var c = r.clone(); caches.open(KHO).then(function (k) { k.put(ten, c); }); } return r; }); };
  if (khung) {   // bản lưu sẵn trả ngay; không có thì hỏi mạng. Cập nhật ngầm cho lần sau.
    e.respondWith(caches.open(KHO).then(function (k) { return k.match(ten); }).then(function (c) {
      if (c) { e.waitUntil(moi().catch(function () { })); return c; }
      return moi();
    }));
    return;
  }
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(function (r) { var c = r.clone(); caches.open(KHO).then(function (k) { k.put(e.request, c); }); return r; }).catch(function () { return caches.match(e.request); }));
});
// bản 140: thông báo đẩy (máy chủ báo video mới dựng xong) – nội dung đã mã hoá: {t: tiêu đề, m: lời, n: số video, tag, u: trang mở khi bấm}
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { m: e.data ? e.data.text() : '' }; }
  var vc = [self.registration.showNotification(d.t || 'Tâm An', { body: d.m || 'Có video mới. Bấm để mở app.', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || 'vdo', renotify: true, data: { u: d.u || './?tab=vdo' } })];
  try { if (d.n && self.navigator && self.navigator.setAppBadge) vc.push(self.navigator.setAppBadge(d.n).catch(function () { })); } catch (x) { }
  if (/^dk/.test(d.tag || '')) vc.push(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) { cs.forEach(function (c) { c.postMessage({ dkMoi: 1 }); }); }));   // b307: app đang mở cập nhật số đăng ký ngay
  e.waitUntil(Promise.all(vc));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var u = new URL((e.notification.data && e.notification.data.u) || './', self.registration.scope).href;
  var lay = function (k, mau) { return (new RegExp('[?&]' + k + '=(' + mau + ')').exec(u) || [])[1] || ''; };   // bản 227: app đang mở cũng mở đúng tab / công ty / tờ đăng ký ghi trong thông báo (trước đây luôn về Content)
  var tin = { moTab: lay('tab', '[a-z]+') || 'vdo', p: lay('p', '[a-z]+'), cty: lay('cty', '[A-Za-z0-9_]+'), dk: lay('dk', '[0-9-]+\\.[ND]'), tt: lay('tt', '[0-9]'), xn: lay('xn', '1') };   // b318: thông báo thời tiết
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) if (cs[i].url.indexOf(self.registration.scope) === 0 && 'focus' in cs[i]) { cs[i].postMessage(tin); return cs[i].focus(); }
    return self.clients.openWindow(u);
  }));
});

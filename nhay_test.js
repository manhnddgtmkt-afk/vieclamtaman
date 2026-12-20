/* Bài test "nhảy" bản máy tính app Tâm An – dán vào console / javascript_tool của trang đã đăng nhập (chạy: await __nhay()).
   Chuyển qua MỌI cặp màn (Đối tác, CCCD, Content, Thu chi, Tổng quan) + mở/đóng chuông; mỗi lần đo:
   - phần cố định trên thanh trên (menu, chuông, huy hiệu, tiêu đề): vị trí, kích thước – phải GIỐNG HỆT ở mọi màn
   - bề rộng trang (clientWidth) và thanh cuộn – phải không đổi
   - chữ nội dung (trung vị cỡ chữ thật = fontSize × zoom)
   - dịch chuyển trong 1,2 giây sau khi bấm: số trạng thái khác nhau của phần cố định, chỉ số layout-shift và phần tử nào dịch
   Kết quả: chuỗi JSON { size, screens:{…}, pairs:[…], loi:[…] }; "loi" rỗng = ĐẠT. */
window.__nhay = async function (opt) {
  opt = opt || {};
  var TEN = opt.screens || ['Đối tác', 'CCCD', 'Content', 'Thu chi', 'Tổng quan'];
  var CHO = opt.cho || 1300;
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  var nutNav = function (n) { return [].slice.call(document.querySelectorAll('.nav button,.nav a,.nav div')).filter(function (e) { return e.textContent.trim() === n; })[0]; };
  var hien = function (s) { return [].slice.call(document.querySelectorAll(s)).filter(function (e) { return e.offsetParent; }).pop(); };
  var R = function (e) { if (!e) return null; var r = e.getBoundingClientRect(); return [r1(r.x), r1(r.y), r1(r.width), r1(r.height)]; };
  var tam = function (r) { return r ? [r1(r[0] + r[2] / 2), r1(r[1] + r[3] / 2)] : null; };   // tâm: tiêu đề có thể cao khác nhau nhưng tâm phải trùng
  var tenEl = function (e) { if (!e) return '?'; var s = e.tagName.toLowerCase(); if (e.id) s += '#' + e.id; else if (e.className && typeof e.className === 'string') s += '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.'); return s; };
  var tieuDe = function () { return hien('.top h2,.dkB h2'); };
  var cd = function () {
    var h = tieuDe();
    return {
      nav: R(document.querySelector('.nav')),
      chuong: R(hien('.top .chuong,.dkB .chuong')),
      huyhieu: R(hien('.top .chuong-s,.dkB .chuong-s')),
      tieuDeX: h ? r1(h.getBoundingClientRect().x) : null,
      tieuDeTam: h ? tam(R(h)) : null,
      tieuDeCo: h ? getComputedStyle(h).fontSize + '/' + getComputedStyle(h).fontWeight : null,
      rong: document.documentElement.clientWidth,
      thanhCuon: innerWidth - document.documentElement.clientWidth,
      than: (function () { var r = R(document.getElementById('than')); return r ? [r[0], r[1], r[2]] : null; })()   /* bỏ chiều cao: nội dung tải thêm làm #than cao lên là bình thường */
    };
  };
  var trungVi = function (a) { a.sort(function (x, y) { return x - y; }); return a.length ? a[a.length >> 1] : 0; };
  var chu = function () {
    var f = [], vung = [document.getElementById('than'), document.getElementById('ctPg'), document.getElementById('ccThan'), document.getElementById('tnPg')];
    vung.forEach(function (v) {
      if (!v || !v.offsetParent && v.id !== 'than') return;
      [].forEach.call(v.querySelectorAll('td,th,p,span,div,b,li,label,button'), function (e) {
        if (!e.offsetParent || e.children.length || !e.textContent.trim()) return;
        var r = e.getBoundingClientRect(); if (r.top < 52 || r.top > innerHeight || r.width < 4) return;
        f.push(parseFloat(getComputedStyle(e).fontSize) * (e.currentCSSZoom || 1));
      });
    });
    return r1(trungVi(f));
  };
  var ls = [], po = null;
  try {
    po = new PerformanceObserver(function (l) {
      l.getEntries().forEach(function (e) {
        (e.sources || []).forEach(function (s) {
          var a = s.previousRect, b = s.currentRect;
          ls.push({ gt: Math.round(e.value * 10000) / 10000, nut: tenEl(s.node), codinh: !!(s.node && s.node.closest && s.node.closest('.top,.dkB,.nav')), dx: r1(b.x - a.x), dy: r1(b.y - a.y), dw: r1(b.width - a.width), dh: r1(b.height - a.height) });
        });
        if (!(e.sources || []).length) ls.push({ gt: Math.round(e.value * 10000) / 10000, nut: '?', codinh: false, dx: 0, dy: 0, dw: 0, dh: 0 });
      });
    });
    po.observe({ type: 'layout-shift', buffered: false });
  } catch (e) { }
  var sig = function () { var c = cd(); return JSON.stringify([c.nav, c.chuong, c.huyhieu, c.tieuDeX, c.tieuDeTam, c.rong, c.than]); };
  var kq = { size: innerWidth + 'x' + innerHeight + ' dpr' + devicePixelRatio, screens: {}, pairs: [], loi: [] };
  var chuyen = async function (den, tu) {
    ls.length = 0;
    nutNav(den).click();
    var mau = [];
    for (var t = 0; t < CHO; t += 40) { await sleep(40); mau.push({ t: t, s: sig() }); }
    var cuoi = mau[mau.length - 1].s;
    var khacGiua = mau.filter(function (m) { return m.s !== cuoi; });
    var tre = khacGiua.length ? khacGiua[khacGiua.length - 1].t : 0;   // mốc cuối cùng phần cố định còn khác trạng thái cuối
    var tong = 0; ls.forEach(function (x) { tong += x.gt; });
    var top = ls.slice().sort(function (a, b) { return b.gt - a.gt; }).slice(0, 3).map(function (x) { return x.nut + ' dy' + x.dy + ' dx' + x.dx + ' dh' + x.dh; });
    var cdDich = ls.filter(function (x) { return x.codinh && (Math.abs(x.dx) > 0.5 || Math.abs(x.dy) > 0.5); }).map(function (x) { return x.nut + ' dx' + x.dx + ' dy' + x.dy; });
    return { tu: tu, den: den, trangThaiKhacGiua: khacGiua.length, mocCuoiKhac_ms: tre, LS: Math.round(tong * 10000) / 10000, dichNhieuNhat: top, codinhDich: cdDich };
  };
  // chọn màn đầu để làm chuẩn
  nutNav(TEN[0]).click(); await sleep(CHO + 500);
  for (var i = 0; i < TEN.length; i++) {
    nutNav(TEN[i]).click(); await sleep(CHO + 300);
    var c = cd(); c.chuNoiDung = chu(); c.cuon = document.documentElement.scrollHeight + '/' + innerHeight;
    kq.screens[TEN[i]] = c;
  }
  var chuan = kq.screens[TEN[0]];
  TEN.forEach(function (n) {
    var c = kq.screens[n];
    ['nav', 'chuong', 'huyhieu', 'tieuDeX', 'rong', 'thanhCuon', 'tieuDeCo'].forEach(function (k) {
      if (JSON.stringify(c[k]) !== JSON.stringify(chuan[k])) kq.loi.push(n + ': ' + k + ' ' + JSON.stringify(c[k]) + ' ≠ ' + TEN[0] + ' ' + JSON.stringify(chuan[k]));
    });
    if (c.tieuDeTam && chuan.tieuDeTam && Math.abs(c.tieuDeTam[1] - chuan.tieuDeTam[1]) > 0.6) kq.loi.push(n + ': tâm tiêu đề lệch dọc ' + c.tieuDeTam[1] + ' ≠ ' + chuan.tieuDeTam[1]);
    if (c.than && chuan.than && c.than[1] !== chuan.than[1]) kq.loi.push(n + ': #than top ' + c.than[1] + ' ≠ ' + chuan.than[1]);
  });
  // mọi cặp có thứ tự
  for (var a = 0; a < TEN.length; a++) for (var b = 0; b < TEN.length; b++) {
    if (a === b) continue;
    nutNav(TEN[a]).click(); await sleep(CHO);
    var p = await chuyen(TEN[b], TEN[a]); kq.pairs.push(p);
    if (p.trangThaiKhacGiua > 0) kq.loi.push(TEN[a] + '→' + TEN[b] + ': phần cố định đổi ' + p.trangThaiKhacGiua + ' khung, đến ' + p.mocCuoiKhac_ms + 'ms');
    if (p.codinhDich.length) kq.loi.push(TEN[a] + '→' + TEN[b] + ': PHẦN CỐ ĐỊNH nhảy trong 1 khung: ' + p.codinhDich.join(' | '));
    if (p.LS > (opt.nguongLS || 0.02)) kq.loi.push(TEN[a] + '→' + TEN[b] + ': nội dung dịch LS=' + p.LS + ' (' + p.dichNhieuNhat.join(' | ') + ')');
  }
  // chuông mở / đóng
  var ch = hien('.top .chuong,.dkB .chuong');
  if (ch) {
    for (var j = 0; j < TEN.length; j++) {
      nutNav(TEN[j]).click(); await sleep(CHO);
      var s0 = sig(); ch = hien('.top .chuong,.dkB .chuong'); ch.click(); await sleep(600); var s1 = sig(); ch = hien('.top .chuong,.dkB .chuong'); if (ch) ch.click(); await sleep(600); var s2 = sig();
      if (s0 !== s1) kq.loi.push(TEN[j] + ': mở chuông làm phần cố định đổi'); if (s0 !== s2) kq.loi.push(TEN[j] + ': đóng chuông không về như cũ');
    }
  }
  // chữ nội dung các màn: chỉ báo, không tính lỗi cứng
  kq.chu = {}; TEN.forEach(function (n) { kq.chu[n] = kq.screens[n].chuNoiDung; });
  var cs = TEN.map(function (n) { return kq.screens[n].chuNoiDung; }).filter(Boolean);
  if (cs.length && Math.max.apply(0, cs) - Math.min.apply(0, cs) > (opt.nguongChu || 0.6)) kq.loi.push('chữ nội dung lệch giữa màn: ' + JSON.stringify(kq.chu));
  if (po) po.disconnect();
  return JSON.stringify(kq);
};

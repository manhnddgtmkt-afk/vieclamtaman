# Tạo index.html từ APP_TAM_AN.html (bản chạy trong Google) + thẻ PWA
import sys
s = open(sys.argv[1], encoding='utf-8').read()
# Chặn phát hành file hỏng (sự cố bản 562, 28/12/2026: file dính dấu gộp của git -> app trắng màn hình)
import re as _re, subprocess as _sp, tempfile as _tf
if _re.search(r'^(<<<<<<<|=======$|>>>>>>>)', s, _re.M): sys.exit('DỪNG: file app còn dấu gộp của git, chưa tạo index.html.')
for _m in _re.findall(r'<script>(.*?)</script>\n', s, _re.S):
    with _tf.NamedTemporaryFile('w', suffix='.js', encoding='utf-8', delete=False) as _f: _f.write(_m)
    _r = _sp.run(['node', '--check', _f.name], capture_output=True, text=True)
    if _r.returncode: sys.exit('DỪNG: mã app sai cú pháp, chưa tạo index.html.\n' + _r.stderr[:600])
head = '''<title>Việc Làm Tâm An</title>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<meta name="theme-color" content="#F4F6F9">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Tâm An">
<link rel="manifest" href="manifest.json">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="icon" href="icon-192.png">
<script src="config.js"></script>
'''
import re, datetime
kho = re.search(r"vlta-v(\d+)", open('sw.js', encoding='utf-8').read()).group(1)
luc = (datetime.datetime.utcnow() + datetime.timedelta(hours=7)).strftime('%d/%m %H:%M')
head += '<script>window.PB = { so: %s, luc: "%s" };</script>\n' % (kho, luc)
s = s.replace('<base target="_top">\n', head, 1)
i = s.rindex('</body>')   # the cuoi trang (trong ma JS co the co chuoi '</body>')
s = s[:i] + "<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () { });</script>\n" + s[i:]
open('index.html', 'w', encoding='utf-8').write(s)

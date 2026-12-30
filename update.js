// Tự cập nhật: có bản mới lúc vừa mở thì nạp lại ngay; đang dùng dở thì hiện nút, không làm mất chữ đang gõ.
const btn = document.getElementById('upd'), t0 = performance.now(); let touched = false, busy = false;
for (const x of ['pointerdown', 'keydown', 'input']) addEventListener(x, () => touched = true, true);
const reload = () => { if (!busy) { busy = true; location.reload() } }; btn.onclick = reload;
const ready = () => { if (!touched && performance.now() - t0 < 20000) reload(); else btn.hidden = false };
if (window.Android) window.onAppUpdate = ready; // bản Android: phần vỏ tải xong sẽ gọi
else if (!window.claude && 'serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller; let first = !had;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (first) { first = false; return } ready() });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { const chk = () => navigator.onLine && r.update().catch(() => { }); if (had) chk(); document.addEventListener('visibilitychange', () => document.hidden || chk()); setInterval(chk, 36e5) }).catch(() => { });
}
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
if (ios && !window.claude && !navigator.standalone) document.getElementById('ios').hidden = false;

// Chạy không cần mạng và tự cập nhật. VERSION do release.sh ghi; đổi số là máy người dùng tự tải bản mới.
const VERSION = 6, NAME = 'thiep-tet-' + VERSION;
self.addEventListener('install', e => e.waitUntil((async () => {
  const list = (await (await fetch('update.txt', { cache: 'no-store' })).text()).trim().split('\n'); if (+list.shift() !== VERSION) throw Error('máy chủ chưa đồng bộ, lần sau thử lại');
  const c = await caches.open(NAME); await Promise.all(list.map(async l => { const p = l.slice(65), r = await fetch(p, { cache: 'no-store' }); if (!r.ok) throw Error(p); const b = await r.arrayBuffer(), h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join(''); if (h !== l.slice(0, 64)) throw Error('tệp lỗi ' + p); await c.put(p, new Response(b, { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } })) }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('thiep-tet-') && k !== NAME) await caches.delete(k); await self.clients.claim() })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL('./', self.location); if (e.request.method !== 'GET' || !u.href.startsWith(base.href)) return;
  e.respondWith((async () => { const p = u.href.slice(base.href.length).split(/[?#]/)[0] || 'index.html'; return (await (await caches.open(NAME)).match(p)) || fetch(e.request) })());
});

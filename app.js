import { createWorld, gfx, DUR } from './scene.js';
import { createFilm, FILMS } from './films.js';
import { makeMusic } from './music.js';
import { SONGS, makeSong } from './songs.js';
let song = 'auto'; const songOf = () => song != 'auto' ? song : ['cu', 'chacha', 'lang', 'decon', 'remix', 'hiphop', 'mualan', 'phepmau'][film]; // mỗi phim một bài riêng
import { WISHES } from './wishes.js';
const $ = i => document.getElementById(i), W = 720, H = 1280;
const view = $('view'), g = view.getContext('2d'); let world, gx, film = 0, t = 0, last = 0, playing = false, rec = null, flower = 'dao', slow = 0, cnt = 0;

/* ---- chữ trên hình (nằm luôn trong video) ---- */
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) };
function wrap(s, max) { const out = []; for (const para of s.split('\n')) { let l = ''; for (const w of para.split(/\s+/)) { const n = l ? l + ' ' + w : w; if (l && g.measureText(n).width > max) { out.push(l); l = w } else l = n } out.push(l) } return out }
function text(s, x, y, font, fill, edge, lw = 12) { g.font = font; g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = edge; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y) }
function fit(s, px, max, fam) { do g.font = `${fam.w} ${px}px ${fam.f}`; while (g.measureText(s).width > max && (px -= 2) > 22); return g.font }
const FT = { be: { w: 600, f: '"Be Vietnam Pro", sans-serif', px: 42 }, tp: { w: 700, f: 'Charm, serif', px: 52 }, vt: { w: 700, f: '"Dancing Script", cursive', px: 54 } }; let font = 'be', fontSet = false; // kiểu chữ lời chúc
const CH = { w: 700, f: 'Charm, serif' }, BV = { w: 600, f: '"Be Vietnam Pro", sans-serif' };
function overlay() {
  const to = $('to').value.trim(), from = $('from').value.trim(), msg = $('msg').value.trim(); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const show = (a, b, fn) => { const o = ss(a, a + .5, t) * (1 - ss(b - .4, b, t)); if (o > 0) { g.save(); g.globalAlpha = o; g.translate(0, (1 - ss(a, a + .6, t)) * 26); fn(); g.restore() } };
  const day = ['#a3151b', '#fff6df'], cap = (a, b, l1, l2) => show(a, b, () => { text(l1, W / 2, 150, fit(l1, 66, 640, CH), ...day, 14); text(l2, W / 2, 222, fit(l2, 66, 640, CH), ...day, 14) });
  show(.2, 4, () => { const h = FILMS[film].title || 'Tết Đinh Mùi 2027'; text(h, W / 2, 128, fit(h, 84, 650, CH), ...day, 16); if (to) { const s = 'Gửi ' + to; text(s, W / 2, 192, fit(s, 36, 620, BV), '#3a1512', '#fff6df', 10) } });
  FILMS[film].caps(flower).forEach(([a, b, s, e], i) => cap(...(s ? [s, e] : [[7.2, 11.2], [12.8, 16.6], [18.2, 22]][i]), a, b));
  show(26.6, 99, () => {
    const s = g.createLinearGradient(0, 0, 0, 640); s.addColorStop(0, '#0a0a2888'); s.addColorStop(.7, '#0a0a2840'); s.addColorStop(1, '#0a0a2800'); g.fillStyle = s; g.fillRect(0, -30, W, 670);
    text('Chúc Mừng Năm Mới', W / 2, 138, fit('Chúc Mừng Năm Mới', 86, 660, CH), '#ffd65c', '#7d1016', 14);
    let y = 200; if (to) { text('Gửi ' + to, W / 2, y, fit('Gửi ' + to, 36, 620, BV), '#ffffff', '#1a0f30cc', 8); y += 24 }
    const mf = FT[font], fs = p => `${mf.w} ${p}px ${mf.f}`; const nl = msg.split('\n').length; g.font = fs(32); const tho = nl > 1 && wrap(msg, 610).length == nl; let px = mf.px, ls; do { g.font = fs(px); ls = wrap(msg, 610); for (let m = 600, k; m > 300 && (k = wrap(msg, m)).length == ls.length; m -= 10) ls = k } while ((ls.length * px * 1.38 > 290 || tho && ls.length > nl) && (px -= 2) > 20);
    ls.forEach((l, i) => { const o = ss(27.1 + i * .3, 27.7 + i * .3, t); if (o) { const a = g.globalAlpha; g.globalAlpha = a * o; text(l, W / 2, y + px * 1.1 + i * px * 1.38, fs(px), '#fff8e6', '#1a0f30cc', 8); g.globalAlpha = a } }); y += ls.length * px * 1.38;
    if (from) { const o = ss(28.8, 29.4, t); g.globalAlpha *= o; text(from, W / 2, y + 66, fit(from, 54, 600, CH), '#ffd65c', '#1a0f30cc', 8) }
  });
  const f = Math.max(1 - ss(0, .35, t), ss(DUR - .5, DUR, t)); if (f) { g.globalAlpha = f; g.fillStyle = '#a3151b'; g.fillRect(0, 0, W, H); g.globalAlpha = 1 }
}
function draw() { world.render(t); g.drawImage(world.canvas, 0, 0, W, H); overlay(); $('bar').style.width = t / DUR * 100 + '%' }

/* ---- nhạc ---- */
let ac, buf, gain, tap, src, sound = false;
function wake() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); gain = ac.createGain(); gain.connect(ac.destination); tap = ac.createMediaStreamDestination() } return ac.resume() } // iPhone chỉ cho bật tiếng ngay trong lúc bấm
function audio() { wake(); const s = songOf(), key = film + s; if (audio.key !== key) { const [L, R] = s == 'cu' ? makeMusic(44100, DUR, world.shots, film % 7) : makeSong(44100, DUR, world.shots, s); buf = ac.createBuffer(2, L.length, 44100); buf.copyToChannel(L, 0); buf.copyToChannel(R, 1); audio.key = key } return ac.resume() }
function cue() { if (src) { try { src.stop() } catch { } src = null } if (!ac || !playing) return; gain.gain.value = sound ? .9 : 0; src = ac.createBufferSource(); src.buffer = buf; src.connect(gain); src.connect(tap); src.start(0, Math.min(t, DUR - .01)) }
const label = () => { $('play').textContent = playing ? 'Tạm dừng' : 'Phát'; $('snd').textContent = sound ? 'Tắt nhạc' : 'Bật nhạc'; $('snd').setAttribute('aria-pressed', sound) };
function play(on, at) { if (at != null) t = at; playing = on; last = performance.now(); cue(); label() }

function loop(now) {
  requestAnimationFrame(loop); if (!playing) return; const dt = (now - last) / 1000; last = now; if (dt > 1.2 && !rec) { cue() } else t += Math.max(0, dt);
  if (t >= DUR) { t = DUR; draw(); if (rec) return rec.finish(); t = 0; world.clearTaps(); cue() } draw();
  if (dt > .045) slow++; if (++cnt == 90) { if (slow > 45 && !loop.q) { loop.q = 1; tune() } cnt = slow = 0 } // máy yếu: giảm độ nặng
  if (rec) $('recp').textContent = `Đang quay ${Math.round(t / DUR * 100)}%, giữ màn hình này mở nhé`;
}

/* ---- đổi phim: dựng cảnh lần đầu chọn, sau đó dùng lại ---- */
let recent = []; // chỉ giữ 2 phim gần nhất trong bộ nhớ cho nhẹ máy
const drop = w => w?.scene.traverse(o => { o.geometry?.dispose(); o.shadow?.map?.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose() } });
const worlds = [], wait = () => new Promise(r => setTimeout(r, 60));
function tune() { world.shadows(!loop.q); if (loop.q) world.size(540, 960); else world.size(W, H) }
async function pick(i) {
  if (rec || pick.busy) { $('m' + film).checked = true; return } pick.busy = 1; playing = false; if (src) { try { src.stop() } catch { } src = null }
  $('load').textContent = 'Đang dựng cảnh ' + FILMS[i].name + '…'; $('load').hidden = false; for (const b of document.querySelectorAll('[data-w]')) b.disabled = true; await wait();
  try { const isNew = !worlds[i]; world = worlds[i] ||= i ? createFilm(i, gx) : createWorld(gx); film = i; if (!fontSet) { font = FILMS[i].font || 'be'; document.querySelector(`[name=ft][value=${font}]`).checked = true } recent = [i, ...recent.filter(x => x != i)]; for (const x of recent.splice(2)) { drop(worlds[x]); worlds[x] = null } tune(); world.flower(flower); world.clearTaps(); if (isNew) for (const a of [8, 14, 20]) world.render(a); if (sound) await audio() }
  finally { pick.busy = 0; $('load').hidden = true; for (const b of document.querySelectorAll('[data-w]')) b.disabled = false }
}
/* ---- quay video ---- */
const say = s => $('note').textContent = s; let made;
async function record() {
  const mime = window.MediaRecorder && view.captureStream && ['video/mp4;codecs=avc1.4d0028,mp4a.40.2', 'video/mp4;codecs=avc1.4d0028,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m));
  if (!mime) return say('Trình duyệt này chưa hỗ trợ quay video. Bạn mở bằng Chrome hoặc Safari bản mới, hoặc quay màn hình.');
  wake().catch(() => { }); $('make').disabled = true; say(''); $('recp').textContent = 'Đang chuẩn bị nhạc…'; $('recbox').hidden = false; await new Promise(r => setTimeout(r, 60));
  try {
    await audio(); playing = false; t = 0; world.clearTaps(); draw(); const st = view.captureStream(30); tap.stream.getAudioTracks().forEach(a => st.addTrack(a)); const ch = [], mr = new MediaRecorder(st, { mimeType: mime, videoBitsPerSecond: 7e6, audioBitsPerSecond: 16e4 });
    const end = () => { rec = null; playing = false; if (src) { try { src.stop() } catch { } src = null } $('recbox').hidden = true; $('make').disabled = false; view.scrollIntoView({ block: 'nearest' }) };
    mr.ondataavailable = e => e.data.size && ch.push(e.data); mr.onerror = () => { end(); say('Quay bị lỗi, bạn thử lại nhé.') };
    rec = { finish() { const r = rec; if (!r || r.done) return; r.done = 1; playing = false; setTimeout(() => mr.stop(), 150) }, cancel(why) { mr.onstop = null; mr.stop(); end(); play(true, 0); say(why) } };
    mr.onstop = () => { end(); st.getVideoTracks().forEach(x => x.stop()); const ty = mime.split(';')[0]; made = { blob: new Blob(ch, { type: ty }), name: 'thiep-tet-' + FILMS[film].id + '.' + (ty.includes('mp4') ? 'mp4' : 'webm') }; const v = $('out'); if (v.src) URL.revokeObjectURL(v.src); v.src = URL.createObjectURL(made.blob); $('outn').textContent = ty.includes('mp4') ? 'Video MP4 dọc 9:16, có nhạc.' : 'Trình duyệt này xuất WebM. Muốn có MP4 để gửi Zalo, bạn mở bằng Chrome hoặc Safari bản mới nhất.'; $('done').showModal() };
    mr.start(1000); play(true, 0);
  } catch (e) { rec = null; $('recbox').hidden = true; $('make').disabled = false; say('Không quay được trên máy này: ' + e.message) }
}
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1; if (IOS && !window.claude) $('save').textContent = 'Lưu hoặc gửi video';
const claudeDl = window.claude?.use ? window.claude.use('downloads').catch(() => null) : null;
async function save() {
  if (window.Android) { // bản cài trên điện thoại: chuyển video cho app lưu vào thư viện
    $('save').disabled = true; $('outn').textContent = 'Đang lưu vào thư viện…';
    try { Android.begin(); for (let i = 0; i < made.blob.size; i += 393216) { const u = new Uint8Array(await made.blob.slice(i, i + 393216).arrayBuffer()); let s = ''; for (let j = 0; j < u.length; j += 8192) s += String.fromCharCode.apply(null, u.subarray(j, j + 8192)); Android.chunk(btoa(s)) }
      $('outn').textContent = Android.finish(made.name, made.blob.type) ? 'Đã lưu vào thư viện, mục Movies/ThiepTet.' : 'Không lưu được, bạn kiểm tra bộ nhớ còn trống rồi thử lại.' } finally { $('save').disabled = false } return }
  const file = IOS && !claudeDl && new File([made.blob], made.name, { type: made.blob.type }); // iPhone: mở bảng chia sẻ, có mục Lưu video và Zalo
  if (file && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); $('outn').textContent = 'Xong rồi.' } catch (e) { if (e.name != 'AbortError') $('outn').textContent = 'Chưa mở được bảng chia sẻ, bạn bấm lại nhé.' } return }
  if (!claudeDl) { const a = document.createElement('a'); a.href = $('out').src; a.download = made.name; a.click(); $('outn').textContent = 'Đã gửi video vào mục Tải xuống.'; return }
  $('outn').textContent = 'Đang mở hộp lưu…'; const d = await claudeDl; if (!d) { $('outn').textContent = 'Trang này không cho lưu trực tiếp. Bạn nhấn giữ (hoặc bấm chuột phải) vào video rồi chọn lưu.'; return }
  try { await d.save({ filename: made.name, data: made.blob }); $('outn').textContent = 'Đã lưu video.' } catch { $('outn').textContent = 'Video chưa được lưu. Bạn bấm Lưu video lại nhé.' }
}

/* ---- giao diện ---- */
const setv = (i, v) => { $(i).value = v; $(i).dispatchEvent(new Event('input', { bubbles: true })) }, mark = () => document.querySelectorAll('#wishes button').forEach(b => b.setAttribute('aria-pressed', b.textContent == $('msg').value.trim()));
function wishes(k, pick) {
  $('wishes').replaceChildren(...WISHES[k].list.map(w => { const b = document.createElement('button'); b.type = 'button'; b.textContent = w; b.onclick = () => setv('msg', w); return b })); document.querySelectorAll('#kinds button').forEach(b => b.setAttribute('aria-pressed', b.textContent == k)); mark();
  if (pick && (!$('to').value.trim() || Object.values(WISHES).some(x => x.to == $('to').value.trim()))) setv('to', WISHES[k].to); // chỉ đổi khi người dùng chưa tự gõ tên
}
function peek() { if (rec || !world) return; if (t < 29.5) { t = 29.5; last = performance.now(); cue() } draw() } // sửa chữ là thấy ngay ở cảnh cuối
$('kinds').replaceChildren(...Object.keys(WISHES).map(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.onclick = () => wishes(k, true); return b })); wishes('Gia đình');
for (const i of ['to', 'from', 'msg']) $(i).addEventListener('input', peek); $('msg').addEventListener('input', mark);
document.querySelectorAll('[name=fl]').forEach(r => r.addEventListener('change', () => { if (!r.checked) return; flower = r.value; world?.flower(flower); if (world && !playing) draw() }));
document.querySelectorAll('[name=film]').forEach(r => r.addEventListener('change', async () => { if (!r.checked || !world) return; await pick(+r.value); $('m' + film).checked = true; slow = cnt = 0; play(true, 0) }));
document.querySelectorAll('[name=ft]').forEach(r => r.addEventListener('change', () => { if (!r.checked) return; font = r.value; fontSet = true; peek() }));
for (const [v, n] of [['auto', 'Theo phim'], ...SONGS.map(s => [s.id, s.name]), ['cu', 'Êm đềm (bài cũ)']]) { const l = document.createElement('label'), r = document.createElement('input'), s = document.createElement('span'); l.className = 'pick'; r.type = 'radio'; r.name = 'song'; r.id = 's-' + v; r.value = v; r.checked = v == 'auto'; s.textContent = n; l.append(r, s); $('songs').append(l); r.onclick = async () => { if (rec || !world) return; song = v; sound = true; label(); wake().catch(() => { }); await new Promise(f => setTimeout(f, 40)); await audio(); if (song == v && !rec) play(true, 0) } } // chọn bài là nghe thử ngay từ đầu
$('play').onclick = () => play(!playing); $('again').onclick = () => { world.clearTaps(); play(true, 0) }; $('snd').onclick = async () => { sound = !sound; label(); if (sound) { await audio(); cue() } else if (gain) gain.gain.value = 0 };
$('make').onclick = record; $('stop').onclick = () => rec?.cancel('Đã hủy quay.'); $('save').onclick = save; $('close').onclick = () => $('done').close(); $('done').addEventListener('close', () => { $('out').pause(); play(true, 0) });
view.addEventListener('pointerdown', e => { if (!world) return; const b = view.getBoundingClientRect(); world.tapAt((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2, t); if (!playing) play(true) });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (rec) rec.cancel('Quay bị dừng vì bạn rời khỏi trang. Bấm Tạo video để quay lại.'); if (ac) ac.suspend() } else { last = performance.now(); if (ac) ac.resume().then(cue) } });
{ const n = new Date(), d = Math.round((Date.UTC(2027, 1, 6) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); $('days').textContent = d > 0 ? `Còn ${d} ngày nữa là mùng 1 Tết (6/2/2027).` : d > -10 ? 'Đang là Tết Đinh Mùi, gửi lời chúc thôi!' : 'Xuân Đinh Mùi 2027.' }

async function start() {
  await Promise.race([Promise.all(['700 60px Charm', '700 50px "Dancing Script"', '600 40px "Be Vietnam Pro"'].map(f => document.fonts.load(f, 'Chúc Mừng Năm Mới ếộữ'))), new Promise(r => setTimeout(r, 5000))]).catch(() => { });
  try { gx = gfx(); await pick(+document.querySelector('[name=film]:checked').value) } catch (e) { $('load').hidden = false; $('load').textContent = 'Máy này chưa bật đồ họa 3D (WebGL). Bạn thử mở bằng Chrome hoặc Safari.'; console.error(e); return }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { t = 31; draw(); label() } else play(true, 0); requestAnimationFrame(loop);
}
window.tet = { pick, seek(x) { playing = false; t = x; draw(); label() }, get t() { return t } };
start();

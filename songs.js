// Các bài nhạc vui tự soạn, tổng hợp bằng code (không dùng bản thu có sẵn). Mọi bài đều bung điệp khúc đúng giây 26, lúc pháo hoa.
// Nốt: 1..7 = đồ..si, 8 trở lên = quãng tám trên; "." ngân tiếp, "_" nghỉ. arr: i = dạo trống, 0-8 = câu nhạc, b = dồn trống.
const lines = s => s.trim().split('\n').map(l => { const [c, m] = l.split('|'); return { c: +c, m: m.trim().split(/\s+/) } });
export const SONGS = [
  { id: 'chacha', name: 'Cha cha phố hội', n: 12, key: 65, arr: 'ii01234567bb4567', lead: ['marimba', 12, .5], second: ['tranh', 0, .3], comp: ['organ', '__x___x___x___x_', .11], bass: ['upright', 'r_____r_f___r___', .5],
    dr: { kick: 'x_______x_______', conga: '____x_____x_x_x_', bell: 'x___x___x___x___', guiro: 'x___x_x_x___x_x_', clap: '____________x___' }, mel: lines(`
1|3 5 . 5 6 5 3 .
6|1 3 . 6 5 3 1 .
4|6 8 . 8 9 8 6 .
5|5 . 6 5 2 3 2 .
4|8 . 8 6 8 . 10 .
5|9 . 9 8 9 . 5 .
1|10 . 9 8 5 6 8 .
1|10 9 8 6 8 . _ _`) },
  { id: 'lang', name: 'Rộn ràng ba miền', n: 14, key: 62, arr: 'ii0123456701bb4567', lead: ['sao', 12, .3], second: ['tranh', 12, .34], comp: ['tranh', '__x___x___x___x_', .2], bass: ['upright', 'r_______f_______', .55],
    dr: { kick: 'x_______x_______', clap: '____x_______x___', mo: 'x_xxx_x_x_xxx_x_', shaker: 'x_x_x_x_x_x_x_x_', trong: 'x_____x_x_______' }, mel: lines(`
1|5 5 8 5 6 5 3 .
1|5 6 8 9 10 . 8 .
5|9 . 9 10 9 6 5 .
1|8 6 5 3 1 . _ _
6|10 10 . 8 6 8 10 .
2|9 9 . 8 6 8 9 .
5|5 6 8 9 12 . 9 .
1|8 . 6 5 8 . _ _`) },
  { id: 'decon', name: 'Dê con nhún nhảy', n: 16, key: 60, swing: .3, be: 1, arr: 'ii012345670123bb45678', lead: ['xylo', 12, .5], second: ['chip', 0, .1], comp: ['chip', '____x_______x___', .06], bass: ['tuba', 'r_______f_______', .5],
    dr: { kick: 'x_______x_______', snare: '____x_______x___', mo: 'x_____x_x_____x_', shaker: '__x___x___x___x_' }, mel: lines(`
1|1 . 3 . 5 . 5 5
4|6 . 8 . 6 . _ _
5|5 . 5 6 5 . 2 .
1|3 2 1 2 3 . _ _
4|8 8 . 6 8 . 6 .
1|5 5 . 3 5 . 3 .
2|2 3 4 . 6 . 4 .
5|5 . 6 . 7 . 9 .
1|8 . 5 . 8 . _ _`) },
  { id: 'remix', name: 'Remix giao thừa', n: 13, key: 60, duck: .65, count: 1, arr: 'ii01234567bbb4567', lead: ['saw', 12, .2], second: ['tranh', 12, .3], comp: ['saw', '__x___x___x___x_', .07], bass: ['synth', '__r___r___r___o_', .5],
    dr: { kick: 'x___x___x___x___', clap: '____x_______x___', hat: '__x___x___x___x_', shaker: 'x_xxx_xxx_xxx_xx' }, mel: lines(`
6|6 . . 8 . . 9 . 8 . 6 . 3 . . .
4|6 . . 8 . . 9 . 8 . 6 . 5 . . .
1|5 . . 8 . . 10 . 9 . 8 . 5 . . .
5|5 . . 9 . . 10 . 9 . 6 . 5 . . .
6|10 . . 10 . . 10 . 9 . 8 . 9 . 10 .
4|8 . . 8 . . 8 . 6 . 5 . 6 . 8 .
1|10 . . 10 . . 12 . 10 . 9 . 8 . 9 .
5|9 . . 9 . . 10 . 9 . 8 . 6 . 5 .`) },
  { id: 'hiphop', name: 'Hip hop đàn tranh', n: 10, key: 62, swing: .12, arr: 'i01234567b467', lead: ['tranh', 0, .55], second: ['sao', 0, .1], comp: ['organ', 'x_____x_________', .08], bass: ['sub', 'r_____r___r_____', .6],
    dr: { kick: 'x_____x___x_____', snare: '____x_______x___', hat: 'x_x_x_xxx_x_x_xx', mo: '_______x______x_' }, mel: lines(`
6|6 . 8 9 10 . . 9 8 . 9 . 6 . . .
4|6 . 8 . 9 . 8 6 8 . . . _ _ 5 6
5|5 . 6 . 9 . . 8 9 . 10 . 9 . . .
6|8 6 5 3 6 . . . _ _ 3 5 6 8 9 10
4|13 . . 12 10 . 9 . 8 . . 9 10 . . .
5|12 . . 10 9 . 8 . 9 . . 10 9 . . .
6|10 . 9 8 10 . 12 . 13 . . 12 10 . . .
6|10 . 8 6 5 . 6 . 6 . . . _ _ _ _`) },
  { id: 'mualan', name: 'Trống hội múa lân', n: 15, key: 62, arr: 'i012345670123bb4567i', lead: ['ken', 0, .2], second: ['tranh', 0, .3], comp: ['tranh', 'x_______x_______', .16], bass: ['upright', 'r___r___r___f___', .3],
    dr: { cai: 'x__xx_x_x_xxx_x_', rim: '_xx__x_x_x___x_x', chum: 'x___x___x_x_x___', trong: '____x_______x_xx' }, mel: lines(`
1|8 . 8 6 5 . 6 .
1|8 . 9 . 10 . 8 .
5|9 . 9 8 5 . 6 .
1|8 8 6 5 8 . _ _
4|13 . 12 10 8 . 9 .
1|12 . 10 12 8 . 5 .
5|9 . 10 9 12 . 9 .
1|8 . 6 5 8 . 8 .`) },
  { id: 'phepmau', name: 'Dê bông dưới trăng', n: 14, key: 64, magic: 1, arr: 'ii0123456701bb4567', lead: ['xylo', 12, .42], second: ['sao', 12, .16], comp: ['tranh', '__x_x___x_x___x_', .2], bass: ['upright', 'r_____r_f_____o_', .5],
    dr: { kick: 'x_____x_x_______', clap: '____x_______x___', shaker: 'x_x_x_x_x_x_x_x_', bell: 'x_______x_______', conga: '___x__x____x__x_' }, mel: lines(`
1|8 . 5 6 8 . 10 9
6|8 . 6 5 6 . _ _
4|6 . 8 9 8 . 6 5
5|9 . 8 6 5 . _ _
4|13 . 12 10 8 . 10 .
5|12 . 10 9 12 . 9 .
6|10 . 9 8 6 8 10 .
1|8 9 10 12 8 . _ _`) },
];

export function makeSong(rate, dur, shots, id) {
  const G = SONGS.find(s => s.id == id), n = Math.ceil(rate * dur), bus = () => [new Float32Array(n), new Float32Array(n)], mus = bus(), dru = bus(), T = 26 / G.n, st = T / 16, { sin, exp, min, max, abs, floor, PI } = Math, W = 2 * PI;
  let sd = 77; const rnd = () => (sd = sd * 16807 % 2147483647) / 1073741824 - 1, SC = [0, 2, 4, 5, 7, 9, 11], deg = d => SC[((d - 1) % 7 + 7) % 7] + 12 * floor((d - 1) / 7) + G.key, hz = m => 440 * 2 ** ((m - 69) / 12);
  const mk = (len, f) => { const m = len * rate | 0, a = new Float32Array(m); for (let i = 0; i < m; i++) a[i] = f(i / rate, i) * min(1, (m - i) / (rate * .012)); return a };
  const osc = (f, h) => { let p = 0; return (x, k = 1) => { p += f * k / rate; let v = 0; for (let i = 0; i < h.length; i++) if (h[i] && f * (i + 1) < rate * .45) v += h[i] * sin(W * p * (i + 1)); return v } };
  const lp = () => { let y = 0; return (v, a) => y += (v - y) * a };
  const bar = (f, r, d) => mk(.7, x => (sin(W * f * x) * exp(-x * d) + r[1] * sin(W * f * r[0] * x) * exp(-x * d * 3.5) + .15 * rnd() * exp(-x * 400)) * min(1, x * 900));
  const SAW = [1, .5, .33, .25, .2, .16, .14, .12], I = { // nhạc cụ: (tần số, độ dài) -> âm
    tranh: (f) => { const N = Math.round(rate / f), b = new Float32Array(N), z = (N - .5) * f / rate; let q = 0, k = 0, c = 0, v0 = 0, v1 = 0; for (let i = 0; i < N; i++) b[i] = q = q * .3 + rnd() * .7; return mk(1.3, () => { for (c += z; c >= 1; c--) { const j = (k + 1) % N; v0 = v1; v1 = b[k]; b[k] = (b[k] + b[j]) * .4982; k = j } return (v0 + (v1 - v0) * c) * 1.5 }) }, // z: bù để nốt cao không bị lệch
    marimba: f => bar(f, [3.98, .35], 7), xylo: f => bar(f, [3.01, .5], 10),
    sao: (f, l) => { const o = osc(f, [1, .28, .1]), q = lp(); return mk(l, x => (o(x, 1 + .007 * sin(x * 34) * min(1, x * 4) - .03 * exp(-x * 40)) + q(rnd(), .4) * .1) * min(1, x * 25, (l - x) * 14)) },
    ken: (f, l) => { const o = osc(f, [.5, .8, 1, .75, .5, .35, .25, .15]); return mk(l, x => o(x, 1 + .01 * sin(x * 38) - .05 * exp(-x * 30)) * .55 * min(1, x * 50, (l - x) * 20)) },
    saw: (f, l) => { const o = [.993, 1, 1.007].map(k => osc(f * k, SAW)); return mk(l, x => o.reduce((a, g) => a + g(x), 0) * .45 * min(1, x * 200, (l - x) * 25) * (.55 + .45 * exp(-x * 5))) },
    chip: (f, l) => { const o = osc(f, [1, 0, .33, 0, .2, 0, .14]); return mk(l, x => o(x) * min(1, x * 300, (l - x) * 30) * exp(-x * 3)) },
    organ: (f, l) => { const o = osc(f, [1, .5, .15, .3]); return mk(l, x => o(x) * min(1, x * 150, (l - x) * 30) * exp(-x * 2)) },
    upright: f => { const o = osc(f, [1, .5, .22, .1]); return mk(.55, x => o(x) * min(1, x * 250) * exp(-x * 4.5)) }, tuba: f => { const o = osc(f, [1, .7, .4, .15]); return mk(.3, x => o(x) * .8 * min(1, x * 80, (.3 - x) * 12)) },
    synth: f => { const o = osc(f, SAW); return mk(.24, x => o(x) * .8 * min(1, x * 300) * exp(-x * 5)) }, sub: f => { const o = osc(f, [1, .3, .12]); return mk(.6, x => o(x, 1 + .5 * exp(-x * 40)) * min(1, x * 200) * exp(-x * 3)) },
  };
  const drop = (l, f, k, d, nz = 0, nd = 80) => { let p = 0; return mk(l, x => { p += f * (1 + k * exp(-x * 35)) / rate; return sin(W * p) * exp(-x * d) + rnd() * nz * exp(-x * nd) }) }, hiss = (l, d, a, hi = 1) => { const q = lp(); return mk(l, x => { const r = rnd(); return (hi ? r - q(r, a) : q(r, a) * 2) * exp(-x * d) }) };
  const ring = (l, d, fs) => mk(l, x => (fs.reduce((a, f) => a + Math.sign(sin(W * f * x)), 0) / fs.length * .5 + rnd() * .5) * exp(-x * d));
  const D = { // trống: [âm, độ to, lệch trái/phải]
    kick: [drop(.32, 50, 2.6, 11, .3), .8, .5], snare: [mk(.22, x => (rnd() * .7 * exp(-x * 20) + .5 * sin(W * 190 * x) * exp(-x * 28))), .5, .5], clap: [mk(.22, x => rnd() * (exp(-x * 22) * .6 + (x < .03 ? exp(-(x % .01) * 300) : 0))), .42, .55], hat: [hiss(.09, 55, .5), .24, .65], shaker: [mk(.07, x => rnd() * min(1, x * 60) * exp(-x * 50)), .13, .3], bell: [mk(.18, x => (Math.sign(sin(W * 562 * x)) + Math.sign(sin(W * 845 * x))) * .4 * exp(-x * 20)), .13, .35], guiro: [mk(.13, x => rnd() * (.5 + .5 * Math.sign(sin(W * 65 * x))) * min(1, x * 25) * exp(-x * 12)), .13, .72], conga: [drop(.24, 215, .4, 15, .15), .4, .66], mo: [mk(.08, x => sin(W * 880 * x) * exp(-x * 55) + .4 * sin(W * 1400 * x) * exp(-x * 80)), .22, .34], trong: [drop(.35, 125, 1, 10, .3), .42, .36], cai: [drop(.6, 72, 1.2, 7, .35, 60), .85, .5], rim: [mk(.05, x => (sin(W * 1150 * x) + rnd() * .6) * exp(-x * 90)), .24, .62], chum: [ring(.3, 12, [2350, 3120, 4170, 5230]), .15, .4], crash: [ring(1.7, 2.6, [2110, 3390, 4570, 6130]), .3, .5], beep: [mk(.16, x => sin(W * 880 * x) * min(1, (.16 - x) * 30)), .22, .5], beep2: [mk(.5, x => sin(W * 1760 * x) * exp(-x * 5)), .2, .5],
  };
  const put = (b, t, a, g, p) => { const s = max(0, t * rate | 0), m = min(a.length, n - s), l = g * (1 - p) * 1.4, r = g * p * 1.4; for (let i = 0; i < m; i++) { b[0][s + i] += a[i] * l; b[1][s + i] += a[i] * r } };
  const memo = {}, note = (t, ins, m, l, g, p = .5) => { l = Math.round(l * 200) / 200; put(mus, t, memo[ins + m + '/' + l] ||= I[ins](hz(m), l), g, p) }, hit = (t, k, v = 1) => put(dru, t, D[k][0], D[k][1] * v, D[k][2]);
  const at = (k, s) => k * T + (s + (s % 4 == 2 ? (G.swing || 0) * 2 : 0)) * st, triad = c => [c, c + 2, c + 4].map(d => { let m = deg(d); while (m > G.key + 9) m -= 12; return m }), low = c => { let m = deg(c); while (m > 48) m -= 12; while (m < 36) m += 12; return m };
  const nb = G.arr.length, first = [...G.arr].findIndex(c => c >= '0' && c <= '9');
  [...G.arr].forEach((c, k) => {
    const big = k >= G.n, build = c == 'b', q = G.mel[c >= '0' && c <= '9' ? +c : 0], ch = build ? 5 : c == 'i' ? 1 : q.c, kb = k - G.arr.indexOf('b'), nbd = G.n - G.arr.indexOf('b');
    if (build) { for (let s = 0; s < 16; s++) { const u = (kb + s / 16) / nbd; if (u > .97) break; if (s % (u < .34 ? 4 : u < .67 ? 2 : 1) == 0) { hit(at(k, s), G.dr.cai ? 'cai' : 'snare', .35 + u * .6); if (s % 4 == 0) hit(at(k, s), 'kick', .7) } if (s % 2 == 0) note(at(k, s), G.lead[0], deg([5, 6, 8, 9, 10, 9, 8, 6][s / 2]) + G.lead[1], st * 1.8, G.lead[2] * (.35 + .5 * u), .5) } }
    else for (const [d, p] of Object.entries(G.dr)) for (let s = 0; s < 16; s++) if (p[s] == 'x') { if (k == 0 && G.n > 11 && s < 8 && d != 'mo' && d != 'bell' && d != 'chum') continue; hit(at(k, s), d, (s % 4 ? .8 : 1) * (big ? 1.08 : .92)) }
    for (let s = 0; s < 16; s++) { const b = G.bass[1][s]; if (!build && b != '_' && k + 1 >= first) note(at(k, s), G.bass[0], low(ch) + (b == 'f' ? (low(ch) > 43 ? -5 : 7) : b == 'o' ? 12 : 0), .5, G.bass[2]); if (!build && G.comp[1][s] == 'x' && k > 0) triad(ch).forEach((m, i) => note(at(k, s) + i * .006, G.comp[0], m, st * 2.6, G.comp[2] * (big ? 1.2 : 1), .3 + i * .2)) }
    if (c >= '0' && c <= '9') { const w = 16 / q.m.length; for (let i = 0; i < q.m.length;) { const d = q.m[i]; let j = i + 1; while (j < q.m.length && q.m[j] == '.') j++; if (d != '_' && d != '.') { const t = at(k, i * w), l = (j - i) * w * st * .94, m = deg(+d); note(t, G.lead[0], m + G.lead[1], l, G.lead[2], .44); if (big || +c > 3) note(t + .008, G.second[0], m + G.second[1], l, G.second[2], .64); if (big) note(t, G.lead[0], m + G.lead[1] + (m - G.key > 9 ? -12 : 12), l, G.lead[2] * .4, .7) } i = j } }
    if (k == first || c == '4' || k == G.n) hit(k * T, 'crash', k == G.n ? 1.2 : .7); if (c != 'b' && (G.arr[k + 1] == '4' || G.arr[k + 1] == '0') && k) for (const s of [12, 13, 14, 15]) hit(at(k, s), G.dr.cai ? 'cai' : G.dr.trong ? 'trong' : 'snare', .35 + (s - 12) * .15);
  });
  if (G.be) { const be = f => { const o = osc(f, [.4, .7, 1, .8, .9, .5, .3, .2]); return mk(.55, x => o(x, 1.06 - x * .22) * (.55 + .45 * sin(W * 11 * x)) * min(1, x * 40, (.55 - x) * 9)) }, a = be(330), b = be(415); [[1, 8, a], [3, 8, a], [5, 8, b], [13, 8, a], [20, 8, b]].forEach(([k, s, v]) => put(mus, at(k, s), v, .2, .6)) }
  if (G.magic) { for (let i = 0; i < 26; i++) note(15.7 + i * .075, 'xylo', deg([1, 2, 3, 5, 6][i % 5] + 7 * floor(i / 5)) + (i > 14 ? 0 : 12) - (i > 20 ? 12 : 0), .7, .12 + .006 * i, .2 + i * .024); hit(17.7, 'crash', .9); hit(21.3, 'kick', 1.1); hit(21.3, 'crash', .5) } // tiếng lấp lánh lúc hóa hình
  if (G.count) { for (let i = 0; i < 5; i++) hit(21 + i, 'beep', 1.3); hit(26, 'beep2') }
  { const t0 = G.arr.indexOf('b') * T, l = 25.85 - t0, q = lp(); put(dru, t0, mk(l, x => { const r = rnd(); return (r - q(r, .6 - .5 * x / l)) * (x / l) ** 2 }), .22, .5) } // tiếng gió dâng
  const e = nb * T; hit(e, 'kick'); hit(e, 'crash', 1.2); if (G.dr.cai) hit(e, 'cai'); note(e, G.bass[0], low(1), .6, G.bass[2]); [1, 3, 5, 8, 10, 12, 15].forEach((d, i) => { note(e + i * .045, 'tranh', deg(d), 1, .3, .3 + i * .06); if (i < 4) note(e, G.lead[0], deg(d) + G.lead[1], .8, G.lead[2] * .6) });
  shots.forEach(([t, x]) => { if (t < dur - .8) { const p = max(.15, min(.85, .5 + (x - 62) / 16)); put(dru, t, hiss(.8, 7, .07, 0), .3, p); for (let i = 0; i < 6; i++) put(dru, t + .25 + abs(rnd()) * .7, hiss(.05, 90, .1), .07, p) } });
  const dl = st * 3 * rate | 0; for (const c of mus) for (let i = dl; i < n; i++) c[i] += c[i - dl] * .2; if (G.duck) for (const c of mus) for (let i = 0; i < n; i++) { const t = i / rate, k = t / T | 0; if (t < e && G.arr[k] != 'b') c[i] *= 1 - G.duck * exp(-(t % (T / 4)) * 11) }
  let r2 = 0; const out = mus.map((m, c) => { const d = dru[c]; for (let i = 0; i < n; i++) { m[i] += d[i]; r2 += m[i] * m[i] } return m }), g = .24 / Math.sqrt(r2 / n / 2); for (const c of out) for (let i = 0; i < n; i++) c[i] = Math.tanh(c[i] * g) * .92 * min(1, (n - i) / (rate * .5)); return out;
}

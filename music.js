// Nhạc nền tự soạn (ngũ cung Rê), tổng hợp bằng code: đàn gảy, sáo, trống hội, pháo hoa. Không dùng bản thu có sẵn.
export function makeMusic(rate, dur, shots, kind = 0) {
  const n = Math.ceil(rate * dur), L = new Float32Array(n), R = new Float32Array(n), B = .5; let sd = 9; const rnd = () => (sd = sd * 16807 % 2147483647) / 1073741824 - 1;
  const put = (i, v, p) => { if (i < n) { L[i] += v * (1 - p); R[i] += v * p } }, S = [0, 2, 4, 7, 9], hz = d => [293.66, 261.63, 329.63, 293.66, 329.63, 246.94, 293.66][kind] * 2 ** ((S[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5)) / 12);
  function pluck(t, d, g = .3, p = .5, len = 1.7) { const f = hz(d), N = Math.round(rate / f), b = new Float32Array(N); let q = 0; for (let i = 0; i < N; i++) b[i] = q = q * .35 + rnd() * .65; const s = t * rate | 0, m = Math.min(len * rate, n - s); for (let i = 0, k = 0; i < m; i++) { const nx = (k + 1) % N, v = b[k]; b[k] = (b[k] + b[nx]) * .4985; put(s + i, v * g * Math.min(1, (m - i) / 900), p); k = nx } }
  function flute(t, d, len, g = .07) { const f = hz(d), s = t * rate | 0, m = len * rate; let ph = 0; for (let i = 0; i < m; i++) { const x = i / rate; ph += 2 * Math.PI * f * (1 + .006 * Math.sin(x * 33) * Math.min(1, x * 3)) / rate; const e = Math.min(1, x * 14, (len - x) * 9); put(s + i, (Math.sin(ph) + .25 * Math.sin(2 * ph) + .08 * Math.sin(3 * ph) + rnd() * .05) * g * e, .42) } }
  function drum(t, g = .6, f = 78, len = .5, p = .5) { const s = t * rate | 0; let ph = 0; for (let i = 0; i < len * rate; i++) { const x = i / rate; ph += 2 * Math.PI * (f + f * 1.3 * Math.exp(-x * 32)) / rate; put(s + i, (Math.sin(ph) * Math.exp(-x * 9) + rnd() * .3 * Math.exp(-x * 70)) * g, p) } }
  function noise(t, g, dec, lp, p = .5) { const s = t * rate | 0; let y = 0; for (let i = 0; i < 6 / dec * rate; i++) { y += (rnd() - y) * lp; put(s + i, y * g * Math.exp(-i / rate * dec), p) } }
  const X = null, [A, C, D, E, F, H] = [ // mỗi phim một giai điệu
    [[5, X, 6, 7, 8, X, 7, X], [9, 8, 7, 5, 6, X, X, X], [7, X, 8, 9, 10, X, 9, 8], [7, 6, 5, 3, 5, X, X, X], [10, X, 9, 10, 12, X, 10, 9], [8, 9, 8, 7, 5, X, X, X]],
    [[8, X, X, 7, 5, X, 6, X], [7, X, 5, X, 3, X, X, X], [5, 6, 7, X, 8, X, 10, X], [9, X, 7, 6, 5, X, X, X], [10, X, X, 9, 8, X, 7, 8], [10, X, 8, 7, 5, X, X, X]],
    [[5, 5, 7, 5, 8, X, 7, 8], [10, X, 8, 7, 8, X, X, X], [5, 7, 8, 10, 8, X, 7, X], [6, 7, 6, 3, 5, X, X, X], [10, 10, 12, 10, 8, X, 10, X], [8, 7, 6, 7, 5, X, X, X]],
    [[5, 7, 8, 9, 10, X, X, X], [12, X, 10, 9, 8, X, X, X], [10, 9, 8, 7, 8, X, 9, X], [8, X, 6, X, 5, X, X, X], [12, X, 10, 12, 13, X, 12, 10], [10, 9, 8, 6, 5, X, X, X]],
    [[5, 6, 7, 8, 10, X, 8, X], [9, X, 8, 7, 6, X, 5, X], [8, 8, 9, 10, 12, X, 10, X], [9, 8, 7, 6, 5, X, X, X], [10, 12, 13, 12, 10, X, 9, 10], [8, 9, 10, 7, 5, X, X, X]],
    [[5, X, X, X, 8, X, 7, X], [6, X, 5, X, 3, X, X, X], [7, X, X, 8, 10, X, X, X], [9, X, 8, X, 5, X, X, X], [10, X, 12, X, 10, X, 8, X], [9, X, 7, X, 5, X, X, X]],
    [[5, 5, 8, 8, 7, 8, 10, X], [9, 9, 8, 7, 8, X, X, X], [10, 10, 9, 8, 7, 8, 9, X], [8, 7, 6, 7, 5, X, 5, X], [12, 12, 10, 12, 13, 12, 10, X], [10, 9, 8, 7, 5, X, 5, X]]][kind];
  const bars = [0, 0, A, C, D, E, A, C, F, H, D, E, 0, F, H, F, E, 0], bass = [0, 0, 0, 3, 2, 0, 0, 3, 5, 3, 2, 0, 3, 5, 3, 5, 3, 0];
  bars.forEach((b, k) => { const t = k * 2; if (b) b.forEach((d, i) => { if (d !== X) { pluck(t + i * .25, d, .34, i % 2 ? .62 : .4); if (k > 12) pluck(t + i * .25 + .012, d + 5, .13, .7) } });
    if (k > 0 && k < 17) for (const i of [0, 1, 2, 3]) pluck(t + i * B, bass[k] - 5 + (i % 2 ? 2 : 0), .24, .5, 1.1);
    if (k > 1 && k < 17) { drum(t, .5); drum(t + 1, .42); drum(t + 1.5, .24, 130, .25, .35); for (let i = 0; i < 8; i++) if (i % 2) noise(t + i * .25, .1, 38, .9, .7) }
    if ([4, 5, 8, 9, 14, 16].includes(k) && b) { let i = 0; while (i < 8) { if (b[i] === X) { i++; continue } let j = i + 1; while (j < 8 && b[j] === X) j++; flute(t + i * .25, b[i], (j - i) * .25); i = j } } });
  for (let i = 0; i < 10; i++) pluck(.15 + i * .13, i, .2, .2 + i * .06); [5, 7, 8, 10].forEach((d, i) => pluck(2 + i * .25, d, .3)); for (let i = 0; i < 6; i++) pluck(3.3 + i * .06, 5 + i, .22);
  for (let i = 0; i < 16; i++) drum(24 + i * .125, .12 + i * .025, 110, .22); noise(26, .4, 2.6, .85); [28, 30, 32].forEach(t => noise(t, .16, 4, .85));
  for (let i = 0; i < 11; i++) pluck(34 + i * .07, i, .22, .3 + i * .04, 1.9); drum(34, .6); drum(34.9, .7, 66, .9); flute(34, 10, 1.6);
  shots.forEach(([t, x]) => { if (t < dur - .8) { noise(t, .34, 7, .07, .5 + (x - 62) / 16); for (let i = 0; i < 7; i++) noise(t + .25 + Math.abs(rnd()) * .7, .05, 90, .9, .5 + rnd() * .3) } });
  let pk = 0; const dl = rate * .19 | 0; for (const c of [L, R]) { for (let i = dl; i < n; i++) c[i] += c[i - dl] * .16; for (let i = 0; i < n; i++) { c[i] *= Math.min(1, (n - i) / (rate * .5)); pk = Math.max(pk, Math.abs(c[i])) } } for (const c of [L, R]) for (let i = 0; i < n; i++) c[i] = Math.tanh(c[i] / pk * 1.7) * .85;
  return [L, R];
}

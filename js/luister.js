// Luisteren: herkent aangeslagen pianotoetsen in microfoongeluid.
// Elk moment wordt het spectrum verklaard als optelsom van 88 bekende pianoklanken (sjablonen).
const Luister = (() => {
const BPS = 3, N = 8192, NB = 88 * BPS + 24, LAAG = 21 - .5;   // bakjes per halve toon, vensterlengte, aantal bakjes
let sjab = null;                                                // Float32Array 88 x NB
function maakFFT(n) {
  const c = new Float64Array(n / 2), s = new Float64Array(n / 2), rev = new Uint32Array(n), b = Math.log2(n);
  for (let i = 0; i < n / 2; i++) { c[i] = Math.cos(2 * Math.PI * i / n); s[i] = Math.sin(2 * Math.PI * i / n); }
  for (let i = 0; i < n; i++) { let r = 0; for (let k = 0; k < b; k++) r |= (i >> k & 1) << (b - 1 - k); rev[i] = r; }
  return (re, im) => {
    for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let sz = 2; sz <= n; sz *= 2) { const h = sz / 2, st = n / sz; for (let i = 0; i < n; i += sz) for (let j = 0, k = 0; j < h; j++, k += st) { const a = i + j, d = a + h, x = re[d] * c[k] + im[d] * s[k], y = im[d] * c[k] - re[d] * s[k]; re[d] = re[a] - x; im[d] = im[a] - y; re[a] += x; im[a] += y; } }
  };
}
// maakt van N samples een spectrum per derde halve toon
function maakSpectrum(sr, N = 8192) {
  const fft = maakFFT(N), re = new Float32Array(N), im = new Float32Array(N), w = new Float32Array(N), lo = new Float32Array(NB), hi = new Float32Array(NB), mag = new Float32Array(N / 2);
  // scheef venster: het nieuwste geluid telt het zwaarst, zo is de reactie sneller
  const val = Math.round(N * .16); for (let i = 0; i < N; i++) w[i] = i < N - val ? Math.sin(Math.PI / 2 * i / (N - val)) ** 2 : Math.cos(Math.PI / 2 * (i - N + val) / val) ** 2;
  for (let b = 0; b < NB; b++) { const f = x => 440 * 2 ** ((x - 69) / 12) * N / sr, m = LAAG + (b + .5) / BPS; lo[b] = f(m - .5 / BPS); hi[b] = f(m + .5 / BPS); }
  return (x, uit = new Float32Array(NB)) => {
    for (let i = 0; i < N; i++) { re[i] = x[i] * w[i]; im[i] = 0; } fft(re, im);
    for (let i = 0; i < N / 2; i++) mag[i] = Math.hypot(re[i], im[i]) * 4 / N;
    for (let b = 0; b < NB; b++) { const a = lo[b], z = hi[b]; if (z >= N / 2 - 1) { uit[b] = 0; continue; } let m = 0; if (z - a < 1) { const c = (a + z) / 2, i = c | 0; m = mag[i] + (mag[i + 1] - mag[i]) * (c - i); } else for (let i = Math.ceil(a); i <= z; i++) if (mag[i] > m) m = mag[i]; uit[b] = Math.sqrt(m); }
    return uit;
  };
}
const laadSjablonen = b64 => { const s = atob(b64); sjab = new Float32Array(88 * NB); for (let k = 0; k < 88; k++) { let t = 0; for (let b = 0; b < NB; b++) t += sjab[k * NB + b] = s.charCodeAt(k * NB + b) / 255; for (let b = 0; b < NB; b++) sjab[k * NB + b] /= t; } };
// voor een hele opname: sterkte van alle 88 klanken per tijdstap (hop samples)
async function activaties(x, sr, hop, meld) {
  const n = 4096, spec = maakSpectrum(sr, n), T = Math.floor(x.length / hop), uit = [], S = new Float32Array(NB), V = new Float32Array(NB), w = new Float32Array(n); let act = new Float32Array(88), t0 = Date.now();
  for (let f = 0; f < T; f++) {
    const e = f * hop + Math.round(n * .16); for (let i = 0; i < n; i++) w[i] = x[e - n + i] || 0; spec(w, S); let som = 0; for (let b = 0; b < NB; b++) { S[b] = Math.max(0, S[b] - .004); som += S[b]; }
    const a = new Float32Array(88); for (let k = 0; k < 88; k++) a[k] = act[k] * .6 + som / 88 * .4 + 1e-5;
    for (let it = 0; it < 12; it++) { V.fill(1e-6); for (let k = 0; k < 88; k++) if (a[k] > 1e-5) { const o = k * NB; for (let b = k * BPS; b < NB; b++) V[b] += a[k] * sjab[o + b]; } for (let b = 0; b < NB; b++) V[b] = S[b] / V[b]; let m = 0; for (let k = 0; k < 88; k++) if (a[k] > 1e-5) { const o = k * NB; let s = 0; for (let b = k * BPS; b < NB; b++) s += V[b] * sjab[o + b]; a[k] *= s; if (a[k] > m) m = a[k]; } if (it === 4) for (let k = 0; k < 88; k++) if (a[k] < m * .01) a[k] = 0; }
    uit.push(act = a); if (meld && Date.now() - t0 > 60) { meld(f / T); await new Promise(r => setTimeout(r)); t0 = Date.now(); }
  } return uit;
}
// herkenner: voed(blok samples, tijd) -> lijst nieuwe aanslagen {p, sterk, t}
function maakHerkenner(sr) {
  const spec = maakSpectrum(sr), buf = new Float32Array(N), lin = new Float32Array(N), HOP = Math.round(sr * .016); let wp = 0, rest = 0, tot = 0;
  const act = new Float32Array(88), S = new Float32Array(NB), V = new Float32Array(NB), ruis = new Float32Array(NB).fill(.004), H = 14, gesch = Array.from({ length: H }, () => new Float32Array(88)); let hi = 0;
  const laatst = new Float64Array(88).fill(-9), top = new Float32Array(88), kand = new Map(); let niveau = 0, verwacht = new Set(), stil = new Set(), gem = 0, gemV = 0; const eS = new Float32Array(8); let ei = 0;
  function stap(t) {
    for (let i = 0; i < N; i++) lin[i] = buf[(wp + i) % N]; spec(lin, S);
    let e = 0; for (let i = N - HOP; i < N; i++) e += lin[i] ** 2; e = Math.sqrt(e / HOP); niveau = Math.max(e, niveau * .9);
    let som = 0; for (let b = 0; b < NB; b++) { ruis[b] = S[b] < ruis[b] ? ruis[b] * .9 + S[b] * .1 : ruis[b] * 1.0015 + 1e-6; S[b] = Math.max(0, S[b] - ruis[b] * 1.25); som += S[b]; }
    // KL-NMF met vaste sjablonen: warme start vanuit vorige moment
    for (let k = 0; k < 88; k++) act[k] = act[k] * .7 + som / 88 * .3 + 1e-5;
    for (let it = 0; it < 14; it++) {
      V.fill(1e-6); for (let k = 0; k < 88; k++) { const a = act[k]; if (a < 1e-5) continue; const o = k * NB; for (let b = k * BPS; b < NB; b++) V[b] += a * sjab[o + b]; }
      for (let b = 0; b < NB; b++) V[b] = S[b] / V[b];
      for (let k = 0; k < 88; k++) { if (act[k] < 1e-5) continue; const o = k * NB; let s = 0; for (let b = k * BPS; b < NB; b++) s += V[b] * sjab[o + b]; act[k] *= s; }
      if (it === 4) { let m = 0; for (let k = 0; k < 88; k++) if (act[k] > m) m = act[k]; for (let k = 0; k < 88; k++) if (act[k] < m * .012 && !verwacht.has(k + 21)) act[k] = 0; }
    }
    let mx = 0, mv = 0; for (let k = 0; k < 88; k++) { mx = Math.max(mx, act[k]); if (k >= 15) mv = Math.max(mv, act[k]); } gem = Math.max(mx, gem * .995); gemV = Math.max(mv, gemV * .995); // de laagste toetsen vangen ruis op en tellen alleen mee als ze verwacht worden
    const oud = i => gesch[(hi + H * 2 - i) % H], uit = [];
    const e0 = eS[(ei + 8 - 5) % 8]; eS[ei++ % 8] = e;
    for (let k = 0; k < 88; k++) {
      let mi = 1e9; for (let i = 1; i <= 8; i++) mi = Math.min(mi, oud(i)[k]);
      const p = k + 21, v = verwacht.has(p), a = act[k], st = a - mi, rel = st / ((v ? mx : mv) + 1e-9), abs = st / ((v ? gem : gemV) + 1e-9);
      const dr = v ? [.13, .10, 1.28] : [.42, .34, 1.8];
      if (som > .25 && e > .0012 && rel > dr[0] && abs > dr[1] && a > mi * dr[2] && t - laatst[k] > .13) {
        const c = kand.get(k); if (c) { c.n++; c.top = Math.max(c.top, st); } else kand.set(k, { t, n: 1, top: st, mi });
      } else if (kand.has(k) && !(a > kand.get(k).mi + kand.get(k).top * .5)) kand.delete(k);
    }
    for (const [k, c] of kand) {
      const p = k + 21, v = verwacht.has(p), nodig = v ? 2 : 5; if (t - c.t > .25) { kand.delete(k); continue; } if (c.n < nodig) continue;
      if (v) { // een andere toets vlakbij of een octaaf verder die duidelijker opkomt: dan is dit de verkeerde
        let weg = false; for (const [d, g] of [[-1, .8], [1, .8], [-2, 1.5], [2, 1.5], [12, 1.15], [-12, .85]]) { const j = k + d; if (j < 0 || j > 87 || verwacht.has(j + 21) || stil.has(j + 21)) continue; let m = 1e9; for (let i = 1; i <= 8; i++) m = Math.min(m, oud(i)[j]); if (act[j] - m > (act[k] - c.mi) * g) weg = true; } if (weg) continue; }
      if (!v && p < 36 && ![...verwacht].some(q => Math.abs(q - p) < 13)) { kand.delete(k); continue; }
      if (!v) { // boventoon of buurtoon van een sterkere toets? dan negeren
        let weg = false; for (const d of [-1, 1, 12, -12, 19, -19, 24, -24, 7, -7, 28, 31]) { const j = k - d; if (j >= 0 && j < 88 && (j >= 15 || verwacht.has(j + 21)) && (act[j] > act[k] * (Math.abs(d) === 1 ? .8 : 1.1) || verwacht.has(j + 21) && t - laatst[j] < .5)) weg = true; } if (weg || stil.has(p)) { if (c.n > 7) kand.delete(k); continue; } }
      kand.delete(k); laatst[k] = t; uit.push({ p, sterk: Math.min(1, c.top / (gem + 1e-9)), t: c.t, verwacht: v });
    }
    gesch[hi % H].set(act); hi = (hi + 1) % H; return uit;
  }
  return {
    voed(x, tEind) { const uit = []; for (let i = 0; i < x.length; i++) { buf[wp] = x[i]; wp = (wp + 1) % N; tot++; if (++rest >= HOP) { rest = 0; if (tot > N / 2) uit.push(...stap(tEind - (x.length - 1 - i) / sr)); } } return uit; },
    zet(v, s) { verwacht = new Set(v); stil = new Set(s || []); }, get niveau() { return niveau; }, act, nu: () => act, vrij(p) { laatst[p - 21] = -9; }
  };
}
return { N, NB, BPS, maakSpectrum, maakHerkenner, activaties, laadSjablonen, maakFFT };
})();
if (typeof module !== 'undefined') module.exports = Luister;

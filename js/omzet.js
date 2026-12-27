// Omzetten: van geluid of filmpje naar noten. Alles gebeurt op het apparaat zelf.
const Omzet = (() => {
const FR = 256 / 22050, WO = FR * (172 - 43844 / 256) + .0018, tijd = f => f * FR - WO * Math.floor(f / 172);
// F: noot actief, O: aanslag; per moment 88 waarden tussen 0 en 1
function noten(F, O, ho = .42, hf = .27, dubbel = .5) {
  const n = F.length, uit = [], bezet = Array.from({ length: 88 }, () => []), I = O.map(r => Float32Array.from(r));
  // aanslag ook afleiden uit het plots opkomen van een noot
  let md = 0, mo = 0; const D = F.map((r, i) => { const x = new Float32Array(88); if (i > 2) for (let k = 0; k < 88; k++) { const d = Math.min(r[k] - F[i - 1][k], r[k] - F[i - 2][k]); x[k] = Math.max(0, d); if (x[k] > md) md = x[k]; } for (let k = 0; k < 88; k++) if (O[i][k] > mo) mo = O[i][k]; return x; });
  for (let i = 0; i < n; i++) for (let k = 0; k < 88; k++) I[i][k] = Math.max(I[i][k], D[i][k] * mo / (md || 1) * .75);
  const k0 = []; for (let i = 1; i < n - 1; i++) for (let k = 0; k < 88; k++) { const v = I[i][k]; if (v >= ho && v >= I[i - 1][k] && v > I[i + 1][k]) k0.push([v, i, k]); }
  k0.sort((a, b) => b[0] - a[0]); const start = Array.from({ length: 88 }, () => []);
  for (const [v, i, k] of k0) { if (start[k].some(s => Math.abs(s[0] - i) < 7)) continue; let e = 0; for (let j = i; j < Math.min(n, i + 9); j++) e = Math.max(e, F[j][k]); if (e < hf) continue; start[k].push([i, v, e]); }
  for (let k = 0; k < 88; k++) { start[k].sort((a, b) => a[0] - b[0]); start[k].forEach(([i, v, e], j) => { const z = start[k][j + 1]?.[0] ?? n; let q = i + 1, stil = 0; while (q < z && stil < 9) { stil = F[q][k] < hf ? stil + 1 : 0; q++; } q -= stil; let s = 0; for (let x = i; x < Math.min(q, i + 20); x++) s += F[x][k]; const a = s / Math.max(1, Math.min(q, i + 20) - i); if (q - i >= 4) uit.push({ i, q, p: k + 21, a, o: v }); }); }
  return uit;
}
const BOVEN = [12, 19, 24, 28, 31, 34, 36];
// kenmerken per mogelijke noot; A = activaties van de pianosjablonen (zelfde tijdstappen)
function kenmerken(c, A) {
  const per = new Map(); for (const x of c) for (let j = x.i - 3; j <= x.i + 3; j++) (per.get(j) || per.set(j, []).get(j)).push(x);
  const rijs = (i, k) => { if (k < 0 || k > 87 || !A[i]) return [0, 0]; let lo = 1e9, hi = 0; for (let j = i - 5; j <= i - 1; j++) lo = Math.min(lo, A[Math.max(0, j)][k]); for (let j = i; j <= i + 5; j++) if (A[j]) hi = Math.max(hi, A[j][k]); return [Math.max(0, hi - lo), hi]; };
  return c.map(x => {
    const k = x.p - 21; let mx = 0, mr = 0, mv = 0, bo = 0, bd = 0, buur = 0, ander = 0; for (let j = x.i; j <= x.i + 5; j++) if (A[j]) for (let q = 0; q < 88; q++) if (A[j][q] > mx) mx = A[j][q];
    const [r, h] = rijs(x.i, k); for (const y of per.get(x.i)) { if (y === x) continue; const d = x.p - y.p, g = y.o * y.a; mv = Math.max(mv, y.a); mr = Math.max(mr, rijs(x.i, y.p - 21)[0]); if (BOVEN.includes(d)) { bo = Math.max(bo, g); bd = Math.max(bd, rijs(x.i, y.p - 21)[0]); } if (Math.abs(d) === 1) buur = Math.max(buur, g); if (BOVEN.includes(-d)) ander = Math.max(ander, g); }
    const l = (a, b) => Math.log((a + .02) / (b + .02)), e = mx * .02 + 1e-4;
    return [x.o, x.a, Math.min(1, (x.q - x.i) / 40), l(x.a, mv), Math.log((r + e) / (mx + e)), Math.log((h + e) / (mx + e)), bo ? l(x.o * x.a, bo) : 1.5, bd ? Math.log((r + e) / (bd + e)) : 1.5, buur ? l(x.o * x.a, buur) : 1.5, k / 88, (k / 88) ** 2, ander, x.o * x.a, Math.log((r + e) / (Math.max(r, mr) + e))];
  });
}
const kans = x => { const N = OORDEEL; let s = N.d; for (let h = 0; h < N.c.length; h++) { let z = N.b[h]; for (let i = 0; i < x.length; i++) z += (x[i] - N.m[i]) / N.s[i] * N.a[i][h]; s += Math.tanh(z) * N.c[h]; } return 1 / (1 + Math.exp(-s)); };
const kies = (F, O, A, grens = .5) => { const c = noten(F, O, .2, .14), k = kenmerken(c, A).map(kans); return c.filter((x, i) => k[i] > grens).map(x => ({ s: Math.max(0, tijd(x.i)), e: tijd(x.q), p: x.p, v: Math.min(1, .35 + x.a * .6) })).sort((a, b) => a.s - b.s || a.p - b.p); };
const laden = {}; const script = u => laden[u] ??= new Promise((ok, nee) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { delete laden[u]; nee(Error('Een onderdeel kon niet laden. Controleer je internet en probeer het opnieuw.')); }; document.head.append(s); });
let sjabloonKlaar = false;
// het geluid gaat in stukjes van twee seconden naar een paar werkers tegelijk, dan blijft de app ondertussen reageren
const STUK = 43844, STAP = STUK - 7680, VOOR = 3840;
function herken(mono, meld) {
  const n = Math.ceil((mono.length + VOOR) / STAP), tot = Math.floor(mono.length * 86 / 22050), delen = new Array(n), poging = new Uint8Array(n), rij = Array.from({ length: n }, (_, i) => i), W = []; let af = 0, waak = 0;
  return new Promise((ok, nee) => {
    const stop = (f, x) => { clearInterval(waak); W.forEach(w => w.terminate()); f(x); }, mis = e => stop(nee, Error('Het herkennen van de noten lukte niet. ' + e)); let laatst = Date.now(), tik = laatst; waak = setInterval(() => { const nu = Date.now(); if (nu - tik > 15000) laatst = nu; /* de telefoon stond even op slot */ tik = nu; if (Date.now() - laatst > 90000) mis('Het duurde te lang. Sluit andere apps en probeer het opnieuw.'); }, 5000);
    const geef = w => { const i = rij.shift(); w.nr = i; if (i == null) return; const x = new Float32Array(STUK), a = i * STAP - VOOR; x.set(mono.subarray(Math.max(0, a), Math.min(mono.length, a + STUK)), Math.max(0, -a)); w.postMessage({ nr: i, x }, [x.buffer]); };
    const maak = () => { const w = new Worker('js/omzet-werker.js'); W.push(w); w.onmessage = e => { const { nr, F, O, fout } = e.data; laatst = Date.now(); if (fout) return over(w, fout); delen[nr] = [F, O]; meld(++af / n); if (af < n) return geef(w); const uit = [[], []]; for (const d of delen) for (let j = 0; j < d[0].length && uit[0].length < tot; j += 88) d.forEach((q, z) => uit[z].push(q.subarray(j, j + 88))); stop(ok, uit); }; w.onerror = e => { e.preventDefault?.(); over(w, e.message || ''); }; geef(w); };
    // valt een werker om (te weinig geheugen), dan nemen de andere het over
    const over = (w, f) => { const i = w.nr; w.terminate(); W.splice(W.indexOf(w), 1); if (i == null) return; if (++poging[i] > 2) return mis(f); rij.unshift(i); const vrij = W.find(q => q.nr == null); if (vrij) geef(vrij); else if (!W.length) maak(); };
    for (let q = Math.min(n, 4, Math.max(2, (navigator.hardwareConcurrency || 3) - 1)); q--;) maak();
  });
}
async function geluid(bestand, meld) { // Blob -> noten met tijden
  meld('Geluid inlezen', .02); const ab = await bestand.arrayBuffer(); let a;
  try { a = await new OfflineAudioContext(1, 1, 22050).decodeAudioData(ab); } catch { throw Error('Ik kan het geluid in dit bestand niet lezen. Probeer mp3, m4a of wav.'); }
  if (a.duration > 900) throw Error('Dit bestand duurt langer dan 15 minuten. Knip het eerst korter.');
  const len = a.length, mono = new Float32Array(len); for (let c = 0; c < a.numberOfChannels; c++) { const d = a.getChannelData(c); for (let i = 0; i < len; i++) mono[i] += d[i] / a.numberOfChannels; } let mx = 0; for (const v of mono) mx = Math.max(mx, Math.abs(v)); if (mx < .002) throw Error('Dit bestand is (bijna) stil.'); for (let i = 0; i < len; i++) mono[i] *= .8 / mx;
  meld('Herkenning laden', .04); const [F, O] = await herken(mono, p => meld('Noten herkennen', .06 + p * .7));
  if (!sjabloonKlaar) { await script('lib/oordeel.js'); await script('lib/sjablonen.js'); Luister.laadSjablonen(SJABLONEN); sjabloonKlaar = true; }
  const A = await Luister.activaties(mono, 22050, 256, p => meld('Noten controleren', .76 + p * .22));
  return kies(F, O, A);
}
/* ---------- filmpje met vallende balken ---------- */
const mediaan = a => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
// zoekt het klavier in een (mediaan)beeld: rijen met regelmatige zwarte toetsen
function vindKlavier(L, w, h) { // L: helderheid 0..255
  const rij = []; for (let y = Math.floor(h * .35); y < h - 2; y++) {
    const r = L.subarray(y * w, (y + 1) * w); const s = [...r].sort((a, b) => a - b), lo = s[Math.floor(w * .12)], hi = s[Math.floor(w * .85)]; if (hi - lo < 70) { rij.push(null); continue; } const m = (lo + hi) / 2, runs = []; let a = -1; for (let x = 0; x <= w; x++) { const d = x < w && r[x] < m; if (d && a < 0) a = x; if (!d && a >= 0) { runs.push([a, x]); a = -1; } }
    const br = runs.map(q => q[1] - q[0]), md = mediaan(br.filter(b => b > 2)) || 0; const g = runs.filter((q, i) => br[i] > md * .55 && br[i] < md * 1.6 && q[0] > 0 && q[1] < w); if (g.length < 8 || md < 3) { rij.push(null); continue; }
    const c = g.map(q => (q[0] + q[1]) / 2), gap = c.slice(1).map((x, i) => x - c[i]), k = mediaan(gap), klein = gap.filter(x => x < k * 1.2), kl = mediaan(klein.length ? klein : gap); const ok = gap.filter(x => x > kl * .75 && x < kl * 2.1).length / gap.length; rij.push(ok > .9 ? { n: g.length, c, y, md } : null);
  }
  // langste band met hetzelfde aantal zwarte toetsen
  let best = null; for (let i = 0; i < rij.length;) { if (!rij[i]) { i++; continue; } let j = i, mis = 0, laatst = i; while (j + 1 < rij.length && mis < 3) { j++; if (rij[j] && Math.abs(rij[j].n - rij[i].n) <= 1) { mis = 0; laatst = j; } else mis++; } const sc = (laatst - i + 1) * rij[i].n; if (laatst - i > 4 && (!best || sc > best.sc)) best = { sc, a: i, b: laatst }; i = laatst + 1; }
  if (!best) return null; const band = rij.slice(best.a, best.b + 1).filter(Boolean), n = mediaan(band.map(r => r.n)), g = band.filter(r => r.n === n), c = g[0].c.map((_, i) => mediaan(g.map(r => r.c[i])));
  const PC = [1, 3, 6, 8, 10]; let bo = null; for (let o = 0; o < 5; o++) { const pl = c.map((_, i) => Muziek.plek(60 + 12 * Math.floor((i + o) / 5) + PC[(i + o) % 5])); const N = c.length, mx = pl.reduce((a, b) => a + b) / N, my = c.reduce((a, b) => a + b) / N; let sxy = 0, sxx = 0; pl.forEach((p, i) => { sxy += (p - mx) * (c[i] - my); sxx += (p - mx) ** 2; }); const b = sxy / sxx, a = my - b * mx, f = Math.sqrt(pl.reduce((s, p, i) => s + (a + b * p - c[i]) ** 2, 0) / N) / b; if (!bo || f < bo.f) bo = { f, a, b, o, p0: 60 + PC[o] }; }
  if (bo.f > .22) return null; // eerste zwarte toets p0 in octaaf 4; schuif naar de echte plek
  let sch; if (n >= 35) sch = 22 - bo.p0; else { const mid = bo.p0 + n * 12 / 10; sch = Math.round((64 - mid) / 12) * 12; } if (n >= 35) sch = Math.round(sch / 12) * 12;
  const x = p => bo.a + bo.b * Muziek.plek(p - sch); return { top: band[0].y, x, wit: bo.b, zeker: n >= 35, zwart: n };
}
async function film(bestand, meld) {
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(bestand);
  try {
    await new Promise((ok, nee) => { v.onloadeddata = ok; v.onerror = () => nee(Error('Ik kan dit filmpje niet openen. Probeer mp4.')); setTimeout(() => nee(Error('Het filmpje reageert niet.')), 20000); });
    if (!v.videoWidth) throw Error('Dit bestand heeft geen beeld.'); const s = Math.min(1, 960 / v.videoWidth), w = Math.round(v.videoWidth * s), h = Math.round(v.videoHeight * s), D = v.duration, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true });
    let nu = 0; const rv = 'requestVideoFrameCallback' in v, naar = t => new Promise(ok => { let k = 0; nu = -1; const doel = Math.min(D - .02, t), f = m => { if (k++) return; clearTimeout(z); nu = m >= 0 ? m : v.currentTime; ok(); }, z = setTimeout(f, 1500, -1); if (rv) v.requestVideoFrameCallback((_, m) => f(m.mediaTime)); v.onseeked = () => { if (!rv) f(-1); else setTimeout(f, 250, -1); }; if (Math.abs(v.currentTime - doel) < 1e-4) setTimeout(f, 60, -1); v.currentTime = doel; });
    const beeld = async t => { await naar(t); c.drawImage(v, 0, 0, w, h); return c.getImageData(0, 0, w, h).data; };
    meld('Klavier zoeken', .03); const K = 21, proef = []; for (let i = 0; i < K; i++) proef.push(await beeld(D * (.04 + .92 * i / (K - 1))));
    const L = new Uint8Array(w * h), tmp = new Array(K); for (let i = 0; i < w * h; i++) { for (let k = 0; k < K; k++) { const q = proef[k]; tmp[k] = q[i * 4] * .3 + q[i * 4 + 1] * .59 + q[i * 4 + 2] * .11; } tmp.sort((a, b) => a - b); L[i] = tmp[K >> 1]; }
    const kl = vindKlavier(L, w, h); if (!kl) throw Object.assign(Error('Ik zie geen klavier met vallende balken in dit filmpje.'), { geenKlavier: true });
    const top = kl.top - 3, toets = []; for (let p = 21; p <= 108; p++) { const x = kl.x(p); if (x > 1 && x < w - 2) { if (Muziek.isZwart(p)) { const q = kl.wit * .17; toets.push([p, x - q, 1], [p, x + q, 0]); } else toets.push([p, x, 0]); } } const half = Math.max(1, Math.round(kl.wit * .08)), nT = toets.length;
    const kolom = d => { const u = new Float32Array(nT * top * 3); toets.forEach(([, x], k) => { const a = Math.max(0, Math.round(x) - half), b = Math.min(w - 1, Math.round(x) + half); for (let y = 0; y < top; y++) { let r = 0, g = 0, l = 0; for (let q = a; q <= b; q++) { const i = (y * w + q) * 4; r += d[i]; g += d[i + 1]; l += d[i + 2]; } const j = (k * top + y) * 3, n = b - a + 1; u[j] = r / n; u[j + 1] = g / n; u[j + 2] = l / n; } }); return u; };
    const pk = proef.map(kolom), bg = new Float32Array(nT * top * 3), grond = () => { const n = pk.length, t2 = new Float32Array(n), dist = new Float32Array(n); for (let i = 0; i < bg.length; i += 3) { for (let z = 0; z < 3; z++) { for (let k = 0; k < n; k++) t2[k] = pk[k][i + z]; t2.sort(); bg[i + z] = t2[Math.floor(n * .3)]; } } }; grond();
    const ver = u => { const o = new Float32Array(nT * top); for (let i = 0; i < o.length; i++) o[i] = Math.hypot(u[i * 3] - bg[i * 3], u[i * 3 + 1] - bg[i * 3 + 1], u[i * 3 + 2] - bg[i * 3 + 2]); return o; };
    const alle = []; for (const u of pk) { const o = ver(u); for (let i = 0; i < o.length; i += 7) if (o[i] > 12) alle.push(o[i]); } alle.sort((a, b) => a - b); const sterk = alle[Math.floor(alle.length * .6)] || 60, dr = Math.max(22, sterk * .5);
    // valsnelheid: hoeveel beeldpunten schuift het patroon in 0,1 seconde
    meld('Snelheid meten', .1); const y0 = Math.floor(top * .06), y1 = Math.floor(top * .9); const meet = async (dt, van, tot) => { const sn = []; for (let i = 1; i < 13; i++) { const t = D * i / 14, a0 = kolom(await beeld(t)), ta = nu, b0 = kolom(await beeld(t + dt)), tb = nu, A = ver(a0), B = ver(b0); if (dt < .2) pk.push(b0); if (tb - ta < dt * .3) continue; let be = 0, bs = 0; const sc = []; for (let q = Math.max(1, Math.round(van * (tb - ta)) - 1); q <= tot * (tb - ta) + 1 && q < y1 - y0 - 10; q++) { let g = 0, c1 = 0; for (let k = 0; k < nT; k++) for (let y = y0; y < y1 - q; y += 2) { const a = A[k * top + y] > dr, b = B[k * top + y + q] > dr; if (a || b) { c1++; if (a && b) g++; } } sc[q] = c1 ? g / c1 : 0; if (sc[q] > be) { be = sc[q]; bs = q; } } if (be > .55 && bs > 1) { const p = sc[bs - 1] || 0, n = sc[bs + 1] || 0, de = p - 2 * be + n; sn.push((bs + (de ? .5 * (p - n) / de : 0)) / (tb - ta)); } } return sn; };
    let sn = await meet(.12, 8, top * 2.5); grond(); if (sn.length > 2) { const g = mediaan(sn), f = await meet(Math.min(.8, top * .4 / g), g * .9, g * 1.1); if (f.length > 2) sn = f; }
    if (sn.length < 3) throw Object.assign(Error('Ik zie wel een klavier, maar geen balken die vallen.'), { geenKlavier: true }); let V = mediaan(sn);
    // rol opbouwen: elk beeld toont een stuk toekomst; overlap maakt het nauwkeurig
    const RES = 100, T = Math.ceil((D + top / V + 1) * RES), som = Array.from({ length: nT }, () => new Float32Array(T)), aan = Array.from({ length: nT }, () => new Uint8Array(T)), kl3 = Array.from({ length: nT }, () => new Float32Array(T * 3)), hoogste = Math.floor(top * .08), laagste = Math.floor(top * .86), stap = Math.min(.5, (laagste - hoogste) / V / 3), nB = Math.ceil(D / stap);
    for (let i = 0; i < nB; i++) { const d = kolom(await beeld(i * stap)), t = nu, o = ver(d); for (let k = 0; k < nT; k++) for (let q = Math.ceil((t + (top - laagste) / V) * RES), e = Math.floor((t + (top - hoogste) / V) * RES); q <= e; q++) { if (q < 0 || q >= T) continue; const y = Math.round(top - (q / RES - t) * V), j = k * top + y; som[k][q] += Math.min(2.2, o[j] / dr); aan[k][q]++; for (let z = 0; z < 3; z++) kl3[k][q * 3 + z] += d[j * 3 + z]; } if (i % 4 === 0) meld('Balken lezen', .14 + .84 * i / nB); }
    const uit = []; for (let k = 0; k < nT; k++) { let a = -1; const dub = toets[k][2], op = q => q < T && aan[k][q] && som[k][q] / aan[k][q] > .78 && (!dub || som[k + 1][q] / aan[k + 1][q] > .78); for (let q = 0; q <= T; q++) { const z = op(q); if (z && a < 0) a = q; if (!z && a >= 0) { if (q - a >= 4) { let c0 = [0, 0, 0], n = 0; for (let x = a + 1; x < q - 1; x++) { for (let z2 = 0; z2 < 3; z2++) c0[z2] += kl3[k][x * 3 + z2] / aan[k][x]; n++; } c0 = c0.map(x => x / n); uit.push({ s: a / RES, e: q / RES, p: toets[k][0], v: .7, kl: c0 }); } a = -1; } } if (dub) k++; }
    // dezelfde toets kort na elkaar: een smalle spleet in de balk
    const delen = []; for (const n of uit) { const k = toets.findIndex(x => x[0] === n.p), g = q => Math.min(som[k][q] / (aan[k][q] || 1), toets[k][2] ? som[k + 1][q] / (aan[k + 1][q] || 1) : 9), a = Math.round(n.s * RES), e = Math.round(n.e * RES); let b = a; for (let q = a + 6; q < e - 6; q++) { const om = Math.min((g(q - 5) + g(q - 4) + g(q - 3)) / 3, (g(q + 5) + g(q + 4) + g(q + 3)) / 3), hier = Math.min(g(q), g(q + 1)); if (hier < om * .8 && hier <= g(q - 1) && hier <= g(q + 2)) { delen.push({ ...n, s: b / RES, e: q / RES }); b = q + 1; q += 5; } } delen.push({ ...n, s: b / RES }); } uit.length = 0; uit.push(...delen);
    if (uit.length < 5) throw Object.assign(Error('Ik vind te weinig balken in dit filmpje.'), { geenKlavier: true });
    // balken die te breed uitlopen naar een buurtoets weglaten
    let goed = uit.filter(n => !uit.some(m => m !== n && Math.abs(m.p - n.p) === 1 && Math.abs(m.s - n.s) < .05 && Math.abs(m.e - n.e) < .08 && Muziek.isZwart(n.p) && !Muziek.isZwart(m.p) && uit.some(q => q !== m && q.p - n.p === n.p - m.p && Math.abs(q.s - n.s) < .05)));
    // handen aan de kleur herkennen
    const tint = n => { const [r, g, b] = n.kl, m = Math.max(r, g, b, 1), l = Math.min(r, g, b); return [r / m, g / m, b / m].map(x => (x - l / m) / Math.max(.15, 1 - l / m) * Math.min(1, (m - l) / 60)); }, f = goed.map(tint), af = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); let A = f[0], B = f.reduce((b, x) => af(x, A) > af(b, A) ? x : b, A), lab; for (let r = 0; r < 12; r++) { lab = f.map(x => af(x, A) <= af(x, B) ? 0 : 1); const g = q => { const z = f.filter((_, i) => lab[i] === q); return z.length ? [0, 1, 2].map(i => z.reduce((s, x) => s + x[i], 0) / z.length) : q ? B : A; }; A = g(0); B = g(1); }
    const n1 = lab.filter(Boolean).length, kleurH = af(A, B) > .35 && n1 > goed.length * .04 && n1 < goed.length * .96; if (kleurH) { const g = q => { const z = goed.filter((_, i) => lab[i] === q); return z.reduce((s, n) => s + n.p, 0) / z.length; }, L1 = g(0) < g(1) ? 0 : 1; goed.forEach((n, i) => n.h = lab[i] === L1 ? 1 : 0); }
    return { noten: goed.map(({ kl, ...n }) => n).sort((a, b) => a.s - b.s || a.p - b.p), kleurH, zeker: kl.zeker, snelheid: V };
  } finally { URL.revokeObjectURL(v.src); v.removeAttribute('src'); v.load(); }
}
return { herken, film, vindKlavier, noten, kenmerken, kies, kans, geluid, tijd, script };
})();
if (typeof module !== 'undefined') module.exports = Omzet;

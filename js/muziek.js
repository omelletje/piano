// Muziek: inlezen (MIDI, MusicXML), tijd, handverdeling, vingerzetting, maatsoort en notatie.
// Een lied: {titel, maker, ts:[{t,n,d}], fifths, tempo:[{t,bpm}], noten:[{t,d,p,h,v,f,tpc,st}], eind}
// t en d in tikken, 48 per kwartnoot. h: 0 = rechts, 1 = links. f: vinger 1..5.
const Muziek = (() => {
const Q = 48;
const WIT = [0,0,1,1,2,3,3,4,4,5,5,6], ZWART = [0,1,0,1,0,0,1,0,1,0,1,0];
const isZwart = p => !!ZWART[p % 12];
// plaats van een toets in witte toetsen (zwart ligt tussen twee witte)
const plek = p => Math.floor(p / 12) * 7 + WIT[p % 12] + (isZwart(p) ? .5 : 0);
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const groep = (noten) => {            // aanslagen die samen beginnen
  const uit = []; let g = null;
  for (const n of [...noten].sort((a, b) => a.t - b.t || a.p - b.p)) {
    if (g && n.t - g.t <= 1) g.n.push(n); else uit.push(g = { t: n.t, n: [n] });
  }
  for (const g of uit) g.n.sort((a, b) => a.p - b.p);
  return uit;
};

/* ---------- tijd ---------- */
function klok(lied) {
  const seg = []; let s = 0, vt = 0, vb = lied.tempo[0]?.bpm || 100;
  const lijst = lied.tempo.length ? lied.tempo : [{ t: 0, bpm: 100 }];
  for (const e of [...lijst].sort((a, b) => a.t - b.t)) {
    s += (e.t - vt) / Q * 60 / vb; vt = e.t; vb = e.bpm; seg.push({ t: e.t, s, k: 60 / e.bpm / Q });
  }
  if (seg[0].t > 0) seg.unshift({ t: 0, s: 0, k: 60 / lijst[0].bpm / Q });
  const zoek = (x, f) => { let a = 0, b = seg.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (seg[m][f] <= x) a = m; else b = m - 1; } return seg[a]; };
  return { sec: t => { const g = zoek(t, 't'); return g.s + (t - g.t) * g.k; }, tik: s => { const g = zoek(s, 's'); return g.t + (s - g.s) / g.k; } };
}
function maten(lied) {                 // maatlijst met begin en lengte
  const uit = [], ts = [...lied.ts].sort((a, b) => a.t - b.t); let t = 0, i = 0;
  if (lied.opmaat) { uit.push({ t: 0, len: lied.opmaat, n: ts[0].n, d: ts[0].d, opmaat: true }); t = lied.opmaat; }
  while (t < lied.eind || !uit.length) {
    while (i + 1 < ts.length && ts[i + 1].t <= t) i++;
    const len = Q * 4 * ts[i].n / ts[i].d; uit.push({ t, len, n: ts[i].n, d: ts[i].d }); t += len;
    if (uit.length > 3000) break;
  }
  return uit;
}

/* ---------- MIDI ---------- */
function leesMidi(buf) {
  const b = new Uint8Array(buf); let o = 0;
  const u32 = () => (b[o++] << 24 | b[o++] << 16 | b[o++] << 8 | b[o++]) >>> 0, u16 = () => b[o++] << 8 | b[o++];
  const vlq = () => { let v = 0, c; do { c = b[o++]; v = v << 7 | c & 127; } while (c & 128); return v; };
  const id = () => String.fromCharCode(b[o++], b[o++], b[o++], b[o++]);
  if (id() !== 'MThd') throw Error('Dit is geen geldig MIDI-bestand.');
  const hl = u32(), start = o; u16(); const nt = u16(), div = u16(); o = start + hl;
  if (div & 0x8000) throw Error('Dit MIDI-bestand gebruikt een tijdcode die ik niet kan lezen.');
  const sch = Q / div, tempo = [], ts = [], sporen = []; let fifths = null;
  for (let k = 0; k < nt && o + 8 <= b.length; k++) {
    const nm = id(), len = u32(), eind = Math.min(b.length, o + len);
    if (nm !== 'MTrk') { o = eind; k--; continue; }
    let t = 0, rs = 0, naam = ''; const open = {}, per = {}, prog = {};
    while (o < eind) {
      t += vlq(); let st = b[o]; if (st & 128) { o++; if (st < 0xf0) rs = st; } else st = rs;
      if (st === 0xff) {
        const ty = b[o++], l = vlq(), e = o + l;
        if (ty === 0x51) tempo.push({ t: t * sch, bpm: 6e7 / (b[o] << 16 | b[o + 1] << 8 | b[o + 2]) });
        else if (ty === 0x58) ts.push({ t: Math.round(t * sch), n: b[o], d: 1 << b[o + 1] });
        else if (ty === 0x59 && fifths === null) fifths = b[o] << 24 >> 24;
        else if (ty === 3) naam = new TextDecoder('utf-8').decode(b.subarray(o, e)).replace(/\0/g, '').trim();
        o = e; if (ty === 0x2f) break;
      } else if (st === 0xf0 || st === 0xf7) { const l = vlq(); o += l; }
      else {
        const c = st & 15, k2 = st >> 4, a = b[o++], v = (k2 === 12 || k2 === 13) ? 0 : b[o++];
        if (k2 === 12) prog[c] = a;
        else if (k2 === 9 && v) { (open[c << 8 | a] ??= []).push([t, v]); }
        else if (k2 === 8 || k2 === 9) { const w = open[c << 8 | a]?.shift(); if (w && c !== 9) (per[c] ??= []).push({ t: w[0] * sch, d: Math.max(1, (t - w[0]) * sch), p: a, v: w[1] / 127 }); }
      }
    }
    o = eind;
    for (const c in per) sporen.push({ naam: naam || 'Spoor ' + (sporen.length + 1), prog: prog[c] ?? 0, noten: per[c].filter(n => n.p >= 21 && n.p <= 108) });
  }
  const s2 = sporen.filter(s => s.noten.length);
  if (!s2.length) throw Error('In dit MIDI-bestand staan geen noten.');
  return { tempo, ts, fifths, sporen: s2 };
}
function schrijfMidi(lied) {           // voor bewaren buiten de app en voor tests
  const vl = v => { const a = [v & 127]; while (v >>= 7) a.unshift(v & 127 | 128); return a; };
  const trk = ev => { ev.sort((a, b) => a[0] - b[0] || a[2] - b[2]); let p = 0; const d = []; for (const [t, by] of ev) { d.push(...vl(Math.round(t) - p), ...by); p = Math.round(t); } d.push(0, 0xff, 0x2f, 0); const l = d.length; return [77, 84, 114, 107, l >>> 24, l >> 16 & 255, l >> 8 & 255, l & 255, ...d]; };
  const m = []; for (const e of lied.tempo) { const u = Math.round(6e7 / e.bpm); m.push([e.t, [0xff, 0x51, 3, u >> 16 & 255, u >> 8 & 255, u & 255], 0]); }
  for (const e of lied.ts) m.push([e.t, [0xff, 0x58, 4, e.n, Math.log2(e.d), 24, 8], 0]);
  const h = [0, 1].map(k => trk(lied.noten.filter(n => n.h === k).flatMap(n => [[n.t, [0x90 | k, n.p, Math.round((n.v || .7) * 127)], 1], [n.t + n.d, [0x80 | k, n.p, 0], 0]])));
  return new Uint8Array([77, 84, 104, 100, 0, 0, 0, 6, 0, 1, 0, 3, 0, Q, ...trk(m), ...h[0], ...h[1]]);
}

/* ---------- MusicXML ---------- */
// doc: een DOM-document. Herhalingen en volta's worden uitgeschreven.
function leesXml(doc) {
  const q = (e, s) => e.querySelector(s), tx = (e, s) => q(e, s)?.textContent.trim(), kind = (e, n) => [...e.children].filter(c => c.nodeName === n);
  const root = q(doc, 'score-partwise'); if (!root) throw Error(q(doc, 'score-timewise') ? 'Deze MusicXML is van het zeldzame type timewise. Exporteer hem opnieuw uit MuseScore.' : 'Dit is geen MusicXML-bladmuziek.');
  const namen = {}; for (const p of root.querySelectorAll('part-list > score-part')) namen[p.getAttribute('id')] = tx(p, 'part-name') || '';
  let delen = kind(root, 'part'); if (!delen.length) throw Error('In deze bladmuziek staan geen noten.');
  const tweebalk = p => !!q(p, 'attributes > staves') && +tx(p, 'attributes > staves') >= 2;
  const pn = delen.filter(p => /piano|klavier|keyboard/i.test(namen[p.getAttribute('id')]));
  const dub = delen.filter(tweebalk);
  if (dub.length) delen = [dub.find(p => pn.includes(p)) || dub[0]]; else if (pn.length) delen = pn.slice(0, 2); else delen = delen.length === 2 ? delen : delen.slice(0, 2);
  // volgorde van maten (herhalingen) uit het eerste deel
  const m0 = kind(delen[0], 'measure'), orde = []; let beg = 0, ronde = 1, i = 0, bew = 0;
  const volta = []; { let cur = null; m0.forEach((m, k) => { for (const e of m.querySelectorAll('ending')) if (e.getAttribute('type') === 'start') cur = (e.getAttribute('number') || '1').split(/[ ,]+/).map(Number); volta[k] = cur; for (const e of m.querySelectorAll('ending')) if (/stop|discontinue/.test(e.getAttribute('type'))) cur = null; }); }
  const gedaan = new Set();
  while (i < m0.length && bew++ < 5000) {
    const m = m0[i]; if (q(m, 'repeat[direction=forward]') && beg !== i) { beg = i; ronde = 1; }
    if (volta[i] && !volta[i].includes(ronde)) { i++; continue; }
    orde.push(i); const r = q(m, 'repeat[direction=backward]');
    if (r && !gedaan.has(i + ':' + ronde)) { const maal = +(r.getAttribute('times') || 2); if (ronde < maal) { gedaan.add(i + ':' + ronde); ronde++; i = beg; continue; } }
    if (r) { beg = i + 1; ronde = 1; if (volta[i + 1]) ronde = Math.max(...volta[i + 1]); } i++;
  }
  const noten = [], tempo = [], ts = []; let fifths = null, opmaat = 0, eind = 0;
  delen.forEach((deel, di) => {
    const ms = kind(deel, 'measure'); let div = 1, n = 4, d = 4, T = 0, trans = 0; const open = {};
    const attrs = []; { let a = 1, x = 4, y = 4, tr = 0; for (const m of ms) { a = +(tx(m, 'attributes > divisions') || a); x = +(tx(m, 'attributes > time > beats') || x); y = +(tx(m, 'attributes > time > beat-type') || y); const c = tx(m, 'attributes > transpose > chromatic'); if (c) tr = +c; attrs.push([a, x, y, tr]); } }
    const lens = ms.map((m, k) => { let p = 0, mx = 0; for (const e of m.children) { const du = +(tx(e, 'duration') || 0); if (e.nodeName === 'note') { if (!q(e, 'chord') && !q(e, 'grace')) p += du; } else if (e.nodeName === 'forward') p += du; else if (e.nodeName === 'backup') p -= du; mx = Math.max(mx, p); } return mx * Q / attrs[k][0]; });
    let vorigeTs = '';
    orde.forEach((mi, oi) => {
      const m = ms[mi]; if (!m) return; [div, n, d, trans] = attrs[mi]; const vol = Q * 4 * n / d, s = Q / div;
      let len = vol; if (lens[mi] < vol - .5 && (oi === 0 || m.getAttribute('implicit') === 'yes')) len = lens[mi] || vol; if (lens[mi] > vol + .5) len = lens[mi];
      if (di === 0) {
        const f = tx(m, 'attributes > key > fifths'); if (f != null && fifths === null) fifths = +f;
        if (oi === 0 && len < vol) opmaat = len; const key = len === vol || oi === 0 ? n + '/' + d : null;
        if (key && key !== vorigeTs) { ts.push({ t: Math.round(T), n, d }); vorigeTs = key; }
        else if (!key) { const e = Math.round(len / (Q / 4)); ts.push({ t: Math.round(T), n: e, d: 16 }); vorigeTs = ''; }
      }
      let p = 0, laatst = 0;
      for (const e of m.children) {
        const du = +(tx(e, 'duration') || 0) * s;
        if (e.nodeName === 'backup') p -= du; else if (e.nodeName === 'forward') p += du;
        else if (e.nodeName === 'direction' || e.nodeName === 'sound') { const sn = e.nodeName === 'sound' ? e : q(e, 'sound[tempo]'); let bp = sn && +sn.getAttribute('tempo'); if (!bp && q(e, 'per-minute')) { const bu = tx(e, 'beat-unit'), dot = q(e, 'beat-unit-dot') ? 1.5 : 1; bp = parseFloat(tx(e, 'per-minute')) * ({ half: 2, eighth: .5, '16th': .25, whole: 4 }[bu] || 1) * dot; } if (bp && di === 0) tempo.push({ t: Math.round(T + p), bpm: bp }); }
        else if (e.nodeName === 'note') {
          if (q(e, 'grace') || q(e, 'cue')) continue;
          const at = q(e, 'chord') ? laatst : p; if (!q(e, 'chord')) { laatst = p; p += du; }
          if (q(e, 'rest') || q(e, 'unpitched')) continue;
          const stp = tx(e, 'pitch > step'), alt = Math.round(+(tx(e, 'pitch > alter') || 0)), oc = +tx(e, 'pitch > octave');
          const pi = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[stp] + alt + 12 * (oc + 1) + trans, staf = +(tx(e, 'staff') || 1);
          const h = dub.length ? (staf > 1 ? 1 : 0) : di, k = h + ':' + (tx(e, 'voice') || 1) + ':' + pi, stop = q(e, 'tie[type=stop]'), st = q(e, 'tie[type=start]');
          const fi = parseInt(tx(e, 'technical > fingering')) || 0; let no;
          if (stop && open[k] && Math.abs(open[k].t + open[k].d - (T + at)) < 1) { no = open[k]; no.d += du; }
          else { no = { t: T + at, d: du, p: pi, h, v: .7, st: +(tx(e, 'voice') || 1), tpc: trans ? undefined : { F: -1, C: 0, G: 1, D: 2, A: 3, E: 4, B: 5 }[stp] + 7 * alt }; if (fi > 0 && fi < 6) { no.f = fi; no.vast = 1; } if (pi >= 21 && pi <= 108) noten.push(no); }
          if (st) open[k] = no; else delete open[k];
        }
      }
      T += len;
    }); eind = Math.max(eind, T);
  });
  for (const x of noten) { x.t = Math.round(x.t); x.d = Math.max(1, Math.round(x.d)); }
  if (!noten.length) throw Error('In deze bladmuziek staan geen noten.');
  if (!tempo.length || tempo[0].t > 0) tempo.unshift({ t: 0, bpm: tempo[0]?.bpm || 96 });
  return { titel: tx(root, 'work > work-title') || tx(root, 'movement-title') || '', maker: tx(root, 'identification > creator[type=composer]') || '', ts: ts.length ? ts : [{ t: 0, n: 4, d: 4 }], fifths: fifths ?? 0, tempo, noten: ontdubbel(noten), eind: Math.round(eind), opmaat: opmaat ? Math.round(opmaat) : 0, eenHand: !dub.length && delen.length === 1 };
}
function ontdubbel(noten) {            // dezelfde toets tegelijk, of nog ingedrukt bij een nieuwe aanslag
  const uit = [], laatst = {};
  for (const n of [...noten].sort((a, b) => a.t - b.t || b.d - a.d)) {
    const l = laatst[n.p]; if (l) { if (n.t - l.t < 2) { l.d = Math.max(l.d, n.d); continue; } if (l.t + l.d > n.t) l.d = Math.max(1, n.t - l.t); }
    laatst[n.p] = n; uit.push(n);
  } return uit.sort((a, b) => a.t - b.t || a.p - b.p);
}

/* ---------- handen verdelen ---------- */
const HP = [2.4, .6, .055, 1.9, .29, .56, .51, 1.1, 5];   // afgesteld op echte pianopartituren
function verdeelHanden(noten) {
  const gs = groep(noten); if (!gs.length) return; let vor = null;
  // per aanslag: hoeveel van de laagste noten links gespeeld worden; hand onthoudt haar plek
  const kost = (ns, pl) => { if (!ns.length) return 0; const w = ns[ns.length - 1].p - ns[0].p; return (w > 12 ? (w - 12) * HP[0] : w > 9 ? (w - 9) * HP[1] : 0) + (ns.length > 5 ? 50 : 0) + Math.max(0, ns.length - 4) * 2; };
  const baan = [];
  gs.forEach((g, i) => {
    const nu = []; for (let k = 0; k <= g.n.length; k++) {
      const L = g.n.slice(0, k), R = g.n.slice(k), mid = a => (a[0].p + a[a.length - 1].p) / 2;
      let c = kost(L) + kost(R); if (L.length) { const m = mid(L); c += Math.max(0, m - 55) * HP[2]; if (m > 67) c += (m - 67) * HP[3]; } if (R.length) { const m = mid(R); c += Math.max(0, 60 - m) * HP[4]; if (m < 50) c += (50 - m) * HP[3]; }
      const op = { c: 1e9, van: 0, l: 0, r: 0, lt: -1e4, rt: -1e4, le: -1e4, re: -1e4 };
      const eval1 = (v, vi) => {
        let x = c + v.c; const stap = (ns, h, pt) => { if (!ns.length || h < 0) return 0; const dt = g.t - pt, f = dt > 192 ? .25 : dt > 72 ? .6 : 1, a = Math.abs(mid(ns) - h); return f * Math.min(12, a * HP[5] + Math.max(0, a - 7) * HP[6]); };
        x += stap(L, v.l, v.lt) + stap(R, v.r, v.rt);
        if (L.length && R.length) { if (v.l > 0 && R[0].p < v.l) x += 2; if (v.r > 0 && L[L.length - 1].p > v.r) x += 2; }
        // een noot die nog klinkt houdt de hand vast
        if (L.length && v.lh && g.t < v.le - 6) { const w = Math.max(L[L.length - 1].p, v.lh[1]) - Math.min(L[0].p, v.lh[0]); if (w > 13) x += Math.min(12, (w - 13) * HP[7]); }
        if (R.length && v.rh && g.t < v.re - 6) { const w = Math.max(R[R.length - 1].p, v.rh[1]) - Math.min(R[0].p, v.rh[0]); if (w > 13) x += Math.min(12, (w - 13) * HP[7]); }
        if (L.length && !R.length && v.r > 0 && L[0].p > v.r - 2) x += HP[8]; if (R.length && !L.length && v.l > 0 && R[0].p < v.l + 2) x += HP[8];
        if (x < op.c) { op.c = x; op.van = vi; op.v = v; }
      };
      if (vor) vor.forEach(eval1); else eval1({ c: 0, l: -1, r: -1 }, 0);
      const v = op.v, eindV = a => Math.max(...a.map(n => n.t + n.d));
      nu.push({ c: op.c, van: op.van, l: L.length ? mid(L) : v.l, r: R.length ? mid(R) : v.r, lt: L.length ? g.t : v.lt, rt: R.length ? g.t : v.rt, lh: L.length ? [L[0].p, L[L.length - 1].p] : v.lh, rh: R.length ? [R[0].p, R[R.length - 1].p] : v.rh, le: L.length ? eindV(L) : v.le, re: R.length ? eindV(R) : v.re });
    }
    baan.push(nu); vor = nu;
  });
  let k = vor.reduce((b, x, i) => x.c < vor[b].c ? i : b, 0);
  for (let i = gs.length - 1; i >= 0; i--) { gs[i].n.forEach((n, j) => n.h = j < k ? 1 : 0); k = baan[i][k].van; }
}

/* ---------- vingerzetting ---------- */
// Dynamisch programma: per aanslag alle vingercombinaties, kosten voor rek, onderzetten, verschuiven en zwarte toetsen.
const COMB = [[], [], [], [], [], []]; for (let m = 1; m < 32; m++) { const c = [1, 2, 3, 4, 5].filter(f => m >> (f - 1) & 1); COMB[c.length].push(c); }
// prettige en uiterste afstand (witte toetsen) tussen vingerparen
const REK = { 12: [.5, 3, 5], 13: [1, 4, 6.5], 14: [2, 5, 7.5], 15: [3, 7, 9], 23: [.5, 1.5, 3], 24: [1, 2.5, 4], 25: [2, 4, 6], 34: [.5, 1.5, 2.5], 35: [1, 2.5, 4], 45: [.5, 1.5, 2.5] };
const rekKost = (a, b, dx, ideaal = .22) => { const [lo, hi, mx] = REK[a * 10 + b], id = b - a; return (dx < lo ? (lo - dx) * 2.5 : dx > hi ? (dx - hi) * 1.6 : 0) + (dx > mx ? (dx - mx) * 9 : 0) + Math.abs(dx - id) * ideaal; };
// Een greep die geen hand in een keer haalt, speel je als twee of meer grepen vlak na elkaar: zo min mogelijk, gesplitst bij de grootste sprong
const GREEP = 9.6;
function breek(ns) {
  const l = [...ns].sort((a, b) => a.p - b.p), n = l.length, past = (a, b) => plek(l[b].p) - plek(l[a].p) <= GREEP, best = [[0, 0, -1]];
  for (let b = 0; b < n; b++) for (let a = b; a >= 0 && past(a, b); a--) { const q = [best[a][0] + 1, best[a][1] + (a ? l[a].p - l[a - 1].p : 0), a], o = best[b + 1]; if (!o || q[0] < o[0] || q[0] === o[0] && q[1] > o[1]) best[b + 1] = q; }
  const uit = []; for (let b = n; b > 0; b = best[b][2]) uit.unshift(l.slice(best[b][2], b)); return uit;
}
function vingers(noten, hand, grootte = 1) {
  const gs = groep(noten.filter(n => n.h === hand)).flatMap(g => breek(g.n).map((n, i) => ({ t: g.t, n, los: i > 0 }))), sg = hand ? -1 : 1; if (!gs.length) return;
  const st = gs.map(g => { let ns = g.n.map(n => ({ n, x: sg * plek(n.p) / grootte, z: isZwart(n.p) })).sort((a, b) => a.x - b.x); const rest = ns.length > 5 ? ns.splice(4, ns.length - 5) : [];
    rest.forEach(r => r.n.f = 0);
    const ops = COMB[ns.length].map(c => { let k = 0; c.forEach((f, i) => { const o = ns[i]; if (o.z) k += f === 1 ? 1.6 : f === 5 ? .8 : 0; if (ns.length === 1) k += [0, 0, 0, 0, .15, .16][f]; if (o.n.vast && o.n.f !== f) k += 60; for (let j = 0; j < i; j++) k += rekKost(c[j], f, o.x - ns[j].x, .5) * 1.7; }); const pos = c.reduce((s, f, i) => s + ns[i].x - (f - 1), 0) / c.length; return { c, k, pos }; });
    return { t: g.t, los: g.los, ns, ops, eind: Math.max(...ns.map(o => o.n.t + o.n.d)) }; });
  let vor = st[0].ops.map(o => o.k); const terug = [null];
  for (let i = 1; i < st.length; i++) {
    const A = st[i - 1], B = st[i], gat = B.t - A.eind, los = B.los || gat > 40 ? .3 : gat > 14 ? .6 : 1, nu = [], tb = [];
    B.ops.forEach((b, bi) => {
      let best = 1e9, wie = 0;
      A.ops.forEach((a, ai) => {
        let k = vor[ai] + b.k; if (k >= best) return;
        k += Math.min(7, Math.abs(b.pos - a.pos)) * .62 * los + (Math.abs(b.pos - a.pos) > .8 ? .35 : 0) * los;
        for (let x = 0; x < a.c.length; x++) for (let y = 0; y < b.c.length; y++) {
          const f = a.c[x], g = b.c[y], P = A.ns[x], N = B.ns[y], dx = N.x - P.x;
          if (P.n.p === N.n.p) { k += f === g ? 0 : 1.1; continue; }
          if (f === g) { k += (A.ns.length > 1 && B.ns.length > 1 ? .7 : 2.6 + (P.z && !N.z && Math.abs(dx) < 1 ? -1 : 0)) * los; continue; }
          if (a.c.length > 1 && b.c.length > 1) continue;
          const op = g > f; // hogere vinger
          if (op ? dx > 0 : dx < 0) { k += Math.min(3.2, (op ? rekKost(f, g, dx) : rekKost(g, f, -dx)) * .8) * los; }
          else if (g === 1 && dx > 0) k += ([0, 0, 2, 1.2, 1.22, 5][f] + (N.z ? 2.2 : 0) + (P.z ? -.35 : 0) + Math.max(0, dx - 1.5) * 1.5) * los;       // duim onderdoor
          else if (f === 1 && dx < 0) k += ([0, 0, 2, 1.2, 1.22, 5][g] + (P.z ? 2.2 : 0) + (N.z ? -.35 : 0) + Math.max(0, -dx - 1.5) * 1.5) * los;     // over de duim heen
          else k += (6 + Math.min(3, Math.abs(dx))) * los;                                                                                                          // vingers kruisen
        }
        if (k < best) { best = k; wie = ai; }
      });
      nu.push(best); tb.push(wie);
    });
    vor = nu; terug.push(tb);
  }
  let w = vor.indexOf(Math.min(...vor));
  for (let i = st.length - 1; i >= 0; i--) { const c = st[i].ops[w].c; st[i].ns.forEach((o, j) => { if (!o.n.vast) o.n.f = c[j]; }); if (i) w = terug[i][w]; }
}

/* ---------- toonsoort en spelling ---------- */
function toonsoort(noten) {
  const D = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], M = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17], h = Array(12).fill(0);
  for (const n of noten) h[n.p % 12] += Math.min(n.d, 96) + 6; const cor = (a, r) => { const ma = 3.48, mh = h.reduce((x, y) => x + y) / 12; let s = 0, x = 0, y = 0; for (let i = 0; i < 12; i++) { const p = a[i] - ma, q = h[(i + r) % 12] - mh; s += p * q; x += p * p; y += q * q; } return s / Math.sqrt(x * y || 1); };
  let b = -9, f = 0; for (let r = 0; r < 12; r++) for (const [a, o] of [[D, 0], [M, -3]]) { const c = cor(a, r); if (c > b) { b = c; f = (r * 7 % 12) + o; while (f > 6) f -= 12; while (f < -6) f += 12; } } return f;
}
const spel = (p, fifths) => { let t = (p % 12) * 7 % 12; while (t < fifths - 3) t += 12; while (t > fifths + 8) t -= 12; return t; };
const STAP = 'FCGDAEB', tpcNaam = t => { const i = t + 1, l = STAP[((i % 7) + 7) % 7], a = Math.floor(i / 7); return { l, a }; };

/* ---------- maat en puls zoeken in een opname ---------- */
// in: noten met s (seconde), e (eind). uit: lied met tikken en een tempo per tel
function vindMaat(ns, wens = {}) {
  ns = ns.filter(n => n.e > n.s).sort((a, b) => a.s - b.s); if (!ns.length) throw Error('Ik hoor geen pianonoten in deze opname.');
  const FPS = 100, nul = ns[0].s, dur = ns[ns.length - 1].s - nul, L = Math.ceil(dur * FPS) + 200, on = new Float32Array(L);
  for (const n of ns) { const i = Math.round((n.s - nul) * FPS) + 50, w = (n.v || .6) * (n.p < 48 ? 2.2 : n.p < 55 ? 1.6 : 1) * (1 + Math.min(1, n.e - n.s) * .6); for (let k = -3; k <= 3; k++) if (i + k >= 0 && i + k < L) on[i + k] += w * Math.exp(-k * k / 3); }
  for (let i = 0; i < L; i++) on[i] = Math.sqrt(on[i]);
  const ac = lag => { let s = 0; const a = Math.floor(lag), f = lag - a; for (let i = 0; i + a + 1 < L; i++) s += on[i] * (on[i + a] * (1 - f) + on[i + a + 1] * f); return s / (L - lag); };
  let per = 60, b = -1; const sc = {};
  if (wens.bpm) per = 6000 / wens.bpm; else for (let bpm = 50; bpm <= 180; bpm += 1) { const l = 6000 / bpm; const s = (ac(l) + .5 * ac(2 * l) + .25 * ac(4 * l) + .3 * ac(l / 2)) * Math.exp(-.5 * ((Math.log2(bpm / 96) / .7) ** 2)); if (s > b) { b = s; per = l; } }
  // Ellis: beste reeks tellen
  const D = new Float32Array(L), P = new Int32Array(L).fill(-1), mx = Math.max(...on) || 1, str = 100;
  for (let i = 0; i < L; i++) { let be = 0, wi = -1; for (let j = Math.max(0, Math.round(i - per * 1.6)); j <= i - per * .6; j++) { const x = D[j] - str * .02 * (Math.log((i - j) / per) ** 2) * 14; if (x > be) { be = x; wi = j; } } D[i] = on[i] / mx + be; P[i] = wi; }
  let e = L - 1; for (let i = Math.max(0, L - Math.round(per * 2.2)); i < L; i++) if (D[i] > D[e]) e = i; let tel = []; for (; e >= 0; e = P[e]) tel.unshift((e - 50) / FPS + nul);
  // ligt de tel misschien precies tussen de tellen in? dan een halve tel schuiven
  { const gew = l => { let s = 0, j = 0; for (const n of ns) { while (j + 1 < l.length && Math.abs(l[j + 1] - n.s) <= Math.abs(l[j] - n.s)) j++; if (Math.abs(l[j] - n.s) < .06) s += (n.p < 48 ? 3 : n.p < 55 ? 2 : .8) * (.4 + Math.min(1.5, (n.e - n.s) * 100 / per)); } return s / l.length; }; const half = tel.slice(0, -1).map((t, i) => (t + tel[i + 1]) / 2); if (half.length > 4 && gew(half) > gew(tel) * 1.05) tel = half; }
  // tel precies op aanslagen leggen
  tel = tel.map(t => { let s = 0, w = 0; for (const n of ns) { const x = n.s - t; if (x > .06) break; if (Math.abs(x) < .05) { s += x; w++; } } return w ? t + s / w : t; });
  while (tel[0] > ns[0].s + .04) tel.unshift(tel[0] - (tel[1] - tel[0] || per / FPS)); const laatste = Math.max(...ns.map(n => n.e)); while (tel[tel.length - 1] < laatste + .01) tel.push(tel[tel.length - 1] + Math.max(.2, tel[tel.length - 1] - tel[tel.length - 2] || per / FPS));
  for (let i = 1; i < tel.length; i++) if (tel[i] <= tel[i - 1]) tel[i] = tel[i - 1] + .01;
  // kleine schommelingen gladstrijken, zonder uit de pas te raken
  { const g = tel.slice(); for (let i = 2; i < tel.length - 2; i++) g[i] = (tel[i - 1] + 2 * tel[i] + tel[i + 1]) / 4; if (g.every((t, i) => Math.abs(t - tel[i]) < .09)) tel = g; }
  // raster per tel: zestienden of triolen
  const uit = []; let j = 0; const beat = s => { while (j > 0 && tel[j] > s) j--; while (j + 1 < tel.length - 1 && tel[j + 1] <= s) j++; return j + (s - tel[j]) / (tel[j + 1] - tel[j]); };
  const bak = {}; for (const n of ns) { n.b = beat(n.s); n.be = beat(n.e); (bak[Math.floor(n.b + .1)] ??= []).push(n); }
  for (const k in bak) { const f = bak[k], fout = d => f.reduce((s, n) => s + Math.abs((n.b - k) * d - Math.round((n.b - k) * d)) / d, 0) / f.length; const f4 = fout(4), f3 = fout(3), f2 = fout(2), dl = (f3 < f4 * .5 && f3 < .05 && f.some(n => { const x = n.b - k; return x > .2 && x < .8; })) ? 3 : f2 < .045 ? 2 : 4; for (const n of f) n.q = Math.round((+k + Math.round((n.b - k) * dl) / dl) * Q); }
  // eerste tel van de maat: zware bas en akkoorden
  const kr = {}; for (const n of ns) if (n.q % Q === 0) { const i = n.q / Q; kr[i] = (kr[i] || 0) + (n.p < 52 ? 2.2 : n.p < 60 ? 1.2 : .5) + Math.min(1.5, (n.be - n.b) * .35); }
  const N = tel.length, K = Array.from({ length: N }, (_, i) => kr[i] || 0), gK = K.reduce((a, b) => a + b, 0) / N, bas = Array.from({ length: N }, () => new Float32Array(12)); for (const n of ns) { const i = Math.floor(n.q / Q); if (i >= 0 && i < N) bas[i][n.p % 12] += (n.p < 60 ? 1.5 : 1) * Math.min(1, n.be - n.b + .2); }
  const vk = K.reduce((a, b) => a + (b - gK) ** 2, 0) / N || 1, zelf = l => { let s = 0, c = 0, h = 0; for (let i = 0; i + l < N; i++) { s += (K[i] - gK) * (K[i + l] - gK); let d = 0, a = 0, b = 0; for (let k = 0; k < 12; k++) { d += bas[i][k] * bas[i + l][k]; a += bas[i][k] ** 2; b += bas[i + l][k] ** 2; } if (a && b) h += d / Math.sqrt(a * b); c++; } return c ? s / c / vk + h / c * .8 : 0; };
  let maat = wens.maat || (N > 14 && (zelf(3) + zelf(6)) > (zelf(4) + zelf(8) + .3 * zelf(2)) / 2.3 * 2 + .06 ? 3 : 4), fase = 0, bs = -1;
  for (let f = 0; f < maat; f++) { let s = 0, c = 0; for (let i = f; i < N; i += maat) { s += K[i]; if (i && bas[i - 1]) { let d = 0, a = 0, b = 0; for (let k = 0; k < 12; k++) { d += bas[i][k] * bas[i - 1][k]; a += bas[i][k] ** 2; b += bas[i - 1][k] ** 2; } if (a && b) s += (1 - d / Math.sqrt(a * b)) * gK * .6; } c++; } s /= c || 1; if (s > bs) { bs = s; fase = f; } }
  const eerste = Math.min(...ns.map(n => n.q)), sch = (maat - fase) % maat * Q, terug = Math.floor((eerste + sch) / (maat * Q)) * maat * Q;
  const naar = q => q + sch - terug;
  const noten = ns.map(n => { let d = Math.max(12, Math.round((n.be - n.b) * 4) * 12); return { t: naar(n.q), d, p: n.p, v: n.v || .7, h: n.h }; });
  const tempo = []; for (let i = 0; i + 1 < N; i++) { const t = naar(i * Q); if (t < 0) continue; tempo.push({ t, bpm: 60 / Math.max(.05, tel[i + 1] - tel[i]) }); }
  if (!tempo.length || tempo[0].t > 0) tempo.unshift({ t: 0, bpm: tempo[0]?.bpm || 90 });
  return { ts: [{ t: 0, n: maat, d: 4 }], tempo, noten: ontdubbel(noten), tel, nul: { s: tel[Math.max(0, Math.ceil(-naar(0) / Q))], t: naar(Math.max(0, Math.ceil(-naar(0) / Q)) * Q) } };
}

/* ---------- van MIDI-sporen naar lied ---------- */
function opRaster(noten) {             // rechttrekken op 32sten of triolen, per kwart
  const bak = {}; for (const n of noten) (bak[Math.floor((n.t + 2) / Q)] ??= []).push(n); let fout = 0;
  for (const k in bak) { const b = +k * Q, f = bak[k], er = r => f.reduce((s, n) => s + Math.abs((n.t - b) - Math.round((n.t - b) / r) * r), 0) / f.length; const e12 = er(12), e16 = er(16), e8 = er(8), e6 = er(6); let r = 12; if (e12 > 1.2) { if (e16 < e12 * .6 && e16 < 2) r = 16; else if (e6 < .7 && e6 < e8) r = 6; else if (e8 < .8) r = 8; } fout += Math.min(e12, e16, 6) * f.length; for (const n of f) { const e = n.t + n.d; n.t = b + Math.round((n.t - b) / r) * r; const rd = r === 16 || r === 8 ? 8 : 6; n.d = Math.max(r === 12 ? 6 : r, Math.round((e - n.t) / rd) * rd); } }
  return fout / noten.length;
}
function vanMidi(m, keuze) {           // keuze: per spoor 'R','L','auto','uit'
  let noten = [], auto = false; m.sporen.forEach((s, i) => { const k = keuze[i]; if (k === 'uit') return; for (const n of s.noten) noten.push({ ...n, h: k === 'L' ? 1 : 0 }); if (k === 'auto') auto = true; });
  if (!noten.length) throw Error('Kies minstens een spoor.');
  const proef = noten.map(n => ({ ...n })), fout = opRaster(proef); let lied;
  if (fout > 2.2 && noten.length > 24) {  // vrij ingespeeld: zelf de maat zoeken
    const kl = klok({ tempo: m.tempo.length ? m.tempo : [{ t: 0, bpm: 120 }] }); const l = vindMaat(noten.map(n => ({ s: kl.sec(n.t), e: kl.sec(n.t + n.d), p: n.p, v: n.v, h: n.h })));
    if (!auto) { const zoek = {}; for (const n of noten) (zoek[n.p] ??= []).push(n); const teller = {}; for (const n of l.noten) { const z = zoek[n.p]; const i = teller[n.p] = (teller[n.p] ?? -1) + 1; n.h = z[Math.min(i, z.length - 1)].h; } } lied = { ...l, fifths: m.fifths };
  } else { const lang = Math.min(...proef.map(n => n.t)); lied = { ts: m.ts.length ? m.ts : [{ t: 0, n: 4, d: 4 }], tempo: m.tempo.length ? m.tempo : [{ t: 0, bpm: 120 }], fifths: m.fifths, noten: ontdubbel(proef) }; const b = lied.ts[0], len = Q * 4 * b.n / b.d, weg = lied.ts.length === 1 ? Math.floor(lang / len) * len : 0; if (weg) { for (const n of lied.noten) n.t -= weg; const kl = lied.tempo.filter(e => e.t <= weg).pop() || lied.tempo[0]; lied.tempo = [{ t: 0, bpm: kl.bpm }, ...lied.tempo.filter(e => e.t > weg).map(e => ({ t: e.t - weg, bpm: e.bpm }))]; } }
  if (auto) verdeelHanden(lied.noten); return lied;
}
// haalt een hand een greep of sprong niet en is de andere hand vrij en dichtbij, dan neemt die het over, zoals een pianist het ook speelt
function neemOver(l, proef = false) {
  const k = klok(l), wissel = []; const G = [0, 1].map(h => groep(l.noten.filter(n => n.h === h)).map(g => ({ ...g, s: k.sec(g.t) })));
  const mid = ns => ns.reduce((s, n) => s + plek(n.p), 0) / ns.length, haast = (ns, s, x) => Math.max(0, Math.abs(mid(x.n) - mid(ns)) - 3) / Math.max(.01, Math.abs(x.s - s)); // witte toetsen per seconde
  for (const h of [0, 1]) G[h].forEach((g, i) => {
    if (g.n.some(n => n.vast)) return; const buur = [G[h][i - 1], G[h][i + 1]].filter(Boolean), d = breek(g.n); let deel = null;
    if (d.length === 2) deel = d[h]; else if (d.length === 1 && buur.length === 2 && buur.every(x => haast(g.n, g.s, x) > 45 && (h ? mid(x.n) < mid(g.n) : mid(x.n) > mid(g.n)))) deel = g.n; if (!deel) return;
    const dicht = G[1 - h].filter(x => Math.abs(x.s - g.s) < .6); if (dicht.some(x => Math.abs(x.s - g.s) < .1 || haast(deel, g.s, x) > 38)) return; wissel.push(...deel);
  });
  if (!proef) for (const n of wissel) { n.h = 1 - n.h; n.f = 0; n.st = undefined; } return wissel.length;
}
function voltooi(l) {                  // velden aanvullen en vingers uitrekenen
  l.noten = l.noten.filter(n => n.p >= 21 && n.p <= 108).sort((a, b) => a.t - b.t || a.p - b.p); if (l.fifths == null) l.fifths = toonsoort(l.noten); if (!l.ts.length || l.ts[0].t > 0) l.ts.unshift({ t: 0, n: l.ts[0]?.n || 4, d: l.ts[0]?.d || 4 }); if (!l.tempo.length || l.tempo[0].t > 0) l.tempo.unshift({ t: 0, bpm: l.tempo[0]?.bpm || 100 });
  l.eind = Math.max(l.eind || 0, ...l.noten.map(n => n.t + n.d)); if (l.ingebouwd) neemOver(l); vingers(l.noten, 0); vingers(l.noten, 1); return l;
}
// bij het openen: vingers uitrekenen als ze ontbreken, of als er grepen in staan die een hand niet in een keer haalt
function klaarzetten(l) {
  if (l.nagekeken) return l; Object.defineProperty(l, 'nagekeken', { value: true, configurable: true }); // niet opslaan
  const teWijd = () => [0, 1].some(h => groep(l.noten.filter(n => n.h === h)).some(g => breek(g.n).length > 1));
  if (!l.klaar && (l.ingebouwd || !l.noten.every(n => n.f)) || teWijd() || l.ingebouwd && neemOver(l, true)) return voltooi(l); l.eind = Math.max(l.eind || 0, ...l.noten.map(n => n.t + n.d)); return l;
}

/* ---------- makkelijker maken ---------- */
// niveau 0 = alles, 1 = makkelijk (melodie + een basnoot per tel of twee), 2 = alleen melodie
function maakMakkelijk(l, niveau) {
  if (!niveau) return l; const ms = maten(l), uit = { ...l, noten: [] }; const R = groep(l.noten.filter(n => n.h === 0)), G = groep(l.noten.filter(n => n.h === 1));
  let hou = 0, hp = 0; for (const g of R) { const n = g.n[g.n.length - 1]; if (g.t < hou - 6 && n.p < hp - 4) continue; uit.noten.push({ ...n, vast: n.vast }); hou = n.t + n.d; hp = n.p; }
  if (!R.length) for (const g of G) uit.noten.push({ ...g.n[g.n.length - 1] });
  if (niveau === 1) { for (const m of ms) { const stap = m.len >= 192 ? m.len / 2 : m.len; for (let t = m.t; t < m.t + m.len - 1; t += stap) { const g = G.find(x => x.t >= t - 1 && x.t < t + stap - 1); if (!g) continue; const n = g.n[0]; uit.noten.push({ ...n, d: Math.max(12, t + stap - g.t), vast: 0 }); } } }
  uit.noten = ontdubbel(uit.noten.map(n => ({ ...n, f: n.vast ? n.f : 0 }))); vingers(uit.noten, 0); vingers(uit.noten, 1); return uit;
}

/* ---------- notatie ---------- */
const DUUR = [[192, 'w', 0], [144, 'h', 1], [96, 'h', 0], [72, 'q', 1], [48, 'q', 0], [36, '8', 1], [24, '8', 0], [18, '16', 1], [12, '16', 0], [9, '32', 1], [6, '32', 0], [32, 'q', 0, 3], [16, '8', 0, 3], [8, '16', 0, 3]];
const duurVan = d => DUUR.find(x => x[0] === d);
// verdeel een lengte in schrijfbare noten, met de tellen zichtbaar
function splits(pos, len, m, tri) {
  const uit = [], tel = m.d === 8 && m.n % 3 === 0 ? 72 : m.d === 8 && m.n > 4 ? 24 : Q * 4 / m.d; let guard = 0;
  while (len > 0 && guard++ < 40) {
    const inT = pos % tel; let kies = 0;
    if (tri(pos)) { const over = Q - pos % Q; for (const d of [48, 32, 16, 8]) if (d <= len && d <= over && (d !== 48 || pos % 48 === 0)) { kies = d; break; } if (!kies) kies = Math.min(len, over); }
    else for (const [d, , , tr] of DUUR) {
      if (tr || d > len) continue; const e = pos + d;
      if (inT === 0) { if (d > tel && tri(pos + tel)) continue; if (tel === 72 && d % 72 && d > 72) continue; if (tel === 72 && d === 48 && len !== 48 && len < 72) { } if (m.n === 4 && m.d === 4) { if (d === 144 && pos !== 0 && pos !== 48) continue; if (d === 96 && pos === 48 && len > 96) continue; if (d === 72 && pos === 48 && len !== 72) continue; } if (d > tel && d % tel && !(tel === 48 && d === 72)) continue; if (e > m.len) continue; kies = d; break; }
      // van buiten de tel: niet over de tel heen, behalve gewone syncope
      if (Math.floor(pos / tel) === Math.floor((e - 1) / tel)) { if (d === 36 && inT !== 12) continue; if (d === 18 && inT % 24 !== 6) continue; if (tel === 72 && d === 36) continue; if (pos % Math.min(d === 36 ? 12 : d, 24) && d > 6 && d !== 36 && d !== 18 && !(d === 24 && inT === 12)) continue; kies = d; break; }
      if (tel === 48 && inT === 24 && (d === 48 || d === 72 && len === 72) && !tri(pos + 24) && !(m.len === 192 && pos < 96 && e > 96)) { kies = d; break; }
    }
    if (!kies) { const rest = tel - inT; kies = [48, 36, 24, 18, 12, 9, 6].find(d => d <= Math.min(len, rest)) || 0; } if (!kies) break;
    uit.push([pos, kies]); pos += kies; len -= kies;
  } return uit;
}
// uit: per maat twee balken, elk met een of twee stemmen van {t,d,noten:[noot,bind]} (leeg = rust)
function notatie(l) {
  const ms = maten(l), per = [0, 1].map(h => l.noten.filter(n => n.h === h));
  const uit = ms.map((m, i) => ({ ...m, i, balk: [[], []] }));
  per.forEach((ns, h) => {
    // tegelijk begonnen noten delen een stem; wie langer doorklinkt dan de volgende aanslag krijgt een eigen stem
    let a = 0; const doel = ns.map(n => ({ n, s: Math.round(n.t / 2) * 2 === n.t ? n.t : Math.round(n.t), e: Math.round(n.t + n.d) }));
    for (const m of uit) {
      const e = m.t + m.len; while (a < doel.length && doel[a].e <= m.t && doel[a].s < m.t - 960) a++; const hier = []; for (let i = a; i < doel.length && doel[i].s < e; i++) if (doel[i].e > m.t + 2) hier.push(doel[i]);
      const ongeveer = [...new Set(hier.map(x => Math.max(m.t, x.s)))].sort((x, y) => x - y), triTel = new Set(); for (const x of hier) for (const v of [x.s]) if (v >= m.t) { const r = (v - m.t) % 48; if (r % 6 && r % 16 === 0 || r === 8 || r === 40) triTel.add(Math.floor((v - m.t) / 48)); }
      const tri = p => triTel.has(Math.floor(p / 48)), af = (v) => { const r = v - m.t, k = Math.floor(r / 48), g = triTel.has(k) ? 8 : 6; return m.t + Math.round(r / g) * g; };
      const st = hier.map(x => { const s = Math.max(m.t, x.s), vlg = ongeveer.find(v => v > s) ?? e; let z = Math.min(e, x.e); const echt = x.e; if (Math.abs(z - vlg) < 14 || (z < vlg && (vlg - z <= Math.max(12, (vlg - s) * .5)) )) z = vlg; z = af(z); return { n: x.n, s: af(s), z: Math.max(z, af(s) + (tri(s - m.t) ? 8 : 6)), van: x.s < m.t, tot: echt > e + 5, vlg }; });
      let stem = [st, []]; const over = st.some(x => x.z > x.vlg + 3);
      if (over) {
        const xml = st.every(x => x.n.st) && new Set(st.map(x => x.n.st)).size > 1; let v1 = [], v2 = [];
        if (xml) { const sts = [...new Set(st.map(x => x.n.st))].sort((p, q) => p - q); for (const x of st) (x.n.st === sts[0] ? v1 : v2).push(x); }
        else { const lang = st.filter(x => x.z > x.vlg + 3), kort = st.filter(x => !(x.z > x.vlg + 3)); const g = z => z.reduce((s, x) => s + x.n.p, 0) / (z.length || 1); if (g(lang) >= g(kort)) { v1 = lang; v2 = kort; } else { v1 = kort; v2 = lang; } }
        stem = [v1, v2];
      }
      m.balk[h] = stem.filter((v, i) => i === 0 || v.length).map(v => {
        const gr = {}; for (const x of v) (gr[x.s] ??= []).push(x); const ks = Object.keys(gr).map(Number).sort((p, q) => p - q), r = []; let p = m.t; const rust = (van, tot) => { for (const [q, d] of splits(van - m.t, tot - van, m, tri)) r.push({ t: m.t + q, d, noten: [] }); };
        ks.forEach((s, i) => { if (s < p) return; if (s > p) rust(p, s); const nx = ks[i + 1] ?? e, z = Math.min(nx, Math.max(...gr[s].map(x => x.z))); const de = splits(s - m.t, z - s, m, tri); de.forEach(([q, d], j) => r.push({ t: m.t + q, d, noten: gr[s].map(x => ({ n: x.n, van: j > 0 || x.van, tot: j < de.length - 1 || x.tot })).sort((a, b) => a.n.p - b.n.p) })); p = de.length ? m.t + de[de.length - 1][0] + de[de.length - 1][1] : z; });
        if (p < e) { if (p === m.t) r.push({ t: m.t, d: m.len, noten: [], heel: true }); else rust(p, e); } return r;
      });
    }
  }); return uit;
}
/* ---------- akkoordnamen en leerstappen ---------- */
const AK = [['', [0, 4, 7]], ['m', [0, 3, 7]], ['7', [0, 4, 7, 10]], ['m7', [0, 3, 7, 10]], ['maj7', [0, 4, 7, 11]], ['dim', [0, 3, 6]]];
function akkoorden(l) {
  const uit = []; let vor = ''; for (const m of maten(l)) { const st = m.len >= 192 ? m.len / 2 : m.len; const eis = (a, b) => { const w = new Float32Array(12); let som = 0, bas = null, n0 = 0; for (const n of l.noten) { if (n.t >= b) break; const d = Math.min(b, n.t + n.d) - Math.max(a, n.t); if (d <= 3) continue; const g = Math.sqrt(d) * (n.h ? 2 : 1); w[n.p % 12] += g; som += g; n0++; if (n.t <= a + 24 && (!bas || n.p < bas)) bas = n.p; } if (n0 < 3) return null; let be = null; for (let r = 0; r < 12; r++) AK.forEach(([naam, iv], k) => { const zit = iv.reduce((s, i) => s + w[(r + i) % 12], 0), mist = iv.filter(i => !w[(r + i) % 12]).length; let sc = zit - (som - zit) * .9 - mist * som * .17 - (k === 2 ? som * .03 : k > 2 ? som * .16 : 0) + (bas != null && bas % 12 === r ? som * .14 : 0); if (!be || sc > be.sc) be = { sc, r, naam, zit: zit / som, mist }; }); return be.zit > .72 && be.mist < 2 ? be : null; };
    let heel = null; if (st < m.len) { const z = eis(m.t, m.t + m.len), x = eis(m.t, m.t + st), y = eis(m.t + st, m.t + m.len); heel = z && z.zit > .8 || !x && !y ? [[m.t, z]] : x && y && x.r === y.r && x.naam === y.naam ? [[m.t, x]] : [[m.t, x], [m.t + st, y]]; } else heel = [[m.t, eis(m.t, m.t + m.len)]];
    for (const [t, x] of heel) { if (!x) continue; const q = tpcNaam(spel(x.r, l.fifths || 0)), nm = q.l + (q.a > 0 ? '♯' : q.a < 0 ? '♭' : '') + x.naam; if (nm !== vor) uit.push({ t, nm }); vor = nm; } }
  return uit;
}
function stappen(l) { // stuk in delen: eerst rechts, dan links, dan samen, daarna het geheel
  const n = maten(l).length, g = n <= 6 ? n : 4, uit = [], twee = l.noten.some(x => x.h === 0) && l.noten.some(x => x.h === 1), ms = maten(l); const gezien = new Map(), vorm = (a, b) => l.noten.filter(x => x.t >= ms[a].t && x.t < ms[b].t + ms[b].len).map(x => (x.t - ms[a].t) + '.' + x.p).join(); for (let a = 0; a < n; a += g) { let b = Math.min(n, a + g) - 1; if (n - b - 1 > 0 && n - b - 1 < g / 2) b = n - 1; const vm = vorm(a, b); if (gezien.has(vm)) { uit.forEach(x => { if (x.a === gezien.get(vm)) (x.ook ??= []).push([a, b]); }); if (b === n - 1) break; continue; } gezien.set(vm, a); const heeft = h => l.noten.some(x => x.h === h && x.t >= ms[a].t && x.t < ms[b].t + ms[b].len), bereik = a === b ? `Maat ${a + 1}` : `Maat ${a + 1} tot ${b + 1}`; if (twee) { if (heeft(0)) uit.push({ id: a + 'r', a, b, hand: 0, modus: 'wacht', snel: .7, t: bereik, u: 'rechterhand' }); if (heeft(1)) uit.push({ id: a + 'l', a, b, hand: 1, modus: 'wacht', snel: .7, t: bereik, u: 'linkerhand' }); } uit.push({ id: a + 's', a, b, hand: 2, modus: 'wacht', snel: .6, t: bereik, u: twee ? 'handen samen' : 'rustig' }); if (b === n - 1) break; }
  if (n > g) uit.push({ id: 'w', a: 0, b: n - 1, hand: 2, modus: 'wacht', snel: .7, t: 'Het hele stuk', u: 'in je eigen tempo' }); uit.push({ id: 'm', a: 0, b: n - 1, hand: 2, modus: 'mee', snel: .75, t: 'Het hele stuk', u: 'op tempo, 75%' }, { id: 'v', a: 0, b: n - 1, hand: 2, modus: 'mee', snel: 1, t: 'Het hele stuk', u: 'op tempo, 100%' }); return uit;
}
/* ---------- pedaal en voordracht ---------- */
// waar gaat het pedaal omlaag en omhoog: uit de partituur als die het zegt, anders op het gehoor: wisselen zodra de harmonie verandert
function pedaal(l) {
  if (l.ped?.length) return l.ped; const ns = [...l.noten].sort((a, b) => a.t - b.t), uit = []; if (!ns.length) return uit; let cur = null, i = 0; const strak = !!l.strak, grens = strak ? .55 : 1.7;
  const bots = (A, B) => { let k = 0; for (const a of A) for (const b of B) { const d = Math.abs(a.p - b.p), laag = Math.min(a.p, b.p), z = laag < 50 ? 1.6 : laag < 60 ? 1 : laag < 69 ? .6 : laag < 77 ? .28 : .1; if (d === 1) k += 1.5 * z; else if (d === 2) k += .8 * z; else if (d === 11 || d === 13) k += .5 * z; else if (d && (d % 12 === 1 || d % 12 === 11)) k += .3 * z; } return k; };
  const uniek = a => [...new Map(a.map(n => [n.p, n])).values()], sluit = t => { if (cur && t - cur.t > 8) { const droog = strak && cur.n.every(n => n.t + n.d >= t - 6); if (!droog) uit.push([cur.t, t]); } cur = null; };
  for (const m of maten(l)) { const tel = m.d === 8 && m.n % 3 === 0 ? 72 : m.d === 8 ? 24 * m.n : m.d === 2 ? 96 : 48; for (let t = m.t; t < m.t + m.len - 1; t += tel) {
    const e = Math.min(t + tel, m.t + m.len); while (i < ns.length && ns[i].t < t - 2) i++; const hier = []; for (let k = i; k < ns.length && ns[k].t < e - 2; k++) hier.push(ns[k]); const op = hier.filter(n => n.t < t + 6), bas = op.reduce((b, n) => !b || n.p < b.p ? n : b, null);
    if (!hier.length) { if (cur && t - cur.laatst >= m.len) sluit(t); continue; } const H = uniek(hier);
    if (cur) { const nb = bas && bas.p < 57 && bas.p <= cur.bas + 4 && (bas.p % 12 !== cur.bas % 12), los = bots(cur.n, H.filter(n => !cur.n.some(q => q.p === n.p))); if (nb || los > grens || t - cur.t >= m.len * (m.len < 150 ? 2 : 1) || (t === m.t && op.length && t - cur.t >= m.len / 2)) sluit(t); }
    if (!cur) { if (strak && bots(H, H) > 1.1) continue; if (bots(H, H) > 5) continue; cur = { t: op.length ? t : hier[0].t, n: H, bas: Math.min(...H.map(n => n.p)), laatst: t }; } else { cur.n = uniek([...cur.n, ...H]); cur.laatst = t; cur.bas = Math.min(cur.bas, ...H.map(n => n.p)); }
  } } sluit(Math.max(...ns.map(n => n.t + n.d)) + 24); return uit;
}
// melodie boven de begeleiding uit, tel een iets zwaarder, akkoorden een fractie gebroken: zo klinkt het als een mens
function voordracht(noten, l) {
  const vs = noten.map(n => n.v || .7).sort((a, b) => a - b), vm = vs[vs.length >> 1] || .7, ms = maten(l); let mi = 0, gem = 72; const wil = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); }; let i = 0;
  for (const g of groep(noten)) { while (mi + 1 < ms.length && ms[mi + 1].t <= g.t + 1) mi++; const m = ms[mi], q = g.t - m.t, R = g.n.filter(n => n.h === 0), top = R[R.length - 1], bas = g.n.find(n => n.h === 1); if (top) gem += (top.p - gem) * .12;
    g.n.forEach((n, k) => { let v = .6 * Math.pow((n.v || .7) / vm, .85); if (n === top) v += .1 + klem((n.p - gem) / 12, -1, 1) * .05; else if (n.h === 0) v -= .1; else if (n === bas) v += q < 2 ? .03 : -.07; else v -= .12; if (q < 2) v += .035; else if (q % 48 > 2) v -= .025; n.kv = klem(v + (wil(i) - .5) * .05, .16, 1); n.kt = (wil(i + 91) - .5) * .009 + (n === top ? 0 : g.n.length > 2 ? k * .0035 : .003); i++; }); }
}
const naamVan = (n, fifths) => { const q = tpcNaam(n.tpc ?? spel(n.p, fifths || 0)); return [q.l, q.a]; };
return { pedaal, voordracht, akkoorden, stappen, naamVan, Q, isZwart, plek, klem, groep, breek, klok, maten, leesMidi, schrijfMidi, leesXml, ontdubbel, verdeelHanden, vingers, toonsoort, spel, tpcNaam, vindMaat, vanMidi, voltooi, klaarzetten, maakMakkelijk, notatie, splits, duurVan, opRaster, HP };
})();
if (typeof module !== 'undefined') module.exports = Muziek;

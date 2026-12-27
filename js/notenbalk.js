// Notenbalk: tekent maat voor maat echte bladmuziek (VexFlow) in een strook die met de tijd meeschuift.
const Notenbalk = (() => {
const VF = Vex.Flow, KEY = { '-7': 'Cb', '-6': 'Gb', '-5': 'Db', '-4': 'Ab', '-3': 'Eb', '-2': 'Bb', '-1': 'F', 0: 'C', 1: 'G', 2: 'D', 3: 'A', 4: 'E', 5: 'B', 6: 'F#', 7: 'C#' };
const NS = 'http://www.w3.org/2000/svg', TEK = { 1: '#', 2: '##', '-1': 'b', '-2': 'bb', 0: 'n' };
return class {
  constructor(doos, opties = {}) { this.doos = doos; this.o = opties; this.strook = document.createElement('div'); this.strook.className = 'strook'; this.kop = document.createElement('div'); this.kop.className = 'sleutels'; doos.append(this.strook, this.kop); this.maten = []; this.el = new Map(); }
  zet(lied, opt) {
    Object.assign(this.o, opt); this.lied = lied; const f = this.fifths = Muziek.klem(lied.fifths || 0, -7, 7); this.strook.replaceChildren(); this.kop.replaceChildren(); this.el = new Map(); this.kleuren = new Map();
    if (!(this.pas || this.o.snel) || !this.data) { this.data = Muziek.notatie(lied); this.ak = this.o.akkoorden ? Muziek.akkoorden(lied) : []; } const bal = [0, 1].map(h => lied.noten.filter(n => n.h === h).map(n => n.p).sort((a, b) => a - b)), mid = a => a[a.length >> 1];
    this.sl = [bal[0].length && mid(bal[0]) < 53 ? 'bass' : 'treble', bal[1].length && mid(bal[1]) > 64 ? 'treble' : 'bass'];
    // hoogte: genoeg plek voor hulplijnen
    const lijn = (p, sl) => { const t = Muziek.tpcNaam(Muziek.spel(p, f)); const st = 'CDEFGAB'.indexOf(t.l) + 7 * (Math.floor((p - t.a) / 12) - 1); return sl === 'treble' ? st - 30 : st - 18; }; // stappen boven de onderste lijn (E4 / G2)
    const uiterst = (a, sl) => a.length ? [lijn(a[0], sl), lijn(a[a.length - 1], sl)] : [0, 8], [r0, r1] = uiterst(bal[0], this.sl[0]), [l0, l1] = uiterst(bal[1], this.sl[1]);
    const st = h => this.o.vingers ? Math.max(0, ...this.data.flatMap(m => m.balk[h].flat().map(e => e.noten.filter(q => q.n.f && !q.van).length))) * 11 + 6 : 4, vR = st(0), vL = st(1), boven = Math.max(r1 >= 4 && r0 >= 4 ? 13 : 28, (r1 - 8) * 5 + 10) + vR + (this.o.akkoorden ? this.akH || 15 : 0), tussen = Math.max(54, Math.max(0, -r0) * 5 + Math.max(0, l1 - 8) * 5 + 46), onder = Math.max(this.o.vingers ? 22 : 34, -l0 * 5 + 30) + vL + (this.o.pedaal ? 13 : 0); this.ped = this.o.pedaal ? Muziek.pedaal(lied) : [];
    this.yR = boven - 40; this.yL = boven + 40 + tussen - 40; this.H = boven + 80 + tussen + onder; this.schaal = this.o.wens ? this.o.wens / this.H : Muziek.klem(this.o.hoogte / this.H, Muziek.klem((this.o.max || 1e4) / this.H, .34, .46), 1.15);
    // op een klein scherm: geen vingercijfers die je niet kunt lezen (ze staan al op de balken), en akkoordnamen groot genoeg
    if (!this.pas) { this.pas = true; const v = this.o.vingers, s0 = this.schaal; this.akH = Math.max(15, 13 / Math.max(s0, .4)); if (v && s0 < .75) this.o.vingers = false; this.zet(lied, {}); this.o.vingers = v; this.pas = false; this.akH = 0; return; }
    this.akF = this.o.akkoorden ? this.akH * .86 : 13; const s = this.schaal; let x = 0; this.metVingers = this.o.vingers; this.maten = this.data.map((m, i) => { const pl = new Set(m.balk.flat(2).map(n => n.t)).size, acc = m.balk.flat(2).reduce((a, n) => a + n.noten.filter(q => Math.abs(this.teken(q.n) ?? 0)).length, 0), ts = i === 0 || m.n !== this.data[i - 1].n || m.d !== this.data[i - 1].d; const w = Math.max(74, 26 + pl * 31 + Math.min(40, acc * 5) + (ts ? 26 : 0)); const r = { ...m, x, w: w * s, ruw: w, ts }; x += w * s; return r; }); this.breed = x;
    this.strook.style.width = x + 'px'; this.doos.style.height = Math.ceil(this.H * s) + 'px';
    this.kopW = this.tekenKop(); this.lijn = this.kopW + Math.max(28, this.doos.clientWidth * .16); this.zichtbaar = [-1, -1];
  }
  teken(n) { const t = Muziek.tpcNaam(n.tpc ?? Muziek.spel(n.p, this.fifths)); const v = 'FCGDAEB'.indexOf(t.l), k = this.fifths > 0 ? (v < this.fifths ? 1 : 0) : (6 - v < -this.fifths ? -1 : 0); return t.a === k ? null : t.a; }
  svg(w) { const d = document.createElement('div'); d.className = 'maat'; const R = new VF.Renderer(d, VF.Renderer.Backends.SVG), s = this.schaal; R.resize(w * s, this.H * s); const c = R.getContext(); c.scale(s, s); return [d, c]; }
  tekenKop() {
    const w = 62 + Math.abs(this.fifths) * 10, [d, c] = this.svg(w); [[this.yR, this.sl[0]], [this.yL, this.sl[1]]].forEach(([y, sl]) => { const st = new VF.Stave(14, y, w - 14, { right_bar: false }); st.addClef(sl); if (this.fifths) st.addKeySignature(KEY[this.fifths]); st.setEndBarType(VF.Barline.type.NONE); st.setContext(c).draw(); });
    const a = new VF.Stave(14, this.yR, 10), b = new VF.Stave(14, this.yL, 10); new VF.StaveConnector(a, b).setType(VF.StaveConnector.type.BRACE).setContext(c).draw(); new VF.StaveConnector(a, b).setType(VF.StaveConnector.type.SINGLE_LEFT).setContext(c).draw(); this.kop.append(d); this.kop.style.width = w * this.schaal + 'px'; return w * this.schaal;
  }
  tekenMaat(i) {
    const m = this.maten[i], [d, c] = this.svg(m.ruw); m.div = d; d.style.left = m.x + 'px'; d.dataset.i = i; const staven = [this.yR, this.yL].map(y => { const s = new VF.Stave(0, y, m.ruw, { left_bar: false }); if (m.ts) s.addTimeSignature(m.opmaat ? m.n + '/' + m.d : m.n + '/' + m.d); s.setBegBarType(VF.Barline.type.NONE); s.setEndBarType(i === this.maten.length - 1 ? VF.Barline.type.END : VF.Barline.type.SINGLE); return s.setContext(c); });
    const x0 = m.ts ? 38 : 12; staven.forEach(s => s.setNoteStartX(x0)); staven.forEach(s => s.draw()); new VF.StaveConnector(...staven).setType(i === this.maten.length - 1 ? VF.StaveConnector.type.BOLD_DOUBLE_RIGHT : VF.StaveConnector.type.SINGLE_RIGHT).setContext(c).draw();
    const alle = [], banden = [], fmt = new VF.Formatter(), balken = [], triolen = [], stemmen = [];
    m.balk.forEach((bk, h) => {
      const sl = this.sl[h], gez = {}, vs = [], items = [];
      bk.forEach((st, vi) => { const rij = st.map(e => {
        const [, du, stip] = e.heel ? [0, 'w', 0] : Muziek.duurVan(e.d) || [0, 'q', 0], rust = !e.noten.length, dub = bk.length > 1;
        const nn = e.noten.map(q => { const t = Muziek.tpcNaam(q.n.tpc ?? Muziek.spel(q.n.p, this.fifths)); return { q, l: t.l, a: t.a, o: Math.floor((q.n.p - t.a) / 12) - 1 }; }).sort((a, b) => (a.o * 7 + 'CDEFGAB'.indexOf(a.l)) - (b.o * 7 + 'CDEFGAB'.indexOf(b.l)));
        const rk = sl === 'treble' ? (dub ? (vi ? 'e/4' : 'f/5') : 'b/4') : (dub ? (vi ? 'g/2' : 'a/3') : 'd/3');
        const sn = new VF.StaveNote({ clef: sl, keys: rust ? [e.heel ? (sl === 'treble' ? 'd/5' : 'f/3') : rk] : nn.map(k => k.l.toLowerCase() + (TEK[k.a] && k.a ? TEK[k.a] : '') + '/' + k.o), duration: du + (stip ? 'd' : '') + (rust ? 'r' : ''), auto_stem: !dub, ...(dub ? { stem_direction: vi ? -1 : 1 } : {}), align_center: !!e.heel });
        if (stip) VF.Dot.buildAndAttach([sn], { all: true }); const item = { e, sn, nn, h, vi, du }; items.push(item); return item; }); vs.push(rij); });
      // voortekens in volgorde van tijd
      [...items].sort((a, b) => a.e.t - b.e.t).forEach(({ e, sn, nn }) => nn.forEach((k, ki) => { const id = k.l + k.o, v = 'FCGDAEB'.indexOf(k.l), std = this.fifths > 0 ? (v < this.fifths ? 1 : 0) : (6 - v < -this.fifths ? -1 : 0), nu = gez[id] ?? std; if (k.a !== nu && !(k.q.van && e.t === m.t)) { sn.addModifier(new VF.Accidental(TEK[k.a]), ki); } if (!(k.q.van && e.t === m.t)) gez[id] = k.a; }));
      const voices = vs.map(rij => { // triolen eerst, zij veranderen de lengte
        let g = [], s = 0; const klaar = () => { if (g.length > 1) triolen.push(new VF.Tuplet(g.map(x => x.sn), { num_notes: 3, notes_occupied: 2, bracketed: g.some(x => /q|h/.test(x.du) || !x.nn.length) })); g = []; s = 0; }; for (const x of rij) { if ([32, 16, 8].includes(x.e.d)) { g.push(x); s += x.e.d; if ((x.e.t + x.e.d - m.t) % 48 === 0) klaar(); } else klaar(); } klaar();
        const gr = m.d === 8 && m.n % 3 === 0 ? [new VF.Fraction(3, 8)] : m.d === 4 || m.d === 2 ? [new VF.Fraction(1, 4)] : undefined; balken.push(...VF.Beam.generateBeams(rij.filter(x => !x.e.heel).map(x => x.sn), { groups: gr, ...(vs.length > 1 ? { maintain_stem_directions: true } : {}) }));
        const v = new VF.Voice({ num_beats: Math.max(1, m.n), beat_value: m.d }).setMode(VF.Voice.Mode.SOFT).addTickables(rij.map(x => x.sn)); stemmen.push([v, h]); return v; });
      fmt.joinVoices(voices); alle.push(...items);
      for (const rij of vs) rij.forEach((x, k) => x.nn.forEach((q, ki) => { if (q.q.tot) { const z = rij.slice(k + 1).find(y => y.nn.some(w => w.q.n === q.q.n)); if (z) banden.push(new VF.StaveTie({ first_note: x.sn, last_note: z.sn, first_indices: [ki], last_indices: [z.nn.findIndex(w => w.q.n === q.q.n)] })); else banden.push(new VF.StaveTie({ first_note: x.sn, first_indices: [ki] })); } if (q.q.van && !rij.slice(0, k).some(y => y.nn.some(w => w.q.n === q.q.n))) banden.push(new VF.StaveTie({ last_note: x.sn, last_indices: [ki] })); }));
    });
    try { fmt.format(stemmen.map(s => s[0]), m.ruw - x0 - 14); } catch (e) { console.warn('maat', i, e.message); }
    stemmen.forEach(([v, h]) => v.draw(c, staven[h])); balken.forEach(b => b.setContext(c).draw()); triolen.forEach(t => t.setContext(c).draw()); banden.forEach(b => b.setContext(c).draw());
    if (this.metVingers) for (const { sn, nn, h } of alle) { // vingernummers buiten noot, stok en balk
      const l = nn.filter(k => k.q.n.f && !k.q.van); if (!l.length) continue; const ys = sn.getYs(), ext = sn.hasStem() ? sn.getStemExtents() : { topY: ys[0], baseY: ys[0] }, bo = Math.min(...ys, ext.topY, ext.baseY) - 9, on = Math.max(...ys, ext.topY, ext.baseY) + 17, rand = h ? Math.max(on, this.yL + 97) : Math.min(bo, this.yR + 34);
      const rij = l.map(k => k.q.n).sort((p, q) => h ? q.p - p.p : p.p - q.p); rij.forEach((n, i) => { const e = document.createElementNS(NS, 'text'); e.setAttribute('x', sn.getAbsoluteX() + 6); e.setAttribute('y', h ? rand + i * 11 : rand - i * 11); e.setAttribute('class', 'vinger'); e.textContent = n.f; c.svg.append(e); }); }
    const punt = new Map(); for (const x of alle) { const px = x.sn.getAbsoluteX() + 6; if (!x.e.heel) punt.set(x.e.t, Math.min(punt.get(x.e.t) ?? 1e9, px)); const g = x.sn.getSVGElement(); if (!g) continue; const hs = [...g.querySelectorAll('.vf-notehead')]; x.nn.forEach((k, ki) => { const l = this.el.get(k.q.n) || this.el.set(k.q.n, []).get(k.q.n); l.push({ g, kop: hs[ki], i }); const kl = this.kleuren.get(k.q.n); if (kl) this.verf(l[l.length - 1], kl); }); }
    for (const k of this.ak) if (k.t >= m.t && k.t < m.t + m.len) { let px = 1e9, bt = 1e9; for (const [t, q] of punt) if (Math.abs(t - k.t) < bt) { bt = Math.abs(t - k.t); px = q; } if (px > 1e8 || bt > 40) px = x0 + 6 + (k.t - m.t) / m.len * (m.ruw - x0 - 10); const e = document.createElementNS(NS, 'text'); e.setAttribute('x', px - 6); e.setAttribute('y', this.akF * .92); e.style.fontSize = this.akF + 'px'; e.setAttribute('class', 'akkoord'); e.textContent = k.nm; c.svg.append(e); }
    if (this.ped.length) { // pedaallijn onder de balk: haakje omlaag is indrukken, haakje omhoog is loslaten
      const P = [...punt].sort((a, b) => a[0] - b[0]), e = m.t + m.len, X = t => { let A = [m.t, x0 + 2], B = [e, m.ruw]; for (const q of P) { if (q[0] <= t) A = q; else { B = q; break; } } return A[1] + (B[1] - A[1]) * Math.min(1, (t - A[0]) / Math.max(1, B[0] - A[0])); }, y = this.H - 5; let pad = '';
      for (const [a, b] of this.ped) { if (b <= m.t) continue; if (a >= e) break; const van = a >= m.t, tot = b <= e, xa = van ? X(a) - 5 : 0, xb = tot ? Math.max(xa + 4, (b === e ? m.ruw : X(b)) - 7) : m.ruw; pad += (van ? `M${xa} ${y - 6}V${y}` : `M0 ${y}`) + `H${xb}` + (tot ? `V${y - 6}` : ''); }
      if (pad) { const l = document.createElementNS(NS, 'path'); l.setAttribute('d', pad); l.setAttribute('fill', 'none'); l.setAttribute('stroke', '#3a3a3f'); l.setAttribute('stroke-width', '1.1'); c.svg.append(l); } }
    m.punt = [...punt].sort((a, b) => a[0] - b[0]).map(([t, px]) => [t, m.x + px * this.schaal]); this.strook.append(d);
  }
  verf(e, kl) { const k = e.kop; if (k) k.querySelectorAll('path').forEach(p => { p.style.fill = kl || ''; p.style.stroke = kl || ''; }); }
  kleur(n, kl) { if (this.kleuren.get(n) === kl) return; if (kl) this.kleuren.set(n, kl); else this.kleuren.delete(n); for (const e of this.el.get(n) || []) this.verf(e, kl); }
  maatOp(t) { let a = 0, b = this.maten.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (this.maten[m].t <= t) a = m; else b = m - 1; } return a; }
  xVan(t) { const i = this.maatOp(t), m = this.maten[i]; if (t < 0) return this.maten[0].x + t * .6; if (!m.punt) this.tekenMaat(i); const vl = this.maten[i + 1]; if (vl && !vl.punt) this.tekenMaat(i + 1); const l = m.punt, e = [m.t + m.len, vl ? vl.punt[0]?.[1] ?? vl.x + 12 : m.x + m.w]; let A = l[0] || [m.t, m.x + 12 * this.schaal], B = e; for (let k = 0; k < l.length; k++) if (l[k][0] <= t) { A = l[k]; B = l[k + 1] || e; } return A[1] + (B[1] - A[1]) * (t - A[0]) / Math.max(1, B[0] - A[0]); }
  tVan(x) { let a = 0, b = this.maten.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (this.maten[m].x <= x) a = m; else b = m - 1; } const m = this.maten[a]; let lo = m.t - (a ? this.maten[a - 1].len * .3 : 0), hi = m.t + m.len; for (let i = 0; i < 18; i++) { const q = (lo + hi) / 2; if (this.xVan(q) < x) lo = q; else hi = q; } return lo; }
  toon(t) { // schuif naar tik t en teken alleen wat in beeld komt
    const x = this.xVan(t), W = this.doos.clientWidth, a = this.zoekX(x - this.lijn - 80), b = this.zoekX(x + W - this.lijn + 200); for (let i = a; i <= b; i++) if (!this.maten[i].punt) this.tekenMaat(i);
    if (a !== this.zichtbaar[0] || b !== this.zichtbaar[1]) { this.maten.forEach((m, i) => { if (m.div) m.div.style.display = i >= a && i <= b ? '' : 'none'; }); this.zichtbaar = [a, b]; } this.strook.style.transform = `translate3d(${(this.lijn - x).toFixed(2)}px,0,0)`; this.x = x;
  }
  zoekX(x) { let a = 0, b = this.maten.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (this.maten[m].x <= x) a = m; else b = m - 1; } return a; }
};
})();

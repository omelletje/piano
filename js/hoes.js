// Tekent stukken uit hun eigen noten. De gele lijn is de rechterhand, de blauwe rondjes zijn de linkerhand.
// Hoes.svg: een paar maten, als hoes of groot op de start. Hoes.kaart: het hele stuk op een lijn, met wat je kent verlicht.
const Hoes = (() => {
  const M = Muziek, R = '#ffd182', L = '#7fc0f0', f = v => v.toFixed(1); let nr = 0;
  const vloei = q => { let d = `M${f(q[0][0])} ${f(q[0][1])}`; for (let i = 1; i < q.length; i++) { const [a, b] = q[i - 1], [c, e] = q[i], h = (a + c) / 2; d += `C${f(h)} ${f(b)} ${f(h)} ${f(e)} ${f(c)} ${f(e)}`; } return d; };
  const boven = ns => { const t = []; for (const n of [...ns].sort((a, b) => a.t - b.t || b.p - a.p)) if (!t.length || n.t > t[t.length - 1].t + 2) t.push(n); return t; }; // alleen de bovenste noot telt als melodie
  // binnenkant van een svg: maat `van` en verder. rand, top en onder zijn delen van de breedte en hoogte
  function teken(l, { w = 100, h = 100, van = 0, maten = 6, dik = 3.2, rand = .12, top = .16, onder = .16 } = {}) {
    const ms = M.maten(l); van = Math.min(van, ms.length - 1); let n = maten, ns = []; const a = ms[van].t; let b;
    do { const e = ms[Math.min(ms.length - 1, van + n - 1)]; b = e.t + e.len; ns = l.noten.filter(x => x.t >= a && x.t < b); n += 2; } while (ns.length < 4 && van + n - 2 < ms.length);
    if (!ns.length) return ''; const re = boven(ns.filter(x => x.h === 0)), li = ns.filter(x => x.h === 1), al = [...re, ...li], lo = Math.min(...al.map(x => x.p)), hi = Math.max(...al.map(x => x.p));
    const X = t => w * rand + (t - a) / (b - a) * w * (1 - 2 * rand), Y = p => h * (1 - onder) - (p - lo) / (hi - lo || 1) * h * (1 - top - onder), st = Math.max(1, li.length / 34); let s = '';
    for (let i = 0; i < li.length; i += st) { const x = li[i | 0], r = Math.min(h * .085, w * .06, 15, Math.max(Math.min(w, h) * .026, x.d / (b - a) * w * .42)); s += `<circle cx="${f(Math.min(w - r, X(x.t) + r))}" cy="${f(Y(x.p))}" r="${f(r)}" fill="${L}" fill-opacity=".5"/>`; }
    if (re.length) { const q = re.map(x => [X(x.t) + 2, Y(x.p)]), e = re[re.length - 1]; q.push([Math.max(q[q.length - 1][0], X(Math.min(b, e.t + e.d))), q[q.length - 1][1]]); s += `<path d="${vloei(q)}" fill="none" stroke="${R}" stroke-width="${dik}" stroke-linecap="round" stroke-linejoin="round"/>`; }
    return s;
  }
  const svg = (l, o = {}) => `<svg viewBox="0 0 ${o.w || 100} ${o.h || 100}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${teken(l, o)}</svg>`;
  // per maat, of per halve maat bij korte stukken: hoogste noot rechts en gemiddelde hoogte links
  function punten(l) {
    const ms = M.maten(l), per = ms.length < 24 ? 2 : 1, r = [], li = [], e = ms[ms.length - 1], N = [...l.noten].sort((a, b) => a.t - b.t); let i = 0;
    ms.forEach((m, k) => { for (let q = 0; q < per; q++) { const a = m.t + q * m.len / per, b = a + m.len / per; let hoog = -1, som = 0, n = 0; while (i < N.length && N[i].t < b - .5) { const x = N[i++]; if (x.h === 0) hoog = Math.max(hoog, x.p); else { som += x.p; n++; } } if (hoog >= 0) r.push([(a + b) / 2, hoog, k]); if (n) li.push([(a + b) / 2, som / n, k]); } });
    const p = [...r, ...li].map(x => x[1]); return { ms, r, li, a: ms[0].t, b: e.t + e.len, lo: Math.min(...p), hi: Math.max(...p), vakken: ms.length * per };
  }
  const reeksen = k => { const u = []; for (let i = 0; i < (k?.length || 0); i++) if (k[i]) { const a = i; while (i + 1 < k.length && k[i + 1]) i++; u.push([a, i]); } return u; };
  const plaats = (d, w, h, rand = 5) => ({ X: t => rand + (t - d.a) / (d.b - d.a) * (w - 2 * rand), Y: p => h - 6 - (p - d.lo) / (d.hi - d.lo || 1) * (h - 12), straal: Math.min(4.5, Math.max(1.4, w / d.vakken * .4)) });
  // de golf: per staafje hoe druk en hoe hoog elke hand speelt, van 0 tot 1. Boven de lijn is rechts, eronder links
  function golf(l, n) {
    const ms = M.maten(l), e = ms[ms.length - 1], eind = e.t + e.len, br = eind / n, uit = [];
    for (const h of [0, 1]) { const N = l.noten.filter(x => x.h === h), lo = Math.min(...N.map(x => x.p)), hi = Math.max(...N.map(x => x.p), lo + 1), tel = new Float32Array(n), top = new Float32Array(n).fill(-1);
      for (const x of N) { const a = Math.max(0, Math.floor(x.t / br)), b = Math.min(n - 1, Math.floor((x.t + x.d - 1) / br)), p = (x.p - lo) / (hi - lo); if (a < n) tel[a]++; for (let i = a; i <= b; i++) top[i] = Math.max(top[i], p); }
const mx = [...tel].sort((a, b) => a - b)[Math.floor(n * .95)] || 1, ruw = [...top].map((p, i) => p < 0 ? -1 : p + .8 * Math.min(1, tel[i] / mx)), sr = ruw.filter(q => q >= 0).sort((a, b) => a - b), a5 = sr[Math.floor(sr.length * .05)] || 0, b5 = Math.max(sr[Math.floor(sr.length * .97)] || 1, a5 + .15); uit.push(ruw.map(q => q < 0 ? 0 : .16 + .84 * Math.max(0, Math.min(1, (q - a5) / (b5 - a5))))); }
    return { r: uit[0], l: uit[1], maat: Array.from({ length: n }, (_, i) => { const t = (i + .5) * br; let k = 0; while (k < ms.length - 1 && ms[k + 1].t <= t) k++; return k; }) };
  }
  // kR en kL: per maat of je die hand al kent. rood: maten om terug te halen. vak: het stukje dat nu aan de beurt is
  function kaart(l, { w = 346, h = 44, kR, kL, rood = [], vak, plek = false } = {}) {
    w = Math.max(80, w); const d = punten(l), { X } = plaats(d, w, h), id = 'k' + nr++, breuk = k => { const m = d.ms[k]; return [X(m.t), X(m.t + m.len)]; };
    // fel is wat je met die hand al kent, een rood streepje is om terug te halen
    const n = d.ms.length, x0 = X(d.a), x1 = X(d.b), hh = h - 17, y = Math.round(hh * .56), aant = Math.max(8, Math.floor((x1 - x0) / 4.5)), g = golf(l, aant), pas = (x1 - x0) / aant, st = [1, 2, 4, 5, 10, 20, 25, 50, 100].find(q => q / n * (x1 - x0) >= 46) || n, tx = (i, x, a) => `<text x="${f(x)}" y="${h - 1}" text-anchor="${a}" font-size="13" fill="currentColor" opacity=".78">${i}</text>`;
    let s = ''; for (let i = 0; i < aant; i++) { const m = g.maat[i], x = f(x0 + i * pas + .7), a = Math.max(1.5, g.r[i] * (y - 2)), b = Math.max(1.5, g.l[i] * (hh - y - 2)); s += `<rect x="${x}" y="${f(y - .7 - a)}" width="${f(pas - 1.4)}" height="${f(a)}" rx="1.4" style="fill:var(--R)" opacity="${kR?.[m] ? 1 : .42}"/><rect x="${x}" y="${y + .7}" width="${f(pas - 1.4)}" height="${f(b)}" rx="1.4" style="fill:var(--L)" opacity="${kL?.[m] ? 1 : .42}"/>`; }
    for (const m of rood) if (d.ms[m]) { const [a, b] = breuk(m), br = Math.max(7, b - a - 2); s += `<rect x="${f(Math.max(0, Math.min(w - br, (a + b) / 2 - br / 2)))}" y="${hh - 2}" width="${f(br)}" height="3.5" rx="1.7" style="fill:var(--rood)"/>`; }
    s += tx(1, x0, 'start') + (n > 1 ? tx(n, x1, 'end') : '');
    for (let i = st; i < n; i += st) { const x = breuk(i - 1)[0]; if (i > 1 && x > x0 + 28 && x < x1 - 40) s += tx(i, x, 'middle'); }
    if (vak) { const a = breuk(vak[0])[0], b = breuk(Math.min(vak[1], d.ms.length - 1))[1], br = Math.max(12, b - a); s += `<rect x="${f(Math.max(1, (a + b) / 2 - br / 2))}" y="1" width="${f(Math.min(br, w - 2))}" height="${hh - 1}" rx="6" fill="none" stroke="currentColor" stroke-width="2"/>`; }
    if (plek) s += `<rect class="plek" x="-1.5" y="0" width="3" height="${hh}" rx="1.5" fill="currentColor"/>`;
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${s}</svg>`;
  }
  return { svg, teken, kaart, golf, R, L };
})();
if (typeof module !== 'undefined') module.exports = Hoes;

// Ingebouwde liedjes, allemaal rechtenvrij. Schrijfwijze per hand: "noot:duur" met 1 = kwartnoot; akkoord met +; r = rust.
const Lieder = (() => {
const Q = 48, NO = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = s => { const m = /^([a-g])(#|b)?(\d)$/.exec(s); if (!m) throw Error('noot? ' + s); return NO[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
const FI = { c: 0, g: 1, d: 2, a: 3, e: 4, b: 5, f: -1 }, tpc = s => FI[s[0]] + (s[1] === '#' ? 7 : s[1] === 'b' ? -7 : 0);
function hand(tekst, h, begin) {
  const uit = []; let t = begin, d = 1;
  for (const w of tekst.replace(/\|/g, ' ').trim().split(/\s+/)) { let [n, du] = w.split(':'); if (du) d = +du; if (n !== 'r') for (let x of n.split('+')) { let f = 0; const m = /^(.*)\^(\d)$/.exec(x); if (m) { x = m[1]; f = +m[2]; } uit.push({ t: Math.round(t * Q), d: Math.round(d * Q), p: midi(x), tpc: tpc(x), h, v: h ? .55 : .75, ...(f ? { f, vast: 1 } : {}) }); } t += d; }
  return { uit, t };
}
function lied(id, titel, maker, niveau, bpm, n, d, fifths, R, L, opmaat = 0) {
  const a = hand(R, 0, 0), b = hand(L, 1, 0); return { id, titel, maker, niveau, ingebouwd: true, ts: [{ t: 0, n, d }], fifths, opmaat: opmaat * Q, tempo: [{ t: 0, bpm }], noten: [...a.uit, ...b.uit], eind: Math.round(Math.max(a.t, b.t) * Q), lens: [a.t, b.t] };
}
const her = (s, n) => Array(n).fill(s).join(' ');
const alb = (a, b, c) => `${a}:.5 ${c} ${b} ${c} ${a} ${c} ${b} ${c}`;
const lijst = [
  lied('jacob', 'Vader Jacob', 'Traditioneel', 1, 96, 4, 4, 0,
    'c4:1 d4 e4 c4 | c4 d4 e4 c4 | e4 f4 g4:2 | e4:1 f4 g4:2 | g4:.5 a4 g4 f4 e4:1 c4 | g4:.5 a4 g4 f4 e4:1 c4 | c4 g3 c4:2 | c4:1 g3 c4:2',
    'c3:2 g3 | c3 g3 | c3 g3 | c3 g3 | c3 g3 | c3 g3 | c3:1 g2 c3:2 | c3:1 g2 c3:2'),
  lied('ode', 'Ode an die Freude', 'Ludwig van Beethoven', 1, 104, 4, 4, 0,
    'e4^3:1 e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 | e4:1.5 d4:.5 d4:2 | e4:1 e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 | d4:1.5 c4:.5 c4:2 | d4:1 d4 e4 c4 | d4 e4:.5 f4 e4:1 c4 | d4 e4:.5 f4 e4:1 d4 | c4 d4 g3:2 | e4:1 e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 | d4:1.5 c4:.5 c4:2',
    'c3+e3+g3:4 | b2+f3+g3 | c3+e3+g3 | b2+f3+g3 | c3+e3+g3 | b2+f3+g3 | c3+e3+g3 | b2+g3:2 c3+g3 | g3:4 | g3 | g3 | c3:2 b2 | c3+e3+g3:4 | b2+f3+g3 | c3+e3+g3 | b2+g3:2 c3+g3'),
  lied('ster', 'Altijd is Kortjakje ziek', 'Traditioneel', 1, 92, 4, 4, 0,
    'c4:1 c4 g4 g4 | a4 a4 g4:2 | f4:1 f4 e4 e4 | d4 d4 c4:2 | g4:1 g4 f4 f4 | e4 e4 d4:2 | g4:1 g4 f4 f4 | e4 e4 d4:2 | c4:1 c4 g4 g4 | a4 a4 g4:2 | f4:1 f4 e4 e4 | d4 d4 c4:2',
    `${alb('c3', 'e3', 'g3')} | c3:.5 a3 f3 a3 c3 g3 e3 g3 | b2:.5 g3 f3 g3 c3 g3 e3 g3 | b2:.5 g3 f3 g3 c3:2 | ${her('c3:.5 g3 e3 g3 b2 g3 d3 g3 | c3 g3 e3 g3 b2 g3 d3 g3', 2)} | ${alb('c3', 'e3', 'g3')} | c3:.5 a3 f3 a3 c3 g3 e3 g3 | b2:.5 g3 f3 g3 c3 g3 e3 g3 | b2:.5 g3 f3 g3 c3:2`),
  lied('jingle', 'Jingle Bells', 'James Lord Pierpont', 1, 144, 4, 4, 0,
    'g4:1 e5 d5 c5 | g4:3 g4:.5 g4 | g4:1 e5 d5 c5 | a4:4 | a4:1 f5 e5 d5 | b4:4 | g5:1 g5 f5 d5 | e5:4 | g4:1 e5 d5 c5 | g4:4 | g4:1 e5 d5 c5 | a4:3 a4:1 | a4:1 f5 e5 d5 | g5 g5 g5 g5 | a5 g5 f5 d5 | c5:2 g5:2 | e5:1 e5 e5:2 | e5:1 e5 e5:2 | e5:1 g5 c5:1.5 d5:.5 | e5:4 | f5:1 f5 f5:1.5 f5:.5 | f5:1 e5 e5 e5:.5 e5 | e5:1 d5 d5 e5 | d5:2 g5 | e5:1 e5 e5:2 | e5:1 e5 e5:2 | e5:1 g5 c5:1.5 d5:.5 | e5:4 | f5:1 f5 f5:1.5 f5:.5 | f5:1 e5 e5 e5:.5 e5 | g5:1 g5 f5 d5 | c5:4',
    'c3:2 e3+g3 | c3 e3+g3 | c3 e3+g3 | f3 a3+c4 | f3 a3+d4 | g2 d3+g3 | g2 f3+b3 | c3 e3+g3 | c3 e3+g3 | c3 e3+g3 | c3 e3+g3 | f3 a3+c4 | f3 a3+d4 | g2 d3+g3 | g2 f3+b3 | c3 g3+b3 | c3:2 g3 | c3 g3 | c3 g3 | c3 g3 | f3 a3 | c3 g3 | d3 a3 | g3 b2 | c3 g3 | c3 g3 | c3 g3 | c3 g3 | f3 a3 | c3 g3 | g3 b2 | c3:4'),
  lied('stille', 'Stille Nacht', 'Franz Xaver Gruber', 2, 84, 3, 4, 0,
    'g4:1.5 a4:.5 g4:1 | e4:3 | g4:1.5 a4:.5 g4:1 | e4:3 | d5:2 d5:1 | b4:3 | c5:2 c5:1 | g4:3 | a4:2 a4:1 | c5:1.5 b4:.5 a4:1 | g4:1.5 a4:.5 g4:1 | e4:3 | a4:2 a4:1 | c5:1.5 b4:.5 a4:1 | g4:1.5 a4:.5 g4:1 | e4:3 | d5:2 d5:1 | f5:1.5 d5:.5 b4:1 | c5:3 | e5:3 | c5:1 g4 e4 | g4:1.5 f4:.5 d4:1 | c4:3 | c4:2 r:1',
    'c3:1 g3 e3 | c3 g3 e3 | c3 g3 e3 | c3 g3 e3 | g2 f3 d3 | g2 f3 d3 | c3 g3 e3 | c3 g3 e3 | f2 c3 a2 | f2 c3 a2 | c3 g3 e3 | c3 g3 e3 | f2 c3 a2 | f2 c3 a2 | c3 g3 e3 | c3 g3 e3 | g2 f3 d3 | g2 f3 d3 | c3 g3 e3 | c3 g3 e3 | c3 g3 e3 | g2 f3 d3 | c3 g3 e3 | c3:2 r:1')
];
return { lijst };
})();

// Oefeningen: toonladders, vijf vingers, drieklanken en noten lezen. Vingerzetting volgens het lesboek.
{
  const Q = 48, TPC = [0, 7, 2, 9, 4, -1, 6, 1, 8, 3, 10, 5], N = (t, d, p, h, f, fifths) => { let c = TPC[p % 12]; while (c > fifths + 6) c -= 12; while (c < fifths - 5) c += 12; return { t, d, p, h, f, vast: f ? 1 : 0, v: h ? .55 : .7, tpc: c }; };
  const maak = (id, titel, uitleg, niveau, bpm, noten, fifths = 0, extra = {}) => ({ id, titel, maker: uitleg, niveau, oefening: true, ingebouwd: true, ts: [{ t: 0, n: 4, d: 4 }], fifths, tempo: [{ t: 0, bpm }], noten, eind: Math.max(...noten.map(n => n.t + n.d)), ...extra });
  const D = [0, 2, 4, 5, 7, 9, 11, 12], ladder = (id, naam, r, fifths, R, L) => { const op = D.map((x, i) => [x, R[i], L[i]]), al = [...op, ...op.slice(0, 7).reverse()], n = []; al.forEach(([x, a, b], i) => { const d = i === al.length - 1 ? 2 * Q : Q; n.push(N(i * Q, d, r + x, 0, a, fifths), N(i * Q, d, r + x - 12, 1, b, fifths)); }); return maak(id, 'Toonladder van ' + naam, 'Een octaaf, handen samen', 1, 72, n, fifths); };
  const S5 = '12312345'.split('').map(Number), L5 = '54321321'.split('').map(Number), hanon = (() => { const n = [], pat = [0, 2, 3, 4, 5, 4, 3, 2], w = i => [0, 2, 4, 5, 7, 9, 11][((i % 7) + 7) % 7] + 12 * Math.floor(i / 7); let t = 0; for (let k = 0; k < 7; k++) pat.forEach((x, i) => { const R = [1, 2, 3, 4, 5, 4, 3, 2][i], L = [5, 4, 3, 2, 1, 2, 3, 4][i]; n.push(N(t, 24, 60 + w(k + x), 0, R, 0), N(t, 24, 36 + w(k + x), 1, L, 0)); t += 24; }); n.push(N(t, 4 * Q, 60 + w(7), 0, 1, 0), N(t, 4 * Q, 36 + w(7), 1, 5, 0)); return n; })();
  const drie = (() => { const n = [], ak = [[60, 64, 67], [60, 65, 69], [59, 62, 67], [60, 64, 67], [60, 64, 69], [60, 65, 69], [59, 62, 67], [60, 64, 67]], bas = [48, 41, 43, 48, 45, 41, 43, 48], fv = [[1, 3, 5], [1, 3, 5], [1, 2, 5], [1, 3, 5], [1, 2, 5], [1, 3, 5], [1, 2, 5], [1, 3, 5]]; ak.forEach((a, i) => { a.forEach((p, k) => n.push(N(i * 192, 192, p, 0, fv[i][k], 0))); n.push(N(i * 192, 192, bas[i], 1, 0, 0)); }); return n; })();
  const lees = (h, a) => { const n = []; let v = -1; for (let i = 0; i < 24; i++) { let p; do p = a[Math.floor(Math.random() * a.length)]; while (p === v); v = p; n.push(N(i * Q, Q, p, h, 0, 0)); } return n; };
  Lieder.oefeningen = () => [
    maak('o-vijf', 'Vijf vingers op een rij', 'Naar Hanon, nummer 1', 1, 60, hanon),
    ladder('o-c', 'C', 60, 0, S5, L5), ladder('o-g', 'G', 55 + 12, 1, S5, L5), ladder('o-d', 'D', 62, 2, S5, L5), ladder('o-f', 'F', 65, -1, [1, 2, 3, 4, 1, 2, 3, 4], L5),
    maak('o-drie', 'Drieklanken in C', 'De vier akkoorden onder veel popliedjes', 1, 66, drie),
    maak('o-lees-r', 'Noten lezen, vioolsleutel', 'Telkens nieuwe noten, de balken blijven weg', 1, 60, lees(0, [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77]), 0, { lezen: true }),
    maak('o-lees-l', 'Noten lezen, bassleutel', 'Telkens nieuwe noten, de balken blijven weg', 1, 60, lees(1, [43, 45, 47, 48, 50, 52, 53, 55, 57, 59, 60]), 0, { lezen: true })];
}
if (typeof module !== 'undefined') module.exports = Lieder;

// De complete stukken staan compact in stukken.js en worden pas uitgepakt als je ze opent.
for (const id in Stukken) { const g = Stukken[id]; Lieder.lijst.push({ id, titel: g.titel, maker: g.maker, niveau: g.niveau, compact: true }); }
Lieder.stuk = id => {
  const g = Stukken[id], a = g.n.split(' ').map(Number), noten = []; let t = 0; for (let i = 0; i < a.length; i += 5) { t += a[i]; noten.push({ t, d: a[i + 1], p: a[i + 2] & 127, h: a[i + 2] >> 7, v: a[i + 3] / 100, f: a[i + 4] }); }
  return { id, titel: g.titel, maker: g.maker, niveau: g.niveau, strak: g.strak, ingebouwd: true, klaar: true, ts: g.ts.map(([t, n, d]) => ({ t, n, d })), fifths: g.fifths, opmaat: g.opmaat, tempo: g.tempo.map(([t, bpm]) => ({ t, bpm })), eind: g.eind, ped: g.ped ? Array.from({ length: g.ped.length / 2 }, (_, i) => [g.ped[i * 2], g.ped[i * 2 + 1]]) : undefined, noten };
};

// Wat je al kent, wat de volgende stap is en welke maten je moet terughalen. Alles komt uit de opgeslagen voortgang.
import { Bewaar } from './bewaar.js';
const M = Muziek, v = id => Bewaar.voortgang[id] || {}; export const GEHAALD = 85;
export const dag = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const over = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return dag(d); };
// tot 26 december 2026 waren stappen in lange stukken acht maten. Een gehaalde stap van acht telt voor beide stukjes van vier
function oudPad(id, n) { const q = v(id); if (n <= 40 || !q.stap || q.pad4) return; const st = { ...q.stap }; for (const k in q.stap) { const m = /^(\d+)([rls])$/.exec(k); if (m && !(+m[1] % 8)) st[+m[1] + 4 + m[2]] ??= q.stap[k]; } Bewaar.zetVoortgang(id, { stap: st, pad4: 1 }); }
export function stand(l) {
  const al = M.stappen(l), n = M.maten(l).length; oudPad(l.id, n); const q = v(l.id), st = q.stap || {}, ok = x => (st[x.id] || 0) >= GEHAALD, heel = (q.beste || 0) >= GEHAALD || al.some(x => /^[wmv]$/.test(x.id) && ok(x));
  const kR = Array(n).fill(heel), kL = Array(n).fill(heel), zit = Array(n).fill(heel), delen = [];
  for (const x of al) { if (/^[wmv]$/.test(x.id)) continue; let d = delen[delen.length - 1]; if (!d || d.a !== x.a) delen.push(d = { a: x.a, b: x.b, t: x.t, st: [] }); d.st.push(x); if (ok(x)) for (const [a, b] of [[x.a, x.b], ...(x.ook || [])]) for (let i = a; i <= b; i++) { if (x.id.endsWith('s')) kR[i] = kL[i] = zit[i] = true; else (x.hand ? kL : kR)[i] = true; } }
  const aantal = zit.filter(Boolean).length; return { al, st, ok, delen, kR, kL, zit, n, aantal, deel: aantal / n, begonnen: aantal > 0 || Object.keys(st).length > 0, vlg: heel ? al.slice(al.findLastIndex(x => /^[wm]$/.test(x.id) && ((q.beste || 0) >= GEHAALD || ok(x))) + 1).find(x => /^[wmv]$/.test(x.id) && !ok(x)) : al.find(x => !ok(x)) }; // ken je alles al, dan geen losse stukjes meer
}
// het stukje waar een maat in zit, ook als dat stukje een herhaling is van een eerder stukje
export const deelBij = (s, m) => s.delen.find(d => m >= d.a && m <= d.b) || s.delen.find(d => d.st[0].ook?.some(([a, b]) => m >= a && m <= b));

/* ---------- terughalen: 1, 3, 7 en 21 dagen later ---------- */
const PAUZE = [1, 3, 7, 21], lijst = id => { const q = v(id); return q.terug || Object.fromEntries((q.lastig || []).map(m => [m, [q.laatst ? dag(new Date(q.laatst)) : dag(), 0]])); };
export const roodBij = id => Object.keys(lijst(id)).map(Number).sort((a, b) => a - b);
export function markeer(id, fout, goed = []) { const t = { ...lijst(id) }; for (const m of fout) t[m] = [over(1), 0]; for (const m of goed) if (t[m] && t[m][0] <= dag()) { const k = t[m][1] + 1; if (k < PAUZE.length) t[m] = [over(PAUZE[k]), k]; else delete t[m]; } Bewaar.zetVoortgang(id, { terug: t }); }
export function teHalen(ids) { const nu = dag(), u = []; for (const id of ids) for (const [m, [op]] of Object.entries(lijst(id))) if (op <= nu) u.push({ id, m: +m, op }); return u.sort((a, b) => a.op < b.op ? -1 : a.op > b.op ? 1 : a.m - b.m); }
export const terugStap = (m, n) => ({ id: 't' + m, terug: m, a: Math.max(0, m - 1), b: Math.min(n - 1, m + 1), hand: 2, modus: 'wacht', snel: .6, t: 'Maat ' + (m + 1), u: 'handen samen' });

/* ---------- reservekopie ---------- */
export const kopie = () => JSON.stringify({ soort: 'piano-leren', versie: 1, op: new Date().toISOString(), liedjes: Bewaar.liedjes, voortgang: Bewaar.voortgang, inst: Bewaar.inst });
export function leesKopie(tekst) { let o; try { o = JSON.parse(tekst); } catch { throw Error('Dit bestand is geen reservekopie.'); } if (o?.soort !== 'piano-leren' || typeof o.liedjes !== 'object' || typeof o.voortgang !== 'object') throw Error('Dit bestand is geen reservekopie van Piano leren.'); return o; }
// terugzetten voegt samen: het hoogste telt, dus wat je daarna hebt geoefend blijft staan
export function zetTerug(o) {
  const hoogst = (a = {}, b = {}) => { const u = { ...a }; for (const k in b) u[k] = Math.max(u[k] || 0, +b[k] || 0); return u; }; let n = 0;
  for (const [id, l] of Object.entries(o.liedjes)) if (l?.data && !Bewaar.liedjes[id]) { Bewaar.liedjes[id] = l; Bewaar.stuur('liedjes', id, l); n++; }
  for (const [id, b] of Object.entries(o.voortgang)) { if (!b || typeof b !== 'object') continue; const a = v(id); if (id === 'dagen') { Bewaar.zetVoortgang(id, { d: hoogst(a.d, b.d) }); continue; } if (id === 'les') { Bewaar.zetVoortgang(id, { k: { ...b.k, ...a.k } }); continue; } if (id === 'spel' && (a.top || 0) >= (b.top || 0)) continue; const nieuw = (b.gew || 0) > (a.gew || 0); Bewaar.zetVoortgang(id, { ...(nieuw ? { ...a, ...b } : { ...b, ...a }), ...(a.stap || b.stap ? { stap: hoogst(a.stap, b.stap) } : {}), beste: Math.max(a.beste || 0, b.beste || 0), sec: Math.max(a.sec || 0, b.sec || 0), ...(a.pad4 && b.stap && !b.pad4 ? { pad4: 1 } : {}) }); }
  return { liedjes: n, stukken: Object.keys(o.voortgang).filter(k => k !== 'dagen' && !/^(train|mijl|les|spel)$/.test(k)).length };
}

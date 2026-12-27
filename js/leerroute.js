// De leerroute: hoofdstukken, lessen en de woordenlijst. De tekst van de lessen staat in lessen.js.
import { Bewaar } from './bewaar.js';
import { dag } from './leren.js';
import { ROUTE, WOORDEN } from './lessen.js';
import * as Tr from './trainen.js';
import { mk, ik, ga, klok, opruim, rustig } from './basis.js';
export { ROUTE };
const K = () => Bewaar.voortgang.les?.k || {};
export const AL = ROUTE.flatMap((h, i) => h.l.map((l, j) => ({ ...l, id: `${i + 1}-${j + 1}`, h: i, j })));
export const af = id => !!K()[id], aantal = () => AL.filter(l => af(l.id)).length, volgende = () => AL.find(l => !af(l.id)) || null, vandaagLes = () => Object.values(K()).includes(dag());
const klaarZet = id => Bewaar.zetVoortgang('les', { k: { ...K(), [id]: K()[id] || dag() } });
let A = null, pg = null; export const init = (a, p) => { A = a; pg = p; };
const hoes = (p, k = 'h') => mk('i', { className: k, innerHTML: Kunst.svg(p), 'aria-hidden': 'true' });

// speelt een rij: [toon of tonen, tellen, hardheid, klinkduur]
export function laatHoren(rij, bpm = 96, op) { let t = .08; const tel = 60 / bpm, uit = [], timers = []; rij.forEach((x, i) => { const [p, d = 1, v = .72, k] = x; for (const q of [].concat(p)) if (q) uit.push(A.klank.noot(q, A.klank.nu + t, (k ?? d * .96) * (k ? 1 : tel) + (k ? 0 : .05), v)); if (op) timers.push(klok(() => op(x, i), t * 1000)); t += d * tel; }); let weg = false; const stop = () => { if (weg) return; weg = true; timers.forEach(clearTimeout); uit.forEach(n => A.klank.los(n)); }; opruim(stop); return { duur: t, stop }; }
const metGeluid = async f => { A.klank.start(); await A.klank.klaarMet(6000); f(); };

/* ---------- overzicht ---------- */
export function kaart() { // bovenaan Leren: waar je bent en de volgende les
  const v = volgende(), n = aantal(), h = v ? ROUTE[v.h] : null, in_ = v ? ROUTE[v.h].l.length : 0, k = v ? AL.filter(l => l.h === v.h && af(l.id)).length : 0;
  return mk('div', { className: 'routek' }, mk('button', { className: 'routeh', onclick: () => ga('route') }, hoes(v ? h.p : 'u-top'), mk('span', {}, mk('small', { textContent: v ? `Hoofdstuk ${v.h + 1}, ${h.t.toLowerCase()}` : 'Leerroute' }), mk('b', { textContent: v ? v.t : 'Alle lessen gedaan' }), mk('small', { textContent: v ? `Les ${v.j + 1} van ${in_}, ${v.m} minuten` : 'Kijk gerust nog eens terug' }))), balkje(v ? k : n, v ? in_ : AL.length), mk('div', { className: 'twee-k' }, v ? mk('button', { className: 'zacht wit', textContent: n ? 'Volgende les' : 'Begin met les 1', onclick: () => ga('les/' + v.id) }) : null, mk('button', { className: 'zacht', textContent: 'Alle lessen', onclick: () => ga('route') })));
}
const balkje = (n, van) => { const e = mk('div', { className: 'lesb', role: 'img' }, ...Array.from({ length: van }, (_, i) => mk('i', { className: i < n ? 'ja' : '' }))); e.setAttribute('aria-label', `${n} van ${van} lessen gedaan`); return e; };
export function overzicht() {
  const v = volgende(), doos = mk('div', { className: 'route' });
  ROUTE.forEach((h, i) => {
    const l = AL.filter(x => x.h === i), n = l.filter(x => af(x.id)).length, rijen = mk('div', { className: 'lesr' }, ...l.map(x => mk('button', { className: 'nivr' + (x === v ? ' nu' : ''), onclick: () => ga('les/' + x.id) }, mk('i', { className: af(x.id) ? 'ja' : '' }, af(x.id) ? ik('vink') : String(x.j + 1)), mk('span', {}, mk('b', { textContent: x.t }), mk('small', { textContent: x === v ? `Hier ben je, ${x.m} minuten` : `${x.m} minuten` })), ik('rechts'))));
    const d = mk('details', { className: 'hfd', open: v ? v.h === i : false }, mk('summary', {}, hoes(h.p), mk('span', {}, mk('small', { textContent: `Hoofdstuk ${i + 1}` }), mk('b', { textContent: h.t }), mk('small', { textContent: n === l.length ? 'Helemaal gedaan' : n ? `${n} van ${l.length} lessen gedaan` : h.u })), n === l.length ? ik('vink') : ik('onder')), rijen);
    d.addEventListener('toggle', () => { if (d.open && !rustig) rijen.animate({ opacity: [0, 1], transform: ['translateY(-8px)', 'none'] }, { duration: 220, easing: 'cubic-bezier(.3,.7,.2,1)' }); }); doos.append(d);
  });
  pg.append(mk('div', { className: 'in2 smal' }, mk('div', { className: 'top r' }, mk('div', { className: 'terugk' }, mk('button', { className: 'ik', 'aria-label': 'Terug', onclick: () => ga('trainen') }, ik('links')), mk('h1', { textContent: 'Leerroute' }))), mk('p', { className: 'op', textContent: `Korte lessen, van je eerste toets tot spelen met gevoel. Je deed er ${aantal()} van ${AL.length}. De volgorde is een advies, je mag overal beginnen.` }), doos));
}

/* ---------- een les ---------- */
const HAND = (h, x, spiegel) => { const V = [[14, 92, -2, 62, 1], [38, 60, 30, 14, 2], [54, 56, 53, 2, 3], [70, 60, 75, 13, 4], [84, 68, 96, 34, 5]], k = h ? 'var(--L)' : 'var(--R)', X = q => spiegel ? x + 100 - q : x + q; return `<g>${V.map(([a, b, c, d]) => `<path d="M${X(a + 8)} ${b + 18}L${X(c + 4)} ${d + 10}" style="stroke:var(--hnd)" stroke-width="17" stroke-linecap="round"/>`).join('')}<path d="M${X(20)} 78Q${X(20)} 64 ${X(38)} 62H${X(76)}Q${X(94)} 64 ${X(94)} 84Q${X(92)} 112 ${X(78)} 128H${X(42)}Q${X(26)} 112 ${X(20)} 78Z" style="fill:var(--hnd)"/>${V.map(([, , c, d, n]) => `<circle cx="${X(c + 4)}" cy="${d + 11}" r="8.500" style="fill:${k}"/><text x="${X(c + 4)}" y="${d + 15.500}" text-anchor="middle" font-size="13" font-weight="700" fill="#17191b">${n}</text>`).join('')}</g>`; };
function zetBeeld(doos, b) { // een noot, een hand, een ritme of een tekening
  doos.className = 'lesbeeld'; doos.replaceChildren(); if (!b) { doos.hidden = true; return null; } doos.hidden = false;
  if (typeof b === 'string' && b.startsWith('k:')) { doos.classList.add('kunstb'); doos.innerHTML = Kunst.svg(b.slice(2)); return null; }
  if (typeof b === 'string') { const s = b.slice(5), twee = s === 'lr'; doos.innerHTML = `<svg viewBox="${twee ? '-8 -6 236 140' : '-20 -6 146 140'}" role="img" aria-label="${twee ? 'Twee handen' : s === 'l' ? 'Linkerhand' : 'Rechterhand'} met vingernummers">${twee ? HAND(1, 0, 1) + HAND(0, 120, 0) : HAND(s === 'l', 0, s === 'l')}</svg>`; return null; }
  if (b.groot) { doos.append(mk('div', { className: 'lesgroot', textContent: b.groot })); return null; }
  if (b.wig) { doos.innerHTML = '<svg viewBox="0 0 220 70" role="img" aria-label="Harder en zachter"><path d="M100 12L12 35L100 58M120 12L208 35L120 58" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'; return null; }
  if (b.herhaal) { doos.innerHTML = `<svg viewBox="0 0 220 80" role="img" aria-label="Herhalingsteken">${[16, 28, 40, 52, 64].map(y => `<path d="M10 ${y}H204" stroke="currentColor" opacity=".6"/>`).join('')}<path d="M194 16V64" stroke="currentColor" stroke-width="1.500"/><path d="M202 16V64" stroke="currentColor" stroke-width="6"/><circle cx="184" cy="34" r="3.200" fill="currentColor"/><circle cx="184" cy="46" r="3.200" fill="currentColor"/><g fill="currentColor"><ellipse cx="50" cy="52" rx="7" ry="5" transform="rotate(-20 50 52)"/><ellipse cx="95" cy="40" rx="7" ry="5" transform="rotate(-20 95 40)"/><ellipse cx="140" cy="46" rx="7" ry="5" transform="rotate(-20 140 46)"/><path d="M56 50V14M101 38V6M146 44V10" stroke="currentColor" stroke-width="1.700"/></g></svg>`; return null; }
  const vel = mk('div', { className: 'papier' + (b.rit ? ' laag' : '') }); doos.append(vel); let el = null; const teken = () => { if (!vel.isConnected || !vel.clientWidth) return; el = b.rit ? Tr.ritmeblad(vel, b.rit) : Tr.balkje(vel, b.n, b.sl, b.n.map(() => !!b.mol)); el.forEach(e => e.classList.add('nt')); }; Tr.bladKlaar().then(teken); return { zet: (i, k) => el?.[i]?.classList.add(k) };
}
export function les(id) {
  const L = AL.find(x => x.id === id); if (!L) return ga('route'); const n = L.s.length, s = Tr.scherm(L.t, '', 'route'); let nr = 0, taak = null, fout = 0, stopT = null, kl = '';
  const k = new Tr.Toetsen(s.kl, { van: 60, tot: 72, namen: A.inst.trnamen !== false, neer: p => speel(p) }); s.kn.append(Tr.namenKnop(() => k), Tr.micKnop(p => { k.licht(p, 'zwak', 200); speel(p, 'mic'); }));
  const st = Tr.stippen(n), beeld = mk('div'), kop = mk('h2'), tekst = mk('p', { className: 'lestekst' }), vak = mk('div', { className: 'lesvak' }), hulp = mk('p', { className: 'spelh', role: 'status' }), knop = mk('div', { className: 'lesk' }), blok = mk('div', { className: 'lesblok' }, beeld, mk('div', { className: 'lesin' }, kop, tekst, vak, hulp)); s.veld.classList.add('lesveld'); s.veld.append(st, blok, knop);
  const verder = (t = nr === n - 1 ? 'Klaar' : 'Verder', wit = true) => { const v = mk('button', { className: 'zacht' + (wit ? ' wit' : ''), textContent: t, onclick: () => stap(nr + 1) }); knop.replaceChildren(nr ? mk('button', { className: 'zacht', textContent: 'Vorige', onclick: () => stap(nr - 1) }) : '', v); return v; };
  let zelf = false; // speelde je zelf in deze les, dan gaat hij vanzelf verder
  const goed = () => { st.zet(nr, 'ja'); const v = verder(); Tr.feest(v, 8); v.focus({ preventScroll: true }); hulp.scrollIntoView({ block: 'nearest' }); };
  const stop = () => { stopT?.(); stopT = null; };
  function stap(i) {
    if (i >= n) return klaar(); stop(); s.bezig(); taak = null; nr = i; const x = L.s[i]; for (let q = 0; q < n; q++) if (st.children[q].className !== 'ja') st.zet(q, q === i ? 'nu' : ''); s.sub.textContent = `Stap ${i + 1} van ${n}`; const r = x.kl || [60, 72]; if (kl !== r + '') { kl = r + ''; k.bouw(...r); } k.dof(); A.hoor(null); hulp.textContent = ''; vak.replaceChildren(); kop.textContent = x.k; tekst.textContent = x.u; const pap = zetBeeld(beeld, x.b);
    if (!rustig) blok.animate({ opacity: [0, 1], transform: ['translateX(18px)', 'none'] }, { duration: 240, easing: 'cubic-bezier(.3,.7,.2,1)' });
    for (const p of x.licht?.r || []) k.licht(p, 'r'); for (const p of x.licht?.l || []) k.licht(p, 'l'); for (const p in x.v || {}) k.vinger(+p, x.v[p]);
    if (x.hoor) { const b = mk('button', { className: 'zacht hoork', onclick: () => { stop(); metGeluid(() => { if (nr !== i) return; b.classList.add('aan'); const h = laatHoren(x.hoor, 96, x.o ? null : ([p, d]) => { for (const q of [].concat(p)) if (q) k.licht(q, q < 60 ? 'l' : 'r', Math.max(160, d * 560)); }); const t = klok(() => b.classList.remove('aan'), h.duur * 1000); stopT = () => { clearTimeout(t); h.stop(); b.classList.remove('aan'); }; }); } }, ik('klank'), 'Luister'); vak.append(b); }
    if (x.o) { const v = mk('div', { className: 'antw' }, ...x.o.map((t, q) => mk('button', { textContent: t, onclick: e => { if (v.dataset.af) return; const b = e.currentTarget; if (q === x.g) { v.dataset.af = 1; b.classList.add('goed'); hulp.textContent = x.uit; A.klank.start(); A.klank.noot(72, 0, .5, .5); A.klank.noot(76, A.klank.nu + .09, .7, .5); goed(); } else { fout++; b.classList.add('fout'); b.disabled = true; hulp.textContent = 'Dat is het niet. Probeer een ander antwoord.'; } } }))); vak.append(v); verder(null || 'Overslaan', false); }
    else if (x.doe) { taak = { x, pap, j: 0, in_: new Set(), op: new Set(), mis: 0 }; vak.append(Tr.waar(...r)); if (x.b?.n && x.b.n.length !== x.doe.length) taak.pap = null; wacht(); verder('Overslaan', false); }
    else if (x.tik) tikstap(x, i); else { st.zet(i, 'nu'); verder(); }
  }
  const doel = () => [].concat(taak.x.doe[taak.j]), wacht = () => { const d = doel(), n = taak.x.doe.length; A.hoor(d); hulp.textContent = n > 1 ? `${taak.j} van ${n}` : ''; if (!taak.x.blind || taak.mis > 1) for (const p of d) k.licht(p, p < 60 ? 'l' : 'r'); };
  // elk octaaf telt. Vraagt de les om twee verschillende C's, dan moeten het wel twee verschillende toetsen zijn
  function speel(p, van) {
    s.bezig(); if (!taak) return; const d = doel(), nu = performance.now(); if (taak.op.has(p)) return;
    if (van === 'mic' && taak.v && p !== taak.v.p && Tr.zelfde(p, taak.v.p) && nu - taak.v.t < 180) return; // de boventoon van dezelfde aanslag
    const vrij = d.filter(q => !taak.in_.has(q)), e = vrij.includes(p) ? p : vrij.find(q => Tr.zelfde(p, q));
    if (e == null && d.some(q => Tr.zelfde(p, q))) return;
    if (e == null) { fout++; taak.mis++; k.licht(p, 'fout', 380); hulp.textContent = taak.x.blind && taak.mis > 1 ? 'De goede toets licht op.' : `Dat is de ${A.naam(p)}. Kijk nog eens.`; if (taak.mis > 1) klok(() => taak && wacht(), 420); return; }
    if (taak.v && taak.v.e !== e && Tr.zelfde(taak.v.e, e) && taak.v.p === p) { hulp.textContent = `Dat is dezelfde ${A.naam(p)}. Zoek er nog een.`; return; }
    taak.v = { p, e, t: nu }; taak.op.add(p); taak.in_.add(e); k.licht(e, 'goed', 420); if (taak.in_.size < d.length) return; taak.pap?.zet(taak.j, 'ok'); taak.j++; taak.in_ = new Set(); taak.op = new Set(); taak.mis = 0; if (taak.j >= taak.x.doe.length) { taak = null; A.hoor(null); hulp.textContent = ['Dat klinkt goed.', 'Precies zo.', 'Gelukt.', 'Mooi.'][nr % 4]; goed(); zelf = true; if (A.inst.vanzelf !== false) { const i = nr; klok(() => { if (nr === i && !taak) stap(i + 1); }, 1700); } } else { const mijn = taak; klok(() => taak === mijn && wacht(), 130); }
  }
  function tikstap(x, i) { // vier tikken vooraf, dan jij
    const tel = 60 / (x.bpm || 76), som = x.tik.reduce((a, b) => a + Math.abs(b), 0) / 4, slag = []; { let t = 0; for (const d of x.tik) { if (d > 0) slag.push(t); t += Math.abs(d) / 4; } }
    const baan = mk('div', { className: 'baan' }, ...Array.from({ length: som }, (_, q) => mk('u', { style: `left:${q / som * 100}%` })), mk('b')), vlak = mk('button', { className: 'zacht tikk', textContent: 'Tik hier' }), begin = mk('button', { className: 'zacht wit', textContent: 'Begin' }); { let t = 0; for (const d of x.tik) { const b = Math.abs(d) / 4; if (d > 0) baan.insertBefore(mk('i', { style: `left:${t / som * 100}%;width:calc(${b / som * 100}% - 4px)` }), baan.lastChild); t += b; } } const vakken = [...baan.querySelectorAll('i')], streep = baan.lastChild; vak.append(baan, begin); let t0 = 0, raak = [], loopt = false; const nu = () => A.klank.nu - A.klank.traag;
    const tik = () => { s.bezig(); if (!loopt) return; const t = (nu() - t0) / tel; let b = -1, af = 9; slag.forEach((q, j) => { const a = Math.abs(q - t); if (raak[j] == null && a < af) { af = a; b = j; } }); vlak.animate?.({ transform: ['scale(.96)', 'none'] }, 140); if (b < 0 || af > .42) return; raak[b] = af * tel; vakken[b].className = af * tel < .09 ? 'ja' : 'net'; };
    const toets = e => { if (e.key === ' ' && !e.repeat && loopt) { e.preventDefault(); tik(); } }; addEventListener('keydown', toets); vlak.onpointerdown = e => { e.preventDefault(); tik(); }; vlak.onclick = e => { if (!e.detail) tik(); }; tikstap.tik = tik; tikstap.slag = () => ({ t0, tel, slag });
    begin.onclick = () => metGeluid(() => { if (nr !== i) return; begin.replaceWith(vlak); raak = []; vakken.forEach(v => v.className = ''); t0 = A.klank.nu + .35 + 4 * tel; for (let q = 0; q < 4 + som; q++) A.klank.tik(t0 + (q - 4) * tel, q === 0 || q === 4); loopt = true; hulp.textContent = 'Luister naar de tel'; const uit = Tr.beeld(() => { if (nr !== i) return uit(); const t = (nu() - t0) / tel; if (t < -.3) hulp.textContent = `Nog ${Math.ceil(-t)}`; else if (t < som) hulp.textContent = 'Tik mee'; streep.style.opacity = t > -.1 && t < som ? 1 : 0; streep.style.left = Math.max(0, t) / som * 100 + '%'; if (t > som + .3) { uit(); loopt = false; const r = raak.filter(q => q != null).length, pc = r / slag.length; hulp.textContent = pc >= .75 ? `${r} van ${slag.length} raak. Je zit in de maat.` : `${r} van ${slag.length} raak. Luister eerst naar de tikken en probeer het nog eens.`; begin.textContent = 'Nog een keer'; begin.className = 'zacht'; vlak.replaceWith(begin); if (pc >= .75) goed(); else fout++; } }); stopT = () => { loopt = false; uit(); removeEventListener('keydown', toets); }; });
    verder('Overslaan', false); opruim(() => removeEventListener('keydown', toets));
  }
  function klaar() {
    stop(); const nieuw = !af(id); klaarZet(id); const v = AL[AL.findIndex(x => x.id === id) + 1], hfd = nieuw && AL.filter(x => x.h === L.h).every(x => af(x.id)), oef = L.oef ? () => ga(L.oef) : L.stuk ? () => { A.kiesStuk(L.stuk); ga('lied'); } : null;
    s.veld.classList.remove('lesveld'); Tr.uitslag(s, { pc: fout < 3 ? 96 : 80, prent: hfd ? ROUTE[L.h].p : null, groot: hfd ? 'Hoofdstuk af' : 'Gelukt', kop: L.z, zin: hfd ? `Je hebt alle lessen van ${ROUTE[L.h].t.toLowerCase()} gedaan.` : oef ? L.stuk ? 'Dit past er goed bij: speel het in een echt stuk.' : 'Wil je dit vaker doen? Er is een oefening voor.' : 'Morgen nog een keer herhalen en het blijft hangen.', hoofd: v ? { t: 'Volgende les', o: v.t, f: () => ga('les/' + v.id) } : { t: 'Naar de stukken', f: () => ga('bibliotheek') }, door: oef, doorT: L.stuk ? 'Speel het stuk' : 'Oefening', vanzelf: zelf && !!v, weer: () => { Tr.sluit(); les(id); }, terug: 'trainen' }); s.el.querySelector('.groot')?.classList.add('woord');
  }
  stap(0); Tr.proef.les = { get taak() { return taak; }, get nr() { return nr; }, get stap() { return L.s[nr]; }, speel, tik: () => tikstap.tik?.(), slag: () => tikstap.slag?.() };
}

/* ---------- woordenlijst ---------- */
export function woorden() {
  const lijst = mk('div', { className: 'wrd' }); let nu = null;
  const vul = q => { const l = WOORDEN.filter(([w, u]) => (w + ' ' + u).toLowerCase().includes(q)).sort((a, b) => a[0].localeCompare(b[0], 'nl')); lijst.replaceChildren(...(l.length ? l.map(([w, u, h]) => { const e = mk(h ? 'button' : 'div', { className: 'wr' }, mk('span', {}, mk('b', { textContent: w }), mk('small', { textContent: u })), h ? ik('klank') : null); if (h) { e.setAttribute('aria-label', `${w}. ${u} Tik om te horen.`); e.onclick = () => metGeluid(() => { nu?.stop(); nu?.e.classList.remove('aan'); const r = laatHoren(h, 84); nu = { ...r, e }; e.classList.add('aan'); klok(() => e.classList.remove('aan'), r.duur * 1000); }); } return e; }) : [mk('p', { className: 'stil', textContent: 'Dit woord staat er niet bij.' })])); };
  const v = mk('input', { type: 'search', placeholder: 'Zoek een woord', oninput: () => vul(v.value.trim().toLowerCase()) }); v.setAttribute('aria-label', 'Zoek een woord');
  pg.append(mk('div', { className: 'in2 smal' }, mk('div', { className: 'nivkop' }, mk('button', { className: 'ik', 'aria-label': 'Terug', onclick: () => ga('trainen') }, ik('links')), hoes('t-woorden'), mk('h1', { textContent: 'Woordenlijst' }), mk('p', { className: 'op', textContent: 'Woorden die je tegenkomt in bladmuziek. Staat er een luidspreker bij, dan kun je het horen.' })), mk('div', { className: 'zoekvak' }, v), lijst)); vul('');
}

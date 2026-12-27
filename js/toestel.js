// De app op je eigen toestel: werkt zonder internet, staat op het beginscherm en haalt zelf nieuwe versies op.
import { Bewaar } from './bewaar.js';
import { mk, ik } from './basis.js';
export const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
export const alsApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
export const Toestel = { klaar: false, nieuw: false, vraag: null, bij: null, reg: null };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); Toestel.vraag = e; Toestel.bij?.(); }); addEventListener('appinstalled', () => { Toestel.vraag = null; Toestel.bij?.(); });

let herladen = false;
export async function start(bezig, bij) {
  Toestel.bij = bij; const lokaal = /^(localhost|127\.)/.test(location.hostname); if (!('serviceWorker' in navigator) || lokaal && !/offline/.test(location.search)) return; const sw = navigator.serviceWorker, begin = performance.now();
  sw.addEventListener('controllerchange', () => { if (herladen) location.reload(); });
  try {
    const r = Toestel.reg = await sw.register('sw.js', { updateViaCache: 'none' });
    const wacht = () => { if (!r.waiting || !sw.controller) return; if (performance.now() - begin < 4000 && !bezig()) return werkBij(); Toestel.nieuw = true; bij(true); }; wacht(); // bij het openen meteen, tijdens het oefenen pas als jij het wilt
    r.addEventListener('updatefound', () => { const n = r.installing; n?.addEventListener('statechange', () => { if (n.state === 'installed') wacht(); }); });
    sw.ready.then(() => { Toestel.klaar = true; bij(); }); let laatst = Date.now(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - laatst > 36e5) { laatst = Date.now(); r.update().catch(() => {}); } });
  } catch (e) { console.warn('Offline niet beschikbaar', e); }
}
export function werkBij() { const w = Toestel.reg?.waiting; if (!w) return; herladen = true; Promise.resolve(Bewaar.spoel()).finally(() => w.postMessage('over')); }

const stap = (n, ...t) => mk('li', {}, ...t);
export function uitleg() {
  const p = t => mk('p', { className: 'stil', textContent: t });
  if (alsApp()) return [mk('p', { textContent: 'Dit is de app van je beginscherm. Zo hoort het.' })];
  if (iOS) return [mk('p', { textContent: 'Doe dit in Safari, dan heb je een echt pictogram en het hele scherm.' }),
    mk('ol', { className: 'stapl' }, stap(1, 'Tik op ', mk('b', { textContent: 'Deel' }), ', het vierkantje met de pijl ', ik('deel'), '. Zie je dat niet? Tik dan eerst op de drie puntjes.'), stap(2, 'Kies ', mk('b', { textContent: 'Zet op beginscherm' }), '. Soms moet je daarvoor naar beneden vegen.'), stap(3, 'Tik op ', mk('b', { textContent: 'Voeg toe' }), ' en open de app voortaan vanaf je beginscherm.')),
    p('De app op je beginscherm begint leeg. Heb je hier al geoefend? Maak dan eerst een reservekopie en zet die daar terug.')];
  if (Toestel.vraag) return [mk('p', { textContent: 'Dan opent hij in een eigen venster en werkt hij zonder internet.' }), mk('div', { className: 'kn' }, mk('button', { className: 'knop vol', textContent: 'Installeer', onclick: async e => { const v = Toestel.vraag; if (!v) return; e.target.disabled = true; v.prompt(); await v.userChoice; Toestel.vraag = null; Toestel.bij?.(); } }))];
  return [mk('p', { textContent: 'Open het menu van je browser en kies App installeren of Toevoegen aan startscherm.' })];
}
// kaartje op de start: eerst het beginscherm, later een herinnering aan de reservekopie
const DAG = 864e5;
export function kaartje(open, slaOp) {
  const i = Bewaar.inst, nu = Date.now(), maak = (t, o, k, doe, later) => { const e = mk('section', { className: 'tipk' }, mk('div', {}, mk('b', { textContent: t }), mk('p', { textContent: o })), mk('div', { className: 'kn' }, mk('button', { className: 'knop vol', textContent: k, onclick: doe }), mk('button', { className: 'knop', textContent: 'Later', onclick: () => { later(); e.remove(); } }))); return e; };
  if (!alsApp() && (iOS || matchMedia('(pointer:coarse)').matches) && nu > (i.schermLater || 0)) return maak('Zet de app op je beginscherm', iOS ? 'Safari kan je voortgang wissen als je een week niet oefent. Op je beginscherm blijft hij staan, en werkt hij zonder internet.' : 'Dan werkt hij zonder internet en blijft je voortgang staan.', 'Zo doe je dat', () => open('scherm'), () => Bewaar.zetInst({ schermLater: nu + 7 * DAG }));
  const dagen = Object.keys(Bewaar.voortgang.dagen?.d || {}).length; if (dagen >= 2 && nu - (i.kopieOp || 0) > 7 * DAG && nu > (i.kopieLater || 0)) { const e = maak('Sla je voortgang op', i.kopieOp ? 'Je laatste extra kopie is meer dan een week oud.' : 'De app bewaart alles zelf, maar alleen op dit toestel. Met een extra kopie raak je niets kwijt.', 'Opslaan', async () => { const r = await slaOp(); if (r) e.replaceChildren(mk('b', { textContent: r })); }, () => Bewaar.zetInst({ kopieLater: nu + 3 * DAG })); return e; }
  return null;
}

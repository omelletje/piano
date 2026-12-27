// Kleine hulpjes die de oefeningen, lessen en het dorp delen.
const D = document;
export const mk = (t, p = {}, ...k) => { const e = D.createElement(t); for (const a in p) a in e ? e[a] = p[a] : e.setAttribute(a, p[a]); e.append(...k.filter(x => x != null && x !== false)); return e; };
export const ik = n => { const s = D.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = D.createElementNS('http://www.w3.org/2000/svg', 'use'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#i-' + n); s.append(u); return s; };
export const rustig = matchMedia('(prefers-reduced-motion:reduce)').matches, ga = h => { location.hash = h; };
export const weg = []; // wat er bij het verlaten van een scherm opgeruimd moet worden
export const opruim = f => { weg.push(f); }, ruimOp = () => weg.splice(0).forEach(f => f());
export const klok = (f, ms) => { const t = setTimeout(f, ms); weg.push(() => clearTimeout(t)); return t; };
export const beeld = f => { let aan = true, id = 0; const g = () => { if (!aan) return; f(); if (aan) id = requestAnimationFrame(g); }, uit = () => { aan = false; cancelAnimationFrame(id); }; id = requestAnimationFrame(g); weg.push(uit); return uit; };
// na een geslaagde les of stap gaat de app vanzelf door, zodat je handen op de piano kunnen blijven. Elke tik ergens anders houdt hem tegen
export function vanzelf(knop, doe, sec = 5) {
  if (!knop) return; const w = mk('button', { className: 'wachtk', textContent: 'Wacht even' }); let t = 0; const zie = () => knop.isConnected && knop.getClientRects().length > 0;
  const stop = () => { clearTimeout(t); t = 0; knop.classList.remove('vanzelf'); w.remove(); removeEventListener('pointerdown', tik, true); removeEventListener('keydown', stop, true); D.removeEventListener('visibilitychange', stop); }, tik = e => { if (!knop.contains(e.target)) stop(); };
  knop.style.setProperty('--sec', sec + 's'); knop.classList.add('vanzelf'); knop.after(w); w.onclick = stop; knop.addEventListener('click', stop, { once: true }); addEventListener('pointerdown', tik, true); addEventListener('keydown', stop, true); D.addEventListener('visibilitychange', stop);
  t = setTimeout(() => { const ja = zie(); stop(); if (ja) doe(); }, sec * 1000); return stop;
}

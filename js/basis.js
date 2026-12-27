// Kleine hulpjes die de oefeningen, lessen en het dorp delen.
const D = document;
export const mk = (t, p = {}, ...k) => { const e = D.createElement(t); for (const a in p) a in e ? e[a] = p[a] : e.setAttribute(a, p[a]); e.append(...k.filter(x => x != null && x !== false)); return e; };
export const ik = n => { const s = D.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = D.createElementNS('http://www.w3.org/2000/svg', 'use'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#i-' + n); s.append(u); return s; };
export const rustig = matchMedia('(prefers-reduced-motion:reduce)').matches, ga = h => { location.hash = h; };
export const weg = []; // wat er bij het verlaten van een scherm opgeruimd moet worden
export const opruim = f => { weg.push(f); }, ruimOp = () => weg.splice(0).forEach(f => f());
export const klok = (f, ms) => { const t = setTimeout(f, ms); weg.push(() => clearTimeout(t)); return t; };
export const beeld = f => { let aan = true, id = 0; const g = () => { if (!aan) return; f(); if (aan) id = requestAnimationFrame(g); }, uit = () => { aan = false; cancelAnimationFrame(id); }; id = requestAnimationFrame(g); weg.push(uit); return uit; };

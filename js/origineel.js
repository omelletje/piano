// Het originele geluid van een zelf toegevoegd nummer. Blijft op dit toestel staan; de balken volgen de opname, zodat het geluid nooit hapert.
let dbp = null; const db = () => dbp ??= new Promise((ok, nee) => { const r = indexedDB.open('pianoleren-geluid', 1); r.onupgradeneeded = () => r.result.createObjectStore('g'); r.onsuccess = () => ok(r.result); r.onerror = () => nee(r.error); r.onblocked = () => nee(Error('bezet')); }).catch(e => { dbp = null; throw e; });
const doe = async (mode, f) => { const d = await db(); return new Promise((ok, nee) => { const t = d.transaction('g', mode), r = f(t.objectStore('g')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => nee(t.error); }); };
export const Origineel = {
  el: null, id: null, klaar: false, punten: null, mem: new Map(),
  async bewaar(id, b) { this.mem.set(id, b); try { await navigator.storage?.persist?.(); } catch {} try { const ab = await b.arrayBuffer(); await doe('readwrite', s => s.put({ ab, type: b.type || '' }, id)); return true; } catch { return false; } },
  async weg(id) { this.mem.delete(id); if (this.id === id) this.los(); try { await doe('readwrite', s => s.delete(id)); } catch {} },
  los() { if (this.el) { this.el.pause(); this.el.removeAttribute('src'); this.el.load(); } if (this.url) URL.revokeObjectURL(this.url); this.url = null; this.id = null; this.klaar = false; this.mis = false; },
  async kies(id, org) { // org: [[tik, seconde in de opname], ...]
    this.punten = org; if (this.id === id && (this.klaar || this.mis)) return this.klaar; this.los(); if (!org || org.length < 2) return false; this.id = id; let b = this.mem.get(id);
    if (!b) try { const r = await doe('readonly', s => s.get(id)); if (r) b = new Blob([r.ab], { type: r.type }); } catch {} if (this.id !== id) return false; if (!b) { this.mis = true; return false; }
    if (!this.el) { this.el = document.createElement('audio'); this.el.setAttribute('playsinline', ''); } const e = this.el; e.preload = 'auto'; e.preservesPitch = e.webkitPreservesPitch = true; e.onerror = () => { this.klaar = false; }; e.src = this.url = URL.createObjectURL(b); e.load(); this.klaar = true; return true;
  },
  lijn(x, a, b) { const P = this.punten; let i = 1; while (i < P.length - 1 && P[i][a] < x) i++; const p = P[i - 1], q = P[i]; return p[b] + (x - p[a]) * (q[b] - p[b]) / (q[a] - p[a] || 1); },
  sec(tik) { return this.lijn(tik, 0, 1); }, tik(sec) { return this.lijn(sec, 1, 0); },
  speel(sec, snel, vol) { const e = this.el; e.volume = Math.min(1, vol); e.playbackRate = e.defaultPlaybackRate = Math.max(.25, Math.min(2, snel)); if (Math.abs(e.currentTime - sec) > .04) e.currentTime = Math.max(0, sec); if (e.paused) { this.wil = performance.now(); e.play().catch(f => { if (f?.name !== 'AbortError') this.klaar = false; }); } },
  // binnen de tik van de gebruiker even aanzetten, dan mag het geluid na het aftellen vanzelf starten
  ontgrendel() { const e = this.el; if (e?.paused) { e.play().catch(() => {}); e.pause(); } },
  pauze() { if (this.el && !this.el.paused) this.el.pause(); },
  get loopt() { const e = this.el; return !!e && !e.paused && !e.seeking && e.readyState > 2; }, get uit() { const e = this.el; return !e || e.ended; }
};

// Bewaren op dit toestel. Voortgang en instellingen staan in localStorage met een kopie in IndexedDB; eigen liedjes staan in IndexedDB, daar past veel meer in.
const L = 'pianoleren.'; const lees = (k, d) => { try { return JSON.parse(localStorage.getItem(L + k)) ?? d; } catch { return d; } }, schrijf = (k, v) => { try { v === null ? localStorage.removeItem(L + k) : localStorage.setItem(L + k, JSON.stringify(v)); return true; } catch { return false; } };
const pak = l => JSON.stringify({ ts: l.ts, fifths: l.fifths, opmaat: l.opmaat || 0, eind: l.eind, tempo: l.tempo.map(e => [Math.round(e.t), +e.bpm.toFixed(2)]), n: l.noten.map(n => [n.t, n.d, n.p, n.h, Math.round((n.v || .7) * 100), n.f || 0, n.vast ? 1 : 0, n.tpc ?? null, n.st || 0]), org: l.org ? l.org.map(x => [Math.round(x[0]), +x[1].toFixed(3)]).flat() : undefined, ped: l.ped?.length ? l.ped.flat() : undefined, strak: l.strak || undefined });
const pakUit = s => { const o = typeof s === 'string' ? JSON.parse(s) : s; return { strak: o.strak, ped: o.ped ? Array.from({ length: o.ped.length / 2 }, (_, i) => [o.ped[i * 2], o.ped[i * 2 + 1]]) : undefined, ts: o.ts, fifths: o.fifths, opmaat: o.opmaat, eind: o.eind, org: o.org?.length > 3 ? Array.from({ length: o.org.length / 2 }, (_, i) => [o.org[i * 2], o.org[i * 2 + 1]]) : undefined, tempo: o.tempo.map(([t, bpm]) => ({ t, bpm })), noten: o.n.map(([t, d, p, h, v, f, vast, tpc, st]) => ({ t, d, p, h, v: v / 100, f, vast, tpc: tpc ?? undefined, st: st || undefined })) }; };
let dbp = null; const db = () => dbp ??= new Promise((ok, nee) => { const r = indexedDB.open('pianoleren-data', 1); r.onupgradeneeded = () => r.result.createObjectStore('d'); r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); dbp = null; }; r.result.onclose = () => { dbp = null; }; ok(r.result); }; r.onerror = () => nee(r.error); }).catch(e => { dbp = null; throw e; });
const doe = async (mode, f) => { const d = await db(); return new Promise((ok, nee) => { const t = d.transaction('d', mode), u = f(t.objectStore('d')); t.oncomplete = () => ok(u); t.onerror = t.onabort = () => nee(t.error || Error('opslag')); }); };
const zet = (k, w) => doe('readwrite', s => { w ? s.put(w, k) : s.delete(k); });
export const Bewaar = {
  inst: lees('inst', {}), liedjes: lees('liedjes', {}), voortgang: lees('voortgang', {}), db: false, bij: null, vol: false, vuil: new Set(),
  // draait voor de app start (begin.js): haalt alles op, en zet liedjes van een oudere versie over
  async open() {
    const [ks, ws] = await doe('readonly', s => [s.getAllKeys(), s.getAll()]).then(r => r.map(x => x.result)), er = new Set(ks), over = []; if (!Object.keys(this.inst).length) { const i = ks.indexOf('inst'); if (i >= 0) { Object.assign(this.inst, ws[i]); schrijf('inst', this.inst); } }
    ks.forEach((k, i) => { const m = /^(liedjes|voortgang)\/(.+)$/.exec(k); if (!m) return; const o = this[m[1]][m[2]]; if (!o || (ws[i].gew || 0) > (o.gew || 0)) this[m[1]][m[2]] = ws[i]; });
    for (const s of ['liedjes', 'voortgang']) for (const id in this[s]) { const k = s + '/' + id, i = ks.indexOf(k); if (!er.has(k) || ws[i] !== this[s][id] && (ws[i].gew || 0) < (this[s][id].gew || 0)) over.push([k, this[s][id]]); }
    if (over.length) await doe('readwrite', s => { for (const [k, w] of over) s.put(w, k); });
    this.db = true; schrijf('liedjes', null); schrijf('voortgang', this.voortgang); this.bij?.();
  },
  zetInst(o) { Object.assign(this.inst, o); schrijf('inst', this.inst); this.later('inst'); },
  lied(id) { const l = this.liedjes[id]; return l ? { id, titel: l.titel, maker: l.maker, bron: l.bron, octaafOnzeker: l.octaafOnzeker, ...pakUit(l.data) } : null; },
  // geeft terug of het gelukt is
  zetLied(l) { const d = this.liedjes[l.id] = { titel: l.titel, maker: l.maker || '', bron: l.bron || '', octaafOnzeker: !!l.octaafOnzeker, data: pak(l), gew: Date.now(), gemaakt: this.liedjes[l.id]?.gemaakt || Date.now() }; this.vast(); return this.stuur('liedjes', l.id, d); },
  weg(id, houd) { delete this.liedjes[id]; if (houd) { this.stuur('liedjes', id, null); return; } delete this.voortgang[id]; schrijf('voortgang', this.voortgang); this.stuur('liedjes', id, null); this.stuur('voortgang', id, null); },
  zetVoortgang(id, o) { this.voortgang[id] = { ...(this.voortgang[id] || {}), ...o, gew: Date.now() }; schrijf('voortgang', this.voortgang); this.vast(); this.later('voortgang/' + id); },
  later(k) { this.vuil.add(k); clearTimeout(this.vt); this.vt = setTimeout(() => this.spoel(), 1500); },
  spoel() { if (!this.db || !this.vuil.size) return; const l = [...this.vuil]; this.vuil.clear(); return doe('readwrite', s => { for (const k of l) { const w = k === 'inst' ? this.inst : this.voortgang[k.slice(10)]; if (w) s.put(w, k); } }).catch(() => l.forEach(k => this.vuil.add(k))); },
  async stuur(soort, id, d) { if (soort === 'voortgang' && !d) this.vuil.delete('voortgang/' + id); try { await zet(soort + '/' + id, d); this.vol = false; } catch { this.vol = soort === 'liedjes' && !schrijf('liedjes', this.liedjes); } return !this.vol; },
  // vraagt de browser om deze gegevens niet op te ruimen
  vast() { if (this.gevraagd) return; this.gevraagd = true; try { navigator.storage?.persist?.()?.catch?.(() => {}); } catch {} }
};
addEventListener('pagehide', () => Bewaar.spoel()); document.addEventListener('visibilitychange', () => { if (document.hidden) Bewaar.spoel(); });

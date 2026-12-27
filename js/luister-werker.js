// Draait naast de app, zodat het beeld vloeiend blijft.
importScripts('luister.js', '../lib/sjablonen.js'); Luister.laadSjablonen(self.SJABLONEN); let h = null, teller = 0;
onmessage = e => { const m = e.data; if (m.sr) h = Luister.maakHerkenner(m.sr); else if (m.verwacht) h?.zet(m.verwacht, m.stil); else if (m.vrij) m.vrij.forEach(p => h?.vrij(p)); else if (h) { const uit = h.voed(m.x, m.t); if (uit.length || ++teller % 4 === 0) postMessage({ uit, niveau: h.niveau }); } };

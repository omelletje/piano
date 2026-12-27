// Klank: echte vleugelopnamen (Salamander Grand Piano, Alexander Holm, CC-BY 3.0), precies op tijd ingepland.
export class Klank {
  constructor() { this.buf = new Map(); this.zacht = new Map(); this.stem = new Set(); this.raw = new Map(); this.laadt = null; }
  start() { // moet vanuit een tik van de gebruiker komen
    if (this.ctx?.state === 'closed') this.ctx = null;
    if (this.ctx && this.ctx.state !== 'running' && this.dood > 1) { this.ctx.onstatechange = null; this.ctx.close().catch(() => {}); this.ctx = null; this.stem.clear(); this.net = []; this.ped = undefined; this.nieuw?.(); } // na een telefoontje blijft het geluid soms hangen
    if (!this.ctx) { this.dood = 0; const C = window.AudioContext || window.webkitAudioContext; this.ctx = new C({ latencyHint: 'interactive' }); const c = this.ctx; c.onstatechange = () => { if (this.ctx === c) this.wissel?.(c.state); }; const k = c.createDynamicsCompressor(), na = c.createGain(); k.threshold.value = -9; k.knee.value = 8; k.ratio.value = 14; k.attack.value = .002; k.release.value = .16; na.gain.value = .72; this.uit = c.createGain(); this.uit.gain.value = this.sterkte; this.uit.connect(k); k.connect(na).connect(c.destination);
      // zachte zaalklank: korte, donker uitstervende galm
      try { const n = Math.round(c.sampleRate * 1.5), ir = c.createBuffer(2, n, c.sampleRate); for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); let y = 0; for (let i = 0; i < n; i++) { const t = i / c.sampleRate, a = .5 * Math.exp(-t * 1.6) + .06; y += a * ((Math.random() * 2 - 1) - y); d[i] = t < .012 ? 0 : y * Math.exp(-t * 4.4); } } const zaal = c.createConvolver(), nat = c.createGain(); zaal.buffer = ir; nat.gain.value = .22; this.uit.connect(zaal).connect(nat).connect(k); this.nat = nat; } catch {}
      this.laad(); }
    try { if (navigator.audioSession) navigator.audioSession.type = this.mic ? 'play-and-record' : 'playback'; } catch {}
    // een stil geluidje via een gewone speler: zo klinkt de piano op een iPhone ook als het belknopje op stil staat
    if (!this.mic) { if (!this.el) { this.el = document.createElement('audio'); this.el.src = 'lib/stil.mp3'; this.el.loop = true; this.el.setAttribute('playsinline', ''); } this.el.play().catch(() => {}); } else this.rust();
    if (this.ctx.state === 'running') { this.dood = 0; return Promise.resolve(); } const c = this.ctx; return Promise.race([c.resume().catch(() => {}), new Promise(r => setTimeout(r, 1500))]).then(() => { if (this.ctx === c) this.dood = c.state === 'running' ? 0 : this.dood + 1; });
  }
  pedaal(aan) { if (this.nat && this.ped !== aan) { this.ped = aan; this.nat.gain.setTargetAtTime(aan ? .34 : .2, this.ctx.currentTime, .12); } } // open snaren zingen mee
  async klaarMet(ms) { const e = performance.now() + ms; while (this.buf.size < 24 && performance.now() < e) await new Promise(r => setTimeout(r, 60)); } // wacht even op de vleugelopnamen
  rust() { this.el?.pause(); }
  get klinkt() { return this.ctx?.state === 'running'; }
  zetVolume(v) { this.sterkte = (v / 100) ** 1.5 * 2.1; if (this.uit) this.uit.gain.setTargetAtTime(this.sterkte, this.ctx.currentTime, .02); }
  // haalt de middelste tonen alvast op, zodat een lied meteen als piano klinkt
  async vooraf() { if (this.ctx || navigator.connection?.saveData) return; for (const n of ['C4', 'Ds4', 'A3', 'Fs3', 'Fs4', 'A4', 'Ds3', 'C5', 'C3', 'Ds5', 'A2', 'Fs5', 'Fs2', 'A5', 'Ds2', 'C6', 'C2', 'Ds6', 'A1', 'Fs6', 'Fs1', 'A6', 'Ds1', 'C7', 'C1']) { if (this.ctx) return; try { const r = await fetch('klank/' + n + '.mp3'); if (r.ok) this.raw.set(n, await r.arrayBuffer()); } catch { return; } } }
  laad() { // middelste tonen eerst
    this.van = performance.now(); const N = { C: 0, Ds: 3, Fs: 6, A: 9 }, l = []; for (let o = 0; o <= 8; o++) for (const n in N) { const p = N[n] + 12 * (o + 1); if (p >= 21 && p <= 108) l.push([p, n + o]); } l.sort((a, b) => Math.abs(a[0] - 60) - Math.abs(b[0] - 60));
    const een = (m, voor) => async ([p, n]) => { for (let k = 0; k < 3; k++) try { let q = this.raw.get(voor + n); this.raw.delete(voor + n); if (!q) { const r = await fetch('klank/' + voor + n + '.mp3'); if (!r.ok) throw 0; q = await r.arrayBuffer(); } const b = await this.ctx.decodeAudioData(q); const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .004) i++; m.set(p, [b, Math.max(0, i / b.sampleRate - .002)]); return; } catch { await new Promise(r => setTimeout(r, 400 * (k + 1))); } };
    return this.laadt ??= (async () => { for (const [m, voor] of [[this.buf, ''], [this.zacht, 'z']]) for (let i = 0; i < l.length; i += 6) await Promise.all(l.slice(i, i + 6).map(een(m, voor))); })();
  }
  get nu() { return this.ctx ? this.ctx.currentTime : 0; } get traag() { return this.ctx ? Math.min(.25, this.ctx.outputLatency || this.ctx.baseLatency || 0) : 0; }
  noot(p, t, d, v = .7) {
    const c = this.ctx; if (!c) return; t = Math.max(t, c.currentTime); let b = null, bd = 99; for (const k of this.buf.keys()) if (Math.abs(k - p) < bd) { bd = Math.abs(k - p); b = k; } if (bd > 6 && performance.now() - this.van < 9000) return null; /* liever even stil dan een kunstmatige toon */ const g = c.createGain(), na = p > 88 ? 1.2 : .16; g.connect(this.uit); let s; const vol = .12 + v * v * 1.05;
    if (b !== null && bd < 7) { const [bf, o] = (v < .6 && this.zacht.get(b)) || this.buf.get(b); s = c.createBufferSource(); s.buffer = bf; s.playbackRate.value = 2 ** ((p - b) / 12); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400 + v * v * 14000; s.connect(f).connect(g); g.gain.setValueAtTime(vol, t); s.start(t, o); }
    else { s = c.createOscillator(); s.type = 'triangle'; s.frequency.value = 440 * 2 ** ((p - 69) / 12); s.connect(g); g.gain.setValueAtTime(vol * .4, t); g.gain.exponentialRampToValueAtTime(.001, t + Math.max(.3, d) + .5); s.start(t); }
    const e = t + Math.max(.06, d); g.gain.setValueAtTime(vol, e); g.gain.setTargetAtTime(0, e, na / 3); s.stop(e + na * 2.5); const x = { s, g, p, t, e }; this.stem.add(x); this.net = (this.net || []).filter(q => q.e > c.currentTime - 1); this.net.push(x); s.onended = () => { this.stem.delete(x); g.disconnect(); }; return x;
  }
  // klonk deze toon net uit de app zelf? Dan is het niet jouw piano die de microfoon hoort
  klonk(p) { const n = this.nu; return !!this.net?.some(x => (x.p - p) % 12 === 0 && n > x.t && n < x.e + .35); }
  los(x) { if (!x) return; const n = this.nu; x.e = Math.min(x.e, n); try { x.g.gain.cancelScheduledValues(n); x.g.gain.setTargetAtTime(0, n, .05); x.s.stop(n + .3); } catch {} }
  tik(t, zwaar) { // een droge houten tik, geen piep
    const c = this.ctx; if (!this.hout) { const n = Math.round(c.sampleRate * .05), b = this.hout = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const q = i / c.sampleRate; d[i] = (Math.sin(q * 2 * Math.PI * 1050) + .5 * Math.sin(q * 2 * Math.PI * 2610) + .35 * (Math.random() * 2 - 1) * Math.exp(-q * 400)) * Math.exp(-q * 130) * Math.min(1, i / 12); } }
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.hout; s.playbackRate.value = zwaar ? 1 : .78; g.gain.value = zwaar ? .5 : .32; s.connect(g).connect(this.uit); s.start(t); const x = { s, g, t, e: t + .08 }; this.stem.add(x); s.onended = () => this.stem.delete(x); }
  stil() { const n = this.nu; for (const x of this.stem) { try { x.g.gain.cancelScheduledValues(n); if (x.t > n) x.g.gain.setValueAtTime(0, n); else x.g.gain.setTargetAtTime(0, n, .03); x.s.stop(n + .2); } catch {} } this.stem.clear(); }
}

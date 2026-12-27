// Noten herkennen op de gewone processor. De videochip is sneller, maar mislukt op sommige iPhones.
importScripts('../lib/basicpitch.js'); self.window = self; importScripts('../lib/basicpitch-gewichten.js');
const klaar = (async () => { await BP.tf.setBackend('cpu'); await BP.tf.ready(); return BP.maak(BPMODEL, BPGEWICHT); })();
onmessage = async e => {
  const { nr, x } = e.data, tf = BP.tf;
  try {
    const m = await klaar, t = tf.tensor(x, [1, x.length, 1]), uit = await m.evaluateSingleFrame(t, 0), [f, o] = [await uit[0].data(), await uit[1].data()], n = f.length / 88 - 30;
    const F = Float32Array.from(f.subarray(15 * 88, (15 + n) * 88)), O = Float32Array.from(o.subarray(15 * 88, (15 + n) * 88)); t.dispose(); uit.forEach(q => q.dispose()); postMessage({ nr, F, O }, [F.buffer, O.buffer]);
  } catch (f) { postMessage({ nr, fout: String(f?.message || f) }); }
};

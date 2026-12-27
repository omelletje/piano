// Toneel: 3D-klavier en doorzichtige handen. Maten in meters, alles op ware grootte.
import * as T from '../lib/three.module.min.js';
import { GLTFLoader } from '../lib/three/GLTFLoader.js';
import { HANDEN } from '../lib/handen.js';
const W = .0235, KL = .15, ZL = .095, V = T.Vector3, klem = (x, a, b) => Math.max(a, Math.min(b, x)), glad = x => { x = klem(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
const { plek, isZwart, groep, breek } = Muziek;
export const toetsX = p => (plek(p) - 12 + .5) * W;           // midden van de toets, A0 begint op 0
export const BREED = 52 * W, ELEV = 53 * Math.PI / 180, DIEP = KL * Math.sin(ELEV);
const YB = .0115, TIP = .0065;                                 // hoogte zwarte toets, dikte vingertop

/* plan per hand: waar is de hand en wat doet elke vinger, op elk tijdstip (seconden) */
export function maakPlan(noten, hand, klok) {
  const sg = hand ? -1 : 1, ns = noten.filter(n => n.h === hand && n.f).map(n => ({ on: klok.sec(n.t), af: Math.max(klok.sec(n.t) + .07, klok.sec(n.t + n.d) - .035), p: n.p, f: n.f, n })), per = [0, 1, 2, 3, 4, 5].map(f => ns.filter(n => n.f === f));
  for (const l of per) l.forEach((n, i) => { const v = l[i + 1]; if (v && n.af > v.on - .05) n.af = Math.max(n.on + .04, v.on - .06); });
  // te wijde grepen worden gebroken gespeeld: eerst de verste noot, dan de rest
  const wijd = n => (toetsX(n.p) - sg * (n.f - 3) * W * (n.f === 1 ? .95 : 1)); const kan = (n, l) => l.every(m => { const d = sg * (plek(m.p) - plek(n.p)), f = m.f - n.f; return Math.abs(d - f) <= (m.f === 1 || n.f === 1 ? (Math.abs(f) === 4 ? 4.2 : 2.9) : 1.6); }), gs = []; for (const g of groep(noten.filter(n => n.h === hand && n.f))) { const on = klok.sec(g.t), l = g.n.map(n => ns.find(q => q.n === n) || null).filter(Boolean).sort((a, b) => a.p - b.p); if (!l.length) continue; const D = breek(l), wm = d => d.reduce((s, n) => s + plek(n.p), 0) / d.length, ST = D.length > 1 ? klem(.08 + .01 * Math.max(...D.slice(1).map((d, i) => wm(d) - wm(D[i]))), .13, .2) : 0; if (D.length > 1) D.forEach((d, i) => { for (const n of d) { n.on = on + i * ST; n.af = i < D.length - 1 ? n.on + .07 : Math.max(n.af, n.on + .09); } gs.push({ on: on + i * ST, l: d }); }); else gs.push({ on, l }); }
  gs.sort((a, b) => a.on - b.on); const key = []; let vast = [];
  for (const g of gs) {
    vast = vast.filter(n => n.af > g.on + .03);
    // wat de hand niet meer kan vasthouden laat los; het pedaal vangt de klank op
    vast = vast.filter(n => { if (kan(n, g.l) && g.on - n.on < 6) return true; n.af = Math.max(n.on + .05, g.on - Math.min(.09, (g.on - n.on) * .3)); return false; });
    const al = [...g.l.map(n => [n, 1]), ...vast.map(n => [n, .8])]; let x = 0, w = 0, z = 0; for (const [n, q] of al) { x += q * wijd(n); w += q; if (isZwart(n.p)) z = Math.max(z, n.f === 1 || n.f === 5 ? 1 : .75); } x /= w; vast.push(...g.l);
    const f = g.l.reduce((q, n) => q + n.f - 3, 0) / g.l.length, v = Math.max(...g.l.map(n => n.n.kv ?? n.n.v ?? .6)), vor = key[key.length - 1], af = Math.max(...g.l.map(n => n.af));
    if (vor && g.on - vor.on < .075 && Math.abs(vor.x - x) < W * 3) { vor.x = (vor.x + x) / 2; vor.z = Math.max(vor.z, z); vor.af = Math.max(vor.af, af); vor.n += g.l.length; continue; }
    key.push({ l: g.l, on: g.on, x, z, af, f, v, n: g.l.length, dt: vor ? g.on - vor.on : 2 });
  }
  key.forEach((B, i) => { const A = key[i - 1]; if (!A) return; const dx = Math.abs(B.x - A.x), dt = B.on - A.on; B.reis = Math.min(klem(dx * 2.3 + .13, .13, .6), dt * .74 - .02); if (dx < W * 1.5) { B.reis = Math.min(dt * .8, B.reis * 1.7); return; }
    const weg = B.on - .03 - B.reis * .86; for (const n of ns) if (n.on <= A.on + .16 && n.on > A.on - 5 && n.af > weg && !kan(n, B.l)) n.af = Math.max(n.on + .05, weg); if (!A.l.some(n => n.af > weg)) A.af = Math.min(A.af, Math.max(A.on + .05, weg)); });
  for (const l of per) { l.sort((a, b) => a.on - b.on); l.forEach((n, i) => { const v = l[i + 1]; if (v && n.af > v.on - .05) n.af = Math.max(n.on + .04, v.on - .06); }); }
  const rust = key.length ? key[0].x : toetsX(hand ? 48 : 67); return { hand, sg, per, key, rust };
}
function pad(P, t) {                                           // plaats van de hand (x, z)
  const k = P.key; if (!k.length) return [P.rust, 0]; let a = 0, b = k.length - 1; if (t <= k[0].on) return [k[0].x, k[0].z]; while (a < b) { const m = (a + b + 1) >> 1; if (k[m].on <= t) a = m; else b = m - 1; }
  const A = k[a], B = k[a + 1]; if (!B) return [A.x, A.z]; const van = B.on - .03 - Math.max(.03, B.reis), u = glad((t - van) / Math.max(.03, B.on - .03 - van)); return [A.x + (B.x - A.x) * u, A.z + (B.z - A.z) * u];
}
const golf = (t, a, b) => { const u = (t - a) / (b - a); return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI) ** 2; };
const ruis = (t, z) => Math.sin(t * .83 + z * 2.1) * .5 + Math.sin(t * 1.37 + z * 4.7) * .3 + Math.sin(t * 2.21 + z * 1.3) * .2;
// de beweging van arm en pols: vooraf optillen, met gewicht neerkomen, naveren, meekantelen naar de spelende vinger, boog bij een sprong, ontspannen in een rust
function arm(P, t) {
  const k = P.key, o = { y: 0, pols: 0, kantel: 0, zij: 0, z: 0, rust: 0, gewicht: 0 }; if (!k.length) return o; let a = 0, b = k.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (k[m].on <= t) a = m; else b = m - 1; }
  let ks = 0, kw = .35; for (let i = Math.max(0, a - 7); i <= Math.min(k.length - 1, a + 3); i++) {
    const q = k[i], d = t - q.on; if (d > 1.1 || d < -.5) continue; const ruim = klem(q.dt / .42, .22, 1), g = (.35 + q.v) * (1 + Math.min(3, q.n - 1) * .14) * ruim, P1 = klem(q.dt * .85, .09, .36), vlg = k[i + 1], na = vlg ? klem(vlg.on - q.on, .12, .8) : .8;
    o.y += golf(d, -P1, P1 * .12) * .0085 * g; o.pols += golf(d, -P1, P1 * .1) * .085 * g;                      // inademen
    const plof = glad((d + .035) / .07) * Math.exp(-Math.max(0, d) / .13) * Math.cos(Math.max(0, d) * 8); o.y -= plof * .0042 * g; o.pols -= plof * .075 * g; o.gewicht += Math.max(0, plof) * g; // neerkomen
    o.pols += golf(d, .06, .06 + na) * .06 * g;                                                                    // pols rolt door
    const w = golf(d, -.16 * (.5 + ruim * .5), Math.max(.2, na * 1.25)) * (.45 + .55 * ruim); ks += q.f * w; kw += w;
  }
  o.kantel = ks / kw * .085; o.zij = ks / kw * .0032;
  const A = k[a], B = k[a + 1]; if (t >= A.on && B) { const dx = Math.abs(B.x - A.x), dt = B.on - A.on; if (dx > .05) o.y += golf(t, Math.max(A.on + dt * .16, B.on - .75), B.on + .02) * Math.min(.024, dx * .11); }
  // rust: hand komt los en hangt ontspannen
  const van = t < k[0].on ? -9 : A.af, tot = t < k[0].on ? k[0].on : B ? B.on : 1e9; if (tot - van > .6) o.rust = glad((t - van - .06) / .42) * (1 - glad((t - tot + .46) / .43)) * klem((tot - van - .6) / .7, .25, 1); o.y += o.rust * .013; o.z = o.rust * .008; o.pols += o.rust * .13; return o;
}
const DRUK = .0095;                                            // hoe diep een toets gaat
const diepte = (n, t) => t < n.on - .035 || t > n.af + .07 ? 0 : t < n.on + .005 ? glad((t - n.on + .035) / .04) : t < n.af ? 1 : 1 - glad((t - n.af) / .07);
// ketting van drie kootjes: zoekt de buiging waarmee de vingertop precies op het doel komt
const _d = new V(), _v = new V(), _n = new V();
function buig(B, doel, L, pool, r) {
  _d.subVectors(doel, B); let d = _d.length(); const mx = L[0] + L[1] + L[2] - .0004; if (d > mx) { d = mx; } const u = _d.clone().normalize(), v = pool.clone().addScaledVector(u, -pool.dot(u)).normalize(), lengte = q => Math.hypot(L[0] + L[1] * Math.cos(q) + L[2] * Math.cos(q * (1 + r)), L[1] * Math.sin(q) + L[2] * Math.sin(q * (1 + r)));
  let lo = 0, hi = 2.1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (lengte(m) > d) lo = m; else hi = m; } const q = (lo + hi) / 2, ax = L[0] + L[1] * Math.cos(q) + L[2] * Math.cos(q * (1 + r)), ay = -(L[1] * Math.sin(q) + L[2] * Math.sin(q * (1 + r))), th = -Math.atan2(ay, ax);
  const uit = [B.clone()], dir = []; let P = B.clone(); [th, th - q, th - q * (1 + r)].forEach((h, i) => { const e = u.clone().multiplyScalar(Math.cos(h)).addScaledVector(v, Math.sin(h)); dir.push(e); P = P.clone().addScaledVector(e, L[i]); uit.push(P); }); return { punt: uit, dir, v: v.clone(), op: dir[2].clone().multiplyScalar(-v.dot(dir[2])).add(v).normalize() };
}
const NAAM = ['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'];
class Hand {
  constructor(gltf, hand, kleur) {
    this.sg = hand ? -1 : 1; this.groep = new T.Group(); let mesh; gltf.scene.traverse(o => { if (o.isSkinnedMesh) mesh = o; }); gltf.scene.updateMatrixWorld(true);
    // model: vingers langs -y, duim langs z, handrug langs x. Wereld: x rechts, y omhoog, z naar de speler
    const A = new T.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1); this.bot = {}; const bones = mesh.skeleton.bones; this.rust = {}; this.ruw = {}; for (const b of bones) this.ruw[b.name] = new V().setFromMatrixPosition(b.matrixWorld);
    for (const b of bones) { const m = A.clone().multiply(b.matrixWorld); this.rust[b.name] = { m, p: new V().setFromMatrixPosition(m), q: new T.Quaternion().setFromRotationMatrix(m) }; }
    if (this.rust['thumb-tip'].p.x * this.sg > this.rust['pinky-finger-tip'].p.x * this.sg) { const S = new T.Matrix4().makeRotationZ(Math.PI); for (const k in this.rust) { const m = S.clone().multiply(this.rust[k].m); this.rust[k] = { m, p: new V().setFromMatrixPosition(m), q: new T.Quaternion().setFromRotationMatrix(m) }; } }
    this.o = this.rust['middle-finger-phalanx-proximal'].p.clone(); for (const k in this.rust) this.rust[k].p.sub(this.o);
    const arm = new T.Group(); this.groep.add(arm); for (const b of bones) { b.removeFromParent(); b.scale.set(1, 1, 1); arm.add(b); this.bot[b.name] = b; }
    const g = mesh.geometry, sk = mesh.skeleton, m1 = new T.MeshBasicMaterial({ colorWrite: false }), m2 = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .74, roughness: .52, sheen: .35, sheenRoughness: .6, sheenColor: 0xffffff, depthFunc: T.LessEqualDepth });
    // huid: plooien bij de gewrichten, pezen, blos op knokkels en vingertoppen, fijne structuur en een vervagende pols
    const J = [], R2 = [], T2 = [], ND = [], NO = []; NAAM.forEach((nm, i) => { for (const [n, v] of i ? [['phalanx-proximal', 'phalanx-intermediate'], ['phalanx-intermediate', 'phalanx-distal'], ['phalanx-distal', 'tip']] : [['phalanx-proximal', 'phalanx-distal'], ['phalanx-distal', 'tip']]) { const A1 = this.ruw[nm + '-' + n], B1 = this.ruw[nm + '-' + v]; J.push(A1); R2.push(B1.clone().sub(A1).normalize()); } const A2 = this.ruw[nm + '-phalanx-distal'], B2 = this.ruw[nm + '-tip'], d = B2.clone().sub(A2).normalize(), o = new V(0, 1, 0).applyQuaternion(new T.Quaternion().setFromRotationMatrix(bones.find(b => b.name === nm + '-tip').matrixWorld)); o.addScaledVector(d, -o.dot(d)).normalize(); T2.push(B2); ND.push(d); NO.push(o); });
    this.randK = { value: .8 }; this.zicht = { value: 1 }; // 0 = weg, 1 = helemaal in beeld
    m2.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uJ: { value: J }, uR: { value: R2 }, uT: { value: T2 }, uND: { value: ND }, uNO: { value: NO }, uPols: { value: this.ruw.wrist }, uRand: { value: new T.Color(kleur) }, uRandK: this.randK, uZicht: this.zicht });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRust;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRust = (bindMatrix * vec4(position, 1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRust; uniform vec3 uJ[14], uR[14], uT[5], uND[5], uNO[5], uPols, uRand; uniform float uRandK, uZicht; float nagel;
float hs(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hs(i), hs(i + vec3(1,0,0)), f.x), mix(hs(i + vec3(0,1,0)), hs(i + vec3(1,1,0)), f.x), f.y), mix(mix(hs(i + vec3(0,0,1)), hs(i + vec3(1,0,1)), f.x), mix(hs(i + vec3(0,1,1)), hs(i + vec3(1,1,1)), f.x), f.y), f.z); }
float hoogte(vec3 p){ float h = ns(p * 900.) * .35 + ns(p * 2300.) * .22; for (int i = 0; i < 14; i++) { vec3 d = p - uJ[i]; float a = dot(d, uR[i]), r = length(d - uR[i] * a); if (r > .016 || abs(a) > .008) continue; a += (ns(p * 420.) - .5) * .0011; float g = exp(-pow(a / .0055, 2.)); h -= g * (.9 * exp(-pow(a / .00035, 2.)) + .7 * exp(-pow((abs(a) - .0019) / .0003, 2.)) + .4 * exp(-pow((abs(a) - .0036) / .0003, 2.))); } return h; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 huid = mix(vec3(.80,.80,.81), vec3(.88,.88,.88), ns(vRust * 120.)); float hh = hoogte(vRust); float blos = 0.; for (int i = 0; i < 14; i++) blos += exp(-pow(distance(vRust, uJ[i]) / .0095, 2.)) * .5; for (int i = 0; i < 5; i++) blos += exp(-pow(distance(vRust, uT[i]) / .010, 2.)) * .8;
huid = mix(huid, vec3(.70,.70,.72), clamp(blos, 0., 1.) * .30); huid *= .84 + .24 * hh; nagel = 0.; for (int i = 0; i < 5; i++) { vec3 q = vRust - uT[i]; float a = dot(q, uND[i]), o = dot(q, uNO[i]), l = dot(q, cross(uND[i], uNO[i])), b = i == 0 ? .0068 : i == 4 ? .0043 : .0053, lg = b * 1.15; if (o < .001 || abs(a) > .02) continue; float y = (a + .0015) / lg, r = pow(pow(abs(l) / b, 2.6) + pow(abs(y), 2.6), 1. / 2.6), m = 1. - smoothstep(.93, 1.0, r); huid = mix(huid, huid * .72, (1. - smoothstep(.0, .13, abs(r - 1.02))) * .8); vec3 nk = mix(vec3(.93,.93,.94), vec3(1.,1.,1.), smoothstep(.62, .70, y)); nk = mix(nk, vec3(.98,.98,.98), (1. - smoothstep(.0, .3, length(vec2(l / b, (y + .95) * 1.1)) - .3)) * .7); huid = mix(huid, nk, m); nagel = max(nagel, m); } diffuseColor.rgb = huid * huid * 1.25;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition), R1 = cross(q1, normal), R2_ = cross(normal, q0); float det = dot(q0, R1); hh *= 1. - nagel; vec3 gr = sign(det) * (dFdx(hh) * R1 + dFdy(hh) * R2_) * .00055; normal = normalize(abs(det) * normal - gr); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .16, nagel);').replace('#include <opaque_fragment>', `float rand = pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.2); outgoingLight = mix(outgoingLight, uRand, rand * uRandK); float pd = length(vRust - uPols); diffuseColor.a = mix(diffuseColor.a, min(1., diffuseColor.a + .25), rand) * smoothstep(-.004, .034, (uPols.y - vRust.y) + .012) * uZicht;
#include <opaque_fragment>`);
    };
    // de schaduw lost korrelig op, zodat hij gelijk met de hand verdwijnt
    const schaduw = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); schaduw.onBeforeCompile = sh => { sh.uniforms.uZicht = this.zicht; sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform float uZicht;\nvoid main() { if (fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) > uZicht) discard;'); };
    this.mat = m2; this.meshes = [m1, m2].map((mt, i) => { const s = new T.SkinnedMesh(g, mt); s.bind(sk, mesh.bindMatrix); s.frustumCulled = false; s.renderOrder = 10 + i * 2 + (hand ? 0 : 1); s.castShadow = i === 1; if (i) s.customDepthMaterial = schaduw; this.groep.add(s); return s; });
    this.vingers = NAAM.map((nm, i) => { const j = i ? ['phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'] : ['metacarpal', 'phalanx-proximal', 'phalanx-distal', 'tip']; const r = j.map(x => this.rust[nm + '-' + x]), L = [0, 1, 2].map(k => r[k].p.distanceTo(r[k + 1].p)), d0 = [0, 1, 2].map(k => r[k + 1].p.clone().sub(r[k].p).normalize());
      // rugkant van elk kootje in rust (y-as van het gewricht)
      const rug = [0, 1, 2].map(k => new V(0, 1, 0).applyQuaternion(r[k].q)), basis = d0.map((d, k) => { const o = rug[k].clone().addScaledVector(d, -rug[k].dot(d)).normalize(); return new T.Matrix4().makeBasis(d, o, new V().crossVectors(d, o)); });
      return { namen: j.map(x => nm + '-' + x), r, L, basis: basis.map(b => b.invert()), q0: r.map(x => x.q), rug, top: new V() }; });
    this.pos = new V(); this.kijk = new T.Quaternion();
  }
  zet(P, t, midden) {
    let x = 0, z = 0; for (const [o, w] of [[-.04, .17], [-.018, .22], [0, .22], [.018, .22], [.04, .17]]) { const [a, b] = pad(P, t + o); x += a * w; z += b * w; }
    const V1 = []; for (let f = 1; f <= 5; f++) { const l = P.per[f]; let a = 0, b = l.length; while (a < b) { const m = (a + b) >> 1; if (l[m].af + .07 < t) a = m + 1; else b = m; } V1[f] = [l[a], l[a - 1]]; }
    const D5 = [0, 1, 2, 3, 4, 5].map(f => f && V1[f][0] ? diepte(V1[f][0], t) : 0);
    const greep = 1 - glad((D5.reduce((q, d) => q + (d || 0), 0) - 2) / 1.5) * .72, sg = this.sg, A = arm(P, t), adem = ruis(t, sg), vaart = klem((pad(P, t + .06)[0] - pad(P, t - .06)[0]) / .12, -.6, .6); for (const q of ['y', 'pols', 'kantel', 'zij']) A[q] *= greep; x += sg * A.zij;
    const yaw = -sg * .16 - klem((x - midden) * .5, -.3, .3) * .55 + vaart * .26 * greep + adem * .012 + sg * A.rust * .05, H = this.pos.set(x, .050 + A.y + adem * .0008, .163 - z * .03 + A.z + ruis(t + 9, sg) * .0008), Q = this.kijk.setFromEuler(new T.Euler(.2 - A.pols, yaw, -sg * .10 - sg * A.kantel - vaart * .22 * greep + ruis(t + 4, sg) * .010, 'YXZ'));
    const w = v => v.clone().applyQuaternion(Q).add(H); this.palm = Q;
    const palm = () => { for (const k in this.rust) { if (/phalanx|tip|thumb/.test(k)) continue; const b = this.bot[k]; b.position.copy(w(this.rust[k].p)); b.quaternion.copy(Q).multiply(this.rust[k].q); } };
    let cx = 0, cz = 0, cy = 0, cw = 0; const handX = x; const vinger = laatste => this.vingers.forEach((v, i) => {
      const f = i + 1, [n, vor] = V1[f], B = w(v.r[0].p); let dx = x + sg * (f - 3) * W * .97, dz = [.128, .108, .1, .106, .122][i] - z * .03 + A.rust * [.004, .012, .015, .014, .010][i] + ruis(t * 1.3, f + sg * 3) * .0012, dy = .0125 + A.y * .55 + A.rust * .004 + ruis(t * 1.1, f * 2 + sg) * .0011; { const buur = ((D5[f - 1] || 0) + (D5[f + 1] || 0)) * (f === 1 ? .35 : f >= 4 ? 1 : .75); dy -= Math.min(1.3, buur) * .0034; let ander = 0; for (let q = 1; q <= 5; q++) if (Math.abs(q - f) > 1) ander += D5[q]; dy += Math.min(1, ander) * .0022; for (const q of [f - 1, f + 1]) if (D5[q] && V1[q][0]) { const wens = toetsX(V1[q][0].p) + sg * (f - q) * W * .97; dx += klem(wens - dx, -.02, .02) * .3 * D5[q]; } }
      const rustX = dx, rustZ = dz; if (dz < ZL + .006) dy = YB + .01;
      const hoog = p => isZwart(p) ? YB : 0, plaats = p => isZwart(p) ? [.074 + (f === 1 ? .012 : 0) - z * .004, YB] : [z > .3 && f !== 1 ? klem(rustZ, ZL + .012, .13) : [.126, .114, .11, .113, .124][i], 0];
      const naar = (m, u) => { const [pz, py] = plaats(m.p), X = toetsX(m.p); dx += (X - dx) * u; dz += (pz - dz) * u; dy += (py - dy) * u; };
      if (vor && t < vor.af + .3 && !(n && t > n.on - .03)) { naar(vor, 1 - glad((t - vor.af - .04) / .24)); if (!n || n.on - vor.af > .2) dy += golf(t, vor.af + .02, vor.af + .32) * .006; }
      if (n) { const start = Math.max(n.on - .24, vor ? vor.af + .03 : -9), u = glad((t - start) / Math.max(.03, n.on - .03 - start)); if (t >= n.af) { const q = 1 - glad((t - n.af) / .22); naar(n, Math.max(q, .0)); dy += golf(t, n.af, n.af + .3) * .005; } else { const tijd = klem((n.on - start) / .24, .25, 1), bo = Math.sin(klem(u, 0, 1) ** 1.25 * Math.PI) * (.0045 + .0075 * tijd * (n.n.kv ?? .6) / .6); naar(n, u); dy += bo; } }
      const D = n ? diepte(n, t) : 0; { const thuis = x + sg * (f - 3) * W * .97, ruim = W * (f === 1 ? 1.5 : f === 5 ? 1 : .75), u = dx - thuis, z2 = ruim * Math.tanh(u / ruim); dx = thuis + z2 + (u - z2) * glad(D * 1.6); } if (n && D > 0) { dy = hoog(n.p) - D * DRUK * (dz / KL) * 1.15 + (1 - D) * (dy - hoog(n.p)); } v.druk = D; v.noot = D > .5 ? n : null;
      const doel = new V(dx, dy + TIP, dz); { const e = doel.distanceTo(B) - (v.L[0] + v.L[1] + v.L[2]) * .995; if (e > 0) B.addScaledVector(doel.clone().sub(B).normalize(), Math.min(e, .012)); } const pool = i ? new V(0, 1, .15) : v.rug[0].clone().lerp(v.rug[1], .5).applyQuaternion(Q), K = buig(B, doel, v.L, pool, i ? .12 : .5);
      v.top.copy(K.punt[3]); v.fout = K.punt[3].distanceTo(doel); const wg = n ? glad((t - n.on + .12) / .1) * (.1 + .9 * D) /* wat vasthoudt weegt zwaarder dan wat nog onderweg is */ : 0; const fx = doel.x - K.punt[3].x, fy = doel.y - K.punt[3].y, fz = doel.z - K.punt[3].z, af = Math.hypot(fx, fy, fz), /* een vinger die nog niet of niet meer drukt mag er steeds verder naast zitten, zo trekt de hand vloeiend bij en los */ fd = af - .25 * Math.max(0, 1 - wg / .9) ** 1.5; if (fd > .0002) { const q = fd * fd, u = fd / af; cx += fx * u * q; cy += fy * u * q; cz += fz * u * q; cw += q; } if (!laatste) return;
      for (let k = 0; k < 3; k++) { const d = K.dir[k]; const o = K.v.clone().addScaledVector(d, -K.v.dot(d)).normalize(), M = new T.Matrix4().makeBasis(d, o, new V().crossVectors(d, o)).multiply(v.basis[k]), b = this.bot[v.namen[k]]; b.position.copy(K.punt[k]); b.quaternion.setFromRotationMatrix(M).multiply(v.q0[k]); if (k === 2) { const e = this.bot[v.namen[3]]; e.position.copy(K.punt[3]); e.quaternion.setFromRotationMatrix(M).multiply(v.q0[3]); } }
    });
    // de hand schuift tot elke vinger zijn toets haalt. De vinger die het meest tekortkomt telt het zwaarst, anders middelen de andere hem weg
    for (let r = 0; r < 24; r++) { cx = cy = cz = cw = 0; vinger(false); if (cw < 1e-9) break; H.x += cx / cw; H.y += cy / cw; H.z += cz / cw; } vinger(true); palm();
  }
}
const uitB64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
export async function maakToneel(canvas, kl) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.outputColorSpace = T.SRGBColorSpace;
  const S = new T.Scene(), C = new T.OrthographicCamera(-1, 1, 1, -1, .01, 5); const lucht = new T.HemisphereLight(0xffffff, 0xd8d2c8, 1.9); S.add(lucht); const zon = new T.DirectionalLight(0xffffff, 2.3); zon.castShadow = true; zon.shadow.mapSize.set(2048, 1024); zon.shadow.radius = 3; zon.shadow.bias = -.0006; S.add(zon, zon.target);
  const vorm = (b, h, d, r) => { const s = new T.Shape(), x = b / 2; s.moveTo(-x + r, 0); s.lineTo(x - r, 0); s.quadraticCurveTo(x, 0, x, -r); s.lineTo(x, -h); s.lineTo(-x, -h); s.lineTo(-x, -r); s.quadraticCurveTo(-x, 0, -x + r, 0); return new T.ExtrudeGeometry(s, { depth: d - .002, bevelEnabled: true, bevelThickness: .001, bevelSize: 0.0004, bevelSegments: 2, curveSegments: 3 }).translate(0, 0, .001); };
  const wit = [], zwa = []; for (let p = 21; p <= 108; p++) (isZwart(p) ? zwa : wit).push(p);
  const iW = new T.InstancedMesh(vorm(W - .0011, .02, KL, .0012), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .28, clearcoat: .5, clearcoatRoughness: .3 }), 52), iZ = new T.InstancedMesh(vorm(.0118, .02, ZL, .002), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .32, clearcoat: .7, clearcoatRoughness: .25 }), 36);
  iW.receiveShadow = iZ.receiveShadow = true; iZ.castShadow = true; iW.frustumCulled = iZ.frustumCulled = false; S.add(iW, iZ);
  const vilt = new T.Mesh(new T.BoxGeometry(BREED + .1, .012, .006), new T.MeshStandardMaterial({ color: kl.vilt, roughness: 1 })); vilt.position.set(BREED / 2, .004, -.003); S.add(vilt);
  const L = new GLTFLoader(), [gr, gl] = await Promise.all([L.parseAsync(uitB64(HANDEN.r), ''), L.parseAsync(uitB64(HANDEN.l), '')]), handen = [new Hand(gr, 0, kl.handR), new Hand(gl, 1, kl.handL)]; handen.forEach(h => S.add(h.groep));
  const D = new Float32Array(88), kleur = new T.Color(), M = new T.Matrix4(), E = new T.Euler(), basisW = new T.Color(kl.wit), basisZ = new T.Color(kl.zwart); let sch = 1, ww = 1, hh = 1, x0 = 0, plannen = [null, null];
  const api = {
    licht() { zon.castShadow = false; },
    verf(kleuren) { [[wit, iW, basisW, 0], [zwa, iZ, basisZ, YB]].forEach(([l, m, bas, y]) => { l.forEach((p, i) => { const d = D[p - 21]; M.makeRotationX(d * DRUK / KL * 1.15); M.setPosition(toetsX(p), y, 0); m.setMatrixAt(i, M); const k = kleuren.get(p); kleur.copy(bas); if (k) kleur.lerp(new T.Color(k[0]), k[1]); m.setColorAt(i, kleur); }); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }); },
    handen, zetPlan(a, b) { plannen = [a, b]; }, get plannen() { return plannen; },
    maat(w, h, dpr) { ww = w; hh = h; R.setPixelRatio(dpr); R.setSize(w, h, false); },
    // schermpunt (css-pixels) van een 3D-punt
    scherm(v) { return [(v.x - x0) * sch, (-v.y * Math.cos(ELEV) + v.z * Math.sin(ELEV)) * sch + api.boven]; }, boven: 6,
    teken(t, o) { // o: {x0, sch, kleuren: Map p->[css, sterkte], druk: Map p->0..1, handen:[0..1, 0..1], midden}
      x0 = o.x0; sch = o.sch; const wm = ww / sch, hm = hh / sch, cy = -(api.boven / sch); C.left = -wm / 2; C.right = wm / 2; C.top = 0; C.bottom = -hm; C.updateProjectionMatrix(); const cx = x0 + wm / 2, dir = new V(0, Math.sin(ELEV), Math.cos(ELEV)), up = new V(0, Math.cos(ELEV), -Math.sin(ELEV)); C.position.set(cx, 0, 0).addScaledVector(dir, 1).addScaledVector(up, -cy); C.up.copy(up); C.lookAt(C.position.clone().sub(dir)); C.updateMatrixWorld();
      zon.position.set(cx - .25, .8, .1); zon.target.position.set(cx, 0, .1); const s = zon.shadow.camera; s.left = -wm / 2 - .05; s.right = wm / 2 + .05; s.top = .16; s.bottom = -.16; s.near = .1; s.far = 1.5; s.updateProjectionMatrix();
      D.fill(0); handen.forEach((h, i) => { const P = plannen[i]; const a = +o.handen[i]; h.groep.visible = !!(P && a > .01 && P.key.length); h.zicht.value = a; h.groep.position.set(0, (1 - a) * .012, (1 - a) * .03); if (P && o.toon[i]) for (const l of P.per) for (const n of zoekRond(l, t)) D[n.p - 21] = Math.max(D[n.p - 21], diepte(n, t)); if (h.groep.visible) h.zet(P, t, o.midden); }); for (const [p, v] of o.druk) D[p - 21] = Math.max(D[p - 21], v);
      api.verf(o.kleuren);
      R.render(S, C);
    }, doorzicht(v) { handen.forEach(h => h.mat.opacity = v); }
  }; return api;
}
const zoekRond = (l, t) => { let a = 0, b = l.length; while (a < b) { const m = (a + b) >> 1; if (l[m].af + .08 < t) a = m + 1; else b = m; } return l.slice(a, a + 2); };

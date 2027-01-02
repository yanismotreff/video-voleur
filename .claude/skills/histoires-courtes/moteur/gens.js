// Les personnages. Tous partent du corps de Yanis (même famille de visages), puis changent de tête, d'habits et d'accessoires.
import * as T from "three"; import { yanisVivant } from "./vivant.js"; import { cv } from "./decor.js";
const V = (x, y, z) => new T.Vector3(x, y, z), S = (o) => new T.MeshPhysicalMaterial(o);
const mesh = (g, m, p, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const tube = (pts, r, m, p) => { const o = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, r, 12), m, p); for (const q of [pts[0], pts.at(-1)]) mesh(new T.SphereGeometry(r, 12, 10), m, p, q.x, q.y, q.z); return o; };
// point sur le crâne dans une direction (mêmes mesures que yanis.js)
const crane = (dx, dy, dz, k = 1) => { const A = 1.06, B = .98, C = .86, N = 3.7, s = (Math.abs(dx / A) ** N + Math.abs(dy / B) ** N + Math.abs(dz / C) ** N) ** (-1 / N), y = dy * s; return V(dx * s * (1 + .085 * Math.max(-1, Math.min(1, -y / B))) * k, y * k, dz * s * k); };

async function base(options) {
  const P = await yanisVivant(options), { head, body } = P.root.userData, c = body.children.slice(), hanche = c[11];
  // jambes sur charnière, pour marcher
  const jambes = [0, 1].map((i) => { const g = new T.Group(); g.position.set(i ? .305 : -.305, -1.2, 0); body.add(g); c.slice(12 + i * 5, 17 + i * 5).forEach((m) => { m.position.sub(g.position); g.add(m); }); return g; });
  const pose = P.pose; P.pose = (e) => { pose(e); jambes[0].rotation.x = e.jambe || 0; jambes[1].rotation.x = -(e.jambe || 0); P.apres?.(e); };
  return Object.assign(P, { head, body, hanche, jambes, chaussure: (col) => jambes.forEach((g) => g.children[4].traverse((m) => { if (m.isMesh && m.material.color.getHexString() === 'f4f1ea') m.material.color.set(col); })) });
}
const habille = (P, { peau, nez, pantalon, echelle, tete }) => {
  P.outils.M.skin.color.set(peau); P.head.children.find((m) => m.isMesh && m.material.color?.getHexString() === 'f0997a').material.color.set(nez);
  const m = P.hanche.material; m.map = null; m.color.set(pantalon); P.head.scale.set(...tete); const haut = (echelle[1] - 1) * 2.62;
  P.apres = () => { P.body.scale.multiply(V(...echelle)); P.root.position.y += haut; };
  P.cheveux.visible = false; P.cheveux.geometry.dispose();
};
// petites mèches posées sur le crâne
const touffe = (P, L, cols, r = .006) => P.head.add(P.outils.strands(L.map(([d, chute, sp, n]) => { const a = crane(...d, .97), b = crane(...d, 1.06); return { pts: [a, b.clone().add(V(0, -chute * .4, 0)), b.clone().add(V(d[0] * .05, -chute, d[2] * .03))], n, spread: sp, r, seg: 7, frizz: .03 }; }), cols));

export async function yanis(o) {
  const P = await base(o), { body, jambes, hanche } = P;
  // le caleçon : grand, large, avec des parts de pizza ; le pull, le bonnet et les baskets restent
  const motif = cv(512, 512, (c, w) => { c.fillStyle = '#fff3dc'; c.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.save(); c.translate(64 + i * 128, 64 + j * 128); c.rotate((i * 3 + j * 5) % 7 * .9); c.fillStyle = '#c9742c'; c.beginPath(); c.arc(0, -22, 34, Math.PI, 0); c.fill(); c.fillStyle = '#ffc63d'; c.beginPath(); c.moveTo(-32, -22); c.lineTo(32, -22); c.lineTo(0, 42); c.fill(); c.fillStyle = '#d93a2b'; for (const [x, y] of [[-11, -9], [11, -6], [0, 13]]) { c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); } c.restore(); } }); motif.repeat.set(2, 1);
  const tissu = new T.MeshStandardMaterial({ map: motif, roughness: .9, side: T.DoubleSide }), peau = P.outils.M.skin, bas = S({ color: '#f7f3ea', roughness: .9 }), dessous = new T.Group(); body.add(dessous);
  const h = mesh(hanche.geometry, tissu, dessous, 0, -1.2, 0); h.scale.copy(hanche.scale).multiplyScalar(1.02);
  const nus = jambes.map((g, i) => { const s = i ? 1 : -1, n = new T.Group(); g.add(n); const cu = new T.CylinderGeometry(.37, .43, .62, 50, 20, true), p = cu.attributes.position; for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), p.getX(k)), q = (.31 - p.getY(k)) / .62, f = 1 + .05 * Math.sin(a * 7) * q; p.setX(k, p.getX(k) * f); p.setZ(k, p.getZ(k) * f); } cu.computeVertexNormals(); mesh(cu, tissu, n, s * .03, -.3, 0).rotation.z = s * .05;
    tube([V(s * .05, -.3, 0), V(s * .07, -.75, .03), V(s * .085, -.92, -.01), V(s * .095, -1.3, -.02)], .165, peau, n); mesh(new T.CylinderGeometry(.185, .18, .3, 40), bas, n, s * .09, -1.13, -.01); mesh(new T.TorusGeometry(.18, .03, 12, 40), S({ color: '#e0453a', roughness: .8 }), n, s * .09, -1.0, -.01).rotation.x = Math.PI / 2; return n; });
  P.apres = (e) => { const c = e.tenue === 'calecon'; dessous.visible = c; hanche.visible = !c; nus.forEach((n) => n.visible = c); jambes.forEach((g) => g.children.slice(0, 4).forEach((m) => m.visible = !c)); };
  return P;
}

export async function voisin() {   // trop poli : grand, mince, lunettes rondes, cardigan moutarde, courses dans les bras
  const P = await base({ cle: 'voisin', top: '#b8760f', iris: '#4a8fd6' }), { head, body } = P; habille(P, { peau: '#e9a07c', nez: '#e38a70', pantalon: '#7a5a46', echelle: [.84, 1.12, .88], tete: [.9, 1.07, .94] }); P.bonnet.visible = false; P.chaussure('#a8433a');
  const gris = ['#8b6a4c', '#9c7a58', '#77583d', '#ab8a68'], L = []; for (let i = 0; i <= 30; i++) { const a = Math.PI * (.95 + i / 30 * 1.1), q = Math.sin((i / 30) * Math.PI); for (const y of [.42, .2, 0, -.25]) if (y > -.2 || q > .35) L.push([[Math.cos(a), y, Math.sin(a) * .95], .3, .085, 90]); } touffe(P, L, gris);
  head.add(P.outils.strands([-.1, 0, .1].map((z, i) => ({ pts: [crane(-.75, .8, z, 1.0), crane(-.3, 1, z, 1.035 + i * .01), crane(.3, 1, z + .05, 1.03), crane(.75, .8, z + .1, 1.02)], n: 16, spread: .02, r: .007, seg: 20, frizz: .02 })), gris));
  const or = S({ color: '#3a2a22', roughness: .25, clearcoat: 1 }), verre = S({ color: '#ffffff', transparent: true, opacity: .1, roughness: .03, clearcoat: 1, depthWrite: false }), z = P.outils.surfZ(.43, .17) + .27;
  for (const s of [-1, 1]) { const r = mesh(new T.TorusGeometry(.375, .03, 16, 70), or, head, s * .43, .15, z); r.rotation.y = s * .08; const v = mesh(new T.CircleGeometry(.37, 50), verre, head, s * .43, .15, z + .005); v.castShadow = false; tube([V(s * .8, .2, z - .03), V(s * 1.06, .2, z - .35), V(s * 1.12, .14, .05)], .022, or, head); }
  tube([V(-.07, .2, z), V(0, .235, z + .02), V(.07, .2, z)], .025, or, head);
  const col = S({ color: '#f4f7ff', roughness: .8 }), crav = S({ color: '#a3283a', roughness: .6 }); for (const s of [-1, 1]) { const q = mesh(new T.SphereGeometry(.2, 24, 16), col, body, s * .17, -.05, .36); q.scale.set(.95, .55, .35); q.rotation.set(.35, s * .3, -s * .6); } { const q = tube([V(0, -.1, .47), V(0, -.32, .6), V(0, -.6, .7)], .075, crav, body); q.scale.set(1.3, 1, 1); }
  // sac de courses
  const sac = new T.Group(); sac.position.set(0, -.98, 1.0); body.add(sac); const pap = cv(512, 512, (c, w) => { c.fillStyle = '#c99a63'; c.fillRect(0, 0, w, w); for (let i = 0; i < 14000; i++) { c.fillStyle = `rgba(${Math.random() > .5 ? '255,235,200' : '80,45,15'},.1)`; c.fillRect(Math.random() * w, Math.random() * w, 2, 5); } }); const pg = new T.BoxGeometry(1.02, .95, .56, 24, 24, 12), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), zz = pp.getZ(i); pp.setZ(i, zz + .022 * Math.sin(x * 13 + y * 9)); pp.setX(i, x + .018 * Math.sin(y * 15 + zz * 6)); if (y > .47) pp.setY(i, y + .03 * Math.sin(x * 22)); } pg.computeVertexNormals(); mesh(pg, new T.MeshStandardMaterial({ map: pap, roughness: .95 }), sac);
  const pain = S({ color: '#d98b3a', roughness: .7 }), b = mesh(new T.CapsuleGeometry(.12, 1.0, 12, 24), pain, sac, .36, .68, -.02); b.rotation.z = -.22; for (let i = 0; i < 5; i++) mesh(new T.CapsuleGeometry(.018, .12, 6, 10), S({ color: '#f6d9a0', roughness: .9 }), b, 0, -.4 + i * .2, .115).rotation.z = .9;
  const po = S({ color: '#f2f5da', roughness: .6 }), ve = new T.MeshStandardMaterial({ color: '#3f9440', roughness: .7, side: T.DoubleSide }); tube([V(-.36, .3, .05), V(-.42, .7, .05)], .07, po, sac); for (let i = 0; i < 5; i++) { const f = mesh(new T.ConeGeometry(.06, .6, 8), ve, sac, -.44 - .07 * (i - 2), .95, .05 + .04 * (i % 2)); f.scale.z = .35; f.rotation.z = .2 * (i - 2) + .1; }
  for (const [x, c] of [[-.12, '#e2402f'], [.1, '#e8632c']]) mesh(new T.SphereGeometry(.14, 30, 22), S({ color: c, roughness: .25, clearcoat: .8 }), sac, x, .5, .1);
  P.sac = sac; return P;
}

export async function livreur() {  // jeune, moustache fine, casquette rouge à visière trop grande, sans logo
  const P = await base({ cle: 'livreur', top: '#d8362c', iris: '#8a5a2c' }), { head, body } = P; habille(P, { peau: '#c98558', nez: '#bd7049', pantalon: '#2c2f3a', echelle: [.92, 1.02, .92], tete: [.95, 1, .96] }); P.chaussure('#ffd23e');
  const noir = ['#1c1412', '#2b1e19', '#120d0c'], L = []; for (let i = 0; i <= 30; i++) { const a = Math.PI * (.97 + i / 30 * 1.06); for (const y of [.25, .02]) L.push([[Math.cos(a), y, Math.sin(a) * .95], .24, .08, 90]); } touffe(P, L, noir);
  const r = S({ color: '#e0352b', roughness: .7, sheen: .6, sheenColor: new T.Color('#ff9a80') }); P.bonnet.children.forEach((m, i) => { m.material = i < 3 ? r : S({ color: '#ffd23e', roughness: .6 }); });
  const vg = new T.CylinderGeometry(1, 1, .05, 70, 1, false, -Math.PI / 2, Math.PI), vp = vg.attributes.position; for (let i = 0; i < vp.count; i++) { const x = vp.getX(i), z = vp.getZ(i); vp.setXYZ(i, x * .98, vp.getY(i) - .2 * x * x - .14 * z * z, z * .85); } vg.computeVertexNormals(); const vi = mesh(vg, r, head, 0, .68, .66); vi.rotation.x = -.05;
  head.add(P.outils.strands([-1, 1].map((s) => ({ pts: [V(s * .03, -.385, P.outils.surfZ(0, -.38) + .03), V(s * .2, -.4, P.outils.surfZ(.2, -.4) + .04), V(s * .37, -.36, P.outils.surfZ(.37, -.36) + .05)], n: 110, spread: .04, r: .006, seg: 8, frizz: .02 })), noir));
  const pz = new T.Group(); pz.position.set(0, -.92, 1.32); body.add(pz); const des = cv(512, 512, (c, w) => { c.fillStyle = '#f3e3c6'; c.fillRect(0, 0, w, w); c.strokeStyle = '#d8362c'; c.lineWidth = 16; c.strokeRect(24, 24, w - 48, w - 48); c.fillStyle = '#d8362c'; c.font = '900 88px Montserrat,Arial'; c.textAlign = 'center'; c.fillText('PIZZA', w / 2, 220); c.font = '900 40px Montserrat,Arial'; c.fillText('(ENCORE TIÈDE)', w / 2, 300); }); const ca = S({ color: '#ecd7b2', roughness: .9 }), dm = new T.MeshStandardMaterial({ map: des, roughness: .9 });
  const face = cv(512, 64, (c, w, h) => { c.fillStyle = '#ecd7b2'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8362c'; c.font = '900 42px Montserrat,Arial'; c.textAlign = 'center'; c.fillText('PIZZA (ENCORE TIÈDE)', w / 2, 47); }); mesh(new T.BoxGeometry(1.35, .2, 1.25), [ca, ca, dm, ca, new T.MeshStandardMaterial({ map: face, roughness: .9 }), ca], pz); pz.rotation.x = .1;
  return P;
}
export const PERSOS = { yanis, voisin, livreur };

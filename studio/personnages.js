// Les personnages de la série. Chacun s'anime avec pose(perso, POSES.xxx) du moteur.
import { THREE, matiere, D, TAU, setFace, FACES, HEAD, INK, add, ball, block, faceTexture, group, hairCap, lerp, makeKid, once, paint, plastic, shaded, smooth, tube } from './moteur.js';

export const MANTEAU = '#e2562c', BOUTON = '#fff1cf';
FACES.gene = { eyes: 'wide', brow: -20, lift: 22, mouth: 'wavy' };
FACES.dort = { eyes: 'closed', brow: 0, lift: 0, mouth: 'none' };

// le manteau à gros boutons. cote = 1 : boutons à droite de l'image (moi). cote = -1 : à gauche (le voleur, l'autre moi)
function manteau(K, couleur, cote) {
  const fonce = '#b23d1b', bouton = (parent, x, y, z) => {
    add(parent, tube(.25, .13, { seg: 28 }), BOUTON, x, y, z, 90);
    for (const s of [-1, 1]) add(parent, tube(.045, .02, { seg: 10 }), '#8a5a35', x + s * .08, y, z + .07, 90);
  };
  add(K.tilt, block(2.12, 1.3, 1.14, { r: .12, prof: [[0, .62], [1, .02]] }), couleur, 0, -.5, 0);              // le bas évasé
  add(K.trunk, block(.09, 1.7, .05, { r: .02 }), fonce, cote * .02, .95, .515);
  add(K.tilt, block(.09, 1.1, .05, { r: .02 }), fonce, cote * .02, -.5, .73, -14);
  for (const y of [1.45, .88, .3]) bouton(K.trunk, cote * .38, y, .56);
  bouton(K.tilt, cote * .38, -.42, .76);
  for (const s of [-1, 1]) {                                                                                      // grand col, poches, revers de manches
    add(K.trunk, block(.92, .42, .16, { r: .07 }), fonce, s * .4, 1.86, .52, -8, 0, s * 30);
    add(K.tilt, block(.62, .18, .12, { r: .05 }), fonce, s * .72, -.12, .66, -14);
    add(K[s < 0 ? 'armL' : 'armR'], block(1.06, .3, 1.1, { r: .1 }), fonce, 0, -.72, 0);
  }
  add(K.trunk, block(1.9, .5, .3, { r: .13 }), fonce, 0, 1.98, -.45, 12);
}
// la coupe de cheveux ratée : frange en escalier, épis d'un côté
function coupeRatee(g, couleur) {
  const m = plastic(couleur, { rough: .62 });
  add(g, hairCap('ratee', (a, s) => a < 64 ? (s < -34 ? .12 : s < -10 ? .27 : s < 16 ? .5 : s < 38 ? .36 : .2) : lerp(.12, -.34, smooth(64, 122, a)), { out: .1, dome: .36, lump: (th) => .02 * Math.sin(th * 9) }), m);
  const epi = once('epi', () => shaded(new THREE.ConeGeometry(.19, .72, 6), .1));
  for (const [x, y, z, rx, rz, s] of [[.38, .98, .05, 8, -34, 1.15], [.6, .8, -.1, -8, -62, .95], [.12, 1.05, -.12, -18, -8, .8], [-.5, .92, -.2, -20, 38, .6]]) add(g, epi, m, x, y, z, rx, 0, rz).scale.setScalar(s);
}
export function creerMoi({ cote = 1 } = {}) {
  const K = makeKid({ skin: '#f5c79f', shirt: MANTEAU, pants: '#3d4a6b', shoes: '#6b4226', sole: '#3a2418', face: { blush: true, brow: '#3a2418' } });
  manteau(K, MANTEAU, cote); coupeRatee(K.head, '#4a2d1c'); return K;
}
// le voleur : la même silhouette, toute noire, avec deux yeux blancs et un sac qui gonfle (K.sac)
export function creerVoleur() {
  const K = creerMoi({ cote: -1 }), noir = matiere({ color: '#171a33', roughness: .75 }), clair = matiere({ color: '#3b4270', roughness: .6 });
  K.spec.face = undefined;
  const yeux = (ferme) => () => paint(640, 360, (g) => { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(320 + s * 104, 150, 50, ferme ? 7 : 50, 0, 0, TAU); g.fillStyle = '#fff'; g.fill(); if (!ferme) { g.beginPath(); g.ellipse(320 + s * 104 + 14, 154, 17, 21, 0, 0, TAU); g.fillStyle = '#11142a'; g.fill(); g.beginPath(); g.fillStyle = '#171a33'; g.moveTo(320 + s * 30, 128); g.lineTo(320 + s * 175, 78); g.lineTo(320 + s * 175, 60); g.lineTo(320 + s * 30, 60); g.fill(); } } });
  once('fvoleur{}', yeux(false)); once('fvoleurclin{}', yeux(true));
  const visage = new THREE.MeshBasicMaterial({ map: faceTexture('voleur'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  K.root.traverse((o) => { if (!o.isMesh) return; if (o.material === K.faceMat) o.material = visage; else o.material = o.material === plastic(BOUTON) ? clair : noir; });
  K.faceMat = visage;
  K.sac = group(K.trunk, 0, 1.5, -.7);
  const toile = '#c79a5e'; add(K.sac, ball(1), toile, 0, -.25, -.85).scale.set(1.05, 1.1, .95); add(K.sac, tube(.3, .5, { top: .42 }), toile, 0, .95, -.65, 14); add(K.sac, tube(.34, .12), '#7a4f2a', 0, .8, -.68, 14);
  add(K.sac, block(.62, .5, .06, { r: .03 }), '#a8743c', .55, -.3, -.12, 0, 28, 10);
  return K;
}
const moustache = (g, c, l = .62) => { for (const s of [-1, 1]) { add(g, block(l, .2, .16, { r: .08 }), c, s * l * .42, -.17, .82, 0, s * 20, s * -14); add(g, ball(.1), c, s * l * .84, -.06, .7); } };
export function creerMiche() {                                                   // Madame Miche, la boulangère
  const K = makeKid({ skin: '#f7cda8', shirt: '#ef7f9f', skirt: '#ef7f9f', pants: '#ffffff', shoes: '#ffffff', collar: '#ffffff', hair: ['buns', '#c9762f'], face: { blush: true, freckles: true } });
  K.trunk.children[0].scale.set(1.12, 1, 1.35);
  add(K.trunk, block(1.5, 1.5, .16, { r: .07 }), '#ffffff', 0, .85, .66); add(K.tilt, block(1.6, .9, .14, { r: .06, prof: [[0, .3], [1, 0]] }), '#ffffff', 0, -.3, .78, -14);
  add(K.head, tube(.72, .5, { seg: 30, top: .76 }), '#ffffff', 0, .84, 0); add(K.head, ball(.9), '#ffffff', 0, 1.35, 0).scale.set(1.1, .62, 1.05);
  return K;
}
export function creerFicelle() {                                                 // le brigadier Ficelle
  const bleu = '#2f4bb0', K = makeKid({ skin: '#eebd95', shirt: bleu, pants: '#1f2f6e', shoes: '#22242e', sole: '#111', collar: '#1f2f6e', hair: ['short', '#3b2a20'], badge: null });
  add(K.trunk, block(2.08, .24, 1.08, { r: .06 }), '#22242e', 0, .22, 0); add(K.trunk, block(.36, .3, .1, { r: .05 }), '#ffd667', 0, .22, .56);
  for (const y of [.7, 1.1, 1.5]) add(K.trunk, ball(.08), '#ffd667', 0, y, .53);
  add(K.trunk, tube(.2, .08, { seg: 6 }), '#ffd667', .6, 1.35, .53, 90);
  for (const s of [-1, 1]) add(K.trunk, block(.6, .12, .8, { r: .05 }), '#ffd667', s * 1.35, 2.06, 0);
  add(K.head, tube(.86, .56, { seg: 32, top: .8 }), bleu, 0, .68, 0); add(K.head, tube(.875, .14, { seg: 32 }), '#ffd667', 0, .46, 0); add(K.head, block(1.25, .1, .6, { r: .05 }), '#22242e', 0, .4, .95, 12);
  moustache(K.head, '#3b2a20'); return K;
}
export function creerVirgule() {                                                 // Monsieur Virgule, le maire, trop souriant
  const K = makeKid({ skin: '#f3c6a5', shirt: '#4b4f63', pants: '#363a4c', shoes: '#22242e', sole: '#111', collar: '#ffffff', face: { blush: true, brow: '#8a8f9c' } });
  add(K.trunk, block(.7, 1.2, .06, { r: .02 }), '#ffffff', 0, 1.38, .5); add(K.trunk, block(.24, 1.0, .08, { r: .04 }), '#22a06b', 0, 1.35, .54);
  ['#2f55d4', '#ffffff', '#e23b3b'].forEach((c, i) => add(K.trunk, block(.2, 2.5, .07, { r: .02 }), c, (i - 1) * .17, 1 - (i - 1) * .1, .59, 0, 0, 40));
  add(K.head, hairCap('maire', (a) => a < 80 ? .5 : lerp(.4, -.3, smooth(80, 125, a)), { out: .07, dome: .2 }), '#d6d9e0');
  add(K.head, ball(.3), '#d6d9e0', .06, .92, .32); add(K.head, once('virgule', () => { const g = new THREE.TorusGeometry(.32, .13, 10, 20, 2.4); return shaded(g, .1); }), '#d6d9e0', -.1, .78, .5, 0, 0, -50);
  return K;
}
export const creerHabitant = (i) => makeKid([
  { skin: '#8d5a3b', shirt: '#22b08b', pants: '#4a3f6b', hair: ['curly', '#231815'], glasses: '#ffd667' },
  { skin: '#f5c79f', shirt: '#8d55ff', skirt: '#6a3bd0', pants: '#fff', shoes: '#ff6f91', hair: ['long', '#e0a63c'] },
  { skin: '#d79b6d', shirt: '#f6b73c', stripe: '#ffffff', pants: '#2f6f8f', hair: ['short', '#1f1a1c'], hat: ['beanie', '#2aa7a0', '#ffffff'] },
][i % 3]);
export const creerMari = () => { const K = makeKid({ skin: '#f3c6a5', shirt: '#ffffff', pants: '#8d99b5', collar: '#e23b3b', hair: ['short', '#8a4f2a'], face: { blush: true } }); moustache(K.head, '#8a4f2a', .5); add(K.head, tube(.66, .7, { seg: 30, top: .74 }), '#ffffff', 0, .95, 0); return K; };
FACES.soupcon = { eyes: 'dot', brow: 24, lift: -22, mouth: 'side', look: [0, 6] };
FACES.accuse = { eyes: 'dot', brow: 22, lift: -20, mouth: 'yell' };

// Préfet, mon chat : gris, très calme, nœud papillon rouge. C.maj({ x, y, z, yaw, tete: [baisse, tourne, penche], yeux, patte: 0..1, t })
export function creerChat() {
  const C = { root: group(null) }, gris = '#8b93b8', blanc = '#fff8ee', g = C.root;
  add(g, block(1.5, 1.9, 1.3, { r: .3, prof: [[0, .25], [.5, .05], [1, -.3]] }), gris, 0, .95, 0); add(g, block(.8, 1.2, .2, { r: .1 }), blanc, 0, 1.0, .62);
  C.pattes = [-1, 1].map((s) => { const p = group(g, s * .36, 1.25, .62); add(p, block(.42, 1.25, .42, { r: .15 }), gris, 0, -.62, 0); add(p, block(.46, .3, .56, { r: .13 }), blanc, 0, -1.1, .06); return p; });
  C.queue = group(g, .7, .25, -.4); [[.35, 0, 0], [.75, .25, 25], [.95, .7, 60], [.92, 1.15, 95]].forEach(([x, y, r], i) => add(C.queue, block(.62, .34, .34, { r: .15 }), i === 3 ? blanc : gris, x, y, 0, 0, 0, r));
  C.tete = group(g, 0, 2.35, .1); add(C.tete, block(1.75, 1.35, 1.25, { r: .32 }), gris);
  const oreille = once('oreille', () => shaded(new THREE.ConeGeometry(.36, .62, 4), .1)); for (const s of [-1, 1]) { add(C.tete, oreille, gris, s * .56, .84, 0, 0, 45, s * -10); add(C.tete, oreille, '#ff9fb0', s * .55, .8, .12, 0, 45, s * -10).scale.setScalar(.6); }
  add(C.tete, block(.8, .5, .2, { r: .1 }), blanc, 0, -.32, .6); add(C.tete, block(.2, .13, .1, { r: .05 }), '#ff7f98', 0, -.15, .72);
  const visage = (mode) => once('chat' + mode, () => paint(512, 384, (c) => {
    for (const s of [-1, 1]) { const x = 256 + s * 112, y = 150; c.lineCap = 'round';
      if (mode === 'clin') { c.strokeStyle = INK; c.lineWidth = 14; c.beginPath(); c.moveTo(x - 46, y); c.quadraticCurveTo(x, y + 26, x + 46, y); c.stroke(); }
      else { const d = mode === 'cote' ? 22 : 0; c.beginPath(); c.ellipse(x, y, 54, 54, 0, 0, TAU); c.fillStyle = '#ffe14d'; c.fill(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.ellipse(x + d, y + 6, 17, 38, 0, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(x + d + 8, y - 12, 8, 0, TAU); c.fillStyle = '#fff'; c.fill();
        c.save(); c.beginPath(); c.ellipse(x, y, 59, 59, 0, 0, TAU); c.clip(); c.fillStyle = gris; c.fillRect(x - 70, y - 70, 140, 42); c.restore(); c.beginPath(); c.moveTo(x - 50, y - 27); c.lineTo(x + 50, y - 27); c.lineWidth = 11; c.stroke(); }
      c.strokeStyle = '#ffffff'; c.lineWidth = 5; for (const a of [-14, 6, 26]) { c.beginPath(); c.moveTo(256 + s * 120, 262 + a * .4); c.lineTo(256 + s * 236, 252 + a * 1.6); c.stroke(); } }
    c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(222, 288); c.quadraticCurveTo(240, 304, 256, 284); c.quadraticCurveTo(272, 304, 290, 288); c.stroke();
  }));
  C.visage = new THREE.MeshLambertMaterial({ map: visage('calme'), transparent: true, depthWrite: false }); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 1.245), C.visage); m.position.set(0, .02, .715); C.tete.add(m);
  for (const s of [-1, 1]) add(g, block(.42, .34, .16, { r: .07, prof: [[0, .06], [1, .06]] }), '#e23b3b', s * .26, 1.72, .78, 0, 0, s * 12); add(g, ball(.12), '#b92525', 0, 1.72, .86);
  C.maj = ({ x = 0, y = 0, z = 0, yaw = 0, tete = [0, 0, 0], yeux = 'calme', patte = 0, t = 0, taille = 1 }) => { g.position.set(x, y, z); g.rotation.y = yaw * D; g.scale.setScalar(taille); C.tete.rotation.set(tete[0] * D, tete[1] * D, tete[2] * D); C.visage.map = visage(yeux); C.pattes[1].rotation.x = -patte * 125 * D; C.queue.rotation.z = (8 * Math.sin(t * 2.4)) * D; };
  return C;
}
// l'avocat : un pigeon en cravate, avec sa mallette. P.maj({ x, y, z, yaw, tete: [baisse, tourne, penche], taille })
export function creerPigeon() {
  const g = group(null), P = { root: g }, gris = '#7f8aa8'; add(g, ball(.62), gris, 0, .95, 0).scale.set(1, 1.15, 1.1); add(g, ball(.5), '#a9b3cc', 0, .85, .24).scale.set(1, 1.1, .9); add(g, block(.5, .2, .9, { r: .08 }), '#5d6786', 0, .8, -.75, 20);
  for (const s of [-1, 1]) { add(g, ball(.45), '#6a7594', s * .5, .95, -.08).scale.set(.45, 1, 1.15); add(g, tube(.06, .4), '#ff8f3c', s * .24, .2, .05); add(g, block(.3, .08, .4, { r: .04 }), '#ff8f3c', s * .24, .04, .14); }
  P.tete = group(g, 0, 1.62, .1); add(P.tete, ball(.42), '#5fae9b', 0, .16, 0); add(P.tete, ball(.4), gris, 0, .38, 0); add(P.tete, once('bec', () => { const c = new THREE.ConeGeometry(.12, .4, 8); c.rotateX(Math.PI / 2); return shaded(c, .1); }), '#ffb347', 0, .34, .52); for (const s of [-1, 1]) { add(P.tete, ball(.13), '#ffffff', s * .24, .5, .3); add(P.tete, ball(.065), INK, s * .27, .5, .41); }
  add(g, block(.2, .16, .1, { r: .04 }), '#e23b3b', 0, 1.36, .66); add(g, block(.24, .62, .08, { r: .04, prof: [[0, .06], [1, -.06]] }), '#e23b3b', 0, .98, .74, 8);
  const m = group(g, .95, 0, .3); add(m, block(.9, .62, .3, { r: .07 }), '#6d4030', 0, .32, 0); add(m, block(.3, .1, .1, { r: .04 }), '#3a2418', 0, .7, 0); add(m, block(.16, .14, .06, { r: .02 }), '#ffd667', 0, .4, .17);
  P.maj = ({ x = 0, y = 0, z = 0, yaw = 0, tete = [0, 0, 0], taille = 1 }) => { g.position.set(x, y, z); g.rotation.y = yaw * D; g.scale.setScalar(taille); P.tete.rotation.set(tete[0] * D, tete[1] * D, tete[2] * D); }; return P;
}
// ---- les autres : le chien, l'avocat (le fruit), et les gens de l'autre ville
const recolore = (K, de, vers) => { const a = plastic(de), b = plastic(vers); K.root.traverse((o) => { if (o.isMesh && o.material === a) o.material = b; }); return K; };
export const creerAutreMiche = () => recolore(creerMiche(), '#c9762f', '#3f7fe0'), creerAutreFicelle = () => recolore(creerFicelle(), '#2f4bb0', '#2f8f5b');
export function creerPointVirgule() { const K = creerVirgule(); moustache(K.head, '#5b4a3a', .7); return K; }
export function creerChien() {                                                   // le Préfet de l'autre ville : un très gros chien
  const C = { root: group(null) }, brun = '#b07a4a', clair = '#f3dfc0', g = C.root; add(g, block(1.9, 2.1, 1.6, { r: .34, prof: [[0, .25], [.5, .05], [1, -.3]] }), brun, 0, 1.05, 0); add(g, block(1, 1.4, .2, { r: .1 }), clair, 0, 1.1, .78);
  C.pattes = [-1, 1].map((s) => { const p = group(g, s * .45, 1.35, .78); add(p, block(.52, 1.35, .5, { r: .17 }), brun, 0, -.67, 0); add(p, block(.58, .32, .66, { r: .14 }), clair, 0, -1.18, .06); return p; }); C.queue = group(g, .8, .5, -.5); add(C.queue, block(.9, .34, .34, { r: .15 }), brun, .4, .2, 0, 0, 0, 40);
  C.tete = group(g, 0, 2.7, .1); add(C.tete, block(1.9, 1.5, 1.35, { r: .36 }), brun); for (const s of [-1, 1]) { add(C.tete, block(.42, 1.15, .6, { r: .18 }), '#7d522e', s * 1.02, -.05, 0, 0, 0, s * 9); add(C.tete, ball(.27), '#ffe14d', s * .43, .2, .6); add(C.tete, ball(.13), INK, s * .43, .2, .82); add(C.tete, block(.62, .18, .2, { r: .07 }), brun, s * .43, .43, .74, 0, 0, s * -4); add(g, block(.46, .38, .16, { r: .07 }), '#e23b3b', s * .28, 1.98, .9, 0, 0, s * 12); }
  add(C.tete, block(.95, .62, .7, { r: .2 }), clair, 0, -.3, .78); add(C.tete, ball(.19), INK, 0, -.06, 1.14); add(C.tete, block(.5, .05, .05, { r: .02 }), INK, 0, -.42, 1.13);
  C.maj = ({ x = 0, y = 0, z = 0, yaw = 0, tete = [0, 0, 0], patte = 0, t = 0, taille = 1 }) => { g.position.set(x, y, z); g.rotation.y = yaw * D; g.scale.setScalar(taille); C.tete.rotation.set(tete[0] * D, tete[1] * D, tete[2] * D); C.pattes[1].rotation.x = -patte * 125 * D; C.queue.rotation.z = 18 * Math.sin(t * 9) * D; }; return C;
}
export function creerAvocat() {                                                  // l'avocat de Préfet : un avocat bien mûr, avec une petite cravate
  const g = group(null), A = { root: g }, c = A.tete = group(g, 0, 1.45, 0); add(c, ball(1.02), '#3f6b2f', 0, -.3, 0).scale.set(1.02, 1.08, .8); add(c, ball(.72), '#3f6b2f', 0, .75, 0).scale.set(1, 1.25, .85); add(c, ball(.88), '#dfe59a', 0, -.3, .2).scale.set(1, 1.05, .78); add(c, ball(.58), '#dfe59a', 0, .72, .14).scale.set(1, 1.2, .85); add(c, ball(.42), '#8a5228', 0, -.62, .72);
  for (const s of [-1, 1]) { add(c, ball(.16), '#ffffff', s * .22, .86, .54); add(c, ball(.08), INK, s * .22, .86, .68); add(c, block(.26, .07, .08, { r: .03 }), INK, s * .22, 1.09, .62, 0, 0, s * -10); add(g, block(.42, .2, .6, { r: .08 }), '#2b2140', s * .4, .1, .2); } add(c, block(.24, .05, .05, { r: .02 }), INK, 0, .55, .64);
  add(c, block(.22, .17, .1, { r: .04 }), '#e23b3b', 0, .3, .82); add(c, block(.27, .56, .08, { r: .04, prof: [[0, .06], [1, -.06]] }), '#e23b3b', 0, -.06, .94, 6);
  A.maj = ({ x = 0, y = 0, z = 0, yaw = 0, tete = [0, 0, 0], taille = 1 }) => { g.position.set(x, y, z); g.rotation.y = yaw * D; g.scale.setScalar(taille); c.rotation.set(tete[0] * .4 * D, tete[1] * D, tete[2] * D); }; return A;
}

// Les décors et les objets de la série.
import { THREE, matiere, D, INK, TAU, add, back, ball, block, caption, clamp, easeIn, glowing, group, lerp, makeRoom, makeStage, once, paint, plastic, rng, shaded, smooth, tube } from './moteur.js';

// ---- sous-titres : [[début, texte, { size, fill }], ...] ; chacun reste jusqu'au suivant
export function sousTitres(liste, fin = Infinity, y = 1370) {
  const L = liste.map(([t0, texte, o = {}], i) => { const avant = document.querySelectorAll('#words text').length, d = caption(texte, { t0, t1: liste[i + 1]?.[0] ?? fin, y, size: 96, hit: 1.18, ...o }); if (o.fill) document.querySelectorAll('#words text')[avant + 1].style.fill = o.fill; return d; });
  return (t) => L.forEach((d) => d(t));
}
// ---- le ciel de nuit
export function scenedeNuit(o = {}) {
  const S = makeStage({ sky: '#22345f', sun: 1.25, hemi: 1.05, ground: '#4a5a96', sunFrom: [-7, 20, 16], shadow: [-14, 14, 16, -10], glow: .7, ...o }); S.sun.color.set('#b9ccff');
  S.scene.background = paint(540, 960, (g, w, h) => { const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#131b45'); c.addColorStop(.5, '#2c3f86'); c.addColorStop(1, '#5a62b0'); g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,250,220,${.35 + r() * .6})`; g.beginPath(); g.arc(r() * w, r() * h * .5, .8 + r() * 1.6, 0, TAU); g.fill(); } });
  return S;
}
export function lune(scene, x, y, z, r = 3) { const g = group(scene, x, y, z); add(g, ball(r, { shade: 0 }), glowing('#fff3c4', 1.15)).castShadow = false; for (const [a, b, s] of [[-.9, .8, .55], [.7, -.4, .8], [-.3, -1.4, .4]]) { const m = add(g, ball(r * .2, { shade: 0 }), glowing('#ecd9a0', 1), a, b, r * .86); m.scale.set(s * 1.6, s * 1.6, .3); m.castShadow = false; } return g; }

// ---- les objets
export const OBJETS = {
  baguette: (p) => { const g = group(p); add(g, once('bag', () => { const c = new THREE.CapsuleGeometry(.17, 1.75, 8, 16); return shaded(c, .25); }), '#e39a45'); for (let i = -2; i <= 2; i++) add(g, block(.24, .05, .1, { r: .02 }), '#ffdf9f', 0, i * .34, .15, 0, 0, 32); return g; },
  miche: (p) => { const g = group(p); add(g, ball(.42), '#d98a3a').scale.set(1.1, .72, 1); for (const s of [-1, 0, 1]) add(g, block(.07, .05, .5, { r: .02 }), '#ffdf9f', s * .2, .29 - Math.abs(s) * .035, .06, 12); return g; },
  fromage: (p, i = 0) => { const g = group(p); if (i % 2) { add(g, tube(.5, .42, { seg: 30 }), ['#ffcf3f', '#f08a3c', '#fff0c8'][i % 3], 0, 0, 0, 90); add(g, tube(.4, .44, { seg: 30 }), '#fff0b8', 0, 0, 0, 90); } else { add(g, once('part', () => { const s = new THREE.Shape([new THREE.Vector2(-.6, -.35), new THREE.Vector2(.6, -.35), new THREE.Vector2(.6, .4)]), e = new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 }); e.translate(0, 0, -.25); return shaded(e, .1); }), '#ffcf3f'); for (const [x, y, r] of [[.3, -.1, .1], [.05, -.22, .07], [.42, .12, .06]]) add(g, ball(r), '#d99a1e', x, y, .28).scale.z = .3; } return g; },
  chapeau: (p, i = 0) => { const g = group(p), c = ['#e23b3b', '#2f7be0', '#22b08b', '#8d55ff', '#ff8fb0'][i % 5], haut = i % 2 ? .75 : .42; add(g, tube(.62, .09, { seg: 30 }), c, 0, -.2, 0); add(g, tube(.4, haut, { seg: 30, top: i % 2 ? .42 : .34 }), c, 0, -.16 + haut / 2, 0); add(g, tube(.415, .13, { seg: 30 }), '#fff1cf', 0, -.07, 0); return g; },
};
// ---- une boutique de 7 de large, façade en z = 0, vitrine à gauche et porte à droite. B.maj(t, cible) : cible = où filent les objets
export function boutique(parent, x, { nom, mur, toile, objet, quand = Infinity, graine = 1 }) {
  const B = { root: group(parent, x, 0, 0), objets: [] }, g = B.root, clair = '#fff6e6', bois = '#6d4030';
  add(g, block(4.5, 1.2, .7, { r: .06 }), mur, -1.1, .6, -.05);
  for (const [a, w] of [[-3.25, .5], [1.35, .4], [3.25, .5]]) add(g, block(w, 5.2, .7, { r: .06 }), mur, a, 2.6, -.05);
  add(g, block(7, 6.6, .7, { r: .06 }), mur, 0, 8.3, -.05); add(g, block(7.3, .5, 1.1, { r: .1 }), clair, 0, 11.7, .05);
  for (const [a, lit] of [[-1.8, graine % 2], [1.8, 0]]) { add(g, block(2, 2.5, .16, { r: .05 }), clair, a, 9.1, .33); add(g, block(1.6, 2.1, .1, { r: .03 }), lit ? glowing('#ffcf6b', 1) : '#2a3768', a, 9.1, .4); add(g, block(.12, 2.1, .14, { r: .03 }), clair, a, 9.1, .42); add(g, block(1.6, .12, .14, { r: .03 }), clair, a, 9.1, .42); for (const s of [-1, 1]) add(g, block(.6, 2.5, .12, { r: .04 }), toile, a + s * 1.32, 9.1, .36); }
  // enseigne
  const map = paint(1024, 168, (c, w, h) => { c.fillStyle = bois; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd667'; c.lineWidth = 8; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#fff1cf'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "800 104px Montserrat"; c.fillText(nom, w / 2, h / 2 + 6, w - 70); });
  add(g, block(6.7, 1.2, .3, { r: .07 }), bois, 0, 6.5, .42); const e = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 1.07), new THREE.MeshBasicMaterial({ map })); e.position.set(0, 6.5, .58); g.add(e);
  for (let i = 0; i < 10; i++) { const s = add(g, block(.7, .1, 1.75, { r: .04 }), i % 2 ? '#ffffff' : toile, -3.15 + i * .7, 5.35, 1.0, 27); add(g, block(.68, .34, .1, { r: .05 }), i % 2 ? '#ffffff' : toile, -3.15 + i * .7, 4.8, 1.78); }
  // l'intérieur de la vitrine
  const fond = new THREE.MeshBasicMaterial({ color: '#ffffff' }), chaud = new THREE.Color('#ffc873').multiplyScalar(1.02), froid = new THREE.Color('#222d5c');
  const boite = (w, h, a, b, c, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), fond); m.position.set(a, b, c); m.rotation.set(rx, ry, 0); g.add(m); };
  boite(4.3, 4.2, -.95, 3.2, -2); boite(2, 4.2, -3.05, 3.2, -1.1, Math.PI / 2); boite(2, 4.2, 1.2, 3.2, -1.1, -Math.PI / 2); add(g, block(4.3, .16, 1.9, { r: .04 }), '#c98850', -.95, 1.2, -1); add(g, block(4.3, .14, 1.2, { r: .04 }), '#c98850', -.95, 3.0, -1.35);
  B.lampe = new THREE.PointLight('#ffb655', 0, 13, 1.5); B.lampe.position.set(-.9, 3.6, 1.6); g.add(B.lampe);
  add(g, block(1.7, 4.7, .16, { r: .05 }), toile, 2.3, 2.35, -.1); const vitre = add(g, block(1.15, 2.5, .12, { r: .05 }), new THREE.MeshBasicMaterial({ color: '#fff' }), 2.3, 3.1, -.03); add(g, ball(.12), '#ffd667', 1.72, 2, .06);
  // la marchandise
  const r = rng(graine * 7 + 3);
  for (const [y, n] of [[1.28, 5], [3.07, 5]]) for (let i = 0; i < n; i++) {
    const nomObjet = objet === 'baguette' && y > 2 ? 'miche' : objet, o = OBJETS[nomObjet](g, i + (y > 2 ? 2 : 0)), h = { baguette: 1.0, miche: .32, fromage: .45, chapeau: .27 }[nomObjet];
    o.position.set(-2.65 + i * .86, y + h, -.85 + (y > 2 ? -.35 : 0)); o.rotation.z = objet === 'baguette' && y < 2 ? (r() - .5) * .35 : 0; if (nomObjet === 'chapeau') o.rotation.x = .3;
    B.objets.push({ o, p: o.position.clone(), rz: o.rotation.z, rx: o.rotation.x, d: r() * .09, h: .6 + r() * 1.6, s: r() > .5 ? 1 : -1 });
  }
  const v = new THREE.Vector3();
  B.maj = (t, cible) => {
    const a = t - quand, k = a < .05 ? 1 : a < .1 ? .35 : a < .15 ? .9 : 0; fond.color.copy(froid).lerp(chaud, k); vitre.material.color.copy(fond.color); B.lampe.intensity = 26 * k;
    for (const q of B.objets) {
      const u = clamp((a - q.d) / .26), w = easeIn(u); q.o.visible = u < 1; if (u >= 1) continue;
      if (cible) { v.copy(cible); g.worldToLocal(v); } else v.copy(q.p);
      q.o.position.set(lerp(q.p.x, v.x, w), lerp(q.p.y, v.y, w) + q.h * Math.sin(Math.PI * w), lerp(q.p.z, v.z, Math.sqrt(w)) + Math.sin(Math.PI * u) * .8); q.o.rotation.set(q.rx + w * 5 * q.s, 0, q.rz + w * 9 * q.s); q.o.scale.setScalar(lerp(1, .55, w));
    }
  };
  B.maj(0); return B;
}
export function lampadaire(parent, x, z) { const g = group(parent, x, 0, z), f = '#27304f'; add(g, tube(.3, .5), f, 0, .25, 0); add(g, tube(.11, 7.4), f, 0, 3.8, 0); add(g, tube(.5, .16, { top: .2 }), f, 0, 8.4, 0); add(g, ball(.42), glowing('#ffe39a', 1.7), 0, 7.95, 0).castShadow = false; add(g, tube(.4, .14), f, 0, 7.5, 0); return g; }
// ---- la rue : trottoir devant les boutiques, puis la chaussée
export function rue(scene, long = 70) {
  const g = group(scene), dalle = paint(256, 256, (c) => { c.fillStyle = '#aab0cf'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#8b91b4'; c.fillRect(0, 0, 256, 6); c.fillRect(0, 0, 6, 256); }); dalle.wrapS = dalle.wrapT = THREE.RepeatWrapping; dalle.repeat.set(long / 2, 2);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(long, 5), matiere({ map: dalle, roughness: .85 })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0, 2.4); m.receiveShadow = true; g.add(m);
  add(g, block(long, .5, .5, { r: .08 }), '#c9cde4', 0, -.24, 5.1); const r = new THREE.Mesh(new THREE.PlaneGeometry(long, 40), matiere({ color: '#434a78', roughness: .8 })); r.rotation.x = -Math.PI / 2; r.position.set(0, -.4, 25); r.receiveShadow = true; g.add(r);
  for (let x = -long / 2; x < long / 2; x += 4.5) add(g, block(2.4, .04, .32, { r: .01 }), '#eceffd', x, -.39, 9.4).castShadow = false;
  return g;
}

// ---- intérieurs de jour
Object.assign(OBJETS, {
  chaussure: (p, i = 0) => { const g = group(p), c = ['#e23b3b', '#2f7be0', '#22b08b', '#8d55ff', '#ff8f3c', '#ff6fa5'][i % 6]; add(g, block(.72, .16, 1.35, { r: .07 }), '#ffffff', 0, .08, 0); add(g, block(.66, .42, 1.25, { r: .18 }), c, 0, .34, .02); add(g, block(.62, .75, .62, { r: .14 }), c, 0, .62, -.3); for (const z of [.12, .32]) add(g, block(.4, .06, .09, { r: .03 }), '#ffffff', 0, .57, z); return g; },
  // un vase : V.eau (1 plein, 0 vide), V.fane (0 droites, 1 fanées)
  vase: (p, i = 0) => {
    const g = group(p), verre = matiere({ color: '#dff4ff', transparent: true, opacity: .38, depthWrite: false }); add(g, tube(.6, 1.7, { seg: 28, top: .72, shade: 0 }), verre, 0, .85, 0).castShadow = false; add(g, tube(.66, .12, { seg: 28 }), '#eaf8ff', 0, .06, 0);
    const eau = group(g, 0, .12, 0); add(eau, tube(.52, 1.3, { seg: 28, top: .6, shade: .1 }), '#2fa4ff', 0, .65, 0);
    const c = ['#ff5a7a', '#ffc928', '#a56bff', '#ff8f3c'][i % 4], F = [[-.28, -20, 2.5], [.05, 3, 3.0], [.3, 22, 2.4]].map(([x, a, h], j) => { const bas = group(g, x * .6, .3, j === 1 ? -.1 : .12), haut = group(bas, 0, 1.45, 0); add(bas, tube(.06, 1.5), '#3f9e46', 0, .72, 0); add(haut, tube(.055, h - 1.45), '#3f9e46', 0, (h - 1.45) / 2, 0); add(haut, block(.5, .07, .22, { r: .03 }), '#4fb653', .24, .3, 0, 0, 0, 28); const t = group(haut, 0, h - 1.4, .05); for (let k = 0; k < 6; k++) add(t, ball(.23), c, Math.cos(k / 6 * TAU) * .28, Math.sin(k / 6 * TAU) * .28, 0).scale.z = .5; add(t, ball(.2), '#fff1a8', 0, 0, .1); return { bas, haut, a }; });
    return { g, maj: (plein, fane) => { eau.visible = plein > .02; eau.scale.y = Math.max(plein, .02); for (const f of F) { f.bas.rotation.z = -f.a * .45 * D; f.haut.rotation.z = -(f.a * .55 + (f.a < 0 ? -1 : 1) * 125 * fane) * D; } } };
  },
});
export function scenedeJour(o = {}) { return makeStage({ sky: '#bfe3ff', sun: 2.1, hemi: 1.75, ground: '#f0d8b8', shadow: [-9, 9, 12, -6], glow: .35, ...o }); }
export function magasin(scene, { mur, sol, etage = '#e0aa63', rangees = [], l = 10 }) {
  const g = group(scene); makeRoom(g, { w: 14, d: 26, h: 13, back: -6, wall: mur, floor: sol, lamps: 0 });
  for (const y of rangees) { add(g, block(l, .2, 1.5, { r: .06 }), etage, 0, y - .1, -5.1); for (const s of [-1, 1]) add(g, block(.2, .5, 1.1, { r: .05 }), etage, s * (l / 2 - .6), y - .4, -5.3); }
  return g;
}
export function comptoir(parent, z, h, couleur, dessus, l = 9.4) { const g = group(parent, 0, 0, z); add(g, block(l, h, 1.7, { r: .1 }), couleur, 0, h / 2, 0); add(g, block(l + .4, .26, 2.1, { r: .1 }), dessus, 0, h - .05, 0); for (let i = -2; i <= 2; i++) add(g, block(1.5, h * .6, .1, { r: .05 }), dessus, i * 1.8, h * .48, .84); return g; }
// des objets aspirés : liste de { o, t0 } ; cible = position du sac dans le monde
export function aspirer(liste, duree = .26) {
  for (const q of liste) { q.p = q.o.position.clone(); q.r = q.o.rotation.clone(); q.e = q.o.scale.x; } const v = new THREE.Vector3();
  return (t, cible) => liste.forEach((q, i) => { const u = clamp((t - q.t0) / duree), w = easeIn(u); q.o.visible = u < 1; if (u >= 1) return; v.copy(cible); q.o.parent.worldToLocal(v); q.o.position.set(lerp(q.p.x, v.x, w), lerp(q.p.y, v.y, w) + 1.3 * Math.sin(Math.PI * w), lerp(q.p.z, v.z, w)); q.o.rotation.set(q.r.x + w * 5, q.r.y, q.r.z + w * (i % 2 ? 8 : -8)); q.o.scale.setScalar(q.e * lerp(1, .5, w)); });
}

// ---- le commissariat, le vieil écran, le canard, la chambre, ma porte
Object.assign(OBJETS, {
  // sens = 1 : il regarde à droite de l'image ; sens = -1 : à gauche (voir le secret du canard dans le scénario)
  canard: (p, sens = 1) => { const g = group(p), j = '#ffd21f'; g.scale.x = 1; const c = group(g); c.rotation.y = sens > 0 ? 0 : Math.PI; add(c, ball(.5), j, 0, .42, 0).scale.set(1.25, .82, 1); add(c, block(.4, .34, .3, { r: .12 }), j, -.62, .62, 0, 0, 0, -28); add(c, ball(.34), j, .34, 1.02, 0); add(c, block(.34, .13, .32, { r: .06 }), '#ff8a1f', .72, .97, 0); for (const s of [-1, 1]) { add(c, ball(.065), INK, .52, 1.12, s * .24); add(c, ball(.3), '#f5bd0c', -.08, .46, s * .38).scale.set(1, .6, .5); } return g; },
  dossiers: (p, n = 4) => { const g = group(p); for (let i = 0; i < n; i++) { const b = add(g, block(1.35, .15, 1, { r: .03 }), ['#e8c98a', '#f0d9a4', '#d9b46e'][i % 3], (i % 2) * .08, .08 + i * .16, 0, 0, i * 11 % 17 - 8); b.castShadow = i === n - 1; } return g; },
  tasse: (p, c = '#ffffff') => { const g = group(p); add(g, tube(.26, .55, { top: .28 }), c, 0, .28, 0); add(g, once('anse', () => shaded(new THREE.TorusGeometry(.17, .055, 8, 18), .1)), c, .32, .3, 0); add(g, tube(.23, .02), '#5a3520', 0, .55, 0); return g; },
  // une horloge à aiguilles mobiles : H.regle(heures)
  horloge: (p, r = 1) => { const g = group(p); add(g, tube(r, .2, { seg: 40 }), '#2b3050', 0, 0, 0, 90); add(g, tube(r * .87, .06, { seg: 40, shade: 0 }), '#ffffff', 0, 0, .1, 90); for (let i = 0; i < 12; i++) add(g, block(.07 * r, .16 * r, .03, { r: .01 }), INK, Math.sin(i / 12 * TAU) * r * .7, Math.cos(i / 12 * TAU) * r * .7, .15, 0, 0, -i * 30); const A = [[.42, .12], [.66, .08]].map(([l, w]) => { const a = group(g, 0, 0, .18); add(a, block(w * r, l * r, .04, { r: .015 }), INK, 0, l * r / 2, 0); return a; }); return { g, regle: (h) => { A[0].rotation.z = -h / 12 * TAU; A[1].rotation.z = -h * TAU; } }; },
});
export function affiche(parent, x, y, z, w, h, dessin, fond = '#fff3d6') { const g = group(parent, x, y, z); add(g, block(w, h, .08, { r: .03, shade: .05 }), fond); const m = new THREE.Mesh(new THREE.PlaneGeometry(w * .94, h * .94), matiere({ map: paint(Math.round(200 * w), Math.round(200 * h), dessin), transparent: true })); m.position.z = .06; m.receiveShadow = true; g.add(m); return g; }
const ecrit = (c, texte, x, y, taille, couleur = '#2b2140') => { c.font = `800 ${taille}px Montserrat`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = couleur; c.fillText(texte, x, y); };
export { ecrit };
export function commissariat(scene) {
  const g = magasin(scene, { mur: '#b9cbe8', sol: '#8f97b5', rangees: [] });
  for (const s of [-1, 1]) { const m = group(g, s * 4.3, 0, -4.8); add(m, block(2.3, 5.2, 1.6, { r: .08 }), '#6f7fa8', 0, 2.6, 0); for (let i = 0; i < 4; i++) { add(m, block(2, 1.1, .1, { r: .05 }), '#8394c0', 0, .75 + i * 1.24, .82); add(m, block(.6, .12, .12, { r: .05 }), '#e6ebf7', 0, .95 + i * 1.24, .92); } }
  affiche(g, -2.6, 8.5, -5.85, 2.7, 3.5, (c, w, h) => { ecrit(c, 'RECHERCHÉ', w / 2, 60, 76, '#c22a2a'); c.fillStyle = '#c9b48a'; c.fillRect(60, 120, w - 120, h - 250); ecrit(c, '?', w / 2, h / 2 + 10, 330, '#3a2f4d'); ecrit(c, 'VOLEUR', w / 2, h - 65, 80); });
  affiche(g, 2.7, 8.4, -5.85, 3.4, 2.3, (c, w, h) => { ecrit(c, 'POLICE', w / 2, h * .4, 140, '#ffffff'); ecrit(c, 'on trouve presque tout', w / 2, h * .74, 50, '#ffe28a'); }, '#2f4bb0');
  return g;
}
// un vieil écran posé sur sa base ; T.scene accueille de petits personnages, T.grille passe les lignes de l'image
export function vieilEcran(parent) {
  const g = group(parent), bois = '#9a5f34', T = { g };
  for (const s of [-1, 1]) add(g, block(.36, 3.3, 2, { r: .1 }), bois, s * 1.92, 1.65, 0); add(g, block(4.2, .36, 2, { r: .1 }), bois, 0, 3.15, 0); add(g, block(4.2, .55, 2, { r: .1 }), bois, 0, .28, 0); add(g, block(3.6, 2.6, .1, { r: .02 }), '#5b78b8', 0, 1.75, -.95);
  for (const [x, c] of [[-1.3, '#ffd667'], [-.9, '#e6ebf7'], [1.3, '#e23b3b']]) add(g, tube(.13, .12), c, x, .29, 1.02, 90); for (const s of [-1, 1]) { add(g, tube(.045, 1.7), '#c9cde4', s * .55, 4.0, -.2, 0, 0, s * -28); add(g, ball(.11), '#e23b3b', s * .95, 4.76, -.2); }
  T.scene = group(g, 0, .55, -.35);
  const lignes = paint(512, 384, (c) => { c.fillStyle = 'rgba(60,110,255,.09)'; c.fillRect(0, 0, 512, 384); c.fillStyle = 'rgba(10,20,60,.2)'; for (let y = 0; y < 384; y += 8) c.fillRect(0, y, 512, 3); c.font = '800 34px Montserrat'; c.fillStyle = '#ff4a4a'; c.beginPath(); c.arc(38, 38, 12, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.fillText('REC', 60, 50); c.fillText('03:12', 385, 360); });
  const v = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2.46), new THREE.MeshBasicMaterial({ map: lignes, transparent: true, depthWrite: false })); v.position.set(0, 1.76, .9); g.add(v); return T;
}
export function vapeur(parent, n = 6) { const m = matiere({ color: '#ffffff', transparent: true, opacity: .3, depthWrite: false, emissive: '#999999' }), B = [...Array(n)].map((_, i) => { const b = new THREE.Mesh(ball(.3), m); parent.add(b); return [b, i / n, (i * 37 % 11) / 11 - .5]; }); return (t, x, y, z, l = 1.6, h = 2.2) => B.forEach(([b, o, dx]) => { const u = (t * .7 + o) % 1; b.position.set(x + dx * l + .18 * Math.sin(u * 8 + o * 9), y + u * h, z); b.scale.setScalar(Math.max(.01, (.7 + 1.5 * u) * Math.sin(Math.PI * u))); }); }

// ---- la salle d'interrogatoire (assise en y = 2.4, table devant) ; I.balance(t, force) fait bouger la lampe
export function interrogatoire(stage) {
  const { scene } = stage, B = commissariat(scene), I = { g: B }; add(B, block(8, .3, 2.6, { r: .1 }), '#7a5236', 0, 2.4, 1); for (const s of [-1, 1]) add(B, block(.4, 2.3, 2, { r: .1 }), '#5f3f2a', s * 3.4, 1.2, 1); add(B, block(2.4, 2.4, 1.6, { r: .15 }), '#4a63ad', 0, 1.2, -1.2);
  I.lampe = group(B, 0, 13, -.6); add(I.lampe, tube(.05, 4), '#22242e', 0, -2, 0); add(I.lampe, tube(1.15, .8, { top: .3, seg: 28 }), '#2aa06b', 0, -4.2, 0); add(I.lampe, ball(.42), glowing('#ffe9a8', 1.8), 0, -4.65, 0).castShadow = false;
  I.spot = new THREE.SpotLight('#ffe2a0', 30, 30, 34 * D, .6, 1.0); scene.add(I.spot, I.spot.target); stage.sun.intensity = .95; stage.sun.color.set('#cfd9ff'); stage.hemi.intensity = 1.05;
  I.balance = (t, f = 1) => { const b = 6 * Math.sin(t * 3) * f * D; I.lampe.rotation.z = b; I.spot.position.set(4.4 * Math.sin(b), 10.5, 1.5); I.spot.target.position.set(1.3 * Math.sin(b), 2.5, -.6); }; return I;
}
export function cuisine(scene) {
  const g = group(scene), mur = '#e9b7c9', blanc = '#ffffff'; for (const s of [-1, 1]) add(g, block(8, 26, .6, { r: .02, shade: 0 }), mur, s * 6.4, 13, -5); add(g, block(4.9, 5.3, .6, { r: .02, shade: 0 }), mur, 0, 2.65, -5); add(g, block(4.9, 16.2, .6, { r: .02, shade: 0 }), mur, 0, 17.9, -5);
  add(g, block(24, .4, 24, { r: .02 }), '#c79a78', 0, -.2, 4); add(g, block(5.6, .35, 1.3, { r: .08 }), blanc, 0, 5.3, -4.7); add(g, block(5.4, .35, .9, { r: .08 }), blanc, 0, 9.85, -4.7); for (const s of [-1, 1]) { add(g, block(.35, 4.7, .9, { r: .08 }), blanc, s * 2.5, 7.55, -4.7); add(g, block(1.1, 5.2, .3, { r: .14 }), '#e2562c', s * 3.1, 7.5, -4.25); }
  add(g, ball(5), glowing('#8fd07a', 1), -4, 1.5, -20).castShadow = false; add(g, ball(6), glowing('#7cc46a', 1), 5, .5, -22).castShadow = false;
  for (const s of [-1, 1]) { const m = group(g, s * 4.3, 0, -3.8); add(m, block(3.4, 3.2, 1.8, { r: .08 }), '#fff1d8', 0, 1.6, 0); add(m, block(3.6, .25, 2, { r: .08 }), '#b8713f', 0, 3.3, 0); for (const a of [-.8, .8]) add(m, block(1.4, 2.3, .1, { r: .05 }), '#ffe2b0', a, 1.6, .92); }
  add(g, block(7.4, .3, 2.6, { r: .1 }), '#b8713f', 0, 2.35, 1.9); for (const s of [-1, 1]) add(g, block(.4, 2.3, 2, { r: .1 }), '#94562c', s * 3.1, 1.15, 1.9); return g;
}
Object.assign(OBJETS, {
  croquette: (p) => { const g = group(p); add(g, tube(.17, .13, { seg: 12 }), '#b8713f', 0, .07, 0); add(g, ball(.06), '#8a4f2a', 0, .13, 0); return g; },
  gamelle: (p) => { const g = group(p); add(g, tube(.75, .42, { top: .6, seg: 28 }), '#e23b3b', 0, .21, 0); for (let i = 0; i < 12; i++) { const c = OBJETS.croquette(g), a = i * 2.4, r = .1 + .035 * i; c.position.set(Math.cos(a) * r, .36 + (12 - i) * .02, Math.sin(a) * r); c.rotation.set(i % 3 * .3, 0, i % 2 * .4); } return g; },
});
export const menottes = (p) => { const g = group(p); for (const s of [-1, 1]) add(g, once('menotte', () => shaded(new THREE.TorusGeometry(.42, .09, 10, 26), .1)), '#c9d2e6', s * .62, 0, 0); for (const x of [-.13, .13]) add(g, block(.2, .1, .1, { r: .04 }), '#9aa5c0', x, 0, 0); return g; };
export function votes(t1, l1, t2, l2, a = '', b = '') { const G = (texte, t0, x, y, size, fill) => { const n = document.querySelectorAll('#words text').length, d = caption(texte, { t0, x, y, size, hit: 1.7 }); document.querySelectorAll('#words text')[n + 1].style.fill = fill; return d; }; const V = [G('1', t1, 172, 560, 380, '#ffd83d'), G(a, l1, 190, 800, 56, '#ffffff'), G('2', t2, 905, 560, 380, '#6fd0ff'), G(b, l2, 890, 800, 56, '#ffffff')]; return (t) => V.forEach((v) => v(t)); }

// Épisode 1, scène 2 : lundi les baguettes, mardi les chaussures gauches, mercredi l'eau des fleurs.
import { THREE, POSES, add, back, ball, block, clamp, easeIn, group, lerp, mix, plastic, pose, smooth, track, wobble } from '../studio/moteur.js';
import { creerHabitant, creerMiche, creerVoleur } from '../studio/personnages.js';
import { OBJETS, aspirer, comptoir, magasin, scenedeJour, sousTitres } from '../studio/decors.js';

const C1 = 2.07, C2 = 5.09, VOL1 = .72, VOL2 = 2.98, EAU = 8.5;          // les deux coupes, puis les trois vols
export function creer() {
  const stage = scenedeJour(), { scene, camera } = stage, voleur = creerVoleur(); scene.add(voleur.root);
  // --- lundi : la boulangerie
  const A = magasin(scene, { mur: '#ffd9a8', sol: '#d99a62', rangees: [3.2, 5.9, 8.6] }), pains = []; comptoir(A, 0, 2.5, '#e8705a', '#fff1d8');
  for (const [j, y] of [3.2, 5.9, 8.6].entries()) for (let i = 0; i < 8; i++) { const o = OBJETS.baguette(A), x = -3.85 + i * 1.1; o.scale.setScalar(1.05); o.position.set(x, y + 1.1, -4.9); o.rotation.z = (i * 7 + j * 3) % 5 * .05 - .1; pains.push({ o, t0: VOL1 + (x + 5) * .034 + j * .02 }); }
  const miche = creerMiche(); A.add(miche.root);
  // --- mardi : les chaussures
  const B = magasin(scene, { mur: '#a9d8f5', sol: '#c79a78', etage: '#ffffff', rangees: [3.4, 5.9, 8.4] }), gauches = [];
  for (const [j, y] of [3.4, 5.9, 8.4].entries()) for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const o = OBJETS.chaussure(B, i + j * 2), x = -3.6 + i * 2.4 + s * .47; o.scale.setScalar(1.12); o.position.set(x, y, -4.85); o.rotation.y = s * .12; if (s > 0) gauches.push({ o, t0: VOL2 + (x + 5) * .034 + j * .02 }); }   // la gauche de celui qui les porte
  const client = creerHabitant(2); B.add(client.root); const pied = client.kneeR.children.filter((m) => m.isMesh), cuir = pied.map((m) => m.material), chaussette = plastic('#ff6fa5');
  const perdue = OBJETS.chaussure(B, 1); perdue.position.set(.6, .3, .4); gauches.push({ o: perdue, t0: VOL2 + .24 });
  // --- mercredi : la fleuriste
  const F = magasin(scene, { mur: '#cdeeb5', sol: '#c9a07a', rangees: [7.6] }), vases = [-3.15, -1.05, 1.05, 3.15].map((x, i) => { const v = OBJETS.vase(F, i); v.g.position.set(x, 1.45, 0); return v; }); comptoir(F, 0, 1.4, '#6fbf7f', '#fff6e6');
  for (let i = 0; i < 5; i++) { const p = group(F, -4 + i * 2, 7.6, -5); add(p, block(1, .9, 1, { r: .12, prof: [[0, -.2], [1, .1]] }), '#d9734a', 0, .45, 0); for (const [a, b] of [[-.3, 1.2], [.3, 1.25], [0, 1.6]]) add(p, ball(.45), '#4aa856', a, b, 0); }
  const fleuriste = creerHabitant(1); F.add(fleuriste.root); add(fleuriste.trunk, block(1.5, 1.5, .12, { r: .06 }), '#3f9e6b', 0, .8, .54);
  const gouttes = [...Array(28)].map((_, i) => ({ m: add(F, ball(.24), '#2fa4ff'), x: -3.15 + (i % 4) * 2.1, d: Math.floor(i / 4) * .028 }));

  const jours = sousTitres([[0, 'LUNDI', { size: 150, fill: '#ffd83d', tilt: -3 }], [C1, 'MARDI', { size: 150, fill: '#ffd83d', tilt: 3 }], [C2, 'MERCREDI', { size: 140, fill: '#ffd83d', tilt: -3 }]], Infinity, 330);
  const textes = sousTitres([[.04, 'Lundi,'], [.62, 'il a volé'], [1.2, 'toutes les baguettes.', { size: 84 }], [2.2, 'Mardi,'], [2.92, 'toutes les chaussures.', { size: 80 }], [3.85, 'Mais seulement'], [4.36, 'les GAUCHES.', { size: 112, fill: '#ffd83d' }], [5.2, 'Mercredi,'], [5.95, 'il est allé'], [6.4, 'chez la fleuriste.', { size: 90 }], [7.24, 'Il a laissé'], [7.72, 'les fleurs.'], [8.43, 'Il a pris'], [8.78, "L'EAU.", { size: 130, fill: '#6fd0ff' }]]);
  const vA = aspirer(pains), vB = aspirer(gauches), cible = new THREE.Vector3(), visible = (g, on) => { g.visible = on; };

  return (t) => {
    const a = t < C1, b = !a && t < C2, c = t >= C2; visible(A, a); visible(B, b); visible(F, c);
    if (!c) {                                                           // il traverse l'image à toute vitesse, devant tout le monde
      const k = (t - (a ? VOL1 : VOL2)) / .5, x = lerp(-9, 9, k); voleur.root.visible = k > 0 && k < 1.15;
      pose(voleur, { ...POSES.run(t * 30), lean: 28, head: [-16, -45, 0], face: 'voleur', x, z: 2.6, y: 0, yaw: 90 }); voleur.sac.scale.setScalar(.7 + .7 * clamp(k));
    } else {
      voleur.root.visible = true; const e = smooth(5.1, 6.0, t), pas = t * 12, marche = { ...POSES.run(pas), lean: 20, armL: [70, 8, 80], armR: [70, 8, 80], head: [-10, -45, 0] };
      const regarde = { armL: [30, 24, 70], armR: [30, 24, 70], lean: 14 + 4 * Math.sin(t * 5), head: [18, 16 * Math.sin((t - 6) * 5), 0] };
      const non = { armL: [70, 20, 60 + 12 * Math.sin(t * 22)], armR: [70, 20, 60 - 12 * Math.sin(t * 22)], lean: 0, head: [0, 34 * Math.sin((t - 7.3) * 15), 0] };
      const prend = { armL: [120, 40, 30], armR: [120, 40, 30], lean: -8, head: [-6, 0, 0] };
      let p = mix(marche, regarde, smooth(5.85, 6.1, t)); p = mix(p, non, smooth(7.24, 7.4, t) * (1 - smooth(8.05, 8.2, t))); p = mix(p, prend, smooth(8.36, 8.5, t));
      pose(voleur, { ...p, face: (t > 6.4 && t < 6.5) || (t > 8.24 && t < 8.34) ? 'voleurclin' : 'voleur', x: lerp(-7.5, -.2, e), z: -2.3, y: 1.25, yaw: lerp(90, 0, smooth(5.8, 6.05, t)) }); voleur.sac.scale.setScalar(.8 + .75 * back((t - EAU - .16) / .25));
    }
    voleur.root.updateMatrixWorld(true); voleur.sac.getWorldPosition(cible);
    if (a) {
      vA(t, cible); const h = t - VOL1 - .24;
      pose(miche, { ...mix({ ...POSES.cheer(t * .45), armL: [60, 30, 60], armR: [60, 30, 60], face: 'happy' }, h < .55 ? { armL: [20, 30, 30], armR: [20, 30, 30], head: [-6, 40 * Math.sin(h * 13), 0], face: 'shock' } : POSES.panic(t), smooth(0, .1, h)), x: 0, z: -2.1, y: 0, sq: 1 + .16 * wobble(h, 24, 7) });
      const d = track(t, [[0, 13.6], [.7, 13], [1.15, 12.6], [2.07, 11.4]]), s = .25 * wobble(t - VOL1 - .1, 40, 8); camera.position.set(s, 5.6, d); camera.lookAt(s, 5.1, -2);
    } else if (b) {
      vB(t, cible); const h = t - VOL2 - .24, nu = h > 0; pied.forEach((m, i) => { m.material = nu ? chaussette : cuir[i]; });
      perdue.visible = perdue.visible && nu;
      pose(client, { ...mix({ ...POSES.stand(t), armL: [40, 14, 60], armR: [40, 14, 60], face: 'smile' }, { ...POSES.balance(t), head: [t > 4.3 ? 22 : 0, 0, -6 * Math.sin(t * 9)] }, smooth(0, .14, h)), x: 0, z: 0, y: 0, sq: 1 + .14 * wobble(h, 24, 7) });
      const d = track(t, [[C1, 13.8], [2.9, 13.2], [3.7, 13], [4.3, 12], [5.09, 10.8]]), s = .25 * wobble(t - VOL2 - .1, 40, 8); camera.position.set(s, 5.4, d); camera.lookAt(s, 4.9, -2);
    } else {
      const plein = 1 - smooth(EAU, EAU + .2, t), fane = back((t - EAU - .17) / .24); vases.forEach((v, i) => { v.maj(plein, clamp(fane, 0, 1.1)); v.g.rotation.z = .05 * wobble(t - EAU - i * .02, 34, 8); });
      gouttes.forEach((g, i) => { const u = clamp((t - EAU - g.d) / .24), w = easeIn(u); g.m.visible = u > 0 && u < 1; g.m.position.set(lerp(g.x, cible.x, w), lerp(2.9, cible.y, w) + 1.8 * Math.sin(Math.PI * u), lerp(.2, cible.z, w)); g.m.scale.setScalar(1.2 - .5 * u); });
      const h = t - EAU - .1; pose(fleuriste, { ...(h > .1 ? POSES.yell(t) : { armL: [20, 20, 30], armR: [20, 20, 30], face: 'shock' }), x: lerp(6.5, 2.75, back(h / .22)), z: -2.6, y: 1.1, yaw: -22 }); fleuriste.root.visible = h > 0;
      const d = track(t, [[C2, 12.8], [6.2, 11.8], [7.2, 11.2], [8.35, 10.8], [8.7, 11.6], [9.1, 11.8]]); camera.position.set(0, 5.4, d); camera.lookAt(0, 4.3, -1);
    }
    stage.render(); jours(t); textes(t);
  };
}

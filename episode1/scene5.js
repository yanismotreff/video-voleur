// Épisode 1, scène 5 : les gens cachent leurs affaires. Devant ma porte, une baguette chaude et un petit mot.
import { D, POSES, add, back, ball, block, chalk, clamp, glowing, group, lerp, mix, pose, smooth, track, tube, wobble } from '../studio/moteur.js';
import { creerFicelle, creerHabitant, creerMari, creerMiche, creerMoi, creerVirgule } from '../studio/personnages.js';
import { OBJETS, affiche, comptoir, ecrit, magasin, scenedeJour, sousTitres, vapeur } from '../studio/decors.js';

const C1 = 3.42, C2 = 5.4, C3 = 8.92;
export function creer() {
  const stage = scenedeJour(), { scene, camera } = stage, moi = creerMoi(); scene.add(moi.root);
  // --- le café, tout le monde se retourne
  const A = magasin(scene, { mur: '#f7c9b0', sol: '#b98a66' }); const cadre = group(A, 0, 0, -5.9); add(cadre, block(4.2, 7.8, .3, { r: .08 }), '#ffffff', 0, 3.9, 0); add(cadre, block(3.4, 7.2, .2, { r: .05 }), glowing('#bfe6ff', 1), 0, 3.6, .1);
  affiche(A, 0, 9.3, -5.8, 4.6, 1.5, (c, w, h) => ecrit(c, 'CAFÉ', w / 2, h / 2, 190, '#fff1cf'), '#6d4030');
  const gens = [[creerHabitant(0), -3.0, -3.4, 'tasse', 0], [creerVirgule(), 3.0, -3.2, 'chapeau', 1], [creerHabitant(1), -2.85, .3, 'chaussure', 5], [creerHabitant(2), 2.85, .5, 'fromage', 0]].map(([K, x, z, o, i], n) => { A.add(K.root); const obj = group(K.trunk); const m = OBJETS[o](obj, i); if (m.scale) m.scale.setScalar(o === 'tasse' ? 1.7 : 1.25); return { K, x, z, obj, n, s: x < 0 ? 1 : -1 }; });
  // --- Madame Miche cache son mari
  const B = magasin(scene, { mur: '#ffd9a8', sol: '#d99a62', rangees: [5.9, 8.6] }); comptoir(B, 0, 2.5, '#e8705a', '#fff1d8'); for (const y of [5.9, 8.6]) for (let i = 0; i < 6; i++) { const o = OBJETS.miche(B); o.scale.setScalar(1.3); o.position.set(-3.6 + i * 1.44, y + .4, -4.9); }
  const miche = creerMiche(), mari = creerMari(); B.add(miche.root, mari.root);
  // --- ma porte, le matin
  const F = group(scene); add(F, block(16, 16, 1, { r: .02 }), '#f2b45c', -9.9, 8, -3); add(F, block(16, 16, 1, { r: .02 }), '#f2b45c', 9.9, 8, -3); add(F, block(6, 8, 1, { r: .02 }), '#f2b45c', 0, 11.6, -3); for (let i = 0; i < 16; i++) add(F, block(1.1, .38, .12, { r: .05 }), '#e39d42', (i % 2 ? 1 : -1) * (2.9 + (i * 5 % 4) * .5), 1.2 + i * .75, -2.48);
  for (const s of [-1, 1]) add(F, block(.4, 7.8, 1.3, { r: .08 }), '#fff6e6', s * 2.05, 3.9, -2.9); add(F, block(4.5, .45, 1.3, { r: .08 }), '#fff6e6', 0, 7.8, -2.9); add(F, block(4, 8, .1, { r: .02 }), '#5a3b52', 0, 4, -5); add(F, block(4, .1, 3, { r: .02 }), '#a8784f', 0, .02, -4);
  const porte = group(F, -1.85, 0, -2.6); add(porte, block(3.7, 7.5, .24, { r: .07 }), '#2f8f83', 1.85, 3.78, 0); for (const y of [2, 5.4]) add(porte, block(2.6, 2.4, .1, { r: .06 }), '#247468', 1.85, y, .14); add(porte, ball(.19), '#ffd667', 3.3, 3.7, .26); 
  add(F, block(40, .5, 24, { r: .02 }), '#cfc7d6', 0, -.26, 9); add(F, block(4.9, .12, 2.5, { r: .05 }), '#8a5a35', 0, .06, .1); for (const s of [-1, 1]) { const p = group(F, s * 3.4, 0, -1.4); add(p, block(1.3, 1.2, 1.3, { r: .1, prof: [[0, -.25], [1, .1]] }), '#d9734a', 0, .6, 0); for (const [a, b] of [[-.4, 1.7], [.4, 1.75], [0, 2.3]]) add(p, ball(.65), '#4aa856', a, b, 0); }
  const pain = OBJETS.baguette(F); pain.scale.setScalar(1.75); pain.position.set(0, .42, .2); pain.rotation.set(0, 0, 90 * D); const fume = vapeur(F, 16);
  const mot = affiche(F, 0, 0, 0, 2.6, 2.3, (c, w, h) => { ecrit(c, 'Merci', w / 2, 90, 128, '#2b2f7a'); ecrit(c, 'pour', w / 2, 215, 128, '#2b2f7a'); ecrit(c, 'hier.', w / 2, 340, 128, '#2b2f7a'); }, '#fffbe8');
  const textes = sousTitres([[.05, 'Depuis,'], [.7, "quand j'entre"], [1.28, 'quelque part,'], [1.9, 'les gens cachent', { size: 90 }], [2.72, 'leurs AFFAIRES.', { size: 92, fill: '#ffd83d' }], [3.52, 'Madame Miche'], [4.38, 'a même caché'], [4.84, 'son MARI.', { size: 116, fill: '#ffd83d' }], [5.48, 'Et ce matin,'], [6.12, 'devant ma porte,', { size: 92 }], [7.2, 'il y avait'], [7.6, 'une baguette'], [8.12, 'encore CHAUDE.', { fill: '#ffd83d' }], [9.0, 'Avec un'], [9.3, 'petit mot :'], [10.08, '« Merci pour hier. »', { size: 88, fill: '#ffd83d' }]]);
  return (t) => {
    const a = t < C1, b = !a && t < C2, c = t >= C2; A.visible = a; B.visible = b; F.visible = c; moi.root.visible = !b; stage.sun.color.set(c ? '#ffe3b8' : '#fff2dc');
    if (a) {
      const marche = smooth(0, 1.75, t), stop = smooth(1.65, 1.85, t), pas = POSES.run(t * 9);
      pose(moi, { ...mix({ ...pas, armL: [pas.armL[0] * .5, 8, 20], armR: [pas.armR[0] * .5, 8, 20], legL: pas.legL.map((v) => v * .6), legR: pas.legR.map((v) => v * .6), lean: 3, head: [0, 0, 0], face: 'smile' }, { armL: [16, 16, 26], armR: [16, 16, 26], head: [0, 30 * Math.sin((t - 1.9) * 7), 0], face: 'gene' }, stop), x: 0, z: lerp(-5, -.9, marche), y: 0 });
      for (const q of gens) { const k = back((t - 1.92 - q.n * .13) / .2), tour = smooth(.75 + q.n * .08, 1.0 + q.n * .08, t); pose(q.K, { ...mix({ ...POSES.stand(t, q.n), armL: [52, 0, 40], armR: [52, 0, 40], face: 'smile' }, { armL: [-34, -6, 40], armR: [-34, -6, 40], lean: -6, head: [0, q.s * 8, 0], face: q.n % 2 ? 'awkward' : 'soupcon' }, k), x: q.x, z: q.z, y: 0, yaw: lerp(q.s * -12, q.s * 34, tour), sq: 1 + .12 * wobble(t - 2 - q.n * .13, 24, 7) }); const u = clamp(k); q.obj.position.set(q.s * 1.5 * Math.sin(Math.PI * u), 1.0 + .7 * Math.sin(Math.PI * u), lerp(1.45, -1.1, u)); }
      camera.position.set(0, 5.4, track(t, [[0, 14.4], [1.8, 14], [3.42, 13]])); camera.lookAt(0, 4.0, -1);
    } else if (b) {
      const k = back((t - 4.72) / .2), z = t - 4.8;
      pose(miche, { ...mix({ armL: [30, 14, 60], armR: [30, 14, 60], head: [0, 0, 0], face: t > 3.9 ? 'shock' : 'smile' }, { armL: [30, 14, 60], armR: [58, 34, 6], lean: 5, head: [0, -4, 0], face: 'awkward' }, smooth(4.62, 4.74, t)), x: -1.35, z: -2.1, y: 0, sq: 1 + .1 * wobble(t - 3.9, 24, 7) });
      pose(mari, { ...POSES.stand(t, 2), armR: [150, 18 + 14 * Math.sin(t * 12), 20], face: t > 4.7 ? 'shock' : 'grin', x: 1.75, z: -2.0, y: lerp(0, -3.0, clamp(k, 0, 1.06)) + .12 * wobble(z, 20, 5) });
      camera.position.set(0, 5.5, track(t, [[C1, 12.6], [4.6, 11.8], [5.4, 10.6]])); camera.lookAt(0, 4.6, -2);
    } else {
      const o = back((t - 5.85) / .3), sort = smooth(6.05, 6.6, t), bas = smooth(6.75, 6.95, t); porte.rotation.y = 100 * clamp(o, 0, 1.05) * D;
      pose(moi, { ...mix({ ...POSES.stand(t), armL: [150, 30, 40], armR: [150, 30, 40], head: [-10, 0, 8], face: 'blink' }, { armL: [20, 26, 40], armR: [20, 26, 40], lean: 14, head: [26, 0, 0], face: t > 8.1 && t < 8.7 ? 'happy' : 'shock' }, bas), ...(t > 9.95 ? { armL: [20, 26, 40], armR: [20, 26, 40], lean: 6, head: [4, 34 * Math.sin((t - 9.95) * 7), 0], face: 'gene' } : {}), x: 0, z: lerp(-4.2, -2.0, sort), y: .05, sq: 1 + .14 * wobble(t - 6.9, 24, 7) }); moi.root.visible = t > 5.85;
      const n = back((t - 9.0) / .25); fume(t, 0, .8, .3, 2.9, 2.4); mot.visible = t > 9.0; mot.position.set(0, lerp(.6, 3.0, n), 1.4); mot.rotation.set(-8 * D, 0, (-5 + 5 * wobble(t - 9.2, 18, 5)) * D); mot.scale.setScalar(clamp(n, .01, 1.1));
      const K = track(t, [[C2, [0, 5.2, 13.5, 2.7]], [6.6, [0, 5.2, 12.8, 2.6]], [7.2, [0, 5.3, 11.4, 2.0]], [8.1, [0, 5.4, 10.2, 1.6]], [C3, [0, 5.4, 10, 1.8]], [9.9, [0, 5.0, 10, 2.8]], [11, [0, 5.0, 9.2, 2.9]]]); camera.position.set(K[0], K[1], K[2]); camera.lookAt(0, K[3], 0);
    }
    stage.render(); textes(t);
  };
}

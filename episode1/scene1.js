// Épisode 1, scène 1 : « Dans ma ville, un voleur vide tous les commerces et tout le monde croit que c'est moi. »
import { THREE, D, POSES, add, back, clamp, glowing, group, lerp, mix, pose, smooth, track, wobble } from '../studio/moteur.js';
import { creerFicelle, creerHabitant, creerMiche, creerMoi, creerVirgule, creerVoleur } from '../studio/personnages.js';
import { boutique, lampadaire, lune, rue, scenedeNuit, sousTitres } from '../studio/decors.js';

const COUPE = 2.56, VIDE = [1.30, 1.74, 2.14], X = [-7.2, 0, 7.2];       // la coupe ; quand chaque vitrine se vide ; où sont les boutiques
export function creer() {
  const stage = scenedeNuit(), { scene, camera } = stage;
  rue(scene); lune(scene, 5, 24, -30, 3.2);
  const B = [
    boutique(scene, X[0], { nom: 'BOULANGERIE', mur: '#e88f6a', toile: '#e23b3b', objet: 'baguette', quand: VIDE[0], graine: 1 }),
    boutique(scene, X[1], { nom: 'FROMAGERIE', mur: '#5fa8d8', toile: '#2f55d4', objet: 'fromage', quand: VIDE[1], graine: 2 }),
    boutique(scene, X[2], { nom: 'CHAPEAUX', mur: '#8fc977', toile: '#1f9a6b', objet: 'chapeau', quand: VIDE[2], graine: 3 }),
  ];
  for (const x of [-14.4, 14.4]) boutique(scene, x, { nom: x < 0 ? 'POSTE' : 'LIVRES', mur: '#b79bd8', toile: '#6a3bd0', objet: 'chapeau', graine: 2 }).maj(0);
  for (const x of [-3.6, 10.8]) lampadaire(scene, x, 1.9);
  const voleur = creerVoleur(); scene.add(voleur.root);
  const moi = creerMoi(); scene.add(moi.root);
  const foule = [[creerMiche(), -2.75, .3, 58], [creerFicelle(), 2.75, .3, -58], [creerHabitant(0), -2.0, -1.9, 28], [creerVirgule(), 2.1, -1.9, -28]].map(([K, x, z, yaw], i) => { scene.add(K.root); return { K, x, z, yaw, s: i * 1.7 }; });
  const projecteur = new THREE.SpotLight('#ffe2a8', 0, 30, 24 * D, .5, 1.2); projecteur.position.set(7.2, 13, 11); projecteur.target.position.set(7.2, 2, 4); scene.add(projecteur, projecteur.target);
  const textes = sousTitres([[.08, 'Dans ma ville,'], [.84, 'un voleur'], [1.30, 'vide tous'], [1.74, 'les commerces'], [2.60, 'et tout', { size: 104 }], [2.90, 'le monde', { size: 104 }], [3.24, 'croit', { size: 104 }], [3.50, "que c'est MOI", { size: 116, fill: '#ffd83d' }]]);
  const cible = new THREE.Vector3(), sacGros = (t) => .55 + VIDE.reduce((s, v) => s + .27 * back((t - v - .2) / .16), 0);

  return (t) => {
    const un = t < COUPE;
    voleur.root.visible = un; moi.root.visible = !un; foule.forEach((f) => f.K.root.visible = !un); projecteur.intensity = un ? 0 : 40;
    // le voleur : il avance sur la pointe des pieds, puis file d'une vitrine à l'autre
    const x = track(t, [[0, -11.2], [.85, -8.0], [1.3, -6.8], [1.74, .3], [2.14, 7.0], [2.32, 7.7], [2.6, 7.7]]), vite = smooth(1.28, 1.42, t) * (1 - smooth(2.12, 2.28, t));
    const pas = t * 11, furtif = { ...POSES.run(pas), lean: 24, armL: [70 + 12 * Math.sin(pas), 8, 80], armR: [70 - 12 * Math.sin(pas), 8, 80], head: [-14, -52, 0], face: 'voleur' };
    const course = { ...POSES.run(t * 30), lean: 26, head: [-16, -40, 0], face: 'voleur' };
    const arret = { armL: [30, 18, 60], armR: [30, 18, 60], legL: [0, 4, 0], legR: [0, 4, 0], lean: 8, head: [0, -10, 0], face: 'voleur' };
    let p = mix(furtif, course, vite); const fin = smooth(2.2, 2.36, t); p = mix(p, arret, fin);
    pose(voleur, { ...p, face: t > .5 && t < .6 ? 'voleurclin' : 'voleur', x, z: 3.1, y: 0, yaw: lerp(90, 12, fin), sq: 1 + .1 * wobble(t - 2.34, 24, 9) });
    voleur.sac.scale.setScalar(sacGros(t)); voleur.root.updateMatrixWorld(true); voleur.sac.getWorldPosition(cible); cible.y += .4;
    B.forEach((b) => b.maj(t, cible));
    if (un) {
      const cx = track(t, [[0, -8.9], [.85, -7.4], [1.3, -6.6], [1.78, -.2], [2.18, 6.6], [2.42, 7.2], [2.7, 7.2]]), d = track(t, [[0, 17.5], [1.2, 14.8], [1.75, 16], [2.2, 15.5], [2.56, 13.5]]);
      camera.position.set(cx + .6, 3.6, 3 + d); camera.lookAt(cx, 4.25, 0);
    } else {
      // moi, à la même place, avec toute la ville qui me montre du doigt
      const a = t - COUPE, tremble = .8 * Math.sin(t * 40) * smooth(.2, .5, a);
      const surpris = { armL: [22, 24, 40], armR: [22, 24, 40], head: [-4, 0, 0], lean: -5, face: 'shock' }, coupable = { ...POSES.shrug(), head: [2, tremble * 2, -7], face: 'gene' };
      const moiMontre = { armL: [18, 20, 126], armR: [18, 20, 126], legL: [0, 5, 4], legR: [0, 5, 4], lean: -4, head: [0, tremble * 2, -7], face: 'gene' };
      let q = mix(surpris, { ...surpris, head: [-4, 26 * Math.sin((a - .3) * 9), 0] }, smooth(.3, .42, a)); q = mix(q, coupable, smooth(.72, .84, a)); q = mix(q, moiMontre, smooth(1.0, 1.1, a));
      pose(moi, { ...q, x: 7.2, z: 4.0, y: 0, sq: 1 + .16 * wobble(a, 26, 7) });
      for (const f of foule) { const k = back((a - .12 - f.s * .06) / .16), P = POSES.point(t, f.s); pose(f.K, { ...mix({ ...POSES.stand(t, f.s), face: 'shock' }, P, k), x: 7.2 + f.x, z: 4 + f.z, y: 0, yaw: f.yaw + 10, sq: 1 + .1 * wobble(a - .15 - f.s * .06, 24, 7) }); }
      const d = track(a, [[0, 16], [.7, 15.2], [.98, 14.8], [1.14, 13], [1.5, 12.7]]), h = track(a, [[0, 4.0], [.98, 4.0], [1.14, 4.1], [1.5, 4.1]]);
      camera.position.set(7.2, h, 4 + d); camera.lookAt(7.2, lerp(3.5, 3.3, smooth(.98, 1.14, a)), 4);
    }
    stage.render(); textes(t);
  };
}

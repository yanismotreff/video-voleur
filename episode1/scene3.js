// Épisode 1, scène 3 : le brigadier me montre la vidéo. Le canard est sur le comptoir, tourné vers la droite.
import { POSES, back, group, lerp, mix, pose, smooth, track, wobble } from '../studio/moteur.js';
import { creerFicelle, creerMoi } from '../studio/personnages.js';
import { OBJETS, commissariat, comptoir, scenedeJour, sousTitres, vieilEcran } from '../studio/decors.js';

const C1 = 2.06, C2 = 6.4, C3 = 8.12;
export function creer() {
  const stage = scenedeJour(), { scene, camera } = stage, g = commissariat(scene); comptoir(g, 0, 2.5, '#4a63ad', '#e6ebf7');
  const tele = vieilEcran(g); tele.g.position.set(0, 2.6, .1); tele.g.scale.setScalar(.86); const lui = creerMoi({ cote: -1 }); tele.scene.add(lui.root);
  const moi = creerMoi(), ficelle = creerFicelle(); g.add(moi.root, ficelle.root);
  const canard = OBJETS.canard(g, 1); canard.scale.setScalar(.5); canard.position.set(2.45, 2.62, .35);
  const d = OBJETS.dossiers(g, 3); d.position.set(3.55, 2.62, .3); const ta = OBJETS.tasse(g, '#e23b3b'); ta.position.set(-2.6, 2.62, .5);
  const textes = sousTitres([[.05, 'Le brigadier'], [.62, 'Ficelle'], [1.06, "m'a montré"], [1.52, 'la vidéo.'], [2.1, 'Le voleur'], [2.56, 'avait'], [2.8, 'mon MANTEAU.', { fill: '#ffd83d' }], [3.55, 'Il avait'], [3.98, 'ma TÊTE.', { fill: '#ffd83d', size: 110 }], [4.57, 'Il avait même'], [5.12, 'ma coupe'], [5.45, 'de cheveux'], [5.86, 'RATÉE.', { fill: '#ffd83d', size: 116 }], [6.5, "J'ai dit :"], [7.18, '« Ce n\'est pas moi. »', { size: 86 }], [8.2, "Il m'a dit :"], [9.02, '« C\'est exactement', { size: 90 }], [9.78, 'ce que vous'], [10.2, 'DIRIEZ. »', { fill: '#ffd83d', size: 112 }]]);
  return (t) => {
    const c = t >= C2 && t < C3, f = t >= C3;
    // lui, dans l'écran : il salue, montre son manteau, colle sa tête à la caméra, montre ses cheveux
    const s = Math.sin(t * 14), salut = { armL: [10, 10, 20], armR: [160, 24 + 16 * s, 20], head: [0, 0, 6 * s], face: 'grin' }, mant = { armL: [30, 18, 100], armR: [30, 18, 100], twist: 26 * Math.sin((t - 2.6) * 7), face: 'smile' }, tete = { armL: [0, 8, 10], armR: [0, 8, 10], head: [0, 12 * Math.sin(t * 6), 8], face: 'grin' }, chev = { armL: [10, 8, 20], armR: [150, -4, 60 + 8 * s], head: [8, 0, -10], face: 'happy' };
    let p = mix(salut, mant, smooth(2.5, 2.7, t)); p = mix(p, tete, smooth(3.5, 3.65, t)); p = mix(p, chev, smooth(4.95, 5.15, t)); p = mix(p, salut, smooth(6.2, 6.3, t));
    const nie = (k) => ({ armL: [50, 4 + 6 * k, 70], armR: [62, 26 - 14 * k, 50], lean: -3, head: [0, 26 * k, 0], face: 'worry' }), k = Math.sin((t - 7.1) * 13);
    if (c) p = mix(salut, { ...nie(k), face: 'grin' }, smooth(7.1, 7.25, t));
    const z = smooth(3.5, 3.72, t) * (1 - smooth(6.2, 6.3, t)), e = lerp(.4, .82, z); lui.root.parent.scale.setScalar(1); pose(lui, { ...p, x: 0, y: 0, z: 0 }); lui.root.scale.setScalar(e); lui.root.position.set(0, lerp(0, -2.55, z), lerp(0, -.12, z));
    if (!f) {
      pose(ficelle, { ...mix({ armL: [10, 10, 30], armR: [58, 0, 50 + 8 * Math.sin(t * 12)], lean: 4, head: [0, 24, 0], face: 'go' }, { armL: [40, 20, 90], armR: [40, 20, 90], head: [4, 30, 0], face: 'soupcon' }, smooth(C2, C2 + .1, t)), x: -3.45, z: -2.7, y: .35, yaw: 14 });
      const vu = { armL: [16, 12, 30], armR: [16, 12, 30], head: [2, -36, 0], face: t > .9 ? 'shock' : 'smile' };
      pose(moi, { ...(c ? mix({ ...vu, head: [0, -10, 0], face: 'gene' }, nie(k), smooth(7.1, 7.25, t)) : vu), x: 3.4, z: -2.7, y: .35, yaw: -10, sq: 1 + .12 * wobble(t - .9, 24, 7) });
      if (t < C1) { camera.position.set(0, 5.5, track(t, [[0, 14.2], [1.1, 13.6], [2.06, 12.6]])); camera.lookAt(0, 4.7, -1); }
      else if (!c) { const q = track(t, [[C1, 8.6], [3.4, 8.2], [3.75, 7.4], [4.9, 7.6], [6.4, 7.0]]); camera.position.set(.25, 4.9, q); camera.lookAt(.25, 4.15, 0); }
      else { camera.position.set(1.5, 5.4, track(t, [[C2, 11.2], [C3, 10.2]])); camera.lookAt(1.5, 4.6, -1); }
    } else {
      const a = t - C3, pen = smooth(8.85, 9.1, t); moi.root.position.x = 30; tele.g.visible = false;
      pose(ficelle, { ...mix({ armL: [40, 20, 100], armR: [40, 20, 100], head: [2, 12 * Math.sin(t * 5), 0], lean: 0, face: 'soupcon' }, { armL: [30, 24, 60], armR: [84 + 6 * Math.sin(t * 13), 4, 4], lean: 16, head: [-8, 0, 4 * Math.sin(t * 7)], face: t > 10.15 ? 'soupcon' : Math.sin(t * 22) > -.2 ? 'accuse' : 'soupcon' }, pen), x: 0, z: -1.9, y: .1, sq: 1 + .1 * wobble(a, 24, 8) });
      camera.position.set(0, 5.3, track(t, [[C3, 9.4], [8.9, 9], [9.2, 7.6], [10.1, 7.2], [10.35, 5.9], [10.9, 5.7]])); camera.lookAt(0, 4.75, -1);
    }
    if (!f) tele.g.visible = true;
    stage.render(); textes(t);
  };
}

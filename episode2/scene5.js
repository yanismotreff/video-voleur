// Épisode 2, scène 5 : j'accuse la fenêtre. Sous la table, une main en costume gris donne une croquette au chat. (Indice : c'est la manche du maire.)
import { D, POSES, add, block, glowing, group, lerp, mix, pose, smooth, track, tube, wobble } from '../studio/moteur.js';
import { creerChat, creerFicelle, creerMoi } from '../studio/personnages.js';
import { OBJETS, affiche, ecrit, interrogatoire, scenedeJour } from '../studio/decors.js';
import { repere } from '../studio/repere.js';
const R = await repere('episode2', 5), { q } = R;
export function creer() {
  const stage = scenedeJour(), { scene, camera } = stage, I = interrogatoire(stage), chat = creerChat(), moi = creerMoi(), F = creerFicelle(); scene.add(chat.root, moi.root, F.root);
  const fen = group(I.g, 2.9, 11.2, -5.6); add(fen, block(2.5, 2.9, .3, { r: .06 }), '#ffffff'); add(fen, block(2.1, 2.5, .1, { r: .02 }), glowing('#a9dcff', 1), 0, 0, .13); for (const x of [-.5, 0, .5]) add(fen, tube(.07, 2.5), '#5d6786', x, 0, .25);
  const note = affiche(I.g, 0, 0, 0, 2.7, 2.0, (c, w, h) => { ecrit(c, 'SUSPECT :', w / 2, h * .3, 82, '#c22a2a'); ecrit(c, 'une fenêtre', w / 2, h * .66, 84); }), main = group(scene), cro = OBJETS.croquette(main); add(main, block(2.6, .85, .85, { r: .14 }), '#4b4f63', 2.0, 0, 0); add(main, block(.22, .9, .9, { r: .08 }), '#ffffff', .72, 0, 0); add(main, block(.85, .62, .7, { r: .2 }), '#f3c6a5', .25, 0, 0); cro.position.set(-.25, .28, 0); cro.scale.setScalar(1.7);
  const textes = R.titres(['fenêtre', 'table', 'croquette']), cri = q('« Il montre'), nt = q('Le brigadier a noté'), sus = q('« Le suspect'), tab = q('Et sous la table'), don = q('a donné');
  return (t) => {
    I.balance(t, .5); const bas = t >= tab; main.visible = bas; note.visible = t > sus && !bas; const s = Math.sin(t * 15);
    const v = smooth(tab + .1, don, t), miam = smooth(don + .35, don + .6, t);
    chat.maj({ t, x: bas ? -.9 : -.6, y: bas ? 0 : 2.4, z: bas ? .3 : -1, taille: bas ? .64 : 1.15, yaw: bas ? 18 : 0, tete: bas ? [6 * miam, 24, 0] : [0, 0, 0], yeux: bas ? (miam > .5 ? 'clin' : 'cote') : t > cri + .8 && t < cri + 1 ? 'clin' : 'calme' }); main.position.set(lerp(5, .7, v) + 1.2 * miam, 1.3, .6); cro.visible = miam < .4;
    pose(moi, { ...(t > nt ? { armL: [30, 40, 50], armR: [30, 40, 50], head: [0, -20, 0], face: 'gene' } : { armL: [30, 26, 30], armR: [t > cri ? 150 + 8 * s : 40, 30, 8], lean: 4, head: [0, -16, 4 * s], face: s > -.2 ? 'yell2' : 'yell' }), x: 2.5, z: -1.7, y: .1, yaw: -8 }); moi.root.visible = !bas;
    pose(F, { ...(t > nt ? { armL: [66, -6, 60], armR: [70, -10, 50 + 14 * Math.sin(t * 24)], lean: 10, head: [18, 10, 0], face: 'soupcon' } : { armL: [30, 20, 100], armR: [30, 20, 100], head: [0, 30, 0], face: 'soupcon' }), x: -2.95, z: -1.5, y: .1, yaw: 20 }); F.root.visible = !bas;
    note.position.set(-1.55, 4.25, 1.5); note.rotation.set(-6 * D, 0, 4 * D); note.scale.setScalar(Math.max(.05, 1 + .2 * wobble(t - sus, 24, 7)));
    if (!bas) { camera.position.set(0, 5.8, track(t, [[0, 13.2], [nt, 12.2], [tab, 11.4]])); camera.lookAt(0, 4.9, -1); } else { camera.position.set(.1, 1.7, track(t, [[tab, 9.4], [don, 8.4], [R.fin + .1, 7.6]])); camera.lookAt(.1, .95, 0); }
    stage.render(); textes(t);
  };
}

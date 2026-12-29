// Épisode 2, scène 4 : la patte se lève, tourne, et s'arrête sur moi.
import { D, POSES, mix, pose, smooth, track, wobble } from '../studio/moteur.js';
import { creerChat, creerMoi } from '../studio/personnages.js';
import { interrogatoire, scenedeJour } from '../studio/decors.js';
import { repere } from '../studio/repere.js';
const R = await repere('episode2', 4), { q } = R;
export function creer() {
  const stage = scenedeJour(), { scene, camera } = stage, I = interrogatoire(stage), chat = creerChat(), moi = creerMoi(); scene.add(chat.root, moi.root);
  const textes = R.titres(['patte', 'souri', 'sauvé', 'tourné', 'moi.']), leve = q('Préfet a levé'), sou = q("J'ai souri"), sau = q("J'étais"), tou = q('La patte a tourné'), arr = q("Et elle s'est"), sur = q('Sur moi');
  return (t) => {
    I.balance(t, .4); const L = smooth(leve, sou, t), T = smooth(tou, arr + .3, t); chat.maj({ t, x: -.9, y: 2.4, z: -1, taille: 1.2, tete: [0, 34 * smooth(arr, arr + .3, t), 0], yeux: t > sou && t < sou + .15 ? 'clin' : t > arr + .3 ? 'cote' : 'calme', patte: .74 * L }); chat.pattes[1].rotation.z = 62 * T * D; chat.pattes[1].scale.y = 1 + .35 * T;
    let p = { armL: [64, -8, 100], armR: [64, -8, 100], lean: 6, head: [0, -30, 0], face: 'worry' }; p = mix(p, { armL: [20, 20, 60], armR: [20, 20, 60], head: [0, -10, 5], face: 'grin' }, smooth(sou, sou + .15, t)); if (t > sau) p = mix(p, POSES.cheer(t), smooth(sau, sau + .15, t)); p = mix(p, { armL: [150, 16, 20], armR: [150, 16, 20], head: [0, -34, 0], face: 'happy' }, smooth(tou, tou + .1, t)); p = mix(p, { armL: [20, 20, 30], armR: [20, 20, 30], lean: -8, head: [4, -30, 0], face: t > sur ? 'scared' : 'shock' }, smooth(arr + .3, arr + .42, t));
    pose(moi, { ...p, x: 2.45, z: -1.5, y: .1, yaw: -10, sq: 1 + .14 * wobble(t - sur, 24, 7) });
    const z = track(t, [[0, 9.4], [sou, 8.8], [sau, 11.4], [arr, 11], [sur, 9], [R.fin + .1, 8.2]]), x = track(t, [[0, -.7], [sou, -.5], [sau, .7], [arr, .7], [sur, 1.5]]); camera.position.set(x, 5.7, z); camera.lookAt(x, 4.95, -1); stage.render(); textes(t);
  };
}

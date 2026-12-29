// Épisode 2, scène 3 : « Qui est le voleur ? » Le chat regarde le plafond, le mur, puis ses croquettes. Longtemps.
import { mix, pose, smooth, track } from '../studio/moteur.js';
import { creerChat, creerFicelle } from '../studio/personnages.js';
import { OBJETS, interrogatoire, scenedeJour } from '../studio/decors.js';
import { repere } from '../studio/repere.js';
const R = await repere('episode2', 3), { q } = R;
export function creer() {
  const stage = scenedeJour(), { scene, camera } = stage, I = interrogatoire(stage), chat = creerChat(), F = creerFicelle(); scene.add(chat.root, F.root); const g = OBJETS.gamelle(I.g); g.position.set(1.5, 2.56, 1.0);
  const textes = R.titres(['voleur', 'plafond', 'mur', 'croquettes', 'Longtemps']), qui = q('« Qui'), a = q('Le chat a regardé'), b = q('Il a regardé le mur'), c = q('Il a regardé ses'), l = q('Longtemps');
  return (t) => {
    I.balance(t, .5); const e = (x) => smooth(x + .1, x + .35, t), A = e(a), B = e(b), C = e(c), nod = -30 * A * (1 - B) + 24 * C, tour = -58 * B * (1 - C) + 26 * C;
    chat.maj({ t, x: .3, y: 2.4, z: -1, taille: 1.15, tete: [nod, tour, 0], yeux: (t > a - .1 && t < a + .1) || (t > l + .25 && t < l + .5) ? 'clin' : 'calme' });
    const s = Math.sin(t * 14); pose(F, { ...mix({ armL: [50, 20, 40], armR: [84 + 6 * s, -8, 6], lean: 14, head: [0, 20, 4 * s], face: s > 0 ? 'accuse' : 'soupcon' }, { armL: [30, 20, 90], armR: [30, 20, 90], lean: 8, head: [nod * .8, 10 + tour * .7, 0], face: t > l ? 'dizzy' : 'soupcon' }, smooth(a, a + .2, t)), x: -2.75, z: -1.3, y: .1, yaw: 26 });
    const z = track(t, [[0, 12.4], [a, 11.2], [c, 10], [l, 8.4], [R.fin + .1, 7.6]]), x = track(t, [[0, -.7], [a, -.6], [c, .1], [l, .7]]); camera.position.set(x, 5.7, z); camera.lookAt(x, track(t, [[0, 5.1], [c, 5.0], [l, 4.5]]), -1); stage.render(); textes(t);
  };
}

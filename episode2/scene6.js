// Épisode 2, scène 6 : le vote. Derrière moi, le chat compte ses croquettes.
import { POSES, back, mix, pose, smooth, track, wobble } from '../studio/moteur.js';
import { creerChat, creerMoi } from '../studio/personnages.js';
import { OBJETS, cuisine, scenedeJour, votes } from '../studio/decors.js';
import { repere } from '../studio/repere.js';
const R = await repere('episode2', 6), { q } = R;
export function creer() {
  const stage = scenedeJour({ sky: '#a9dcff' }), { scene, camera } = stage, g = cuisine(scene), chat = creerChat(), moi = creerMoi(); scene.add(chat.root, moi.root);
  const un = q('Un, je'), deux = q('Deux, je'), ecr = q('Écris'), can = q('Et cherche'), lui = q('Lui, il'), V = votes(un, q('je pardonne'), deux, q('je le fais'), 'PARDON', 'SUIVRE'), textes = R.titres(['Un,', 'Deux,', 'un ou deux', 'canard', 'personne']);
  const pile = [...Array(21)].map((_, i) => { const c = OBJETS.croquette(g), e = i < 11 ? 0 : i < 18 ? 1 : 2, n = [11, 7, 3][e], j = i - [0, 11, 18][e]; c.scale.setScalar(1.7); c.position.set(1.75 + (j - (n - 1) / 2) * .22, 2.52 + e * .27, 1.85 + (j % 2) * .22); return c; });
  return (t) => {
    const s = Math.sin(t * 9); pile.forEach((c, i) => { c.visible = t > .3 + i * R.fin / 24; });
    let p = { armL: [30, 30, 80], armR: [30, 30, 80], head: [2, 0, 6 * s * .4], face: 'worry' }; p = mix(p, { armL: [70, 10, 40], armR: [70, 10, 40], head: [4, 26, 8], face: 'smile' }, smooth(un, un + .15, t)); p = mix(p, { armL: [30, 10, 110], armR: [30, 10, 110], lean: 8, head: [0, 30, 0], face: 'soupcon' }, smooth(deux, deux + .15, t)); p = mix(p, { armL: [20, 14, 30], armR: [88 + 7 * s, 0, 4], lean: 8, head: [-4, 0, 4 * s], face: 'go' }, smooth(ecr, ecr + .15, t)); p = mix(p, { armL: [20, 14, 30], armR: [20, 14, 30], head: [2, 34 * Math.sin((t - can) * 4.5), 0], face: 'smile' }, smooth(can, can + .15, t)); if (t > lui) p = mix(p, { armL: [20, 14, 30], armR: [20, 14, 30], head: [6, 42, 0], face: 'awkward' }, smooth(lui, lui + .2, t));
    pose(moi, { ...p, x: -1.35, z: 0, y: 0, sq: 1 + .08 * wobble(t - un, 24, 8) + .08 * wobble(t - deux, 24, 8) });
    chat.maj({ t, x: 1.75, y: 2.3, z: .3, taille: 1.0, yaw: -6, tete: t > lui ? [0, -34, 0] : [18 + 5 * Math.sin(t * 6), 0, 0], yeux: t > lui + .4 && t < lui + .6 ? 'clin' : 'calme', patte: t > lui ? 0 : .14 + .1 * Math.sin(t * 6) });
    camera.position.set(0, 5.8, track(t, [[0, 13.6], [ecr, 13], [lui, 12], [R.fin + .1, 11]])); camera.lookAt(0, 4.5, -1); stage.render(); V(t); textes(t);
  };
}

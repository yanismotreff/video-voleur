// Épisode 2, scène 2 : Préfet revient avec son avocat, un pigeon. Le canard est sur l'armoire, tourné à gauche.
import { D, POSES, back, mix, pose, smooth, track, wobble } from '../studio/moteur.js';
import { creerChat, creerFicelle, creerPigeon } from '../studio/personnages.js';
import { OBJETS, affiche, ecrit, interrogatoire, scenedeJour } from '../studio/decors.js';
import { repere } from '../studio/repere.js';
const R = await repere('episode2', 2), { q } = R;
export function creer() {
  const stage = scenedeJour(), { scene, camera } = stage, I = interrogatoire(stage), chat = creerChat(), pig = creerPigeon(), F = creerFicelle(); scene.add(chat.root, pig.root, F.root); const can = OBJETS.canard(I.g, -1); can.scale.setScalar(.55); can.position.set(3.9, 5.2, -4.3);
  const fact = affiche(I.g, 0, 0, 0, 2.5, 1.9, (c, w, h) => { ecrit(c, 'FACTURE', w / 2, h * .28, 96, '#c22a2a'); ecrit(c, 'Roucoulement', w / 2, h * .55, 54); ecrit(c, '900 €', w / 2, h * .8, 84); }), textes = R.titres(['Préfet', 'avocat', 'pigeon', 'facture']), av = q('avec son avocat'), pi = q("C'est un"), ne = q('Il ne parle'), fa = q('mais il facture');
  return (t) => {
    I.balance(t, .6); const k = back((t - av) / .3), f = back((t - fa) / .22);
    chat.maj({ t, x: -.55, y: 2.4, z: -1, taille: 1.1, tete: [0, t > av && t < ne ? 22 : 0, 0], yeux: (t > .8 && t < .95) || (t > ne + .5 && t < ne + .7) ? 'clin' : t > av && t < ne ? 'cote' : 'calme' });
    pig.root.visible = t > av; pig.maj({ x: 1.85, y: 2.56 - 1.6 * (1 - Math.min(k, 1.1)), z: .55, taille: 1.35, tete: [6 * Math.max(0, Math.sin(t * 9)), t > ne && t < fa ? 26 * Math.sign(Math.sin(t * 5)) : 0, 0] });
    fact.visible = t > fa; fact.position.set(.55, 2.6 + 1.75 * f, 1.75); fact.rotation.set(-6 * D, 0, (-5 + 6 * wobble(t - fa - .2, 20, 6)) * D); fact.scale.setScalar(Math.max(.05, f));
    pose(F, { ...mix({ armL: [30, 20, 100], armR: [30, 20, 100], head: [4, 24, 0], face: 'soupcon' }, { armL: [30, 40, 40], armR: [30, 40, 40], lean: -5, head: [0, 34, 0], face: t > fa ? 'scared' : 'shock' }, smooth(pi, pi + .12, t)), x: -3.1, z: -1.7, y: .1, yaw: 24, sq: 1 + .12 * wobble(t - pi, 24, 7) });
    const z = track(t, [[0, 12.6], [av, 11.8], [ne, 10.2], [fa, 10.4], [R.fin + .1, 9.6]]), x = track(t, [[0, -.8], [av, -.5], [ne, .2], [R.fin, .3]]); camera.position.set(x, 5.9, z); camera.lookAt(x, 5.1, -1); stage.render(); textes(t);
  };
}

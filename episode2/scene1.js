// Épisode 2, scène 1 : deux versions selon le vote (1 = je mange la baguette, 2 = je vais à la police).
import { D, POSES, add, ball, clamp, lerp, mix, pose, rng, smooth, track, wobble } from '../studio/moteur.js';
import { creerFicelle, creerMoi } from '../studio/personnages.js';
import { OBJETS, commissariat, comptoir, cuisine, menottes, scenedeJour } from '../studio/decors.js';
import { repere } from '../studio/repere.js';
const R = await repere('episode2', 1), { q } = R;
export function creer() {
  const stage = scenedeJour({ sky: '#a9dcff' }), { scene, camera } = stage, moi = creerMoi(), F = creerFicelle(); scene.add(moi.root, F.root); const pain = OBJETS.baguette(scene); pain.scale.setScalar(1.35);
  const textes = R.titres(R.vote === 1 ? ['délicieuse', 'miettes', 'appétit'] : ['police', 'menottes', 'vole.']);
  if (R.vote === 1) {
    const g = cuisine(scene), r = rng(4), M = [...Array(34)].map(() => { const m = add(g, ball(.09), r() > .5 ? '#e39a45' : '#ffdf9f'); return { m, x: (r() - .5) * 3.4, z: 1.3 + r() * 1.3, o: r() }; }), mange = q("J'ai mangé"), fini = q('Elle était', .1), entre = q('Le brigadier'), voit = q('Il a regardé les'), dit = q('« Le voleur');
    return (t) => {
      const k = smooth(mange - .2, fini, t), c = Math.sin(t * 22); let p = { armL: [92, -8, 34], armR: [92, -8, 34], lean: 4 + 2 * c, head: [4 + 3 * c, 0, 0], face: c > 0 ? 'yell' : 'grin' };
      p = mix(p, { armL: [40, 20, 70], armR: [40, 20, 70], head: [-6, 0, 6], face: 'happy' }, smooth(fini, fini + .12, t)); p = mix(p, { armL: [20, 14, 40], armR: [20, 14, 40], head: [0, 34, 0], face: t > voit ? 'gene' : 'shock' }, smooth(entre + .3, entre + .45, t));
      pose(moi, { ...p, x: -1.2, z: 0, y: 0, sq: 1 + .1 * wobble(t - entre - .3, 24, 7) }); pain.visible = k < .97; pain.position.set(-1.2, 4.35, 1.6); pain.rotation.z = 90 * D; pain.scale.set(1.35, 1.35 * (1 - k), 1.35);
      M.forEach((b) => { const a = t - lerp(mange, fini, b.o); b.m.visible = a > 0; b.m.position.set(-1.2 + b.x * clamp(a * 3), Math.max(2.56, 4.3 - 9 * a * a), b.z); });
      const e = smooth(entre, entre + .8, t); pose(F, { ...mix({ ...POSES.run(t * 11), lean: 4, face: 'soupcon' }, t > dit ? { armL: [40, 20, 100], armR: [88 + 6 * Math.sin(t * 13), -6, 6], lean: 6, head: [0, -24, 0], face: Math.sin(t * 20) > 0 ? 'accuse' : 'soupcon' } : { armL: [30, 20, 100], armR: [30, 20, 100], lean: 22 * smooth(voit, voit + .3, t), head: [16, -14, 0], face: 'soupcon' }, smooth(entre + .7, entre + .85, t)), x: lerp(8, 2.0, e), z: -.4, y: 0, yaw: lerp(-80, -16, e) });
      const z = track(t, [[0, 11.5], [fini, 11], [entre + .5, 13.6], [dit, 12.4], [R.fin + .1, 11.4]]), x = track(t, [[0, -1.0], [fini, -.9], [entre + .5, .3], [dit, .5]]); camera.position.set(x, 5.8, z); camera.lookAt(x, 4.7, -1); stage.render(); textes(t);
    };
  }
  const g = commissariat(scene); comptoir(g, 0, 2.5, '#4a63ad', '#e6ebf7'); const men = menottes(moi.trunk), porte = q("J'ai rapporté"), pose1 = q('à la police'), voit = q("l'a regardée"), me = q("Il m'a regardé"), dit = q('« Le voleur');
  return (t) => {
    const k = smooth(pose1 - .1, pose1 + .25, t), pris = t > dit - .25; pain.position.set(lerp(1.7, .1, k), lerp(4.1, 2.85, k), lerp(-.6, .2, k)); pain.rotation.z = 90 * D;
    pose(moi, { ...mix({ armL: [70, -6, 20], armR: [70, -6, 20], head: [0, -20, 0], face: 'happy' }, pris ? { armL: [66, -16, 26], armR: [66, -16, 26], head: [14, 0, 0], face: 'shock' } : { armL: [20, 16, 40], armR: [20, 16, 40], head: [0, -24, 0], face: t > me ? 'gene' : 'grin' }, smooth(pose1 + .2, pose1 + .35, t)), x: 2.0, z: -2.2, y: .35, yaw: -8, sq: 1 + .14 * wobble(t - dit + .25, 24, 7) }); men.visible = pris; men.position.set(0, 1.35, 1.75); men.rotation.x = 1.2;
    pose(F, { ...(t > dit ? { armL: [40, 20, 100], armR: [80 + 6 * Math.sin(t * 13), -10, 8], lean: 5, head: [0, 26, 0], face: Math.sin(t * 20) > 0 ? 'accuse' : 'soupcon' } : { armL: [30, 20, 100], armR: [30, 20, 100], lean: 16 * smooth(voit, voit + .25, t) * (1 - smooth(me, me + .2, t)), head: t > me ? [0, 30, 0] : t > voit ? [22, 12, 0] : [0, 20, 0], face: 'soupcon' }), x: -2.0, z: -2.2, y: .35, yaw: 8 });
    camera.position.set(0, 5.5, track(t, [[0, 13.4], [voit, 12], [dit, 11.2], [R.fin + .1, 10.4]])); camera.lookAt(0, 4.6, -1); stage.render(); textes(t);
  };
}

// Épisode 1, scène 6 : le vote, 1 ou 2. Derrière moi, une ombre avec le même manteau monte à la fenêtre. Coupure nette.
import { D, POSES, add, ball, block, caption, clamp, glowing, group, lerp, mix, plastic, pose, smooth, track, tube, wobble } from '../studio/moteur.js';
import { creerMoi, creerVoleur } from '../studio/personnages.js';
import { OBJETS, scenedeJour, sousTitres } from '../studio/decors.js';

export function creer() {
  const stage = scenedeJour({ sky: '#a9dcff' }), { scene, camera } = stage, mur = '#e9b7c9', blanc = '#ffffff';
  // la cuisine, avec une vraie ouverture dans le mur du fond
  for (const s of [-1, 1]) add(scene, block(8, 26, .6, { r: .02, shade: 0 }), mur, s * 6.4, 13, -5); add(scene, block(4.9, 5.3, .6, { r: .02, shade: 0 }), mur, 0, 2.65, -5); add(scene, block(4.9, 16.2, .6, { r: .02, shade: 0 }), mur, 0, 17.9, -5);
  add(scene, block(24, .4, 24, { r: .02 }), '#c79a78', 0, -.2, 4); add(scene, block(5.6, .35, 1.3, { r: .08 }), blanc, 0, 5.3, -4.7); add(scene, block(5.4, .35, .9, { r: .08 }), blanc, 0, 9.85, -4.7); for (const s of [-1, 1]) { add(scene, block(.35, 4.7, .9, { r: .08 }), blanc, s * 2.5, 7.55, -4.7); add(scene, block(1.1, 5.2, .3, { r: .14 }), '#e2562c', s * 3.1, 7.5, -4.25); }
  add(scene, ball(5), glowing('#8fd07a', 1), -4, 1.5, -20).castShadow = false; add(scene, ball(6), glowing('#7cc46a', 1), 5, .5, -22).castShadow = false;
  for (const s of [-1, 1]) { const m = group(scene, s * 4.3, 0, -3.8); add(m, block(3.4, 3.2, 1.8, { r: .08 }), '#fff1d8', 0, 1.6, 0); add(m, block(3.6, .25, 2, { r: .08 }), '#b8713f', 0, 3.3, 0); for (const a of [-.8, .8]) { add(m, block(1.4, 2.3, .1, { r: .05 }), '#ffe2b0', a, 1.6, .92); add(m, ball(.1), '#b8713f', a * .3, 2.2, 1); } }
  const ta = OBJETS.tasse(scene, '#2aa7a0'); ta.position.set(-3.9, 3.42, -3.5); ta.scale.setScalar(1.5); const pot = OBJETS.vase(scene, 1); pot.g.position.set(4.2, 3.42, -3.8); pot.g.scale.setScalar(.8); pot.maj(1, 0);
  add(scene, block(7.4, .3, 2.6, { r: .1 }), '#b8713f', 0, 2.35, 1.9); for (const s of [-1, 1]) add(scene, block(.4, 2.3, 2, { r: .1 }), '#94562c', s * 3.1, 1.15, 1.9);
  const moi = creerMoi(), ombre = creerVoleur(); scene.add(moi.root, ombre.root); ombre.sac.visible = false;
  const pain = OBJETS.baguette(scene); pain.scale.setScalar(1.35);
  const gros = (texte, t0, x, y, size, fill) => { const n = document.querySelectorAll('#words text').length, d = caption(texte, { t0, x, y, size, hit: 1.7 }); document.querySelectorAll('#words text')[n + 1].style.fill = fill; return d; };
  const votes = [gros('1', 1.24, 172, 560, 380, '#ffd83d'), gros('JE MANGE', 1.95, 190, 800, 56, '#ffffff'), gros('2', 3.2, 905, 560, 380, '#6fd0ff'), gros('POLICE', 4.1, 895, 800, 60, '#ffffff')];
  const textes = sousTitres([[.05, 'Alors,'], [.56, 'je fais quoi ?'], [1.24, 'UN,', { size: 124, fill: '#ffd83d' }], [1.96, 'je mange'], [2.4, 'la preuve.'], [3.2, 'DEUX,', { size: 124, fill: '#6fd0ff' }], [3.64, 'je la rapporte'], [4.14, 'à la police.'], [5.05, 'ÉCRIS', { size: 116 }], [5.48, '1 ou 2 !', { size: 130, fill: '#ffd83d' }], [6.48, 'Et cherche'], [6.98, 'le CANARD jaune.', { size: 92, fill: '#ffd83d' }], [7.86, 'Lui,'], [8.28, 'il a TOUT VU.', { size: 108 }]]);
  return (t) => {
    const penche = 14 * Math.sin(t * 5), tient = { armL: [66, -6, 24], armR: [66, -6, 24] }, mange = smooth(1.95, 2.15, t) * (1 - smooth(3.05, 3.2, t)), loin = smooth(3.6, 3.8, t) * (1 - smooth(4.9, 5.05, t)), cherche = smooth(6.45, 6.6, t);
    let p = { ...tient, head: [10, 0, .5 * penche], face: 'worry' };
    p = mix(p, { armL: [92, -8, 34], armR: [92, -8, 34], lean: 4, head: [4, 0, 0], face: Math.sin(t * 20) > 0 ? 'yell' : 'grin' }, mange); p = mix(p, { armL: [84, 10, 4], armR: [84, 10, 4], lean: -8, head: [0, 14 * Math.sin(t * 9), 0], face: 'awkward' }, loin);
    if (t > 5.0) p = mix({ ...tient, armR: [88 + 8 * Math.sin(t * 13), 4, 4], lean: 8, head: [-4, 0, 4 * Math.sin(t * 9)], face: 'go' }, { ...tient, head: [4, 38 * Math.sin((t - 6.5) * 4.6), 0], face: 'smile' }, cherche);
    if (t > 8.28) p = { ...tient, lean: 0, head: [0, 0, 0], face: t > 8.6 ? 'shock' : 'gene' };
    pose(moi, { ...p, x: 0, z: 0, y: 0, sq: 1 + .1 * wobble(t - 1.24, 24, 8) + .1 * wobble(t - 3.2, 24, 8) + .1 * wobble(t - 8.6, 24, 8) });
    const k = Math.max(mange, 0); pain.position.set(0, lerp(lerp(3.55, 4.35, k), 3.75, loin), lerp(lerp(1.75, 1.6, k), 2.4, loin)); if (t > 5.0) pain.position.set(-.2, 2.75, 1.9); pain.rotation.set(0, 0, (90 + (t > 5 ? 0 : 5 * Math.sin(t * 6))) * D);
    // l'ombre monte tout doucement, puis ouvre grand les yeux
    const monte = smooth(5.3, 7.7, t); pose(ombre, { armL: [40, 10, 60], armR: t > 8.3 ? [165, 16 + 18 * Math.sin(t * 16), 16] : [40, 10, 60], head: [6, 0, t > 8.3 ? 6 : 0], lean: 4, face: (t > 7.85 && t < 7.98) ? 'voleurclin' : 'voleur', x: 0, z: -6.9, y: lerp(-2.2, 2.75, monte) }); ombre.root.visible = t > 5.2;
    const c = track(t, [[0, [0, 5.6, 14.2, 5.0]], [1.2, [0, 5.6, 13.8, 5.0]], [6.4, [0, 5.6, 13.2, 5.1]], [8.2, [.1, 5.7, 12.2, 5.4]], [8.5, [.3, 5.8, 10.8, 5.8]], [9.1, [.3, 5.8, 10.4, 5.9]]]); camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[0], c[3], -1);
    stage.render(); const saute = t > 5.4 ? 14 * Math.abs(Math.sin((t - 5.4) * 9)) * (1 - smooth(6.3, 6.6, t)) : 0; votes.forEach((v, i) => v(t, 0, i % 2 ? 0 : -saute)); textes(t);
  };
}

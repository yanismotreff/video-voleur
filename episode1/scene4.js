// Épisode 1, scène 4 : je dormais. Préfet, mon chat, est interrogé et demande un avocat.
import { THREE, D, POSES, add, back, ball, block, caption, glowing, group, lerp, mix, pose, smooth, track, tube, wobble } from '../studio/moteur.js';
import { creerChat, creerFicelle, creerMoi } from '../studio/personnages.js';
import { OBJETS, affiche, commissariat, ecrit, magasin, scenedeJour, sousTitres } from '../studio/decors.js';

const C1 = 2.06, C2 = 4.28, C3 = 6.5, C4 = 8.1;
export function creer() {
  const stage = scenedeJour(), { scene, camera } = stage, chat = creerChat(); scene.add(chat.root);
  // --- ma chambre, la nuit
  const A = magasin(scene, { mur: '#6f7fc4', sol: '#7a6a92' }), lit = group(A, 0, 0, -1.5);
  add(lit, block(6, 1.3, 8.4, { r: .15 }), '#a8673a', 0, .65, 0); add(lit, block(5.6, .8, 8, { r: .3 }), '#ffffff', 0, 1.6, 0); add(lit, block(6.2, 4.6, .4, { r: .2 }), '#8a4f2a', 0, 2.3, -4.2); add(lit, block(3.8, 1.1, 1.9, { r: .45 }), '#ffffff', 0, 2.35, -3.0, 18);
  const couette = add(lit, block(5.9, 1.7, 5.4, { r: .55 }), '#2aa7a0', 0, 2.15, 1.35); add(lit, block(5.95, .5, .9, { r: .2 }), '#fff1cf', 0, 2.86, -1.25);
  const fen = group(A, -3.6, 9.2, -5.9); add(fen, block(3.2, 3.8, .16, { r: .05 }), '#ffffff'); add(fen, block(2.8, 3.4, .1, { r: .03 }), glowing('#26356f', 1), 0, 0, .06); add(fen, ball(.62), glowing('#fff3c4', 1.1), .4, .6, .1).scale.z = .2; add(fen, block(.14, 3.4, .1, { r: .03 }), '#ffffff', 0, 0, .14); add(fen, block(2.8, .14, .1, { r: .03 }), '#ffffff', 0, 0, .14);
  const heure = OBJETS.horloge(A, 1.0); heure.g.position.set(3.4, 9.6, -5.8); heure.regle(3.2);
  const moi = creerMoi(); A.add(moi.root);
  // --- la salle d'interrogatoire
  const B = commissariat(scene); add(B, block(8, .3, 2.6, { r: .1 }), '#7a5236', 0, 2.4, 1); for (const s of [-1, 1]) add(B, block(.4, 2.3, 2, { r: .1 }), '#5f3f2a', s * 3.4, 1.2, 1); add(B, block(2.4, 2.4, 1.6, { r: .15 }), '#4a63ad', 0, 1.2, -1.2);
  const pendule = OBJETS.horloge(B, 1.15); pendule.g.position.set(-2.7, 11.6, -5.7);
  const lampe = group(B, 0, 13, -.6); add(lampe, tube(.05, 4), '#22242e', 0, -2, 0); add(lampe, tube(1.15, .8, { top: .3, seg: 28 }), '#2aa06b', 0, -4.2, 0); add(lampe, ball(.42), glowing('#ffe9a8', 1.8), 0, -4.65, 0).castShadow = false;
  const spot = new THREE.SpotLight('#ffe2a0', 0, 30, 34 * D, .6, 1.0); scene.add(spot, spot.target);
  const ficelle = creerFicelle(); B.add(ficelle.root); const verre = OBJETS.tasse(B); verre.position.set(2.7, 2.56, 1.2);
  const goutte = [0, 1, 2].map(() => add(B, ball(.13), '#6fd0ff'));
  const pancarte = group(scene); add(pancarte, tube(.07, 1.5), '#c98850', 0, .4, 0); affiche(pancarte, 0, 1.75, .06, 3.5, 1.5, (c, w, h) => { ecrit(c, 'UN AVOCAT', w / 2, h * .36, 104, '#c22a2a'); ecrit(c, 'SVP', w / 2, h * .74, 90); });
  const Z = [[0, 640, 640, 90], [.55, 720, 540, 120], [1.1, 810, 420, 150]].map(([t0, x, y, size]) => caption('Z', { t0, t1: C1, x, y, size, tilt: 10 }));
  const textes = sousTitres([[.07, 'Pourtant,'], [.6, 'cette nuit-là,'], [1.32, 'je DORMAIS.', { fill: '#ffd83d' }], [2.12, "J'ai un témoin :"], [3.0, 'PRÉFET,', { fill: '#ffd83d', size: 124 }], [3.62, 'mon chat.'], [4.4, 'Le brigadier'], [4.86, "l'a interrogé"], [5.46, 'pendant'], [5.86, 'deux HEURES.', { fill: '#ffd83d' }], [6.56, 'Le chat'], [6.98, "n'a rien dit."], [8.16, 'Mais il a'], [8.48, 'demandé'], [8.88, 'un AVOCAT.', { fill: '#ffd83d', size: 112 }]]);
  return (t) => {
    const a = t < C2; A.visible = a; B.visible = !a; pancarte.visible = t >= C4 + .33;
    stage.sun.intensity = a ? 1.0 : .75; stage.sun.color.set(a ? '#a9bcff' : '#cfd9ff'); stage.hemi.intensity = a ? 1.15 : .85; spot.intensity = a ? 0 : 30;
    if (a) {
      const r = Math.sin(t * 2.6); couette.scale.set(1, 1 + .05 * r, 1); pose(moi, { air: true, tilt: -70, x: -.3, y: .15, z: -1.75, armL: [0, 10, 10], armR: [0, 10, 10], head: [16, 12, 7 + 2 * r], face: 'dort' });
      const clin = (t > 1.0 && t < 1.12) || (t > 3.3 && t < 3.5);
      chat.maj({ t, x: t < C1 ? 1.5 : 1.5, y: 2.92, z: 1.0, yaw: -6, tete: [0, t > 3.62 ? 14 * smooth(3.62, 3.8, t) : 0, t > 3.0 ? 5 * wobble(t - 3, 14, 4) : 0], yeux: clin ? 'clin' : t > 3.75 ? 'cote' : 'calme' });
      if (t < C1) { const z = track(t, [[0, 11.6], [2.06, 10.4]]); camera.position.set(.2, 10.2, z); camera.lookAt(.2, 3.6, -2.2); }
      else { const z = track(t, [[C1, 9.2], [2.95, 8.6], [3.12, 6.9], [4.28, 6.4]]); camera.position.set(1.3, 5.6, z); camera.lookAt(1.45, 4.35, 1); }
    } else {
      const bal = 7 * Math.sin(t * 3.2) * (t < C3 ? 1 : .35); lampe.rotation.z = bal * D; const lx = 4.4 * Math.sin(bal * D); spot.position.set(lx, 10.5, 1.5); spot.target.position.set(lx * .3, 2.5, -.6); pendule.regle(lerp(1, 3, smooth(4.6, 6.3, t)));
      const epuise = smooth(C3, C3 + .05, t), crie = { armL: [70, 20, 30], armR: [92 + 8 * Math.sin(t * 15), -8, 4], lean: 20, twist: 8, head: [-4, 14, 5 * Math.sin(t * 15)], face: Math.sin(t * 19) > -.1 ? 'accuse' : 'soupcon' }, las = { armL: [60, 10, 60], armR: [120, -14, 90], lean: 22, head: [16, 10, 10], face: t < C4 ? 'dizzy' : 'shock' };
      let q = mix(crie, las, epuise); if (t > C4 + .5) q = { armL: [30, 40, 40], armR: [30, 40, 40], lean: -6, head: [0, 30, 0], face: 'shock' };
      pose(ficelle, { ...q, x: -2.55, z: -1.2, y: .1, yaw: 30, sq: 1 + .14 * wobble(t - C4 - .5, 24, 7) });
      goutte.forEach((m, i) => { const u = (t * 1.6 + i / 3) % 1; m.visible = t > C3 && t < C4; m.position.set(-3.4 + i * .8, 5.9 - u * 2, .4); });
      const lever = back((t - C4 - .32) / .22), clin = (t > 5.2 && t < 5.34) || (t > 7.2 && t < 7.5) || (t > 9.2 && t < 9.32);
      chat.maj({ t, x: .55, y: 2.4, z: -1, yaw: 0, taille: 1.15, tete: [0, t > C4 ? 0 : -10 * smooth(4.6, 4.8, t) * (1 - epuise), 0], yeux: clin ? 'clin' : t < C3 && t > 4.8 ? 'calme' : 'calme', patte: t > C4 ? lever : 0 });
      pancarte.position.set(1.05, lerp(1.2, 5.0, lever), .95); pancarte.rotation.z = (-4 + 6 * wobble(t - C4 - .5, 20, 6)) * D; pancarte.scale.setScalar(.78 * Math.max(.2, lever));
      if (t < C3) { camera.position.set(-.5, 6.2, track(t, [[C2, 13.4], [6.5, 12]])); camera.lookAt(-.5, 5.6, -1); }
      else if (t < C4) { camera.position.set(-.1, 5.4, track(t, [[C3, 9.4], [C4, 7.6]])); camera.lookAt(-.1, 4.7, -1); }
      else { camera.position.set(-.1, 5.8, track(t, [[C4, 10.6], [8.8, 10.6], [9.42, 9.8]])); camera.lookAt(-.1, 5.0, -1); }
    }
    stage.render(); textes(t); Z.forEach((z) => z(t, 12 * Math.sin(t * 3), -t * 26));
  };
}

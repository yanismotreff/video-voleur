// Le metteur en scène automatique : lit episodeN/histoire.json (qui fait quoi, où) et episodeN/temps.json (quand chaque mot est dit).
import { THREE, D, INK, PROPS, POSES, add, back, ball, block, clamp, glowing, group, lerp, matiere, mix, once, pose, rng, shaded, smooth, tube, wobble } from './moteur.js';
import * as P from './personnages.js';
import { OBJETS, affiche, boutique, comptoir, commissariat, cuisine, ecrit, interrogatoire, lampadaire, lune, magasin, menottes, rue, scenedeJour, scenedeNuit, sousTitres, votes } from './decors.js';

const FABRIQUE = { moi: () => P.creerMoi(), autre_moi: () => P.creerMoi({ cote: -1 }), prefet: P.creerChat, ficelle: P.creerFicelle, miche: P.creerMiche, mari: P.creerMari, virgule: P.creerVirgule, voleur: P.creerVoleur, avocat: P.creerAvocat, habitant1: () => P.creerHabitant(0), habitant2: () => P.creerHabitant(1), habitant3: () => P.creerHabitant(2), chien: P.creerChien, point_virgule: P.creerPointVirgule, autre_miche: P.creerAutreMiche, autre_ficelle: P.creerAutreFicelle };
const BETE = { prefet: 1.12, chien: 1.1, avocat: 1.15 };                                       // les petits : leur taille
const PLACES = { gauche: [-1.95, 0], centre: [0, 0], droite: [1.95, 0], fond_gauche: [-1.05, -2.1], fond_droite: [1.05, -2.1] };
const OUVRE = { soupcon: 'accuse', accuse: 'soupcon', smile: 'happy', happy: 'smile', shock: 'yell2', gene: 'yell', worry: 'yell', grin: 'happy', focus: 'go', awkward: 'yell', sideeye: 'yell', scared: 'shock' };

// ---- les objets en plus
Object.assign(OBJETS, {
  menottes, coupe: (p) => { const g = group(p), or = '#ffcf3f'; add(g, tube(.45, .16), '#6d4030', 0, .08, 0); add(g, tube(.1, .5), or, 0, .4, 0); add(g, tube(.32, .8, { top: .55 }), or, 0, 1.0, 0); for (const s of [-1, 1]) add(g, once('ansecoupe', () => shaded(new THREE.TorusGeometry(.24, .06, 8, 18), .1)), or, s * .6, 1.05, 0); return g; },
  bouton: (p) => { const g = group(p); add(g, tube(.75, .24, { seg: 32 }), P.BOUTON, 0, .75, 0, 90); for (const [x, y] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) add(g, tube(.09, .03), '#8a5a35', x, .75 + y, .13, 90); return g; },
  loupe: (p) => { const g = group(p); add(g, once('cercle', () => shaded(new THREE.TorusGeometry(.55, .1, 10, 30), .1)), '#2b3050', 0, 1.2, 0); add(g, tube(.54, .04, { seg: 30 }), matiere({ color: '#cfeeff', transparent: true, opacity: .45 }), 0, 1.2, 0, 90); add(g, tube(.1, .9), '#8a4f2a', 0, .2, 0); return g; },
  moustache: (p) => { const g = group(p); for (const s of [-1, 1]) { add(g, block(1, .34, .26, { r: .13 }), '#5b4a3a', s * .42, .5, 0, 0, 0, s * -14); add(g, ball(.18), '#5b4a3a', s * .92, .68, 0); } return g; },
  cle: (p) => { const g = group(p), or = '#ffcf3f'; add(g, once('anneaucle', () => shaded(new THREE.TorusGeometry(.32, .1, 8, 22), .1)), or, 0, 1.2, 0); add(g, tube(.09, 1), or, 0, .45, 0); for (const y of [.05, .3]) add(g, block(.36, .13, .12, { r: .03 }), or, .2, y, 0); return g; },
  reverbere: (p) => { const g = lampadaire(p, 0, 0); g.scale.setScalar(.42); return g; },
});
const FOND_TEXTE = { pancarte: '#fff3d6' };
function pancarte(parent, texte) {
  const L = []; for (const bout of texte.split(/\s*\/\s*/)) { let debut = true; for (const m of bout.split(' ')) { if (!debut && (L.at(-1) + ' ' + m).length <= 11) L[L.length - 1] += ' ' + m; else L.push(m); debut = false; } } const n = Math.min(L.length, 4), long = Math.max(...L.map((x) => x.length)), taille = Math.min(110, Math.round(640 / long), Math.round(330 / n));
  const g = group(parent); affiche(g, 0, .95, 0, 3.0, 2.1, (c, w, h) => L.slice(0, 4).forEach((x, i) => ecrit(c, x, w / 2, h / 2 + (i - (n - 1) / 2) * taille * 1.12, taille, i || n === 1 ? '#2b2140' : '#c22a2a')), FOND_TEXTE.pancarte); return g;
}

// ---- les décors : z, y = où se tiennent les gens ; bete = où se posent les animaux ; canard = ses cachettes [gauche, droite]
const sol = (g, c) => add(g, block(60, .4, 44, { r: .02, shade: 0 }), c, 0, -.2, 4);
const DECORS = {
  rue(stage, o) {
    const g = rue(stage.scene), noms = [['BOULANGERIE', '#e88f6a', '#e23b3b', 'baguette'], ['FROMAGERIE', '#5fa8d8', '#2f55d4', 'fromage'], ['CHAPEAUX', '#8fc977', '#1f9a6b', 'chapeau']]; if (o.autre) noms.reverse();
    noms.forEach(([nom, mur, toile, objet], i) => { const B = boutique(g, (i - 1) * 7.2, { nom: o.sans_r ? nom.replace(/R/g, ' ') : nom, mur, toile, objet, graine: i + 1, quand: o.vide ? -9 : Infinity }); B.maj(0); B.lampe.intensity = 0; }); for (const x of [-3.6, 3.6]) lampadaire(g, x, 1.6); if (o.nuit) lune(stage.scene, 5, 24, -30, 3.2);
    return { z: 4.2, y: 0, bete: [0, 4.4], canard: [[-3.3, 0, 2.6], [3.2, 0, 2.6]], camY: 5.0 };
  },
  boulangerie(stage, o) { const g = magasin(stage.scene, { mur: '#ffd9a8', sol: '#d99a62', rangees: [5.9, 8.6] }); comptoir(g, 0, 2.5, '#e8705a', '#fff1d8'); if (!o.vide) for (const y of [5.9, 8.6]) for (let i = 0; i < 6; i++) { const m = OBJETS.miche(g); m.scale.setScalar(1.3); m.position.set(-3.6 + i * 1.44, y + .4, -4.9); } return { z: -2.2, y: .35, bete: [2.63, 0], table: 2.63, canard: [[-3.2, 8.6, -4.7], [3.1, 5.9, -4.7]] }; },
  magasin(stage, o) { const g = magasin(stage.scene, { mur: '#a9d5e8', sol: '#c98d5c', etage: '#ffffff', rangees: [6.2, 8.4, 10.6] }); for (const y of [6.2, 8.4, 10.6]) for (let i = 0; i < 6; i++) if (!o.vide || i % 2) { const m = OBJETS.chaussure(g, i + Math.round(y)); m.position.set(-3.7 + i * 1.5, y, -4.9); m.rotation.y = 60 * D; } return { z: 0, y: 0, bete: [0, .3], canard: [[-3.0, 6.2, -4.5], [3.0, 8.4, -4.5]] }; },
  commissariat(stage) { const g = commissariat(stage.scene); comptoir(g, 0, 2.5, '#4a63ad', '#e6ebf7'); return { z: -2.2, y: .35, bete: [2.63, 0], table: 2.63, canard: [[-3.7, 5.2, -4.3], [3.7, 5.2, -4.3]] }; },
  interrogatoire(stage) { const I = interrogatoire(stage); return { z: -1.5, y: .1, bete: [2.4, -1], beteCote: [2.55, .5], table: 2.56, canard: [[-3.7, 5.2, -4.3], [3.7, 5.2, -4.3]], maj: (t) => I.balance(t, .5), lampe: true }; },
  chambre(stage, o) {
    const g = magasin(stage.scene, { mur: o.nuit ? '#6f7fc4' : '#9fb4ea', sol: '#8a7a9f' }), lit = group(g, 1.75, 0, -2.6); add(lit, block(4.4, 1.2, 6.2, { r: .15 }), '#a8673a', 0, .6, 0); add(lit, block(4.1, .7, 5.9, { r: .3 }), '#ffffff', 0, 1.4, 0); add(lit, block(4.5, 4.4, .4, { r: .2 }), '#8a4f2a', 0, 2.2, -3.0); add(lit, block(3, 1, 1.6, { r: .4 }), '#ffffff', 0, 2.1, -2.1, 18); add(lit, block(4.3, 1.5, 3.7, { r: .5 }), '#2aa7a0', 0, 1.9, 1.2);
    const f = group(g, -3.0, 8.6, -5.9); add(f, block(3.0, 3.6, .16, { r: .05 }), '#ffffff'); add(f, block(2.6, 3.2, .1, { r: .03 }), glowing(o.nuit ? '#26356f' : '#bfe6ff', 1), 0, 0, .06); add(f, block(.14, 3.2, .1, { r: .03 }), '#ffffff', 0, 0, .14); const h = OBJETS.horloge(g, .9); h.g.position.set(2.6, 9.0, -5.8); h.regle(o.nuit ? 3.2 : 8);
    const c = group(g, -3.4, 0, -4.4); add(c, block(1.9, 2.6, 1.5, { r: .1 }), '#c98850', 0, 1.3, 0); return { z: 1.4, y: 0, bete: [0, 1.6], lit: [1.75, -.35, -2.9], canard: [[-3.0, 2.6, -4.1], [-3.8, 2.6, -4.1]] };
  },
  cuisine(stage) { const g = cuisine(stage.scene); return { z: 0, y: 0, bete: [2.3, .3], table: 2.5, canard: [[-3.2, 3.45, -3.3], [3.2, 3.45, -3.3]], g }; },
  cafe(stage) { const g = magasin(stage.scene, { mur: '#f7c9b0', sol: '#b98a66' }); affiche(g, 0, 9.3, -5.8, 4.6, 1.5, (c, w, h) => ecrit(c, 'CAFÉ', w / 2, h / 2, 190, '#fff1cf'), '#6d4030'); for (const s of [-1, 1]) { const m = group(g, s * 3.4, 0, -3.6); add(m, tube(1.15, .2, { seg: 28 }), '#fff1d8', 0, 2.5, 0); add(m, tube(.14, 2.4), '#6d4030', 0, 1.2, 0); OBJETS.tasse(m).position.set(.3 * s, 2.6, .2); } return { z: 0, y: 0, bete: [0, .3], canard: [[-3.5, 2.6, -3.1], [3.5, 2.6, -3.1]] }; },
  mairie(stage) {
    const g = magasin(stage.scene, { mur: '#c9e2d2', sol: '#a8754a' }); comptoir(g, .2, 2.4, '#7a4a2c', '#a8673a', 7.4); affiche(g, 0, 9.4, -5.8, 4.8, 1.4, (c, w, h) => ecrit(c, 'MAIRIE', w / 2, h / 2, 180, '#fff1cf'), '#22705a'); for (const s of [-1, 1]) { const d = group(g, s * 3.6, 0, -5); add(d, tube(.08, 8.5), '#c98850', 0, 4.2, 0); ['#2f55d4', '#ffffff', '#e23b3b'].forEach((c, i) => add(d, block(.5, 1.9, .08, { r: .02 }), c, .3 + (i - 1) * .5, 7.2, 0)); }
    affiche(g, 0, 6.6, -5.8, 2.2, 2.6, (c, w, h) => { ecrit(c, ',', w / 2, h * .32, 420, '#22705a'); }); return { z: -2, y: .35, bete: [2.5, .2], table: 2.55, canard: [[-2.9, 2.55, .3], [2.9, 2.55, .3]] };
  },
  place(stage, o) { return place(stage, o, true); }, place_vide(stage, o) { return place(stage, o, false); },
  escalier(stage, o) {
    const g = group(stage.scene), c = o.autre ? '#a98bb8' : '#8f97b5'; sol(g, c); for (let i = 0; i < 22; i++) add(g, block(9, .55, 1.3, { r: .05 }), i % 2 ? '#c2c8de' : '#b0b7d2', 0, .25 + i * .52, -2.6 - i * 1.15); for (const s of [-1, 1]) { add(g, block(1, 34, 46, { r: .02, shade: 0 }), '#6f78a0', s * 5, 14, -14); for (let i = 0; i < 4; i++) add(g, ball(.3), glowing('#ffcf6b', 1.5), s * 4.3, 6.4 + i * 2.6, -4 - i * 5.6).castShadow = false; }
    add(g, block(5, 8, .3, { r: .1 }), glowing(o.autre ? '#ffd0ea' : '#fff3c4', 1.1), 0, 15.2, -27.5).castShadow = false; return { z: .4, y: 0, bete: [0, .8], canard: [[-3.2, 1.05, -3.6], [3.2, 1.05, -3.6]] };
  },
  tribunal(stage) { const g = magasin(stage.scene, { mur: '#d9c3a0', sol: '#8a5a3a' }); affiche(g, 0, 10, -5.8, 5.4, 1.4, (c, w, h) => ecrit(c, 'TRIBUNAL', w / 2, h / 2, 170, '#fff1cf'), '#6d2f3a'); add(g, block(8.6, 5.0, 1.4, { r: .1 }), '#8a4f2a', 0, 2.5, -4.6); add(g, block(9, .3, 1.8, { r: .1 }), '#6d3a1f', 0, 5.1, -4.6); return { z: 0, y: 0, bete: [0, .3], canard: [[-3.4, 5.25, -4.2], [3.4, 5.25, -4.2]] }; },
};
function place(stage, o, avec) {
  const g = group(stage.scene); sol(g, '#d8cdbd'); for (let i = -4; i <= 4; i++) add(g, block(.06, .02, 40, { r: .005, shade: 0 }), '#c2b5a2', i * 2.2, .01, 4).castShadow = false; for (const [x, z, c, r] of [[-12, -13, '#f4c95d', '#8c3b3b'], [12, -13, '#e88f6a', '#3b5a8c']]) PROPS.house?.(g, x, z, 0, c, r); for (const s of [-1, 1]) { add(g, tube(.3, 3), '#8a5a35', s * 5.4, 1.5, -5); add(g, ball(1.9), '#58b947', s * 5.4, 4.4, -5); }
  if (avec) { const m = group(g, 0, 0, -9); add(m, block(11, 9, 4, { r: .1 }), '#fff1d8', 0, 4.5, 0); add(m, block(12, .7, 5, { r: .1 }), '#e2d0ac', 0, 9.2, 0); for (const x of [-4.4, -2.6, 2.6, 4.4]) add(m, tube(.34, 7.6), '#ffffff', x, 3.8, 2.5); add(m, block(2.6, 4.6, .3, { r: .1 }), '#22705a', 0, 2.3, 2.1); affiche(m, 0, 7.2, 2.2, 5.4, 1.3, (c, w, h) => ecrit(c, 'MAIRIE', w / 2, h / 2, 170, '#fff1cf'), '#22705a'); add(m, block(3.6, 3, 3, { r: .1 }), '#fff1d8', 0, 11, 0); const h = OBJETS.horloge(m, 1.1); h.g.position.set(0, 11.2, 1.6); h.regle(o.autre ? 9.3 : 2.7); }
  else { add(g, block(8.4, .03, 7, { r: .01 }), '#a89a84', 0, .02, -4.5); add(g, block(2.4, .16, 2.0, { r: .05 }), '#7a5236', 0, .1, -2.6); add(g, once('anneautrappe', () => shaded(new THREE.TorusGeometry(.3, .07, 8, 20), .1)), '#ffd667', 0, .24, -2.2, 80); }
  return { z: 1, y: 0, bete: [0, 1.3], canard: [[-3.1, 0, -1.4], [3.1, 0, -1.4]] };
}

// ---- les gestes
const croise = { armL: [58, -14, 92], armR: [58, -14, 92], lean: -3 };
function geste(nom, t, s, visage) {
  const b = Math.sin(t * 13 + s), v = Math.sin(t * 19 + s) > 0 ? visage : OUVRE[visage] || 'yell', st = POSES.stand(t, s);
  switch (nom) {
    case 'parle': return { ...st, armL: [30, 18, 50], armR: [62 + 12 * b, 6, 34 + 10 * b], lean: 3, head: [2 * b, 0, 3 * b], face: v };
    case 'accuse': return { armL: [34, 20, 100], armR: [86 + 6 * b, -4, 4], lean: 8, head: [0, 0, 3 * b], face: v };
    case 'crie': return { ...POSES.yell(t, s), face: v }; case 'panique': return { ...POSES.panic(t, s), face: visage }; case 'court': return { ...POSES.run(t * 11 + s), lean: 10, face: visage };
    case 'fete': return { ...POSES.cheer(t, s), face: visage }; case 'hausse_epaules': return { ...POSES.shrug(), face: visage }; case 'bras_croises': return { ...croise, head: [3, 0, 2 * Math.sin(t * 2 + s)], face: visage };
    case 'note': return { armL: [66, -6, 60], armR: [70, -10, 50 + 14 * Math.sin(t * 24)], lean: 8, head: [18, 0, 0], face: visage }; case 'salue': return { ...st, armR: [165, 18 + 16 * b, 14], face: visage }; case 'assis': return { ...POSES.sit(t, s), y: -.45, face: visage };
    case 'dort': return { ...st, armL: [6, 4, 10], armR: [6, 4, 10], head: [24 + 3 * Math.sin(t * 2.4), 0, 9], face: 'dort' }; case 'se_penche': return { armL: [30, 20, 70], armR: [30, 20, 70], lean: 22, head: [6, 0, 0], face: visage };
    case 'tient': return { armL: [66, -8, 26], armR: [66, -8, 26], head: [4, 0, 0], face: visage }; case 'tete_en_bas': return { air: true, side: 180 + 7 * Math.sin(t * 2.2), y: 4.6, armL: [170, 14, 10], armR: [170, 14, 10], face: visage };
    default: return { ...st, face: visage };
  }
}
export async function creerScene(ep, num) {
  const lis = async (f) => (await fetch(`/${ep}/${f}`)).json(), H = await lis('histoire.json'), S = H.scenes[num - 1], T = (await lis('temps.json'))[num]; await document.fonts.load('800 100px Montserrat');
  return () => {
    const nuit = !!S.nuit, stage = nuit && ['rue', 'place', 'place_vide'].includes(S.decor) ? scenedeNuit() : scenedeJour({ sky: S.autre_ville ? '#f3c9ee' : '#a9dcff' }), { scene, camera } = stage, sansR = /sans_r/.test(S.detail || '');
    const lieu = DECORS[S.decor](stage, { nuit, autre: S.autre_ville, vide: S.vide, sans_r: sansR }); if (!lieu.lampe) { if (nuit && !['rue', 'place', 'place_vide'].includes(S.decor)) { stage.sun.intensity = 1.0; stage.sun.color.set('#a9bcff'); stage.hemi.intensity = 1.15; } if (S.autre_ville) { stage.sun.color.set('#ffb8e0'); stage.hemi.color.set('#e9d8ff'); } }
    const X = 1, plans = S.plans.map((p, i) => ({ ...p, t0: i ? T.phrases[i].t0 - .06 : -1, fin: T.phrases[i + 1] ? T.phrases[i + 1].t0 - .06 : 1e9 })), acteurs = {}; for (const p of plans) for (const q of p.persos) acteurs[q.qui] ??= null;
    Object.keys(acteurs).forEach((qui, i) => { const K = FABRIQUE[qui](); scene.add(K.root); acteurs[qui] = { K, s: i * 1.7, bete: BETE[qui] }; });
    const pos = (q, p) => { if (q.place === 'lit' && lieu.lit) return { x: lieu.lit[0], y: lieu.lit[1], z: lieu.lit[2], lit: true }; let [x, z] = PLACES[q.place] || PLACES.centre; const seuls = p.persos.length; if (seuls === 2 && Math.abs(x) > 1.5) x *= .8; const b = acteurs[q.qui].bete; if (b) { const c = (x && lieu.beteCote) || lieu.bete; return { x, y: c[0], z: c[1] + (lieu.table ? 0 : z) }; } return { x: x * X, y: lieu.y, z: lieu.z + z }; };
    // objets montrés
    const objets = plans.map((p) => { if (!p.objet) return null; const g = group(scene), o = p.objet.quoi === 'pancarte' ? pancarte(g, p.objet.texte || '?') : OBJETS[p.objet.quoi](g, 0), r = o.root || o.g || o; if (o.regle) { o.regle(3); o.g.position.y = 1; } if (p.objet.quoi === 'baguette') { r.rotation.z = 90 * D; r.position.y = .3; } g.visible = false; return g; });
    // le canard : à gauche dans ma ville, à droite dans l'autre ville ou près du voleur
    if (S.canard) { const v = S.autre_ville || 'voleur' in acteurs, c = OBJETS.canard(scene, v ? 1 : -1), [x, y, z] = lieu.canard[S.canard === 'droite' ? 1 : 0]; c.scale.setScalar(.58); c.position.set(x, y, z); }
    // sous-titres : petits morceaux, le mot fort en jaune
    const L = []; plans.forEach((p, i) => { const f = T.phrases[i], fort = (p.fort || '').trim(); let g = null; for (const [t0, , m] of f.mots) { if (g && (g.t + ' ' + m).length <= 17) g.t += ' ' + m; else { g = { t: m, t0 }; L.push(g); } g.fort = fort; } }); 
    const textes = sousTitres(L.map((g) => { const k = g.fort ? g.t.toLowerCase().indexOf(g.fort.toLowerCase()) : -1, t = k >= 0 ? g.t.slice(0, k) + g.t.slice(k, k + g.fort.length).toUpperCase() + g.t.slice(k + g.fort.length) : g.t; return [g.t0, t, { size: Math.min(k >= 0 ? 112 : 98, Math.round(1420 / Math.max(t.length, 1))), ...(k >= 0 ? { fill: '#ffd83d' } : {}) }]; }));
    const iu = plans.findIndex((p) => /^un[,.: ]/i.test(p.dit)), id = plans.findIndex((p) => /^deux[,.: ]/i.test(p.dit)), V = S.vote && iu >= 0 && id >= 0 ? votes(T.phrases[iu].t0, T.phrases[iu].t0 + .4, T.phrases[id].t0, T.phrases[id].t0 + .4, S.vote.un.toUpperCase(), S.vote.deux.toUpperCase()) : null;
    const cam = plans.map((p) => { const n = p.persos.length, c = p.cadre || 'moyen', q = p.persos.find((x) => x.qui === p.sur) || (n === 1 ? p.persos[0] : null), a = q && pos(q, p), tete = a ? a.y + (a.lit ? 3.1 : BETE[q.qui] ? 2.35 * BETE[q.qui] : 4.1) : 4.4, zg = lieu.z; if (a?.lit) return { x: a.x * .8, y: 7.4, z: a.z + (c === 'serre' ? 8 : 10.5), vy: 3.2, vx: a.x * .8, vz: a.z };
      if (c === 'serre' && a) return { x: a.x, y: tete + .7, z: a.z + 7.4, vx: a.x, vy: tete - .5, vz: a.z }; const d = c === 'large' ? 13.4 : n >= 3 ? 11.8 : 10.6, x = a && c !== 'large' ? a.x * (n > 2 ? .2 : .35) : 0; return { x, y: lieu.camY || 5.7, z: zg + d, vx: x, vy: (lieu.table ? 4.6 : 4.0) + (p.persos.some((q) => q.geste === 'tete_en_bas') ? .6 : 0), vz: zg }; });
    return (t) => {
      let i = plans.length - 1; while (i > 0 && t < plans[i].t0) i--; const p = plans[i], a = t - p.t0, av = plans[i - 1]; lieu.maj?.(t);
      for (const [qui, A] of Object.entries(acteurs)) {
        const q = p.persos.find((x) => x.qui === qui); A.K.root.visible = !!q; if (!q) continue; const w = pos(q, p), q0 = av?.persos.find((x) => x.qui === qui), w0 = q0 ? pos(q0, av) : i ? { ...w, x: w.x + (w.x < 0 ? -5 : 5) } : w, k = i ? smooth(0, .32, a) : 1, bouge = Math.hypot(w.x - w0.x, w.z - w0.z) > .9 && k < 1, x = lerp(w0.x, w.x, k), y = lerp(w0.y, w.y, k), z = lerp(w0.z, w.z, k);
        const vise = p.persos.find((c) => c.qui === q.regarde) || (p.sur && p.sur !== qui && q.geste !== 'note' ? p.persos.find((c) => c.qui === p.sur) : null), dx = vise ? pos(vise, p).x - w.x : 0, tourne = vise ? clamp(dx * 14, -34, 34) : 0, choc = .12 * wobble(a - .05, 24, 7) * (i && q0 && (q0.visage !== q.visage || q0.geste !== q.geste) ? 1 : 0), cl = (t + A.s * 1.3) % 3.1 < .12;
        if (A.bete) { const leve = q.geste === 'patte_levee' ? smooth(.1, .7, a) : 0, dod = q.geste === 'dort'; A.K.maj({ t, x, y: y + (bouge ? .5 * Math.abs(Math.sin(a * 16)) : 0), z, yaw: tourne * .4, taille: A.bete, patte: .74 * leve, tete: [dod ? 22 : q.geste === 'se_penche' ? 18 : 2 * Math.sin(t * 2), tourne, q.geste === 'parle' ? 6 * Math.sin(t * 9) : 0], yeux: dod || cl || q.visage === 'dort' ? 'clin' : ['soupcon', 'sideeye'].includes(q.visage) ? 'cote' : 'calme' }); if (A.K.pattes && qui === 'prefet') A.K.pattes[1].rotation.z = Math.sign(dx) * 58 * leve * D; continue; }
        if (w.lit) { pose(A.K, { air: true, tilt: -70, x, y, z, armL: [0, 10, 10], armR: [0, 10, 10], head: [16, 8, 6 + 2 * Math.sin(t * 2.6)], face: q.geste === 'dort' ? 'dort' : q.visage }); continue; }
        const v = q.visage || 'smile', av0 = q0 ? geste(q0.geste, t, A.s, q0.visage || 'smile') : null; let m = geste(p.objet?.ou === 'main' && p.sur === qui && !['tete_en_bas', 'court'].includes(q.geste) ? 'tient' : q.geste, t, A.s, v); if (av0 && !m.air && !av0.air && a < .16) m = mix(av0, m, a / .16); if (bouge) m = { ...POSES.run(t * 13), face: v }; if (qui === 'voleur') { m.face = cl ? 'voleurclin' : 'voleur'; A.K.sac.scale.setScalar(.9); } else if (cl && v !== 'shock' && v !== 'dizzy' && !['parle', 'accuse', 'crie'].includes(q.geste)) m.face = 'dort';
        const dy = m.y || 0, h = m.head || [0, 0, 0]; pose(A.K, { ...m, head: [h[0], h[1] + tourne * .6, h[2]], x, y: y + dy, z, yaw: bouge ? 60 * Math.sign(w.x - w0.x) : tourne * .5, sq: (m.sq || 1) + choc });
      }
      objets.forEach((g, j) => { if (!g) return; g.visible = j === i; if (j !== i) return; const o = p.objet, k = back((a - .1) / .24), q = p.persos.find((x) => x.qui === p.sur) || p.persos[0], w = q ? pos(q, p) : { x: 0, y: lieu.y, z: lieu.z }, e = Math.max(.02, k) * (o.quoi === 'pancarte' ? (p.cadre === 'serre' ? .72 : 1) : 1.35), b = q && BETE[q.qui];
        if (o.ou === 'main' && !b) g.position.set(w.x, w.y + (o.quoi === 'pancarte' ? 2.35 : 2.75), w.z + 1.75); else if (o.ou === 'table' && lieu.table) g.position.set(w.x > .5 ? -1 : 1.2, lieu.table, lieu.z + 3); else g.position.set(p.persos.length === 1 ? (p.cadre === 'serre' ? w.x + .9 : w.x + 2.1) : 0, lieu.table ? lieu.table + .1 : 1.5, lieu.table ? Math.max(lieu.z + 1.7, lieu.z < -1.8 ? .7 : 0) : lieu.z + 2); g.scale.setScalar(e); g.rotation.set(0, 0, 5 * wobble(a - .3, 18, 5) * D); });
      const c = cam[i], u = smooth(0, 1, clamp(a / Math.max(1, Math.min(p.fin, T.fin) - p.t0))), f = 1 - .07 * u; camera.position.set(c.x, c.y, c.vz + (c.z - c.vz) * f); camera.lookAt(c.vx, c.vy, c.vz); stage.render(); textes(t); V?.(t);
    };
  };
}

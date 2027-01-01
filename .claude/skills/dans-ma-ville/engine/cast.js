// ---- PERSOS : un corps en blocs original, habillé par le fichier d'histoire (bloc "persos")
const knitTex = once('knit', () => { const t = paint(64, 64, (g) => { for (let x = 0; x < 64; x++) { const k = .5 + .5 * Math.cos((x / 64 - .5) * TAU); const v = Math.round(120 + 135 * k ** .6); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, 64); } g.strokeStyle = 'rgba(0,0,0,.13)'; g.lineWidth = 4; for (const y of [0, 32, 64]) { g.beginPath(); g.moveTo(6, y - 10); g.lineTo(32, y + 6); g.lineTo(58, y - 10); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
const knit = (c, u = 56, v = 16) => once('kn' + c + u + v, () => { const t = knitTex.clone(); t.repeat.set(u, v); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ color: c, map: t, bumpMap: t, bumpScale: 2.2, roughness: .95, vertexColors: true }); });
function kb(w, h, d, o = {}) { return once('kb' + [w, h, d] + JSON.stringify(o), () => { const g = block(w, h, d, o).clone(), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); u.setX(i, (x + Math.sign(x) * (d / 2 - z)) * 13); } u.needsUpdate = true; return g; }); }
const gold = once('goldm', () => new THREE.MeshStandardMaterial({ color: '#e0a437', metalness: .75, roughness: .28, vertexColors: true, emissive: '#3a2200' }));
function hand(el, skin, kind) { const h = group(el, 0, -.78, 0), P = (a, b, c, r = .3) => block(a, b, c, { r }); if (kind === 'fist') { add(h, P(.66, .6, .62, .2), skin, 0, -.06, 0); for (let i = 0; i < 4; i++) { add(h, P(.17, .36, .3, .08), skin, -.25 + i * .167, -.3, .2); add(h, P(.165, .3, .2, .08), skin, -.25 + i * .167, -.16, .36); } add(h, P(.5, .19, .2, .09), skin, .05, .0, .42, 0, 0, 18); } else { add(h, P(.58, .5, .34, .14), skin, 0, -.05, 0); for (let i = 0; i < 4; i++) add(h, P(.135, .46 - .06 * Math.abs(i - 1.4), .17, .065), skin, -.215 + i * .145, -.47, .02, -8 - i * 2, 0, (i - 1.5) * 4); add(h, P(.16, .42, .18, .08), skin, .33, -.2, .1, -12, 0, 32); } return h; }
Object.assign(FACES, { calm: { eyes: 'dot', brow: 0, lift: 0, mouth: 'line' }, angry: { eyes: 'dot', brow: 24, lift: -14, mouth: 'teeth' }, sad: { eyes: 'dot', brow: -26, lift: 6, mouth: 'wavy' } });
function makeCast(name, { fist = false } = {}) {
  const C = { peau: '#f4cbae', haut: '#d8572a', pantalon: '#33415c', chaussures: '#3b2a20', coiffure: 'short', cheveux: '#3a2417', ...SPEC.persos[name] };
  const K = makeKid({ shirt: C.haut, skin: C.peau, pants: C.pantalon, shoes: C.chaussures, sole: '#2a1c14', hair: C.coiffure === 'chauve' ? null : [C.coiffure, C.cheveux], hat: C.chapeau, glasses: C.lunettes, face: { brow: C.cheveux, freckles: C.taches, blush: C.joues } }), T = K.trunk;
  T.children[0].visible = false;
  add(T, kb(2.0, 2.05, 1.12, { r: .26, y0: 1, seg: 8, prof: [[0, .1], [.12, .04], [.3, -.04], [.7, .05], [1, -.02]] }), knit(C.haut, 1, 16));
  for (const S of ['L', 'R']) { const x = S === 'L' ? -1 : 1, a = K['arm' + S], e = K['elbow' + S]; a.children[0].visible = false; e.children[0].visible = false;
    add(a, kb(.94, 1.2, .98, { r: .26, y0: -.26, seg: 5 }), knit(C.haut, 1, 10), x * -.03); add(e, kb(.84, .74, .86, { r: .2, y0: -.16, seg: 4 }), knit(C.haut, 1, 7)); K['hand' + S] = hand(e, C.peau, fist ? 'fist' : 'open'); }
  add(T, block(2.16, .2, 1.24, { r: .06, y0: .12 }), '#3a2416'); add(T, block(.36, .28, .1, { r: .04 }), gold, 0, .12, .64);
  if (C.echarpe) { const sc = knit(C.echarpe, 60, 5); add(T, once('echarpe', () => { const q = new THREE.TorusGeometry(.72, .2, 14, 60); q.rotateX(Math.PI / 2); q.scale(1, .9, .84); return shaded(q, .2); }), sc, 0, 2.06, .02, -3); }
  if (C.cravate) { add(T, block(.3, 1.15, .07, { r: .03, prof: [[0, .06], [1, -.06]] }), C.cravate, 0, 1.2, .6); add(T, block(.3, .22, .1, { r: .04 }), C.cravate, 0, 1.84, .58); }
  if (C.ruban) add(T, block(.34, 2.5, .06, { r: .02 }), C.ruban, 0, 1.05, .6, 0, 0, 38);
  if (C.tablier) { add(T, block(1.3, 1.45, .08, { r: .03 }), C.tablier, 0, .8, .58); add(K.tilt, block(1.45, .9, .1, { r: .04 }), C.tablier, 0, -.36, .6); }
  if (C.sac) { add(T, block(1.6, 1.7, .62, { r: .2 }), C.sac, 0, 1.05, -.9); for (const x of [-1, 1]) add(T, block(.24, 1.7, .08, { r: .03 }), C.sac, x * .68, 1.15, .58); }
  if (C.badge) add(T, badge(C.badge[0]), C.badge[1], -.5, 1.35, .58).scale.setScalar(.55);
  K.who = K.name = name; return K;
}
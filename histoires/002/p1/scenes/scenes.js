window.buildEpisode = (world, S) => {
  const { T, ups, eout, eio, clamp } = S, C = Commun, P = Toon.P, OL = C.OL;
  const { n, lerp, p, l, e, c, r, g, txt, meches, buste, cligne, vie, chevre, papier, piece, montagne, neige, vapeur, feu, buches, lanterne } = C;
  const { sin, cos, PI, max, min, abs, floor } = Math;
  const po = (...a) => Object.assign({}, ...a);
  const pr = (t, a, b) => clamp((t - T(a)) / (T(b) - T(a)));         // progression entre deux repères
  const apres = (t, a, d = .3) => clamp((t - T(a)) / d);              // 0..1 à partir d'un repère
  const rebond = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + sin(k * PI * 1.3) * (1 - k) * .5 - (1 - k) * (1 - k) * (1 - k);

  // ---- scènes et plans : un plan par phrase
  const sceneDe = S.TL.lines.map(x => x.scene);
  const trans = { s1: 'cut', s2: 'cut', s3: 'whip', s4: 'flash', s5: 'cut', s6: 'zoom', s7: 'flash', s8: 'cut' };
  const SC = {}; Object.keys(trans).forEach(id => { SC[id] = S.scene(world, id, trans[id]); });
  const debut = k => k === 0 || sceneDe[k - 1] !== sceneDe[k] ? T(sceneDe[k]) : T('L' + k) - .1;
  const fin = k => k === sceneDe.length - 1 || sceneDe[k + 1] !== sceneDe[k] ? T(sceneDe[k] + 'e') : debut(k + 1);
  // cam : [[quand (0..1 du plan, ou repère), cx, cy, zoom, rotation, courbe]]
  function plan(k, cam, build) {
    const sc = SC[sceneDe[k]], a = debut(k), b = fin(k), root = FX.g(sc.svg), W = FX.g(root), F = FX.g(root);
    const tk = Toon.track(cam.map(([w, x, y, z = 1, ro = 0, ea]) => [typeof w === 'number' ? a + w * (b - a) : T(w), [x, y, z, ro], ea]));
    const fn = build(W, F, sc.svg);
    ups.push(t => {
      const on = t >= a && t < b; root.style.display = on ? '' : 'none'; if (!on) return;
      const [x, y, z, ro] = tk(t);
      W.setAttribute('transform', `translate(540,860) rotate(${(ro + sin(t * .9) * .25).toFixed(2)}) scale(${z.toFixed(4)}) translate(${n(-x + sin(t * 1.1) * 3)},${n(-y + cos(t * .8) * 3)})`);
      fn(t, t - a, (t - a) / (b - a));
    });
  }
  const fixe = (G, html) => { const q = FX.g(G); q.innerHTML = html; return q; };
  const vif = G => { const q = FX.g(G); return html => { q.innerHTML = html; }; };
  const fond = (G, svg, cols, trame = .07) => { FX.rect(G, -700, -500, 2500, 3000, FX.lin(svg, cols)); FX.rect(G, -700, -500, 2500, 3000, FX.dots(svg, '#000', 26, 6, trame)); };
  // mot de bruitage, avec son éclat, visible pendant `dur` secondes
  function mot(F, s, x, y, size, rot, at, dur, fill = '#ffd23f', col = '#fff') {
    const q = FX.g(F), A = T(at), rx = s.length * size * .25 + size * .55, ry = size * .95;
    let d = ''; for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * PI, k = i % 2 ? .82 : 1.08 + .12 * sin(i * 3.7); d += (i ? 'L' : 'M') + n(cos(a) * rx * k) + ',' + n(sin(a) * ry * k); }
    q.innerHTML = p(d + 'Z', fill, 9) + txt(s, 0, size * .36, size, col, `stroke="${OL}" stroke-width="${n(size * .13)}" stroke-linejoin="round" paint-order="stroke fill" letter-spacing="2"`, 'Bangers, Anton, sans-serif');
    ups.push(t => { const k = (t - A) / .28, on = t >= A && t < A + dur; q.style.display = on ? '' : 'none'; if (on) q.setAttribute('transform', `translate(${x},${y}) rotate(${n(rot + sin(t * 9) * 1.5)}) scale(${n(max(.05, rebond(k)) * 1000) / 1000})`); });
  }
  const ombre = (x, y, w) => e(x, y, w, 20, '#000', 0, 'opacity=".25"');
  const G = (W, o) => new C.Gaspard(W, o), H = (W, o) => new C.Patron(W, o);
  const planches = (x, y, w, h, k, col, sombre) => { let s = r(x, y, w, h, col, 0); for (let i = 0; i <= k; i++) s += l(`M${n(x + w * i / k)},${y} V${y + h}`, sombre, 7); for (let i = 0; i < k * 3; i++) { const u = (i * .377) % 1, v = (i * .618) % 1; s += l(`M${n(x + (floor(u * k) + .35) * w / k)},${n(y + v * h)} v${40 + 50 * u}`, sombre, 5, 'opacity=".6"'); } return s; };

  // =============================================================================== s1
  // L0 — accroche : contre-plongée, la montagne, la pièce, la chèvre
  plan(0, [[0, 540, 900, 1.12, -2], ['L0%45', 540, 880, 1.03, 0, 'out'], [1, 540, 850, 1.1, 1.5]], (W, F, svg) => {
    fond(W, svg, [[0, '#1f8fe6'], [.45, '#7fd0ff'], [1, '#d8f3ff']]);
    FX.rays(W, 430, 420, 18, '#fff', .28, 7);
    const mt = vif(FX.g(W, { transform: 'translate(-40,-190) scale(1.06)' }));
    fixe(W, p('M-500,1270 Q200,1200 540,1236 Q900,1210 1600,1280 L1600,2300 L-500,2300 Z', '#f4fbff', 9) + l('M60,1350 q120,-30 240,0 M620,1380 q140,-30 280,6 M200,1520 q160,-30 300,0', '#b9d6f2', 9) + ombre(400, 1300, 190) + ombre(770, 1300, 150));
    const pluie = vif(W), k = G(W), D = vif(W);
    mot(F, 'BÊÊÊ !', 775, 800, 100, 8, 'L0%50', .95, '#ff7ab0');
    mot(F, 'JACKPOT !', 715, 415, 92, -5, 'L0%80', 1.2, '#ff5a3d', '#ffe14a');
    return (t, u) => {
      mt(montagne('jour', { t, sansCabane: 1 }));
      const riche = t > T('L0%74'), h = riche ? abs(sin(t * 8)) * 46 : 0;
      k.set(po(P.stand, vie(t), { turn: .95, tor: 0, hd: -5 + sin(t * 3) * 3, nua: 100 + sin(t * 4) * 5, nfa: 72, fua: 96 + sin(t * 4 + 1) * 6, ffa: 48, nth: 8, fth: 8, nsh: -4, fsh: -4, hand: 'fist', fhand: 'open', face: riche ? 'grin' : 'smile', lift: h }), 400, 1300, 1, 1.28, t);
      const [hx, hy] = k.at('hand'), b = abs(cos(t * 3.2));
      D(piece(hx + 2, hy - 66, 64, .35 + .65 * b) + (b > .8 ? p(`M${hx + 40},${hy - 136} l7,20 l20,7 l-20,7 l-7,20 l-7,-20 l-20,-7 l20,-7 Z`, '#fff', 4) : '')
        + chevre({ x: 742, y: 1300, s: 1.02, t, hy: -268 - 8 * abs(sin(t * 3)), hd: -9 + sin(t * 2) * 4, oeil: riche ? 'content' : 'malin', bouche: t > T('L0%50') && t < T('L0%72') ? .5 + .5 * abs(sin(t * 16)) : 0, look: -.4 }));
      pluie(riche ? C.pluieArgent(t, t - T('L0%74'), 34) : '');
    };
  });
  // L1 — gros plan : les pièces dans la grosse main, le visage inquiet derrière
  plan(1, [[0, 540, 880, 1.02, 2], [1, 540, 900, 1.13, -1]], (W, F, svg) => {
    fond(W, svg, [[0, '#0f5a63'], [.6, '#1c8f8f'], [1, '#0d4650']]);
    FX.rays(W, 540, 660, 14, '#7ff0e0', .13, 4);
    const k = G(W), D = vif(W);
    return (t, u) => {
      buste(k, po(P.stand, vie(t, .8), { turn: .85, hd: 9 + sin(t * 2) * 3, face: 'worry', look: sin(t * 3) * .7, nua: 0, fua: 0 }), 540, 720, 1, 2.45, t); k.nArm.g.style.display = k.fArm.g.style.display = 'none';
      const pos = [[-150, -30], [-66, -62], [24, -40], [112, -58], [186, -14], [-36, 6], [70, 12]];
      let s = `<g transform="translate(530,${n(1130 + sin(t * 2.2) * 8)})">` + p('M-330,-20 Q-350,70 -240,130 Q-160,180 -150,420 L190,420 Q190,190 260,130 Q340,80 330,10 Q322,-30 280,-22 Q250,-70 200,-40 Q160,-84 110,-46 Q60,-88 14,-48 Q-40,-86 -80,-44 Q-140,-80 -180,-40 Q-300,-60 -330,-20 Z', C.PEAU, 10)
        + p('M-172,196 h384 v800 h-384 Z', '#3a9a4b', 9) + l('M-210,54 Q-60,128 170,60 M-140,110 Q0,150 120,112', C.PEAUD, 9);
      pos.forEach(([x, y], i) => { const w = ((t * 1.5 - i / 7) % 1 + 1) % 1, h = w < .28 ? sin(w / .28 * PI) * 74 : 0; s += piece(x, y + 36 - h, 47, h ? max(.25, abs(cos(w * 22))) : 1, i < 5 ? '2€' : '1€'); });
      D(s + p('M-330,-20 Q-372,-90 -300,-120 Q-250,-130 -232,-60 Q-222,-10 -262,20 Z', C.PEAU, 10) + '</g>');
    };
  });
  // L2 — cuisine : pile géante d'assiettes
  plan(2, [[0, 600, 820, 1.16, 0], ['L2%50', 540, 840, 1.0, 0, 'io'], [1, 520, 850, 1.05, -1]], (W, F, svg) => {
    fond(W, svg, [[0, '#ffb95e'], [1, '#f08a3c']], .05);
    let car = ''; for (let y = 0; y < 9; y++) for (let x = 0; x < 13; x++) if ((x + y) % 2) car += r(-120 + x * 104, 200 + y * 104, 104, 104, '#ffd28f', 0);
    fixe(W, car + r(60, 380, 330, 380, '#8fd8ff', 11) + `<svg x="65" y="385" width="320" height="370" viewBox="0 430 900 960" preserveAspectRatio="xMidYMid slice">${montagne('jour', { sansCabane: 1 }).split('<g transform="translate(800')[0]}</svg>` + l('M225,380 V760 M60,560 H390', OL, 11) + r(30, 756, 390, 34, '#a45a2a', 9)
      + l('M470,400 H1010', OL, 12) + [520, 640, 760].map((x, i) => g(x + 50, 404, 1, 0, l('M0,0 V60', OL, 9) + (i % 2 ? c(0, 104, 46, '#7d8794', 8) : p('M-46,60 H46 L38,130 H-38 Z', '#d9603a', 8)))).join(''));
    const k = G(W), D = vif(W);
    mot(F, 'SPLASH !', 330, 1010, 98, -7, 'L2%55', 1.1, '#4fc3ff');
    return (t, u) => {
      const s0 = sin(t * 1.9), cx = 420 + s0 * 30;
      k.set(po(P.stand, vie(t), { turn: .7, tor: 8, hd: 10 + s0 * 8, face: t > T('L2%55') ? 'wow' : 'grit', look: .9, nua: 52 + sin(t * 13) * 12, nfa: 62, fua: 62, ffa: 40 + sin(t * 13) * 12 }), cx, 1440, 1, 1.5, t);
      const [hx, hy] = k.at('fhand'); let s = g(hx + 16, hy - 20, 1, 20, e(0, 0, 74, 66, '#fff', 8) + e(0, 0, 46, 40, '#dfeaf5', 5));
      s += r(-200, 1130, 1500, 70, '#e9edf2', 9) + r(-200, 1196, 1500, 900, '#b7683a', 9) + r(120, 1110, 480, 46, '#9fb0c0', 9, 14) + l('M150,1110 V980 Q150,930 200,936', OL, 34) + l('M150,1110 V980 Q150,930 200,936', '#c9d4de', 20) + l(`M202,948 V1112`, '#6fcaff', 15 + sin(t * 20) * 3);
      for (let i = 0; i < 13; i++) { const a = i * 1.9 + t * 1.5; s += c(170 + i * 32 + sin(a) * 8, 1112 - abs(sin(a)) * 26, 24 + (i % 3) * 9, '#fff', 4, 'opacity=".96"'); }
      for (let i = 0; i < 6; i++) { const f = (t * .35 + i / 6) % 1; s += c(230 + i * 60 + sin(t * 2 + i) * 20, 1080 - f * 520, 12 + i * 3, '#dff6ff', 4, `opacity="${n((1 - f) * 8) / 10}"`); }
      const N = 25, ampl = 1 + pr(t, 'L2%45', 'L2e') * 1.4;
      for (let i = 0; i < N; i++) { const h = i / N, x = 760 + sin(t * 1.9 + h * 2.2) * 62 * h * h * ampl + (i * 37 % 9 - 4) * 3; s += e(x, 1122 - i * 29, 146 - (i % 4) * 9, 25, i % 5 === 2 ? '#bfe3ff' : '#fff', 7) + e(x, 1117 - i * 29, 92, 11, '#d7dfe8', 0) + (i % 3 === 0 ? p(`M${n(x - 90)},${1128 - i * 29} q14,34 28,3 q20,40 34,2 Z`, '#8a5a2a', 4) : ''); }
      if (t > T('L2%55')) { const q = t - T('L2%55'); for (let i = 0; i < 12; i++) { const a = -PI * (.1 + .8 * i / 11); s += c(340 + cos(a) * q * 620, 1100 + sin(a) * q * 900 + q * q * 1300, 17, '#6fcaff', 5); } }
      D(s);
    };
  });

  // =============================================================================== s2
  const porteNuit = (ouverte) => planches(-300, 200, 1700, 960, 15, '#6b3b3f', '#4a262c') + r(560, 420, 380, 760, '#3b2025', 12) + (ouverte ? r(580, 440, 340, 740, '#ffcf6a', 7) : r(580, 440, 340, 740, '#8a4b34', 7) + l('M666,440 V1180 M750,440 V1180 M836,440 V1180', '#5f3120', 7) + c(868, 830, 16, '#ffc42e', 6))
    + p('M520,420 Q740,350 980,420 L980,392 Q740,300 520,392 Z', '#fff', 8) + p('M-300,1150 Q200,1120 560,1156 Q900,1130 1500,1160 L1500,2300 L-300,2300 Z', '#c8d8ff', 9) + l('M40,1260 q140,-30 260,0 M560,1300 q160,-26 300,6', '#93abe6', 9);
  // L3 — la chèvre tremble devant la porte
  plan(3, [[0, 560, 780, .98, 0], ['L3%45', 470, 960, 1.3, 0, 'io'], [1, 450, 985, 1.42, -1.5]], (W, F, svg) => {
    fond(W, svg, [[0, '#131a45'], [1, '#2c3a80']]); fixe(W, porteNuit(0));
    FX.rect(W, 400, 330, 700, 900, FX.rad(svg, [[0, '#ffd27a', .55], [1, '#ffd27a', 0]]));
    fixe(W, lanterne(235, 720, .9)); const D = vif(W), N = vif(F);
    mot(F, 'GLA GLA GLA !', 540, 440, 104, -4, 'L3%50', 1.5, '#7fd0ff');
    return t => {
      D(ombre(430, 1262, 200) + chevre({ x: 420, y: 1262, s: 1.5, t, tremble: 1, neige: 1, oeil: 'triste', hx: 112, hy: -228 + sin(t * 2) * 4, hd: 6, queue: .2, bouche: t > T('L3%50') ? .25 + .25 * sin(t * 50) : 0, look: .5 }) + vapeur(t, 720, 960, 3, 30, 120, 26, .5, .7));
      N(neige(t, 90, 160, 420, 10));
    };
  });
  // L4 — la soupe
  plan(4, [[0, 560, 900, 1.08, 1], [1, 500, 960, 1.24, -1]], (W, F, svg) => {
    fond(W, svg, [[0, '#17204f'], [1, '#33448f']]); fixe(W, porteNuit(1));
    fixe(W, p('M580,1180 L920,1180 L1060,1420 L330,1420 Z', '#ffd97a', 0, 'opacity=".55"'));
    const k = G(W), D = vif(W), N = vif(F);
    mot(F, 'SLURP !', 330, 480, 112, -8, 'L4%55', 1.2, '#ff9a3c');
    return t => {
      const a = eout(clamp((t - T('L4-0.1')) / .7));
      k.set(po(P.kneel, vie(t), { turn: .3, tor: 16, hd: 12 + sin(t * 2) * 2, face: 'smile', nua: lerp(20, 62, a), nfa: 26, fua: lerp(20, 58, a), ffa: 30, hand: 'open', fhand: 'open' }), 750, 1290, -1, 1.4, t);
      const [hx, hy] = k.at('hand'), bx = hx - 48, by = hy - 4;
      D(vapeur(t, bx, by - 60, 6, 80, 260, 30, .6, .5) + chevre({ x: bx - 300, y: 1290, s: 1.18, t, hx: 176, hy: -(1290 - by) / 1.18 - 62 + sin(t * 9) * 7, hd: 26 + sin(t * 9) * 4, oeil: 'content', mache: 1, neige: t < T('L4%50') ? 1 : 0, queue: 1.6 })
        + g(bx, by, 1, 0, p('M-72,-30 Q-66,46 0,48 Q66,46 72,-30 Z', '#d9603a', 8) + e(0, -30, 72, 19, '#ffb13d', 7) + l('M-30,6 q30,18 60,0', '#ffd8a0', 7)));
      N(neige(t, 50, 90, 300, 9, .8));
    };
  });
  // L5 — l'ombre, puis le patron
  plan(5, [[0, 400, 800, 1.06, -3], ['L5%42', 400, 800, 1.12, -3, 'lin'], ['L5%60', 600, 860, 1.1, 2, 'out'], [1, 610, 870, 1.14, 3]], (W, F, svg) => {
    fond(W, svg, [[0, '#4a2a55'], [1, '#8a4a5e']]); fixe(W, planches(-400, -100, 1900, 1360, 12, '#7d4657', '#5b3044') + r(-400, 1230, 1900, 1000, '#c9d6ff', 9));
    FX.rect(W, -400, -100, 1900, 1500, FX.rad(svg, [[0, '#ffd98a', .7], [1, '#ffd98a', 0]], .42, .5, .45));
    const om = FX.g(W), ko = H(om), k = H(W), D = vif(F); om.style.filter = 'brightness(0)'; om.setAttribute('opacity', '.62');
    const croise = { croise: 1, turn: .8, nua: 28, nfa: -122, fua: 28, ffa: -100 };
    return t => {
      const a = eio(pr(t, 'L5-0.1', 'L5%50')), b = eout(pr(t, 'L5%45', 'L5%68'));
      ko.set(po(P.stand, croise, { hd: 4 }), 0, 0, 1, 1, t); ko.root.setAttribute('transform', `translate(${n(330 - b * 60)},1240) skewX(-9) scale(${n((1 + a * .62) * 100) / 100},${n((.35 + a * 1.35) * 100) / 100})`);
      om.setAttribute('opacity', n(6.4 - b * 2.6) / 10);
      k.root.style.display = b > 0 ? '' : 'none';
      k.set(po(P.stand, vie(t), croise, { hd: 5 + sin(t * 2) * 2, face: 'focus', look: -.6 }), lerp(1330, 690, b), 1290, -1, 1.5, t);
      const q = apres(t, 'L5%68', .2); const [tx, ty] = k.at('head'); D(q ? g(tx + 135, ty - 95, rebond(q), 0, txt('!', 0, 50, 170, '#ffd23f', `stroke="${OL}" stroke-width="20" stroke-linejoin="round" paint-order="stroke fill"`, 'Bangers, Anton')) : '');
    };
  });
  // L6 — renvoyé
  plan(6, [[0, 640, 800, 1.2, 0], ['L6%45', 540, 860, 1.02, -2, 'out'], [1, 500, 870, 1.08, -3]], (W, F, svg) => {
    fond(W, svg, [[0, '#7a0f22'], [1, '#e2452f']], .1); FX.rays(W, 760, 620, 16, '#ffb03a', .3, 14);
    fixe(W, r(-400, 1270, 1900, 1000, '#5c1420', 9) + r(-40, 420, 210, 850, '#14204f', 12) + p('M170,420 L300,470 L300,1330 L170,1270 Z', '#8a4b34', 10) + c(270, 900, 14, '#ffc42e', 5));
    const N0 = vif(W), k = G(W), h = H(W), D = vif(W);
    mot(F, 'DEHORS !', 330, 415, 104, -7, 'L6%18', 1.7, '#ffd23f', '#fff');
    return t => {
      N0(`<svg x="-34" y="426" width="198" height="838" viewBox="0 0 400 1700" preserveAspectRatio="xMidYMid slice">${neige(t, 60, 100, 400, 16)}</svg>`);
      const a = eout(pr(t, 'L6-0.1', 'L6%20')), m = pr(t, 'L6%60', 's2e');
      k.set(po(Toon.cycle(t * 5, m > 0 ? .5 : 0, 'walk'), vie(t), { turn: .4, tor: 14, hd: 26, face: 'sad', nua: 14, nfa: 20, fua: 4 }), 395 - m * 90, 1300, -1, 1.28, t);
      h.rouge = a; h.set(po(P.stand, vie(t, 1), { turn: .35, tor: 8 + a * 6, hd: -4 + sin(t * 30) * 2, nua: lerp(10, 96, a) + sin(t * 24) * 3, nfa: 2, fua: -30, ffa: 80, face: 'shout', open: .6 + .4 * sin(t * 22) }), 800, 1300, -1, 1.45, t);
      const [x, y] = k.at('hand'), [hx, hy] = h.at('head');
      D(g(x, y, 1, sin(t * 4) * 6, p('M-26,-10 L26,-10 L40,130 L10,118 L-12,134 L-40,120 Z', '#fff', 7) + l('M-32,70 L36,72 M-34,90 L38,92', '#e8343d', 7)) + vapeur(t, hx - 70, hy - 60, 4, 20, 180, 30, .8, 1.3) + vapeur(t + .4, hx + 80, hy - 60, 4, 20, 180, 30, .8, 1.3));
    };
  });
  S.shake('L6%18', .45, 24); S.shake('L6%75', .3, 14);

  // =============================================================================== s3
  const lustre = (x, y, t) => g(x, y, 1, sin(t * 1.3) * 3, l('M0,-500 V0', OL, 12) + p('M-170,0 Q0,90 170,0 L150,34 Q0,120 -150,34 Z', '#ffc42e', 8) + [-150, -75, 0, 75, 150].map((q, i) => r(q - 11, -34 + 26 * cos(q / 110), 22, 44, '#fff', 6) + p(`M${q},${-76 + 26 * cos(q / 110)} q16,22 0,40 q-16,-18 0,-40 Z`, '#ff9a1f', 4, `opacity="${n((.85 + .15 * sin(t * 12 + i)) * 100) / 100}"`)).join(''));
  const tentures = '<g>' + p('M-400,-200 H220 Q210,500 40,760 Q-60,900 -80,1300 H-400 Z', '#8c1c3c', 9) + p('M1480,-200 H860 Q870,500 1040,760 Q1140,900 1160,1300 H1480 Z', '#8c1c3c', 9) + l('M120,-200 Q110,420 -20,700 M20,-200 Q10,400 -90,640 M960,-200 Q970,420 1100,700', '#5f0f28', 9) + '</g>';
  const tableR = (x, y, s) => g(x, y, s, 0, p('M-150,0 Q-160,120 -130,240 L130,240 Q160,120 150,0 Z', '#fff', 8) + e(0, 0, 152, 34, '#f4eef8', 8) + p('M-40,-10 L-46,-60 H-14 L-20,-10 Z', '#ffd45a', 5) + p('M30,-8 V-34 Q8,-48 12,-78 H56 Q60,-48 38,-34 V-8 Z', '#bfe8ff', 5));
  // L7 — le bras sur l'épaule, le clin d'œil
  plan(7, [[0, 540, 860, 1.0, 1], [1, 570, 850, 1.07, -1]], (W, F, svg) => {
    fond(W, svg, [[0, '#d9a03c'], [1, '#a8542c']], .06); fixe(W, tentures + r(-400, 1180, 1900, 1000, '#6b2a2f', 9));
    const L = vif(W), k = G(W), h = H(W), D = vif(W);
    return (t, u) => {
      L(lustre(540, 400, t));
      const a = eout(pr(t, 'L7-0.4', 'L7%30')), hy = abs(sin(t * 6)) * 8;
      h.clin = t > T('L7%50') && t < T('L7%50') + .75;
      h.set(po(P.stand, vie(t, 1), { turn: .95, tor: 0, hd: 9 + sin(t * 3) * 3, nua: lerp(20, 84, a), nfa: -8, fua: 40, ffa: 100 + sin(t * 8) * 8, fhand: 'open', face: 'grin', lift: hy, hand: 'open' }), 790, 1300, 1, 1.45, t);
      k.set(po(P.stand, vie(t), { turn: .85, hd: 8, face: 'worry', look: .9, nua: 4, fua: 4, sq: .985 }), 370, 1300, 1, 1.34, t);
      const q = apres(t, 'L7%50', .25), [cx, cy] = h.at('head');
      D((q && t < T('L7%50') + .8 ? g(cx + 126, cy - 30, rebond(q), t * 60, p('M0,-46 L11,-11 L46,0 L11,11 L0,46 L-11,11 L-46,0 L-11,-11 Z', '#fff', 6)) : '')
        + C.rieur(170, 1190, 1.15, '#3f6fb0', t, 0, .35) + C.rieur(930, 1190, 1.15, '#7a4a9a', t, 2, .35) + tableR(555, 1180, 1.15));
    };
  });
  // L8 — la grande fenêtre et les rires
  plan(8, [[0, 500, 880, 1.0, -1], ['L8%50', 540, 870, 1.05, 0, 'io'], ['L8%75', 540, 880, 1.0, 0], [1, 540, 890, 1.04, 1]], (W, F, svg) => {
    fond(W, svg, [[0, '#7a2446'], [1, '#4a1636']], .08);
    FX.rect(W, 330, 330, 640, 760, FX.lin(svg, [[0, '#4aa8ee'], [1, '#cfeeff']]), { stroke: OL, 'stroke-width': 26 });
    fixe(W, `<svg x="340" y="340" width="620" height="740" viewBox="60 330 760 900" preserveAspectRatio="xMidYMid slice">${montagne('jour', { sansCabane: 1 }).split('<path d="M560,1420')[0]}</svg>`);
    const N = vif(W); fixe(W, l('M650,352 V1072', '#ffc42e', 16) + r(317, 317, 666, 786, 'none', 10) + r(343, 343, 614, 734, 'none', 7) + r(280, 1090, 740, 44, '#ffc42e', 9) + r(-400, 1200, 1900, 1000, '#3a1028', 9));
    const h = H(W), D = vif(W);
    mot(F, 'HA HA HA !', 560, 1010, 128, -4, 'L8%74', 1.3, '#ffd23f');
    return t => {
      N(`<svg x="343" y="343" width="614" height="734" viewBox="0 0 1080 1290" preserveAspectRatio="none">${neige(t, 40, 40, 160, 12)}</svg>`);
      const a = eout(pr(t, 'L8%12', 'L8%32'));
      h.set(po(P.stand, vie(t), { turn: .4, tor: -4, hd: -8 + sin(t * 5) * 4, nua: lerp(20, 118, a) + sin(t * 5) * 4, nfa: 6, fua: -24, ffa: 90, hand: 'open', face: t > T('L8%74') ? 'grin' : 'shout', open: .2 + .3 * abs(sin(t * 13)) }), 240, 1320, 1, 1.42, t);
      const q = apres(t, 'L8%58', .3), v = t > T('L8%74') ? 1 : .12;
      D((q ? g(700, 560, rebond(q), sin(t * 4) * 7, l('M112,20 Q80,-70 0,-130', OL, 7) + p('M-120,-50 H120 L150,20 L120,90 H-120 Z', '#ffe14a', 9) + c(112, 20, 10, '#4aa8ee', 5) + txt('1 €', -14, 64, 116, '#e0202c', `stroke="${OL}" stroke-width="10" paint-order="stroke fill"`)) : '')
        + C.rieur(420, 1270, 1.2, '#d9823a', t, 1, v) + C.rieur(640, 1290, 1.3, '#3f8f7a', t, 2.4, v) + C.rieur(870, 1270, 1.25, '#6a5ac0', t, 4, v));
    };
  });
  // L9 — le papier claque sur la table (plongée)
  plan(9, [[0, 540, 860, 1.25, -5], ['L9%35', 540, 860, 1.12, -4, 'in'], ['L9%45', 540, 840, 1.0, 0, 'out'], [1, 550, 850, 1.13, 3]], (W, F, svg) => {
    fond(W, svg, [[0, '#a85c2e'], [1, '#7a3d1e']], .05); let b = ''; for (let i = 0; i < 9; i++) b += l(`M-500,${100 + i * 190} H1600`, '#5c2c14', 9) + l(`M${(i * 257) % 1000},${150 + i * 190} q90,24 200,0`, '#8c4a24', 8); fixe(W, b);
    const E1 = vif(W), D = vif(W);
    mot(F, 'PAF !', 260, 1060, 140, -12, 'L9%35', 1.0, '#ff5a3d');
    return t => {
      const k = pr(t, 'L9%8', 'L9%35'), chu = 1 + (1 - k * k) * 1.6, ap = max(0, t - T('L9%35')), q = clamp(ap / .5);
      let s = g(150 - q * 14, 1120, 1, ap ? sin(ap * 30) * 8 * (1 - q) : 0, c(0, 0, 92, '#fff', 9) + c(0, 0, 66, '#7a3d1e', 6) + l('M88,-20 q60,20 0,54', OL, 16));
      if (ap && q < 1) for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI, R = 360 + q * 330; s += l(`M${n(560 + cos(a) * R)},${n(810 + sin(a) * R * 1.2)} l${n(cos(a) * 90 * (1 - q))},${n(sin(a) * 90 * (1 - q))}`, '#ffe9a8', 16); }
      E1(s);
      const X = 560, Y = 810 - (1 - k) * 900, S1 = 2.05 * chu;
      const main = g(X + 330 + eio(clamp((ap - .5) / .5)) * 700, Y + 380 + eio(clamp((ap - .5) / .5)) * 500, 1.5, -38, r(100, -86, 700, 172, C.ROUGE, 9, 20) + r(80, -98, 66, 196, '#fff', 9, 26) + p('M100,-66 Q0,-92 -90,-64 Q-190,-60 -196,-34 Q-190,-14 -110,-22 Q-200,-14 -204,12 Q-196,30 -112,18 Q-186,36 -182,58 Q-168,76 -90,50 Q0,84 100,66 Z', '#2a2433', 9) + l('M-60,-30 L20,-34 M-60,8 L20,6 M-56,40 L20,40', '#5a5068', 8));
      D((k < .02 ? '' : g(X + 14, Y + 20 + (1 - k) * 60, S1, 4, r(-150, -190, 300, 380, '#000', 0, 0, 'opacity=".28"')) + g(X, Y, S1, 4 + (ap ? sin(ap * 40) * 3 * (1 - q) : 0), papier({ t, bat: .4 })) + main));
    };
  });
  S.shake('L9%35', .4, 26);
  const boiteDodo = (G0) => { const o = FX.g(G0); return { o, k: G(o) }; };
  // L10 — vignette : dormir dans la neige jusqu'au printemps
  plan(10, [[0, 540, 860, 1.02, 0], [1, 540, 880, 1.12, -1]], (W, F, svg) => {
    fond(W, svg, [[0, '#0f1c5a'], [.55, '#3957b8'], [1, '#7f9fe6']]);
    FX.stars(W, 90, 1080, 900, 4, .9); const L = vif(W);
    fixe(W, p('M-300,1130 L160,760 L330,900 L620,640 L900,930 L1040,840 L1500,1150 Z', '#6d8ad6', 8) + p('M620,640 L560,740 L620,720 L670,770 L720,740 Z', '#e8f0ff', 5) + p('M-400,1160 Q200,1040 540,1120 Q900,1060 1500,1160 V2300 H-400 Z', '#eef5ff', 9));
    const d = boiteDodo(W), D = vif(W), N = vif(F);
    return (t, u) => {
      L(c(230, 520, 150, '#fff3b8', 0, 'opacity=".25"') + c(230, 520, 98, '#fff0a0', 8) + c(200, 495, 17, '#e8cf6a', 0) + c(262, 545, 24, '#e8cf6a', 0) + c(240, 470, 10, '#e8cf6a', 0));
      const br = 1 + .03 * sin(t * 2.2); d.o.setAttribute('transform', `translate(440,1190) rotate(-78) scale(${br.toFixed(3)},1)`);
      d.k.gel = 1; d.k.set({ turn: .2, tor: 26, hd: 16, nua: 34, nfa: 100, fua: 24, ffa: 108, nth: 104, nsh: -112, fth: 96, fsh: -108, face: 'neutral', blink: 1 }, 0, 170, 1, 1.05, t);
      const pr0 = pr(t, 'L10%35', 'L10e'), jrs = ['DÉC.', 'JANV.', 'FÉV.', 'MARS'], i0 = min(3, floor(pr0 * 4.4));
      let s = p('M60,1236 Q200,1176 420,1222 Q640,1188 850,1240 Q900,1300 700,1310 H200 Q40,1300 60,1236 Z', '#fff', 8);
      const cal = (m, x, y, sc, ro) => g(x, y, sc, ro, r(-130, -140, 260, 290, '#fffaf0', 9, 10) + p('M-130,-60 V-130 Q-130,-140 -120,-140 H120 Q130,-140 130,-130 V-60 Z', '#e0202c', 9) + txt(jrs[m], 0, -74, 66, '#fff') + [0, 1, 2].map(j => [0, 1, 2, 3].map(i => r(-104 + i * 54, -34 + j * 56, 42, 40, '#ffe2b0', 4, 5)).join('')).join(''));
      const pop = rebond(apres(t, 'L10%28', .35));
      if (pop) {
        if (i0 < 3) s += cal(i0 + 1 > 3 ? 3 : i0 + 1, 720, 600, pop, 0) + cal(i0, 720, 600, pop, 0); else s += cal(3, 720, 600, 1, 0);
        for (let i = 0; i < i0; i++) { const f = (pr0 * 4.4 - i - 1) / 1.1; if (f < 1.6) s += cal(i, 720 + f * 420, 600 - f * 300 + f * f * 120, 1 - f * .25, f * 130); }
        for (let i = 0; i < 6; i++) { const f = clamp(pr0 * 1.6 - i * .16); if (f > 0 && f < 1) s += g(700 + f * 420, 620 - sin(f * PI) * 260 + i * 50, .7, f * 400, r(-34, -40, 68, 80, '#fffaf0', 6)); }
      }
      const fl = rebond(apres(t, 'L10%80', .45));
      if (fl) s += g(830, 1236, fl * 1.25, sin(t * 3) * 5, l('M0,0 Q-8,-60 0,-120', OL, 18) + l('M0,0 Q-8,-60 0,-120', '#3ccf6e', 9) + p('M-2,-40 Q50,-80 66,-44 Q36,-20 -2,-40 Z', '#3ccf6e', 5) + [0, 1, 2, 3, 4].map(i => e(cos(i * 1.257 + .3) * 34, -140 + sin(i * 1.257 + .3) * 34, 25, 25, '#ff7ab0', 6)).join('') + c(0, -140, 21, '#ffe14a', 5));
      s += [0, 1, 2].map(i => { const f = (t * .5 + i / 3) % 1; return txt('Z', 230 + f * 80 + sin(f * 9) * 14, 1010 - f * 200, 44 + f * 50, '#fff', `opacity="${n(sin(f * PI) * 10) / 10}" stroke="${OL}" stroke-width="10" paint-order="stroke fill"`, 'Bangers, Anton'); }).join('');
      D(s); N(neige(t, 50, 30, 170, 11, .9));
    };
  });
  // L11 — vignette : le lit douillet, la montagne disparaît
  plan(11, [[0, 520, 900, 1.12, 1], ['L11%70', 540, 860, 1.0, 0], [1, 540, 850, 1.07, 0]], (W, F, svg) => {
    fond(W, svg, [[0, '#ff9ec4'], [1, '#ffd9a0']], .06); fixe(W, Array.from({ length: 26 }, (_, i) => c((i % 6) * 210 - 20 + (floor(i / 6) % 2) * 100, 260 + floor(i / 6) * 190, 20, '#fff', 0, 'opacity=".5"')).join(''));
    const M = vif(W); fixe(W, r(-400, 1230, 1900, 1000, '#c0568a', 9) + r(60, 730, 80, 540, '#a45a2a', 10, 20) + r(900, 930, 74, 340, '#a45a2a', 10, 20) + r(100, 1080, 840, 130, '#7d4020', 10, 16) + r(110, 1010, 820, 110, '#fff', 9, 40) + p('M120,1010 Q110,890 230,890 Q400,880 400,960 Q400,1030 250,1036 Q130,1040 120,1010 Z', '#fff', 9));
    const d = boiteDodo(W), D = vif(W);
    mot(F, 'POUF !', 640, 560, 160, 6, 'L11%74', 1.1, '#b98cff');
    return t => {
      const q = t - T('L11%70'), ok = q > 0;
      let s = ''; if (q < .12) s = g(640, 640, .62 * (1 - .1 * apres(t, 'L11%62', .25)), sin(t * 40) * 1.5 * apres(t, 'L11%50', .2), `<g transform="translate(-430,-900)">${montagne('jour', { sansCabane: 1 }).split('<path d="M560,1420')[0]}</g>`);
      if (ok) { const f = clamp(q / 1.3); s += `<g opacity="${n((1 - f * f) * 100) / 100}">` + [[0, 0, 1.2], [-230, 90, .9], [230, 80, .95], [-90, -170, .9], [130, -160, .8], [0, 170, 1]].map(([x, y, z]) => C.nuage(640 + x * (1 + f * .7), 680 + y * (1 + f * .7), 200 * z * eout(clamp(q / .25)) * (1 + f * .3), 1, '#efe6ff')).join('') + '</g>'; }
      M(s);
      const rev = t > T('L11%84'); d.o.setAttribute('transform', 'translate(560,1010) rotate(-90)');
      d.k.set({ turn: .55, hd: rev ? 6 : 0, face: rev ? 'wow' : 'smile', blink: rev ? 0 : 1, sq: 1 }, -28, 180, 1, 1.0, t);
      const b = sin(t * 2.4) * 12;
      D(p(`M400,1000 Q440,${n(850 - b)} 640,${n(860 - b)} Q880,${n(870 - b * .6)} 940,980 L950,1160 Q660,1200 400,1150 Z`, '#4f8fe8', 10) + p(`M400,1000 Q430,${n(890 - b)} 480,${n(872 - b)} L530,1172 Q450,1170 400,1150 Z`, '#fff', 8) + l(`M620,${n(880 - b)} Q600,1040 640,1170 M780,${n(890 - b)} Q770,1040 800,1160`, '#2f64b4', 8)
        + (rev ? '' : [0, 1, 2].map(i => { const f = (t * .55 + i / 3) % 1; return txt('Z', 270 + f * 60 + sin(f * 9) * 14, 800 - f * 260, 50 + f * 60, '#fff', `opacity="${n(sin(f * PI) * 10) / 10}" stroke="${OL}" stroke-width="11" paint-order="stroke fill"`, 'Bangers, Anton'); }).join('')));
    };
  });
  S.shake('L11%72', .3, 14);
  // L12 — il écrit « Toute la montagne, de haut en bas. »
  plan(12, [[0, 540, 820, 1.08, -1], ['L12%35', 540, 860, 1.0, 0], [1, 540, 900, 1.1, 1.5]], (W, F, svg) => {
    fond(W, svg, [[0, '#4a1240'], [1, '#c03a4a']], .1); FX.rays(W, 540, 600, 16, '#ff8a5a', .22, -8);
    const h = H(W), D = vif(W), clipId = 'ecrit', cp = FX.E('clipPath', { id: clipId }, svg.defs), r1 = FX.E('rect', { x: 0, y: 985, width: 0, height: 96 }, cp), r2 = FX.E('rect', { x: 0, y: 1081, width: 0, height: 130 }, cp);
    mot(F, 'HI HI HI !', 780, 420, 88, 9, 'L12%4', 1.15, '#ffd23f');
    return t => {
      const ri = abs(sin(t * 10));
      buste(h, po(P.stand, { turn: .75, hd: 12 + sin(t * 10) * 3, face: 'grin', nua: 20, fua: 20 }, { blink: 0 }), 500, 640 - ri * 14, 1, 2.6, t);
      const a = pr(t, 'L12%30', 'L12%62'), b = pr(t, 'L12%64', 'L12%96'), X = b > 0 ? 300 + b * 420 : 190 + a * 640, Y = b > 0 ? 1160 : 1060;
      r1.setAttribute('width', n(190 + a * 640)); r2.setAttribute('width', b > 0 ? n(300 + b * 420) : 0);
      const act = (a > 0 && a < 1) || (b > 0 && b < 1) ? 1 : 0, px = X + 6, py = Y - 8 + sin(t * 26) * 12 * act;
      let s = p('M-300,1000 L1400,1000 V2300 H-300 Z', '#7a3d1e', 10) + g(530, 1230, 1, -1, p('M-450,-280 Q-200,-296 0,-280 Q220,-268 446,-284 L456,300 H-456 Z', '#f4dc92', 10))
        + `<g clip-path="url(#${clipId})">` + txt('Toute la montagne,', 516, 1064, 84, '#3a1a5c', 'textLength="640" lengthAdjust="spacingAndGlyphs"', 'Bangers, Anton') + txt('de haut en bas.', 510, 1166, 84, '#3a1a5c', 'textLength="420" lengthAdjust="spacingAndGlyphs"', 'Bangers, Anton') + '</g>';
      s += g(px, py, 1, 0, p('M0,0 L20,-50 Q50,-210 170,-330 Q180,-200 110,-110 Q70,-60 32,-42 Z', '#fff', 7) + l('M6,-14 Q50,-150 150,-290', OL, 6) + l('M60,-100 l34,-8 M80,-150 l40,-10 M104,-200 l40,-12', '#b9c4d6', 6)
        + g(96, -26, 1.15, 28, r(76, -58, 700, 116, C.ROUGE, 9, 16) + r(62, -68, 46, 136, '#fff', 8, 20) + p('M74,-50 Q20,-74 -34,-52 Q-76,-40 -72,-18 Q-60,-6 -34,-16 Q-66,4 -52,22 Q-36,30 -16,14 Q-34,40 -12,48 Q30,56 74,46 Z', '#2a2433', 8) + l('M-30,-32 L16,-36 M-20,2 L22,-4', '#5a5068', 7)));
      D(s);
    };
  });
  // L13 — il signe et il paie
  plan(13, [[0, 520, 820, 1.02, 0], ['L13%60', 480, 830, 1.12, 0], [1, 500, 850, 1.05, 1]], (W, F, svg) => {
    fond(W, svg, [[0, '#2f7f8f'], [1, '#174a5c']], .07); fixe(W, l('M-400,360 H1500', '#ffc42e', 14) + r(60, 420, 240, 300, '#ffe9b0', 14) + p('M80,700 L150,560 L200,620 L240,540 L290,700 Z', '#6fb0e0', 6));
    const h = H(W), k = G(W), D = vif(W);
    return t => {
      const pose = eio(pr(t, 'L13%50', 'L13%72')), coeur = eio(pr(t, 'L13%80', 'L13e')), ecr = t < T('L13%50');
      h.set(po(P.stand, vie(t, 1), { croise: 1, turn: .8, nua: 28, nfa: -122, fua: 28, ffa: -100, hd: 6, face: coeur > .3 ? 'smile' : 'grin' }), 860, 1280, -1, 1.38, t);
      const main = ecr ? { nua: 44 + sin(t * 18) * 4, nfa: 40 } : Toon.mix({ nua: 40, nfa: 100 }, { nua: 58, nfa: 26 }, coeur > 0 ? 1 - coeur : pose);
      k.set(po(P.stand, vie(t), { turn: .5, tor: 6 - coeur * 8, hd: 12 - coeur * 14, face: coeur > .5 ? 'focus' : 'neutral', look: .4, nua: main.nua, nfa: main.nfa, fua: lerp(40, 24, coeur), ffa: lerp(40, 118, coeur) }), 380, 1280, 1, 1.42, t);
      const [hx, hy] = k.at('hand'), tb = 960, px = lerp(610, 570, coeur), py = lerp(tb + 6, 812, coeur);
      let s = coeur > 0 ? '' : g(px, py, [.62, .22], -4, papier({ t }));
      let d = p(`M-300,${tb} H1400 V2300 H-300 Z`, '#fff', 0) + p(`M-300,${tb} H1400 V${tb + 34} H-300 Z`, '#f1e9f6', 8) + [0, 1, 2, 3, 4, 5, 6].map(i => p(`M${-120 + i * 210},${tb + 36} Q${-150 + i * 210 + sin(t * 1.5 + i) * 8},1300 ${-110 + i * 210},1700`, 'none', 0) + l(`M${-120 + i * 210},${tb + 40} Q${-150 + i * 210 + sin(t * 1.5 + i) * 8},1300 ${-110 + i * 210},1700`, '#d5c8e2', 9)).join('');
      const m = rebond(apres(t, 'L13%20', .5));
      d += `<g>${p('M560,1270 Q590,1030 700,1020 Q824,1030 850,1270 Z', '#3a2a4a', 9)}${m ? g(690, 1290 - 120 * m, 1.12, sin(t * 3) * 5, C.teteChevre({ t, oeil: 'malin', look: -.8, dir: 1 })) : ''}${p('M540,1276 Q700,1236 880,1276 L880,1500 H540 Z', '#fff', 0)}${l('M556,1274 Q590,1026 700,1016 Q824,1026 854,1274', OL, 9)}</g>`;
      const pc = apres(t, 'L13%72', .5), xx = lerp(hx + 20, 560, pc > 0 ? 1 : 0);
      if (coeur > 0) s += g(px, py, .6, -6 + coeur * 2, papier({ t }));
      s += d; if (ecr) s += g(hx + 6, hy + 10, .55, 0, p('M0,30 L20,-50 Q50,-210 170,-330 Q180,-200 110,-110 Q70,-60 32,-42 Z', '#fff', 10));
      else if (!pc) s += piece(hx + 24, hy - 30, 46); else s += piece(570, tb - 2 - abs(sin(pc * 7)) * 90 * (1 - pc), 46, pc < 1 ? max(.2, abs(cos(pc * 14))) : 1) + (pc < 1 ? l(`M500,${tb - 60} l-34,-30 M640,${tb - 60} l34,-30 M570,${tb - 110} v-44`, '#ffe14a', 12) : '');
      if (coeur > .6) s += g(300, 560, rebond(clamp((coeur - .6) / .4)) * .1 + .9, 0, '');
      D(s);
    };
  });

  // =============================================================================== s4
  // L14 — du pain, du foin, la poche vide
  plan(14, [[0, 560, 850, 1.0, -1], ['L14%50', 520, 870, 1.08, 0], [1, 500, 900, 1.2, 1]], (W, F, svg) => {
    fond(W, svg, [[0, '#3fb0f0'], [.6, '#d9f4ff'], [1, '#fff']]);
    const B = vif(W), D1 = vif(W), k = G(W), D = vif(W);
    mot(F, 'MIAM !', 260, 760, 118, -8, 'L14%62', 1.2, '#7ed957');
    return (t, u) => {
      const d = u * 150; let b = c(900, 440, 74, '#ffe14a', 8);
      for (let i = 0; i < 7; i++) { const x = ((i * 330 - d * .5) % 2310 + 2310) % 2310 - 500, col = ['#ff8a5a', '#ffd45a', '#8fd0a0', '#e07ab0'][i % 4]; b += g(x, 1130, 1, 0, r(-120, -290, 240, 300, col, 9) + p('M-160,-280 L0,-430 L160,-280 Z', '#fff', 9) + r(-80, -220, 60, 70, '#6fb0e0', 7) + r(24, -220, 60, 70, '#6fb0e0', 7) + r(-34, -110, 68, 118, '#7a4524', 7)); }
      b += p('M-500,1120 H1700 V2300 H-500 Z', '#f2f8ff', 9); for (let i = 0; i < 9; i++) { const x = ((i * 260 - d * 1.4) % 2340 + 2340) % 2340 - 500; b += l(`M${n(x)},${1190 + (i % 3) * 60} h${90 + (i % 2) * 60}`, '#b9d6f2', 10); }
      B(b + ombre(600, 1300, 190) + ombre(250, 1300, 170));
      const ph = u * 6.2; k.set(po(Toon.cycle(ph, .8, 'walk'), vie(t), { turn: .35, tor: -3, hd: 4 + sin(ph) * 3, face: t > T('L14%62') ? 'wow' : 'smile', look: t > T('L14%62') ? -1 : 0, nua: 38, nfa: 74, fua: 44, ffa: 78 }), 610, 1300, 1, 1.35, t);
      const [ax, ay] = k.at('elbow'), [hx, hy] = k.at('hand'), [bx, by] = k.at('hip');
      const bot = g(ax - 96, ay + 26 + sin(ph * 2) * 5, 1.12, -6, p(meches(0, 0, 122, 76, 26, 16, 9), '#f2c14a', 7) + l('M-90,-24 L-30,-10 M-60,22 L10,8 M0,-40 L60,-24 M20,30 L84,14 M-20,-52 L20,-30', '#c08a1e', 7) + l('M-44,-74 Q-60,0 -44,74 M44,-74 Q60,0 44,74', '#8a4b24', 12));
      D(g(hx + 40, hy - 40, 1.1, 52 + sin(ph) * 3, r(-170, -44, 340, 88, '#d98a3c', 9, 44) + l('M-100,-22 l34,40 M-34,-24 l34,42 M34,-24 l34,42 M98,-20 l24,32', '#ffd59a', 12)) + bot + k.nArm.g.outerHTML.replace('<g', `<g transform="${k.root.getAttribute('transform')} ${k.body.getAttribute('transform')}"`)
        + g(bx + 34, by - 14, 1.35, 12 + sin(ph) * 9, p('M-24,-6 L24,-6 Q36,40 14,64 Q-8,72 -24,58 Q-36,30 -24,-6 Z', '#fff', 6) + l('M-8,14 l2,26 M8,14 l0,24', '#c9d2de', 5)) + g(bx + 120 + sin(t * 5) * 22, by + 46 + cos(t * 6) * 20, 1, sin(t * 7) * 18, p(`M0,0 Q-26,${n(-30 - abs(sin(t * 24)) * 14)} -34,-4 Q-22,12 0,0 Q26,${n(-30 - abs(sin(t * 24)) * 14)} 34,-4 Q22,12 0,0 Z`, '#cbb89a', 5) + e(0, 2, 5, 14, '#7a6448', 3))
        + chevre({ x: ax - 420, y: 1300, s: 1.05, t, ph: ph * 1.1, amp: .7, hx: 148, hy: -(1300 - ay - 40) / 1.05 + 24, hd: -8 + sin(t * 11) * 5, mache: 1, oeil: 'malin' }) + l(`M${n(ax - 172)},${n(ay + 74)} l-22,20 M${n(ax - 166)},${n(ay + 80)} l-6,34 M${n(ax - 160)},${n(ay + 78)} l12,30`, '#e0a92e', 9));
    };
  });
  // L15 — la cabane, puis l'hôtel tout en bas
  plan(15, [[0, 430, 620, 2.5, 0], ['L15%45', 430, 640, 2.3, 0], ['L15e', 560, 860, 1.0, 0, 'io'], [1, 560, 870, .98, 0]], (W, F, svg) => {
    fond(W, svg, [[0, '#3a2a7a'], [.4, '#e0709a'], [.7, '#ffb870'], [1, '#ffd9a0']], .06); const M = vif(W), D = vif(W), N = vif(F);
    return t => {
      const ph = t * 9, x1 = lerp(530, 385, clamp((t - T('L15-0.1')) / 2.1)), ferme = 1 - apres(t, 'L15e-0.1', .3); // ils entrent, la porte se referme
      M(montagne('soir', { t, cabane: 1, hotel: 1 }));
      let s = ''; const x2 = x1 + 42;
      const mini = (x, y) => g(x, y - abs(sin(ph)) * 3, .34, 0, r(-26, -60, 22, 60, '#2f6fd0', 6) + r(4, -60, 22, 60, '#2f6fd0', 6) + e(0, -92, 48, 52, '#3a9a4b', 7) + p('M-36,-100 H36 V-52 H-36 Z', '#2f6fd0', 5) + c(0, -158, 34, C.PEAU, 6) + p('M-36,-160 Q-40,-106 0,-104 Q40,-106 36,-160 Q0,-140 -36,-160 Z', C.ROUX, 5) + p('M-37,-166 Q-34,-216 0,-216 Q34,-216 37,-166 Z', C.JAUNE, 6) + c(0, -222, 13, '#fff0a8', 5));
      s += g(410, 672, .46, 0, p('M14,2 L12,-108 L76,-110 L80,2 Z', '#ffd45a', 7));
      if (x1 > 432) s += mini(x1, 676);
      if (x2 > 428) s += chevre({ x: x2 + 26, y: 680, dir: -1, s: .19, t, ph, amp: .8 });
      s += g(410, 672, .46, 0, p(`M14,2 L12,-108 L${n(lerp(76, -20, ferme))},-114 L${n(lerp(80, -18, ferme))},8 Z`, '#7a4a2a', 7));
      D(s); N(neige(t, 55, 120, 190, 8, .85));
    };
  });

  // =============================================================================== s5
  const interieur = (froid) => planches(-400, -100, 1900, 1330, 13, froid ? '#6d4a36' : '#a8683a', froid ? '#4b3024' : '#7c4826') + p('M-400,1220 H1500 V2300 H-400 Z', froid ? '#54392b' : '#8a5430', 9) + l('M-400,1290 H1500 M-400,1400 H1500', froid ? '#3e281e' : '#6b3e20', 8);
  const cheminee = (x, y) => g(x, y, 1, 0, r(-190, -640, 380, 640, '#8f8796', 10) + r(-226, -670, 452, 66, '#6d6478', 10, 8) + p('M-130,0 V-250 Q-120,-350 0,-352 Q120,-350 130,-250 V0 Z', '#241a24', 10) + l('M-190,-440 H190 M-190,-530 H190 M-70,-440 V-530 M60,-530 V-604 M-160,-200 h28 M132,-180 h50 M-180,-90 h46 M134,-300 h48', '#5b5266', 7));
  // L16 — la tempête éteint le feu
  plan(16, [[0, 440, 860, 1.1, 0], ['L16%38', 460, 880, 1.16, 0], ['L16%46', 560, 860, 1.0, 3, 'out'], [1, 470, 880, 1.12, -2]], (W, F, svg) => {
    fond(W, svg, [[0, '#7c4826'], [1, '#54301a']]); fixe(W, interieur(0)); const N0 = vif(W); fixe(W, cheminee(290, 1240));
    const D0 = vif(W), k = G(W), D = vif(W), BL = FX.rect(W, -700, -500, 2500, 3000, '#1d46b4', { opacity: 0 }), Fe = vif(W), N = vif(F);
    mot(F, 'VLAM !', 740, 480, 120, 8, 'L16%40', 1.0, '#7fd0ff');
    return (t, u) => {
      const o = eout(apres(t, 'L16%40', .25)), feuK = 1 - eio(pr(t, 'L16%48', 'L16%88')), vent = o * 1;
      N0(r(780, 470, 330, 760, '#3b2418', 12) + r(800, 490, 290, 740, o ? '#cfe2ff' : '#8a5430', 7) + (o ? `<svg x="804" y="494" width="282" height="732" viewBox="0 0 400 1040" preserveAspectRatio="none">${neige(t, 80, -900, 260, 20)}</svg>` : ''));
      D0(g(290, 1236, 1, 0, buches + (feuK > .03 ? `<g transform="skewX(${n(vent * 16 + sin(t * 22) * 5 * vent)})">${feu(t, 200 * (.4 + .6 * feuK), 250 * feuK)}</g>` : '') + (feuK < .6 ? vapeur(t, 0, -40, 5, 60, 330, 30, .7, .6) : '')));
      k.set(po(P.sit, vie(t), { turn: .3, tor: o ? -6 : 10, hd: o ? -8 : 6, nua: o ? 96 : 66, nfa: o ? 50 : 24 + sin(t * 3) * 6, fua: o ? 110 : 60, ffa: o ? 60 : 26, face: o ? 'wow' : 'smile', hand: 'open', fhand: 'open' }), 640 - 40 * o, 1290, o ? 1 : -1, 1.2, t);
      D(p(`M1090,490 L${n(lerp(800, 1200, o))},${n(lerp(490, 420, o))} V${n(lerp(1230, 1320, o))} L1090,1230 Z`, '#8a5430', 9) + (o ? '' : l('M880,490 V1230 M990,490 V1230', '#5f3820', 7) + c(840, 870, 13, '#ffc42e', 5)) + r(560, 1140, 170, 40, '#7a4a2a', 8, 8) + l('M584,1180 V1290 M706,1180 V1290', OL, 20)
        + (o ? p(`M${n(1160 - 460 * pr(t, 'L16%42', 'L16e'))},1310 Q900,1210 1200,1200 L1300,1330 Z`, '#fff', 8) : ''));
      BL.setAttribute('opacity', (eio(pr(t, 'L16%55', 'L16%95')) * .52).toFixed(3));
      Fe(feuK < .15 ? c(250, 1212, 7, '#ff7a2a', 0) + c(312, 1206, 6, '#ff7a2a', 0) : ''); N(o ? neige(t, 80, -1500, 260, 10, o * .9) : '');
    };
  });
  S.shake('L16%40', .5, 26);
  // L17 — gros plan, le givre, le papier serré
  plan(17, [[0, 540, 840, 1.0, 0], ['L17%50', 540, 850, 1.08, -1, 'lin'], [1, 540, 850, 1.2, 1, 'lin']], (W, F, svg) => {
    fond(W, svg, [[0, '#0a1d5c'], [.6, '#2a5cc0'], [1, '#0b2466']], .12); const k = G(W, { skin: '#c9b8d0', skinD: '#9a8ab8', shirt: '#2f7f7a', pants: '#2a5cb8' }), D = vif(W), N = vif(F);
    const V = FX.rect(F, -10, -10, 1100, 1940, FX.rad(svg, [[0, '#04103a', 0], [.6, '#04103a', 0], [1, '#04103a', .95]], .5, .42, .62));
    return t => {
      const j = sin(t * 52) * 3.5, bat = max(0, sin((t - T('L17%30')) * 7.4)) ** 6;
      k.gel = 1; buste(k, po(P.stand, { blink: cligne(t), turn: .8, hd: 8 + sin(t * 45) * .8, face: 'worry', look: sin(t * 1.4) * .6 }), 540 + j, 715, 1, 2.4, t); k.nArm.g.style.display = k.fArm.g.style.display = 'none';
      const m = (x, dir) => g(x, 1160, [dir * 1.6, 1.6], 8, l('M-78,14 Q-150,110 -110,300', OL, 104) + l('M-78,14 Q-150,110 -110,300', '#2f7f7a', 92) + p('M-80,60 Q-96,0 -50,-26 Q0,-50 26,-40 Q42,-30 24,-18 Q52,-18 50,0 Q46,14 30,14 Q50,20 42,36 Q30,46 16,42 Q26,56 12,64 Q-40,80 -80,60 Z', '#c9b8d0', 6) + l('M-10,-20 L22,-20 M-6,12 L28,14 M-6,40 L14,42', '#9a8ab8', 5));
      D(g(540 - j, 1180, 1.42 + bat * .06, -3 + j * .4, papier({ t, bat: 1 })) + m(290 + j, 1) + m(800 - j, -1) + vapeur(t, 800, 860, 4, 40, 200, 36, .5, .7)
        + [[210, 760], [880, 720], [170, 480], [930, 1010]].map(([x, y], i) => g(x, y, .7 + bat * .5, 0, l('M-10,-34 Q14,0 -10,34 M22,-24 Q38,0 22,24', '#9fd0ff', 9), `opacity="${n(bat * 10) / 10}" ${''}`)).join(''));
      N(neige(t, 70, -700, 300, 9, .7)); V.setAttribute('opacity', n((.75 + bat * .25) * 100) / 100);
    };
  });
  // L18 — la chèvre s'enfuit
  plan(18, [[0, 520, 880, 1.06, 0], ['L18%30', 540, 880, 1.02, 0], [1, 600, 800, 1.28, -2]], (W, F, svg) => {
    fond(W, svg, [[0, '#1c2f7a'], [1, '#101c50']]); fixe(W, planches(-400, -100, 1900, 1330, 13, '#33498f', '#22336b') + p('M-400,1220 H1500 V2300 H-400 Z', '#24346f', 9));
    fixe(W, r(430, 380, 560, 860, '#16224f', 14) + r(456, 406, 508, 834, '#eaf4ff', 8) + p('M430,1250 Q700,1180 1010,1250 L1150,1390 H330 Z', '#fff', 8));
    const D0 = vif(W), k = G(W, { skin: '#d8bcc4', skinD: '#a890b4' }), N = vif(F);
    mot(F, 'REVIENS !', 700, 480, 100, 5, 'L18%55', 1.3, '#ffd23f');
    return t => {
      const a = pr(t, 'L18%18', 'L18%92'), sg = lerp(1.35, .3, eout(a)), X = lerp(520, 780, eout(a)), Y = lerp(1290, 1010, eout(a)) - abs(sin(a * PI * 3)) * 150 * (1 - a * .7);
      D0(`<svg x="460" y="410" width="500" height="826" viewBox="0 0 700 1156" preserveAspectRatio="none">${neige(t, 90, -900, 300, 20, 1, 21, '#a9c6f2')}</svg>` + chevre({ x: X, y: Y, s: sg, t, pattes: a > 0 && a < 1 && abs(sin(a * PI * 3)) > .25 ? 'saut' : 'sol', rot: a > 0 ? sin(a * PI * 6) * -10 : 0, hd: a ? -6 : -16, oeil: a ? 'malin' : 'surpris', oreille: a * 20, queue: 1.6 })
        + (a > .45 ? r(460, 410, 500, 826, '#fff', 0, 0, `opacity="${n(eio((a - .45) / .55) * 9) / 10}"`) : ''));
      const b = eout(pr(t, 'L18%30', 'L18%50')); k.gel = 1;
      k.set(po(P.stand, vie(t), { turn: .3, tor: 6 + b * 14, hd: -4 - b * 8, nua: lerp(16, 92, b) + sin(t * 9) * 4, nfa: 8, fua: lerp(0, 74, b), ffa: 16, nth: 20 * b, nsh: -14 * b, fth: -16 * b, hand: 'open', fhand: 'open', face: b > .2 ? 'wow' : 'worry' }), 250, 1330, 1, 1.42, t);
      N(neige(t, 45, -1100, 260, 9, .8));
    };
  });
  // L19 — dans le blizzard
  plan(19, [[0, 480, 900, 1.0, -7], [1, 580, 880, 1.14, -9]], (W, F, svg) => {
    fond(W, svg, [[0, '#0b1440'], [.6, '#2b4496'], [1, '#5f7fd0']]);
    const B = vif(W), k = G(W, { skin: '#dcbcae', skinD: '#ae8f98' }), D = vif(W), N = vif(F);
    return (t, u) => {
      const d = u * 120; let b = ''; for (let i = 0; i < 6; i++) { const x = ((i * 380 - d * .4) % 2280 + 2280) % 2280 - 500; b += p(`M${n(x - 200)},1130 L${n(x)},${640 + (i % 3) * 90} L${n(x + 220)},1130 Z`, '#1d2f78', 7) + p(`M${n(x)},${640 + (i % 3) * 90} l-44,96 l40,-20 l24,30 l26,-24 Z`, '#8fa9ea', 4); }
      B(b + p('M-700,1120 Q200,1080 540,1130 Q900,1090 1800,1120 V2300 H-700 Z', '#a9c0f4', 9));
      const ph = t * 4.4; k.gel = 1;
      k.set(po(Toon.cycle(ph, .9, 'walk'), { turn: .3, blink: cligne(t), tor: 30 + sin(ph * 2) * 3, hd: -14, nua: 92 + sin(ph) * 4, nfa: 14, fua: 60, ffa: 90, face: 'grit' }), 400, 1360, 1, 1.4, t);
      const [hx, hy] = k.at('hand'); let s = lanterne(hx + 6, hy + 4, 1.3, t);
      s += p('M-700,1220 Q60,1170 260,1214 Q420,1180 560,1220 Q900,1170 1800,1230 V2300 H-700 Z', '#e4edff', 9);
      for (let i = 0; i < 6; i++) { const x = 1120 - ((u * 170 + i * 110) % 660), y = 1258 + (i % 2) * 34; if (x > 480) s += g(x, y, 1, 14, e(-10, 0, 9, 17, '#6d8ad6', 4) + e(12, 0, 9, 17, '#6d8ad6', 4)); }
      D(s); N(neige(t, 110, -1500, 380, 11, .9) + `<g opacity=".5">${l([0, 1, 2, 3, 4].map(i => { const x = 1300 - ((t * 1300 + i * 520) % 2200); return `M${n(x)},${420 + i * 170} q120,-40 240,0 t240,0`; }).join(' '), '#fff', 9)}</g>`);
    };
  });

  // =============================================================================== s6
  // L20 — le trou entre les rochers
  plan(20, [[0, 540, 860, 1.0, 1], ['L20%60', 560, 900, 1.16, 0], [1, 575, 930, 1.55, 0, 'in']], (W, F, svg) => {
    fond(W, svg, [[0, '#0d1748'], [1, '#3a56a8']]); fixe(W, p('M-400,1240 L-160,560 L100,430 L330,350 L560,400 L820,330 L1010,470 L1200,700 L1500,1240 Z', '#5a5480', 10) + p('M330,350 L280,560 L360,700 L240,860 L300,1240 H-400 L-160,560 Z M820,330 L880,560 L820,720 L920,900 L880,1240 H1500 L1200,700 L1010,470 Z', '#413c66', 0) + p('M60,452 Q200,360 330,350 Q440,350 560,400 Q700,340 820,330 Q930,400 1010,470 Q900,460 820,410 Q700,430 570,470 Q440,410 330,420 Q180,440 60,452 Z', '#fff', 8)
      + p('M330,1250 L350,900 L430,720 L560,640 L700,690 L790,860 L820,1250 Z', '#0a0716', 12));
    const Lu = vif(W), D = vif(W); fixe(W, p('M-400,1236 Q200,1190 420,1246 Q600,1262 760,1240 Q1000,1196 1500,1240 V2300 H-400 Z', '#dbe7ff', 9) + [0, 1, 2, 3].map(i => g(500 + i * 26, 1500 - i * 72, 1.2 - i * .12, -10, e(-10, 0, 9, 15, '#7f9be0', 4) + e(12, 0, 9, 15, '#7f9be0', 4))).join(''));
    const D2 = vif(W), N = vif(F);
    mot(F, 'DING DING…', 380, 520, 92, -5, 'L20%55', 1.1, '#ffd23f');
    return t => {
      const a = eio(pr(t, 'L20%5', 'L20%85')), sg = lerp(1.25, .5, a);
      Lu(e(570, 1010, 190 * (.6 + a * .5), 280 * (.6 + a * .5), '#ffb13d', 0, `opacity="${n(a * 4.5) / 10}"`));
      D(g(570 + sin(t * 8) * 12 * (1 - a), lerp(1262, 1190, a) - abs(sin(t * 8)) * 14, sg, sin(t * 8) * 4, C.croupe(t)) + e(570, 980, 230, 330, '#0a0716', 0, `opacity="${n(clamp(a * 1.25 - .5) * 10) / 10}"`));
      D2(vapeur(t, 570, 900, 8, 260, 420, 46, .5, .4) + g(245 + sin(t * 3) * 8, 1040 + sin(t * 4) * 8, 1.7, 0, lanterne(0, 0, 1, t) + l('M-150,60 L-26,-4', OL, 62) + l('M-150,60 L-26,-4', '#3a9a4b', 50) + e(-4, 2, 30, 26, C.PEAU, 6)));
      N(neige(t, 60, -500, 300, 9, .8));
    };
  });
  // L21 — la grotte et le lac d'eau chaude
  const grotte = '<g>' + p('M-500,-400 H1600 V900 L1440,700 L1300,820 L1150,600 L1010,690 L930,430 L850,560 L760,350 L660,470 L560,320 L450,450 L360,330 L250,520 L150,380 L40,640 L-60,520 L-200,800 L-500,700 Z', '#a8641e', 10) + p('M-500,-400 H1600 V500 L1200,420 L900,250 L700,300 L500,210 L300,270 L100,250 L-100,420 L-500,500 Z', '#7a4312', 0) + '</g>';
  plan(21, [[0, 230, 760, 2.3, 3], ['L21%28', 300, 800, 1.7, 1, 'in'], ['L21%60', 540, 860, 1.0, 0, 'out'], [1, 560, 880, 1.07, 0]], (W, F, svg) => {
    fond(W, svg, [[0, '#c87a1e'], [.45, '#ffc84a'], [1, '#e08a24']], .06); FX.rays(W, 620, 760, 20, '#fff3b0', .32, 5);
    const eau = FX.lin(svg, [[0, '#7ff5e6'], [.5, '#1fc8c4'], [1, '#0a8fa6']]);
    fixe(W, grotte + p('M-500,700 L60,690 L330,800 L370,840 L300,900 L200,1000 L-500,1060 Z', '#b9712a', 10) + p('M60,690 L330,800 L370,840 L300,850 L120,770 L-500,760 V700 Z', '#e09a48', 0) + p('M40,700 L56,560 Q110,480 176,556 L190,740 Z', '#16224f', 9));
    fixe(W, p('M-500,1000 Q100,930 540,950 Q1000,930 1600,1000 V2300 H-500 Z', eau, 10));
    const D = vif(W), k = G(W), Dl = vif(W);
    mot(F, 'WAOUH !', 700, 600, 118, 5, 'L21%60', 1.6, '#ff7ab0');
    return t => {
      let s = ''; for (let i = 0; i < 9; i++) s += l(`M${n(60 + (i * 211) % 900 + sin(t * 1.4 + i) * 26)},${1010 + i * 42} q50,-18 100,0 t100,0`, '#d4fffa', 8, 'opacity=".8"');
      const by = sin(t * 3) * 10; s += e(690, 1190, 230 + sin(t * 4) * 14, 40, 'none', 7, 'opacity=".25"') + chevre({ x: 660, y: 1330 + by, s: 1.3, t, nage: 1, oeil: 'content', hy: -270, hd: -12 + sin(t * 4) * 6, queue: 2, bouche: .3 }) + p(`M-500,1196 Q200,${n(1172 - by)} 400,1194 Q520,${n(1170 + by)} 640,1192 Q800,${n(1170 - by)} 1000,1194 T1600,1196 V2300 H-500 Z`, '#1fbfc2', 0) + l(`M-500,1196 Q200,${n(1172 - by)} 400,1194 Q520,${n(1170 + by)} 640,1192 Q800,${n(1170 - by)} 1000,1194 T1600,1196`, '#eafffb', 11);
      for (let i = 0; i < 10; i++) { const f = (t * .6 + i * .37) % 1; s += c(140 + (i * 173) % 860, 1290 - f * 190, 8 + f * 16, '#cffff8', 5, `opacity="${n((1 - f) * 9) / 10}"`); }
      D(s + vapeur(t, 560, 1060, 12, 1000, 520, 60, .45, .22));
      const ch = t - T('L21%40'); k.gel = 0; k.set(po(P.stand, vie(t), { turn: .5, face: 'wow', hd: -8, nua: ch > 0 ? 60 : 30, nfa: ch > 0 ? 80 : 30, fua: ch > 0 ? 70 : 0, ffa: ch > 0 ? 80 : 20, hand: 'open', fhand: 'open' }), 235, 800, 1, .46, t);
      const [hx, hy] = k.at('hand'), y = ch > 0 ? min(800, hy + ch * ch * 900) : hy; Dl(lanterne(hx + 22, ch > 0 ? min(772, y) : y, .42, t, ch > .5)
        + [0, 1, 2, 3, 4, 5].map(i => { const a = max(0, sin(t * 4 + i * 1.9)); return g(480 + (i * 197) % 480, 430 + (i * 131) % 420, a, 0, p('M0,-30 L7,-7 L30,0 L7,7 L0,30 L-7,7 L-30,0 L-7,-7 Z', '#fff', 0)); }).join(''));
    };
  });

  // =============================================================================== s7
  // L22 — au chaud, une idée
  plan(22, [[0, 540, 880, 1.12, 0], ['L22%55', 540, 880, 1.02, 0], ['L22%66', 500, 850, 1.12, 0, 'out'], [1, 490, 850, 1.16, 1]], (W, F, svg) => {
    fond(W, svg, [[0, '#e8982e'], [1, '#ffd76a']], .06); const R1 = FX.g(W); FX.rays(R1, 390, 600, 18, '#fff', .4, 12); fixe(W, grotte);
    const eau = FX.lin(svg, [[0, '#6ff0e2'], [1, '#0a8fa6']]), V0 = vif(W), k = G(W), D = vif(W);
    fixe(W, p('M-500,1010 Q100,990 540,1008 Q1000,990 1600,1010 V2300 H-500 Z', eau, 0, 'opacity=".93"')); const D2 = vif(W);
    return t => {
      const id = apres(t, 'L22%62', .3), b = sin(t * 2.4) * 10; R1.style.display = id ? '' : 'none';
      V0(vapeur(t, 540, 1000, 9, 1000, 500, 60, .4, .25));
      buste(k, po(P.stand, vie(t), { turn: .8, hd: -4 + sin(t * 3) * 4, nua: 2, fua: lerp(20, 128, eout(id)), ffa: lerp(20, 52, eout(id)), face: id ? 'grin' : 'smile', look: id ? .3 : 0 }), 390, 800 + b, 1, 1.9, t);
      const [fx, fy] = k.at('fhand'); let s = id ? l(`M${n(fx)},${n(fy - 10)} V${n(fy - 74)}`, OL, 38) + l(`M${n(fx)},${n(fy - 6)} V${n(fy - 74)}`, C.PEAU, 25) : '';
      s += chevre({ x: 800, y: 1190 - b, dir: -1, s: 1.05, t, nage: 1, oeil: id ? 'malin' : 'content', hy: -272, hd: -8 + sin(t * 2.6) * 6, queue: 1 }); D(s);
      let w = l(`M60,${n(1012 + b * .3)} Q220,${n(994 - b * .4)} 390,1012 T720,1010 T1040,1012`, '#eafffb', 11) + p(`M-500,1050 Q160,${n(1024 + b)} 420,1046 T900,1040 T1600,1046 V2300 H-500 Z`, '#2ccfca', 0) + l(`M-500,1050 Q160,${n(1024 + b)} 420,1046 T900,1040 T1600,1046`, '#eafffb', 10);
      for (let i = 0; i < 6; i++) w += l(`M${n(90 + (i * 233) % 800 + sin(t * 1.5 + i) * 20)},${1100 + i * 40} q45,-16 90,0 t90,0`, '#c8fff8', 8, 'opacity=".75"');
      if (id) w += g(685, 470, rebond(id) * .8, sin(t * 5) * 6, C.halo(0, 0, 150, '#fff6b0', .8) + p('M-30,56 Q-34,34 -52,14 Q-74,-44 -30,-74 Q0,-90 30,-74 Q74,-44 52,14 Q34,34 30,56 Z', '#ffe94a', 9) + r(-28, 56, 56, 36, '#9aa4b4', 8, 8) + l('M-16,50 L-20,0 L0,16 L20,0 L16,50', '#e08a00', 7) + l('M-120,-20 h-34 M120,-20 h34 M-86,-100 l-24,-24 M86,-100 l24,-24 M0,-122 v-34', '#fff', 13));
      D2(w);
    };
  });
  // L23 — les bains
  plan(23, [[0, 400, 900, 1.2, 0], ['L23%38', 420, 900, 1.12, 0], ['L23%62', 540, 880, 1.0, 0, 'io'], [1, 580, 890, 1.06, 0]], (W, F, svg) => {
    fond(W, svg, [[0, '#ff9ab0'], [.5, '#ffd3a0'], [1, '#fff0d0']], .05);
    fixe(W, p('M-500,1240 L-300,560 L-60,420 L180,340 L420,380 L600,560 L700,820 L760,1240 Z', '#8b7f94', 10) + p('M-60,420 L180,340 L420,380 L600,560 L520,560 L400,470 L240,500 L120,450 L-100,520 Z', '#fff', 8) + p('M90,1250 L100,860 Q130,640 300,630 Q480,640 520,860 L540,1250 Z', '#5a2f12', 11) + p('M130,1250 L140,880 Q170,690 300,684 Q440,690 478,880 L496,1250 Z', '#ffb93d', 0) + p('M130,1160 Q300,1120 494,1160 L496,1250 H130 Z', '#3fdcd4', 6)
      + p('M-500,1236 Q300,1210 700,1240 Q1100,1220 1600,1244 V2300 H-500 Z', '#fffaf0', 9) + g(300, 540, 1, -2, r(-170, -58, 340, 104, '#c98a4a', 9, 12) + txt('BAINS CHAUDS', 0, 20, 62, '#5a2410', 'textLength="290" lengthAdjust="spacingAndGlyphs"')));
    const D0 = vif(W), k = G(W), D = vif(W);
    return t => {
      let s = l('M30,620 Q300,760 590,640', OL, 7) + lanterne(70, 640, .8, t) + lanterne(545, 654, .8, t + 1) + vapeur(t, 310, 960, 6, 260, 230, 36, .5, .3);
      const q = eout(pr(t, 'L23%36', 'L23%64')) , dx = (1 - q) * 620, av = max(0, t - T('L23%64')) * 24;
      [[1050, 1.0, '#8a5a3c', '#7a5ac8', '#1c1412', 3], [930, 1.08, '#f3c9a0', '#3f9ae0', '#f0c040', 2], [800, 1.04, '#c58c62', '#e85a9a', '#4a2a18', 1], [668, 1.1, '#f0b890', '#4fb86a', '#b8bcc8', 0]].forEach(([x, sg, a, b, c1, i]) => { s += C.baigneur(x + dx - av, 1290 - i * 12, sg, a, b, c1, t, i * 1.4); });
      D0(s);
      const bal = t < T('L23%45'), w = sin(t * 9);
      k.set(po(P.stand, vie(t), bal ? { turn: .35, tor: 14, hd: 6, nua: 34 + w * 16, nfa: 34, fua: 52 + w * 16, ffa: 30, face: 'smile' } : { turn: .7, hd: -4, nua: 10, nfa: 20, fua: 120 + sin(t * 10) * 14, ffa: 30, fhand: 'open', face: 'grin', lift: abs(sin(t * 7)) * 14 }), 200, 1300, 1, 1.04, t);
      const [hx, hy] = k.at('hand'); let f = '';
      const ba = bal ? 24 + w * 14 : -6; f += g(hx, hy, .84, -ba, l('M0,-150 V230', OL, 20) + l('M0,-150 V230', '#c98a4a', 9) + p('M-34,216 H34 L58,310 H-58 Z', '#ffd45a', 7) + l('M-26,240 L-36,304 M0,240 V304 M26,240 L36,304', '#c08a1e', 5));
      if (bal) f += [0, 1, 2, 3, 4].map(i => { const a = (t * 1.6 + i / 5) % 1; return c(380 + a * 190 + i * 12, 1280 - sin(a * PI) * 70, 20 * (1 - a * .5), '#e0c8a8', 0, `opacity="${n((1 - a) * 8) / 10}"`); }).join('');
      f += ombre(440, 1306, 130) + chevre({ x: 420, y: 1306, s: .82, t, hx: 128, hy: -236, hd: 4 + sin(t * 5) * 3, oeil: 'malin' });
      const sx = 420 + (128 + 58) * .82, sy = 1306 - 236 * .82 + 38;
      f += g(sx, sy, .95, sin(t * 5) * 4, l('M-38,34 Q0,-40 38,34', OL, 8) + p('M-48,34 H48 L36,120 H-36 Z', '#9fb4c8', 7) + l('M-44,62 H44', '#6d8298', 6) + (t > T('L23%60') ? piece(-16, 30, 18) + piece(16, 28, 18) : ''));
      if (t > T('L23%52')) f += [0, 1, 2].map(i => { const a = ((t - T('L23%52')) * 1.4 + i / 3) % 1; return piece(lerp(sx + 120, sx, a), lerp(sy - 40, sy + 26, a) - sin(a * PI) * 130, 27, max(.2, abs(cos(a * 9)))); }).join('');
      D(f);
    };
  });
  // L24 — le bocal
  plan(24, [[0, 640, 880, 1.2, 0], ['L24%50', 540, 860, 1.04, 0, 'io'], [1, 540, 850, 1.12, -1]], (W, F, svg) => {
    fond(W, svg, [[0, '#ffb24a'], [1, '#d9702a']], .05); fixe(W, interieur(0) + r(90, 420, 260, 240, '#8fd8ff', 12) + p('M96,654 L190,520 L240,580 L280,540 L344,654 Z', '#fff', 6) + l('M220,420 V660 M90,540 H350', OL, 10) + p('M60,400 Q90,560 70,690 L130,690 Q140,520 220,410 Q300,520 310,690 L372,690 Q350,560 380,400 Z', '#e8545a', 8));
    const R1 = FX.g(W); FX.rays(R1, 640, 900, 16, '#fff6b0', .35, 10); const k = G(W), D = vif(W);
    mot(F, 'KLING !', 690, 480, 110, 6, 'L24%50', 1.2, '#7ed957');
    return t => {
      const q = eio(pr(t, 's7', 'L24%50')) * .0 + pr(t, 'L24-0.1', 'L24%60');
      k.set(po(P.stand, vie(t), { turn: .85, tor: 0, hd: -2 + sin(t * 3) * 3, nua: 100 + sin(t * 9) * 4, nfa: 70, fua: 112, ffa: 50, hand: 'open', fhand: 'open', face: 'wow', look: .9 }), 290, 1390, 1, 1.3, t);
      let s = r(-400, 1180, 1900, 60, '#b06a34', 9) + r(-400, 1236, 1900, 1000, '#7a4524', 9), A = C.alea(77, 200);
      s += p('M430,1180 Q400,1180 400,1140 V860 Q400,800 450,780 V740 H770 V780 Q820,800 820,860 V1140 Q820,1180 790,1180 Z', '#dff6ff', 0, 'opacity=".55"');
      for (let i = 0; i < 64; i++) { const lig = floor(i / 8), x = 440 + (i % 8) * 48 + (lig % 2) * 14, y = 1152 - lig * 42, a = clamp(q * 9.4 - lig - (i % 8) * .1); if (a <= 0) continue; const Y = lerp(620, y, a * a); s += A[i] < .7 ? piece(min(790, x), Y, 27, a < 1 ? max(.2, abs(cos(a * 8 + i))) : 1) : C.billet(clamp(x, 470, 750), Y, .82, (A[i + 64] - .5) * 60); }
      s += p('M430,1180 Q400,1180 400,1140 V860 Q400,800 450,780 V740 H770 V780 Q820,800 820,860 V1140 Q820,1180 790,1180 Z', 'none', 10) + r(436, 716, 348, 44, '#eafaff', 9, 16) + l('M438,880 V1080', '#fff', 17, 'opacity=".85"');
      s += chevre({ x: 1030, y: 1450, dir: -1, s: 1.15, t, hx: 128, hy: -300, hd: -14 + sin(t * 4) * 5, oeil: 'surpris', look: .7 });
      const hx = 1030 - (128 + 84) * 1.15, hy = 1450 - 330 * 1.15 + sin(t * 4) * -9; s += piece(hx, hy - 2, 36, max(.35, abs(cos(t * 2.2))));
      D(s);
    };
  });

  // =============================================================================== s8
  // L25 — le nez contre la vitre
  plan(25, [[0, 540, 860, 1.0, 0], ['L25%45', 540, 830, 1.1, 0], [1, 540, 830, 1.13, 1.5]], (W, F, svg) => {
    fond(W, svg, [[0, '#4a2a5a'], [1, '#2c1a40']], .08);
    fixe(W, l('M540,-300 V380', OL, 10) + p('M400,380 Q540,450 680,380 L664,410 Q540,476 416,410 Z', '#8a6a3a', 7) + [[180, 1010], [900, 1010], [560, 960]].map(([x, y], i) => g(x, y, .85, 0, p('M-150,0 Q-160,120 -130,240 L130,240 Q160,120 150,0 Z', '#a894c0', 8) + e(0, 0, 152, 34, '#8f7cab', 8) + l('M-70,-10 V-120 M10,-10 V-120 M-74,-70 H14 M-70,-120 H10', OL, 17) + l('M-70,-10 V-120 M10,-10 V-120 M-74,-70 H14 M-70,-120 H10', '#a4653a', 8))).join('') + l('M60,400 L200,520 M60,460 Q110,480 130,400 M60,520 Q160,530 190,400', '#cbbfe0', 5));
    const k = H(W), D = vif(W); mot(F, 'GRRR !', 250, 1190, 108, -8, 'L25%68', 1.4, '#ff5a3d');
    return t => {
      const a = eio(pr(t, 'L25%50', 'L25%80')), j = a * sin(t * 44) * 5; k.vitre = 1; k.rouge = a;
      buste(k, po(P.stand, { blink: cligne(t), turn: .95, hd: 3 + sin(t * 2) * 2, face: a > .3 ? 'grit' : 'focus', look: a > .3 ? 0 : .9, nua: 0, fua: 0 }), 560 + j, 760, 1, 2.7, t);
      const m = (x, d) => g(x, 1080 + j, [d * 1.5, 1.5], -10, p('M-40,60 Q-66,20 -56,-14 L-66,-70 Q-60,-86 -48,-74 L-34,-24 L-36,-96 Q-26,-112 -16,-96 L-10,-28 L2,-94 Q14,-106 20,-90 L16,-18 L38,-62 Q52,-70 54,-54 L40,10 Q36,44 24,62 Z', '#2a2433', 7) + r(-52, 56, 88, 30, '#fff', 6, 12) + r(-46, 84, 76, 220, C.ROUGE, 6));
      let s = m(250, 1) + m(870, -1) + e(560, 868, 100 + sin(t * 3) * 16, 48 + sin(t * 3) * 8, '#fff', 0, `opacity="${n((.35 + .15 * sin(t * 3)) * 100) / 100}"`);
      // reflet : la file des baigneurs, plus haut sur la pente
      s += `<g opacity=".85">${p('M60,700 L420,480 L420,330 L60,330 Z', '#ffd9a0', 0, 'opacity=".25"')}${l('M70,690 L400,480', '#fff', 12)}` + [0, 1, 2, 3, 4].map(i => { const f = (i + (t * .25) % 1) / 5, x = 90 + f * 300, y = 676 - f * 192; return g(x, y, .24, 0, C.baigneur(0, 0, 1, '#f0b890', ['#4fb86a', '#e85a9a', '#3f9ae0', '#ffd45a', '#7a5ac8'][i], '#4a2a18', t, i)); }).join('') + g(408, 482, .55, 0, p('M-50,0 Q-50,-120 10,-124 Q70,-120 70,0 Z', '#ffb93d', 9)) + '</g>';
      s += `<g opacity=".28">${p('M720,300 L900,300 L560,1300 L380,1300 Z M940,300 L990,300 L650,1300 L600,1300 Z', '#fff', 0)}</g>`;
      s += l('M540,250 V420 M20,250 H1060', 'none', 0) + p('M-400,-400 H1500 V2300 H-400 Z M50,310 V1310 H1030 V310 Z', '#b5402f', 10, 'fill-rule="evenodd"') + p('M20,280 H1060 V1340 H20 Z M58,318 V1302 H1022 V318 Z', '#fff', 8, 'fill-rule="evenodd"');
      if (a > .5) s += vapeur(t, 400, 600, 5, 20, 220, 38, .8, 1.4) + vapeur(t + .3, 720, 600, 5, 20, 220, 38, .8, 1.4);
      D(s);
    };
  });
  // L26 — le calendrier
  plan(26, [[0, 540, 780, 1.0, -2], ['L26%50', 560, 830, 1.0, 0], [1, 600, 840, 1.04, 1]], (W, F, svg) => {
    fond(W, svg, [[0, '#8a5430'], [1, '#5f3820']]); fixe(W, planches(-400, -400, 1900, 2700, 13, '#9a653c', '#6d4326'));
    let s = r(150, 356, 800, 920, '#000', 0, 10, 'opacity=".3"') + r(130, 336, 800, 920, '#fffaf0', 11, 14) + p('M130,500 V350 Q130,336 144,336 H916 Q930,336 930,350 V500 Z', '#e0202c', 11) + txt('MARS', 530, 470, 130, '#fff', `stroke="${OL}" stroke-width="12" paint-order="stroke fill"`) + c(250, 340, 17, OL, 0) + c(810, 340, 17, OL, 0);
    const X = i => 212 + (i % 5) * 159, Y = i => 590 + floor(i / 5) * 176;
    for (let i = 0; i < 20; i++) s += r(X(i) - 68, Y(i) - 74, 136, 150, i === 19 ? '#fff3a0' : '#fff', 6, 10) + txt(i + 1, X(i), Y(i) + 26, 74, '#4a3a5a');
    for (let i = 0; i < 18; i++) s += l(`M${X(i) - 48},${Y(i) - 50} L${X(i) + 48},${Y(i) + 52} M${X(i) + 46},${Y(i) - 52} L${X(i) - 48},${Y(i) + 50}`, '#e0202c', 13);
    fixe(W, s); const D = vif(W), V = FX.rect(F, -10, -10, 1100, 1940, FX.rad(svg, [[0, '#1a0830', 0], [.55, '#1a0830', 0], [1, '#1a0830', .9]], .6, .5, .62));
    return t => {
      const a = pr(t, 'L26%8', 'L26%22'), b = pr(t, 'L26%26', 'L26%40'), x = X(18), y = Y(18); let q = '';
      if (a > 0) q += l(`M${x - 48},${y - 50} L${n(x - 48 + 96 * a)},${n(y - 50 + 102 * a)}`, '#e0202c', 13); if (b > 0) q += l(`M${x + 46},${y - 52} L${n(x + 46 - 94 * b)},${n(y - 52 + 102 * b)}`, '#e0202c', 13);
      const f = eio(pr(t, 'L26%45', 'L26%62')), z = 1 + .07 * sin(t * 9); if (f > 0) q += g(X(19), Y(19), z, 0, `<circle r="98" fill="none" stroke="${OL}" stroke-width="22" stroke-dasharray="${n(616 * f)} 700"/><circle r="98" fill="none" stroke="#ffb81c" stroke-width="12" stroke-dasharray="${n(616 * f)} 700"/>`);
      let px = b > 0 ? x + 46 - 94 * b : x - 48 + 96 * a, py = b > 0 ? y - 52 + 102 * b : y - 50 + 102 * a; if (f > 0) { px = X(19) + cos(f * 6.28) * 98; py = Y(19) + sin(f * 6.28) * 98; } if (f >= 1) { px += 0; py += 10 + sin(t * 4) * 8; }
      q += g(px, py, 1, 0, p('M0,0 L16,-40 L130,-150 L166,-114 L52,-4 Z', '#4fb3ff', 8) + p('M0,0 L16,-40 L52,-4 Z', '#ffe0b0', 6) + p('M0,0 L8,-18 L24,-4 Z', OL, 0)
        + g(150, -40, 1.25, 24, r(70, -62, 600, 134, '#3a9a4b', 9, 20) + p('M84,-52 Q20,-78 -34,-56 Q-84,-46 -80,-20 Q-68,-6 -40,-16 Q-74,6 -58,26 Q-40,34 -18,16 Q-38,46 -12,54 Q30,62 84,56 Z', C.PEAU, 8) + l('M-30,-34 L16,-38 M-20,4 L22,-2', C.PEAUD, 7) + r(66, -68, 34, 146, '#27733a', 8, 12)));
      D(q);
    };
  });
  // L27 — le lit de paille vide
  plan(27, [[0, 420, 820, 1.1, 0], ['L27%50', 440, 840, 1.12, 0], ['L27%64', 620, 940, 1.18, 0, 'io'], [1, 540, 880, 1.02, -1]], (W, F, svg) => {
    fond(W, svg, [[0, '#6a5a9a'], [1, '#3a3060']]); fixe(W, planches(-400, -100, 1900, 1330, 13, '#6f5590', '#503c70') + p('M-400,1220 H1500 V2300 H-400 Z', '#4c3a68', 9) + r(80, 400, 440, 840, '#2f2148', 14) + r(106, 426, 388, 814, '#1b2a6a', 8));
    const N0 = vif(W); FX.rect(W, 460, 760, 660, 640, FX.rad(svg, [[0, '#ffd98a', .75], [1, '#ffd98a', 0]]));
    fixe(W, l('M790,-200 V560', OL, 9) + lanterne(790, 560, 1.1) + p(meches(780, 1215, 220, 66, 34, 24, 13), '#f2c14a', 9) + e(780, 1200, 142, 32, '#c08a1e', 0) + l('M600,1230 l60,-20 M900,1236 l60,-14 M700,1260 l70,-10 M820,1262 l60,-16', '#a87416', 8) + r(666, 1010, 230, 74, '#c98a4a', 8, 10) + txt('CHÈVRE', 781, 1067, 42, '#5a2410') );
    const k = G(W), D = vif(W);
    return t => {
      N0(`<svg x="110" y="430" width="380" height="806" viewBox="0 0 700 1480" preserveAspectRatio="none">${neige(t, 60, 60, 240, 18)}</svg>`);
      const a = eout(pr(t, 's8', 'L27%30')), vu = t > T('L27%52'), ch = t - T('L27%62'), arr = pr(t, 'L27-0.1', 'L27%35');
      k.set(po(arr < 1 ? Toon.cycle(t * 8, .6, 'walk') : P.stand, vie(t), { turn: .5, hd: vu ? 8 : -4 + sin(t * 4) * 3, tor: vu ? 5 : 0, nua: vu ? 14 : 44, nfa: vu ? 10 : 34, fua: vu ? 4 : 30, face: vu ? (t > T('L27%80') ? 'worry' : 'wow') : 'smile', look: .8, hand: vu ? 'open' : 'fist' }), lerp(180, 310, eout(arr)), 1300, 1, 1.38, t);
      const [hx, hy] = k.at('hand'), sol = 1236; let y = hy, ro = sin(t * 4) * 5, x = hx + 6;
      if (ch > 0) { const y0 = hy - 20; y = y0 + 1500 * ch * ch; if (y > sol) { y = sol; ro = min(100, (ch - .3) * 420); x += min(70, (ch - .3) * 260); } }
      let s = g(x, y, 1.15, ro, l('M-44,14 Q0,-50 44,14', OL, 8) + p(meches(0, 12, 54, 26, 16, 16, 3), '#f2c14a', 6) + p('M-54,14 H54 L42,108 H-42 Z', '#9fb4c8', 8) + l('M-50,42 H50', '#6d8298', 7));
      if (ch > .32) s += p(meches(x + 130, 1290, 90, 22, 16, 18, 5), '#f2c14a', 6);
      const q = apres(t, 'L27%54', .3); if (q) { const [ax, ay] = k.at('head'); s += g(ax + 160, ay - 90, rebond(q), sin(t * 6) * 6, txt('?', 0, 40, 170, '#ffd23f', `stroke="${OL}" stroke-width="20" stroke-linejoin="round" paint-order="stroke fill"`, 'Bangers, Anton')); }
      if (vu) s += l(`M${n(560 + sin(t * 3) * 6)},1180 q-16,-34 0,-64 M${n(1000 + sin(t * 3) * 6)},1180 q16,-34 0,-64`, '#ffe9a8', 9);
      D(s);
    };
  });
  // L28 — le mot cloué
  plan(28, [[0, 600, 760, 1.2, 2], ['L28%45', 560, 820, 1.04, 0], [1, 540, 850, 1.12, -2]], (W, F, svg) => {
    fond(W, svg, [[0, '#2a3a86'], [1, '#141d52']]); fixe(W, planches(-300, -200, 1700, 2500, 8, '#4f5a9c', '#36407a') + r(-400, 430, 1900, 70, '#36407a', 9) + r(-400, 1210, 1900, 70, '#36407a', 9));
    const D = vif(W), k = G(W, { skin: '#dcbcae', skinD: '#ae8f98' }), N = vif(F);
    return t => {
      const w = sin(t * 3) * 2.5, gl = eout(pr(t, 'L28%30', 'L28%50'));
      const li = (s, y, a, sz, col) => apres(t, a, .12) ? txt(s, 0, y, sz, col, '', 'Bangers, Anton') : '';
      D(`<g transform="rotate(${n(w)} 640 420)">` + r(414, 414, 500, 470, '#000', 0, 0, 'opacity=".35"') + g(650, 630, 1, 0, p('M-250,-240 L246,-246 L252,170 L190,236 L-244,240 Z', '#fff8e4', 10) + p('M252,170 L190,236 L186,176 Z', '#d8cba8', 7) + li('Ta chèvre', -50, 'L28%36', 116, '#e0202c') + li('est dans', 56, 'L28%58', 104, OL) + li('mon hôtel.', 164, 'L28%74', 104, OL)) + '</g>'
        + '<g transform="translate(0,-34)">' + p(`M644,412 Q700,${n(440 + sin(t * 5) * 8)} 760,${n(420 + sin(t * 5 + 1) * 14)} Q800,${n(404 + sin(t * 5 + 1) * 14)} 846,${n(440 + sin(t * 5 + 2) * 20)} L830,${n(470 + sin(t * 5 + 2) * 20)} Q780,${n(446 + sin(t * 5 + 1) * 14)} 740,${n(462 + sin(t * 5 + 1) * 10)} Q690,470 640,436 Z`, C.ROUGE, 6) + c(640, 420, 24, '#8a94a8', 8) + c(633, 413, 7, '#fff', 0) + '</g>');
      k.gel = 0; buste(k, po(P.stand, { blink: cligne(t), turn: .4, hd: -6 + gl * 4 + (gl > .9 ? sin(t * 40) * .6 : 0), face: gl > .4 ? 'wow' : 'neutral', look: 1, nua: 0, fua: 0 }), 270, 1050, 1, 1.95, t);
      N(neige(t, 50, -260, 330, 9, .8));
    };
  });
  // L29 — le choix : la cabane en haut, l'hôtel en bas
  plan(29, [[0, 400, 640, 2.3, 0], ['L29%28', 420, 660, 2.0, 0], ['L29%55', 760, 960, 1.75, 0, 'io'], ['L29%80', 540, 850, 1.02, 0, 'io'], [1, 530, 850, .98, 0]], (W, F, svg) => {
    fond(W, svg, [[0, '#070d30'], [.6, '#22357e'], [1, '#3c57a8']]); FX.stars(W, 120, 1080, 800, 8, .9); fixe(W, c(860, 470, 110, '#dfe8ff', 0, 'opacity=".2"') + c(860, 470, 70, '#f4f7ff', 7) + c(840, 455, 12, '#c3d0f0', 0) + c(884, 488, 16, '#c3d0f0', 0));
    const M = vif(W), k = G(W), D = vif(W), N = vif(F), V = FX.rect(F, -10, -10, 1100, 1940, FX.rad(svg, [[0, '#02061c', 0], [.55, '#02061c', 0], [1, '#02061c', .9]], .5, .45, .65));
    return t => {
      M(montagne('nuit', { t, cabane: 1, hotel: 1 }));
      k.set(po(P.stand, vie(t), { turn: .4, tor: 4, hd: 10, face: 'worry', look: 1, nua: 78 + sin(t * 9) * 5, nfa: 20 }), 492, 690, 1, .19, t);
      const [hx, hy] = k.at('hand'); D(g(hx + 9, hy + 4, .085, 14 + sin(t * 16) * 16, papier({ t: t * 4, bat: 5 })));
      N(neige(t, 75, -520, 260, 8, .8));
    };
  });
  // L30 — les yeux, puis le noir
  plan(30, [[0, 540, 830, 1.0, 0], ['L30e', 540, 830, 1.16, 0, 'lin'], [1, 540, 830, 1.2, 0]], (W, F, svg) => {
    fond(W, svg, [[0, '#f3b98d'], [1, '#e59a6c']], .05);
    fixe(W, p('M-200,-400 H1300 V520 Q540,420 -200,520 Z', C.JAUNE, 12) + p('M-200,300 Q540,200 1300,300 V540 Q540,440 -200,540 Z', '#ffc400', 12) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => l(`M${-20 + i * 124},${330 - 40 * sin(i / 9 * PI)} v130`, C.JAUNED, 13)).join('') + e(130, 1090, 160, 100, '#ff7f7a', 0, 'opacity=".55"') + e(950, 1090, 160, 100, '#ff7f7a', 0, 'opacity=".55"') + p('M-200,1240 Q200,1100 420,1230 Q540,1180 660,1230 Q880,1100 1300,1240 V2300 H-200 Z', C.ROUX, 12) + l('M60,1290 q30,90 90,130 M940,1290 q-30,90 -90,130 M330,1290 q20,60 60,90 M750,1290 q-20,60 -60,90', C.ROUXD, 14));
    [['g', 290], ['d', 790]].forEach(([i, x]) => { const cp = FX.E('clipPath', { id: 'iris' + i }, svg.defs); FX.E('circle', { cx: x, cy: 830, r: 136 }, cp); });
    const D = vif(W); fixe(W, p('M400,1110 Q400,980 540,970 Q680,980 680,1110 Q640,1180 540,1176 Q440,1180 400,1110 Z', '#f29a78', 12) + e(500, 1040, 32, 18, '#fff', 0, 'opacity=".6"'));
    const noir = FX.rect(F, -10, -10, 1100, 1940, '#05030a'), fi = fixe(F, txt('À SUIVRE…', 540, 850, 150, '#ffd23f', `stroke="${OL}" stroke-width="14" paint-order="stroke fill"`, 'Bangers, Anton'));
    return t => {
      const bl = ((t - T('L30')) % 1.9) / .16, f = bl < 1 && t > T('L30+1') ? sin(bl * PI) : 0, j = sin(t * 37) * 1.5, oeil = (x, i, ref) => {
        const h = 186 * (1 - f);
        return `<g>${e(x, 830, 208, max(6, h), '#fff', 12)}` + (f > .8 ? '' : `<g transform="translate(${n(j)},0)">` + c(x, 830, 142, '#7a4a22', 10) + `<g clip-path="url(#iris${i})">${ref}</g>` + c(x + 92, 752, 17, '#fff', 0) + c(x - 60, 912, 13, '#fff', 0, 'opacity=".8"') + '</g>')
          + p(`M${x - 216},${n(830 - h * .5)} Q${x},${n(830 - h * 1.18)} ${x + 216},${n(830 - h * .5)} L${x + 230},590 H${x - 230} Z`, '#eda878', 0) + l(`M${x - 216},${n(830 - h * .5)} Q${x},${n(830 - h * 1.18)} ${x + 216},${n(830 - h * .5)}`, OL, 17) + '</g>'; };
      const a = rebond(apres(t, 'L30%12', .4)), b = rebond(apres(t, 'L30%35', .4));
      const chv = r(130, 670, 320, 320, '#c8492e', 0) + (a ? g(250, 978, .8 * max(.01, a), 0, chevre({ t, oeil: 'triste', tremble: .6, hx: 100, hy: -236 })) : '');
      const mon = r(630, 670, 320, 320, '#24408f', 0) + (b ? g(790, 990, max(.01, b), 0, p('M-170,20 L-70,-150 L-30,-110 L30,-240 L90,-120 L120,-150 L190,20 Z', '#fff', 8) + p('M30,-240 L90,-120 L120,-150 L190,20 L70,20 L40,-90 Z', '#9fc0ea', 0)) : '');
      const so = sin(t * 2) * 5; D(oeil(290, 'g', chv) + oeil(790, 'd', mon) + p(`M70,${n(610 + so)} Q250,${n(520 + so)} 480,${n(566 + so)} L484,${n(622 + so)} Q270,${n(590 + so)} 84,${n(668 + so)} Z M1010,${n(610 + so)} Q830,${n(520 + so)} 600,${n(566 + so)} L596,${n(622 + so)} Q810,${n(590 + so)} 996,${n(668 + so)} Z`, '#b03f10', 10));
      const n0 = t >= T('L30e+0.35'); noir.style.display = n0 ? '' : 'none'; fi.style.display = t >= T('L30e+0.6') ? '' : 'none';
    };
  });
};

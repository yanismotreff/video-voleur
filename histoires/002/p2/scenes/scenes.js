// La montagne à un euro, partie 2. Un « plan » par phrase (parfois deux), tous calés sur la voix.
window.buildEpisode = (world, S) => {
  const { E, T, ups, eout, eio } = S, C = window.Commun, P = Toon.P;
  const { OL, n, lerp, clamp, p, l, e, c, r, g, txt, halo, alea, meches, Gaspard, Patron, buste, vie, chevre, teteChevre, papier, piece, pluieArgent, feu, buches, neige, vapeur, nuage,
    montagne, hotel, cabane, pin, lanterne, sac, cle, couverture, chevreCouchee, client, tonneau, etoile, ROUGE, ROUGED, POIL, PEAU, ROUX } = C;
  const { sin, cos, PI, abs, max, min, floor } = Math;
  const po = (...a) => Object.assign({}, ...a);
  const pr = (t, a, b) => clamp((t - T(a)) / (T(b) - T(a)));
  const seq = (...k) => Toon.track(k.map(([w, v, q]) => [T(w), v, q]));
  const fond = f => r(-900, -900, 2900, 3900, f, 0);
  const voile = (col, op) => `<rect x="-900" y="-900" width="2900" height="3900" fill="${col}" opacity="${n(op * 100) / 100}"/>`;
  const G = (sc, ...st) => FX.lin(sc.svg, st);

  // un plan : visible dans [a, b), avec sa caméra [[moment (0..1 ou 'L3%40'), cx, cy, zoom, rotation, ease]]
  const plan = (sc, a, b, cam, build) => {
    const A = T(a), B = T(b), root = E('g', {}, sc.cam), W = E('g', {}, root), H = E('g', {}, root), fs = [];
    const q = {
      A, B, W, H,
      couche: (pa = W) => E('g', {}, pa),
      fixe: (s, pa = W) => { const x = E('g', {}, pa); x.innerHTML = s; return x; },
      vif: (f, pa = W) => { const x = E('g', {}, pa); fs.push(t => { x.innerHTML = f(t); }); return x; },
      perso: (K, o, f, pa = W) => { const k = new K(pa, o); fs.push(t => f(k, t)); return k; },
      fais: f => fs.push(f),
    };
    q.gaspard = (f, pa) => q.perso(Gaspard, {}, f, pa); q.patron = (f, pa) => q.perso(Patron, {}, f, pa);
    q.mot = (s, x, y, size, rot, at, until, fill = '#ffd23f', col = '#fff') => {
      const t0 = T(at), t1 = T(until), w = s.length * size * .27 + size * .5, d = fill ? etoile(w, size * .95, 13, s.length + floor(x)) : '';
      q.vif(t => { if (t < t0 || t >= t1) return ''; const k = clamp((t - t0) / .2), z = 1 + (1 - k) * (1 - k) * 1.1 + .02 * sin(t * 9);
        return g(x, y, z, rot + sin(t * 7) * 1.2, (d ? p(d, fill, 9) : '') + `<text y="${n(size * .34)}" text-anchor="middle" font-family="Bangers, Anton, Impact, sans-serif" font-size="${size}" fill="${col}" stroke="${OL}" stroke-width="${n(size * .13)}" stroke-linejoin="round" paint-order="stroke fill" letter-spacing="${n(size * .03)}">${s}</text>`, `opacity="${n(clamp(k * 4) * 10) / 10}"`); }, H);
    };
    sc.svg.style.overflow = sc.div.style.overflow = 'visible';   // pas de bord vide quand l'image tremble
    build(q);
    const tr = Toon.track(cam.map(([w, x, y, z = 1, ro = 0, ez]) => [typeof w === 'string' ? T(w) : A + (B - A) * w, [x, y, z, ro], ez]));
    ups.push(t => {
      const on = t >= A && t < B; root.style.display = on ? '' : 'none'; if (!on) return;
      fs.forEach(f => f(t));
      const [x, y, z, ro] = tr(t);
      W.setAttribute('transform', `translate(540,860) rotate(${n(ro + .25 * sin(t * .9))}) scale(${z.toFixed(4)}) translate(${n(-x + 4 * sin(t * 1.1))},${n(-y + 4 * cos(t * .8))})`);
    });
  };
  const coupe = i => `L${i}-0.12`;                          // on coupe juste avant la phrase
  const secoue = (t, ts, amp = 1, d = .3) => ts.reduce((s, x) => { const u = t - T(x); return u >= 0 && u < d ? s + amp * (1 - u / d) * sin(u * 70) : s; }, 0);

  // ------------------------------------------------------------------ décors
  const etoiles = (k, seed) => { const A = alea(seed, k * 3); let d = ''; for (let i = 0; i < k; i++) d += `M${n(A[i * 3] * 1500 - 200)},${n(A[i * 3 + 1] * 900)} h.1 `; return l(d, '#fff', 6, 'opacity=".85"'); };
  const lune = (x, y, R) => halo(x, y, R * 2.4, '#cfe0ff', .5) + c(x, y, R, '#fff6d0', 7) + c(x - R * .3, y - R * .2, R * .16, '#e6d9a4', 0) + c(x + R * .3, y + R * .3, R * .22, '#e6d9a4', 0);
  const pierres = (y0, y1, joint, h = 118) => { let d = ''; for (let y = y0, j = 0; y < y1; y += h, j++) { d += `M-400,${y} H1500 `; for (let x = -400 + (j % 2) * 105; x < 1500; x += 210) d += `M${x + (j * 37) % 40},${y} v${h} `; } return l(d, joint, 6); };
  const caveau = (mur, joint, sol, solD) => fond(mur) + pierres(-110, 1250, joint) + r(-900, 1250, 2900, 1500, sol, 8) + l('M-400,1330 H1500 M-400,1440 H1500 M-400,1590 H1500 M40,1250 L-120,1700 M380,1250 L330,1700 M720,1250 L780,1700 M1040,1250 L1200,1700', solD, 6);
  const roche = (x, y, s) => g(x, y, s, 0, p('M-210,-250 L-60,-310 L110,-280 L230,-170 L250,40 L170,230 L-20,290 L-190,220 L-260,20 Z', '#8b7f94', 9) + p('M-210,-250 L-60,-310 L-100,-120 L-190,-60 L-150,110 L-190,220 L-260,20 Z', '#5f5570', 0) + p('M110,-280 L230,-170 L250,40 L160,-20 L90,-150 Z', '#a99db3', 0) + l('M-60,-300 L-100,-120 L20,-40 L-30,130 L60,270 M20,-40 L160,-20 L250,40 M-100,-120 L-190,-60', '#463b56', 8));
  // façade du grand hôtel, posé sur le rocher ; porte centrée en dx, seuil y = 1200
  const facade = (o = {}) => {
    const { dx = 540, mur = '#b5402f', joint = '#94301f', bas = '#7c2a22', ouverte = 0, vitre = '#ffd45a', cadre = '#ffe9b0' } = o;
    let b = ''; for (let y = 0, j = 0; y < 1200; y += 52, j++) for (let x = -300 + (j * 83) % 170; x < 1400; x += 260) b += `M${x},${y} h84 `;
    const fen = x => r(x - 105, 560, 210, 320, cadre, 8, 10) + r(x - 84, 582, 168, 276, vitre, 6) + l(`M${x},582 V858 M${x - 84},720 H${x + 84}`, OL, 8) + p(`M${x - 122},884 h244 v26 h-244 Z`, '#fff', 7);
    return fond(mur) + l(b, joint, 9) + r(-900, 1070, 2900, 140, bas, 8) + fen(dx - 430) + fen(dx + 430)
      + p(`M${dx - 190},1200 V760 Q${dx - 190},600 ${dx},596 Q${dx + 190},600 ${dx + 190},760 V1200 Z`, cadre, 9)
      + p(`M${dx - 152},1200 V770 Q${dx - 152},638 ${dx},634 Q${dx + 152},638 ${dx + 152},770 V1200 Z`, ouverte ? '#ffd98a' : '#5a2f1c', 8)
      + (ouverte ? p(`M${dx - 152},1200 V770 Q${dx - 150},700 ${dx - 112},664 L${dx - 100},1240 Z`, '#7a4226', 8) : l(`M${dx},640 V1196 M${dx - 76},664 V1196 M${dx + 76},664 V1196`, '#3f1f12', 7) + c(dx + 112, 930, 15, '#ffc42e', 6))
      + r(dx - 215, 415, 430, 128, cadre, 9, 18) + txt('HÔTEL', dx, 523, 84, '#8c1c1c')
      + r(dx - 250, 1200, 500, 46, '#cfc7d6', 8) + r(dx - 310, 1246, 620, 48, '#b4aabd', 8)
      + p('M-900,1294 L60,1290 L320,1300 L620,1288 L1980,1296 V2800 H-900 Z', '#6d6278', 9) + p('M-900,1294 L60,1290 L320,1300 L620,1288 L1980,1296 V1340 Q900,1330 700,1366 Q420,1330 200,1372 Q-100,1330 -900,1360 Z', '#fff', 8) + l('M120,1420 L200,1560 L150,1700 M640,1440 L560,1590 L640,1760 M960,1420 L900,1560', '#463b56', 9);
  };
  const salon = (mur, ray) => { let d = ''; for (let x = -390; x < 1500; x += 120) d += `M${x},-200 V1000 `; return fond(mur) + l(d, ray, 34) + r(-900, 1000, 2900, 260, '#7a4226', 8) + l('M-300,1040 h1900 M-300,1220 h1900', '#5a2f1c', 7) + r(-900, 1260, 2900, 1500, '#c98a4b', 8) + l('M-400,1350 H1500 M-400,1470 H1500 M-400,1620 H1500', '#9c6530', 6); };
  const porteBois = (x, y, w, h) => { let d = ''; for (let i = 1; i < 5; i++) d += `M${n(x + w * i / 5)},${y + 6} V${y + h - 6} `; return r(x - 28, y - 28, w + 56, h + 30, '#4a4358', 9) + r(x, y, w, h, '#7a4a2a', 9) + l(d, '#4f2d18', 7) + l(`M${x},${y + h * .2} h${w * .8} M${x},${y + h * .8} h${w * .8}`, OL, 40) + l(`M${x + 8},${y + h * .2} h${w * .78} M${x + 8},${y + h * .8} h${w * .78}`, '#8a8f9c', 24); };
  const main1 = (k, pose, x, y, d, s, t) => k.set(po(pose, vie(t)), x, y, d, s, t);

  // =================================================================== s1 : le choix
  {
    const sc = S.scene(world, 's1', 'cut'), nuit = G(sc, [0, '#0c1540'], [.6, '#2b4590'], [1, '#5a78c4']);
    plan(sc, 's1', 'L0%56', [[0, 540, 880, 1.02], [1, 530, 850, 1.12]], q => {
      q.fixe(fond(nuit) + etoiles(70, 31) + lune(890, 470, 70) + p('M-300,1000 L60,640 L260,860 L520,560 L820,900 L1040,720 L1500,1100 V1400 H-300 Z', '#3b4d93', 8));
      q.vif(t => cabane(800, 1120, 2.1, 1, t) + p('M-900,1110 Q300,1060 640,1116 Q900,1090 1980,1130 V2700 H-900 Z', '#a9bff0', 9) + pin(90, 1150, 2, '#1d2856'));
      const av = q.couche();
      const k = q.gaspard((k, t) => { const w = sin(t * 1.9); main1(k, { turn: .95, tor: w * 2.5, hd: w * 9, nua: 62 + w * 9, nfa: 52, fua: 62 - w * 9, ffa: 52, nth: 6, nsh: -4, fth: 6, fsh: -4, face: 'worry', look: -w }, 480, 1310, 1, 1.38, t); });
      q.vif(t => { const [a, b] = k.at('hand'), [x, y] = k.at('fhand'); return g(a + 34, b - 60, .66, -8 + sin(t * 2) * 3, papier({ t, bat: 5 })) + couverture(x + 10, y + 8, 1.15, t); });
      q.vif(t => neige(t, 90, -260, 330, 9), q.H);
    });
    plan(sc, 'L0%56', coupe(1), [[0, 540, 860, 1], [1, 540, 830, 1.14]], q => {
      q.fixe(fond(G(sc, [0, '#1a1140'], [1, '#5b2350'])));
      q.vif(t => { const b = max(0, sin(t * 7)) ** 4; return halo(540, 800, 620 + b * 160, '#ff3d5a', .35 + b * .4); });
      q.gaspard((k, t) => { const w = sin(t * 2.6); buste(k, po({ turn: 1, tor: 0, hd: w * 7, nua: 20, fua: 20, face: t < T('L0%80') ? 'worry' : 'sad', look: -w }, vie(t)), 540, 830, 1, 2.9, t); });
      q.vif(t => { const w = sin(t * 2.6); return g(225 - w * 20, 1080, .95 - w * .08, -12, papier({ t, bat: 6 })) + couverture(865 - w * 20, 990, 1.6 + w * .14, t); });
      q.mot('BOUM', 200, 560, 100, -9, 'L0%62', 'L0%95', '', '#ff5a6e'); q.mot('BOUM', 870, 640, 100, 8, 'L0%74', 'L0%95', '', '#ff5a6e');
      q.vif(t => neige(t, 40, -300, 330, 12), q.H);
    });
    plan(sc, coupe(1), coupe(2), [[0, 540, 800, 1], ['L1%35', 560, 820, 1.08], ['L1%62', 770, 1060, 2.1, -3], [1, 780, 1070, 2.4, -3]], q => {
      let d = ''; for (let y = 0; y < 2000; y += 150) d += `M-400,${y} H1500 `;
      q.fixe(fond('#3a3466') + l(d, '#27224c', 9));
      q.vif(t => { let s = r(150, 390, 780, 860, '#fff7e0', 11, 14) + r(150, 390, 780, 170, '#d8343f', 11, 14) + txt('HIVER', 540, 518, 118, '#fff') + c(320, 392, 17, '#8a8f9c', 7) + c(760, 392, 17, '#8a8f9c', 7);
        const X = i => 180 + (i % 6) * 120, Y = i => 585 + floor(i / 6) * 128;
        for (let i = 0; i < 30; i++) s += r(X(i), Y(i), 120, 128, i === 29 ? '#fffdf2' : '#efe3c2', 5) + (i < 29 ? l(`M${X(i) + 26},${Y(i) + 28} L${X(i) + 94},${Y(i) + 100} M${X(i) + 94},${Y(i) + 28} L${X(i) + 26},${Y(i) + 100}`, '#d8343f', 11) : '');
        const b = 5 * sin(t * 6); return s + voile('#141a4a', .42) + `<path d="M1200,-300 L${780 + b},1097 L${900 + b},1225 L1700,-100 Z" fill="#dfe9ff" opacity=".3"/>` + halo(840, 1161, 170 + b * 3, '#fff4c0', .7) + r(780, 1097, 120, 128, '#fffdf2', 7) + r(772 - b / 2, 1089 - b / 2, 136 + b, 144 + b, 'none', 0, 12, 'stroke="#ffd23f" stroke-width="11"'); });
      q.mot('TIC', 270, 460, 110, -10, 'L1%30', 'L1%55', '#6fc3ff'); q.mot('TAC', 800, 460, 110, 9, 'L1%62', 'L1%98', '#ffd23f');
    });
    plan(sc, coupe(2), coupe(3), [[0, 540, 860, 1.12], [1, 540, 880, 1]], q => {
      q.fixe(fond(G(sc, [0, '#7a4312'], [.55, '#e09a35'], [1, '#8a4c18'])) + p('M-300,-200 H1400 V700 Q1180,560 1080,360 Q820,240 560,290 Q220,230 40,420 Q-60,640 -300,760 Z', '#6b3a14', 9) + p('M200,250 l34,130 l34,-126 Z M760,250 l28,100 l30,-104 Z M920,300 l22,90 l26,-80 Z', '#6b3a14', 7) + p('M-900,1200 Q540,1140 1980,1210 V2700 H-900 Z', '#a8642a', 9));
      q.vif(t => { let d = ''; for (let i = 0; i < 4; i++) d += `M${240 + i * 170 + sin(t * 1.6 + i) * 20},${1345 + i % 2 * 50} q40,-16 80,0 `; return e(560, 1390, 620, 130, '#ffe08a', 9) + l(d, '#fff', 9) + vapeur(t, 540, 1330, 9, 900, 620, 60, .4, .3); });
      q.fixe(p('M250,1290 Q230,1080 380,1060 Q560,1050 580,1160 L590,1290 Z', '#7a4a22', 9));
      q.gaspard((k, t) => main1(k, po(P.sit, { tor: 7 + 2 * sin(t * 1.6), hd: 10, nua: 46, nfa: 40, fua: 40, ffa: 30, face: t < T('L2%50') ? 'smile' : 'grin' }), 400, 1290, 1, 1.32, t));
      q.vif(t => chevre({ x: 730, y: 1300, dir: -1, s: 1.3, t, oeil: 'content', hx: 128, hy: -246, hd: -8 + 3 * sin(t * 1.7), queue: .5 }));
      q.vif(t => { let s = ''; for (let i = 0; i < 3; i++) { const f = (t * .45 + i / 3) % 1; s += g(570 + sin(t * 2 + i * 2) * 40, 700 - f * 260, .6 + f * .6, 0, p('M0,26 C-60,-14 -30,-56 0,-26 C30,-56 60,-14 0,26 Z', '#ff5a6e', 7), `opacity="${n((1 - f) * 10) / 10}"`); } return s; });
      q.fixe(voile('#ffb52e', .16) + `<path fill-rule="evenodd" fill="#fff3cf" opacity=".9" d="M-300,-300 H1400 V2300 H-300 Z M540,150 Q900,120 1010,330 Q1090,600 1030,900 Q1100,1300 1010,1600 Q800,1800 540,1740 Q240,1800 70,1600 Q-20,1300 50,960 Q-20,560 80,320 Q220,120 540,150 Z"/>`, q.H);
    });
    plan(sc, coupe(3), 'L3%50', [[0, 560, 860, 1], [1, 520, 860, 1.08]], q => {
      q.fixe(fond(nuit) + etoiles(50, 8));
      q.vif(t => { let s = ''; for (let i = 0; i < 6; i++) { const x = ((i * 330 - t * 1500) % 1980 + 1980) % 1980 - 400; s += pin(x, 700 + x * .42, 2.2 + i % 2 * .5, '#1d2856'); } return s + p('M-900,560 L1980,1650 V2800 H-900 Z', '#a9bff0', 9); });
      const h = q.couche();
      const k = q.gaspard((k, t) => k.set(po(Toon.cycle(t * 15, 1, 'sprint'), { nua: 52, nfa: 78, fua: 46, ffa: 84, face: 'grit', tor: 12 }), 470, 1190, 1, 1.3, t), h);
      q.vif(t => { const [x, y] = k.at('hand'); return sac(x - 4, y - 20 + sin(t * 30) * 5, 1.25, -8) ; });
      q.fais(t => h.setAttribute('transform', `translate(0,${n(-10 * abs(sin(t * 15)))})`));
      q.vif(t => neige(t, 60, -1900, -500, 9) + nuage(230 + sin(t * 20) * 14, 1190, 70 + 14 * sin(t * 25), 1, '#e6eeff'));
    });
    plan(sc, 'L3%50', 's1e', [[0, 470, 780, 1.75], [1, 680, 1000, 1.45]], q => {
      q.fixe(fond(nuit) + etoiles(70, 12) + lune(860, 480, 50) + montagne('nuit', { hotel: 1, cabane: 1 }));
      const X = t => lerp(430, 715, pr(t, 'L3%50', 's1e')), Y = t => lerp(735, 1085, pr(t, 'L3%50', 's1e'));
      q.vif(t => { let s = ''; for (let i = 1; i < 9; i++) { const u = t - i * .09; if (u > T('L3%50')) s += c(X(u) - 10, Y(u) + 2, 16 - i, '#fff', 4, `opacity="${n(10 - i) / 10}"`); } return s; });
      const k = q.gaspard((k, t) => k.set(po(Toon.cycle(t * 16, 1, 'run'), { nua: 50, nfa: 80, fua: 46, ffa: 80, face: 'grit' }), X(t), Y(t), 1, .36, t));
      q.vif(t => { const [x, y] = k.at('hand'); return sac(x, y - 4, .34, -8); });
      q.vif(t => neige(t, 80, -400, 340, 8), q.H);
    });
  }

  // =================================================================== s2 : le marché
  {
    const sc = S.scene(world, 's2', 'flash');
    plan(sc, 's2', coupe(5), [[0, 540, 830, 1], [1, 560, 800, 1.18]], q => {
      q.fixe(facade({ dx: 560 }) + voile('#141a4a', .34));
      q.vif(t => lanterne(265, 660, 1.15, t) + lanterne(855, 660, 1.15, t));
      const k = q.patron((k, t) => { k.clin = t > T('L4%72') && t < T('L4%92') ? 1 : 0; main1(k, { turn: .45, tor: -9, hd: 6, nua: 56, nfa: 74, fua: -20, ffa: 60, nth: 16, nsh: -10, fth: -6, fsh: 6, face: t < T('L4%45') ? 'smile' : 'grin', look: .6 }, 560, 1262, 1, 1.2, t); });
      q.vif(t => { const [x, y] = k.at('hand'); return cle(x + 6, y - 16, .95, t * 520); });
      q.vif(t => neige(t, 80, -140, 300, 10), q.H);
      q.mot('CLING CLING', 790, 1010, 76, -8, 'L4%48', 'L4%96', '', '#ffd23f');
    });
    plan(sc, coupe(5), coupe(6), [[0, 540, 860, 1], ['L5%50', 540, 870, 1.05], [1, 560, 900, 1.16]], q => {
      q.fixe(fond(G(sc, [0, '#2a0d3a'], [1, '#7a1530'])));
      FX.rays(q.W, 480, 640, 18, '#ff5a3d', .16, 5);
      q.patron((k, t) => { const h = t > T('L5%62') ? abs(sin(t * 16)) * 16 : 0; buste(k, po({ turn: .3, tor: 6, hd: 2, nua: 10, fua: 6, face: t < T('L5%55') ? 'smile' : 'grin', look: .4 }, vie(t)), 400, 650 - h, 1, 3.5, t); });
      q.vif(t => { const a = eout(pr(t, 'L5-0.1', 'L5%22')), k = 1 - .16 * max(0, sin(t * 6)), y = 1130 + (1 - a) * 700; const D = [[-104, -190], [-38, -236], [34, -230], [100, -184]].map(([x, v]) => `M${n(x * .55)},-40 L${n(x * k)},${n(v * k)}`).join(' ') + ' M60,20 L176,-52';
        return g(690, y, 1.25, 8 + 2 * sin(t * 2), l('M10,120 L90,640', OL, 236) + l('M10,120 L90,640', ROUGE, 218) + l('M-90,140 L110,112', OL, 92) + l('M-90,140 L110,112', '#fff', 74) + l(D, OL, 76) + e(0, 14, 118, 106, '#2a2433', 9) + l(D, '#2a2433', 60) + e(0, 14, 108, 96, '#2a2433', 0) + e(4, 22, 70, 58, '#3f3850', 0) + l('M-52,2 Q0,40 58,-4 M-40,54 Q0,30 44,60', '#17111b', 7)); });
      q.mot('HÉ HÉ HÉ !', 700, 400, 104, 7, 'L5%62', 'L5e+0.2', '#b45cff');
    });
    plan(sc, coupe(6), coupe(7), [[0, 540, 860, 1], ['L6%52', 560, 880, 1.1], [1, 600, 880, 1.16]], q => {
      q.fixe(facade({ dx: 980 }) + voile('#1b2160', .26));
      const gg = seq(['L6', { tor: 0, nua: 40, nfa: 74, fua: 36, ffa: 78, face: 'focus' }], ['L6%34', { tor: -6, nua: 46, nfa: 70, fua: 44, ffa: 74, face: 'focus' }], ['L6%52', { tor: 20, nua: 84, nfa: 6, fua: 80, ffa: 10, nth: 26, nsh: -18, face: 'grit' }, 'snap'], ['L6%90', { tor: 0, nua: 8, nfa: 20, face: 'focus' }]);
      const pp = seq(['L6', { nua: 50, nfa: 30, fua: 46, ffa: 30, face: 'grin' }], ['L6%50', { nua: 56, nfa: 40, fua: 52, ffa: 40, face: 'grin' }], ['L6%60', { tor: 34, hd: -20, nua: 52, nfa: 34, fua: 48, ffa: 36, nth: 44, nsh: -74, fth: 30, fsh: -64, face: 'wow' }, 'snap'], ['L6e', { tor: 26, hd: -14, nua: 50, nfa: 48, fua: 48, ffa: 46, nth: 34, nsh: -58, fth: 24, fsh: -50, face: 'worry' }]);
      const a = q.gaspard((k, t) => main1(k, gg(t), 290, 1310, 1, 1.2, t)), b = q.patron((k, t) => main1(k, pp(t), 780, 1310, -1, 1.25, t));
      q.vif(t => { const k = eio(pr(t, 'L6%40', 'L6%54')), [x, y] = a.at('hand'), [u, v] = b.at('hand'); return sac(lerp(x + 20, u - 8, k), lerp(y - 40, v - 50, k), 1.45, lerp(-6, 8, k) + secoue(t, ['L6%54'], 8)); });
      q.vif(t => { const u = t - T('L6%53'); if (u < 0 || u > 1.2) return ''; let s = ''; for (let i = 0; i < 9; i++) { const v = -300 + i * 75; s += piece(560 + i * 9 + v * u * 1.3, 960 - (560 + i % 3 * 150) * u + 1500 * u * u, 27, cos(t * 14 + i)); } return s; });
      q.mot('BLONG !', 540, 425, 104, -6, 'L6%53', 'L6%96');
    });
    S.shake('L6%53', .35, 16);
    plan(sc, coupe(7), 's2e', [[0, 540, 860, 1], ['L7%45', 540, 880, 1.06], [1, 540, 900, 1.32]], q => {
      q.fixe(salon('#a53f4a', '#bb525c') + p('M330,1262 V760 Q330,540 540,536 Q750,540 750,760 V1262 Z', '#d9cbb0', 10) + p('M372,1262 V770 Q372,586 540,580 Q708,586 708,770 V1262 Z', '#0c0a1c', 9)
        + [0, 1, 2, 3, 4].map(i => p(`M${372 + i * 22},${1262 - i * 62} L${708 - i * 22},${1262 - i * 62} L${697 - i * 22},${1214 - i * 62} L${383 + i * 22},${1214 - i * 62} Z`, ['#6d6a8c', '#535074', '#3b385a', '#272444', '#181630'][i], 6)).join('') + lanterne(250, 560, 1, 0));
      q.vif(t => { const f = (t * 1.1) % 1; return p(`M540,${n(600 + f * 520)} q-13,24 0,32 q13,-8 0,-32 Z`, '#8fd3ff', 4) + (f > .85 ? e(540, 1140, 60 * (f - .8) * 5, 12, 'none', 0, 'stroke="#8fd3ff" stroke-width="5"') : ''); });
      q.gaspard((k, t) => main1(k, { turn: .3, tor: 10 + 8 * pr(t, 'L7%40', 'L7%80'), hd: 16, nua: 14, nfa: 40, fua: -8, face: 'worry', look: 1 }, 215, 1310, 1, 1.22, t));
      const pp = seq(['L7', { tor: 0, nua: 10, nfa: 20, face: 'smile' }], ['L7%35', { tor: 26, hd: -8, nua: 74, nfa: 4, fua: -40, ffa: -20, hand: 'open', face: 'grin' }, 'back'], ['L7e', { tor: 30, hd: -10, nua: 80, nfa: 0, fua: -44, ffa: -20, hand: 'open', face: 'grin' }]);
      q.patron((k, t) => main1(k, pp(t), 850, 1310, -1, 1.22, t));
      q.mot('PLOC…', 540, 700, 92, -5, 'L7%72', 's2e', '', '#8fd3ff');
    });
  }

  // =================================================================== s3 : la cave
  {
    const sc = S.scene(world, 's3', 'cut');
    plan(sc, 's3', coupe(9), [[0, 530, 850, 1.02], [1, 550, 850, 1.1]], q => {
      let m = ''; for (let i = 0; i < 9; i++) m += r(-320 + i * 190, 850 + i * 105, 1900, 1500, i % 2 ? '#4c4a78' : '#565486', 8);
      q.fixe(fond('#2c2a55') + pierres(-110, 2000, '#201e42') + `<path d="M-400,-200 L240,-200 L980,1400 L300,1500 Z" fill="#ffd98a" opacity=".2"/>` + m);
      q.gaspard((k, t) => main1(k, { turn: .95, tor: -4 + 2 * sin(t * 3), hd: -8 + 4 * sin(t * 3), nua: 108, nfa: 128, fua: 24, ffa: 30, hand: 'open', nth: 6, nsh: -4, fth: 8, fsh: -10, face: t < T('L8%62') ? 'wow' : 'grin', look: 1 }, 440, 1280, 1, 1.32, t));
      q.vif(t => { let s = ''; for (let i = 0; i < 3; i++) { const f = (t * .9 + i / 3) % 1, R = 60 + f * 330; s += `<path d="M${n(900 - R * .9)},${n(1200 - R * .45)} A${n(R)},${n(R)} 0 0 1 ${n(900 - R * .45)},${n(1200 - R * .9)}" fill="none" stroke="#ffd23f" stroke-width="13" stroke-linecap="round" opacity="${n((1 - f) * 10) / 10}"/>`; } return halo(880, 1180, 130, '#ffd23f', .5) + g(875, 1130, 2, sin(t * 11) * 22, C.cloche(0, 0, 0)) + s; });
      q.mot('GLING…', 800, 780, 100, 8, 'L8%62', 'L8e+0.2', '', '#ffd23f');
    });
    plan(sc, coupe(9), coupe(10), [[0, 560, 900, 1], ['L9%50', 560, 900, 1.06], ['L9%62', 640, 860, 1.32, -2, 'snap'], [1, 640, 860, 1.36, -2]], q => {
      q.fixe(caveau('#1d1b3a', '#14122b', '#2a2748', '#1b1935') + `<path d="M380,-200 L640,-200 L1010,1330 L130,1330 Z" fill="#ffe9a8" opacity=".32"/>` + e(560, 1310, 440, 52, '#ffe9a8', 0, 'opacity=".4"') + tonneau(180, 1310, 1.35));
      const joie = t => t > T('L9%58');
      q.vif(t => { const j = joie(t), h = j ? abs(sin(t * 9)) * 34 : 0; return l(`M250,1130 Q380,${n(1300 - h)} 560,${n(1080 - h)}`, OL, 20) + l(`M250,1130 Q380,${n(1300 - h)} 560,${n(1080 - h)}`, '#c9a35c', 10) + chevre({ x: 510, y: 1310 - h, s: 1.75, t, oeil: j ? 'content' : t < T('L9%35') ? 'triste' : 'surpris', oreille: j ? -6 : 26, bouche: j ? .9 : 0, hd: j ? -10 : 14, hy: j ? -276 : -236, tremble: j ? 0 : .5, queue: j ? 2.4 : .2 }); });
      q.mot('BÊÊÊ !', 370, 480, 124, -7, 'L9%60', 'L9e+0.25', '#ff8fa8');
    });
    plan(sc, coupe(10), coupe(11), [[0, 540, 860, 1], ['L10%45', 520, 860, 1.04], ['L10%62', 535, 840, 1.05, 0, 'snap'], [1, 535, 830, 1.08]], q => {
      let m = ''; for (let i = 0; i < 6; i++) m += r(-400, 800 + i * 80, 720 + i * 62, 1200, i % 2 ? '#454270' : '#504d80', 7);
      q.fixe(caveau('#2a2850', '#1d1b3c', '#37345c', '#24214a') + r(76, 416, 268, 390, '#14122b', 9) + m);
      const ferme = t => eio(pr(t, 'L10%28', 'L10%60'));
      q.vif(t => { const w = 244 * (1 - ferme(t)); return w < 3 ? r(88, 428, 244, 372, '#5a3620', 8) + l('M150,436 V792 M210,436 V792 M270,436 V792', '#3a2112', 6) : r(88, 428, 244, 372, '#5a3620', 8) + r(88, 428, w, 372, '#ffe9a8', 7) + `<path d="M88,428 L${n(88 + w)},428 L${n(300 + w * 3.2)},1420 L150,1420 Z" fill="#ffe9a8" opacity=".34"/>`; });
      q.vif(t => chevre({ x: 845, y: 1310, dir: -1, s: 1, t, oeil: t < T('L10%45') ? 'content' : 'surpris', oreille: 10, tremble: t > T('L10%60') ? .8 : 0 }));
      q.gaspard((k, t) => { const u = t < T('L10%40'); main1(k, u ? po(P.kneel, { tor: 16, hd: 6, nua: 60, nfa: 40 + 14 * sin(t * 13), fua: 56, ffa: 40 - 14 * sin(t * 13), face: 'smile' }) : { tor: -8, hd: -10, nua: 60, nfa: 40, fua: -30, ffa: 30, hand: 'open', fhand: 'open', nth: 14, nsh: -8, face: 'wow' }, 510, 1320, u ? 1 : -1, 1.28, t); });
      q.vif(t => voile('#07061a', .32 * ferme(t)));
      q.mot('CLAC !', 690, 425, 108, 7, 'L10%60', 'L10%84', '#ff5a3d'); q.mot('CLIC', 720, 425, 90, -5, 'L10%87', coupe(11), '#6fc3ff');
    });
    S.shake('L10%60', .4, 20);
    plan(sc, coupe(11), 's3e', [[0, 540, 860, 1], [1, 540, 800, 1.16]], q => {
      q.fixe(fond('#7b2436') + pierres(-110, 1500, '#651a2b', 160) + porteBois(230, 330, 620, 1300));
      const k = q.patron((k, t) => { const h = abs(sin(t * 13)); buste(k, po({ turn: .9, tor: 5 * sin(t * 13), hd: 6 + 6 * sin(t * 6.5), nua: 46, nfa: 110, fua: 14, ffa: 66, face: 'grin', sq: 1 - .02 * h }, { blink: 0 }), 490, 730 + h * 12, 1, 2.05, t); });
      q.vif(t => { const [x, y] = k.at('hand'), [u, v] = k.at('fhand'); return cle(x - 6, y - 24, 1.5, 180 + sin(t * 9) * 14) + sac(u - 24, v + 10, 1.25, sin(t * 13) * 5); });
      q.mot('HI HI HI…', 540, 400, 104, -4, 'L11%30', 's3e', '', '#ffd23f');
    });
  }

  // =================================================================== s4 : la nuit
  {
    const sc = S.scene(world, 's4', 'cut');
    const coups = ['L12%8', 'L12%20', 'L12%32', 'L12%58', 'L12%72'];
    plan(sc, 's4', coupe(13), [[0, 560, 860, 1.12], ['L12%50', 560, 860, 1.12], ['L12%85', 520, 880, 1], [1, 520, 890, .96]], q => {
      q.fixe(caveau('#2a2f63', '#1e2250', '#363c70', '#262b58'));
      const d = q.fixe(porteBois(730, 440, 330, 810)); q.fais(t => d.setAttribute('transform', `translate(${n(secoue(t, coups, 14))},0)`));
      q.vif(t => chevre({ x: 235, y: 1310, s: .98, t, ph: t * 9, amp: t > T('L12%45') && t < T('L12%82') ? .5 : 0, oeil: t > T('L12%84') ? 'triste' : 'malin', hx: 130, hy: -205, hd: 22, oreille: 14 }));
      q.gaspard((k, t) => { const f = max(0, ...coups.map(x => 1 - abs(t - T(x)) / .17)); let o;
        if (t < T('L12%45')) o = { tor: 8 + 8 * f, nua: 62, nfa: 34, fua: 132 - 40 * f, ffa: 40 - 30 * f, face: 'shout', open: .6 + .4 * f };
        else if (t < T('L12%82')) o = { tor: 34 + 6 * f, hd: -12, nua: 76, nfa: 30, fua: 70, ffa: 30, nth: 44, nsh: -34, fth: -30, fsh: -14, face: 'grit', hand: 'open' };
        else o = { tor: 18, hd: 22, nua: 10, nfa: 10, fua: 4, ffa: 10, face: 'sad' };
        main1(k, o, 480, 1310, 1, 1.36, t); });
      q.vif(t => { let s = ''; if (t > T('L12%30')) for (let i = 0; i < 4; i++) { const f = (t * 1.5 + i / 4) % 1; s += p(`M${n(520 - 90 * f - i * 14)},${n(640 - 60 * sin(f * PI) + f * 90)} q-10,20 0,28 q12,-8 0,-28 Z`, '#8fd3ff', 4); } return s; });
      q.vif(t => voile('#07061a', .3 * pr(t, 'L12%82', 'L12e')));
      q.mot('BOUM !', 800, 440, 104, 8, 'L12%20', 'L12%44', '#ff8a3d'); q.mot('BOUM !', 270, 470, 120, -6, 'L12%58', 'L12%82', '#ffd23f');
    });
    ['L12%20', 'L12%58'].forEach(x => S.shake(x, .3, 14));
    const trou = t => eout(pr(t, 'L13%60', 'L13%68'));
    plan(sc, coupe(13), coupe(14), [[0, 520, 900, 1], ['L13%55', 600, 900, 1.12], ['L13%66', 740, 900, 1.4, 2, 'snap'], [1, 750, 900, 1.48, 2]], q => {
      q.fixe(fond('#cdbf9d') + l('M-300,300 q200,-40 400,20 M200,560 q160,30 260,-10 M60,900 l60,90 l-20,80 M480,260 l-40,110 l50,60', '#a99a78', 8) + r(-900, 1250, 2900, 1500, '#4b4870', 8) + l('M-400,1340 H1500 M-400,1470 H1500', '#35325a', 7));
      q.vif(t => { const k = trou(t), g1 = pr(t, 'L13', 'L13%58'); let s = l('M800,820 l40,60 l-20,70 M840,880 l60,30', '#6d6048', 7) + (k ? '' : l(`M${n(770)},${n(850)} l${n(60 * g1)},${n(120 * g1)} M800,840 l${n(60 * g1)},${n(120 * g1)} M740,870 l${n(60 * g1)},${n(120 * g1)}`, '#6d6048', 11));
        if (k) s += p('M690,800 L760,720 L880,730 L950,820 L930,960 L840,1030 L720,980 Z', '#f0e6cb', 9) + `<g transform="translate(820,870) scale(${n(k * 100) / 100})">${roche(0, 0, .4)}</g>`; return s; });
      q.vif(t => { const f = sin(t * 22) * (t < T('L13%60') ? 1 : 0); return chevre({ x: 470, y: 1300, s: 1.65, t, gratte: t < T('L13%62') ? [92 + 20 * f, 24 - 20 * f] : null, oeil: t < T('L13%62') ? 'malin' : 'surpris', look: 1, hx: 118, hy: -270, hd: t < T('L13%62') ? 8 : -4, queue: 1.6 }); });
      q.vif(t => { const u = t - T('L13%60'); let s = ''; for (let i = 0; i < 7; i++) { const w = u >= 0 ? u - i * .03 : ((t * 2.2 + i / 7) % 1) * .5, b = u >= 0 ? 1.5 : .45; if (u >= 0 && w < 0) continue; const y = min(1290 - i * 4, 860 + 1500 * w * w); s += g(800 + (i - 3) * 60 * min(w, .5) * 2, y, b, y > 1280 ? i * 40 : t * 300 + i * 50, p('M-18,-14 L16,-18 L22,10 L-8,18 Z', '#f0e6cb', 6)); } if (u > 0 && u < .8) s += `<g opacity="${n((.8 - u) * 10) / 10}">${nuage(800, 1240, 90 + u * 120, 1.3, '#efe6cf')}</g>`; return s; });
      q.fixe(voile('#1b2160', .2));
      q.mot('GRATT GRATT', 330, 480, 88, -7, 'L13%12', 'L13%56', '#6fc3ff'); q.mot('CRAC !', 330, 470, 150, 6, 'L13%60', 'L13%96', '#ffd23f');
    });
    plan(sc, coupe(14), coupe(15), [[0, 540, 860, 1], ['L14%45', 520, 860, 1.06], ['L14%70', 540, 830, 1.14], [1, 545, 820, 1.2]], q => {
      q.fixe(caveau('#232a5e', '#1a204d', '#2e3568', '#20264f') + r(70, 350, 260, 170, '#cfe0ff', 11, 8) + l('M135,350 V520 M200,350 V520 M265,350 V520', OL, 15) + `<path d="M80,515 L320,515 L800,1330 L330,1330 Z" fill="#dfe9ff" opacity=".28"/>` + p('M720,560 Q860,520 1000,560 V1250 H760 Q700,900 720,560 Z', '#cdbf9d', 9) + roche(900, 850, .52));
      const lit = seq(['L14', { nua: 10, nfa: 20, fua: 78, ffa: 10 }], ['L14%36', { nua: 14, nfa: 30, fua: 82, ffa: 6 }], ['L14%55', { nua: 44, nfa: 86, fua: 82, ffa: 6, hd: 8 }, 'back'], ['L14e', { nua: 46, nfa: 88, fua: 82, ffa: 6, hd: 6 }]);
      const k = q.gaspard((k, t) => main1(k, po(lit(t), { turn: .3, fhand: 'open', face: t < T('L14%55') ? 'focus' : t < T('L14%74') ? 'neutral' : 'wow', look: t < T('L14%40') ? 1 : -.2 + .8 * sin(t * 5) }), 520, 1320, 1, 1.42, t));
      q.vif(t => { if (t < T('L14%34')) return ''; const [x, y] = k.at('hand'), o = eout(pr(t, 'L14%34', 'L14%52')); return halo(x, y + 60, 230, '#e8f0ff', .35) + g(x - 10, y + 110, [.72 * max(.1, o), .72], -5 + sin(t * 2) * 2, papier({ t, bat: 4 })); });
      q.vif(t => { const A = alea(77, 60); let s = ''; for (let i = 0; i < 20; i++) { const f = (t * .08 + A[i]) % 1; s += c(180 + f * 430 + A[i + 20] * 120, 520 + f * 760, 4 + A[i + 40] * 4, '#fff', 0, 'opacity=".55"'); } return s; });
      q.mot('?', 780, 470, 170, 8, 'L14%8', 'L14%36', '#6fc3ff'); q.mot('OH !', 250, 680, 116, -6, 'L14%76', 'L14e+0.25', '#ffd23f');
    });
    plan(sc, coupe(15), 's4e', [[0, 540, 860, 1], [1, 540, 850, 1.14]], q => {
      q.fixe(fond('#05040d'));
      q.vif(t => { const ou = (a, o) => { const b = ((t + o) % 2.1) < .12 ? .08 : 1; return max(.02, eout(pr(t, a, a + '+0.2')) * b); };
        const A = ou('L15%4', 0), B = ou('L15%32', .9), m = eout(pr(t, 'L15%58', 'L15%80')), lk = t < T('L15%45') ? 0 : sin(t * 1.6) * 12;
        let s = halo(540, 860, 640, '#26306e', .5);
        for (const x of [270, 480]) s += g(x, 720, [1, A], 0, e(0, 0, 76, 92, '#fff', 0) + c(12 + lk, 8, 40, OL, 0) + c(26 + lk, -8, 13, '#fff', 0)) + l(`M${x - 62},${n(600 - m * 26 + (x < 300 ? 8 : 0))} Q${x},${n(566 - m * 44)} ${x + 62},${n(600 - m * 26)}`, '#a8451a', 24);
        for (const x of [750, 890]) s += g(x, 860, [1, B], 0, e(0, 0, 52, 60, '#fff', 0) + c(4, 4, 38, '#f2a51e', 0) + r(-24, -8, 56, 24, OL, 0, 12) + c(20, -12, 9, '#fff', 0));
        if (m > .01) { const w = 175 * m, h = 120 * m; s += p(`M${n(375 - w)},930 Q375,${n(930 + h * .5)} ${n(375 + w)},930 Q${n(375 + w * .8)},${n(930 + h * 1.9)} 375,${n(930 + h * 1.95)} Q${n(375 - w * .8)},${n(930 + h * 1.9)} ${n(375 - w)},930 Z`, '#fff', 0) + l([-.6, -.3, 0, .3, .6].map(u => `M${n(375 + u * w)},${n(930 + h * (.36 - abs(u) * .2))} V${n(930 + h * (1.85 - abs(u) * .45))}`).join(' '), '#9aa3c8', 6); }
        const u = t - T('L15%82'); if (u > 0 && u < .6) { const z = sin(u / .6 * PI) * 60; s += p(`M500,${930 - z} L${500 + z * .22},${930 - z * .22} L${500 + z},930 L${500 + z * .22},${930 + z * .22} L500,${930 + z} L${500 - z * .22},${930 + z * .22} L${500 - z},930 L${500 - z * .22},${930 - z * .22} Z`, '#ffd23f', 0); }
        return s; });
    });
  }

  // =================================================================== s5 : le matin
  {
    const sc = S.scene(world, 's5', 'flash');
    plan(sc, 's5', coupe(17), [[0, 540, 860, 1.1], ['L16%25', 540, 860, 1.1], ['L16%50', 540, 850, 1, 0, 'out'], [1, 540, 830, 1.12]], q => {
      const ouv = t => eio(pr(t, 'L16%18', 'L16%42'));
      q.fixe(caveau('#38355f', '#292650', '#45416e', '#312d58') + r(200, 380, 680, 880, '#1d1a38', 10));
      q.fixe(r(230, 410, 620, 850, '#fff2b8', 8)); FX.rays(q.fixe(''), 540, 800, 16, '#ffd23f', .3, 8, 330);
      q.vif(t => client(330, 1250, 1.12, 0, { t, mode: t > T('L16%62') ? 'oh' : 'neutre' }) + client(750, 1250, 1.12, 1, { t, mode: t > T('L16%62') ? 'oh' : 'neutre' }) + client(440, 1230, 1.22, 4, { t }) + client(650, 1230, 1.24, 3, { t }));
      const pp = seq(['s5', { turn: .9, nua: 30, nfa: 40, fua: 30, ffa: 40, face: 'grin' }], ['L16%50', { turn: .9, nua: 30, nfa: 40, fua: 30, ffa: 40, face: 'grin' }], ['L16%64', { turn: .9, tor: -4, hd: -8, nua: 62, nfa: 100, fua: 128, ffa: 26, face: 'grin' }, 'back'], ['L16e', { turn: .9, tor: -4, hd: -8, nua: 62, nfa: 100, fua: 134, ffa: 20, face: 'grin' }]);
      const k = q.patron((k, t) => main1(k, pp(t), 540, 1262, 1, 1.3, t));
      q.vif(t => { const [x, y] = k.at('fhand'); return cle(x, y - 10, .85, 180 + sin(t * 6) * 16); });
      q.vif(t => { const w = 310 * (1 - ouv(t)); return w < 4 ? '' : r(230, 410, w, 850, '#7a4a2a', 9) + r(850 - w, 410, w, 850, '#7a4a2a', 9) + l(`M${n(230 + w / 2)},420 V1250 M${n(850 - w / 2)},420 V1250`, '#4f2d18', 7); });
      q.vif(t => { const o = ouv(t); let s = `<path d="M${n(540 - 310 * o)},1260 L${n(540 + 310 * o)},1260 L${n(540 + 760 * o)},2000 L${n(540 - 760 * o)},2000 Z" fill="#fff2b8" opacity=".5"/>` + voile('#07061a', .35 * (1 - o));
        for (let i = 0; i < 2; i++) { const u = t - T('L16%45') - i * .3; if (u > 0) { const x = 150 + u * 330 - i * 40, y = 385 + i * 40 + sin(u * 5) * 22, w = sin(t * 18 + i) * 26; s += g(x, y, 1.1, -8, e(0, 0, 30, 20, i ? '#ff8a3d' : '#4fb3ff', 6) + c(28, -12, 15, i ? '#ff8a3d' : '#4fb3ff', 6) + p('M40,-14 l18,5 l-17,6 Z', '#ffd23f', 4) + p(`M-10,-6 Q0,${n(-20 - w)} -26,${n(-34 - w)} Q-34,-10 -10,-6 Z`, '#fff', 5) + c(32, -15, 3, OL, 0)); } } return s; });
      q.mot('TADAM !', 540, 1130, 118, -4, 'L16%64', 'L16e+0.2', '#ff5a3d');
    });
    plan(sc, coupe(17), coupe(18), [[0, 540, 860, 1], ['L17%50', 540, 850, 1.06, -2], [1, 540, 830, 1.16, 2]], q => {
      q.fixe(fond(G(sc, [0, '#ffb02e'], [1, '#e8343d']))); FX.rays(q.W, 540, 1500, 22, '#fff2b8', .35, 9);
      const pp = seq(['L17', { nua: 60, nfa: 60, fua: 60, ffa: 60 }], ['L17%14', { nua: 146, nfa: 26, fua: 146, ffa: 26 }, 'back'], ['L17%58', { nua: 142, nfa: 34, fua: 142, ffa: 34 }], ['L17%72', { nua: 78, nfa: 150, fua: 78, ffa: 150 }, 'snap'], ['L17e', { nua: 78, nfa: 146, fua: 78, ffa: 146 }]);
      q.patron((k, t) => buste(k, po(pp(t), { turn: 1, tor: 3 * sin(t * 8), hd: -6 + 4 * sin(t * 8), face: 'shout', open: .6 + .6 * abs(sin(t * 11)) }), 540, 745 + 8 * sin(t * 16), 1, 2.65, t));
      ['L17%66', 'L17%76', 'L17%86'].forEach((a, i) => q.mot('À MOI !', [540, 260, 820][i], [1130, 450, 430][i], [140, 96, 78][i], -5 + i * 6, a, coupe(18), i ? '' : '#ffd23f', i ? '#ffe9a8' : '#fff'));
    });
    S.shake('L17%66', .4, 16);
    plan(sc, coupe(18), coupe(19), [[0, 540, 860, 1], ['L18%50', 530, 870, 1.05], [1, 560, 880, 1.2]], q => {
      q.fixe(caveau('#8a86b8', '#726ea2', '#a39fc8', '#8783b2') + `<path d="M900,-200 L1700,-200 L1500,2800 L-900,2800 Z" fill="#fff2b8" opacity=".4"/>`);
      const pp = seq(['L18', { nua: 14, nfa: 60, face: 'smile' }], ['L18%40', { nua: 20, nfa: 70, face: 'smile' }], ['L18%60', { tor: 6, nua: 74, nfa: 12, face: 'smile' }, 'back'], ['L18e', { tor: 6, nua: 76, nfa: 10, face: 'grin' }]);
      const k = q.gaspard((k, t) => main1(k, po(pp(t), { turn: .42, look: .6 }), 330, 1310, 1, 1.42, t));
      q.vif(t => { const [x, y] = k.at('head'); return l(`M${n(x - 46)},${n(y + 70)} l-34,20 M${n(x - 10)},${n(y + 120)} l14,38 M${n(x + 30)},${n(y + 96)} l36,16 M${n(x - 60)},${n(y + 40)} l-28,-6 M${n(x + 6)},${n(y + 80)} l-20,30`, OL, 13) + l(`M${n(x - 46)},${n(y + 70)} l-34,20 M${n(x - 10)},${n(y + 120)} l14,38 M${n(x + 30)},${n(y + 96)} l36,16 M${n(x - 60)},${n(y + 40)} l-28,-6 M${n(x + 6)},${n(y + 80)} l-20,30`, '#ffdf5a', 7); });
      q.vif(t => { const [x, y] = k.at('hand'); return g(x + 34, y + 40, .78, 4 + sin(t * 2) * 3, papier({ t, bat: 5 })); });
      q.vif(t => chevre({ x: 830, y: 1330, dir: -1, s: 1.05, t, oeil: t < T('L18%55') ? 'malin' : 'content', hd: 4 * sin(t * 2), queue: 1.4 }));
      q.vif(t => { const X = u => 730 + 200 * sin(u * 1.5), Y = u => 500 + 80 * sin(u * 3.1 + 1); let d = `M${n(X(t))},${n(Y(t))}`; for (let i = 1; i < 14; i++) d += ` L${n(X(t - i * .045))},${n(Y(t - i * .045))}`; return l(d, OL, 5, 'stroke-dasharray="4 16"') + e(X(t) - 9, Y(t) - 14, 13, 8 + 5 * sin(t * 90), '#fff', 4) + e(X(t) + 9, Y(t) - 14, 13, 8 - 5 * sin(t * 90), '#fff', 4) + e(X(t), Y(t), 15, 12, '#3a3550', 5); });
      q.mot('BZZZ…', 780, 420, 84, 6, 'L18%8', 'L18%50', '', '#e6e2ff');
    });
    plan(sc, coupe(19), coupe(20), [[0, 540, 860, 1], ['L19%40', 540, 860, 1.03], [1, 540, 870, 1.14]], q => {
      q.fixe(fond('#f08a4b') + `<g opacity=".5">${pierres(-110, 2000, '#d9713a', 150)}</g>`);
      q.vif(t => client(120, 1330, 1.7, 2, { t, mode: 'neutre' }) + client(960, 1330, 1.7, 5, { t, dir: -1, mode: 'neutre' }));
      q.patron((k, t) => buste(k, po({ turn: .75, tor: 2, hd: 10 + 3 * sin(t * 4), nua: 24, nfa: 40, fua: 24, ffa: 40, face: t < T('L19%70') ? 'smile' : 'grin', look: -1 + 2 * ((t * .7) % 1) }, vie(t)), 540, 610 + 5 * sin(t * 5), 1, 2.3, t));
      const X = t => lerp(-116, 122, clamp(pr(t, 'L19%28', 'L19%92') * 2 % 1.0001)), Y = t => pr(t, 'L19%28', 'L19%92') < .5 ? -34 : 6;
      q.vif(t => { const a = pr(t, 'L19%28', 'L19%92'); const hl = a > 0 ? `<g opacity=".55">${r(-120, -54, a < .5 ? X(t) + 120 : 242, 36, '#ffd500', 0, 8)}${a >= .5 ? r(-120, -14, X(t) + 120, 36, '#ffd500', 0, 8) : ''}</g>` : '';
        return g(520, 1085, 1.6, -2 + sin(t * 1.7) * 1.5, papier({ t, bat: 3 }) + hl + g(X(t), Y(t) + 24, .62, -24, l('M60,170 L120,400', OL, 150) + l('M60,170 L120,400', ROUGE, 134) + l('M20,150 L104,128', OL, 78) + l('M20,150 L104,128', '#fff', 62) + e(26, 92, 58, 54, '#2a2433', 9) + l('M0,14 L22,80', OL, 48) + l('M0,14 L22,80', '#2a2433', 34)));
      });
    });
    plan(sc, coupe(20), 's5e', [[0, 540, 830, 1], ['L20%30', 540, 830, 1.04], [1, 540, 830, 1.22, -3]], q => {
      const bg = q.fixe(fond('#f08a4b')); q.vif(t => voile('#3d5bb0', pr(t, 'L20%25', 'L20%60')));
      FX.speed(q.W, 540, 800, 520, 1500, 46, '#fff', 'L20%35', 's5e', 26);
      q.patron((k, t) => { const w = pr(t, 'L20%28', 'L20%68'); k.blanc = w; k.chute = clamp(pr(t, 'L20%50', 'L20%72') * 1.0) + .12 * secoue(t, ['L20%72'], 1, .5); buste(k, po({ turn: .85, hd: 0, tor: 0, face: w < .2 ? 'grin' : 'wow', look: w < .2 ? .3 : .5 * sin(t * 40) }), 540 + (w > .5 ? 4 * sin(t * 60) : 0), 800, 1, 5, t); });
      q.vif(t => { const f = pr(t, 'L20%55', 's5e'); if (!f) return ''; return g(735, 640 + 330 * f * f, 2.1, 0, p('M0,-30 Q26,8 0,26 Q-26,8 0,-30 Z', '#8fd3ff', 5) + l('M-6,6 q0,8 6,10', '#fff', 5)) + g(345, 610 + 240 * f, 1.4, 0, p('M0,-30 Q26,8 0,26 Q-26,8 0,-30 Z', '#8fd3ff', 5)); });
    });
  }

  // =================================================================== s6 : le secret
  {
    const sc = S.scene(world, 's6', 'zoom');
    plan(sc, 's6', coupe(22), [[0, 540, 860, 1], ['L21%42', 540, 860, 1.05], ['L21%55', 520, 850, 1.05, -2, 'snap'], [1, 520, 860, 1.09]], q => {
      const u = t => t - T('L21%45');
      q.fixe(fond('#d9cba6') + r(-900, 1250, 2900, 1500, '#8783b2', 8) + l('M-400,1350 H1500 M-400,1480 H1500', '#6b6798', 7) + p('M390,440 L560,370 L830,390 L1000,500 L1040,900 L960,1180 L640,1220 L420,1130 L360,780 Z', '#f6eed6', 9) + roche(700, 790, 1.18));
      q.vif(t => { const k = u(t), d = 'M390,440 L560,370 L830,390 L1000,500 L1040,900 L960,1180 L640,1220 L420,1130 L360,780 Z'; if (k > .9) return ''; const s = k < 0 ? pr(t, 'L21', 'L21%45') : 1;
        return `<g transform="translate(${n(k > 0 ? -60 * k : 0)},${n(k > 0 ? 1500 * k * k : 0)}) rotate(${n(k > 0 ? -38 * k : -s * 2 + sin(t * 40) * s)} 420 1200)">${p(d, '#e6d9b4', 10) + l('M620,400 L590,560 L690,680 L640,860 L720,1000 M690,680 L860,720', '#6d6048', 5 + 7 * s)}</g>`; });
      const pp = seq(['s6', { tor: 14, nua: 84, nfa: 6, fua: 80, ffa: 10, nth: 24, nsh: -14, face: 'grit' }], ['L21%42', { tor: -14, nua: 84, nfa: 6, fua: 84, ffa: 8, nth: 30, nsh: -40, face: 'grit' }], ['L21%56', { tor: -6, hd: -4, nua: 100, nfa: 0, fua: -20, ffa: 60, hand: 'open', face: 'grin' }, 'back'], ['s6e', { tor: -4, nua: 104, nfa: 0, fua: -20, ffa: 60, hand: 'open', face: 'grin' }]);
      q.gaspard((k, t) => main1(k, pp(t), 215, 1310, 1, 1.36, t));
      q.vif(t => { const o = u(t) > .1 ? 'oh' : 'neutre'; return [[540, 0], [705, 1], [865, 2]].map(([x, i]) => client(x, 1390 + (i === 1 ? 24 : 0), 1.02, i, { t, mode: o, dir: -1 })).join(''); });
      q.vif(t => { const k = u(t) - .45; return k > 0 && k < 1 ? `<g opacity="${n((1 - k) * 10) / 10}">${nuage(480, 1200, 130 + k * 130, 1.6, '#f3ecd8')}</g>` : ''; });
      q.mot('CRAAAC !', 690, 430, 108, -5, 'L21%45', 'L21%80', '#ffd23f'); q.mot('OOOH !', 760, 420, 112, 6, 'L21%84', coupe(22), '#6fc3ff');
    });
    S.shake('L21%45', .5, 24);
    // vue en coupe : une seule montagne, la cabane en haut, l'hôtel en bas
    const MT = 'M-500,1420 L-60,1120 L60,1020 L170,830 L250,730 L310,580 L370,474 L490,474 L560,560 L640,700 L672,1010 L978,1010 L1020,1130 L1500,1420 V2800 H-500 Z';
    const vue = t => fond('#bfe6f5') + c(130, 470, 62, '#ffd23f', 8) + p(MT, '#8d6fc0', 12) + cabane(430, 478, .58, 1, t) + hotel(825, 1012, .8, 1, t)
      + r(690, 1016, 270, 142, '#ffe3a0', 8) + l('M700,1050 h34 M720,1090 h40 M700,1130 h26 M930,1060 h22 M905,1110 h40', '#8d6fc0', 9) + r(690, 1148, 270, 14, '#6c4fa0', 0);
    plan(sc, coupe(22), coupe(23), [[0, 825, 1080, 4.2], ['L22%8', 825, 1080, 4.2], ['L22%50', 540, 880, 1, 0, 'io'], [1, 540, 880, 1.04]], q => {
      q.vif(vue);
      q.vif(t => { const k = pr(t, 'L22%42', 'L22%90'); return k ? `<path d="M-60,1120 L60,1020 L170,830 L250,730 L310,580 L370,474 L490,474 L560,560 L640,700 L672,1010 L978,1010 L1020,1130 L1180,1240" fill="none" stroke="#ffd23f" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="${n(k * 100)} 200"/>` : ''; });
      q.vif(t => { const k = eout(pr(t, 'L22%55', 'L22%80')), y = 570 + 620 * k; return k ? l(`M420,570 V${n(y)}`, OL, 34) + p(`M364,${n(y - 14)} L420,${n(y + 58)} L476,${n(y - 14)} Z`, '#fff', 10) + l(`M420,570 V${n(y)}`, '#fff', 18) : ''; });
      q.mot('EN HAUT', 700, 400, 84, 3, 'L22%45', coupe(23), '', '#fff'); q.mot('EN BAS', 660, 1240, 84, -2, 'L22%76', coupe(23), '', '#ffd23f');
    });
    plan(sc, coupe(23), coupe(24), [[0, 540, 880, 1.04], ['L23%28', 825, 1050, 3.1, 0, 'io'], [1, 825, 1045, 3.3]], q => {
      q.vif(vue);
      q.vif(t => chevreCouchee(850, 1150, .36, t, { hd: 18 }));
      q.gaspard((k, t) => k.set({ turn: .4, tor: -14, hd: 24 + 3 * sin(t * 2), nua: 30, nfa: 40, fua: 34, ffa: 40, nth: 84, nsh: 4, fth: 80, fsh: 6, face: 'smile', blink: 1, sq: 1 + .02 * sin(t * 2) }, 752, 1152, 1, .27, t));
      q.vif(t => { let s = ''; for (let i = 0; i < 3; i++) { const f = (t * .5 + i / 3) % 1; s += g(500 + f * 150, 700 - f * 170, .6 + f * .8, 8, txt('Z', 0, 0, 90, '#fff', `stroke="${OL}" stroke-width="10" paint-order="stroke fill"`), `opacity="${n(sin(f * PI) * 10) / 10}"`); } return t > T('L23%28') ? s : ''; }, q.H);
      q.vif(t => { const k = clamp((t - T('L23%68')) / .25); if (!k) return ''; const z = 1 + sin(k * PI) * .4; return g(790, 500, z * k, sin(t * 3) * 3, c(0, 0, 135, '#fff', 11) + c(0, 0, 113, '#2fbf5a', 8) + l('M-56,4 L-16,46 L62,-46', OL, 48) + l('M-56,4 L-16,46 L62,-46', '#fff', 30)); }, q.H);
    });
    plan(sc, coupe(24), 's6e', [[0, 540, 860, 1.04], ['L24%50', 540, 870, 1], ['L24%60', 550, 880, 1.07], [1, 555, 880, 1.1]], q => {
      q.fixe(fond(G(sc, [0, '#ff8a3d'], [1, '#ffd23f']))); FX.rays(q.W, 430, 700, 20, '#fff', .3, 12);
      q.vif(t => r(-900, 1200, 2900, 1600, '#c98a4b', 9) + `<g opacity="${n((.5 + .4 * sin(t * 8)) * pr(t, 'L24%45', 'L24%60') * 10) / 10}">${r(-900, 1204, 2900, 1600, '#ffe14a', 0)}</g>` + l('M-400,1310 H1500 M-400,1450 H1500', '#9c6530', 7));
      q.vif(t => [[80, 0], [250, 1], [610, 2], [760, 4], [1000, 3]].map(([x, i]) => client(x, 1215, 1.1, i, { t, mode: 'bravo' })).join(''));
      const saut = t => 34 * abs(sin(t * 6));
      q.vif(t => chevre({ x: 330, y: 790 - saut(t), s: .88, t, pattes: 'saut', oeil: 'content', bouche: .5 + .5 * sin(t * 9), rot: 4 * sin(t * 6), queue: 2.4 }));
      q.gaspard((k, t) => k.set(po(P.celebrate, { nua: 158, nfa: 14, fua: 158, ffa: 14, hand: 'open', fhand: 'open', lift: saut(t), hd: -4 }), 340, 1320, 1, 1, t));
      q.patron((k, t) => { const h = t > T('L24%50'); k.blanc = h ? .8 : 0; main1(k, h ? { turn: .5, tor: 22, hd: 26, nua: 50, nfa: 60, fua: 40, ffa: 60, hand: 'open', fhand: 'open', nth: 22 + 14 * sin(t * 14), nsh: -30, fth: 10 - 14 * sin(t * 14), fsh: -20, face: 'wow' } : { turn: .5, nua: 10, fua: 0, face: 'worry' }, 830, 1330, -1, 1.18, t); });
      FX.confetti(q.couche(q.H), 'L24', 's6e', ['#ffd23f', '#e8343d', '#4fb3ff', '#fff', '#3ccf6e'], 90);
      q.mot('BRAVO !', 760, 440, 104, 6, 'L24%12', 'L24%60', '#3ccf6e');
    });
  }

  // =================================================================== s7 : la chute de l'hôtel
  {
    const sc = S.scene(world, 's7', 'cut');
    plan(sc, 's7', coupe(26), [[0, 540, 860, 1.05], ['L25%55', 540, 870, 1], [1, 580, 870, 1.16]], q => {
      q.fixe(salon('#4d8f8a', '#5fa49e'));
      q.vif(t => [[90, 3], [300, 0], [540, 1], [770, 5], [990, 4]].map(([x, i]) => client(x, 1240, 1.42, i, { t, mode: t > T('L25%84') && i !== 1 ? 'bravo' : 'fache', dir: x > 540 ? -1 : 1 })).join('') + voile('#123a44', .2));
      const pp = seq(['s7', { tor: 12, hd: 26, nua: 26, nfa: 60, fua: 24, ffa: 60, face: 'sad' }], ['L25%48', { tor: 14, hd: 28, nua: 30, nfa: 60, fua: 28, ffa: 60, face: 'sad' }], ['L25%72', { tor: 24, hd: 22, nua: 66, nfa: 12, fua: 62, ffa: 14, face: 'sad' }], ['s7+3.6', { tor: 18, hd: 30, nua: 4, nfa: 8, fua: 0, ffa: 8, face: 'sad' }]);
      const gg = seq(['s7', { nua: 10, nfa: 20, face: 'focus' }], ['L25%50', { nua: 56, nfa: 20, fua: 52, ffa: 24, hand: 'open', face: 'neutral' }], ['L25%74', { nua: 50, nfa: 50, fua: 46, ffa: 52, face: 'smile' }], ['L25e', { tor: -6, nua: 46, nfa: 76, fua: 42, ffa: 78, face: 'grin' }]);
      const b = q.patron((k, t) => main1(k, pp(t), 290, 1320, 1, 1.32, t)), a = q.gaspard((k, t) => main1(k, gg(t), 800, 1320, -1, 1.36, t));
      q.vif(t => { const k = eio(pr(t, 'L25%60', 'L25%74')), [x, y] = b.at('hand'), [u, v] = a.at('hand'); return sac(lerp(x + 6, u + 6, k), lerp(y - 20, v - 36, k) - 60 * sin(k * PI), 1.35, 5 * sin(t * 3)); });
      q.mot('CLING !', 370, 435, 100, -5, 'L25%74', coupe(26), '#ffd23f');
    });
    plan(sc, coupe(26), coupe(27), [[0, 540, 860, 1], ['L26%55', 540, 860, 1], [1, 540, 860, 1.34]], q => {
      q.fixe(facade({ dx: 540, vitre: '#9fd4f0' }));
      q.patron((k, t) => { const w = t < T('L26%50'); main1(k, w ? { turn: .9, tor: 0, nua: 100, nfa: 30 + 20 * sin(t * 9), fua: 100, ffa: 30 - 20 * sin(t * 9), hand: 'open', fhand: 'open', face: 'worry' } : { turn: .9, tor: 8, hd: 20, nua: 4, nfa: 6, fua: 4, ffa: 6, face: 'sad' }, 540, 1204, 1, 1.12, t); });
      q.vif(t => { const u = t - T('L26-0.1'); return [[380, -1, 0, 1.45], [160, -1, 2, 1.55], [700, 1, 1, 1.5], [930, 1, 3, 1.45], [560, -1, 4, 1.6]].map(([x, d, i, s]) => client(x + d * u * (i === 4 ? 360 : 240), 1390 + i * 8, s, i, { t, mode: 'nez', marche: 1, dir: d })).join(''); });
      q.vif(t => { const u = t - T('L26%50'); if (u < 0) return ''; const x = -60 + u * 640; return l(`M${n(x - 200)},700 q90,-50 180,0 t180,0 M${n(x - 380)},1010 q90,-40 180,0 t160,0`, '#fff', 11, 'opacity=".8"') + g(x, 900 + 90 * sin(u * 5), 1.3, u * 400, p('M0,-26 Q30,0 0,30 Q-30,0 0,-26 Z', '#e8a13a', 5)); }, q.H);
      q.mot('PFFF !', 220, 650, 92, -7, 'L26%14', 'L26%46', '#ff8fa8');
    });
    plan(sc, coupe(27), 's7e', [[0, 540, 860, 1], ['L27%50', 540, 870, 1.06], ['L27%80', 540, 890, 1.1, 0, 'io'], [1, 540, 895, 1.14]], q => {
      q.fixe(fond('#6a4630') + l('M-300,300 H1400 M-300,480 H1400 M-300,660 H1400 M-300,840 H1400 M-300,1020 H1400', '#50321f', 8) + r(400, 420, 280, 250, '#9fd4f0', 11, 8) + l('M540,420 V670 M400,545 H680', OL, 9) + p('M404,640 Q470,600 540,632 Q610,600 676,640 V666 H404 Z', '#fff', 5));
      const gg = seq(['L27', { nua: 30, nfa: 60, fua: 20, ffa: 60, face: 'smile' }], ['L27%60', { tor: 4, nua: 40, nfa: 74, fua: 20, ffa: 60, face: 'smile' }], ['L27%80', { tor: 16, nua: 60, nfa: 16, fua: 20, ffa: 60, face: 'grin' }], ['s7e', { tor: 10, nua: 54, nfa: 24, fua: 20, ffa: 60, face: 'grin' }]);
      const pp = seq(['L27', { nua: 20, nfa: 70, fua: 20, ffa: 60, hd: 16, face: 'sad' }], ['L27%30', { nua: 24, nfa: 80, fua: 20, ffa: 60, hd: 20, face: 'sad' }], ['L27%52', { tor: 14, nua: 62, nfa: 14, fua: 20, ffa: 60, hd: 14, face: 'sad' }], ['s7e', { tor: 10, nua: 56, nfa: 20, fua: 20, ffa: 60, hd: 24, face: 'sad' }]);
      const a = q.gaspard((k, t) => main1(k, gg(t), 215, 1400, 1, 1.4, t)), b = q.patron((k, t) => main1(k, pp(t), 865, 1400, -1, 1.4, t));
      q.vif(t => p('M110,1080 L970,1080 L1040,1190 L40,1190 Z', '#c98a4b', 10) + r(40, 1190, 1000, 60, '#9c6530', 10) + r(100, 1250, 80, 800, '#7a4a2a', 9) + r(900, 1250, 80, 800, '#7a4a2a', 9) + l('M180,1120 H860 M140,1158 H640', '#a86d33', 6));
      q.vif(t => { const [x, y] = b.at('hand'), [u, v] = a.at('hand'), k = eio(pr(t, 'L27%50', 'L27%62')); let s = k < 1 ? cle(lerp(x, 420, k), lerp(y, 1120, k), 1.05, lerp(10, 80, k)) : cle(420, 1120, 1.05, 80);
        const m = pr(t, 'L27%70', 'L27%80'), j = t > T('L27%80'); s += j ? g(585, 1118, 1, 0, halo(0, 0, 150, '#ffe14a', .7) + e(0, 14, 58, 32, '#b37c00', 7) + g(0, 0, [1, .56], 0, piece(0, 0, 58))) : t > T('L27%40') ? piece(lerp(u + 14, 585, m), lerp(v - 34, 1110, m) - 130 * sin(m * PI), 50, m ? cos(t * 20) : 1) : ''; return s; });
      q.mot('CLING !', 545, 800, 84, -5, 'L27%80', 's7e', '#ffd23f');
    });
  }

  // =================================================================== s8 : un an plus tard
  {
    const sc = S.scene(world, 's8', 'flash'), ciel = G(sc, [0, '#3fa9f5'], [.7, '#c5ecff']);
    const bassin = (x, y, w, h, t) => { let d = ''; for (let i = 0; i < 5; i++) d += `M${n(x - w * .7 + i * w * .32 + sin(t * 1.7 + i) * 12)},${n(y - h * .3 + (i % 3) * h * .34)} q${n(w * .06)},${n(-h * .12)} ${n(w * .12)},0 `; return e(x, y + h * .12, w * 1.06, h * 1.12, '#8b7f94', 9) + e(x, y, w * .97, h * .92, '#2ec4d6', 8) + l(d, '#c9fbff', 7); };
    const tete = (x, y, s, i, t) => { const [pe, , ch] = [['#f2c6a0', 0, '#5a3420'], ['#8f5a3a', 0, '#1f1512'], ['#f5d0b0', 0, '#e8c14a'], ['#c98f63', 0, '#2a1a14']][i % 4], b = sin(t * 4 + i * 2) * 5, a = sin(t * 9 + i) * 14;
      return g(x, y + b, s, 0, l(`M40,20 Q86,0 ${n(84 + a)},-64`, OL, 32) + l(`M40,20 Q86,0 ${n(84 + a)},-64`, pe, 20) + p('M-62,34 Q-56,-4 0,-6 Q56,-4 62,34 Z', pe, 7) + c(0, -44, 44, pe, 7) + p('M-45,-46 Q-48,-94 0,-94 Q48,-94 45,-46 Q20,-70 -45,-46 Z', ch, 6) + l('M-24,-40 q8,-12 16,0 M8,-40 q8,-12 16,0', OL, 5) + p('M-18,-24 Q0,-20 18,-24 Q12,-4 0,-4 Q-12,-4 -18,-24 Z', '#7d1f2c', 4) + e(0, 38, 78, 14, '#2ec4d6', 0) + l('M-74,34 q74,18 148,0', '#c9fbff', 7)); };
    plan(sc, 's8', coupe(29), [[0, 700, 960, 1.55], ['L28%40', 560, 880, 1.04, 0, 'io'], [1, 540, 880, 1]], q => {
      q.fixe(fond(ciel) + c(900, 420, 60, '#ffd23f', 8)); q.vif(t => nuage(180 + t * 6 % 60, 430, 60, 1.5) + montagne('jour', { hotel: 0, cabane: 0, gai: 1, t }));
      q.vif(t => bassin(300, 930, 120, 34, t) + vapeur(t, 300, 910, 5, 160, 170, 22, .7) + tete(270, 925, .5, 1, t) + tete(340, 932, .5, 2, t));
      q.vif(t => { const u = t - T('L28%30'), v = T('L28%55') - T('L28%30'), k = u / v; let s = bassin(500, 1270, 470, 105, t) + tete(210, 1255, 1.15, 0, t) + tete(790, 1265, 1.2, 1, t) + tete(620, 1215, .9, 2, t);
        if (k > 0 && k < 1) s += g(lerp(120, 430, k), lerp(1080, 1240, k) - 330 * sin(k * PI), 1.1, k * 400, c(0, 0, 58, '#e0ad84', 7) + p('M-40,-40 Q0,-76 40,-40 Q0,-24 -40,-40 Z', '#5a3420', 6) + l('M-22,30 Q-50,52 -58,18 M22,30 Q50,52 58,18', '#e0ad84', 20) + c(0, 34, 26, '#e8343d', 6) + l('M-22,-6 q8,-10 16,0 M8,-6 q8,-10 16,0', OL, 5));
        const w = u - v; if (w > 0 && w < .8) for (let i = 0; i < 12; i++) { const a = -PI * (i + .5) / 12, y = 1240 + sin(a) * 700 * w + 1000 * w * w; if (y < 1290) s += e(430 + cos(a) * 420 * w, y, 15, 21, '#7fe6f2', 5); }
        if (w > .3) s += tete(430, 1290, 1.2, 3, t); return s + vapeur(t, 500, 1230, 8, 800, 420, 46, .5, .3); });
      q.mot('SPLASH !', 340, 770, 104, -6, 'L28%55', coupe(29), '#4fb3ff');
    });
    plan(sc, coupe(29), coupe(30), [[0, 540, 860, 1.25, -8], [1, 540, 870, 1, 6]], q => {
      q.fixe(fond('#2ec4d6') + p('M-900,-900 H1980 V260 Q1500,120 1160,150 Q900,80 640,130 Q300,70 60,170 Q-60,400 -20,700 Q-90,1100 -10,1500 Q60,1800 300,1850 Q800,1910 1100,1800 Q1160,1300 1110,900 Q1190,500 1160,150 L1980,260 V2800 H-900 Z', '#eef6ff', 10));
      q.vif(t => { let s = ''; for (let i = 0; i < 4; i++) { const f = (t * .35 + i / 4) % 1; s += `<ellipse cx="540" cy="900" rx="${n(260 + f * 330)}" ry="${n(380 + f * 360)}" fill="none" stroke="#c9fbff" stroke-width="11" opacity="${n((1 - f) * 10) / 10}"/>`; } return s; });
      const h = q.couche(); q.fais(t => h.setAttribute('transform', `rotate(${n(-9 + 5 * sin(t * 1.2))} 540 900) translate(0,${n(10 * sin(t * 2))})`));
      q.gaspard((k, t) => main1(k, { turn: 1, tor: 0, hd: 4 * sin(t * 2), nua: 98 + 12 * sin(t * 2.4), nfa: 12, fua: 98 + 12 * sin(t * 2.4), ffa: 12, hand: 'open', fhand: 'open', nth: 15 + 5 * sin(t * 5), nsh: -6, fth: 15 - 5 * sin(t * 5), fsh: -6, face: 'grin' }, 540, 1290, 1, 1.32, t), h);
      q.vif(t => { const o = 6 * sin(t * 3); return `<g opacity=".5">${e(225, 865 + o, 105, 34, '#2ec4d6', 0)}${e(855, 865 - o, 105, 34, '#2ec4d6', 0)}${e(470, 1255, 96, 60, '#2ec4d6', 0)}${e(612, 1255, 96, 60, '#2ec4d6', 0)}</g>`; }, h);
      FX.confetti(q.couche(q.H), 'L29-0.12', 'L30-0.12', ['#ffd23f', '#ffb000', '#fff2b0', '#ffe14a'], 110, 0, 1080, 300);
      q.vif(t => pluieArgent(t, t - T('L29%10'), 14, 44), q.H);
      q.mot('CLING !', 770, 1130, 94, 8, 'L29%45', 'L29e+0.1', '#ff5a3d');
    });
    plan(sc, coupe(30), 's8e', [[0, 540, 860, 1], ['L30%45', 540, 870, 1.06], [1, 500, 880, 1.24]], q => {
      q.fixe(facade({ dx: 760, mur: '#ffb62e', joint: '#e89a12', bas: '#ff6f91', ouverte: 1 }) + voile('#1b2160', .42) + p('M608,1200 V770 Q608,638 760,634 Q912,638 912,770 V1200 Z', '#ffdf94', 8) + `<path d="M612,1200 L908,1200 L700,2800 L-2300,2800 Z" fill="#ffd98a" opacity=".4"/>` + halo(760, 930, 420, '#ffc84a', .45));
      const MOI = { skin: '#c99268', skinD: '#a06f49', hair: '#4a3426', top: 'shirt', shirt: '#6d6a7c', shirtD: '#4d4a5a', legs: 'pants', pants: '#4a4038', shoe: '#5a4a40', shoeD: '#3d322b', num: null, cap: '#8a4b5c', capD: '#6d3948' };
      const mm = seq(['L30', { tor: 14, hd: 14, nua: 34, nfa: 116, fua: 30, ffa: 120, face: 'sad' }], ['L30%50', { tor: 10, hd: 4, nua: 40, nfa: 100, fua: 36, ffa: 104, face: 'worry' }], ['L30%68', { tor: 4, nua: 58, nfa: 34, fua: 54, ffa: 38, hand: 'open', face: 'smile' }], ['s8e', { tor: 2, nua: 44, nfa: 74, fua: 40, ffa: 76, hd: 8, face: 'grin' }]);
      const b = q.perso(Toon, MOI, (k, t) => main1(k, mm(t), 270 + (t < T('L30%50') ? 3 * sin(t * 50) : 0), 1310, 1, 1.32, t));
      q.vif(t => { const [x, y] = b.at('neck'); return l(`M${n(x - 40)},${n(y + 4)} Q${n(x)},${n(y + 26)} ${n(x + 44)},${n(y + 2)} M${n(x - 30)},${n(y + 14)} L${n(x - 56 + 6 * sin(t * 3))},${n(y + 120)}`, OL, 42) + l(`M${n(x - 40)},${n(y + 4)} Q${n(x)},${n(y + 26)} ${n(x + 44)},${n(y + 2)} M${n(x - 30)},${n(y + 14)} L${n(x - 56 + 6 * sin(t * 3))},${n(y + 120)}`, '#4f9ed8', 28); });
      const gg = seq(['L30', { nua: 30, nfa: 70, fua: 28, ffa: 72, face: 'smile' }], ['L30%36', { nua: 34, nfa: 70, fua: 30, ffa: 72, face: 'smile' }], ['L30%60', { tor: 12, nua: 70, nfa: 12, fua: 66, ffa: 14, hand: 'open', fhand: 'open', face: 'smile' }], ['s8e', { tor: 6, nua: 30, nfa: 40, fua: 20, ffa: 40, face: 'grin' }]);
      const a = q.gaspard((k, t) => main1(k, gg(t), 770, 1262, -1, 1.3, t));
      q.vif(t => { const k = eio(pr(t, 'L30%58', 'L30%70')), [x, y] = a.at('hand'), [u, v] = b.at('hand'), X = lerp(x - 10, u + 14, k), Y = lerp(y - 26, v - 26, k); return vapeur(t, X, Y - 20, 5, 60, 150, 20, .8, .5) + g(X, Y, 1.1, 0, p('M-62,-14 Q-56,48 0,50 Q56,48 62,-14 Z', '#e8343d', 8) + e(0, -14, 62, 17, '#ffb347', 7) + l('M-40,16 Q0,34 40,16', '#fff', 7)); });
      q.vif(t => neige(t, 100, -120, 260, 10), q.H);
    });
  }

  // =================================================================== s9 : la dernière image
  {
    const sc = S.scene(world, 's9', 'cut');
    const pile = (x, y, k, t, w = 120, fall = -1) => { let s = ''; for (let i = 0; i < k; i++) if (i !== fall) { const o = sin(t * 2.2 + i * .12) * i * .7 + sin(i * 2.3) * 7; s += e(x + o, y - i * 25, w, 25, i % 5 === 2 ? '#bfe3f5' : '#fff', 6) + e(x + o, y - i * 25 - 4, w * .62, 11, '#dfe6f2', 0); } return s; };
    plan(sc, 's9', coupe(32), [[0, 560, 860, 1.12], ['L31%45', 540, 860, 1], [1, 560, 860, 1.1]], q => {
      let d = ''; for (let i = 0; i < 14; i++) d += `M-400,${i * 100} H1500 M${-300 + i * 130},-200 V1100 `;
      q.fixe(fond('#8fd0c0') + l(d, '#74b8a8', 7) + r(60, 400, 330, 26, '#7a4a2a', 7) + [110, 200, 290].map((x, i) => p(`M${x - 34},342 h68 l-8,56 h-52 Z`, ['#e8343d', '#ffd23f', '#4fb3ff'][i], 6)).join(''));
      const k = q.perso(Patron, { tablier: 1, shirt: '#b9c8e6', shirtD: '#8fa2c8' }, (k, t) => { const f = sin(t * 9); [k.nArm, k.fArm].forEach(a => { a.h.setAttribute('fill', '#ffd23f'); a.hT.setAttribute('fill', '#ffd23f'); }); main1(k, { turn: .6, tor: 8, hd: 8 + 3 * sin(t * 2), nua: 40 + 8 * f, nfa: 62 + 12 * f, fua: 44, ffa: 60, face: t > T('L31%62') && t < T('L31%85') ? 'wow' : 'sad', look: t > T('L31%62') ? 1 : 0 }, 560, 1400, 1, 1.6, t); });
      q.vif(t => { const [x, y] = k.at('hand'); return g(x + 26, y - 20, 1, 12 * sin(t * 9), c(0, 0, 72, '#fff', 8) + c(0, 0, 44, '#dfe6f2', 5)) + g(x, y, 1, 0, c(-8, 14, 24, '#ffd23f', 6)); });
      q.vif(t => { let s = r(-900, 1130, 2900, 90, '#e9e4d6', 10) + r(-900, 1220, 2900, 1500, '#c98a4b', 9) + l('M120,1260 V1900 M480,1260 V1900 M840,1260 V1900', '#9c6530', 9); const A = alea(5, 60); for (let i = 0; i < 16; i++) s += c(400 + i * 24, 1128 - A[i] * 40 + 6 * sin(t * 3 + i), 24 + A[i + 20] * 18, '#fff', 5); for (let i = 0; i < 6; i++) { const f = (t * .3 + A[i + 40]) % 1; s += c(420 + A[i] * 360 + 20 * sin(t * 2 + i), 1080 - f * 420, 12 + A[i + 10] * 12, '#e6fbff', 4, `opacity="${n((1 - f) * 10) / 10}"`); } return s; });
      q.vif(t => pile(190, 1190, 27, t, 135) + pile(900, 1200, t > T('L31%46') ? 21 : 22, t, 128));
      q.vif(t => { const u = t - T('L31%46'), v = T('L31%62') - T('L31%46'); if (u < 0) return ''; if (u < v) { const f = u / v; return g(lerp(900, 690, f), lerp(650, 1180, f * f), 1, -260 * f, e(0, 0, 125, 28, '#fff', 7)); } const w = u - v; if (w > .7) return ''; let s = ''; for (let i = 0; i < 8; i++) s += g(690 + (i - 3.5) * 170 * w, 1170 - (520 + i % 3 * 120) * w + 1500 * w * w, 1.3, i * 50 + w * 500, p('M-26,-14 L20,-22 L26,16 Z', '#fff', 6)); return s; });
      q.mot('CRAC !', 830, 430, 94, 6, 'L31%62', 'L31e+0.1', '#ff5a3d');
    });
    S.shake('L31%62', .3, 12);
    plan(sc, coupe(32), 's9e', [[0, 540, 860, 1], ['L32%50', 550, 880, 1.06], ['L32%85', 570, 960, 1.17, 0, 'io'], ['s9e', 580, 970, 1.23]], q => {
      q.fixe(fond('#6b3440') + l('M-300,360 H1400 M-300,560 H1400 M-300,760 H1400 M-300,960 H1400', '#57283a', 9) + r(-900, 1120, 2900, 1600, '#8a4f33', 9) + l('M-400,1230 H1500 M-400,1360 H1500 M-400,1500 H1500', '#6b3a25', 7)
        + r(470, 470, 560, 670, '#9a90a6', 10) + l('M470,600 H560 M470,760 H560 M470,920 H560 M940,680 H1030 M940,840 H1030 M940,1000 H1030', '#6d6278', 7) + p('M560,1140 V760 Q560,620 750,616 Q940,620 940,760 V1140 Z', '#241019', 9) + r(430, 420, 640, 62, '#7a4a2a', 9, 8));
      q.vif(t => halo(750, 1000, 420 + 16 * sin(t * 12), '#ff9a3d', .5) + g(750, 1130, 1, 0, feu(t, 250, 330) + buches));
      q.fixe(p('M60,1290 Q60,1240 190,1236 L310,1240 L330,1300 L300,1420 H90 Z', '#7a4a2a', 9));
      const k = q.gaspard((k, t) => main1(k, po(P.sit, { tor: 20, hd: 10, nua: 52 + 9 * sin(t * 2.2), nfa: 6 - 6 * sin(t * 2.2), fua: 20, ffa: 60, hand: 'open', face: 'smile' }), 215, 1400, 1, 1.35, t));
      const bras = q.couche();
      q.vif(t => p('M230,1290 Q300,1220 520,1232 Q800,1210 960,1262 Q1030,1310 950,1350 Q700,1400 460,1376 Q250,1380 230,1290 Z', ROUGE, 9) + p('M270,1320 Q500,1370 940,1330 Q700,1396 460,1372 Q310,1372 270,1320 Z', ROUGED, 0) + g(925, 1290, 1, 20, p(meches(0, 0, 90, 40, 15, 14, 8), '#fff', 7)) + [420, 540, 660].map(x => c(x, 1352, 12, '#ffc83a', 5)).join(''), bras);
      q.vif(t => { const o = t > T('L32%74'), w = t > T('L32%86') && t < T('L32e+0.55'); return chevreCouchee(600, 1320, 1.6, t, { oeil: o ? 'malin' : 'ferme', clin: o && (w || t < T('L32%86')) ? 1 : 0, hd: o ? 4 : 14, tinte: w ? 22 * sin(t * 18) : 0, look: .3 }); }, bras);
      // la main qui caresse passe devant la chèvre
      q.vif(t => { const [x, y] = k.at('hand'), [u, v] = k.at('elbow'); return l(`M${n(u)},${n(v)} L${n(x)},${n(y)}`, OL, 70) + l(`M${n(u)},${n(v)} L${n(x)},${n(y)}`, '#3a9a4b', 54) + e(x + 12, y + 8, 40, 26, PEAU, 8, `transform="rotate(20 ${n(x)} ${n(y)})"`); });
      q.vif(t => { let s = ''; if (t < T('L32%72')) for (let i = 0; i < 3; i++) { const f = (t * .5 + i / 3) % 1; s += g(860 + f * 70, 1080 - f * 300, .6 + f * .7, 8, txt('Z', 0, 0, 90, '#fff', `stroke="${OL}" stroke-width="10" paint-order="stroke fill"`), `opacity="${n(sin(f * PI) * 10) / 10}"`); } return s; });
      q.fixe(voile('#ff8a3d', .08));
    });
  }
};

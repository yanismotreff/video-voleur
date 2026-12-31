// « Le frigo qui rend riche », partie 2. Chaque plan = un groupe visible dans [a, b), avec sa caméra. Tout dépend du temps seulement.
window.buildEpisode = (world, S) => {
  const { T } = S, { OL, E, n, cl, lerp, out, io, ressort, h, P, L, O, B, G, mot, boum, rayons, halo, glace, billet, piece, louche, coeur, etincelle, nuage } = C;
  const TP = Toon.P, pose = (...p) => Object.assign({}, ...p), TAU = Math.PI * 2;
  const pr = (t, a, b) => cl((t - T(a)) / (T(b) - T(a)));
  const FIN = S.TL.total + 1;
  const plan = (sc, a, b, cam, build) => {
    sc.svg.style.overflow = sc.div.style.overflow = 'visible';                   // pas de bord noir pendant les secousses
    const g = E('g', {}, sc.svg), w = E('g', {}, g), e = E('g', {}, g), A = T(a), Z = T(b), f = build(w, e);
    const c = Toon.track(cam.map(k => [T(k[0]), [k[1], k[2], k[3] || 1, k[4] || 0], k[5]]));
    S.ups.push(t => { const on = t >= A && t < Z; g.style.display = on ? '' : 'none'; if (!on) return;
      const [cx, cy, z, r] = c(t); w.setAttribute('transform', `translate(540,860) rotate(${n(r)}) scale(${z.toFixed(4)}) translate(${n(-cx)},${n(-cy)})`); f(t, t - A); });
  };
  const couche = p => { const g = E('g', {}, p); let v = null; return s => { if (s !== v) g.innerHTML = v = s; }; };
  const fond = (p, s) => couche(p)(s);
  // mot de bruitage, étoile qui claque puis disparaît
  const bruit = (t, a, b, txt, taille, x, y, r = -6, f = '#ffd23f') => { const A = T(a), Z = T(b), dm = txt.length * taille * .235 + taille * .8; x = cl(x, 30 + dm, 1050 - dm); y = Math.max(y, 316 + taille * .95); return t < A || t >= Z ? '' : G(boum(txt, taille, f), x, y, ressort((t - A) / .3) * (1 + .03 * Math.sin(t * 23)), r); };
  const eclats = (t, x, y, nb, v = 900, gr = 900, g0 = 0) => { let s = ''; for (let i = 0; i < nb; i++) { const a = h(i + g0) * TAU, d = v * (.45 + h(i + 20 + g0) * .8) * (1 - Math.exp(-2.2 * t)) / 1.6; s += C.eclat(x + Math.cos(a) * d, y + Math.sin(a) * d * .9 + gr * t * t * .5, .6 + h(i + 5 + g0) * .8, h(i + 9) * 360 + t * 200 * (h(i) - .5)); } return s; };
  const pluie = (t, nb, f, x0 = -40, x1 = 1120, y0 = 250, y1 = 1700, v = 900) => { let s = ''; for (let i = 0; i < nb; i++) { const u = (t * v * (.7 + h(i + 3) * .6) / (y1 - y0) + h(i)) % 1; s += f(x0 + (x1 - x0) * h(i + 40) + 24 * Math.sin(t * 3 + i), y0 + (y1 - y0) * u, i, t); } return s; };
  const tourne = (x, y, i, t) => piece(x, y, .9 + h(i) * .4, 0, Math.cos(t * 9 + i));
  const voix = t => Canard.voix(S, t);
  const applaudit = t => 78 + 26 * Math.sin(t * 22);

  // ================================================================ s1 : l'accroche
  {
    const sc = S.scene(world, 's1', 'cut');
    plan(sc, 0, 'L1-.12', [[0, 540, 880, 1.02], [.8, 540, 870, 1, 0], [1.0, 570, 930, 1.14, -3, 'snap'], ['L1-.12', 580, 935, 1.2, -2, 'lin']], (w, e) => {
      fond(w, C.cuisine({ fenetre: null, evier: false }));
      const r = couche(w), fr = new C.Frigo(w), dv = couche(w), gus = new C.Gus(w), pg = new C.Pingouin(w), ca = new Canard(w), dd = couche(w), m = couche(e);
      return t => {
        const k = cl((t + .22) / .9), sol = t > .68, reb = sol ? Math.exp(-(t - .68) * 6) * Math.cos((t - .68) * 22) : 0;
        r(rayons(560, 860, '#fff', 18, t, .55) + halo(480, 1000, 520, '#e9fbff', .95));
        fr.set({ x: 390, y: 1290, s: 1.3, ouvert: 122 + 10 * Math.exp(-3 * t) * Math.sin(t * 30), face: 'choc', regard: [1, .4], tremble: 12 * Math.exp(-1.2 * t) + 2, t, dedans: C.halo(0, -200, 200, '#fff', 1) + C.flocon(-70, -270, .7, t * 60) + C.flocon(60, -120, .8, -t * 60) });
        gus.set(pose(TP.stand, { turn: 1, v: t < 1.3 ? 'crie' : 'choc', open: 1, look: [1, -.3], tor: -4, nua: 88, nfa: 88, fua: 100, ffa: 60, hand: 'open', fhand: 'open', lift: 40 * Math.max(0, Math.sin(t * 9)) * (t < 1 ? 1 : .3) }), 200, 1300, 1, .92, t);
        dv(eclats(t + .3, 470, 1010, 20, 1000, 500) + eclats(t + .25, 560, 1000, 9, 1500, 900, 60) +louche(210 + 80 * t, 660 - 420 * t + 1000 * t * t, .8, 30 + t * 500));
        pg.set({ x: lerp(510, 640, out(k)), y: sol ? 1262 : lerp(1190, 1262, k) - 300 * 4 * k * (1 - k) * .8, s: 1.2, rot: sol ? 0 : lerp(16, -6, k), t, face: t < 1 ? 'joie' : 'fier', parle: t < 1 ? 1 : 0, bras: [sol ? 60 : 120, 160 + 10 * Math.sin(t * 14)], boule: 0, sq: sol ? 1 - .22 * reb : 1.08 });
        const tb = out((t - .35) / .35); ca.set({ x: 900, y: 1310, s: .62, dir: -1, t, face: t < .5 ? 'choc' : 'peur', parle: voix(t), bras: [lerp(150, 80, tb), lerp(150, 110, tb)], penche: 84 * tb * tb - (tb >= 1 ? 6 * Math.exp(-(t - .7) * 7) * Math.abs(Math.sin((t - .7) * 18)) : 0) });
        dd((t > .75 ? [0, 1, 2].map(i => etincelle(630 + 80 * Math.cos(t * 5 + i * 2.1), 1225+ 22 * Math.sin(t * 5 + i * 2.1), 22, '#ffd23f')).join('') : ''));
        m(bruit(t, -1, .85, 'BRRR !', 112, 260, 430, -9, '#4fb3ff') + bruit(t, 1.02, 'L1-.12', 'TADAAA !', 95, 330, 410, -7, '#ff5c9a'));
      };
    });
    // le canard jaloux et la toque trop grande
    plan(sc, 'L1-.12', 's1e', [['L1-.12', 540, 900, 1], ['L1%45', 540, 880, 1.06, 0, 'lin'], ['L1%52', 540, 900, 1.16, 3, 'snap'], ['s1e', 540, 910, 1.24, 2, 'lin']], (w, e) => {
      fond(w, B(-700, -500, 2500, 3200, '#6b3fb0', 0)); const r = couche(w), ca = new Canard(w), dd = couche(w), m = couche(e);
      return t => {
        const a = T('L1%45'), k = cl((t - a) / .22), g = cl((t - T('L1%78')) / .18), pose1 = t > a + .22 ? Math.exp(-(t - a - .22) * 8) * Math.sin((t - a) * 30) : 0;
        r(rayons(540, 900, '#8a5ad6', 16, t, .8) + G(halo(0, -200, 330, '#fff3b8', .9) + C.pingouin({ x: 0, y: 0, s: .66, t, face: 'fier', bras: [30, 150 + 14 * Math.sin(t * 8)], boule: 1 }), 905, 800 - 14 * Math.abs(Math.sin(t * 6))) + coeur(770, 520 - 20 * Math.sin(t * 5), .8, -12) + coeur(985, 440 + 16 * Math.sin(t * 6), .6, 14));
        ca.set({ x: 480, y: 1580, s: 1.9, t, face: 'jaloux', parle: voix(t), regard: [t < a ? 1 : .2, t < a ? -.8 : -.6], bras: [14, t > T('L1%85') ? 40 : 14], sq: 1 - .1 * Math.abs(pose1), penche: t < a ? -3 : 0 });
        dd(t < a - .05 ? '' : C.toque(490, lerp(lerp(180, 830, k * k), 985, ressort(g)), 3.5, -5 + 10 * pose1 + 6 * g));
        m(bruit(t, 'L1%53', 's1e', 'PLOF !', 125, 280, 1200, -10, '#19b5b0'));
      };
    });
  }

  // ================================================================ s2 : l'évasion
  {
    const sc = S.scene(world, 's2', 'whip');
    plan(sc, 's2', 'L3-.12', [['s2', 480, 900, 1.12], ['L2%35', 560, 800, 1.1, -3], ['L2%62', 600, 900, 1.05, 0], ['L2%70', 640, 960, 1.28, 2, 'snap'], ['L3-.12', 700, 960, 1.3, 0, 'lin']], (w, e) => {
      fond(w, C.nuitZoo()); const ph = couche(w), p1 = couche(w); fond(w, C.murZoo(880, 1200) + B(-700, 1200, 2500, 1300, '#3a4a9a', 0) + L('M-700,1200 H1800', OL, 8) + C.panneauZoo(250, 890, .95));
      const ca = new Canard(w), p2 = couche(w), m = couche(e);
      return t => {
        const a = T('s2'), b = T('L2%62'), k = cl((t - a + .1) / (b - a + .1)), x = lerp(330, 660, k), y = lerp(1120, 1255, k) - 1500 * k * (1 - k), apres = t > b;
        const px = apres ? 660 + 26 * Math.max(0, t - b) : x;
        const p = C.pingouin({ x: px, y: apres ? 1255 : y, s: lerp(.8, 1.12, k), rot: apres ? 0 : lerp(-16, 14, k), t, face: apres ? 'fier' : 'serieux', regard: [.6, 0], bras: [apres ? 70 : 130, 145 + 10 * Math.sin(t * 9)], marche: apres ? t * 16 : 0, sq: apres ? 1 - .25 * Math.exp(-(t - b) * 8) * Math.cos((t - b) * 24) : 1.06 });
        const bal = G(L('M0,0 L-150,-110', OL, 20) + L('M0,0 L-150,-110', '#b9793f', 9) + P('M-214,-150 C-250,-60 -170,-16 -120,-52 C-90,-90 -110,-140 -150,-138 L-168,-168 Z', '#ff5a4d', 8) + O(-190, -90, 9, 9, '#fff', 0) + O(-150, -72, 9, 9, '#fff', 0) + O(-158, -112, 9, 9, '#fff', 0), px - 110, (apres ? 1255 : y) - 200, 1, 8 * Math.sin(t * 11));
        ph(P('M-40,1200 L' + n(500 + 260 * Math.sin(t * 2.2)) + ',200 L' + n(760 + 260 * Math.sin(t * 2.2)) + ',200 Z', '#fff7c2', 0, 'opacity=".28"'));
        p1(k < .5 ? bal + p : ''); p2((k >= .5 ? bal + p : '') + (apres && t < b + .35 ? nuage(520, 1240, 60 + 160 * (t - b), '#c9d3ff', 6, 1 - (t - b) * 2.6) + nuage(810, 1240, 50 + 160 * (t - b), '#c9d3ff', 6, 1 - (t - b) * 2.6) : ''));
        ca.set({ x: 930, y: 868, s: .5, dir: -1, t, face: 'choc', carnet: true, parle: voix(t), regard: [.6, apres ? .9 : -.2] });
        m(bruit(t, 's2', 'L2%55', 'HOP !', 140, 800, 440, 8, '#ff8a3d') + bruit(t, 'L2%64', 'L3-.12', 'LIBERTÉ !', 120, 540, 400, -5, '#35b89a'));
      };
    });
    plan(sc, 'L3-.12', 's2e', [['L3-.12', 520, 950, 1.16], ['L3%46', 560, 960, 1.22, 2, 'lin'], ['L3%54', 520, 800, .98, 0, 'snap'], ['s2e', 540, 780, 1.04, -1, 'lin']], (w, e) => {
      fond(w, C.banquise()); const nuit = couche(w), a1 = couche(w), m = couche(e);
      return t => {
        const r = T('L3%52'), reve = t >= r, k = reve ? ressort((t - r) / .35) : 0, u = t - T('L3-.12'), sl = cl((u - .45) / .3);
        nuit(reve ? B(-700, -500, 2500, 3200, '#3b2f8a', 0, 0, 'opacity=".62"') : '');
        a1(C.seau(720, 1290, 1.15) + C.pingouin({ x: 340, y: 1290, s: 1.1, t, face: reve ? 'reve' : 'degout', regard: reve ? [.6, -1] : [1, .3], rot: reve ? 0 : -7 - 5 * Math.sin(t * 12) * sl, bras: reve ? [40, 40] : [30, 60], cuil: reve, coiffe: true })
          + (reve ? O(430, 760, 14 * k, 12 * k, '#fff', 7) + O(480, 710, 24 * k, 20 * k, '#fff', 7) + G(nuage(0, 0, 250, '#fff', 9) + halo(0, -30, 200, '#ffe58f', .9) + glace(0, -60, 1.75, 5 * Math.sin(t * 5), 2, true) + [0, 1, 2, 3, 4].map(i => etincelle(170 * Math.cos(i * 1.3 + t), -30 + 120 * Math.sin(i * 1.3 + t), 16 + 10 * Math.sin(t * 9 + i * 2), '#ffb92e')).join(''), 660, 590, k)
            : C.poisson(lerp(690, 520, sl), lerp(1080, 1000, sl) - 240 * sl * (1 - sl), 1, 180 + 30 * Math.sin(t * 25)) + L(`M${640},${900} q-20,-30 0,-60 t0,-60 M${760},${890} q-20,-30 0,-60 t0,-60`, '#6fae3a', 12)));
        m(bruit(t, 'L3+.1', 'L3%50', 'BEURK !', 130, 680, 480, 7, '#8fce3a'));
      };
    });
  }

  // ================================================================ s3 : la boutique
  {
    const sc = S.scene(world, 's3', 'cut');
    plan(sc, 's3', 'L4%50', [['s3', 540, 900, 1.05], ['L4%22', 540, 930, 1.3, 0, 'out'], ['L4%50', 540, 940, 1.36, -2, 'lin']], (w, e) => {
      fond(w, C.cuisine({ fenetre: [540, 500], evier: false })); const gus = new C.Gus(w), pg = new C.Pingouin(w), et = couche(w), ca = new Canard(w), m = couche(e);
      return t => { const q = 14 * Math.sin(t * 24);
        pg.set({ x: 740, y: 1290, s: 1.12, dir: -1, t, face: 'fier', bras: [16, 82 + q * .7], cuil: false, regard: [.8, -.1] });
        gus.set(pose(TP.stand, { turn: .45, v: 'joie', open: .5, nua: 74 + q, nfa: 10, hand: 'open', look: [1, 0] }), 330, 1290, 1, 1.12, t);
        ca.set({ x: 540, y: 1330, s: .5, t, face: 'jaloux', parle: voix(t), regard: [.3, -1] });
        et(G([0, 1, 2, 3, 4, 5].map(i => L(`M${n(Math.cos(i * 1.047) * 70)},${n(Math.sin(i * 1.047) * 70)} L${n(Math.cos(i * 1.047) * 110)},${n(Math.sin(i * 1.047) * 110)}`, '#fff', 12)).join(''), 540, 1010, 1 + .15 * Math.sin(t * 24)));
        m(bruit(t, 'L4%12', 'L4%50', 'TOPE LÀ !', 118, 540, 430, -5, '#ff8a3d')); };
    });
    plan(sc, 'L4%50', 'L5-.12', [['L4%50', 540, 900, 1], ['L4%62', 540, 900, 1, 0], ['L5-.12', 540, 850, 1.07, 0, 'lin']], (w, e) => {
      fond(w, C.rue()); const f = couche(w); const ca = new Canard(w), gus = new C.Gus(w), pg = new C.Pingouin(w), pou = couche(w), m = couche(e);
      return t => { const a = T('L4%50'), k = ressort((t - a) / .42), u = t - a;
        f(C.facade(520, 1240, [1.06 - .1 * (k - 1), Math.max(.02, .92 * k)]));
        ca.set({ x: 760, y: 1240 - 640 * .92 * k, s: .5, dir: -1, t, face: u < .5 ? 'choc' : 'rire', parle: voix(t), bras: [130, 130], saut: 90 * Math.max(0, Math.sin(u * 5)) * (u < .63 ? 1 : 0) });
        gus.set(pose(TP.celebrate, { v: 'joie', open: 1, lift: 40 * Math.abs(Math.sin(t * 9)) }), 170, 1310, 1, .8, t);
        pg.set({ x: 900, y: 1310, s: .68, t, face: 'joie', bras: [60, 150 + 10 * Math.sin(t * 12)], boule: 1, dir: -1 });
        pou(u < .5 ? [-1, 1].map(c => nuage(520 + c * (300 + 260 * u), 1230, 90 + 160 * u, '#fff3e0', 7, 1 - u * 2)).join('') : '');
        m(bruit(t, 'L4%56', 'L4%92', 'POUF !', 105, 250, 400, -9, '#ff5c9a')); };
    });
    // la mamie goûte...
    plan(sc, 'L5-.12', 'L5%36', [['L5-.12', 520, 860, 1], ['L5%36', 540, 830, 1.16, -2, 'lin']], (w, e) => {
      fond(w, C.rue()); fond(w, C.boutique({ trou: [60, 420, 330, 380], enseigne: [740, 420] })); const ma = new C.Mamie(w), gl = couche(w), pg = new C.Pingouin(w), m = couche(e);
      return t => { const l = Math.sin(t * 11);
        pg.set({ x: 900, y: 1330, s: .85, dir: -1, t, face: 'serieux', bras: [20, 60], regard: [.8, -.3] });
        ma.set(pose(TP.stand, { turn: .6, v: 'leche', nua: 62, nfa: 92 + 4 * l, fua: 10, ffa: 60, hd: 4 + 4 * l }), 440, 1500, 1, 1.72, t); const [x, y] = ma.at('hand');
        gl(glace(x + 10, y - 90, 1.35, 8 + 4 * l, 0)); m(bruit(t, 'L5+.1', 'L5%36', 'SLURP !', 125, 750, 620, 8, '#9d6be0')); };
    });
    // ... et danse
    plan(sc, 'L5%36', 'L6-.12', [['L5%36', 540, 860, 1.0], ['L5%66', 540, 870, 1.04, 0, 'lin'], ['L5%70', 540, 740, 1.3, -6, 'snap'], ['L5%88', 540, 750, 1.32, 5], ['L6-.12', 540, 760, 1.26, -3]], (w, e) => {
      fond(w, C.rue()); fond(w, C.boutique({ trou: [60, 420, 300, 340], enseigne: null })); const r = couche(w); fond(w, C.table(540, 1060, 460)); const ma = new C.Mamie(w), ca = new Canard(w), gus = new C.Gus(w), m = couche(e);
      return t => { const p = t * 11, s = Math.sin(p), c = Math.cos(p);
        r(['#ff5c9a', '#ffd23f', '#4fb3ff', '#9d6be0'].map((k, i) => { const a = Math.sin(t * 3 + i * 1.6) * 520; return P(`M540,120 L${n(540 + a - 120)},1180 L${n(540 + a + 120)},1180 Z`, k, 0, 'opacity=".42"'); }).join('') + L('M540,-300 V280', OL, 7) + O(540, 340, 66, 66, '#dfe7f5', 8) + L('M478,320 H602 M478,360 H602 M520,276 V404 M562,276 V404', '#8fa0c4', 5));
        ma.set({ turn: .95, v: 'joie', open: 1, tor: 12 * s, hd: -14 * s, nua: 100 + 70 * s, nfa: 40 + 30 * c, fua: 100 - 70 * s, ffa: 40 - 30 * c, nth: 8 + 46 * Math.max(0, s), nsh: -8 - 60 * Math.max(0, s), fth: 8 + 46 * Math.max(0, -s), fsh: -8 - 60 * Math.max(0, -s), lift: 34 * Math.abs(c) }, 540 + 40 * Math.sin(p / 2), 1052, Math.sin(p / 4) > 0 ? 1 : -1, 1.12, t);
        ca.set({ x: 262, y: 1290, s: .66, t, face: 'rire', parle: voix(t), bras: [applaudit(t), applaudit(t)], saut: 30 * Math.abs(Math.sin(t * 11)) });
        gus.set(pose(TP.celebrate, { v: 'joie', open: 1, lift: 26 * Math.abs(c) }), 822, 1290, -1, .74, t);
        m([0, 1, 2, 3].map(i => mot('♪', [110, 225, 850, 965][i], 660 - ((t * 260 + i * 90) % 300), 150, ['#ffd23f', '#ff5c9a', '#7fe0b8', '#4fb3ff'][i], 14 * Math.sin(t * 6 + i))).join('') + bruit(t, 'L5%42', 'L5%66', 'YOUPLA !', 110, 260, 480, -8, '#ff5c9a')); };
    });
    // la caisse explose
    plan(sc, 'L6-.12', 's3e', [['L6-.12', 540, 960, 1.12], ['L6%30', 540, 900, 1, 0], ['L6%50', 540, 820, 1.16, 3, 'snap'], ['s3e', 540, 820, 1.24, -2, 'lin']], (w, e) => {
      fond(w, B(-700, -500, 2500, 3200, '#ff8a3d', 0)); const r = couche(w), gus = new C.Gus(w), pg = new C.Pingouin(w), av = couche(w), ca = new Canard(w), m = couche(e);
      return t => { const u = t - T('L6-.12'), l = 34 * Math.abs(Math.sin(t * 9));
        r(rayons(540, 860, '#ffd23f', 18, t * 2, .9) + pluie(t, 22, tourne));
        gus.set(pose(TP.stand, { turn: .95, v: 'riche', open: 1, nua: 158, nfa: 14, fua: 158, ffa: 14, hand: 'open', fhand: 'open', lift: l, nth: 10, fth: 10 }), 540, 1230, 1, 1, t);
        pg.set({ x: 540, y: 1230 - l - 505, s: .62, t, face: 'joie', bras: [130, 140 + 16 * Math.sin(t * 13)], boule: 2, rot: 6 * Math.sin(t * 9) });
        ca.set({ x: 860, y: 1320, s: .68, dir: -1, t, face: 'rire', parle: voix(t), bras: [120 + 20 * Math.sin(t * 14), 120 - 20 * Math.sin(t * 14)] });
        let j = ''; for (let i = 0; i < 26; i++) { const q = (u * 1.1 + h(i + 2)) % 1, a = -Math.PI / 2 + (h(i + 7) - .5) * 1.9; j += piece(240 + Math.cos(a) * 900 * q, 1090 + Math.sin(a) * 1100 * q + 1100 * q * q, .9, 0, Math.cos(t * 11 + i)); }
        av(j + C.caisse(240 + 5 * Math.sin(t * 60), 1310, .95 + .05 * Math.sin(t * 40), 1) + B(-700, 1310, 2500, 1200, '#e56a1c', 0) + L('M-700,1310 H1800', OL, 8));
        m(bruit(t, 'L6-.1', 'L6%46', 'BADABING !', 105, 540, 1190, -5, '#35b89a')); };
    });
  }

  // ================================================================ s4 : le directeur
  {
    const sc = S.scene(world, 's4', 'cut');
    plan(sc, 's4', 'L8-.12', [['s4', 540, 900, 1], ['L7%28', 540, 900, 1.03, 0, 'lin'], ['L7%34', 540, 880, 1.1, -2, 'snap'], ['L7%66', 540, 860, 1.12, -1, 'lin'], ['L7%72', 510, 700, 1.7, 2, 'snap'], ['L8-.12', 510, 700, 1.8, 3, 'lin']], (w, e) => {
      fond(w, C.rue()); const lum = couche(w), di = new C.Directeur(w), fi = couche(w); fond(w, C.boutique({ trou: [290, 480, 500, 700], enseigne: null })); const po = couche(w), d2 = E('g', {}, w), dj = new C.Directeur(d2), fj = couche(d2), pg = new C.Pingouin(w), gus = new C.Gus(w), ca = new Canard(w), m = couche(e);
      return t => { const a = T('L7%20'), k = out((t - a) / .16), ouv = t >= a, ent = io((t - T('L7%34')) / .25), noir = ouv && t < T('L7%34');
        lum(ouv ? B(-100, 300, 1300, 1000, '#fff6c8', 0) + rayons(540, 800, '#ffe07a', 14, t, .8) : '');
        const D = pose(TP.stand, { turn: .4, v: 'crie', open: .6, rage: noir ? 0 : 1, nua: 40, nfa: 62, fua: 92 + 8 * Math.sin(t * 20), ffa: 6, tor: 6, look: [.2, .5] });
        for (const [q, f, on, x, y, s] of [[di, fi, noir, 440, 1180, .84], [dj, fj, ouv && !noir, 440, lerp(1180, 1240, ent), lerp(.84, 1.02, ent)]]) { q.grp.style.display = on ? '' : 'none'; q.grp.style.filter = on && noir ? 'brightness(0)' : ''; if (on) { q.set(D, x, y, 1, s, t); const [hx, hy] = q.at('hand'); f(G(C.filet(0, 0, .86, 14), hx, hy, s, 0, noir ? 'style="filter:brightness(0)"' : '')); } else f(''); }
        const c = lerp(500, -300, k); po(P(`M290,480 L${n(290 + c)},${n(480 - 60 * k)} V${n(1180 + 40 * k)} L290,1180 Z`, '#7fe0b8', 10) + (k < .3 ? B(380, 550, 320, 240, '#e4fbff', 9, 8) + O(716, 860, 15, 15, '#ffd23f', 7) : ''));
        const gel = ouv ? 0 : 1;
        pg.set({ x: 850, y: 1330, s: .76, dir: -1, t: gel * t, face: ouv ? 'choc' : 'joie', regard: [.8, -.6], bras: ouv ? [120, 120] : [40, 120 + 20 * Math.sin(t * 14)], boule: 1 });
        gus.set(pose(TP.stand, { turn: 1, v: ouv ? 'peur' : 'joie', look: [1, -.6], nua: ouv ? 120 : 40, nfa: 40, fua: ouv ? 110 : 20, ffa: 40, hand: 'open', fhand: 'open' }), 180, 1330, 1, .9, gel * t);
        ca.set({ x: 400, y: 1345, s: .48, t, face: ouv ? 'peur' : 'rire', parle: voix(t), regard: [.6, -1], bras: ouv ? [150, 150] : [20, 20] });
        m(bruit(t, 'L7%20', 'L7%66', 'BLAM !', 150, 300, 420, -9, '#ff5a4d') + bruit(t, 'L7%76', 'L8-.12', 'GRRR !', 130, 270, 1130, -8, '#ff5a4d')); };
    });
    plan(sc, 'L8-.12', 'L9-.12', [['L8-.12', 540, 900, 1.02], ['L8%38', 540, 900, 1.05, 0, 'lin'], ['L8%78', 540, 890, 1.1, 0, 'lin'], ['L8%84', 540, 830, 1.42, -3, 'snap'], ['L9-.12', 540, 830, 1.5, -3, 'lin']], (w, e) => {
      fond(w, C.rue()); fond(w, C.boutique({ trou: [40, 420, 260, 340], enseigne: [740, 430] })); const pg = new C.Pingouin(w), ca = new Canard(w), dv = couche(w), m = couche(e);
      return t => { const a = T('L8%32'), g = T('L8%80'), k = cl((t - a) / .3), av = t < a;
        pg.set({ x: 540 + (av ? 40 * Math.sin(t * 26) : 0), y: 1320, s: 1.55, dir: av && Math.sin(t * 13) < 0 ? -1 : 1, t: t > g ? 1.2 : t, face: av ? 'choc' : 'fige', regard: t > g ? [Math.sin(t * 12) > 0 ? 1 : -1, 0] : [0, 0], bras: av ? [130 + 30 * Math.sin(t * 24), 130 - 30 * Math.sin(t * 24)] : [92, 92], deguise: av ? 0 : Math.max(.01, k), marche: av ? t * 24 : 0, goutte: t > g ? .1 + 1.1 * cl((t - g) / .6) : 0 });
        ca.set({ x: 150, y: 1335, s: .7, t, face: av ? 'choc' : 'malin', parle: voix(t), regard: [1, -.6], carnet: !av });
        const u = t - a; dv(u > -.12 && u < .45 ? [[-190, -300], [170, -420], [0, -160], [210, -90], [-160, -520]].map(([x, y], i) => nuage(540 + x * (1 + cl(u)), 1290 + y, 130 * (1 + cl(u)), i % 2 ? '#fff' : '#dff4ff', 7, cl(1.1 - u * 2.6))).join('') : '');
        m(bruit(t, 'L8%34', 'L8%74', 'POUF !', 140, 280, 420, -8, '#4fb3ff')); };
    });
    // en plein juillet : la plage derrière la vitrine
    plan(sc, 'L9-.12', 's4e', [['L9-.12', 540, 780, 1.2], ['L9%30', 540, 880, 1, 0, 'out'], ['L9%58', 540, 890, 1.02, 0, 'lin'], ['L9%64', 620, 980, 1.3, 2, 'snap'], ['s4e', 620, 980, 1.36, 1, 'lin']], (w, e) => {
      fond(w, C.plage()); const gens = [0, 1, 2].map(i => new Toon(w, { skin: C.PEAUX[i], skinD: '#00000033', top: 'tank', shirt: ['#ff5c9a', '#ffd23f', '#35b89a'][i], shirtD: ['#d9407c', '#dba414', '#218a72'][i], trim: '#fff', num: null, shorts: ['#ff5c9a', '#4f8df0', '#35b89a'][i], shortsD: '#00000033', shoe: '#ff8a3d', shoeD: '#c9641c', sock: null, hair: ['#8a4a22', '#2a1a14', '#e8b64a'][i], stripe: false })), ob = couche(w);
      fond(w, C.boutique({ trou: [60, 400, 960, 480], enseigne: null })); fond(w, G(B(-100, -96, 200, 210, '#fff', 9, 10) + B(-100, -96, 200, 62, '#ff5a4d', 9, 10) + mot('JUILLET', 0, -64, 46, '#fff', 0, 7) + mot('14', 0, 42, 120, OL, 0, 0, 'Anton'), 160, 1010, .8, -4));
      const di = new C.Directeur(w), eau = couche(w), pg = new C.Pingouin(w), ca = new Canard(w), menu = couche(w), m = couche(e);
      return t => { const u = t - T('L9-.12'), k = io((t - T('L9%62')) / .2);
        gens.forEach((q, i) => { const x = ((i * 400 + u * (170 + i * 30)) % 1300) - 60; q.set(pose(Toon.cycle(t * 9 + i, 1, 'walk'), { face: 'grin', fua: 150, ffa: 20 }), x, 900, 1, .68, t); });
        ob(gens.map((q, i) => { const [x, y] = q.at('fhand'); return i === 1 ? O(x, y - 50, 52, 52, '#fff', 7) + P(`M${n(x - 50)},${n(y - 50)} a50,50 0 0 1 100,0 Q${n(x)},${n(y - 84)} ${n(x - 50)},${n(y - 50)} Z`, '#ff5a4d', 6) : glace(x, y - 40, .55, 0, i * 2); }).join(''));
        di.set(pose(TP.stand, { turn: .3, v: 'ruse', tor: 20, hd: 8, nua: -20, nfa: 110, fua: 10, ffa: 80, look: [1, .5] }), 330, 1290, 1, .96, t);
        eau(O(610, 1300, 190 + 30 * cl(u / 2), 24, '#8fdcff', 7));
        pg.set({ x: 610, y: 1300, s: .92, t: 1.2, face: 'fige', deguise: 1, bras: [92, 92], regard: [-1, 0], goutte: .1 + ((t * 1.3) % 1) * 1.1 });
        ca.set({ x: 880, y: 1330, s: .82, dir: -1, t, face: 'triste', parle: voix(t), bras: [20, lerp(20, 150, k)], penche: 5 * k });
        menu(k > 0 ? G(B(-112, -62, 224, 124, '#fff', 8, 10) + B(-98, -48, 196, 96, 'none', 0, 6, 'stroke="#ff8fc0" stroke-width="6"') + mot('MENU', 0, 4, 76, '#ff5c9a', 0, 10), 868, lerp(1300, 1022, k), .98, -5 + 2 * Math.sin(t * 9)) : '');
        m(bruit(t, 'L9%8', 'L9%56', '35 °C !', 120, 760, 440, 6, '#ff8a3d')); };
    });
  }

  // ================================================================ s5 : la perte
  {
    const sc = S.scene(world, 's5', 'cut');
    plan(sc, 's5', 'L10%56', [['s5', 560, 900, 1.05], ['L10%18', 560, 900, 1.1, 0, 'lin'], ['L10%24', 600, 960, 1.26, 3, 'snap'], ['L10%56', 600, 950, 1.3, 1, 'lin']], (w, e) => {
      fond(w, C.rue()); fond(w, C.boutique({ trou: [60, 420, 280, 340], enseigne: null })); const di = new C.Directeur(w), pg = new C.Pingouin(w), fi = couche(w), gus = new C.Gus(w), m = couche(e);
      return t => { const a = T('L10%22'), k = cl((t - a + .2) / .2), pris = t >= a, q = pris ? 12 * Math.sin(t * 34) * Math.exp(-(t - a) * 1.6) : 0;
        di.set(pose(TP.stand, { turn: .35, v: pris ? 'joie' : 'crie', open: .6, rage: pris ? 0 : 1, tor: lerp(-10, 14, k), nua: lerp(128, 60, k), nfa: lerp(12, 8, k), fua: lerp(118, 50, k), ffa: 14 }), 300, 1290, 1, 1.05, t);
        pg.set({ x: 700 + q, y: 1310, s: .95, t, dir: -1, face: pris ? 'triste' : 'choc', bras: pris ? [30, 30] : [130, 130], cuil: !pris, sq: pris ? .92 : 1 });
        const [x, y] = di.at('hand');
        fi(pris ? L(`M${n(x - 40)},${n(y - 150)} L${n(505 + q * .6)},1302`, OL, 28) + L(`M${n(x - 40)},${n(y - 150)} L${n(505 + q * .6)},1302`, '#b9793f', 14) + G(P('M-200,560 C-220,300 -190,40 0,-40 C190,40 220,300 200,560 Q0,600 -200,560 Z', '#ffffff66', 8) + L('M-150,570 C-170,300 -120,60 0,-40 C120,60 170,300 150,570 M-60,580 C-70,300 -50,100 0,-40 C50,100 70,300 60,580 M-196,180 Q0,230 196,180 M-206,330 Q0,380 206,330 M-206,460 Q0,510 206,460', '#8fa0c4', 6) + O(0, 562, 202, 30, 'none', 20) + `<ellipse cx="0" cy="562" rx="202" ry="30" fill="none" stroke="#ffd23f" stroke-width="8"/>`, 700 + q * .6, 740) : C.filet(x, y, 1.15, lerp(-14, 80, k)));
        gus.set(pose(TP.reach, { turn: .5, v: pris ? 'triste' : 'peur', nua: 100, fua: 80, fhand: 'open', look: [1, 0] }), 940, 1330, -1, .82, t);
        m(bruit(t, 'L10%22', 'L10%56', 'SCHLAC !', 115, 780, 420, -8, '#ff5a4d')); };
    });
    plan(sc, 'L10%56', 'L11-.12', [['L10%56', 540, 900, 1], ['L11-.12', 480, 960, 1.22, 0, 'lin']], (w, e) => {
      fond(w, C.cuisine({ nuit: true, evier: false, fenetre: [850, 520] })); const fr = new C.Frigo(w), ca = new Canard(w), dv = couche(w);
      return t => { const k = pr(t, 'L10%56', 'L11-.12');
        fr.set({ x: 440, y: 1290, s: 1.32, ouvert: 116 + 3 * Math.sin(t * 5), face: 'dort', lum: 'vide', t, dedans: B(-134, -262, 268, 8, '#fff', 4) + B(-134, -160, 268, 8, '#fff', 4) + L('M96,-346 L126,-316 M100,-316 L126,-342 M96,-346 L72,-356', '#8fb4c8', 4) });
        ca.set({ x: 830, y: 1310, s: .85, dir: -1, t, face: 'triste', parle: voix(t), regard: [.7, lerp(-.8, .9, k)], bras: [6, 6] });
        dv(C.flocon(450 + 34 * Math.sin(t * 4), lerp(850, 1170, k), .72, t * 70)); };
    });
    const gris = E('g', {}, sc.svg);
    // la boutique déserte
    plan(sc, 'L11-.12', 'L11%50', [['L11-.12', 540, 820, 1.12], ['L11%24', 540, 880, 1, 0, 'out'], ['L11%50', 500, 950, 1.12, 0, 'lin']], (w, e) => {
      const f = E('g', { style: 'filter:grayscale(.85) brightness(.72)' }, w); fond(f, C.rue()); fond(f, C.boutique({ trou: [60, 420, 300, 340], enseigne: null })); const en = couche(f); fond(f, C.comptoir(520, 1180, 500).replace(/<ellipse[^>]*>/g, '')); const gus = new C.Gus(w), tq = couche(w), bo = couche(w);
      return t => { const u = t - T('L11-.12');
        en(L('M640,330 L560,430 M900,330 V470', OL, 7) + G(B(-190, -62, 380, 124, '#ff5c9a', 9, 24) + mot('CHEZ GUS', 0, 4, 82, '#fff', 0, 13), 740, 520, 1, 13 + 5 * Math.sin(t * 5)));
        gus.set(pose(TP.sitSad, { turn: .5, v: 'triste', nth: 82, nsh: -20, fth: 74, fsh: -10, nua: 44, nfa: 16, fua: 36, ffa: 16, look: [.6, 1], larmes: 1 }), 330, 1310, 1, 1.12, t);
        tq(C.toque(660, 1305, 1.05, 5) + [0, 1].map(i => { const q = (t * 1.1 + i * .5) % 1; return P(`M${n(gus.at('head')[0] - 20 + i * 60)},${n(gus.at('head')[1] + 40 + q * 150)} q16,24 0,30 q-16,-6 0,-30 Z`, '#8fdcff', 5, `opacity="${n((1 - q) * 10) / 10}"`); }).join(''));
        const bx = 1080 - u * 620, by = 1270 - 80 * Math.abs(Math.sin(u * 6)); bo(G(O(0, 0, 56, 56, '#c9a46a', 7) + L('M-40,-20 Q0,30 44,-10 M-30,34 Q10,-40 36,30 M-48,6 Q-10,-50 30,-40', '#8a6a3a', 7), bx, by, 1, -u * 400)); };
    });
    plan(sc, 'L11%50', 's5e', [['L11%50', 540, 900, 1], ['L11%74', 540, 890, 1.06, 0, 'lin'], ['L11%80', 540, 880, 1.22, -3, 'snap'], ['s5e', 540, 880, 1.26, -2, 'lin']], (w, e) => {
      const f = E('g', { style: 'filter:grayscale(.7) brightness(.7)' }, w); fond(f, C.boutique({ trou: [60, 330, 300, 340], enseigne: [740, 420] })); const ca = new Canard(w), dv = couche(w), m = couche(e);
      return t => { const g = T('L11%80'), mou = t >= g, v = mou ? Math.sin(t * 50) * 6 : 0;
        ca.set({ x: 500 + v, y: 1500, s: 1.7, t, face: 'triste', parle: mou ? 0 : voix(t), bras: [10, mou ? 118 : 20], regard: [0, .6], sq: mou ? 1 - .06 * Math.abs(Math.sin(t * 25)) : 1 });
        let s = ''; for (let i = 0; i < 6; i++) { const q = (t * 1.2 + i / 3) % 1, c = i < 3 ? -1 : 1; s += P(`M${n(560 - 30 + c * (125 + 110 * q))},${n(900 - 90 * q + 400 * q * q)} q26,38 0,50 q-26,-12 0,-50 Z`, '#8fdcff', 7); }
        dv(s + (mou ? G(P('M-120,-60 C-60,-100 60,-100 124,-56 C150,10 110,80 40,70 C0,110 -60,96 -76,66 C-140,60 -150,-10 -120,-60 Z', '#e8343d', 9) + L('M-60,-30 Q-20,0 -40,40 M10,-50 Q30,0 10,50 M70,-20 Q60,10 76,30', '#b5222b', 8), 585 + v, 1030, 1 + .08 * Math.sin(t * 50), 4) : ''));
        m(bruit(t, 'L11%80', 's5e', 'SNIRFL !', 125, 290, 430, -8, '#4fb3ff')); };
    });
    gris.remove();
  }

  // ================================================================ s6 : tout son argent
  {
    const sc = S.scene(world, 's6', 'whip');
    plan(sc, 's6', 'L13-.12', [['s6', 540, 920, 1], ['L12%48', 540, 900, 1.06, 2, 'lin'], ['L12%54', 580, 860, 1.32, -4, 'snap'], ['L13-.12', 580, 870, 1.36, -3, 'lin']], (w, e) => {
      const f = E('g', {}, w); [0, 1, 2].forEach(i => { const g = E('g', { transform: `translate(${i * 1980 - 1980},0)` }, f); fond(g, `<svg x="-500" y="-500" width="1980" height="3000" viewBox="-500 -500 1980 3000">${C.rue()}</svg>`); });
      const pn = couche(w), sa = couche(w), gus = new C.Gus(w), ca = new Canard(w), dv = couche(w), m = couche(e);
      return t => { const u = t - T('s6'), v = u * 1500; f.setAttribute('transform', `translate(${n(-(v % 1980))},0)`);
        pn(C.panneauZoo(3050 - v, 1190, 1.1) + G(P('M-60,-22 H40 V-50 L100,0 L40,50 V22 H-60 Z', '#ffd23f', 8), 3050 - v, 830));
        const c = pose(Toon.cycle(u * 17, 1, 'sprint'), { turn: .4, v: 'crie', open: .4, look: [1, 0], nua: -40, nfa: 60, fua: 60 }); gus.set(c, 600, 1280, 1, 1.12, t); const [x, y] = gus.at('hand'), [hx, hy] = gus.at('head');
        sa(C.sac(320, 1190 + 16 * Math.sin(u * 17), 1.15, -14 + 5 * Math.sin(u * 17)) + L(`M${n(x)},${n(y)} L360,800`, OL, 26) + L(`M${n(x)},${n(y)} L360,800`, '#e8343d', 13));
        ca.set({ x: hx - 295, y: hy - 90 + 18 * Math.sin(u * 17), s: .6, t, penche: 72 + 7 * Math.sin(u * 20), face: 'peur', parle: voix(t), bras: [150, 165] });
        let s = ''; for (let i = 0; i < 9; i++) { const q = (u * 1.3 + h(i)) % 1; s += billet(360 - 700 * q, 760 + (h(i + 5) - .5) * 460 - 120 * Math.sin(q * 3), .85, t * 300 * (h(i) - .5), Math.cos(t * 8 + i)); } for (let i = 0; i < 8; i++) { const q = (u * 2.4 + h(i + 30)) % 1; s += L(`M${n(1300 - 1700 * q)},${n(420 + i * 110)} h170`, '#fff', 9, 'opacity=".75"'); }
        dv(s); m(bruit(t, 'L12%56', 'L13-.12', 'TAGADA !', 105, 800, 420, -6, '#ff8a3d')); };
    });
    plan(sc, 'L13-.12', 's6e', [['L13-.12', 540, 880, 1.04], ['L13%14', 540, 900, 1.12, -2, 'snap'], ['L13%56', 540, 890, 1.05, 0, 'lin'], ['L13%62', 540, 870, 1.0, 0], ['s6e', 540, 870, 1.07, 1, 'lin']], (w, e) => {
      fond(w, C.bureau()); const ch = couche(w), di = new C.Directeur(w); fond(w, B(330, 1050, 640, 46, '#a8703f', 9, 8) + B(370, 1096, 560, 210, '#8a5a34', 9) + B(410, 1130, 200, 130, '#a8703f', 7, 6) + B(690, 1130, 200, 130, '#a8703f', 7, 6) + O(510, 1195, 11, 11, '#ffd23f', 5) + O(790, 1195, 11, 11, '#ffd23f', 5)); const sa = couche(w), ca = new Canard(w), gus = new C.Gus(w), m = couche(e);
      return t => { const a = T('L13%10'), k = cl((t - a + .2) / .2), u = t - a, b = T('L13%30'), tb = cl((t - b) / .4);
        ch(G(B(-90, -330, 180, 200, '#e8543d', 9, 24) + L('M0,-130 V0 M-70,0 H70', OL, 20), 840 + 50 * tb, 1180, 1, 34 * tb));
        di.set(pose(TP.stand, { turn: .5, v: t < a ? 'ruse' : 'crie', open: 1, nua: lerp(30, -110, tb), nfa: lerp(30, -20, tb), fua: lerp(30, 150, tb), ffa: 30, hand: 'open', fhand: 'open', rot: 26 * tb * tb, look: [1, .4] }), 800 - 40 * tb, 1290 + 70 * tb * tb, -1, .92, t);
        sa(C.sac(490, lerp(500, 1056, k * k), .98 * (1 + (u > 0 ? .1 * Math.exp(-u * 8) * Math.cos(u * 30) : 0)), 0) + (u > 0 ? [0, 1, 2, 3, 4, 5, 6].map(i => billet(530 + (h(i) - .5) * 900 * out(u), 820 - 420 * out(u) * h(i + 3) + 260 * u * u, .9, i * 50 + t * 120, Math.cos(t * 7 + i))).join('') : ''));
        gus.set(pose(TP.stand, { turn: .5, v: 'joie', open: .7, nua: lerp(160, 70, k), nfa: 10, fua: lerp(150, 60, k), ffa: 10, hand: 'open' }), 200, 1310, 1, 1.05, t);
        ca.set({ x: 660, y: 1335, s: .56, t, face: 'rire', parle: voix(t), bras: [applaudit(t), applaudit(t)] });
        const v = T('L13%62'), q = t - v; m(bruit(t, 'L13%10', 'L13%56', 'BOUM !', 130, 310, 480, -8, '#ff8a3d') + (q >= 0 ? G(B(-330, -118, 660, 236, '#fff', 24, 26) + `<rect x="-306" y="-94" width="612" height="188" rx="16" fill="none" stroke="#e8343d" stroke-width="14"/>` + mot('VENDU', 0, 8, 190, '#e8343d', 0, 0, 'Anton'), 540, 600, lerp(2.6, 1, out(q / .16)), -11) : '')); };
    });
    S.shake('L13%10', .35, 24); S.shake('L13%62+.12', .35, 26);
  }

  // ================================================================ s7 : les quarante cousins
  {
    const sc = S.scene(world, 's7', 'cut');
    const FOUL = ['#2f7df0', '#ff5c9a', '#35b89a', '#ffb92e', '#9d6be0', '#ff5a4d'];
    plan(sc, 's7', 'L15-.12', [['s7', 540, 880, 1.12], ['L14%30', 540, 880, 1.18, 0, 'lin'], ['L14%42', 540, 880, 1, 0, 'snap'], ['L15-.12', 540, 910, 1.08, -2, 'lin']], (w, e) => {
      fond(w, C.banquise()); const tr0 = couche(w), po = couche(w), foule = couche(w), ca = new Canard(w), fo2 = couche(w), gus = new C.Gus(w), m = couche(e);
      const N = []; for (let j = 0; j < 8; j++) for (let i = 0; i < 5; i++) N.push([j, i]);
      return t => { const a = T('L14%34'), k = out((t - a) / .3), u = Math.max(0, t - a);
        tr0(B(300, 560, 480, 640, '#1b2c55', 10, 20) + [0, 1, 2, 3, 4, 5].map(i => { const x = 390 + (i % 3) * 150, y = 760 + (i >> 1) * 130, c = ((t * 1.7 + i * .4) % 1.5) < .1; return c ? '' : O(x - 20, y, 14, 17, '#fff', 0) + O(x + 20, y, 14, 17, '#fff', 0) + O(x - 18, y + 2, 6, 8, OL, 0) + O(x + 22, y + 2, 6, 8, OL, 0); }).join(''));
        const vt = u ? 0 : 5 * Math.sin(t * 50) * pr(t, 's7', 'L14%34');
        po([-1, 1].map(c => { const l = 240 * (1 - k * 1.7), x0 = 540 + c * 240; return P(`M${x0},560 L${n(x0 - c * l + vt)},${n(560 - 50 * k)} V${n(1200 + 50 * k)} L${x0},1200 Z`, '#4fb3ff', 10) + (k < .2 ? C.flocon(540 + c * 120 + vt, 860, 1.5, 0) : ''); }).join('') + B(270, 500, 540, 90, '#2f9e58', 10, 14) + mot('PINGOUINS', 540, 548, 78, '#fff', 0, 12));
        let s1 = '', s2 = ''; if (u) N.forEach(([j, i], q) => { const av = cl(u * 1.25 - j * -.06 - (7 - j) * .0), prof = j / 7, d = out(cl(u * 1.5 - (7 - j) * .1)), y = lerp(1190, lerp(1130, 1320, prof), d), x = 540 + (i - 2 + (j % 2 ? .25 : -.25)) * lerp(60, lerp(150, 215, prof), d), s = lerp(.25, lerp(.36, .6, prof), d); if (d <= 0) return;
          const p = C.pingouin({ x, y: y - 34 * Math.abs(Math.sin(t * 9 + q * 1.3)), s, t: t + q * .37, face: ['serieux', 'joie', 'fier'][q % 3], bras: [60, 130 + 22 * Math.sin(t * 10 + q)], boule: q % 6, foulard: FOUL[q % 6], rot: 6 * Math.sin(t * 9 + q) }); if (j < 5) s1 += p; else s2 += p; });
        foule(s1); fo2(s2);
        ca.root.style.display = u > .3 ? '' : 'none'; ca.set({ x: 800, y: lerp(1300, 1010, ressort((u - .3) / .4)), s: .6, dir: -1, t, face: 'choc', parle: voix(t), bras: [150 + 15 * Math.sin(t * 15), 150 - 15 * Math.sin(t * 15)], penche: 8 * Math.sin(t * 6) });
        gus.grp.style.display = u > .55 ? 'none' : ''; gus.set(pose(TP.stand, { turn: 1, v: u ? 'crie' : 'content', open: 1, look: [.6, -.4], nua: u ? 140 : 90, nfa: 20, fua: u ? 140 : 10, ffa: 20, hand: 'open' }), 200, 1330 - 300 * u, 1, .95, t);
        m(bruit(t, 'L14%4', 'L14%32', 'TOC TOC !', 110, 660, 720, -6, '#4fb3ff') + bruit(t, 'L14%40', 'L15-.12', 'PIOU !', 125, 420, 720, -8, '#ff5c9a')); };
    });
    S.shake('L14%34', .4, 20);
    // la fabrique
    const bez = (p, k) => [0, 1].map(i => (1 - k) ** 3 * p[0][i] + 3 * (1 - k) ** 2 * k * p[1][i] + 3 * (1 - k) * k * k * p[2][i] + k ** 3 * p[3][i]);
    const T1 = [[330, 640], [560, 760], [60, 960], [520, 1230]], T2 = [[760, 560], [420, 760], [960, 900], [600, 1240]];
    const tob = (p, c) => { const d = `M${p[0]} C${p[1]} ${p[2]} ${p[3]}`; return L(d, OL, 92) + L(d, c, 74) + L(d, '#fff', 40); };
    plan(sc, 'L15-.12', 'L16-.12', [['L15-.12', 320, 800, 1.3], ['L15%42', 420, 880, 1.12, 0, 'io'], ['L15%50', 540, 880, .98, 0, 'snap'], ['L16-.12', 560, 860, 1.06, 1, 'lin']], (w, e) => {
      let tours = ''; for (const [x, y, s, i] of [[330, 620, 2.1, 0], [760, 540, 2.4, 1], [90, 800, 1.5, 2]]) tours += B(x - 80 * s / 2, y - 10, 80 * s, 700, i % 2 ? '#c9f2e0' : '#ffc4dc', 9) + [0, 1, 2].map(j => B(x - 26, y + 90 + j * 140, 52, 74, '#fff6c8', 7, 26)).join('') + P(`M${x - 58 * s},${y} C${x - 80 * s},${y - 95 * s} ${x + 80 * s},${y - 95 * s} ${x + 58 * s},${y} C${x + 40 * s},${y + 26 * s} ${x + 22 * s},${y} ${x},${y + 14 * s} C${x - 20 * s},${y + 26 * s} ${x - 40 * s},${y} ${x - 58 * s},${y} Z`, ['#ff7aa8', '#7fe0b8', '#ffe58f'][i], 9) + O(x, y - 76 * s, 18, 18, '#e8343d', 7);
      fond(w, C.jourZoo() + tours + B(-700, 1180, 2500, 1300, '#ffe3ef', 0) + L('M-700,1180 H1800', OL, 8) + tob(T1, '#ff8fc0') + tob(T2, '#7fe0b8') + G(B(-215, -58, 430, 116, '#ff5c9a', 9, 24) + mot('ZOO GLACÉ', 0, 4, 88, '#fff', 0, 13), 540, 420)); const gl = couche(w), gi = couche(w), ca = new Canard(w), dv = couche(w), m = couche(e);
      return t => { let s = ''; for (let i = 0; i < 10; i++) { const p = i % 2 ? T1 : T2, k = (t * .62 + i / 10) % 1, [x, y] = bez(p, k), [x2] = bez(p, Math.min(1, k + .03)); s += C.pingouin({ x, y: y + 18, s: .3 + .1 * k, t: t + i, face: 'joie', bras: [130, 140], boule: i, foulard: FOUL[i % 6], rot: x2 > x ? 16 : -16 }); } gl(s);
        gi(glace(640, 940, 2.3, -6, 0) + C.girafe(930, 1280, 1.0, t, -1) + nuage(930, 1300, 180, '#5fb85a', 8));
        ca.set({ x: 230, y: 1320, s: .72, t, face: 'rire', parle: voix(t), bras: [30, 110], regard: [.8, -.6] }); const [x, y] = C.aile(230, 1320, .72, 1, 110); dv(glace(x + 14, y - 60, .85, 8, 4));
        m(bruit(t, 'L15%54', 'L16-.12', 'MIAM !', 130, 290, 620, -8, '#ff8a3d')); };
    });
    // trois euros, puis cinq millions
    plan(sc, 'L16-.12', 'L16%46', [['L16-.12', 540, 900, 1], ['L16%46', 540, 900, 1.16, 0, 'lin']], (w, e) => {
      fond(w, `<g style="filter:sepia(.75) brightness(.8)">${C.cuisine({ fenetre: [820, 520], evier: false })}</g>`); const gus = new C.Gus(w), dv = couche(w), m = couche(e);
      return t => { gus.set(pose(TP.stand, { turn: 1, v: 'triste', look: [0, 1], nua: 40, nfa: 70, fua: 40, ffa: 70, hand: 'open', fhand: 'open', hd: 6 }), 540, 1300, 1, 1.4, t);
        dv([0, 1, 2].map(i => { const k = ressort((t - T('L16-.12') - .1 - i * .13) / .3); return k ? piece(400 + i * 140, 1020 - 40 * Math.abs(Math.sin(t * 6 + i)), 1.5 * k, 0, Math.cos(t * 5 + i)) : ''; }).join(''));
        m(bruit(t, 'L16+.05', 'L16%46', 'GLING…', 110, 270, 440, -8, '#9aa6c4')); };
    });
    plan(sc, 'L16%46', 's7e', [['L16%46', 440, 700, 1.3], ['L16%62', 540, 860, 1, 0, 'out'], ['s7e', 560, 880, 1.08, -2, 'lin']], (w, e) => {
      fond(w, B(-700, -500, 2500, 3200, '#4fb3ff', 0)); const r = couche(w); fond(w, C.montagne(420, 1240, 1000, 420, 150)); const fr = new C.Frigo(w), cr = couche(w), ca = new Canard(w), gus = new C.Gus(w), dv = couche(w), m = couche(e);
      return t => { const u = t - T('L16%46'), k = io(cl(u / 1.15));
        r(rayons(420, 760, '#a8e2ff', 18, t, .9) + pluie(t, 16, tourne));
        fr.set({ x: 400, y: 850, s: .78, t, face: 'amour', rot: 3 * Math.sin(t * 7), sq: 1 + .03 * Math.sin(t * 14) }); cr(C.couronne(400 - 30 * Math.sin(t * 7) * .8, 428, .95, 3 * Math.sin(t * 7)));
        gus.set({ turn: .4, v: 'riche', open: 1, noeud: true, tor: -18, nua: -130, nfa: -12, fua: 128, ffa: 14, nth: 84, nsh: -8, fth: 70, fsh: -6, hand: 'open', fhand: 'open', rot: 16 + 5 * Math.sin(t * 16) }, lerp(570, 730, k), lerp(1010, 1290, k), 1, 1.12, t);
        ca.set({ x: 210, y: 1270, s: .7, t, face: 'rire', parle: voix(t), bras: [130 + 20 * Math.sin(t * 12), 130 - 20 * Math.sin(t * 12)], saut: 24 * Math.abs(Math.sin(t * 8)) });
        let j = ''; for (let i = 0; i < 12; i++) { const q = (u * 1.8 + h(i)) % 1; j += piece(lerp(570, 730, k) - 60 - 260 * q * h(i + 3), lerp(990, 1270, k) - 240 * q * h(i + 6) + 260 * q * q, .8, 0, Math.cos(t * 9 + i)); } dv(j);
        m(bruit(t, 'L16%64', 's7e', 'YOUHOU !', 100, 740, 440, 7, '#ff5c9a')); };
    });
  }

  // ================================================================ s8 : chez le canard
  {
    const sc = S.scene(world, 's8', 'cut');
    const cache = E('g', {}); const mini = new Canard(cache);
    plan(sc, 's8', 'L17%44', [['s8', 540, 940, 1.02], ['L17%20', 540, 940, 1.08, 0, 'lin'], ['L17%44', 540, 1010, 1.5, 0, 'in']], (w, e) => {
      fond(w, C.cuisine({ fenetre: [180, 520], evier: false })); const fr = new C.Frigo(w), m = couche(e);
      return t => { const k = ressort((t - T('L17%10')) / .3); mini.set({ x: 10, y: -30, s: .56, t, face: 'malin', parle: voix(t), bras: [14, 100 + 20 * Math.sin(t * 14)] });
        fr.set({ x: 580, y: 1310, s: 1.62, ouvert: 122 * k, face: k ? 'amour' : 'calme', tremble: k ? 0 : 5, lum: 'or', t, dedans: mini.root.outerHTML }); m(bruit(t, 'L17%12', 'L17%44', 'COUCOU !', 118, 300, 400, -7, '#19b5b0')); };
    });
    plan(sc, 'L17%44', 'L18-.12', [['L17%44', 540, 960, 1.3], ['L17%62', 540, 900, 1.04, 0, 'out'], ['L18-.12', 540, 900, 1.12, 0, 'lin']], (w, e) => {
      fond(w, C.interieurFrigo() + O(520, 1290, 420, 52, '#ff6b5e', 9) + `<ellipse cx="520" cy="1288" rx="340" ry="36" fill="none" stroke="#ffd23f" stroke-width="9" stroke-dasharray="26 18"/>` + halo(880, 800, 330, '#ffe27a', .95) + L('M880,830 V1262 M830,1266 H930', OL, 24) + L('M880,830 V1262 M832,1266 H928', '#b9793f', 11) + P('M800,840 L836,700 H924 L960,840 Z', '#ffd23f', 9)
        + P('M250,1270 V900 C250,700 730,700 730,900 V1270 Z', '#ff9f5a', 10) + P('M300,1200 V920 C300,760 680,760 680,920 V1200 Z', '#ffb980', 0) + B(290, 1130, 400, 130, '#e07a30', 9, 30));
      const ca = new Canard(w); fond(w, B(210, 1040, 104, 236, '#ff9f5a', 10, 44) + B(666, 1040, 104, 236, '#ff9f5a', 10, 44)); const jo = couche(w), fl = couche(w), m = couche(e);
      return t => { const q = 5 * Math.sin(t * 62);
        ca.set({ x: 490 + q, y: 1220, s: .98, t, face: 'fier', parle: voix(t), bras: [44, 44], regard: [0, .3] });
        jo(G(P('M-190,-96 L0,-76 L190,-96 V96 L0,116 L-190,96 Z', '#fff', 9) + L('M0,-76 V116', OL, 6) + mot('LE CANARD', -95, -50, 38, OL, 5, 0, 'Anton') + mot('DU FROID', 95, -50, 38, OL, -5, 0, 'Anton') + B(-168, -14, 66, 62, '#8fdcff', 5) + L('M-86,-6 H-22 M-86,18 H-22 M-86,42 H-30 M24,0 H166 M24,26 H166 M24,52 H120', '#8f98ad', 7), 490 + q * 1.4, 1120, 1, 1.5 * Math.sin(t * 50)));
        fl([0, 1, 2, 3, 4].map(i => { const u = (t * .5 + h(i)) % 1; return C.flocon(100 + i * 215 + 20 * Math.sin(t * 2 + i), 430 + 800 * u, .5, t * 60 + i * 30); }).join('')); m(bruit(t, 'L17%66', 'L18-.12', 'GLAGLA !', 118, 300, 560, -7, '#4fb3ff')); };
    });
    // la question
    plan(sc, 'L18-.12', FIN, [['L18-.12', 540, 900, 1], ['L18%44', 530, 890, 1.08, 0, 'lin'], ['L18%50', 590, 880, 1.02, 0, 'snap'], ['L18e', 580, 880, 1.08, 0, 'lin'], ['L18e+.2', 560, 860, 1.16, 2, 'snap'], [FIN, 560, 860, 1.2, 2, 'lin']], (w, e) => {
      fond(w, C.cuisine({ fenetre: [860, 480], evier: false })); const fr = new C.Frigo(w), pg = new C.Pingouin(w), ca = new Canard(w), dv = couche(w);
      return t => { const a = T('L18%48'), k = ressort((t - a) / .4), f = T('L18e+.15'), g = ressort((t - f) / .35), e2 = out((t - T('L18-.12')) / .5);
        fr.set({ x: 160, y: 1180, s: .95, t, ouvert: k ? 118 : 0, face: k ? 'choc' : 'calme', regard: [1, 0], tremble: k ? 0 : 3 });
        pg.set({ x: 850, y: lerp(2100, 1470, k), s: 1.45, t, face: t > f ? 'joie' : 'serieux', bras: [30, 30], cuil: false, regard: [-.4, .1], rot: 5 + 3 * Math.sin(t * 5) });
        ca.set({ x: 440, y: lerp(1720, 1660, e2), s: lerp(1.75, 2.1, e2), t, face: 'malin', parle: voix(t), regard: [t > a && t < a + .5 ? 1 : 0, 0], penche: 4 * e2 + 2 * Math.sin(t * 2.2), bras: [12, 12] });
        dv(g ? glace(880, 1215, 1.6 * g, 10 + 5 * Math.sin(t * 7), 0, true) : ''); };
    });
  }
};

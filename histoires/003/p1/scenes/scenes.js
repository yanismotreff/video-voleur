// « Payé avec un arbre mort », partie 1 : 33 plans, un par phrase, calés sur L0..L32.
window.buildEpisode = (world, S) => {
  const {T, ups, eout, eio, clamp} = S, Q = window.C1, {OL, n, lerp, P, C, B, Li, Tr, G, Tx, mk, Perso} = Q;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const pr = (t, a, b) => clamp((t - T(a)) / (T(b) - T(a)));                  // progression brute 0..1
  const io = (t, a, b) => eio(pr(t, a, b)), out = (t, a, b) => eout(pr(t, a, b));
  const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2);
  const bell = (t, a, d) => { const k = (t - T(a)) / d; return k > 0 && k < 1 ? sin(k * Math.PI) : 0; };
  const mixp = (a, b, k) => { const o = {}; for (const c of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[c] ?? b[c], y = b[c] ?? a[c]; o[c] = typeof x === 'number' && typeof y === 'number' ? lerp(x, y, k) : k < .5 ? x : y; } return o; };
  const DEB = {tor: 9, hd: -3, nua: 6, nfa: 14, fua: -4, ffa: 16, nth: 4, nsh: -5, fth: -4, fsh: -4};   // Firmin debout, dos voûté

  // un plan : groupe visible entre a et b, avec sa caméra [[quand, cx, cy, zoom, rot, ease]…]
  const plan = (sc, a, b, cam, fn) => {
    const g = FX.g(sc.svg), A = T(a), Z = T(b);
    ups.push(t => { g.style.display = t >= A && t < Z ? '' : 'none'; });
    const W = FX.g(g); FX.cam(W, cam);
    const anim = f => ups.push(t => { if (t >= A && t < Z) f(t, t - A); });
    fn({W, g, svg: sc.svg, anim, vif: (p, f) => { const q = mk(p); anim((t, d) => { q.innerHTML = f(t, d); }); return q; }});
  };
  // mot de bruitage : étoile et lettres dans le dessin
  const mot = (g, txt, x, y, rot, a, b, f = '#ffd02e', size = 120, col = '#fff') => {
    const o = mk(g), q = mk(o), L = txt.length * size * .25;
    q.setAttribute('transform', `translate(${x},${y}) rotate(${rot})`);
    const e = mk(q); e.setAttribute('transform', `scale(${n(Math.max(1, L / (size * .74)) * 100) / 100},1)`);
    FX.burst(e, 0, 0, size * .76, size * 1.04, 12, f, OL, 8, Math.round(x + y));
    q.insertAdjacentHTML('beforeend', Tx(txt, 0, size * .35, size, col, `stroke="${OL}" stroke-width="${size * .15}" stroke-linejoin="round" paint-order="stroke"`));
    FX.popIn(o, a, .3, x, y); const A = T(a), Z = T(b);
    ups.push(t => { o.style.display = t >= A && t < Z ? '' : 'none'; });
  };
  const eclats = (x, y, k, r, f = '#ffd02e', nb = 9) => k <= 0 || k >= 1 ? '' : [...Array(nb)].map((_, i) => { const a = i * 6.283 / nb + .3, q = r * eout(k); return G(P('M-7,0 L0,-26 L7,0 L0,9 Z', f, 4), x + cos(a) * q, y + sin(a) * q, 1 - k * .6, a * 57.3 + 90); }).join('');
  const poussiere = (x, y, k, w = 160, f = '#f6d79a') => k <= 0 || k >= 1 ? '' : [-1, -.5, .5, 1].map((s, i) => C(x + s * w * (.35 + .65 * eout(k)), y - 16 * eout(k) - (i % 2) * 14, 40 * (1 - k * .55), 28 * (1 - k * .55), f, 5, `opacity="${n(1 - k * k)}"`)).join('');
  const brin = (x, y) => Li(`M${x},${y} q-6,-22 -16,-28 M${x},${y} q2,-24 8,-34 M${x},${y} q8,-16 20,-20`, '#a8782a', 5);
  const fin = i => `L${i}-0.16`;

  // ================================================================ s1 : la paye, l'île, la poche
  {
    const sc = S.scene(world, 's1', 'cut');
    // L0 gros plan : l'arbre mort tombe dans les bras de Firmin
    plan(sc, 0, fin(1), [[0, 540, 860, 1.05], [.3, 540, 870, 1], ['L0%60', 540, 840, 1.05], ['L0%68', 540, 800, 1.12, 0, 'back'], ['L1', 540, 790, 1.16]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'jour');
      const or = mk(W); FX.rays(or, 540, 760, 18, '#ff9f1f', .4, 9);
      vif(W, t => Q.soleil(880, 470, 78, t) + Q.mer(1010, 200, t) + Q.sable(1140));
      const pl = mk(W), f = new Perso(W, 'firmin'), dev = mk(W);
      anim(t => {
        const k = clamp(.5 + t / .3), choc = bell(t, .2, .5), riche = t > T('L0%66');
        or.style.opacity = riche ? 1 : .35;
        f.tete({...DEB, tor: 5 - choc * 10, hd: -3 + (riche ? -5 : 7 * pr(t, 'L0%25', 'L0%40')), turn: .62, nua: 34, nfa: 92, fua: 10, ffa: 112, face: riche ? 'ravi' : t < T('L0%28') ? 'cri' : 'surpris', open: .6 + .4 * sin(t * 9), regy: riche ? 0 : .8, hand: 'open', mo: riche ? 1 : 0}, 420, 655 + choc * 26, 1, 2.45, t);
        f.entre.innerHTML = G(Q.arbre({H: 212, racines: 1, t}), lerp(70, 2, k), lerp(-90, 0, eout(k)), 1, lerp(62, 40, k) + 2.5 * sin(t * 2.6));
        let s = eclats(560, 900, (t - .16) / .6, 420, '#fff');
        const q = pr(t, .5, 'L0%64'); if (q > 0 && q < 1) s += G(P('M0,-34 Q26,-8 0,34 Q-26,-8 0,-34 Z', '#b98142', 5) + Li('M0,-26 V44', '#7a4a20', 4), 760 + 90 * sin(q * 9), 560 + q * 700, 1.3, 60 * sin(q * 9));
        let or2 = ''; if (riche) for (let i = 0; i < 11; i++) { const u = ((t - T('L0%66')) * .62 + i * .37) % 1, x = 90 + (i * 197) % 900, vis = t - T('L0%66') > ((i * .37) % 1) * .5; if (vis) or2 += G(Q.sou(40), x, 330 + u * 960, [cos(t * 6 + i), 1], 0, `opacity="${n(u > .85 ? (1 - u) / .15 : u < .08 ? u / .08 : 1)}"`); }
        dev.innerHTML = s; pl.innerHTML = or2;
      });
      mot(W, 'CRAC !', 770, 1190, -12, .12, 'L0%45', '#ff5a3c', 120);
    });
    // L1 plan large : l'île sèche
    plan(sc, fin(1), fin(2), [[fin(1), 540, 800, 1.16], ['L1%45', 540, 850, 1, 0, 'out'], ['L2', 570, 880, 1.05]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'cuisant');
      vif(W, t => Q.soleil(760, 540, 170, t) + Q.nuage(170 + 12 * sin(t * .5), 420, .7) + Q.mer(860, 1500, t));
      mk(W, P('M-40,1240 Q20,1010 250,960 Q520,900 800,955 Q1080,1010 1130,1240 Q1080,1400 540,1410 Q0,1400 -40,1240 Z', '#fff0b8', 7) + P('M0,1230 Q50,1030 260,980 Q520,925 790,975 Q1040,1030 1085,1230 Q1030,1370 540,1376 Q50,1370 0,1230 Z', '#e5a13c', 6)
        + G(Q.ecole(), 850, 1010, .52) + G(Q.cabane(), 235, 1040, .62) + G(Q.puits(), 585, 985, .42) + brin(420, 1090) + brin(700, 1080) + brin(930, 1160) + brin(140, 1200) + Li('M330,1290 l40,-14 l26,16 l50,-20 M700,1310 l36,-12 l30,14 M880,1240 l30,10 l26,-12', '#c67f22', 6));
      const o = mk(W), pel = mk(W), f = new Perso(W, 'firmin'), ch = mk(W);
      anim((t, d) => {
        const x = lerp(250, 640, clamp(d / 4.2)), y = 1290, p = {...Toon.cycle(t * 6.2, .8, 'walk'), tor: 11, face: 'effort', nua: 40, nfa: 112, sueur: 1};
        f.set(p, x, y, 1, .74, t); const h = f.at('hand');
        o.innerHTML = C(x - 10, y + 2, 90, 14, '#b06a1a', 0, 'opacity=".6"') + [0, 1, 2, 3].map(i => C(x - 80 - i * 58, y + 2 + (i % 2) * 12, 15, 6, '#c67f22', 0)).join('');
        pel.innerHTML = G(Q.pelle(), h[0] - 104, h[1] - 86, .62, 128);
        ch.innerHTML = [0, 1, 2].map(i => Li(`M${150 + i * 300},${n(900 - ((t * 60 + i * 40) % 120))} q24,-24 0,-48 t0,-48`, '#fff', 8, 'opacity=".45"')).join('');
      });
      mot(W, 'FIRMIN', 430, 660, -5, 'L1%12', 'L1%52', '#4cc7f0', 110);
    });
    // L2 très gros plan : la poche retournée
    plan(sc, fin(2), 's1e', [[fin(2), 540, 860, 1.08], ['L2%60', 540, 890, 1.1], ['s1e', 540, 890, 1.14]], ({W, svg, anim, vif}) => {
      FX.rect(W, -400, -400, 1900, 2800, FX.lin(svg, [[0, '#ff7a4a'], [1, '#ffc04a']])); FX.rect(W, -400, -400, 1900, 2800, FX.dots(svg, '#ff5a2e', 46, 11, .45));
      const f = new Perso(W, 'firmin', {brasDevant: true}), o = mk(W);
      anim(t => {
        const tire = back(pr(t, fin(2), 'L2%22')), chute = pr(t, 'L2%42', 'L2%66');
        f.tete({...DEB, tor: 7, hd: 13, turn: .55, nua: -22, nfa: 104 - tire * 8, fua: 16, ffa: 62, hand: 'fist', fhand: 'open', face: chute < 1 ? 'gene' : 'triste', regy: 1, look: .4, sueur: 1}, 430, 650, 1, 1.95, t);
        const h = f.at('hand'), m = f.at('fhand'), px = h[0] + 8, py = h[1];
        let s = P(`M${n(px - 60)},${n(py - 34)} Q${n(px - 70 - 12 * sin(t * 5))},${n(py + 60 + tire * 90)} ${n(px + 6 + 14 * sin(t * 5))},${n(py + 70 + tire * 110)} Q${n(px + 84)},${n(py + 60 + tire * 80)} ${n(px + 62)},${n(py - 34)} Z`, '#fff3d8', 9) + Li(`M${n(px - 20)},${n(py + 20)} q-10,60 4,110 M${n(px + 24)},${n(py + 20)} q12,50 0,96`, '#d9c096', 7);
        const cx = lerp(px + 10, m[0] + 14, chute), cy = lerp(py + 170, m[1] - 62, chute) - 190 * sin(chute * 3.14) - 40 * abs(sin((t - T('L2%66')) * 9)) * Math.exp(-Math.max(0, t - T('L2%66')) * 4) * (chute >= 1 ? 1 : 0);
        if (t > T('L2%42')) s += G(Q.piece(62), cx, cy, [chute < 1 ? cos(t * 17) : 1, 1], 0);
        if (chute >= 1) s += G(Q.etincelle(), cx + 44, cy - 46, .5 + .4 * abs(sin(t * 5)), t * 60);
        const q = pr(t, 'L2%12', 's1e'); if (q > 0) s += G(Q.mite(t), 600 + 210 * q + 50 * sin(t * 5), 1010 - q * 560 + 30 * sin(t * 7), 1.15, 18 * sin(t * 4));
        o.innerHTML = s;
      });
      mot(W, 'CLING !', 760, 1215, 6, 'L2%66', 's1e', '#4cc7f0', 88);
    });
  }

  // ================================================================ s2 : la sécheresse et le puits
  {
    const sc = S.scene(world, 's2', 'zoom');
    // L3 au ras du sol : le lézard et le seau vide
    plan(sc, 's2', fin(4), [['s2', 500, 900, 1.05], ['L3%60', 540, 880, 1.1], [fin(4), 580, 900, 1.2]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'cuisant');
      vif(W, t => Q.soleil(300, 640, 150, t));
      mk(W, P('M-300,850 Q100,800 420,846 T1400,836 V950 H-300 Z', '#c9822e', 7) + G(Q.ecole(), 900, 846, .5) + B(-400, 900, 1900, 1600, '#dd9440', 7)
        + Li('M-100,1010 L90,980 L200,1030 L380,985 L520,1040 L700,980 L880,1030 L1200,990 M90,980 L60,910 M380,985 L420,905 M700,980 L680,905 M200,1030 L150,1150 L330,1220 L520,1040 M520,1040 L620,1190 L880,1030 M150,1150 L-100,1200 M330,1220 L280,1420 L560,1500 L620,1190 M620,1190 L860,1290 L1200,1200 M860,1290 L820,1500 M560,1500 L600,1700 L280,1420 L60,1500', '#8a4a16', 13) + Li('M90,986 L200,1036 L380,991 M520,1046 L700,986', '#f4bb6a', 5));
      const o = mk(W);
      anim((t, d) => {
        const arr = eout(clamp(d / .9)), tape = bell(t, 'L3%72', .5), fatig = t > T('L3%74');
        o.innerHTML = C(800, 1206, 130, 22, '#8a4a16', 0, 'opacity=".6"') + G(Q.seau(), 800, 1204, 1.75, 5 * sin(t * 3) * (1 - pr(t, 'L3', 'L3%60')) - tape * 13) + C(lerp(-250, 340, arr), 1206, 300, 20, '#8a4a16', 0, 'opacity=".5"')
          + G(Q.lezard({t, marche: arr < 1 ? 1 : 0, langue: fatig ? 0 : bell(t, 'L3%26', .55) + bell(t, 'L3%50', .5), humeur: fatig ? 'epuise' : t < T('L3%22') && arr >= 1 ? 'surpris' : 'calme', tete: fatig ? 10 : -8 * pr(t, 'L3%40', 'L3%60')}), lerp(-280, 340, arr) + tape * 24, 1206, 1.28)
          + [0, 1].map(i => { const q = (t * .6 + i * .5) % 1; return fatig ? G(Q.goutte(), 560 + i * 40, 1010 + q * 110, .7, 0, `opacity="${n(1 - q)}"`) : ''; }).join('');
      });
      mot(W, 'VIDE !', 790, 640, 7, 'L3%74', fin(4), '#ff5a3c', 104);
    });
    // L4 contre-plongée : l'homme au chapeau noir devant son puits
    plan(sc, fin(4), fin(5), [[fin(4), 540, 1080, 1.5], ['L4%45', 540, 860, 1, 0, 'out'], ['L4%60', 540, 860, 1], [fin(5), 540, 800, 1.1, -2]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'violet'); FX.rays(W, 540, 900, 16, '#ff9ac0', .2, 5);
      mk(W, P('M-300,1230 Q540,1160 1400,1230 V2400 H-300 Z', '#8a4f6a', 8) + G(Q.puits({sombre: 1}), 540, 1200, 2.05));
      const om = mk(W, C(540, 1290, 330, 34, '#3a1838', 0, 'opacity=".7"')), v = new Perso(W, 'noir', {brasDevant: true}), o = mk(W);
      anim(t => {
        const r = pr(t, 'L4%50', 'L4%62');
        v.set({tor: -2, hd: lerp(12, -4, r), turn: .97, nua: 24, nfa: -98, fua: 22, ffa: -104, nth: 12, nsh: -8, fth: 12, fsh: -8, face: r > .5 ? 'mechant' : 'neutre', look: .8 * sin(t * 1.4), chap: .25 * (1 - r)}, 540, 1290, 1, 1.72, t);
        const nk = v.at('neck'), g = pr(t, 'L4%62', 'L4%84');
        o.innerHTML = g > 0 ? G(Q.etincelle('#fffbe0'), nk[0] + 18, nk[1] + 175, 1.7 * sin(Math.min(1, g) * 3.14) + .35 + .2 * sin(t * 6), t * 50) : '';
      });
    });
    // L5 plan moyen : un verre minuscule contre un tas de pièces
    plan(sc, fin(5), 's2e', [[fin(5), 540, 880, 1], ['s2e', 480, 900, 1.09]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'jour');
      vif(W, t => Q.mer(780, 160, t) + Q.sable(900));
      const file = mk(W), v = new Perso(W, 'noir'), o = mk(W);
      anim((t, d) => {
        const av = 26 * sin(d * 1.3);
        file.innerHTML = G(Q.puits(), 130, 1080, .95) + [['#d9574a', 0, 1], ['#3f9f8f', 2, 0], ['#e0a030', 1, 1], ['#6a5ac0', 0, 0]].map((h, i) => G(Q.habitant(h[0], {t, ph: i * 1.4, coiffe: h[1], las: 1, v: 1.2}), 1010 - i * 108 - av, 1130 - i * 6, [-1.08, 1.08])).reverse().join('');
        const pr1 = back(pr(t, 'L5%8', 'L5%30')), ra = sin(t * 5);
        v.set({tor: 6, hd: 4, turn: .45, nua: 20 + 12 * ra, nfa: 62 + 10 * ra, fua: 30 + 48 * pr1, ffa: 44 - 34 * pr1, face: pr1 > .6 ? 'mechant' : 'malin', fhand: 'fist', hand: 'open', look: .6, nth: 10, fth: -6}, 300, 1270, 1, 1.42, t);
        const h = v.at('fhand'), nb = Math.floor(lerp(8, 30, pr(t, fin(5), 's2e')));
        let s = B(60, 1130, 640, 34, '#b97a3e', 8, 6) + B(100, 1162, 40, 190, '#8a5427', 7) + B(620, 1162, 40, 190, '#8a5427', 7) + B(170, 1190, 410, 92, '#fff3d8', 7, 8) + Tx('1 VERRE = 10 €', 375, 1256, 64, '#c4302e');
        for (let i = 0; i < nb; i++) { const row = i < 9 ? 0 : i < 16 ? 1 : i < 22 ? 2 : i < 27 ? 3 : 4, st = [0, 9, 16, 22, 27][row], c = [9, 7, 6, 5, 3][row]; s += G(Q.sou(25), 390 + (i - st - (c - 1) / 2) * 42 + (i * 7 % 9), 1106 - row * 34, 1, i * 20); }
        for (let i = 0; i < 3; i++) { const q = (t * 1.3 + i / 3) % 1; s += G(Q.sou(25), lerp(760, 420, q), 960 - 200 * sin(q * 3.14) + q * 90, [cos(t * 12 + i), 1]); }
        s += G(Q.verre(.75), h[0] + 14, h[1] + 24, .74) + (((t - T('L5')) % 1.1) < .55 ? G(Q.goutte(), h[0] + 14, h[1] + 50 + 130 * ((t - T('L5')) % 1.1), .55) : '');
        o.innerHTML = s;
      });
      mot(W, 'CLING CLING !', 740, 520, -5, 'L5%40', 's2e', '#ff8f2b', 70);
    });
  }

  // ================================================================ s3 : trois mois de travail, la paye
  {
    const sc = S.scene(world, 's3', 'whip');
    // L6 plan large : le jardin du méchant
    plan(sc, 's3', fin(7), [['s3', 540, 870, 1], [fin(7), 500, 910, 1.1]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'cuisant');
      vif(W, (t, d) => { const q = clamp(d / 3.1) * 3 % 1; return Q.soleil(lerp(80, 1000, q), 640 - 230 * sin(q * 3.14), 80, t); });
      mk(W, Q.barriere(-60, 1160, 900, 170, '#b06ad0') + Q.sable(890, {f: '#c98a4a', f2: '#94591f'}) + [0, 1, 2].map(i => Li(`M-100,${1010 + i * 90} Q300,${990 + i * 90} 700,${1012 + i * 90}`, '#8a4f1c', 20)).join('') + G(Q.puits(), 940, 960, .55));
      const o1 = mk(W), v = new Perso(W, 'noir'), o2 = mk(W), f = new Perso(W, 'firmin', {ph: 1}), o3 = mk(W);
      anim((t, d) => {
        const c = (d * 1.55) % 1, up = c < .6 ? eio(c / .6) : 1 - eout((c - .6) / .16 > 1 ? 1 : (c - .6) / .16), b = 5 * sin(t * 2);
        o1.innerHTML = C(790, 1210, 250, 30, '#7a4316', 0, 'opacity=".75"') + Tr('M880,1200 V700', '#fff3d8', 16) + P('M560,760 Q640,560 880,560 Q1110,560 1190,760 Q1110,722 1040,760 Q960,722 880,760 Q800,722 720,760 Q640,722 560,760 Z', '#7b3fa8', 8) + P('M720,760 Q760,600 880,560 Q990,600 1040,760 Q960,722 880,760 Q800,722 720,760 Z', '#b06ad0', 6) + Tr('M690,1208 L720,1110 H890 L960,930 M880,1110 L900,1208', '#8a5427', 16);
        const boit = bell(d, .5, .9) + bell(d, 1.9, .9);
        v.set({...Toon.P.sit, tor: -14, hd: 6 - boit * 16, nua: 46 + boit * 34, nfa: 66 + boit * 30, fua: 20, ffa: 50, face: boit > .4 ? 'croque' : 'malin', turn: .4}, 830, 1212, -1, 1.12, t);
        const h = v.at('hand'); o2.innerHTML = G(Q.verre(.9 - d * .12) + B(-18, -66, 18, 18, '#e8fbff', 3, 3) + Li('M6,-60 L26,-140', '#ff5a7a', 7), h[0] - 14, h[1] + 34, .8, boit * 14);
        f.set({tor: lerp(38, 6, up), hd: 4, nua: lerp(58, 158, up), nfa: 24, fua: lerp(64, 166, up), ffa: 20, nth: 26, nsh: -30, fth: -18, fsh: -8, face: 'effort', sueur: 1, turn: .3}, 190, 1285, 1, 1.02, t);
        const m = f.at('hand'), a = lerp(112, -28, up);
        o3.innerHTML = G(Q.pioche(), m[0], m[1], .66, a) + poussiere(500, 1262, (c - .74) / .26, 90, '#e8b878');
      });
      // calendrier : trois mois qui passent
      vif(W, (t, d) => { const i = Math.min(2, Math.floor(d / 1.03)), q = (d / 1.03) % 1, nom = ['JUIN', 'JUILLET', 'AOÛT'], pg = m => B(-130, -90, 260, 190, '#fffdf6', 8, 10) + B(-130, -90, 260, 56, '#e2483a', 8, 10) + Tx(nom[m], 0, 62, 86);
        return G(pg(i) + (i > 0 && q < .4 ? G(pg(i - 1), q * 300, q * 520, 1, q * 110, `opacity="${n(1 - q * 2.4)}"`) : ''), 250, 460, 1, -5 + 2 * sin(t * 3)); });
    });
    // L7 plan moyen : l'arbre vole vers Firmin
    plan(sc, fin(7), fin(8), [[fin(7), 560, 880, 1], ['L7%50', 560, 880, 1.02], ['L7%74', 500, 870, 1.08, -2, 'out'], [fin(8), 500, 870, 1.12, -2]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'jour');
      vif(W, t => Q.nuage(560 + 20 * sin(t * .6), 430, .8) + Q.mer(820, 120, t));
      mk(W, Q.barriere(560, 1300, 1080, 290, '#b06ad0', 90) + Q.sable(1050));
      const v = new Perso(W, 'noir'), o = mk(W), f = new Perso(W, 'firmin'), o2 = mk(W);
      FX.streaks(W, -200, 1300, 560, 1000, 14, '#fff', 'L7%50', 'L7%70', 3200);
      anim(t => {
        const lance = pr(t, 'L7%36', 'L7%48'), vol = pr(t, 'L7%48', 'L7%70'), choc = bell(t, 'L7%70', .5), pris = vol >= 1, k = eio(lance);
        v.set({tor: lerp(-10, 24, k), hd: 0, nua: lerp(-58, 70, k), nfa: lerp(-14, 4, k), fua: -20, ffa: 40, nth: 24, nsh: -10, fth: -18, fsh: -6, face: lance > .2 ? 'mechant' : 'malin', turn: .4, hand: 'fist'}, 770, 1270, -1, 1.25, t);
        const h = v.at('hand'), bx = 300, by = 850;
        if (!pris) { const x = lerp(h[0], bx, vol), y = lerp(h[1] + 60, by, vol) - 170 * sin(vol * 3.14); o.innerHTML = G(G(Q.arbre({H: 270, racines: 1, t}), 0, 130), x, y, 1, 12 - vol * 700); } else o.innerHTML = '';
        const tend = pr(t, 'L7%4', 'L7%20');
        f.set(pris ? {...DEB, tor: 6 - choc * 26, hd: -4 - choc * 12, nua: 36, nfa: 88, fua: 42, ffa: 76, face: 'surpris', turn: .5, hand: 'open', nth: 8 - choc * 26} : {...DEB, nua: lerp(6, 46, eio(tend)), nfa: lerp(12, 56, eio(tend)), hand: 'open', face: vol > 0 ? 'cri' : 'doux', turn: .45, look: .5}, 250 - (pris ? 30 : 0), 1285, 1, 1.32, t);
        f.entre.innerHTML = pris ? G(Q.arbre({H: 212, racines: 1, t}), 4, 0, 1, 42 + choc * 14) : '';
        o2.innerHTML = eclats(330, 860, (t - T('L7%70')) / .5, 300, '#ffd02e', 11);
      });
      mot(W, 'PAF !', 700, 470, 6, 'L7%70', fin(8), '#ff5a3c', 112);
    });
    // L8 gros plan : le gros rire, le portail claque
    plan(sc, fin(8), 's3e', [[fin(8), 540, 860, 1], ['L8%72', 540, 830, 1.1], ['L8%74', 540, 860, 1, 0, 'snap'], ['s3e', 540, 870, 1.03]], ({W, svg, anim, vif}) => {
      FX.rect(W, -400, -400, 1900, 2800, FX.lin(svg, [[0, '#ff4f5e'], [1, '#ffb03a']])); FX.rays(W, 540, 800, 20, '#fff0a0', .3, 14);
      const v = new Perso(W, 'noir', {brasDevant: true}), o = mk(W), pg = mk(W);
      anim(t => {
        const r = sin(t * 21), q = pr(t, 'L8%60', 'L8%74');
        v.tete({tor: -6 + 1.5 * r, hd: -9 + 3 * r, turn: .9, nua: 26, nfa: -72, fua: 26, ffa: -72, hand: 'open', fhand: 'open', face: 'rire', open: 1.1 + .4 * r, ventre: 7 * r, chapr: 5 * r}, 540, 735 + 10 * r, 1, 2.2, t);
        o.innerHTML = [0, 1, 2].map(i => { const u = (t * .9 + i / 3) % 1, g = i % 2 ? 1 : -1; return G(Tx('HA !', 0, 0, 110, '#fff', `stroke="${OL}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"`), 540 + g * (320 + 40 * u), 640 - 260 * u, .7 + .5 * u, g * 14, `opacity="${n(u > .75 ? (1 - u) * 4 : 1)}"`); }).join('');
        const gr = d => { let s = ''; for (let i = 0; i < 3; i++) s += Tr(`M${50 + i * 122},420 V1700`, '#4a4058', 26, 16) + P(`M${26 + i * 122},426 L${50 + i * 122},340 L${74 + i * 122},426 Z`, '#ffc83a', 7); s += Tr('M420,1010 V1700 M505,1010 V1700', '#4a4058', 26, 16) + Tr('M294,1010 H540', '#4a4058', 30, 16); return s + Tr('M0,560 H294 M0,1230 H540', '#4a4058', 32, 16); };
        const x = lerp(-640, 0, q * q); pg.innerHTML = G(gr(), x, 0) + G(gr(), 1080 - x, 0, [-1, 1]);
      });
      mot(W, 'CLAC !', 540, 1150, -6, 'L8%74', 's3e', '#ffd02e', 140);
      S.shake('L8%74', .4, 26);
    });
  }

  // ================================================================ s4 : Firmin soigne l'arbre
  {
    const sc = S.scene(world, 's4', 'zoom');
    // L9 de dos au coucher du soleil
    plan(sc, 's4', fin(10), [['s4', 540, 860, 1.12], [fin(10), 540, 850, 1]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'soir');
      vif(W, t => Q.soleil(540, 800, 210, t, '#fff0b0', '#ff8f3a') + Q.mer(860, 180, t) + Li(`M${n(470 + 10 * sin(t * 2))},900 h140 M${n(430 - 10 * sin(t * 2))},940 h220`, '#fff0b0', 9));
      mk(W, Q.sable(980, {f: '#d9823a', f2: '#a8541f'}) + G(Q.cabane(), 880, 1030, .5));
      const o = mk(W), f = new Perso(W, 'firmin', {dos: true}), ar = mk(W);
      anim((t, d) => {
        const k = clamp(d / 3.4), s = lerp(1.42, 1.1, k), y = lerp(1330, 1180, k), x = lerp(430, 560, k), m = sin(t * 5.4), z = lerp(8, -4, k);
        o.innerHTML = P(`M${n(x - 40)},${n(y - 6)} L${n(x + 40)},${n(y - 6)} L${n(x + 10)},1900 L${n(x - 240)},1900 Z`, '#8a3a2a', 0, 'opacity=".35"') + [0, 1, 2, 3, 4].map(i => C(x - 40 - i * 26 + (i % 2) * 62, y + 40 + i * 44, 22, 9, '#a8541f', 0)).join('');
        f.set({tor: 2 + 3 * m, hd: 8, turn: 1, nua: 26, nfa: -96, fua: 30, ffa: -104, nth: 5, nsh: -5 - 26 * Math.max(0, m), fth: 5, fsh: -5 - 26 * Math.max(0, -m), nft: -30, fft: -30, lift: 6 * abs(m)}, x, y, 1, s, t);
        const nk = f.at('neck'), html = G(Q.arbre({H: 260, racines: 1, t}), nk[0] - 66 * s, nk[1] + 118 * s, s, z + 36 + 3 * m);
        ar.innerHTML = html; W.insertBefore(ar, f.t.root);
      });
      vif(W, t => [0, 1, 2].map(i => { const q = (t * .25 + i / 3) % 1; return Li(`M${n(-100 + q * 1300)},${n(470 + i * 90 + 20 * sin(q * 8))} q60,-26 120,0 q40,18 70,-6`, '#ffe8c0', 7, `opacity="${n(.7 * sin(q * 3.14))}"`); }).join(''));
    });
    // L10 à genoux devant la cabane
    plan(sc, fin(10), fin(11), [[fin(10), 560, 900, 1.05], ['L10%55', 580, 930, 1.12], [fin(11), 600, 940, 1.22]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'jour');
      vif(W, t => Q.nuage(860 + 16 * sin(t * .7), 440, .8) + Q.mer(860, 130, t));
      mk(W, G(Q.cabane(), 420, 1080, 1.5) + Q.sable(1070));
      const f = new Perso(W, 'firmin'), o = mk(W); W.insertBefore(o, f.t.root);
      const dv = mk(W);
      anim(t => {
        const c = (t - T('L10')) * 2.3, a = abs(sin(c * 3.14)), ch = 1 - a;
        o.innerHTML = G(Q.arbre({H: 440, t}), 740, 1262, 1, 3 * bell(c % 1, .4, .5));
        f.set({tor: 34, hd: 2, nua: 40 + a * 26, nfa: 26, fua: 52 + (1 - a) * 22, ffa: 24, nth: 6, nsh: -96, fth: 34, fsh: -122, nft: 40, fft: 40, hand: 'open', fhand: 'open', face: t < T('L10%62') ? 'decide' : 'doux', regy: .8, turn: .35}, 400, 1290, 1, 1.4, t);
        dv.innerHTML = P('M600,1292 Q640,1228 740,1222 Q850,1228 890,1292 Q740,1316 600,1292 Z', '#c67f22', 7) + Li('M660,1266 q30,-12 60,0 M770,1262 q30,-10 60,4', '#8a4f16', 6) + eclats(640, 1230, (c % 1) * 1.6, 90, '#f6d372', 6);
      });
      mot(W, 'TAP TAP', 850, 500, 6, 'L10%20', 'L10%72', '#4fbf3a', 68);
    });
    // L11 gros plan : la moitié du verre
    plan(sc, fin(11), fin(12), [[fin(11), 540, 860, 1], ['L11%55', 540, 900, 1.06], [fin(12), 540, 820, 1.12]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'aube');
      vif(W, t => { const k = pr(t, fin(11), fin(12)); return Q.soleil(lerp(620, 960, k), lerp(760, 420, k), 90, t); });
      mk(W, Q.sable(1060));
      const o = mk(W), f = new Perso(W, 'firmin'), dv = mk(W);
      anim(t => {
        const v = pr(t, 'L11%10', 'L11%22') - pr(t, 'L11%60', 'L11%72'), lev = io(t, 'L11%64', 'L11%82'), niv = lerp(.95, .48, pr(t, 'L11%18', 'L11%62'));
        o.innerHTML = G(Q.arbre({H: 520, t}), 850, 1290);
        f.tete({...DEB, tor: 24, hd: lerp(12, 2, lev), nua: lerp(52, 60, lev), nfa: lerp(20, 78, lev), fua: 10, ffa: 50, hand: 'fist', turn: .45, face: lev > .5 ? 'avale' : v > .5 ? 'doux' : 'neutre', regy: lerp(1, .6, lev), look: .8}, 330, 590, 1, 2.05, t);
        const h = f.at('hand'), rot = v * 82, a = rot * Q.R, gx = h[0] + 26, gy = h[1] + 60, bx = gx + sin(a) * 150 + 20, by = gy - cos(a) * 150 + 40;
        let s = '';
        if (v > .6) s += Li(`M${n(bx + 10)},${n(by)} Q${n(bx + 44)},${n(by + 60)} ${n(bx + 40 + 4 * sin(t * 30))},1262`, OL, 28) + Li(`M${n(bx + 10)},${n(by)} Q${n(bx + 44)},${n(by + 60)} ${n(bx + 40 + 4 * sin(t * 30))},1262`, '#5fd0f5', 16) + eclats(bx + 40, 1262, (t * 3) % 1, 70, '#5fd0f5', 7);
        s += C(850, 1290, 40 + 130 * pr(t, 'L11%22', 'L11%70'), 6 + 18 * pr(t, 'L11%22', 'L11%70'), '#a8641a', 0, 'opacity=".75"');
        s += G(Q.verre(niv), gx, gy, 1.75, rot);
        dv.innerHTML = s;
        W.insertBefore(dv, f.t.root.nextSibling);
      });
    });
    // L12 plan large : le village se moque
    plan(sc, fin(12), 's4e', [[fin(12), 540, 860, 1], ['L12%50', 540, 865, 1.02], ['s4e', 530, 865, 1.05]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'jour');
      vif(W, t => Q.mer(740, 140, t) + G([['#e2574a', 0], ['#2f9f8f', 2], ['#f0a02e', 1], ['#7a5ac8', 0], ['#e87aa8', 2], ['#3f8fd0', 1]].map((h, i) => G(Q.habitant(h[0], {t, ph: i * 1.9, coiffe: h[1], geste: i % 3 === 1 ? 'leve' : 'montre', rit: 1, v: 11}), 110 + i * 172, 1010 + 8 * abs(sin(t * 9 + i)), [i < 3 ? 1.15 : -1.15, 1.15])).join('')));
      mk(W, Q.barriere(-80, 1200, 1060, 170) + Q.sable(1050));
      const o = mk(W), f = new Perso(W, 'firmin');
      anim(t => {
        const b = io(t, 'L12%25', 'L12%60');
        o.innerHTML = G(Q.arbre({H: 330, t}), 640, 1285) + P('M560,1292 Q640,1250 720,1292 Z', '#c67f22', 6);
        f.set({...DEB, tor: 9 + b * 6 + 1.5 * sin(t * 3), hd: 2 + b * 6 + 3 * sin(t * 2.2), nua: lerp(8, 26, b), nfa: lerp(14, 58 + 6 * sin(t * 6), b), fua: lerp(-4, 34, b), ffa: lerp(16, 52, b), face: 'triste', regy: b * .7, chap: .15 * b, larme: b, turn: .5, hand: 'open', mo: -.3}, 380, 1300, 1, 1.12, t);
      });
      mot(W, 'HA ! HA ! HA !', 540, 440, -4, 'L12%8', 's4e', '#ff5a3c', 62);
    });
  }

  // ================================================================ s5 : la feuille, l'arbre géant
  {
    const sc = S.scene(world, 's5', 'flash');
    // L13 très gros plan : la feuille s'ouvre, l'œil derrière
    plan(sc, 's5', fin(14), [['s5', 540, 860, 1], ['L13%45', 520, 840, 1.08], [fin(14), 480, 800, 1.2]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'aube'); vif(W, t => Q.soleil(150, 480, 100, t));
      const f = new Perso(W, 'firmin'), o = mk(W);
      anim(t => {
        const k = back(pr(t, 'L13%42', 'L13%64')), b = pr(t, 'L13%14', 'L13%42'), app = io(t, 's5', 'L13%30');
        f.tete({...DEB, tor: 4, hd: 6, turn: .55, face: k > .3 ? 'ravi' : b > .1 ? 'surpris' : 'neutre', look: -.9, regy: .4, mo: k > .3 ? .7 : 0}, lerp(870, 760, app), 800, -1, 4.5, t);
        let s = Tr('M-120,1420 C120,1300 60,1080 240,960 S420,800 380,560', '#a39c98', 116, 18) + Li('M-60,1420 C170,1290 120,1090 280,980 S470,800 424,580', '#746c6c', 14) + Li('M60,1230 q20,-60 70,-90 M300,860 q50,-40 50,-100 M170,1040 l30,-34', '#746c6c', 9) + Tr('M300,900 Q200,820 120,800', '#a39c98', 44, 16);
        const gx = 376, gy = 800; s += C(gx, gy, 26 + 12 * b + 4 * sin(t * 18) * b * (1 - k), 22 + 10 * b, '#8fbf4a', 7);
        if (k > 0) { const w = 2 * sin(t * 2.4); s += G(Tr('M0,0 Q14,-40 6,-70', '#4fbf3a', 14) + G(P('M0,0 C-90,-50 -86,-190 10,-260 C96,-180 84,-50 0,0 Z', '#4fe03a', 9) + P('M0,0 C60,-50 78,-170 10,-256 Q30,-120 0,0 Z', '#2fb832', 0) + Li('M0,-6 Q18,-120 8,-226 M10,-80 l-38,-34 M12,-130 l-32,-34 M10,-80 l36,-26 M13,-130 l30,-28', '#1f8a2a', 7), 6, -66, 1), gx, gy, [k * 1.15, k * 1.15], -24 + 20 * k + w * 2); s += G(Q.etincelle('#fffbe0'), gx + 90, gy - 330, .7 + .4 * sin(t * 6), t * 40) + G(Q.etincelle('#fffbe0'), gx - 150, gy - 220, .5 + .3 * sin(t * 7 + 2), -t * 40); }
        o.innerHTML = s + eclats(gx, gy - 60, (t - T('L13%42')) / .6, 260, '#c8ff6a', 10);
      });
      mot(W, 'POP !', 260, 1130, -8, 'L13%43', 'L13%95', '#4fbf3a', 120);
    });
    // L14 plan large : l'arbre monte d'un coup
    plan(sc, fin(14), 's5e', [[fin(14), 540, 1020, 1.32], ['L14%35', 540, 1010, 1.3], ['L14%66', 540, 860, 1, 0, 'back'], ['s5e', 540, 850, 1.03]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'jour'); FX.rays(W, 640, 700, 18, '#fff', .28, 5);
      vif(W, t => Q.nuage(170 + 14 * sin(t * .6), 470, .75) + Q.mer(900, 140, t));
      mk(W, G(Q.cabane(), 760, 1100, 1.0) + Q.sable(1080));
      const o = mk(W), f = new Perso(W, 'firmin'), dv = mk(W);
      anim(t => {
        const k = pr(t, 'L14%32', 'L14%64'), g = back(k), tr = k > 0 && k < 1 ? 4 * sin(t * 60) : 0, tombe = pr(t, 'L14%50', 'L14%66');
        o.innerHTML = C(600, 1262, 90 + 150 * g, 16 + 10 * g, '#a8641a', 0, 'opacity=".55"') + G(Q.arbre({H: 230 + 390 * g, feu: .28 + .72 * g, t}), 600 + tr, 1262);
        const ass = {tor: -16, hd: -10, nua: -42, nfa: 6, fua: -36, ffa: 8, nth: 78, nsh: -22, fth: 92, fsh: -30, face: 'cri', open: 1, turn: .4, hand: 'open', fhand: 'open', regy: -1}, deb = {...DEB, tor: 20, hd: 8, face: k > 0 ? 'surpris' : 'doux', nua: 40, nfa: 50, regy: .4};
        f.set(mixp(deb, ass, eio(tombe)), 260, 1290 + tombe * 6, 1, 1.02, t);
        dv.innerHTML = G(Q.arrosoir(), 860, 1290, .95, -90) + poussiere(230, 1290, (t - T('L14%66')) / .6, 170) + poussiere(600, 1264, (t - T('L14%34')) / .8, 220)
          + (k > .4 ? [...Array(7)].map((_, i) => { const q = ((t - T('L14%45')) * .5 + i * .14) % 1; return G(P('M0,-20 Q16,-4 0,20 Q-16,-4 0,-20 Z', '#4fd04a', 4), 340 + i * 95 + 30 * sin(q * 9 + i), 560 + q * 640, 1.1, 80 * sin(q * 7 + i), `opacity="${n(sin(q * 3.14))}"`); }).join('') : '');
      });
      mot(W, 'VROUUUM !', 660, 560, -8, 'L14%36', 'L14%80', '#ff8f2b', 84);
      S.shake('L14%36', .7, 14);
    });
  }

  // ================================================================ s6 : les pêches dorées
  {
    const sc = S.scene(world, 's6', 'zoom');
    // L15 contre-plongée : les pêches comme des lampes
    plan(sc, 's6', fin(16), [['s6', 540, 760, 1.2], ['L15%50', 540, 850, 1.02], [fin(16), 540, 860, 1.08, 2]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'crepuscule');
      FX.rect(W, -300, -300, 1700, 2500, FX.rad(svg, [[0, '#ffe27a', .85], [.5, '#ffc23a', .35], [1, '#ffc23a', 0]], .5, .42, .42));
      vif(W, t => { const N = [[90, 420, 190], [300, 360, 200], [560, 330, 220], [820, 370, 200], [1010, 440, 190], [180, 640, 170], [890, 650, 170], [400, 560, 180], [690, 560, 180]], mv = i => [9 * sin(t * 1.5 + i), 7 * cos(t * 1.3 + i)];
        let s = Q.sable(1440, {f: '#4a8a5a', f2: '#2f6a48'}) + Tr('M660,1470 C700,1260 860,1180 760,980 S560,820 610,600', '#a8703c', 88, 16) + Li('M700,1300 C780,1200 880,1140 790,990', '#7a4a20', 12) + Tr('M720,900 Q860,840 900,700 M600,760 Q460,720 380,600', '#a8703c', 36, 14);
        s += N.map((a, i) => C(a[0] + mv(i)[0], a[1] + mv(i)[1], a[2] + 8, a[2] * .82 + 8, OL, 0)).join('') + N.map((a, i) => C(a[0] + mv(i)[0], a[1] + mv(i)[1], a[2], a[2] * .82, '#1f9a48', 0)).join('') + N.map((a, i) => C(a[0] + mv(i)[0], a[1] + mv(i)[1] + a[2] * .2, a[2] * .8, a[2] * .55, '#4fd04a', 0)).join('');
        const F = [[120, 520], [270, 700], [230, 420], [400, 470], [480, 660], [560, 400], [640, 560], [780, 700], [760, 440], [900, 560], [950, 760], [120, 760], [990, 420], [390, 330], [880, 330]];
        return s + F.map((a, i) => { const k = back(pr(t, `s6+${n(.1 + i * .1)}`, `s6+${n(.4 + i * .1)}`)); if (k <= 0) return ''; const x = a[0] + mv(i)[0], y = a[1] + 10 * sin(t * 2 + i), l = 1 + .16 * sin(t * 3.4 + i * 1.9); return C(x, y, 92 * l * k, 92 * l * k, '#fff2a0', 0, 'opacity=".34"') + C(x, y, 66 * l * k, 66 * l * k, '#fff2a0', 0, 'opacity=".4"') + G(Q.peche(), x, y, 1.22 * k, 7 * sin(t * 1.6 + i)); }).join(''); });
      const f = new Perso(W, 'firmin'), lum = mk(W);
      anim(t => {
        const r = pr(t, 'L15%30', 'L15%45');
        f.tete({...DEB, tor: -4, hd: -20, turn: .5, nua: 16, nfa: 24, fua: lerp(20, 140, eio(r)), ffa: 14, hand: 'open', fhand: 'open', face: r > .3 ? 'ravi' : 'surpris', regy: -1, look: .3, mo: r}, 400, 1010, 1, 1.75, t);
        const h = f.at('head'); lum.innerHTML = [...Array(7)].map((_, i) => { const q = (t * .4 + i / 7) % 1; return G(Q.etincelle('#fff6c0'), 160 + i * 130, 1200 - q * 640, .5 * sin(q * 3.14), t * 60); }).join('') + C(h[0] + 20, h[1] - 10, 190, 190, '#ffd23a', 0, `opacity="${n(.13 + .04 * sin(t * 3))}"`);
      });
    });
    // L16 plan moyen : la première pêche pour la petite voisine
    plan(sc, fin(16), fin(17), [[fin(16), 540, 900, 1.02], ['L16%45', 560, 930, 1.08], ['L16%58', 590, 950, 1.14], [fin(17), 600, 960, 1.2]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'jour');
      vif(W, t => Q.mer(850, 160, t));
      mk(W, G(Q.cabane(), 900, 1050, 1.0) + Q.sable(1040)); vif(W, t => G(Q.arbre({H: 720, feu: 1, peche: 1, t, lueur: .4}), 170, 1240));
      const f = new Perso(W, 'firmin'), k = new Perso(W, 'fille', {ph: 1.3}), o = mk(W);
      anim(t => {
        const don = io(t, 'L16%6', 'L16%28'), pris = pr(t, 'L16%36', 'L16%46'), cr = t > T('L16%60'), mach = t > T('L16%66');
        f.set({tor: lerp(16, 46, don), hd: lerp(0, -16, don), nua: lerp(40, 84, don) - pris * 24, nfa: 12, fua: 10, ffa: 60, nth: 22, nsh: -34, fth: -12, fsh: -16, hand: 'open', face: pris > .8 ? 'joie' : 'doux', turn: .4}, 330, 1290, 1, 1.32, t);
        const e = io(t, 'L16%30', 'L16%42'), b = io(t, 'L16%48', 'L16%60');
        k.set({tor: 2 + b * 2, hd: lerp(-14, 2, b), nua: lerp(lerp(12, 88, e), 58, b), nfa: lerp(lerp(70, 6, e), 74, b), fua: lerp(lerp(12, 80, e), 52, b), ffa: lerp(lerp(74, 10, e), 78, b), hand: 'open', fhand: 'open', face: mach ? 'croque' : cr ? 'cri' : pris > .5 ? 'ravi' : don > .5 ? 'surpris' : 'triste', regy: cr ? 0 : -.7, turn: .5, lift: mach ? 16 * abs(sin(t * 7)) : 0}, 760, 1290, -1, 1.42, t);
        const h = f.at('hand'), g = k.at('hand'), q = eio(pris), x = lerp(h[0] + 14, g[0] - 16, q), y = lerp(h[1] - 10, g[1] - 26, q) + 60 * sin(q * 3.14);
        o.innerHTML = C(x, y, 74 + 8 * sin(t * 4), 74 + 8 * sin(t * 4), '#fff2a0', 0, 'opacity=".45"') + G(Q.peche(cr ? 1 : 0), x, y, 1.18 - .22 * b, 0) + eclats(x + 10, y, (t - T('L16%60')) / .5, 130, '#ffb02e', 8);
      });
      mot(W, 'MIAM !', 850, 590, 6, 'L16%64', fin(17), '#ff8f2b', 72);
    });
    // L17 plan moyen : le marché
    plan(sc, fin(17), fin(18), [[fin(17), 540, 860, 1.06], [fin(18), 540, 890, 1]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'jour');
      vif(W, t => Q.mer(700, 200, t) + G(Q.bateau(t), 900 + 10 * sin(t), 800, .42) + B(-200, 850, 1500, 1200, '#d99a5a', 8) + Li('M-200,920 H1300 M-200,1000 H1300', '#a8692e', 6)
        + [['#e2574a', 1], ['#2f9f8f', 0], ['#7a5ac8', 2], ['#e87aa8', 0]].map((h, i) => G(Q.habitant(h[0], {t, ph: i * 2, coiffe: h[1], geste: 'leve', v: 6}), [70, 200, 880, 1010][i], 1040, 1.12)).join(''));
      mk(W, Tr('M130,1200 V430 M950,1200 V430', '#fff3d8', 22) + [...Array(8)].map((_, i) => P(`M${90 + i * 112.5},330 H${202.5 + i * 112.5} L${202.5 + i * 112.5},450 Q${146 + i * 112.5},510 ${90 + i * 112.5},450 Z`, i % 2 ? '#fffdf6' : '#ff8f2b', 7)).join(''));
      const f = new Perso(W, 'firmin'), o = mk(W);
      anim(t => {
        const c = (t - T(fin(17))) * 1.5, a = sin(c * 6.28);
        f.set({...DEB, tor: 5 + 3 * a, hd: -3 + 4 * a, turn: .85, nua: 40 + 26 * a, nfa: 60, fua: 40 - 26 * a, ffa: 60, hand: 'open', fhand: 'open', face: t > T('L17%40') ? 'joie' : 'ravi', mo: 1, look: a}, 540, 1420, 1, 1.38, t);
        let s = B(60, 1090, 960, 370, '#b97a3e', 9, 8) + B(40, 1070, 1000, 46, '#dba262', 9, 8) + B(290, 1140, 500, 120, '#fff3d8', 7, 10) + Tx('CONFITURE', 540, 1230, 98, '#e2483a');
        const nb = 6; for (let i = 0; i < nb; i++) { const q = (c * .8 + i * .17) % 1, x = [110, 215, 320, 760, 865, 970][i]; s += G(Q.confiture(), x, 1078 - 26 * bell(q, .1, .3), 1.06); }
        [['#8a5433', '#673a20', '#e2574a', 100, 1000, 34, .2], ['#f3d3bd', '#d9a68c', '#2f9f8f', 1000, 980, -34, .5], ['#d9935c', '#b06f40', '#7a5ac8', 225, 1130, 6, .8], ['#8a5433', '#673a20', '#e0a030', 858, 1140, -8, 0]].forEach((m, i) => { const q = eout(clamp(((t - T(fin(17))) - m[6] * .6) / .4)), z = 24 * sin(t * 5 + i * 2); s += G(Q.main(m[0], m[1], m[2]) + G(Q.sou(44), 0, -120, [cos(t * 3 + i), 1]), m[3] + (i < 2 ? 0 : 0), lerp(1900, m[4] + 60, q) + z, .74, m[5]); });
        o.innerHTML = s;
      });
      mot(W, 'VENDU !', 300, 590, -6, 'L17%62', fin(18), '#4cc7f0', 74);
    });
    // L18 gros plan : le bocal plein de billets
    plan(sc, fin(18), 's6e', [[fin(18), 540, 940, 1.18], ['L18%45', 540, 860, 1.02], ['s6e', 540, 820, 1.12]], ({W, svg, anim, vif}) => {
      FX.rect(W, -400, -400, 1900, 2800, FX.lin(svg, [[0, '#1f4f8a'], [1, '#3f7fc0']]));
      mk(W, [...Array(12)].map((_, i) => Li(`M${-60 + i * 110},-100 V1300`, '#173c6b', 7)).join('') + B(700, 380, 250, 230, '#ffd98a', 9) + Li('M825,380 V610 M700,495 H950', OL, 7));
      const f = new Perso(W, 'firmin', {brasDevant: true});
      mk(W, B(-200, 1210, 1500, 900, '#b97a3e', 9) + Li('M-200,1310 H1300 M-200,1430 H1300', '#8a5427', 7));   // la table cache les jambes
      const o = mk(W);
      anim(t => {
        const j = t > T('L18%48'), sa = j ? abs(sin(t * 8)) * 26 : 0;
        f.tete({...DEB, tor: 6, hd: 8, turn: .98, nua: 40, nfa: -58, fua: 40, ffa: -58, face: j ? 'joie' : 'ravi', regy: 1, mo: j ? 1.25 : .4, hand: 'open', fhand: 'open'}, 540, 665 - sa, 1, 2.15, t);
        let s = '<g>' + [...Array(16)].map((_, i) => { const k = pr(t, `${fin(18)}`, 'L18%50') * 16 > i ? 1 : 0; return k ? G(Q.billet(), 540 + [-90, 60, -20, 100, -70, 30, 90, -100, 0, 70, -60, 40, -90, 95, 10, -40][i], 1190 - Math.floor(i / 2) * 32 - 10, 1.02, (i * 47) % 70 - 35) : ''; }).join('') + '</g>';
        for (let i = 0; i < 5; i++) { const q = (t * .9 + i / 5) % 1; if (t < T('L18%75')) s += G(Q.billet(), 540 + (i - 2) * 190 * (1 - q), 770 + q * 170, .8, 200 * q + i * 40, `opacity="${n(q < .15 ? q / .15 : 1)}"`); }
        s += P('M350,860 Q320,890 320,950 V1190 Q320,1240 370,1240 H710 Q760,1240 760,1190 V950 Q760,890 730,860 Z', 'rgba(210,245,255,.22)', 10) + B(335, 826, 410, 44, 'rgba(210,245,255,.5)', 9, 16) + Li('M360,960 V1160', '#fff', 14, 'opacity=".8"') + Li('M392,930 V980', '#fff', 10, 'opacity=".7"');
        s += [0, 1, 2, 3].map(i => G(Q.etincelle('#fff6c0'), [280, 810, 250, 840][i], [860, 900, 1120, 1130][i], .4 + .5 * abs(sin(t * 4 + i * 1.4)), t * 40)).join('');
        o.innerHTML = s;
      });
      mot(W, 'YOUPI !', 250, 470, -10, 'L18%50', 's6e', '#4fbf3a', 66);
    });
  }

  // ================================================================ s7 : les noyaux
  {
    const sc = S.scene(world, 's7', 'whip');
    // L19 plan moyen : la fillette et le panier de noyaux, près de la marmite
    plan(sc, 's7', fin(20), [['s7', 540, 880, 1], ['L19%45', 570, 890, 1.05], [fin(20), 590, 890, 1.12]], ({W, svg, anim, vif}) => {
      FX.rect(W, -400, -400, 1900, 2800, FX.lin(svg, [[0, '#e8743a'], [1, '#ffb95a']]));
      mk(W, [...Array(8)].map((_, i) => Li(`M-200,${300 + i * 110} H1300`, '#c4552a', 6)).join('') + B(330, 560, 700, 30, '#8a5427', 8) + [390, 480, 890, 980].map(x => G(Q.confiture(), x, 560, .9)).join('') + B(-200, 1150, 1500, 900, '#8a5427', 9) + Li('M-200,1240 H1300 M-200,1330 H1300 M200,1150 V1240 M700,1150 V1240 M450,1240 V1330', '#5f3617', 7));
      const f = new Perso(W, 'firmin', {ph: 2}), mar = mk(W), k = new Perso(W, 'fille', {brasDevant: true}), o = mk(W);
      anim(t => {
        f.set({tor: 18, hd: 4, nua: 62 + 7 * sin(t * 4), nfa: 40 + 12 * cos(t * 4), fua: 30, ffa: 60, face: t > T('L19%40') ? 'surpris' : 'doux', turn: .45, look: 1}, 130, 1270, 1, 1.22, t);
        const h = f.at('hand'); let s = Tr(`M${n(h[0])},${n(h[1] - 20)} L${n(300 + 26 * cos(t * 4))},1010`, '#c98a4a', 14, 10);
        s += [0, 1, 2, 3].map(i => { const q = (t * .5 + i / 4) % 1; return C(300 + (i - 1.5) * 50 + 20 * sin(q * 6 + i), 940 - q * 260, 26 + q * 30, 24 + q * 26, '#fff3d8', 0, `opacity="${n(.65 * (1 - q))}"`); }).join('');
        s += [0, 1, 2].map(i => P(`M${220 + i * 60},1296 q-20,-40 ${n(20 + 6 * sin(t * 11 + i))},${n(-66 - 12 * sin(t * 13 + i * 2))} q44,30 24,${n(66 + 12 * sin(t * 13 + i * 2))} Z`, i % 2 ? '#ffd02e' : '#ff7a2e', 6)).join('');
        s += P('M150,1000 Q120,1250 300,1250 Q480,1250 450,1000 Z', '#4a4458', 9) + P('M170,1030 Q160,1190 240,1222 Q196,1150 200,1030 Z', '#6e6780', 0) + C(300, 1000, 158, 34, '#2b2638', 9) + C(300, 1003, 132, 22, '#ffb11f', 5) + [0, 1, 2].map(i => C(230 + i * 66, 1000 + 4 * sin(t * 8 + i * 2), 13 + 5 * sin(t * 9 + i * 2), 9 + 4 * sin(t * 9 + i * 2), '#ffe07a', 4)).join('');
        mar.innerHTML = s;
        const mt = back(pr(t, 'L19%2', 'L19%20')), pa = t > T('L19%42');
        k.set({turn: .92, tor: 2 * sin(t * 4), hd: 6 * sin(t * 2.6), nua: 24, nfa: -34 - 6 * mt, fua: 24, ffa: -34 - 6 * mt, hand: 'open', fhand: 'open', face: pa ? 'joie' : 'ravi', open: 1, nth: 8, fth: 8, nsh: -8, fsh: -8, lift: pa ? 12 * abs(sin(t * 6)) : 0}, 700, 1290, 1, 1.85, t);
        const g = k.at('hip'), y = g[1] - 6 + (1 - mt) * 60;
        let q = [...Array(19)].map((_, i) => G(Q.noyau(), g[0] - 146 + (i % 7) * 48 + (i > 13 ? 26 : 0), y - 84 - Math.floor(i / 7) * 30 + 4 * sin(t * 9 + i), .9, i * 51)).join('');
        q += P(`M${n(g[0] - 190)},${n(y - 84)} L${n(g[0] - 146)},${n(y + 76)} H${n(g[0] + 146)} L${n(g[0] + 190)},${n(y - 84)} Z`, '#dba262', 9) + Li([0, 1, 2].map(i => `M${n(g[0] - 176 + i * 13)},${n(y - 44 + i * 40)} H${n(g[0] + 176 - i * 13)}`).join(' '), '#8a5427', 8) + Li([-110, -56, 0, 56, 110].map(x => `M${n(g[0] + x * 1.12)},${n(y - 78)} L${n(g[0] + x)},${n(y + 70)}`).join(' '), '#8a5427', 6);
        for (let i = 0; i < 3; i++) { const z = pr(t, `L19%${40 + i * 14}`, `L19%${74 + i * 13}`); if (z > 0) q += G(Q.noyau(), g[0] + 180 + z * 90 - i * 22, Math.min(1290, y - 90 + z * z * 520), .85, z * 500); }
        o.innerHTML = q;
      });
    });
    // L20 plan large : elle part en courant
    plan(sc, fin(20), 's7e', [[fin(20), 540, 870, 1], ['L20%55', 540, 880, 1.03], ['s7e', 330, 860, 1.24]], ({W, svg, anim, vif}) => {
      Q.ciel(svg, W, 'cuisant');
      vif(W, t => Q.soleil(860, 480, 90, t) + Q.mer(800, 160, t));
      mk(W, G(Q.ecole(), 880, 960, .72) + G(Q.cabane(), 90, 1030, .95) + Q.sable(1000)); vif(W, t => G(Q.arbre({H: 560, feu: 1, t}), 470, 1100));
      const f = new Perso(W, 'firmin'), k = new Perso(W, 'fille'), o = mk(W);
      anim((t, d) => {
        const g = pr(t, 'L20%34', 'L20%46'), x = 470 + d * 185;
        f.set({...DEB, tor: 6, hd: lerp(-2, 10, g), nua: 6, nfa: 16, fua: lerp(30, 138, eio(g)), ffa: lerp(20, 80, eio(g)) + g * 9 * sin(t * 14), fhand: 'open', face: g > .5 ? 'gene' : 'doux', turn: .5, look: .9, chap: -.12 * g * abs(sin(t * 7))}, 230, 1285, 1, 1.24, t);
        k.set({...Toon.cycle(t * 13, .85, 'run'), hd: -4, face: 'joie', poche: 1, couette: 14 * sin(t * 13), vent: -12, turn: .4}, x, 1292, 1, 1.36, t);
        o.innerHTML = [...Array(5)].map((_, i) => { const t0 = .35 + i * .42, z = d - t0; if (z < 0) return ''; const x0 = 470 + t0 * 185 + 40, y = z < .32 ? 1120 + z * z * 1500 : 1278 - 40 * abs(sin((z - .32) * 9)) * Math.exp(-(z - .32) * 5); return G(Q.noyau(), x0 + Math.min(z, .8) * 50, y, .8, Math.min(z, .8) * 400); }).join('') + poussiere(x - 90, 1292, (d * 3) % 1, 60);
      });
      mot(W, '?', 560, 520, 10, 'L20%46', 's7e', '#7a5ac8', 120);
    });
  }

  // ================================================================ s8 : la lettre
  {
    const sc = S.scene(world, 's8', 'flash');
    // L21 gros plan : l'enveloppe au soleil
    plan(sc, 's8', fin(22), [['s8', 540, 900, 1.1], ['L21%50', 540, 860, 1], [fin(22), 540, 830, 1.08]], ({W, svg, anim, vif}) => {
      FX.rect(W, -400, -400, 1900, 2800, FX.lin(svg, [[0, '#1fa8a8'], [1, '#8fe8c8']])); FX.rect(W, -400, -400, 1900, 2800, FX.dots(svg, '#fff', 60, 9, .25));
      const f = new Perso(W, 'firmin', {ph: 1}), o = mk(W);
      anim((t, d) => {
        const arr = eout(clamp(d / .45)), ouv = pr(t, 'L21%46', 'L21%64'), so = back(pr(t, 'L21%62', 'L21%86')), tr = 3.5 * sin(t * 34), ty = 3 * cos(t * 29);
        f.tete({...DEB, tor: 4, hd: 7, turn: .8, face: ouv > .5 ? 'ravi' : 'surpris', regy: 1}, 540, 690, 1, 2.75, t); f.t.nArm.g.style.display = f.t.fArm.g.style.display = 'none';
        const y = lerp(1600, 1085, arr) + ty;
        o.innerHTML = G((ouv > .5 ? Q.rabat((ouv - .5) * 2) : '') + G(so > 0 ? B(-250, -150 - 100 * so, 500, 300, '#fffdf6', 8, 6) + Li([0, 1].map(i => `M-200,${n(-118 - 100 * so + i * 34)} H${190 - i * 70}`).join(' '), '#8a8fa8', 9) : '', 0, 0) + Q.enveloppe(ouv) + G(Q.soleilTampon(t), 0, ouv > .5 ? 70 : 60, .92)
          + [[-1, -330], [1, 330]].map(([s, x]) => G(B(-250, -20, 250, 92, '#d9935c', 8, 40) + B(-520, -50, 330, 150, '#fbf6ea', 9, 14) + [0, 1, 2].map(i => B(-60, 6 + i * 42 - 30, 116, 44, '#d9935c', 7, 22)).join('') + B(-70, -66, 150, 50, '#d9935c', 8, 25) + C(58, -42, 15, 13, '#f2c39a', 4), x, 70, [s < 0 ? 1 : -1, 1], s * 8)).join(''), 540 + tr, y, 1, -3 + 1.2 * sin(t * 30));
      });
      mot(W, 'CRIIIC !', 780, 900, 7, 'L21%46', 'L21%74', '#ff8f2b', 76);
    });
    // bulle de rêve partagée par L22 et L23
    const bulle = (x, y, rx, ry, f) => { const N = 14; let a = '', b = ''; for (let i = 0; i < N; i++) { const q = i * 6.2832 / N, cx = x + cos(q) * rx, cy = y + sin(q) * ry; a += C(cx, cy, rx * .27 + 9, ry * .3 + 9, OL, 0); b += C(cx, cy, rx * .27, ry * .3, f, 0); } return a + b + C(x, y, rx, ry, f, 0); };
    // L22 bulle : cent petits arbres dans le désert
    plan(sc, fin(22), fin(23), [[fin(22), 540, 900, 1.08], ['L22%35', 540, 860, 1], [fin(23), 540, 850, 1.05]], ({W, svg, anim, vif}) => {
      FX.rect(W, -400, -400, 1900, 2800, FX.lin(svg, [[0, '#4a2f8a'], [1, '#8a5ac8']])); FX.stars(mk(W), 60, 1080, 1300, 4, .5);
      const cl = FX.E('clipPath', {id: 'bul22'}, svg.defs); FX.E('ellipse', {cx: 540, cy: 660, rx: 440, ry: 300}, cl);
      const f = new Perso(W, 'firmin'), o = mk(W);
      anim(t => {
        const k = back(pr(t, fin(22), 'L22%14'));
        f.tete({...DEB, tor: -2, hd: -14, turn: .5, nua: 30, nfa: 118, hand: 'fist', face: 'doux', regy: -1, look: .3, mo: .5}, 330, 1150, 1, 1.5, t);
        let d = C(540, 660, 450, 310, '#ffe27a', 0) + Q.soleil(800, 470, 48, t) + P('M0,640 Q300,560 560,620 T1100,600 V1000 H0 Z', '#f0b04a', 6) + P('M0,740 Q300,690 700,730 T1100,720 V1000 H0 Z', '#e59a34', 5);
        const L = [[640, 8, 74], [712, 7, 98], [800, 6, 126], [905, 5, 158]]; let i = 0;
        for (const [y, nb, H] of L) for (let j = 0; j < nb; j++, i++) { const q = back(clamp((t - T('L22%16') - i * .058) / .25)); if (q > 0) d += G(Q.arbre({H, feu: 1, t, ph: i, sw: 4}), 540 + (j - (nb - 1) / 2) * (H * 1.16), y, q); }
        o.innerHTML = G(bulle(0, 0, 430, 292, '#fff') + `<g clip-path="url(#bul22)" transform="translate(-540,-660)">${d}</g>`, 540, 660, Math.max(.01, k * .9)) + C(520, 1030 + 5 * sin(t * 3), 34, 26, '#fff', 7) + C(455, 1078 + 5 * sin(t * 3 + 1), 20, 16, '#fff', 6);
      });
    });
    // L23 bulle : le bateau et son coffre d'or
    plan(sc, fin(23), fin(24), [[fin(23), 540, 860, 1.02], ['L23%60', 540, 850, 1.05], ['L23%74', 550, 840, 1.14, 0, 'io'], [fin(24), 550, 840, 1.18]], ({W, svg, anim, vif}) => {
      FX.rect(W, -400, -400, 1900, 2800, '#8a5ac8');
      const cl = FX.E('clipPath', {id: 'bul23'}, svg.defs); FX.E('ellipse', {cx: 540, cy: 820, rx: 520, ry: 480}, cl);
      vif(W, t => {
        const x = lerp(1050, 590, out(t, fin(23), 'L23%70')), y = 1010 + 10 * sin(t * 2.2), g = pr(t, 'L23%64', 'L23%74');
        const v = (yy, f, a, p) => { let s = `M-60,${yy}`; for (let i = 0; i < 10; i++) s += ` q60,${n(-a * (1 + .3 * sin(t * 2 + p + i)))} 120,0`; return P(s + ' V1500 H-60 Z', f, 7); };
        let s = B(-100, 200, 1300, 1300, '#ffe9a0', 0) + Q.soleil(250, 560, 80, t) + Q.nuage(700 - t * 6 % 90, 480, .8) + Q.nuage(960, 620, .55) + v(940, '#5fe0d0', 26, 0);
        s += G(Q.bateau(t), x, y, 1.02, 2 * sin(t * 2.2)) + v(1020, '#1fc4c0', 34, 2) + v(1110, '#149a9e', 38, 4);
        if (g > 0) s += [0, 1, 2, 3].map(i => G(Q.etincelle('#fffbe0'), x - 190 + [-110, 100, 10, -60][i], y - 200 + [-30, -50, -90, 60][i], g * (.5 + .4 * sin(t * 6 + i * 2)), t * 50)).join('');
        return bulle(540, 820, 508, 470, '#fff') + `<g clip-path="url(#bul23)">${s}</g>`; });
      mot(W, 'TUUUT !', 740, 560, 7, 'L23%24', 'L23%58', '#e2483a', 96);
    });
    // L24 très gros plan : la goutte de sueur
    plan(sc, fin(24), fin(25), [[fin(24), 540, 860, 1], [fin(25), 540, 850, 1.04]], ({W, svg, anim, vif}) => {
      FX.rect(W, -400, -400, 1900, 2800, FX.lin(svg, [[0, '#2b1f52'], [1, '#c43a4a']]));
      const f = new Perso(W, 'firmin'), o = mk(W);
      const vg = FX.rect(W, -400, -400, 1900, 2800, FX.rad(svg, [[0, '#120818', 0], [.55, '#120818', .1], [1, '#120818', .95]], .5, .48, .42));
      anim((t, d) => {
        const c = (d * 1.25) % 1, bat = Math.exp(-c * 7) + .7 * Math.exp(-abs(c - .25) * 14), av = bell(t, 'L24%52', .5);
        f.tete({...DEB, tor: 3, hd: 3 + av * 5, turn: .75, face: av > .2 ? 'avale' : 'peur', regy: .9, look: .5 * sin(t * 2.4), blink: 0}, 540, 750 + av * 16 + bat * 6, 1, 3.1, t); f.t.nArm.g.style.display = f.t.fArm.g.style.display = 'none';
        vg.style.opacity = n(.6 + .4 * bat);
        const q = pr(t, 'L24%8', 'L24%60'), q2 = pr(t, 'L24%60', 'L24%74');
        const gx = lerp(640, 590, q), gy = lerp(640, 840, q * q) + q2 * q2 * 420;
        o.innerHTML = Li(`M640,632 Q650,${n(lerp(632, 740, q))} ${n(gx)},${n(lerp(640, 830, q * q))}`, '#8fdcff', 11, 'opacity=".6"') + G(Q.goutte(), gx, gy, 1.9 + .2 * sin(t * 8))
          + G(B(-400, -40, 800, 400, '#fffdf6', 9, 8) + Tx('100 ARBRES', 0, 74, 112, '#c4302e') + Tx('PAS UN DE MOINS !', 0, 168, 82), 540, 1010 + 3 * sin(t * 30), 1, -2 + 1.1 * sin(t * 27))
          + G(B(-60, -40, 120, 230, '#d9935c', 8, 46), 160, 1150, 1, 34) + G(B(-60, -40, 120, 230, '#d9935c', 8, 46), 920, 1150, 1, -34);
      });
    });
    // L25 plan moyen : l'idée des cent branches
    plan(sc, fin(25), fin(26), [[fin(25), 520, 870, 1], ['L25%40', 530, 870, 1.02], ['L25%58', 620, 850, 1.12], [fin(26), 640, 850, 1.18]], ({W, svg, anim, vif}) => {
      FX.rect(W, -400, -400, 1900, 2800, '#3f8fe0');
      mk(W, [...Array(14)].map((_, i) => B(-300, -100 + i * 96, 1700, 96, i % 2 ? '#3f8fe0' : '#2f78c4', 5)).join('') + Q.sable(1180));
      const des = mk(W), br = mk(W), f = new Perso(W, 'firmin'), o = mk(W);
      anim(t => {
        const c = pr(t, 'L25%36', 'L25%48'), k = back(c), po = pr(t, 'L25%66', 'L25%84');
        des.innerHTML = G(B(-160, -210, 320, 420, '#fffdf6', 9, 6) + C(0, -190, 13, 13, '#e2483a', 5) + G(Q.pot(0), 0, 170, 1.5) + G(Tr('M0,0 Q-24,-60 6,-110 T0,-200', '#a8703c', 15, 11) + G(P('M0,0 C-40,-20 -50,-60 -34,-84 C0,-66 14,-30 0,0 Z', '#4fd04a', 6), -8, -100, .3 + .7 * po, -20) + G(P('M0,0 C40,-20 50,-60 34,-84 C0,-66 -14,-30 0,0 Z', '#4fd04a', 6), 6, -140, .3 + .7 * po, 14), 0, 74, 1), 800, 660, 1 + .05 * k + .03 * sin(t * 6) * k, 4 + 1.5 * sin(t * 2));
        const sw = 4 * sin(t * 2.2);
        br.innerHTML = Tr(`M-100,640 Q60,${n(660 + sw)} 190,${n(800 + sw)} T330,${n(960 + sw * 2)}`, '#a8703c', 34, 14) + [[40, 690, -30], [120, 740, 150], [200, 830, -20], [270, 890, 160], [320, 960, 60]].map((a, i) => G(P('M0,0 C-26,-30 -26,-84 0,-116 C26,-84 26,-30 0,0 Z', i % 2 ? '#2fae3f' : '#4fd04a', 6), a[0], a[1] + sw, 1.1, a[2] + 5 * sin(t * 2 + i))).join('') + G(Q.peche(), 150, 850 + sw, 1.2);
        f.set({...DEB, tor: 5, hd: c > .5 ? -4 : 4, turn: .55, nua: lerp(-30 + 8 * sin(t * 5), 104, k), nfa: lerp(-12, 4, k), fua: -10, ffa: 40, hand: c > .5 ? 'fist' : 'open', face: c > .5 ? 'malin' : 'doux', look: c > .5 ? .9 : -1, mo: .7 * k}, 440, 1330, 1, 1.42, t);
        const h = f.at('head'); o.innerHTML = c > .3 ? G(P('M-34,30 Q-66,-6 -50,-46 Q-30,-84 0,-84 Q30,-84 50,-46 Q66,-6 34,30 Z', '#ffe27a', 7) + B(-28, 30, 56, 34, '#b9c2cf', 6, 6) + Li('M-14,26 L-18,-20 L0,-4 L18,-20 L14,26', '#d9720a', 5), h[0] - 170, h[1] - 60, k * (1 + .06 * sin(t * 8)), -12) + eclats(h[0] - 170, h[1] - 80, ((t * 1.2) % 1) * .8 + .1, 130, '#fff6c0', 9) : '';
      });
    });
    // L26 plongée : cent pots vides, un seul billet
    plan(sc, fin(26), 's8e', [[fin(26), 540, 860, 1.22], ['L26%50', 540, 860, 1, 0, 'out'], ['s8e', 540, 850, 1.07, 2]], ({W, svg, anim, vif}) => {
      FX.rect(W, -500, -500, 2100, 3000, '#e9ab4a'); mk(W, [...Array(16)].map((_, i) => Li(`M${(i * 173) % 1080},${200 + i * 110} q50,-16 110,0`, '#c67f22', 6)).join(''));
      const arr = mk(W), f = new Perso(W, 'firmin'), dv = mk(W);
      const pots = []; for (let j = 0; j < 11; j++) for (let i = 0; i < 9; i++) { const x = -20 + i * 140 + (j % 2) * 30, y = 420 + j * 122; if (abs(x - 540) < 185 && y > 520 && y < 1270) continue; pots.push([x, y, (i * 3 + j * 5) % 11]); }
      anim((t, d) => {
        const h = q => { const k = clamp((d - .02 - q[2] * .06) / .22); return k <= 0 ? '' : C(q[0] + 14, q[1] + 4, 50, 16, '#a8641a', 0, 'opacity=".5"') + G(Q.pot(), q[0], q[1] - 260 * (1 - k * k), [1.05, .92]); };
        arr.innerHTML = pots.filter(q => q[1] <= 1200).map(h).join(''); dv.innerHTML = pots.filter(q => q[1] > 1200).map(h).join('');
        const b = io(t, 'L26%36', 'L26%56');
        arr.insertAdjacentHTML('beforeend', C(560, 1206, 140, 26, '#a8641a', 0, 'opacity=".6"'));
        f.set({...DEB, tor: 2, hd: -10, turn: .8, nua: 20, nfa: 30, fua: lerp(10, 128, b), ffa: lerp(20, 26, b), fhand: 'fist', hand: 'open', face: b > .5 ? 'gene' : 'ravi', regy: b > .5 ? -.6 : 0, look: b > .5 ? .8 : sin(t * 3), sueur: b}, 540, 1200, 1, 1, t);
        const m = f.at('fhand'); if (b > .05) dv.insertAdjacentHTML('beforeend', G(Q.billet('20 €'), m[0] + 34, m[1] - 50, 1.5 * back(b), -8 + 6 * sin(t * 7)));
      });
      mot(W, 'POC POC POC', 540, 405, -4, 'L26%4', 'L26%46', '#e2574a', 70);
    });
  }

  // ================================================================ s9 : la nuit, la scie
  {
    const sc = S.scene(world, 's9', 'zoom');
    const nuitCiel = (svg, W) => { Q.ciel(svg, W, 'nuit'); const s = mk(W); FX.stars(s, 90, 1080, 900, 8, .9); };
    // L27 plan moyen de nuit : il épie derrière la barrière
    plan(sc, 's9', fin(28), [['s9', 540, 860, 1], [fin(28), 600, 860, 1.14]], ({W, svg, anim, vif}) => {
      nuitCiel(svg, W);
      mk(W, Q.lune(945, 430, 56)); vif(W, t => Q.mer(850, 130, t, 1));
      mk(W, Q.sable(960, {f: '#5a5a9a', f2: '#3a3a72'}) + G(Q.cabane({nuit: 1, lampe: 1}), 120, 1030, .56)); vif(W, t => G(Q.arbre({H: 420, feu: 1, peche: 1, t, lueur: .5}), 320, 1090));
      const v = new Perso(W, 'noir', {brasDevant: true}), dv = mk(W);
      anim(t => {
        const k = back(pr(t, 's9', 'L27%22')), p = t > T('L27%45');
        v.tete({tor: 8, hd: 4, turn: .5, cle: 0, nua: 22, nfa: 104 + 3 * sin(t * 30), fua: 14, ffa: 112, face: p ? 'peur' : 'rage', look: 1, blink: 0}, 730 + (p ? 3 * sin(t * 40) : 0), lerp(1200, 770, k), -1, 1.9, t);
        const m = v.at('hand'), c = v.at('neck');   // la clé en or, serrée dans le poing
        dv.innerHTML = Li(`M${n(m[0] + 6)},${n(m[1])} Q${n(m[0] + 90)},${n(m[1] - 60)} ${n(c[0] + 40)},${n(c[1] + 10)}`, '#c98a10', 8) + G(Q.cle(), m[0] - 4, m[1] - 10, 1.15, 28 + 5 * sin(t * 28)) + C(m[0], m[1], 44, 38, '#f3d3bd', 8) + Li(`M${n(m[0] - 26)},${n(m[1] - 10)} h22 M${n(m[0] - 28)},${n(m[1] + 8)} h22`, '#d9a68c', 6) + G(Q.etincelle('#fffbe0'), m[0] - 60, m[1] + 70, .5 + .4 * sin(t * 5), t * 50)
          + Q.barriere(470, 1300, 1480, 290, '#4a3a6a', 104).replaceAll('#dba262', '#5f4c86') + [0, 1].map(i => { const q = (t * .9 + i * .5) % 1; return p ? G(Q.goutte(), 880 + i * 34, 650 + q * 130, .8, -10, `opacity="${n(1 - q)}"`) : ''; }).join('');
      });
      FX.rect(W, -300, -300, 1700, 2500, FX.rad(svg, [[0, '#050818', 0], [.6, '#050818', .15], [1, '#050818', .8]], .55, .45, .5));
    });
    // L28 image imaginée : le puits abandonné
    plan(sc, fin(28), fin(29), [[fin(28), 540, 860, 1.16, -3], ['L28%50', 540, 860, 1, 0], [fin(29), 540, 850, 1.08, 3]], ({W, svg, anim, vif}) => {
      FX.rect(W, -500, -500, 2100, 3000, FX.lin(svg, [[0, '#1f4a4a'], [.6, '#5f9a7a'], [1, '#2f5f5a']])); FX.rays(W, 540, 800, 14, '#c8ffd0', .12, -12);
      vif(W, t => [0, 1, 2].map(i => { const q = (t * .3 + i / 3) % 1; return Li(`M${n(1200 - q * 1500)},${520 + i * 170} q-70,-34 -130,0 t-120,0 q-50,20 -30,46 q26,14 30,-14`, '#dfffe8', 8, `opacity="${n(.6 * sin(q * 3.14))}"`); }).join(''));
      mk(W, P('M-400,1110 Q540,1060 1500,1110 V2400 H-400 Z', '#3f7a62', 8) + G(Q.puits({sombre: 1, toile: 1}), 300, 1160, 1.42) + G(Q.toile(230), 130, 640) + G(Q.toile(230), 470, 640, [-1, 1]) + G(Q.toile(150), 70, 925, 1, -8) + G(Q.toile(170), 530, 930, [-1, 1], -10));
      const o = mk(W), v = new Perso(W, 'noir', {brasDevant: true}), dv = mk(W);
      anim(t => {
        const a = lerp(690, 860, eout(pr(t, 'L28%8', 'L28%45'))) + 14 * sin(t * 2.4), m = pr(t, 'L28%46', 'L28%56');
        o.innerHTML = Li(`M300,600 V${n(a - 26)}`, '#f0ecff', 4) + G(Q.araignee(t), 300, a, 1.35);
        v.set({turn: .95, tor: 3 * sin(t * 13), hd: 6 * sin(t * 13), nua: 118, nfa: -226, fua: 118, ffa: -226, hand: 'open', fhand: 'open', nth: 12, nsh: -8, fth: 12, fsh: -8, face: m > .5 ? 'cri' : 'peur', open: .8 + .3 * sin(t * 17), blink: 0}, 760, 1290, 1, 1.5, t);
        dv.innerHTML = G(P('M-120,-90 L-150,-170 H110 L120,-90 Z', '#8a5427', 8) + C(0, -90, 120, 24, '#1c1626', 8) + P('M-120,-90 L-104,0 H104 L120,-90 Q0,-44 -120,-90 Z', '#b97a3e', 8) + Tx('CAISSE', 0, -14, 52, '#fff3d8'), 330, 1296, 1.2) + G(Q.mite(t), 330 + 60 * sin(t * 2.2), 1090 - 60 * m + 20 * sin(t * 5), .9);
      });
    });
    // L29 gros plan dans le noir : la scie, l'ombre à la fenêtre
    plan(sc, fin(29), fin(30), [[fin(29), 540, 900, 1], ['L29%50', 520, 880, 1.08], [fin(30), 550, 870, 1.16]], ({W, svg, anim, vif}) => {
      FX.rect(W, -400, -400, 1900, 2800, FX.lin(svg, [[0, '#0d1030'], [1, '#1d2454']]));
      mk(W, [...Array(12)].map((_, i) => Li(`M${-60 + i * 110},-100 V1300`, '#0a0c26', 7)).join(''));
      const fen = mk(W), cl = FX.E('clipPath', {id: 'fen29'}, svg.defs); FX.E('rect', {x: 90, y: 360, width: 420, height: 430}, cl);
      const lit = mk(W, Tr('M910,1300 V700', '#5f3a1f', 34) + C(910, 690, 34, 34, '#7a4e2a', 8) + B(560, 860, 380, 230, '#c8d0ec', 9, 60));
      const f = new Perso(W, 'firmin', {nu: true}), dv = mk(W);
      anim(t => {
        const q = pr(t, 'L29%34', 'L29%80'), x = lerp(-60, 640, q), sc1 = 10 * sin(t * 22), dr = back(pr(t, 'L29%28', 'L29%44'));
        fen.innerHTML = B(90, 360, 420, 430, '#4f7fc4', 0) + `<g clip-path="url(#fen29)">` + C(400, 460, 54, 54, '#f4f1d8', 6) + P('M80,740 Q300,700 520,740 V800 H80 Z', '#2f3f7a', 5) + (q > 0 && q < 1 ? G(P('M-150,330 V130 Q-140,40 -50,30 V-6 Q-58,-50 -56,-60 H-120 Q-124,-84 -62,-86 L-70,-220 Q0,-240 70,-220 L62,-86 Q124,-84 120,-60 H56 Q58,-50 50,-6 V30 Q140,40 150,130 V330 Z', '#0b0a1c', 0) + G(P('M0,0 L210,-20 L210,24 L190,44 L172,26 L152,46 L134,28 L114,48 L96,30 L76,50 L58,32 L38,50 L0,40 Z', '#0b0a1c', 0), 96, 60, 1, -28), x + sc1, 660 + 6 * sin(t * 11)) : '') + '</g>'
          + B(90, 360, 420, 430, 'none', 22) + B(90, 360, 420, 430, 'none', 0, 0, 'stroke="#5f3a1f" stroke-width="12"') + Li('M300,360 V790 M90,575 H510', OL, 20) + Li('M300,360 V790 M90,575 H510', '#5f3a1f', 9) + P('M130,820 L520,820 L700,1500 L260,1500 Z', '#7fa8e8', 0, 'opacity=".16"');
        f.tete({tor: lerp(-46, 2, dr), hd: lerp(-20, 4, dr), turn: .55, nua: 34, nfa: 108, fua: 40, ffa: 100, face: dr > .4 ? 'peur' : t > T('L29%14') ? 'surpris' : 'dort', look: 1, blink: t > T('L29%14') ? 0 : null}, lerp(790, 680, dr) + (dr >= 1 ? 2.5 * sin(t * 46) : 0), lerp(1000, 760, dr), -1, 2.1, t);
        dv.innerHTML = P(`M330,1330 Q340,${n(1130 - 40 * dr)} 520,${n(1120 - 30 * dr)} Q720,${n(1060 - 10 * dr)} 960,1130 V1900 H330 Z`, '#c4483e', 9) + Li('M420,1200 V1500 M560,1150 V1500 M700,1120 V1500 M840,1130 V1500 M350,1270 H960', '#e87a5a', 9) + G(P('M-96,8 Q-60,-14 0,-9 Q60,-14 96,6 Q50,26 0,24 Q-50,26 -96,8 Z M-48,-4 C-52,-66 54,-66 48,-4 Z', '#b9964a', 6), 912, 660, .9, 16);
      });
      mot(W, 'SCRRR… SCRRR…', 330, 900, -4, 'L29%30', 'L29%84', '#5a6ad0', 50);
      FX.rect(W, -300, -300, 1700, 2500, FX.rad(svg, [[0, '#050818', 0], [.6, '#050818', .1], [1, '#050818', .85]], .5, .45, .48));
    });
    // L30 plan large : la porte s'ouvre d'un coup
    plan(sc, fin(30), fin(31), [[fin(30), 420, 900, 1.12], ['L30%50', 480, 900, 1.05], [fin(31), 580, 930, 1.12]], ({W, svg, anim, vif}) => {
      nuitCiel(svg, W); mk(W, Q.lune(860, 440, 66)); vif(W, t => Q.mer(850, 130, t, 1));
      mk(W, Q.sable(960, {f: '#5a5a9a', f2: '#3a3a72'}));
      const cab = mk(W), o = mk(W), f = new Perso(W, 'firmin', {ph: .5}), dv = mk(W);
      anim(t => {
        const k = back(pr(t, 'L30%2', 'L30%14')), pas = io(t, 'L30%14', 'L30%44'), so = 5 * sin(t * 13);
        cab.innerHTML = G(Q.cabane({nuit: 1, porte: k > .1, lampe: 1}), 240, 1120, 1.9);
        o.innerHTML = P(`M${316},1120 L555,1120 L${n(555 + 330 * k)},1500 L${n(316 - 60 * k)},1500 Z`, '#ffe27a', 0, `opacity="${n(.55 * k)}"`) + (k > .1 ? P(`M555,672 L${n(555 + 150 * k)},640 V1160 L555,1120 Z`, '#8a4f28', 9) + C(555 + 118 * k, 910, 10, 12, '#ffc83a', 5) : '')
          + [0, 46, 128, 174].map(a => Li(`M${700 + a * .9},1330 Q${800 + a},1160 ${1140 + a * .3},${1040 + a * .28}`, '#2f2f63', a % 82 ? 10 : 13)).join('') + [...Array(8)].map((_, i) => Li(`M${730 + i * 48},${n(1296 - i * 30 + i * i * .4)} l26,-16 M${850 + i * 40},${n(1310 - i * 31 + i * i * .5)} l26,-14`, '#2f2f63', 7)).join('');
        f.set({...DEB, tor: 14 + .6 * so, hd: -6, nua: lerp(20, 98, pas), nfa: 14, fua: -30, ffa: 60, nth: 24 * (1 - pas) + 14, nsh: -22, fth: -20, fsh: -14, face: pas > .7 ? 'cri' : 'effort', open: .5 + .1 * so, turn: .4, look: 1, sueur: 1, blink: 0}, lerp(420, 480, pas), lerp(1130, 1270, pas), 1, 1.18, t);
        const h = f.at('hand'); dv.innerHTML = C(h[0] + 6, h[1] + 60, 210 + 8 * sin(t * 12), 210 + 8 * sin(t * 12), '#ffd766', 0, 'opacity=".2"') + C(h[0] + 6, h[1] + 60, 120, 120, '#ffe9a0', 0, 'opacity=".25"') + G(Q.lanterne(), h[0] + 6, h[1], 1.15, 10 * sin(t * 6));
      });
      mot(W, 'VLAN !', 700, 610, 8, 'L30%6', 'L30%66', '#ff5a3c', 130);
      S.shake('L30%6', .35, 20);
    });
    // L31 plongée : la souche sous la lune
    plan(sc, fin(31), 'L32-0.2', [[fin(31), 540, 930, 1.3], ['L31%30', 540, 925, 1.25], ['L31%62', 540, 880, 1.02, 0, 'out'], ['L32-0.2', 540, 870, .94, -3]], ({W, svg, anim, vif}) => {
      FX.rect(W, -700, -700, 2500, 3400, '#2a2f66');
      mk(W, C(540, 1010, 760, 560, '#3f4a90', 0) + C(540, 1010, 560, 410, '#6a7ac0', 0) + [...Array(16)].map((_, i) => Li(`M${-100 + (i * 233) % 1250},${420 + (i * 97) % 1100} q46,-16 100,0`, '#2f3672', 7)).join(''));
      const r = Q.rng(12); let sci = ''; for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = 60 + r() * 230; sci += C(690 + cos(a) * d, 1120 + sin(a) * d * .5, 6 + r() * 9, 4 + r() * 5, i % 3 ? '#ffe0a0' : '#e8b860', i % 4 ? 0 : 3); }
      mk(W, P('M690,1130 L1500,1420 L1500,1560 L640,1150 Z', '#1a1d48', 0, 'opacity=".7"') + sci + [0, 60].map(a => Li(`M${800 + a},1240 Q${900 + a},1000 ${1220 + a},800`, '#2a2f66', 13)).join(''));
      const f0 = mk(W), so = mk(W, G(Q.souche(), 700, 1160, 1.5)), f = new Perso(W, 'firmin'), dv = mk(W);
      anim(t => {
        const k = pr(t, 'L31%52', 'L31%64');
        f0.innerHTML = P('M330,1200 L760,1500 L620,1560 L250,1220 Z', '#1a1d48', 0, 'opacity=".6"');
        f.set({tor: lerp(24, 6, k), hd: lerp(18, -14, k), nua: lerp(52, 196, eio(k)), nfa: lerp(20, -12 + 6 * sin(t * 12), eio(k)), fua: lerp(58, 138, eio(k)), ffa: lerp(16, 14 + 6 * sin(t * 12), eio(k)), nth: 4, nsh: -94, fth: 0, fsh: -94, nft: 40, fft: 40, hand: 'open', fhand: 'open', face: k > .5 ? 'pleure' : 'peur', open: .7 + .4 * sin(t * 12), regy: 1, larme: k, turn: .5, blink: 0}, 370, 1215, 1, 1.38, t);
        dv.innerHTML = [...Array(6)].map((_, i) => { const q = (t * .35 + i / 6) % 1; return G(P('M0,-20 Q16,-4 0,20 Q-16,-4 0,-20 Z', '#3f9a5a', 4), 560 + i * 80 + 40 * sin(q * 8 + i), 520 + q * 600, 1.2, 80 * sin(q * 7), `opacity="${n(sin(q * 3.14))}"`); }).join('');
      });
      mot(W, 'NOOON !', 800, 700, 6, 'L31%64', 'L32-0.2', '#ff3f4a', 92);
      S.impact('L31%64'); S.shake('L31%64', .5, 26);
    });
    // L32 gros plan : la petite voisine a tout vu
    plan(sc, 'L32-0.2', 's9e', [['L32-0.2', 540, 860, 1], ['s9e', 580, 830, 1.24]], ({W, svg, anim, vif}) => {
      nuitCiel(svg, W); mk(W, Q.lune(840, 460, 80)); vif(W, t => Q.mer(1000, 120, t, 1)); mk(W, Q.sable(1100, {f: '#4a4a8a', f2: '#33336a'}));
      const k = new Perso(W, 'fille', {brasDevant: true}), dv = mk(W);
      const mur = mk(W, B(-400, 250, 690, 1800, '#4d4266', 10) + [...Array(12)].map((_, j) => [...Array(4)].map((_, i) => B(-360 + i * 170 + (j % 2) * 70 - 30, 280 + j * 112, 150, 92, (i + j) % 3 ? '#66577a' : '#756489', 6, 14)).join('')).join(''));
      anim((t, d) => {
        const s = eout(clamp(d / .5)), m = back(pr(t, 'L32%30', 'L32%62')), dc = t > T('L32%28');
        k.tete({tor: -3, hd: 4, turn: .7, nua: 10, nfa: 30, fua: lerp(20, 54, m), ffa: lerp(40, 100, m), hand: 'open', fhand: 'open', face: dc ? 'decide' : 'surpris', look: -.4 + .6 * pr(t, 'L32%30', 'L32%60')}, lerp(330, 520, s), 690, 1, 2.9, t);
        const h = k.at('fhand');
        dv.innerHTML = m > .05 ? C(h[0], h[1], 120 + 10 * sin(t * 5), 120 + 10 * sin(t * 5), '#ffd23a', 0, 'opacity=".22"') + G(Q.noyau(), h[0] + 4, h[1] - 34, 2.1, 82) + G(B(56, -52, 30, 66, '#8a5433', 7, 15) + P('M-84,-26 Q-78,54 0,56 Q78,54 84,-20 Q40,6 0,6 Q-44,6 -84,-26 Z', '#8a5433', 7) + C(-34, 26, 11, 7, '#4a2a14', 0) + C(24, 34, 13, 8, '#4a2a14', 0) + C(50, 16, 7, 6, '#4a2a14', 0), h[0] + 4, h[1] + 4, 1.1) + G(Q.etincelle('#fffbe0'), h[0] + 84, h[1] - 120, .5 + .4 * abs(sin(t * 4)), t * 50) : '';
      });
      mot(W, 'À SUIVRE…', 640, 1090, -4, 'L32%70', 's9e', '#ff8f2b', 96);
    });
  }
};

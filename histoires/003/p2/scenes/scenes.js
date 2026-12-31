// « Payé avec un arbre mort », partie 2. Un plan par phrase ; chaque plan est calé sur sa réplique (L0, L1%40…).
window.buildEpisode = (world, S) => {
  const {OL, n, lerp, clamp, P, C, B, Li, Tr, G, Tx, mk, rng, Perso, goutte, noyau, peche, sou, billet, pot, etincelle, seau, lanterne, enveloppe, main, arbre, souche, ciel, soleil, lune, mer, sable, nuage,
    cabane, puits, ecole, habitant, bateau, chapPaille, chapNoir, scie, sciure, stylo, poing, soucheVerte, papier, cloche, coffreO, tas, calendrier, bulle, muret} = C1;
  const {T, ups, eout, eio} = S, {sin, cos, abs, floor, max, min, PI} = Math, mix = Toon.mix, cyc = Toon.cycle;
  const pr = (t, a, b) => clamp((t - T(a)) / (T(b) - T(a)));                 // avancement 0..1 entre deux repères
  const rebond = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + sin(k * PI * 1.3) * (1 - k) * .5 - (1 - k) ** 4;

  // ---- un plan : groupe visible entre a et b, avec sa caméra
  const plan = (sc, a, b, cam, build) => {
    sc.div.style.overflow = sc.svg.style.overflow = 'visible';               // pas de bord noir pendant les secousses
    const W = FX.g(sc.cam), A = T(a), Z = T(b), f = [];
    build({W, svg: sc.svg, fixe: h => mk(W, h), vif: fn => { const g = mk(W); f.push(t => { g.innerHTML = fn(t); }); return g; },
      qui: (type, fn, o) => { const p = new Perso(W, type, o); f.push(t => fn(p, t)); return p; }, fais: fn => f.push(fn)});
    FX.cam(W, (cam || [[a, 540, 860, 1], [b, 540, 860, 1.07, 0, 'lin']]));
    ups.push(t => { const on = t >= A && t < Z; W.style.display = on ? '' : 'none'; if (on) f.forEach(x => x(t)); });
  };
  // mot de bruitage dans une étoile
  const mot = (t, a, b, txt, x, y, s, rot = -6, fill = '#ffd23f', col = '#fff') => {
    const A = T(a); if (t < A || t >= T(b)) return '';
    const r = rng(txt.length * 31 + floor(x)), rx = txt.length * s * .25 + s * .42, ry = s * .82; let d = '';
    for (let i = 0; i < 28; i++) { const q = i / 28 * PI * 2, m = i % 2 ? .84 + r() * .1 : 1.12 + r() * .22; d += (i ? 'L' : 'M') + n(cos(q) * rx * m) + ',' + n(sin(q) * ry * m); }
    return G(P(d + 'Z', fill, 9) + Tx(txt, 0, s * .36, s, col, `stroke="${OL}" stroke-width="${n(s * .13)}" paint-order="stroke" stroke-linejoin="round"`), x, y, max(.01, rebond((t - A) / .32)) * (1 + .015 * sin(t * 7)), rot);
  };
  const lucioles = (t, nb, seed, x0 = 0, x1 = 1080, y0 = 330, y1 = 1300) => { const r = rng(seed); let s = ''; for (let i = 0; i < nb; i++) { const x = x0 + r() * (x1 - x0) + 34 * sin(t * (.6 + r()) + i), y = y0 + r() * (y1 - y0) + 26 * cos(t * (.7 + r()) + i * 2), o = .45 + .55 * sin(t * 2.6 + i * 1.9); if (o > 0) s += C(x, y, 24, 24, '#e8ff7a', 0, `opacity="${n(o * .3)}"`) + C(x, y, 8, 8, '#fbffc9', 0, `opacity="${n(o)}"`); } return s; };
  const etoiles = (nb, h, seed = 4) => { const r = rng(seed); return [...Array(nb)].map(() => C(-200 + r() * 1480, r() * h, 2 + r() * 3.5, 2 + r() * 3.5, '#fff', 0, 'opacity=".85"')).join(''); };
  const mouettes = (t, x, y) => [0, 1, 2].map(i => { const a = 14 * sin(t * 7 + i * 2); return Li(`M${n(x + i * 120 + t * 14 % 200 - 40)},${n(y + (i % 2) * 50 - a)} q22,${n(-18 + a)} 40,${n(a)} q18,${n(-18 - a)} 40,${n(-a)}`, OL, 7); }).join('');
  // forêt : arbres fixes redressés un par un, balancés au vent
  const foret = (p, liste, pop, o = {}) => { const gs = liste.map(([x, y, H, pk], i) => [mk(p.W, C(0, 4, H * .34, H * .05, 'rgba(10,30,20,.3)', 0) + arbre({H, feu: 1, peche: pk || 0, ph: i, sw: max(3.5, H / 55), ...o})), x, y]); p.fais(t => gs.forEach(([g, x, y], i) => { const k = pop ? pop(t, i, x, y) : 1; g.setAttribute('transform', `translate(${x},${y}) rotate(${n(1.8 * sin(t * 1.5 + i * 1.3))}) scale(${max(.001, k).toFixed(3)})`); })); };
  const rideau = (svg, W, c, a, b) => FX.rect(W, -400, -400, 1880, 2720, FX.lin(svg, [[0, c, a], [1, c, b]]));

  // ---- poses
  const TETE = {turn: 1, nua: 100, nfa: 125, fua: 100, ffa: 125, hand: 'open', fhand: 'open'};
  const FACE = {turn: 1, nua: 12, nfa: 6, fua: 12, ffa: 6, nth: 5, nsh: -3, fth: 5, fsh: -3};
  const ASSIS = {tor: 6, nua: 40, nfa: 40, fua: 34, ffa: 46, nth: 125, nsh: -82, fth: 118, fsh: -75, nft: -43, fft: -43};
  const GENOU = {tor: 8, nth: 4, nsh: -92, fth: 86, fsh: -86, nft: -50, fft: 0};
  const LEVE = {turn: 1, nua: 168, nfa: 4, fua: 168, ffa: 4, nth: 7, nsh: -4, fth: 7, fsh: -4, hand: 'open', fhand: 'open'};

  // ================================================================ s1 : l'arbre volé
  {
    const sc = S.scene(world, 's1', 'cut');
    plan(sc, 's1', 'L1-.12', [['s1', 540, 850, 1.05], ['L0%50', 540, 860, 1, 0, 'io'], ['L1-.12', 530, 800, 1.12, 0, 'lin']], p => {
      ciel(p.svg, p.W, 'aube'); p.vif(t => soleil(820, 700 - 14 * t, 105, t) + mer(800, 130, t) + mouettes(t, 560, 430));
      p.fixe(G(cabane(), 150, 965, .64) + sable(925, {f: '#efb352'}));
      p.fixe(Li('M850,1130 Q960,1080 1200,1050', '#c67f22', 26, 'opacity=".6"') + [[930, 1120, 30], [1010, 1062, -50], [890, 1190, 80]].map(q => G(C1.feuille(), q[0], q[1], .5, q[2])).join('') + G(peche(), 965, 1165, .8, 70));
      p.qui('firmin', (f, t) => { const cri = t > T('L0%45'), j = cri ? 5 * sin(t * 42) * (1 - pr(t, 'L0%60', 'L0%95')) : 0; f.set({...TETE, hd: 5 * sin(t * 3), tor: 2 * sin(t * 2.4), nua: 100 + 6 * sin(t * 6), fua: 100 - 6 * sin(t * 6), face: cri ? 'cri' : 'peur', open: .5 + .4 * sin(t * 9), larme: t > T('L0%70') ? 1 : 0}, 500 + j, 1125, 1, 1.06, t); });
      p.fixe(G(souche(), 800, 1165, 1.6) + G(sciure(900), 520, 1265));
      p.vif(t => { const k = 1 - pr(t, 's1', 'L0%35'); return G(scie(640), 235, 1205, 1.05, -7 + 4 * k * sin(t * 30)) + (sin(t * 3.4) > .1 ? G(etincelle(), 235 + 420, 1118, .9 * sin(t * 3.4), t * 60) : '')
        + [...Array(9)].map((_, i) => { const q = (t * .9 + i / 9) % 1; return C(330 + i * 62, 1200 - 130 * q * (1 - q) * 4 * (.4 + k), 7, 5, '#fff3cc', 2); }).join(''); });
      p.vif(t => mot(t, 'L0%47', 'L0%98', 'NOOON !', 800, 480, 115, 8, '#ff5a4a'));
    });
    plan(sc, 'L1-.12', 'L2-.12', [['L1-.12', 540, 860, 1], ['L2-.12', 540, 960, 1.16, 0, 'lin']], p => {
      ciel(p.svg, p.W, 'aube'); p.vif(t => mer(700, 200, t)); p.fixe(sable(840, {f: '#efb352'}));
      p.qui('firmin', (f, t) => f.tete({tor: 14, hd: 10, turn: 1, face: 'triste', regy: .8, nua: 10, fua: 10}, 540, 625 + 8 * sin(t * 1.6), 1, 1.95, t));
      p.fixe(sable(1010, {f: '#e5a13c', seed: 8}) + G(souche(), 540, 1270, 4.1) + P('M-400,1190 Q160,1160 330,1130 Q540,1190 750,1130 Q920,1160 1480,1190 V2300 H-400 Z', '#e5a13c', 7) + G(sciure(860), 540, 1255));
      p.vif(t => { const k = pr(t, 'L1%12', 'L1%52'), e = pr(t, 'L1%52', 'L1%90'); let s = '';
        if (k > 0 && k < 1) s += G(goutte(), 588, lerp(625, 905, k * k), 1.5);
        if (e > 0 && e < 1) s += `<g opacity="${n(1 - e)}">` + Li(`M${n(560 - 110 * e)},925 a${n(110 * e + 4)},${n(30 * e + 2)} 0 1,0 ${n(220 * e + 8)},0 a${n(110 * e + 4)},${n(30 * e + 2)} 0 1,0 ${n(-220 * e - 8)},0`, '#8fdcff', 9) + '</g>' + [-1, -.4, .4, 1].map(q => G(goutte(), 560 + q * 150 * e, 905 - 150 * e * (1 - e) * 4 * (1.2 - abs(q) * .5), .6)).join('');
        return s + mot(t, 'L1%53', 'L2-.12', 'PLIC !', 830, 790, 78, 8, '#4fb3ff'); });
    });
    plan(sc, 'L2-.12', 's1e', [['L2-.12', 600, 880, 1.14], ['s1e', 540, 860, 1, 0, 'io']], p => {
      ciel(p.svg, p.W, 'violet'); p.vif(t => mer(820, 160, t, 1)); p.fixe(sable(960, {f: '#a8653a', f2: '#7d4526'}) + G(puits({sombre: 1}), 215, 1150, .95));
      p.vif(t => { let s = ''; for (let i = 0; i < 11; i++) { const q = (t * .28 + i / 11) % 1; s += C(505 + 60 * sin(q * 5 + i) + q * 70, 1180 - q * 860, 44 + q * 105, 40 + q * 85, i % 2 ? '#2a2130' : '#41354a', 5, `opacity="${n(.95 - q * .85)}"`); } return s; });
      p.fixe(P('M320,1250 Q390,1140 480,1160 Q540,1105 610,1175 Q690,1190 720,1250 Q520,1290 320,1250 Z', '#6f6873', 7) + Tr('M400,1205 L330,1130 M560,1185 L620,1100 M480,1190 L455,1095', '#2e2530', 14));
      p.vif(t => [...Array(9)].map((_, i) => C(390 + i * 34, 1215 + (i % 3) * 14, 12, 7, sin(t * 7 + i * 2) > 0 ? '#ff8f2b' : '#ff4d1f', 0)).join('') + [...Array(8)].map((_, i) => { const q = (t * .7 + i / 8) % 1; return C(400 + i * 33 + 20 * sin(t * 4 + i), 1190 - q * 330, 6 * (1 - q), 6 * (1 - q), '#ffc83a', 0); }).join(''));
      p.qui('noir', (f, t) => { const r = t > T('L2%45'), z = 8 * sin(t * 11); f.set({turn: .45, tor: r ? -6 + 4 * sin(t * 16) : 6, hd: r ? -8 : 4, nua: 46 + z * .5, nfa: 62 + z, fua: 28 - z * .5, ffa: 52 - z, hand: 'open', fhand: 'open', face: r ? 'rire' : 'mechant', open: .5 + .5 * sin(t * 16)}, 845, 1250, -1, 1.35, t); });
      p.vif(t => mot(t, 'L2%50', 's1e', 'HA ! HA !', 560, 470, 105, -7, '#a24fd0'));
    });
  }

  // ================================================================ s2 : sept jours, cent arbres
  {
    const sc = S.scene(world, 's2', 'zoom');
    plan(sc, 's2', 'L4-.12', [['s2', 540, 860, 1.12], ['L3%45', 640, 760, 1.12, 0, 'io'], ['L4-.12', 540, 890, 1, 0, 'io']], p => {
      let m = B(-400, -400, 1900, 2400, '#3f8fe0', 0); for (let i = 0; i < 22; i++) m += B(-400, -200 + i * 92, 1900, 92, i % 2 ? '#3f8fe0' : '#2f78c4', 5); p.fixe(m);
      p.fixe(B(-300, 1000, 1700, 1100, '#b97a3e', 8) + [1090, 1190, 1300, 1420, 1560].map(y => Li(`M-300,${y} H1400`, '#8a5428', 6)).join(''));
      p.vif(t => G(calendrier(), 800, 430, 1 + .03 * abs(sin(t * PI * 2)), 3 * sin(t * PI * 2)) + Li('M866,718 a44,46 0 1,0 88,0 a44,46 0 1,0 -88,-2', '#e2483a', pr(t, 'L3%20', 'L3%40') ? 11 : 0, `stroke-dasharray="300" stroke-dashoffset="${n(300 * (1 - pr(t, 'L3%20', 'L3%45')))}"`));
      p.qui('firmin', (f, t) => { const q = t > T('L3%50'); f.set({turn: 1, tor: 4 * sin(t * 1.5), hd: q ? 12 : -4 + 4 * sin(t * 2), nua: 100 + 8 * sin(t * 13), nfa: 128, fua: 24, ffa: 24, fhand: 'open', face: q ? 'peur' : 'gene', look: q ? 0 : .9, regy: q ? .9 : -.3, sueur: 1}, 340, 1130, 1, 1.12, t); });
      p.vif(t => { let s = ''; for (let j = 0; j < 5; j++) for (let i = 0; i < 20; i++) { const h = pr(t, 'L3%50', 'L4'), o = max(0, sin(h * 9 - i * .22 - j * .2)) * 26 * (h > 0 && h < 1 ? 1 : 0); s += G(pot(1), 42 + i * 52 + (j % 2) * 10, 1090 + j * 50 - o, .48); } return s; });
    });
    plan(sc, 'L4-.12', 'L5-.12', null, p => {
      ciel(p.svg, p.W, 'cuisant'); p.vif(t => soleil(140, 480, 80, t) + mer(980, 120, t)); p.fixe(sable(1080));
      p.vif(t => { const k = pr(t, 'L4%5', 'L4%95'); return C(610, 690, 20, 16, '#fffdf6', 6) + C(655, 640, 30, 24, '#fffdf6', 6) + C(780, 520, 235, 195, '#fffdf6', 8) + (k < .25 ? G(noyau(), 780, 610, 1.1) : G(arbre({H: 60 + 160 * k, feu: clamp(k * 1.4 - .4), vert: true, t, sw: 5}), 780, 620)) + Li('M690,624 H870', '#c67f22', 9)
        + Tx('UN AN…', 780, 680, 62, '#e2483a', `stroke="#fffdf6" stroke-width="8" paint-order="stroke"`); });
      const Fi = p.qui('firmin', (f, t) => { const so = t > T('L4%60'); f.tete({turn: 1, hd: so ? 10 : 13 * sin((t - T('L4')) * 8), tor: so ? 6 : 0, face: so ? 'triste' : 'gene', look: .5, regy: .6, mo: so ? -.6 + .5 * sin(t * 14) : 0, nua: 8, fua: 62 + 3 * sin(t * 2), ffa: 96}, 350, 860 + (so ? 18 : 0), 1, 2.3, t); });
      p.vif(t => { const so = pr(t, 'L4%60', 'L4%100'); const h = Fi.at('fhand'); return G(noyau(), h[0] + 6, h[1] - 88, 1.9, 8 * sin(t * 3)) + C(h[0] - 24, h[1] - 36, 17, 34, '#d9935c', 8) + C(h[0] + 32, h[1] - 34, 17, 34, '#d9935c', 8) + (so > 0 && so < 1 ? C(430 + 170 * so, 990, 26 + 40 * so, 18 + 26 * so, '#fff', 5, `opacity="${n(1 - so)}"`) + C(400 + 110 * so, 1025, 18 + 26 * so, 14 + 18 * so, '#fff', 5, `opacity="${n(1 - so)}"`) : ''); });
    });
    plan(sc, 'L5-.12', 'L6-.12', [['L5-.12', 500, 880, 1], ['L6-.12', 600, 960, 1.18, 0, 'lin']], p => {
      ciel(p.svg, p.W, 'soir'); p.vif(t => soleil(850, 690, 110, t, '#ffe9a8', '#ff7a3a')); p.vif(t => mer(860, 130, t)); p.fixe(sable(960, {f: '#d98a3c', f2: '#b0662a'}));
      p.qui('firmin', (f, t) => { const v = t > T('L5%40'); f.tete({turn: .4, tor: 84, hd: -88 + 4 * sin(t * 2.2), nua: 100, nfa: 74, fua: 120, ffa: 60, nth: -84, nsh: 0, fth: -92, fsh: 6 + 10 * sin(t * 3), nft: 40, fft: 40, face: v ? 'decide' : 'doux', look: .9, regy: .5}, 445 + 12 * pr(t, 'L5%30', 'L5%60'), 950, 1, 1.75, t); });
      p.fixe(sable(1170, {f: '#e5a13c', seed: 9}) + G(souche(), 800, 1200, 2.5));
      p.vif(t => { const k = pr(t, 'L5%45', 'L5%60'); return k > 0 ? G(bulle(215, 100, -70, 215) + Tx('DEBOUT !', 0, 26, 84, '#e2483a'), 560, 560, rebond(k) * .9, -3) : ''; });
      p.vif(t => [[880, 930, 0], [720, 960, 2], [830, 890, 4]].map(q => G(etincelle('#fff2a0'), q[0], q[1], .55 * max(0, sin(t * 3 + q[2])), t * 40)).join(''));
    });
    plan(sc, 'L6-.12', 'L7-.12', [['L6-.12', 540, 860, 1.04], ['L6%45', 540, 860, 1.04], ['L6%62', 560, 850, 1.16, -1.5, 'snap'], ['L7-.12', 540, 870, 1.05]], p => {
      ciel(p.svg, p.W, 'jour'); p.vif(t => soleil(180, 440, 70, t) + G(nuage(0, 0, .8), 760 + 8 * t % 60, 430) + mer(820, 140, t)); p.fixe(sable(950) + G(puits(), 540, 1110, 1.02));
      const vol = t => eio(pr(t, 'L6%44', 'L6%54')), don = t => eio(pr(t, 'L6%66', 'L6%84'));
      const N = p.qui('noir', (f, t) => { const v = vol(t), d = don(t); f.set({turn: .4, tor: 4 + 12 * v * (1 - d), hd: -3, nua: lerp(92, 40, v), nfa: lerp(6, 92, v), fua: lerp(20, 78, d), ffa: lerp(30, 14, d), hand: v < .9 ? 'open' : 'fist', face: v > .5 ? 'rire' : 'mechant', open: .3}, 850, 1250, -1, 1.35, t); });
      const Fi = p.qui('firmin', (f, t) => { const v = vol(t), d = don(t); f.set({turn: .4, tor: 10, hd: 6, nua: lerp(78, 62, d), nfa: lerp(6, 30, d), fua: lerp(8, 66, d), ffa: 30, hand: 'open', face: v > .4 && d < .5 ? 'surpris' : 'triste', regy: .4}, 225, 1250, 1, 1.12, t); });
      p.vif(t => { const v = vol(t), d = don(t), a = Fi.at('hand'), b = N.at('hand'), c = N.at('fhand'), e = d >= 1 ? [Fi.at('hand')[0] + 24, Fi.at('hand')[1]] : [lerp(c[0], a[0] + 24, d), lerp(c[1], a[1], d)];
        return G(billet('20'), lerp(a[0] + 40, b[0], v), lerp(a[1] - 8, b[1] - 30, v), .95, -8 + 30 * sin(v * PI) + 3 * sin(t * 8)) + G(seau() + C(0, -106, 44, 9, '#5fd0f5', 0), e[0], e[1] + 118, .85, 10 * sin(t * 5) * (d > 0 ? 1 : .3))
          + (d > 0 ? [0, 1, 2, 3].map(i => { const q = (t * 1.6 + i / 4) % 1; return G(goutte(), e[0] + (i - 1.5) * 34 * (1 + q), e[1] + 20 - 80 * q * (1 - q) * 4 + 60 * q, .5); }).join('') : ''); });
      p.vif(t => mot(t, 'L6%46', 'L6%80', 'HOP !', 530, 440, 88, -8));
    });
    plan(sc, 'L7-.12', 's2e', [['L7-.12', 540, 860, 1], ['s2e', 560, 960, 1.14, 0, 'lin']], p => {
      const cyc7 = t => pr(t, 'L7%22', 's2e') * 2.5;                        // deux jours et demi en accéléré
      ciel(p.svg, p.W, 'jour'); const nu = FX.g(p.W); ciel(p.svg, nu, 'nuit'); nu.appendChild(mk(nu, etoiles(60, 800)));
      p.fais(t => nu.setAttribute('opacity', n(clamp(.5 - 1.6 * cos(cyc7(t) * 2 * PI)))));
      p.vif(t => { const a = cyc7(t) * 2 * PI, pos = q => [540 - 520 * sin(q), 960 - 500 * cos(q)], s = pos(a), l = pos(a + PI); return soleil(s[0], s[1], 85, t) + lune(l[0], l[1], 75); });
      p.vif(t => mer(850, 130, t)); p.fixe(sable(960));
      const nuit = FX.g(p.W);
      p.qui('firmin', (f, t) => { const v = pr(t, 'L7', 'L7%22'), k = pr(t, 'L7%22', 'L7%95'), deb = {tor: 16, hd: 12, nua: 74, nfa: 12, fua: 60, ffa: 20, face: 'doux', regy: .7}, as = {...ASSIS, tor: lerp(4, 34, k), hd: lerp(0, 18, k), face: k > .45 ? 'triste' : 'neutre', look: .6, regy: .5}; f.set({...mix(deb, as, eio(pr(t, 'L7%18', 'L7%30'))), face: v < 1 ? 'doux' : as.face, look: .6, regy: .5}, 340, 1240, 1, 1.25, t); });
      p.fixe(G(souche(), 770, 1240, 1.7));
      p.vif(t => { const v = t < T('L7%20'); return v ? G(seau(), 610, 830, .85, 112) + Li(`M702,870 Q${740 + 5 * sin(t * 20)},950 760,1095`, '#5fd0f5', 28) + [0, 1, 2].map(i => { const q = (t * 2.2 + i / 3) % 1; return G(goutte(), 760 + (i - 1) * 100 * q, 1090 - 50 * sin(q * PI), .6); }).join('') : G(seau(), 905, 1245, .8, 78) + (t > T('L7%70') ? G(C1.araignee(t), 772, 1062, .75) : ''); });
      FX.rect(nuit, 0, 0, 0, 0, 'none');
      const voile = FX.rect(p.W, -400, -400, 1880, 2720, '#101a50'); p.fais(t => voile.setAttribute('opacity', n(.42 * clamp(.5 - 1.6 * cos(cyc7(t) * 2 * PI)))));
    });
  }

  // ================================================================ s3 : le contrat
  {
    const sc = S.scene(world, 's3', 'flash');
    plan(sc, 's3', 'L9-.12', [['s3', 540, 880, 1], ['L8%55', 540, 860, 1.03], ['L9-.12', 600, 800, 1.15, 0, 'io']], p => {
      ciel(p.svg, p.W, 'soir'); p.vif(t => mer(960, 100, t)); p.fixe(sable(1040, {f: '#d08038', f2: '#a55c24'}));
      p.fixe(G(souche(), 385, 1190, .8));
      p.qui('firmin', (f, t) => { const k = pr(t, 'L8%30', 'L8%50'); f.set({...ASSIS, tor: lerp(30, -8, k), hd: lerp(16, -20, k), nua: lerp(40, -30, k), nfa: 30, fua: 30, face: k > .5 ? 'peur' : 'triste', regy: k > .5 ? -.6 : .5, look: .6}, 200, 1265, 1, 1.12, t); });
      p.vif(t => { const k = eout(pr(t, 's3', 'L8%45')); return `<path d="M760,1330 L${n(lerp(700, -60, k))},1330 L${n(lerp(700, -90, k))},${n(lerp(1300, 760, k))} Q${n(lerp(700, 170, k))},${n(lerp(1300, 610, k))} ${n(lerp(720, 400, k))},${n(lerp(1300, 930, k))} L760,1290 Z" fill="#160a24" opacity=".5"/>`; });
      const N = p.qui('noir', (f, t) => { const w = pr(t, 's3', 'L8%40'), d = eout(pr(t, 'L8%58', 'L8%80')); f.set({...(w < 1 ? cyc(w * 9, .8, 'walk') : {}), turn: .4, hd: 10, tor: 6, nua: lerp(30, 92, d), nfa: lerp(60, 24, d), fua: 10, ffa: 80, face: d > .3 ? 'malin' : 'mechant', look: .6, regy: .5}, lerp(1040, 790, w), 1325, -1, 1.72, t); });
      p.vif(t => { const d = eout(pr(t, 'L8%62', 'L8%90')), h = N.at('hand'); return t > T('L8%50') ? G(papier(220, 30 + 390 * d), h[0] - 20, h[1] - 10, 1, 3 * sin(t * 2.2)) : ''; });
    });
    plan(sc, 'L9-.12', 'L10-.12', [['L9-.12', 540, 860, 1], ['L10-.12', 540, 900, 1.12, 1.5, 'lin']], p => {
      ciel(p.svg, p.W, 'violet'); FX.rays(p.W, 540, 760, 16, '#ff5a7a', .2, 9);
      p.qui('noir', (f, t) => f.tete({turn: 1, hd: 4 * sin(t * 2.4), tor: 3 * sin(t * 1.4), face: t > T('L9%62') ? 'rire' : 'mechant', open: .4 + .3 * sin(t * 14), nua: 30, nfa: -40}, 510, 700, 1, 2.25, t), {sansF: 1});
      p.vif(t => { const k = rebond(pr(t, 'L9%8', 'L9%38')); return G(G(stylo(), -8, 160, 1.5, 14) + G(poing('#f3d3bd', '#d9a68c'), 0, 0, 1.05, 78), 640, lerp(1750, 1120, k) + 8 * sin(t * 3), .8 + .45 * k, 4 * sin(t * 2)); });
      p.vif(t => mot(t, 'L9%62', 'L10-.12', 'SIGNE !', 285, 1140, 82, -9, '#ff5a4a'));
    });
    plan(sc, 'L10-.12', 's3e', [['L10-.12', 540, 860, 1], ['s3e', 500, 1010, 1.24, 0, 'lin']], p => {
      ciel(p.svg, p.W, 'nuit'); p.fixe(etoiles(40, 800, 8));
      p.qui('firmin', (f, t) => f.tete({turn: 1, tor: 5, hd: 8 + 2 * sin(t * 3), face: 'triste', regy: .9, larme: 1, nua: 10, fua: 10}, 480, 620, 1, 2.1, t));
      p.fixe(P('M-60,1000 L1000,950 L1300,2500 L-300,2500 Z', '#fff3d8', 9) + Li('M60,1050 L700,1020 M50,1100 L560,1076', '#a89878', 10) + Li('M150,1250 L800,1222', OL, 7) + Tx('✗', 120, 1262, 70, '#e2483a'));
      p.vif(t => { const pris = pr(t, 'L10%20', 'L10%55'), tr = 1 + 1.4 * pris, x = lerp(620, 330, eio(pris)) + 5 * sin(t * 31) * tr, y = lerp(900, 1205, eio(pris)) + 4 * sin(t * 37) * tr; return C(x - 18, 1246, 34, 7, 'rgba(0,0,0,.25)', 0) + G(G(stylo(), 0, 0, 1.45) + G(poing(), 12, -165, 1, -18), x, y, 1.1, 32); });
      p.vif(t => { const b = max(0, sin(t * 7.4)) ** 6; return `<rect x="-300" y="-300" width="1700" height="2500" fill="#e2203a" opacity="${n(b * .16 * 10) / 10}"/>`; });
    });
  }

  // ================================================================ s4 : la petite main
  {
    const sc = S.scene(world, 's4', 'cut');
    S.shake('L11%30', .4, 22);
    plan(sc, 's4', 'L12-.12', [['s4', 480, 980, 1.2], ['L11%26', 480, 980, 1.24], ['L11%36', 560, 860, 1, 0, 'snap'], ['L12-.12', 560, 850, 1.07, 0, 'lin']], p => {
      ciel(p.svg, p.W, 'crepuscule'); const r = FX.g(p.W); FX.rays(r, 640, 940, 18, '#fff', .3, 12); p.fais(t => { r.style.display = t > T('L11%28') ? '' : 'none'; });
      const ok = t => eout(pr(t, 'L11%18', 'L11%30'));
      p.qui('fille', (f, t) => f.tete({turn: 1, tor: 4, hd: 3 * sin(t * 2), face: 'decide', regy: .3, look: -.3, fua: 14}, 690, lerp(1500, 600, ok(t)), 1, 2.7, t), {sansN: 1});
      p.fixe(P('M-200,1180 L1200,1130 L1300,2100 H-300 Z', '#fff3d8', 9) + Li('M60,1230 L820,1200 M50,1290 L620,1268', '#a89878', 10));
      p.vif(t => { const c = t > T('L11%30'), j = c ? 0 : 5 * sin(t * 33), q = pr(t, 'L11%30', 'L11%75'), x = 430 + j; return (c ? '' : G(stylo(), x - 60, 1175, 1.35, 24)) + G(poing(), x, 985, 1.5, c ? -4 : 0) + (c && q < 1 ? G(stylo(), 320 - 130 * q, 1080 - 260 * q * (1 - q) * 2 + 330 * q * q, 1.35, 24 - 330 * q) : ''); });
      // le bras de la fillette par-dessus le grand poignet
      p.vif(t => { const k = ok(t), y = lerp(1700, 0, k); return k <= 0 ? '' : G(Tr('M545,860 L590,940', '#8a5433', 64, 16) + Tr('M568,795 L548,850', '#ff8a1f', 104, 16) + P('M530,905 Q590,860 660,905 V1000 H530 Z', '#8a5433', 8) + [0, 1, 2, 3].map(i => B(528 + i * 36, 935, 34, 128, '#8a5433', 7, 17)).join('') + [0, 1, 2, 3].map(i => C(545 + i * 36, 1044, 10, 9, '#4a2f1a', 0)).join(''), 0, y); });
      p.vif(t => mot(t, 'L11%30', 'L11%85', 'TAP !', 265, 660, 105, -9, '#ff8a1f'));
    });
    plan(sc, 'L12-.12', 'L13-.12', [['L12-.12', 540, 830, 1], ['L13-.12', 540, 960, 1.15, 0, 'lin']], p => {
      ciel(p.svg, p.W, 'crepuscule'); p.vif(t => lucioles(t, 9, 12, 0, 1080, 330, 800));
      p.qui('firmin', (f, t) => f.tete({turn: 1, hd: 6 * sin(t * 1.8), tor: 2, face: 'surpris', regy: .9, look: .5 * sin(t * 3), nua: 8, fua: 8}, 540, 590, 1, 2, t));
      const terre = P('M-58,-10 Q-30,-34 -6,-14 Q22,-36 50,-12 Q62,20 34,34 Q0,18 -30,44 Q-62,30 -58,-10 Z', '#5a3a1c', 0, 'opacity=".9"') + [-42, -14, 14, 42].map((x, i) => P(`M${x - 14},${-88 + [16, 2, 0, 14][i]} q14,-22 28,0 v${26 + i * 5 % 14} q-14,12 -28,0 Z`, '#5a3a1c', 0)).join('') + [[-30, 62], [20, 74], [38, 52], [-8, 90]].map(q => C(q[0], q[1], 8, 6, '#5a3a1c', 0)).join('') + C(82, -22, 11, 14, '#5a3a1c', 0);
      p.vif(t => { const k = rebond(pr(t, 'L12-.1', 'L12%25')), y = lerp(1700, 1080, k), m = main('#8a5433', '#673a20', '') + terre; return G(m + G(C1.feuille(), 14, -96, .5, 24), 320, y + 6 * sin(t * 2.6), 1.75, -9 + 3 * sin(t * 3)) + G(m, 770, y + 6 * sin(t * 2.6 + 1), [-1.75, 1.75], 9 - 3 * sin(t * 3)) + [...Array(8)].map((_, i) => { const q = (t * .8 + i / 8) % 1; return C(210 + i * 95, 1040 + q * 300, 8 - 3 * q, 7 - 3 * q, '#5a3a1c', 3); }).join(''); });
    });
    plan(sc, 'L13-.12', 'L14-.12', [['L13-.12', 440, 900, 1.12], ['L14-.12', 590, 870, 1.04, 0, 'lin']], p => {
      ciel(p.svg, p.W, 'soir'); p.fixe(etoiles(30, 420, 5)); p.vif(t => mer(860, 130, t, 1)); p.fixe(sable(950, {f: '#b87248', f2: '#8a4f2c'}));
      p.vif(t => C(800, 890, 230, 150, '#8cff7a', 0, `opacity="${n(.2 + .08 * sin(t * 3))}"`) + G(ecole(), 800, 1060, 1.65)); p.vif(t => lucioles(t, 7, 9, 620, 1000, 520, 900));
      const X = t => lerp(-20, 470, pr(t, 'L13-.12', 'L14-.12'));
      const Fi = p.qui('firmin', (f, t) => f.set({...cyc(t * 11, .8), turn: .4, tor: 22, nua: 84, nfa: 4, fua: 40 * sin(t * 11), ffa: 70, face: 'surpris', hd: -14, hand: 'open'}, X(t), 1270, 1, .98, t));
      const Pe = p.qui('fille', (f, t) => f.set({...cyc(t * 14 + 1, .9), turn: .4, tor: 20, hd: -16, nua: -78, nfa: 4, fua: 92, ffa: 12, face: 'joie', couette: 14 * sin(t * 14), vent: -14}, X(t) + 420, 1270, 1, 1.12, t));
      p.vif(t => { const a = Fi.at('hand'), b = Pe.at('hand'); return Tr(`M${n(b[0])},${n(b[1])} L${n((a[0] + b[0]) / 2)},${n((a[1] + b[1]) / 2)}`, '#8a5433', 24) + Tr(`M${n(a[0])},${n(a[1])} L${n((a[0] + b[0]) / 2)},${n((a[1] + b[1]) / 2)}`, '#d9935c', 24) + C((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 21, 19, '#8a5433', 6)
        + [...Array(8)].map((_, i) => { const q = (t * 2 + i / 8) % 1; return C(X(t) - 40 - q * 170 + (i % 3) * 120, 1262 - q * 50, 12 + q * 26, 10 + q * 18, '#e0a878', 0, `opacity="${n(.8 - q * .8)}"`); }).join(''); });
    });
    plan(sc, 'L14-.12', 's4e', [['L14-.12', 540, 860, 1], ['L14%45', 540, 840, 1.03], ['s4e', 540, 790, 1.2, 0, 'lin']], p => {
      ciel(p.svg, p.W, 'nuit'); p.fixe(etoiles(40, 1000, 3));
      p.qui('firmin', (f, t) => { const k = pr(t, 'L14%40', 'L14%58'); f.tete({turn: 1, tor: 2, hd: -4 + 3 * sin(t * 2), face: k < .1 ? 'neutre' : k < .9 ? 'surpris' : 'emu', larme: k >= .9 ? 1 : 0, mo: k >= .9 ? .3 + .15 * sin(t * 9) : 0, nua: 8, fua: 8}, 540, 730, 1, 2.7, t); });
      const v = FX.rect(p.W, -400, -400, 1880, 2720, FX.rad(p.svg, [[0, '#7dff6a', .55], [.6, '#3fd45a', .34], [1, '#0d5a3a', .5]], .5, .75, .7)); p.fais(t => v.setAttribute('opacity', n(pr(t, 'L14%22', 'L14%50') * (.88 + .1 * sin(t * 3)))));
      p.vif(t => { const k = eio(pr(t, 'L14%14', 'L14%46')), pt = '#8a4f28', porte = B(0, -100, 560, 2100, pt, 10) + [110, 220, 330, 440].map(x => Li(`M${x},-90 V1990`, '#5f3214', 8)).join('') + B(0, 480, 560, 70, '#6b3a1c', 8) + B(0, 1180, 560, 70, '#6b3a1c', 8);
        return G(porte, -20, 0, [1 - .82 * k, 1]) + G(porte + C(500, 860, 24, 24, '#ffc83a', 7), 1100, 0, [-(1 - .82 * k), 1]); });
      p.vif(t => t > T('L14%45') ? lucioles(t, 10, 21, 160, 920, 900, 1300) : '');
    });
  }

  // ================================================================ s5 : la forêt secrète
  {
    const sc = S.scene(world, 's5', 'flash');
    plan(sc, 's5', 'L16-.12', [['s5', 540, 1000, 1.5], ['L15%55', 540, 860, 1, 0, 'out'], ['L16-.12', 540, 850, 1.05, 0, 'lin']], p => {
      ciel(p.svg, p.W, 'crepuscule'); p.fixe(etoiles(60, 560, 6) + lune(860, 440, 62)); FX.rays(p.W, 540, 720, 20, '#d8ff9a', .16, 5);
      p.fixe(muret(-420, 1500, 800, 200) + B(150, 470, 40, 200, '#b8705a', 7) + B(330, 470, 40, 200, '#b8705a', 7) + P('M130,474 L260,400 L390,474 Z', '#d98a6a', 7) + G(cloche(), 260, 480, .52) + P('M-500,780 H1600 V2300 H-500 Z', '#2f8f4a', 7) + P('M-500,960 Q540,900 1600,960 V2300 H-500 Z', '#3aa653', 0));
      const L = [], r = rng(17); for (let j = 0; j < 6; j++) { const y = 800 + j * j * 13 + j * 26, H = 105 + j * 30, pas = 74 + j * 20; for (let x = -30 - (j % 2) * pas / 2; x < 1130; x += pas) { const xx = x + r() * 18; if (j > 3 && abs(xx - 540) < 60 + (j - 3) * 95) continue; L.push([n(xx), n(y + r() * 12), H]); } }
      foret(p, L, (t, i, x, y) => rebond(clamp((t - T('L15-.1') - (y - 800) / 1200 - abs(x - 540) / 1600) / .45)));
      p.qui('firmin', (f, t) => f.set({...FACE, nua: 70 + 6 * sin(t * 3), nfa: 30, fua: 70 - 6 * sin(t * 3), ffa: 30, hand: 'open', fhand: 'open', hd: 3 * sin(t * 2)}, 455, 1300, 1, .85, t), {dos: 1});
      p.qui('fille', (f, t) => f.set({...FACE, nua: 30, fua: 120 + 14 * sin(t * 8), ffa: 10, fhand: 'open', lift: 30 * abs(sin(t * 6))}, 690, 1300, 1, .95, t), {dos: 1});
      p.vif(t => lucioles(t, 34, 77, 0, 1080, 340, 1250) + mot(t, 'L15%45', 'L16-.12', 'WAOUH !', 560, 480, 125, -5, '#3ccf6e'));
    });
    plan(sc, 'L16-.12', 'L17-.12', [['L16-.12', 470, 940, 1.12], ['L17-.12', 580, 890, 1.02, 0, 'io']], p => {
      ciel(p.svg, p.W, 'violet'); FX.rect(p.W, -400, -400, 1880, 2720, '#c9b0ff', {opacity: .5}); p.fixe(etoiles(40, 700, 12) + lune(780, 520, 110) + P('M-400,1000 Q200,930 700,1000 T1600,980 V2300 H-400 Z', '#8f79b8', 0) + P('M-400,1130 Q300,1090 1600,1140 V2300 H-400 Z', '#a97a78', 7));
      p.vif(t => { let s = ''; [[660, 1150], [790, 1160], [920, 1150], [720, 1240], [850, 1250], [980, 1240]].forEach(([x, y], i) => { const k = rebond(clamp((t - T('L16%48') - i * .2) / .35)); s += P(`M${x - 38},${y + 4} Q${x},${y - 34} ${x + 38},${y + 4} Z`, '#7a4a3a', 6); if (k > 0) s += G(C1.pousse(1, t + i), x, y - 14, .72 * k); }); return s; });
      const enf = t => { const q = pr(t, 'L16%8', 'L16%42'); return abs(sin(q * PI * 2)); };
      const Pe = p.qui('fille', (f, t) => { const e = enf(t), h = t > T('L16%50'); f.set({...GENOU, turn: .4, tor: h ? 8 : 24 + 14 * e, hd: h ? -4 : 8, nua: h ? 50 : 70, nfa: h ? 70 : 2 + 6 * e, fua: 30, ffa: 60, face: h ? 'joie' : 'doux', look: .8, regy: .6, poche: 1}, 320, 1270, 1, 1.75, t); });
      p.vif(t => { const h = Pe.at('hand'); return P('M480,1262 Q540,1206 600,1262 Z', '#7a4a3a', 7) + (t < T('L16%42') ? G(noyau(), h[0] + 24, min(1236, h[1] + 34), .78) : ''); });
      p.vif(t => mot(t, 'L16%50', 'L16%92', 'POP !', 800, 880, 92, 5, '#ff9ad0'));
      p.fixe(`<path d="M-400,-400 H1480 V2320 H-400 Z M540,330 C900,300 1060,520 1040,800 C1070,1120 960,1330 540,1335 C120,1330 10,1120 40,800 C20,520 180,300 540,330 Z" fill="#fff4fb" fill-rule="evenodd" opacity=".72"/>`);
    });
    plan(sc, 'L17-.12', 's5e', [['L17-.12', 540, 870, 1], ['s5e', 500, 850, 1.14, 0, 'lin']], p => {
      ciel(p.svg, p.W, 'crepuscule'); p.fixe(etoiles(30, 500, 4) + P('M-400,930 H1500 V2300 H-400 Z', '#2f8f4a', 7)); foret(p, [[60, 960, 260], [300, 950, 230], [560, 950, 250], [800, 950, 235], [1020, 960, 260]]);
      p.vif(t => lucioles(t, 14, 31));
      p.qui('firmin', (f, t) => { const s = t > T('L17%55'); f.set({...GENOU, turn: .4, tor: 14, hd: 16, nua: 46, nfa: 40, fua: 40, ffa: 46, hand: 'open', fhand: 'open', face: 'emu', larme: s ? 1 : 0, regy: .5, look: .5, mo: .3}, 800, 1290, -1, 1.5, t); });
      p.qui('fille', (f, t) => f.set({...Toon.P.stand, turn: .4, hd: -12 + 3 * sin(t * 3), nua: 50 + 10 * sin(t * 4), nfa: 60, fua: 20, hand: 'open', face: t < T('L17%20') ? 'doux' : 'joie', regy: -.6, look: .6}, 300, 1290, 1, 1.72, t));
      p.vif(t => { const k = rebond(pr(t, 'L17%30', 'L17%48')); return k > 0 ? G(bulle(165, 140, -20, 192) + G(peche(), 0, 8, 2.3 + .1 * sin(t * 4), 6 * sin(t * 2)) + G(etincelle('#ffd23f'), 88, -64, .5 + .2 * sin(t * 6), t * 50), 340, 480, k) : ''; });
    });
  }

  // ================================================================ s6 : la scie revient
  {
    const sc = S.scene(world, 's6', 'cut');
    S.shake('L18%25', .4, 16);
    plan(sc, 's6', 'L19-.12', [['s6', 540, 860, 1], ['L19-.12', 540, 840, 1.06, 0, 'lin']], p => {
      p.fixe(B(-400, -400, 1900, 2700, '#1a1636', 0) + [...Array(60)].map((_, i) => B(-300 + (i % 10) * 180 + (floor(i / 10) % 2) * 90, 250 + floor(i / 10) * 170, 150, 70, '#262048', 0, 8)).join(''));
      p.fixe(P('M270,1190 V620 Q270,350 540,350 Q810,350 810,620 V1190 Z', '#7fb4ff', 12) + lune(660, 520, 92) + P('M276,1040 Q540,1000 804,1040 V1186 H276 Z', '#4a6fb8', 0) + P('M-400,1186 H1500 V2300 H-400 Z', '#1d3a34', 8));
      const o = mk(p.W); o.style.filter = 'brightness(.2) saturate(.7)'; const N = new Perso(o, 'noir');
      p.fais(t => { const k = eout(pr(t, 's6', 'L18%30')); N.set({turn: 1, tor: 2 * sin(t * 1.8), fua: lerp(20, 104, eout(pr(t, 'L18%50', 'L18%68'))), ffa: 40, nua: 40, nfa: -60, face: 'mechant'}, 540, lerp(1160, 1210, k), 1, lerp(.95, 1.36, k), t); });
      p.vif(t => { const h = N.at('fhand'), k = pr(t, 'L18%60', 'L18%78'); return G(scie(400), h[0], h[1], .82, -80 + 2 * sin(t * 20) * (k > 0 && k < 1 ? 1 : 0)) + (k > 0 ? G(etincelle(), h[0] + 40, lerp(h[1] - 20, h[1] - 290, k), 1.5 * (.7 + .3 * sin(t * 9)), t * 80) : ''); });
      p.qui('firmin', (f, t) => { const k = t > T('L18%28'); f.set({turn: .4, tor: k ? -6 : 8, hd: k ? -4 : 12, nua: k ? 6 : 16, nfa: k ? 78 : 40, fua: 4, ffa: 62, hand: 'open', face: k ? 'peur' : 'emu', look: .8, sueur: k ? 1 : 0}, 240 + (k ? 3 * sin(t * 34) : 0), 1420, k ? 1 : -1, 1.25, t); });
      p.qui('fille', (f, t) => { const k = t > T('L18%34'); f.set({turn: .4, tor: k ? -6 : 6, nua: k ? 34 : 20, nfa: k ? 84 : 40, fua: 24, ffa: 80, hand: 'open', face: k ? 'peur' : 'joie', look: .8, regy: -.4}, 850 + (k ? 3 * sin(t * 37) : 0), 1420, k ? -1 : 1, 1.42, t); });
    });
    plan(sc, 'L19-.12', 'L20-.12', [['L19-.12', 480, 860, 1.12], ['L20-.12', 560, 850, 1.02, -1.5, 'lin']], p => {
      ciel(p.svg, p.W, 'violet'); p.fixe(etoiles(40, 600, 5) + muret(-420, 1500, 900, 190, '#8a4f5e') + P('M-500,880 H1600 V2300 H-500 Z', '#226b45', 7));
      foret(p, [[40, 960, 230], [210, 940, 220], [380, 940, 230], [560, 945, 215], [700, 950, 220], [110, 1090, 280], [330, 1080, 270], [600, 1090, 280]]);
      p.qui('firmin', (f, t) => f.set({...FACE, turn: 1, tor: 0, hd: 3, nua: 74 + 5 * sin(t * 5), nfa: 50, fua: 74 - 5 * sin(t * 5), ffa: 50, nth: 14, fth: 14, hand: 'open', fhand: 'open', face: t < T('L19%50') ? 'peur' : 'decide', look: .9, sueur: 1}, 335 + 3 * sin(t * 36), 1265, 1, 1.08, t));
      const N = p.qui('noir', (f, t) => { const k = pr(t, 'L19-.12', 'L19%85'); f.set({...cyc(k * 10, k < 1 ? .7 : 0, 'walk'), turn: .4, tor: 10, hd: -4, nua: 16, nfa: 36, fua: 128 + 8 * sin(t * 5), ffa: 14, face: 'mechant', hand: 'open'}, lerp(1250, 860, k), 1285, -1, 1.3, t); });
      p.vif(t => { const h = N.at('fhand'); return G(scie(380), h[0], h[1], .78, -118 + 6 * sin(t * 5)) + G(etincelle(), h[0] - 90, h[1] - 150, .8 * max(0, sin(t * 4)), t * 50); });
    });
    plan(sc, 'L20-.12', 'L21-.12', [['L20-.12', 540, 1000, 1.12], ['L20%30', 540, 860, 1, 0, 'io'], ['L21-.12', 540, 830, 1.08, 2, 'lin']], p => {
      ciel(p.svg, p.W, 'nuit'); p.fixe(etoiles(70, 1300, 14)); FX.rays(p.W, 540, 620, 18, '#ffe27a', .16, 14);
      const dongs = ['L20%30', 'L20%55', 'L20%80'], bal = t => { const u = t - T('L20%22'); return u < 0 ? 2 * sin(t * 3) : 27 * sin(u * PI / (T('L20%55') - T('L20%30'))) * min(1, u * 3); };
      p.fixe(P('M130,2300 V520 Q130,330 330,330 H750 Q950,330 950,520 V2300 H850 V560 Q850,430 720,430 H360 Q230,430 230,560 V2300 Z', '#b8705a', 9) + [[140, 640], [180, 800], [140, 960], [860, 700], [900, 860], [860, 1020], [180, 1120], [900, 1180], [400, 360], [560, 372], [700, 356]].map(q => B(q[0], q[1], 62, 28, 'rgba(0,0,0,.15)', 0, 5)).join('') + Tr('M225,440 H855', '#8a5a30', 26));
      p.vif(t => dongs.map(d => { const u = (t - T(d)) / .7; return u > 0 && u < 1 ? C(540, 660, 170 + 380 * u, 170 + 380 * u, 'none', 0, `stroke="#ffe27a" stroke-width="${n(16 * (1 - u))}" opacity="${n(1 - u)}"`) : ''; }).join(''));
      const tire = t => { const u = t - T('L20%22'); return u < 0 ? 0 : .5 - .5 * cos(u * 2 * PI / (T('L20%55') - T('L20%30'))); };
      const Pe = p.qui('fille', (f, t) => { const k = tire(t), g = t > T('L20%18'); f.set({...LEVE, turn: .4, nua: -38 - 14 * k, nfa: 20, fua: 142, ffa: 8, hand: 'open', fhand: 'fist', nth: 10 + 50 * k, nsh: -10 - 70 * k, fth: -6 + 30 * k, fsh: -10 - 50 * k, tor: 6 * sin(t * 4), hd: -14, lift: (g ? 25 : 0) + 65 * k, face: k > .5 ? 'cri' : 'effort', regy: -.7, couette: -20 * k, vent: 16 * sin(t * 5)}, 455, 1310, 1, 1.22, t); });
      p.vif(t => { const h = Pe.at('fhand'), b = bal(t); return Li(`M${n(540 - sin(b * PI / 180) * 165)},600 Q${n(545 + b)},760 ${n(h[0])},${n(h[1])} l${n(4 * sin(t * 5))},130`, OL, 20) + Li(`M${n(540 - sin(b * PI / 180) * 165)},600 Q${n(545 + b)},760 ${n(h[0])},${n(h[1])} l${n(4 * sin(t * 5))},130`, '#e8d2a4', 10) + G(cloche(-b * 1.3), 540, 435, .98, b); });
      const pos = [[250, 1060, -10, '#ffd23f'], [820, 930, 9, '#ff8a3d'], [265, 1000, -6, '#ff5a4a']];
      p.vif(t => dongs.map((d, i) => mot(t, d, i < 2 ? dongs[i + 1] : 'L21-.12', 'DONG !', ...pos[i].slice(0, 2), 84, pos[i][2], pos[i][3])).join(''));
      dongs.forEach(d => S.shake(d, .3, 18));
    });
    plan(sc, 'L21-.12', 's6e', [['L21-.12', 540, 860, 1.12], ['L21%30', 540, 860, 1, 0, 'io'], ['s6e', 620, 860, 1.06, 0, 'lin']], p => {
      ciel(p.svg, p.W, 'nuit'); p.fixe(etoiles(60, 600, 24) + lune(200, 440, 60) + sable(800, {f: '#4a5a8a', f2: '#38456e'}) + G(ecole(), 540, 900, 1.5));
      const cols = ['#c4557a', '#e09a3a', '#3fae8f', '#8a6ad0', '#d9603a', '#4a90d0', '#b0a03a'];
      const gens = [...Array(16)].map((_, i) => { const j = i % 2, g = i < 8 ? -1 : 1, k = i % 8; return {x: g < 0 ? 20 + k * 58 : 1060 - k * 58, y: 960 + j * 95 + (k < 3 ? 60 : 0), g, s: .72 + j * .12, c: cols[i % 7], i}; }).sort((a, b) => a.y - b.y);
      p.vif(t => gens.map(q => { const k = eout(clamp((t - T('L21-.12') - q.i * .03) / .8)), x = q.x + q.g * 420 * (1 - k); return C(x + q.g * -46, q.y - 175, 90, 90, '#ffe27a', 0, 'opacity=".2"') + G(habitant(q.c, {geste: 'montre', t, ph: q.i, coiffe: q.i % 3, v: 8}), x, q.y, [q.g < 0 ? q.s : -q.s, q.s]) + G(lanterne(), x + q.g * -128 * q.s, q.y - 224 * q.s, .85 * q.s, 9 * sin(t * 6 + q.i)); }).join(''));
      const N = p.qui('noir', (f, t) => { const k = pr(t, 'L21%28', 's6e'), fuit = k > 0; f.set(fuit ? {...cyc(t * 19, .9, 'sprint'), turn: .4, tor: 20, hd: -10, fua: 165, ffa: 40, face: 'cri', open: .6, sueur: 1, fhand: 'open'} : {turn: 1, nua: 70, nfa: 60, fua: 70, ffa: 60, hand: 'open', fhand: 'open', face: 'peur', sueur: 1, hd: 8 * sin(t * 16)}, lerp(400, 1130, k * k * .55 + k * .45), 1290, 1, 1.25, t); });
      p.vif(t => { const k = pr(t, 'L21%10', 'L21%30'); return G(scie(400), 330 - 60 * k, lerp(960, 1262, k * k), .85, lerp(-70, 6, k) + (k >= 1 ? 4 * sin(t * 40) * (1 - pr(t, 'L21%30', 'L21%55')) : 0)) + (N && t > T('L21%30') ? [...Array(7)].map((_, i) => { const q = (t * 2.2 + i / 7) % 1; return C(N.x - 60 - q * 170, 1275 - q * 60, 14 + q * 30, 12 + q * 22, '#aab4dc', 0, `opacity="${n(.8 - q * .8)}"`); }).join('') : ''); });
      p.vif(t => mot(t, 'L21%30', 'L21%85', 'CLANG !', 300, 590, 85, -8, '#4fb3ff'));
    });
  }

  // ================================================================ s7 : quatre-vingt-dix-neuf
  {
    const sc = S.scene(world, 's7', 'zoom');
    plan(sc, 's7', 'L23-.12', [['s7', 440, 900, 1.12], ['L23-.12', 610, 840, 1.02, 0, 'io']], p => {
      ciel(p.svg, p.W, 'aube'); p.vif(t => soleil(230, 610, 110, t) + G(nuage(0, 0, .7), 560, 400) + mouettes(t, 130, 400) + mer(760, 170, t) + G(bateau(t), 740, 800 + 6 * sin(t * 1.6), .95, 1.2 * sin(t * 1.3)));
      p.fixe(sable(920, {f: '#f0b04c'}) + P('M640,960 L1200,850 V910 L690,1010 Z', '#b97a3e', 7) + Li('M760,938 L772,992 M860,918 L872,972 M960,898 L972,952', '#7a4a20', 6));
      const cols = ['#d9603a', '#3fae8f', '#8a6ad0', '#e09a3a', '#4a90d0', '#c4557a', '#7aa83a'], rang = (nb, y, s, pas, v, dec) => { for (let i = 0; i < nb; i++) { const g = mk(p.W), c = mk(g), a = mk(g, G(pot(0), 92, -112, .85) + G(arbre({H: 150, feu: 1, sw: 5, ph: i}), 92, -170)); p.fais(t => { const x = -240 + ((i * pas + (t - T('s7')) * v + dec) % (nb * pas)), h = abs(sin(t * 5 + i)) * 12; c.innerHTML = habitant(cols[(i + (y > 1100 ? 3 : 0)) % 7], {geste: 'bas', t, ph: i, coiffe: i % 3, v: 5}) + Tr(`M-40,-190 L30,-130 L70,-130`, cols[(i + (y > 1100 ? 3 : 0)) % 7], 24); a.setAttribute('transform', `rotate(${n(2 * sin(t * 5 + i))})`); g.setAttribute('transform', `translate(${n(x)},${n(y - h)}) scale(${s})`); }); } };
      rang(8, 1050, .72, 178, 95, 40); rang(6, 1290, 1.12, 268, 130, 0);
    });
    plan(sc, 'L23-.12', 'L24-.12', [['L23-.12', 540, 860, 1], ['L23%60', 540, 850, 1.04, 0, 'lin'], ['L24-.12', 510, 810, 1.14, 0, 'io']], p => {
      ciel(p.svg, p.W, 'jour'); p.vif(t => mer(720, 150, t)); p.fixe(B(-400, 960, 1900, 1400, '#c98a4a', 8) + [1050, 1150, 1270, 1400].map(y => Li(`M-400,${y} H1500`, '#8a5a30', 6)).join('') + Tr('M-300,790 H1400', '#fffdf6', 22));
      foret(p, [[40, 1000, 260], [215, 990, 240], [400, 1000, 250], [600, 990, 240], [790, 1000, 255], [980, 990, 250]]);
      const stop = t => t > T('L23%88');
      p.qui('firmin', (f, t) => f.tete({turn: 1, tor: 0, hd: stop(t) ? 6 : 5 * sin(t * 6), face: stop(t) ? 'peur' : 'joie', look: stop(t) ? 0 : .8 * sin(t * 4), mo: stop(t) ? -.7 : .7, nua: 10, sueur: stop(t) ? 1 : 0}, 370, 800, 1, 2.35, t), {sansF: 1});
      p.vif(t => { const i = min(2, floor(pr(t, 'L23%42', 'L23%90') * 3)), dep = T('L23%42') + i * (T('L23%90') - T('L23%42')) / 3, k = rebond(clamp((t - dep) / .25)); return G(main(), 760, 1130 + (stop(t) ? 26 : 10 * abs(sin(t * 7))), 1.45, stop(t) ? 9 : 5 * sin(t * 7)) + (t > T('L23%42') ? G(C(0, 0, 150, 125, '#fffdf6', 8) + Tx(['97', '98', '99'][i], 0, 56, 160, i === 2 ? '#e2483a' : '#2f8f4a'), 800, 590, k, -5) : ''); });
    });
    plan(sc, 'L24-.12', 's7e', [['L24-.12', 540, 860, 1], ['L24%45', 540, 860, 1.03], ['s7e', 540, 900, 1.14, 0, 'io']], p => {
      ciel(p.svg, p.W, 'cuisant'); p.vif(t => mer(860, 130, t) + G(bateau(t), 560, 900 + 5 * sin(t * 2), 1.2, sin(t * 1.5)) + [...Array(6)].map((_, i) => { const q = (t * .55 + i / 6) % 1; return C(640 - q * 130, 510 - q * 180, 30 + q * 60, 26 + q * 48, '#6d6474', 6, `opacity="${n(1 - q)}"`); }).join(''));
      p.fixe(B(-400, 1010, 1900, 1400, '#c9935a', 8) + [1100, 1210, 1330].map(y => Li(`M-400,${y} H1500`, '#8a5a30', 7)).join('') + [100, 420, 760, 1010].map((x, i) => Li(`M${x},${1014} V1098 M${x + 90},1104 V1206`, '#8a5a30', 6)).join(''));
      p.vif(t => G(pot(1), 540, 1285, 1.75 + .06 * sin(t * 5)) + Tx('?', 540, 1120 + 10 * sin(t * 4), 150, '#ffd23f', `stroke="${OL}" stroke-width="18" paint-order="stroke"`));
      p.qui('firmin', (f, t) => { const r = t > T('L24%30'); f.set({turn: .4, hd: 14, tor: 8, nua: r ? 70 + 8 * sin(t * 16) : 30, nfa: r ? 100 : 40, fua: 30, ffa: 90, hand: 'open', fhand: 'open', face: r ? 'cri' : 'gene', open: .5 + .3 * sin(t * 10), regy: .4, look: .5, sueur: 1}, 215, 1285, 1, 1.18, t); });
      p.qui('fille', (f, t) => { const r = t > T('L24%30'); f.set({turn: .4, hd: -12, nua: r ? 48 : 24, nfa: r ? 60 + 10 * sin(t * 15) : 50, fua: 60, ffa: 50, hand: 'open', fhand: 'open', face: r ? 'cri' : 'surpris', open: .4 + .3 * sin(t * 11), regy: -.5, look: .5, lift: r ? 14 * abs(sin(t * 10)) : 0}, 860, 1285, -1, 1.55, t); });
      p.vif(t => mot(t, 'L24%55', 's7e', 'TUUUT !', 600, 450, 95, 6, '#ff5a4a'));
    });
    S.shake('L24%55', .5, 14);
  }

  // ================================================================ s8 : la petite branche
  {
    const sc = S.scene(world, 's8', 'whip');
    plan(sc, 's8', 'L26-.12', [['s8', 540, 860, 1.05], ['L26-.12', 560, 840, 1.12, 0, 'lin']], p => {
      ciel(p.svg, p.W, 'jour'); p.vif(t => { const d = (t - T('s8')) * 900; let s = soleil(850, 470, 85, t) + G(nuage(0, 0, .9), 900 - d * .08 % 900, 480) + mer(830, 120, t); for (let i = 0; i < 5; i++) { const x = 1300 - ((d * .45 + i * 420) % 2100); s += i % 2 ? G(cabane(), x, 985, .42) : G(arbre({H: 230, t}), x, 990); } return s; });
      p.fixe(sable(960)); FX.streaks(p.W, -100, 1200, 560, 1260, 16, '#fff3bd', 's8', 'L26-.12', 2600);
      p.vif(t => { const d = (t - T('s8')) * 1500; return [...Array(8)].map((_, i) => { const x = 1300 - ((d + i * 230) % 1840); return Li(`M${n(x)},${1240 + (i % 3) * 50} h120`, '#c67f22', 9); }).join(''); });
      const Fi = p.qui('firmin', (f, t) => f.set({...cyc(t * 15, 1.05, 'sprint'), turn: .4, tor: 26, hd: -20, face: t > T('L25%35') ? 'effort' : 'decide', sueur: 1, look: .5}, 500, 1275, 1, 1.22, t), {nu: 1});
      p.vif(t => { const h = Fi.at('head'), k = pr(t, 'L25%32', 'L25%100'); return G(chapPaille(), h[0] + 14 - 430 * k, h[1] - 62 - 290 * sin(k * 2.3) + 40 * k, 1.22, 6 - 560 * k) + [...Array(8)].map((_, i) => { const q = (t * 2.4 + i / 8) % 1; return C(430 - q * 330, 1268 - q * 80, 14 + q * 34, 12 + q * 24, '#ffe2a0', 0, `opacity="${n(.9 - q * .9)}"`); }).join(''); });
    });
    plan(sc, 'L26-.12', 'L27-.12', [['L26-.12', 560, 920, 1.05], ['L26%50', 560, 880, 1.02], ['L27-.12', 580, 820, 1.2, 0, 'io']], p => {
      ciel(p.svg, p.W, 'jour'); FX.rays(p.W, 620, 380, 16, '#fff', .3, 5); p.vif(t => mer(840, 110, t)); p.fixe(sable(930, {f: '#f0b04c'}));
      p.qui('firmin', (f, t) => { const k = eout(pr(t, 'L26%48', 'L26%64')); f.tete({turn: .4, tor: 30, hd: -26, face: 'ravi', regy: .1, look: .8, nua: 30, fua: 30}, lerp(-260, 205, k), 760, 1, 1.75, t); }, {nu: 1});
      p.fixe(sable(1130, {f: '#e5a13c', seed: 6}));
      const ray = FX.rect(p.W, 0, 0, 1, 1, 'none'); ray.remove(); const lum = E2(p.W, 'M560,-200 L760,-200 L900,1290 L370,1290 Z', FX.lin(p.svg, [[0, '#fff8c0', .75], [1, '#fff8c0', .15]])); p.fais(t => lum.setAttribute('opacity', n(.7 + .15 * sin(t * 2.4))));
      p.vif(t => G(soucheVerte(rebond(pr(t, 'L26%10', 'L26%50')), t), 640, 1290, 3.3) + [[470, 760, 0], [850, 640, 2], [820, 880, 4], [560, 560, 5]].map(q => G(etincelle('#fff'), q[0], q[1], .9 * max(0, sin(t * 3.4 + q[2])), t * 45)).join(''));
      p.vif(t => mot(t, 'L26%12', 'L26%46', 'POP !', 300, 650, 135, -8, '#3ccf6e'));
    });
    plan(sc, 'L27-.12', 'L27%46', [['L27-.12', 560, 960, 1.18], ['L27%46', 540, 880, 1.05, 0, 'io']], p => {
      ciel(p.svg, p.W, 'cuisant'); p.vif(t => soleil(200, 480, 80, t) + mer(850, 120, t)); p.fixe(sable(970));
      const k = t => eout(pr(t, 'L27%14', 'L27%30'));
      p.fixe(C(640, 1240, 170, 42, '#8a5426', 7));
      p.vif(t => G(soucheVerte(1, t, 1), 640 + (k(t) ? 0 : 6 * sin(t * 40)), 1230 - 330 * k(t), 1.5, 4 * sin(t * 6)) + [...Array(12)].map((_, i) => { const q = pr(t, 'L27%14', 'L27%46'), a = -PI * (.1 + .8 * i / 11); return q > 0 && q < 1 ? C(640 + cos(a) * 330 * q, 1210 + sin(a) * 420 * q + 460 * q * q, 13, 10, '#8a5426', 4) : ''; }).join(''));
      p.qui('firmin', (f, t) => { const u = k(t); f.set({turn: .4, tor: lerp(38, -8, u), hd: lerp(-10, -8, u), nua: lerp(62, 92, u), nfa: lerp(4, 10, u), fua: lerp(66, 84, u), ffa: 10, nth: lerp(50, 14, u), nsh: lerp(-60, -14, u), fth: lerp(30, -10, u), fsh: lerp(-60, -8, u), hand: 'open', fhand: 'open', face: u > .5 ? 'ravi' : 'effort'}, 330, 1260, 1, 1.2, t); }, {nu: 1});
      p.vif(t => mot(t, 'L27%16', 'L27%46', 'HOP !', 800, 420, 82, 8, '#ff8a1f'));
    });
    plan(sc, 'L27%46', 's8e', [['L27%46', 540, 1000, 1.25], ['L27%72', 540, 860, 1, 0, 'out'], ['s8e', 540, 850, 1.05, 0, 'lin']], p => {
      ciel(p.svg, p.W, 'jour'); FX.rays(p.W, 540, 560, 18, '#fff', .35, 10); p.vif(t => mouettes(t, 120, 760));
      p.fixe(P('M-300,1130 Q540,1050 1400,1130 V2300 H-300 Z', '#c98a4a', 9) + Tr('M-300,1010 Q540,935 1400,1010', '#fffdf6', 22) + [60, 290, 790, 1020].map(x => Tr(`M${x},${n(985 - (1 - ((x - 540) / 600) ** 2) * 24)} V1090`, '#fffdf6', 18)).join('') + Li('M-300,1230 Q540,1160 1400,1230 M-300,1340 Q540,1290 1400,1340', '#8a5a30', 7));
      const Fi = p.qui('firmin', (f, t) => { const u = rebond(pr(t, 'L27%50', 'L27%66')); f.set({...LEVE, nua: lerp(60, 170, u), fua: lerp(60, 170, u), nfa: lerp(60, 22, u), ffa: lerp(60, 22, u), hd: -6, tor: 2 * sin(t * 5), face: 'ravi', larme: 1, lift: 10 * abs(sin(t * 7))}, 470, 1290, 1, 1.02, t); }, {nu: 1});
      p.vif(t => { const a = Fi.at('hand'), b = Fi.at('fhand'); return G(pot(0) + G(soucheVerte(1, t), 0, -60, .7), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 34, 1.12, 3 * sin(t * 5)); });
      const Pe = p.qui('fille', (f, t) => f.set({...LEVE, nua: 150 + 12 * sin(t * 10), fua: 160, face: 'joie', lift: 95 * abs(sin(t * 6.5)), nsh: -40 * abs(sin(t * 6.5)), fsh: -50 * abs(sin(t * 6.5)), couette: 16 * sin(t * 13), vent: 12 * sin(t * 9)}, 830, 1290, 1, 1.3, t));
      p.vif(t => { const h = Pe.at('fhand'); return G(chapPaille(), h[0] + 10, h[1] - 14, 1.05, 14 + 16 * sin(t * 12)); });
      p.vif(t => mot(t, 'L27%72', 's8e', 'CENT !', 800, 500, 100, 8, '#3ccf6e'));
      FX.confetti(FX.g(p.W), 'L27%70', 's8e', ['#4fd04a', '#ffd23f', '#a5f07a', '#ff8a1f', '#fff'], 110);
    });
  }

  // ================================================================ s9 : le million
  {
    const sc = S.scene(world, 's9', 'flash');
    plan(sc, 's9', 'L29-.12', [['s9', 540, 940, 1.12], ['L28%45', 540, 920, 1.08], ['L29-.12', 540, 880, 1.02, 0, 'io']], p => {
      ciel(p.svg, p.W, 'soir'); const r = FX.g(p.W); FX.rays(r, 740, 1040, 18, '#ffe27a', .5, 12); p.fais(t => r.setAttribute('opacity', n(pr(t, 'L28%22', 'L28%45'))));
      p.fixe(B(-400, 1090, 1900, 1300, '#c9935a', 8) + [1180, 1290, 1410].map(y => Li(`M-400,${y} H1500`, '#8a5a30', 7)).join(''));
      p.vif(t => { const k = rebond(pr(t, 'L28%22', 'L28%42')); return (k > 0 ? C(740, 1080, 360 * k, 330 * k, '#fff2a0', 0, 'opacity=".4"') : '') + G(coffreO(k), 740, 1270, 1.75, k > 0 ? 0 : 1.5 * sin(t * 30)); });
      p.qui('firmin', (f, t) => { const k = eio(pr(t, 'L28%52', 'L28%66')), o = t > T('L28%30'); f.set({...mix({tor: o ? -8 : 14, hd: o ? -6 : 10, nua: o ? 80 : 46, nfa: 50, fua: 50, ffa: 60, nth: 6, nsh: -6, fth: -6, fsh: -6}, {...ASSIS, tor: -14, nua: -40, nfa: -8, fua: 60, ffa: 30}, k), turn: .4, hand: 'open', fhand: 'open', face: !o ? 'neutre' : t > T('L28%80') ? 'ravi' : 'surpris', look: .6, regy: .4}, 285, 1285, 1, 1.2, t); });
      const v = FX.rect(p.W, -400, -400, 1880, 2720, FX.rad(p.svg, [[0, '#ffe27a', .55], [1, '#ffb01f', 0]], .6, .56, .45)); p.fais(t => v.setAttribute('opacity', n(pr(t, 'L28%22', 'L28%45') * (.85 + .1 * sin(t * 5)))));
      p.vif(t => t < T('L28%40') ? '' : [...Array(24)].map((_, i) => { const u = (t - T('L28%40')) * .75 - (i % 8) * .07 - floor(i / 8) * .42; if (u < 0) return ''; const q = u % 1.25, a = (i * 53 % 24) / 24 * 2 - 1; return G(sou(28), 740 + a * 430 * q, 1040 - 1500 * q * (1.05 - q) * .85 + 100 * q, [max(.15, abs(cos(t * 8 + i))), 1], 20 * a); }).join(''));
    });
    plan(sc, 'L29-.12', 'L30-.12', [['L29-.12', 540, 900, 1.02], ['L29%50', 580, 900, 1.05], ['L30-.12', 440, 860, 1.2, 0, 'io']], p => {
      ciel(p.svg, p.W, 'jour'); p.fixe(G(cabane({porte: 1}), 500, 1080, 1.55) + sable(1060));
      const g = t => eio(pr(t, 'L29%14', 'L29%42')), s = t => eio(pr(t, 'L29%55', 'L29%70'));
      p.vif(t => G(tas(21, 150, 27), 150, 1310, 1));
      p.qui('firmin', (f, t) => { const k = g(t), c = s(t); f.set({...GENOU, turn: .4, tor: lerp(14 + 14 * k, 4, c), hd: 6, nua: lerp(62 + 16 * k, 66, c), nfa: lerp(8, 74, c), fua: lerp(60, 74, c), ffa: lerp(12, 66, c), hand: 'open', fhand: 'open', face: c > .6 ? 'joie' : 'doux', look: .6, mo: .5}, 300, 1290, 1, 1.4, t); });
      p.qui('fille', (f, t) => { const k = g(t), c = s(t); f.set({...Toon.P.stand, turn: .4, nua: lerp(k > .5 ? 100 : 20, 58, c), nfa: lerp(k > .5 ? 100 : 30, 8, c), fua: lerp(30, 62, c), ffa: lerp(60, 8, c), nsh: -60 * c, fsh: -80 * c, nth: 10 * c, hand: 'open', fhand: 'open', lift: 190 * sin(c * PI) * .5 + 95 * c + (c >= 1 ? 8 * sin(t * 9) : 0), face: c > .4 ? 'joie' : k > .4 ? 'surpris' : 'doux', look: .5, regy: -.2, couette: 14 * sin(t * 9)}, lerp(850, 575, c), 1285, -1, 1.5, t); });
      p.vif(t => G(tas(21, 150, 27), lerp(420, 800, g(t)) + (g(t) > 0 && g(t) < 1 ? 5 * sin(t * 50) : 0), 1325, 1) + (s(t) >= 1 ? [0, 1, 2].map(i => { const q = (t * .6 + i / 3) % 1; return G(P('M0,24 C-46,-8 -26,-42 0,-18 C26,-42 46,-8 0,24 Z', '#ff5a7a', 6), 640 + i * 90 + 14 * sin(t * 3 + i), 720 - q * 250, .9 * (1 - q * .5)); }).join('') : ''));
    });
    plan(sc, 'L30-.12', 'L31-.12', [['L30-.12', 540, 830, 1], ['L31-.12', 560, 830, 1.08, -1.5, 'lin']], p => {
      p.fixe(B(-400, -400, 1900, 2700, '#8a4f28', 0) + [...Array(12)].map((_, i) => Li(`M-400,${100 + i * 170} H1500`, '#6b3a1c', 8)).join('') + P('M30,350 Q540,320 1050,350 Q1020,830 1050,1300 Q540,1330 30,1300 Q60,830 30,350 Z', '#fff3d8', 10) + P('M74,392 Q540,366 1006,392 Q980,830 1006,1258 Q540,1286 74,1258 Q100,830 74,392 Z', '#4fcfd0', 7));
      const terres = ['M130,470 Q240,420 350,470 Q420,540 340,600 Q300,700 210,660 Q110,600 130,470 Z', 'M560,440 Q720,400 900,460 Q960,560 860,620 Q740,600 690,660 Q560,620 560,440 Z', 'M170,850 Q300,790 400,870 Q440,1010 350,1100 Q290,1210 220,1130 Q130,1000 170,850 Z', 'M610,820 Q760,760 910,850 Q950,960 850,1010 Q760,1120 660,1040 Q570,930 610,820 Z', 'M700,1160 Q800,1130 900,1170 Q880,1230 780,1230 Q700,1220 700,1160 Z'];
      p.fixe(terres.map(d => P(d, '#eec06a', 8)).join('') + Li('M470,1200 Q520,1000 500,760 T470,500', '#fff', 8, 'stroke-dasharray="4 26"') + Li('M500,760 Q580,740 960,730', '#fff', 8, 'stroke-dasharray="4 26"'));
      const A = [[205, 590], [300, 560], [640, 540], [745, 530], [850, 560], [255, 960], [340, 1010], [265, 1080], [690, 920], [790, 900], [860, 950], [740, 1010], [790, 1215]];
      p.vif(t => terres.map((d, i) => { const k = clamp((t - T('L30%12') - i * .36) / .4); return k > 0 ? P(d, '#7fd45a', 8, `opacity="${n(k)}"`) : ''; }).join('') + A.map(([x, y], i) => { const k = rebond(clamp((t - T('L30%12') - i * .17) / .35)); return k > 0 ? G(arbre({H: 120, feu: 1, peche: 1, sw: 4, t, ph: i}), x, y, k) : ''; }).join(''));
      p.vif(t => { const k = pr(t, 'L30-.12', 'L31-.12'), x = 485 + 26 * sin(k * 7), y = lerp(1220, 560, k); return Li(`M${n(x - 60)},${n(y + 24)} q30,-16 60,0 q30,16 60,0`, '#fff', 9) + G(bateau(t), x, y, .3, 4 * sin(t * 3)); });
    });
    plan(sc, 'L31-.12', 's9e', [['L31-.12', 540, 950, 1.3], ['L31%60', 540, 860, 1, 0, 'io'], ['s9e', 540, 855, 1.04, 0, 'lin']], p => {
      ciel(p.svg, p.W, 'jour'); p.vif(t => soleil(200, 460, 85, t) + G(nuage(0, 0, .8), 800 - 6 * (t % 40), 440) + mouettes(t, 480, 400) + mer(790, 120, t)); p.fixe(sable(840, {f: '#7fd45a', f2: '#4fae3a', seed: 3}) + G(cabane(), 830, 940, .62));
      foret(p, [[60, 900, 240, 1], [230, 890, 220, 1], [400, 890, 210, 1], [600, 885, 200, 1], [1010, 910, 230, 1]]); p.fixe(P('M-400,1060 Q200,1000 700,1060 T1600,1040 V2300 H-400 Z', '#5fc04a', 7) + [...Array(22)].map((_, i) => G([0, 72, 144, 216, 288].map(a => C(cos(a * PI / 180) * 9, sin(a * PI / 180) * 9, 7, 7, ['#fff', '#ffd23f', '#ff9ad0'][i % 3], 2)).join('') + C(0, 0, 5, 5, '#ff8a1f', 0), 30 + i * 49, 1120 + (i * 83 % 190))).join(''));
      foret(p, [[80, 1220, 330, 1], [1010, 1230, 330, 1]], null, {lueur: .5});
      p.qui('firmin', (f, t) => f.set({...FACE, turn: 1, hd: 4 * sin(t * 1.6), nua: 100 + 14 * sin(t * 7), nfa: 60, fua: 24, ffa: 10, hand: 'open', face: 'joie', mo: .8}, 390, 1285, 1, 1.13, t), {neuf: 1});
      p.qui('jeune', (f, t) => f.set({...FACE, turn: 1, hd: -4 * sin(t * 1.8), nua: 40, nfa: -70, fua: 40, ffa: -70, face: t % 3 < 1.6 ? 'joie' : 'doux'}, 690, 1285, 1, 1.14, t));
    });
  }

  // ================================================================ s10 : payé avec un arbre vivant
  {
    const sc = S.scene(world, 's10', 'zoom');
    plan(sc, 's10', 'L33-.12', [['s10', 480, 860, 1], ['L32%45', 500, 860, 1.07, 0, 'io'], ['L33-.12', 540, 850, 1.05, 0, 'io']], p => {
      ciel(p.svg, p.W, 'soir'); p.vif(t => mer(820, 120, t)); p.fixe(sable(900, {f: '#8fbf5a', f2: '#6a9a3e', seed: 7})); foret(p, [[600, 960, 260, 1], [790, 950, 250, 1], [980, 970, 280, 1]]);
      p.fixe(P('M-400,1090 Q300,1040 1600,1100 V2300 H-400 Z', '#d9a85c', 7) + Li('M80,1180 h120 M420,1300 h140 M760,1190 h110', '#b07f38', 7));
      p.qui('firmin', (f, t) => { const s = t > T('L32%72'); f.set({turn: .4, hd: 10, tor: 4, nua: s ? 40 : 14, nfa: s ? 40 : 20, fua: 10, ffa: 20, hand: 'open', face: s ? 'emu' : t < T('L32%35') ? 'surpris' : 'neutre', regy: .4, look: .5}, 810, 1290, -1, 1.2, t); }, {neuf: 1});
      const N = p.qui('noir', (f, t) => { const w = pr(t, 's10', 'L32%22'), leve = t > T('L32%70'); f.set({...(w < 1 ? cyc(w * 8, .5, 'walk') : {}), turn: .4, tor: 14, hd: leve ? 4 : 20, nua: 34 + 3 * sin(t * 9), nfa: 88, fua: 30, ffa: 92, face: 'triste', regy: leve ? -.4 : .9, look: .3, larme: leve ? 1 : 0}, lerp(100, 330, w), 1290, 1, 1.5, t); }, {use: 1, tete: 1, toon: {pants: '#5a5260', shirt: '#e2d8c4', shirtD: '#bfb39a', shoe: '#4a4048'}});
      p.vif(t => { const h = N.at('hand'); return G(chapNoir(1), h[0] + 12, h[1] + 50, 1.3, 8 + 3 * sin(t * 9)) + G(C(0, 0, 25, 22, '#f3d3bd', 6) + Li('M-8,-10 v18 M4,-11 v20', '#d9a68c', 4), h[0] + 26, h[1] + 8, 1.35)
        + [...Array(9)].map((_, i) => { const q = (t * .42 + i / 9) % 1; return G(C1.feuille(i % 2 ? '#e09a3a' : '#9acb4a'), -80 + q * 1250, 560 + (i * 137 % 640) + 40 * sin(t * 3 + i), .42, t * 160 + i * 50); }).join(''); });
    });
    plan(sc, 'L33-.12', 's10e', [['L33-.12', 540, 900, 1.1], ['L33%45', 540, 860, 1, 0, 'io'], ['L33e', 530, 800, 1.1, 0, 'lin'], ['s10e', 530, 830, 1, 0, 'io']], p => {
      ciel(p.svg, p.W, 'aube'); p.vif(t => soleil(655, 640 - 8 * (t - T('L33')), 105, t) + mer(800, 130, t) + mouettes(t, 420, 400)); p.fixe(G(cabane(), 150, 965, .64) + sable(925, {f: '#9bcf62', f2: '#6fae42'}));
      foret(p, [[420, 960, 200, 1], [660, 950, 190, 1], [1030, 960, 220, 1]]);
      const e = t => eio(pr(t, 'L33%14', 'L33%32')), a = t => eio(pr(t, 'L33%52', 'L33%72'));
      const Fi = p.qui('firmin', (f, t) => { const u = e(t) * (1 - pr(t, 'L33%32', 'L33%42')) + a(t); f.set({turn: .4, tor: 4 + 6 * u, hd: 8, nua: lerp(30, 74, min(1, u)), nfa: 24, fua: lerp(20, 60, min(1, u)), ffa: 30, hand: 'open', fhand: 'open', face: t > T('L33%70') ? 'joie' : 'doux', mo: .6, look: .5, regy: .3}, 880, 1180, -1, 1.1, t); }, {neuf: 1});
      const N = p.qui('noir', (f, t) => { const k = a(t); f.set({...FACE, turn: 1, tor: 3 * sin(t * 2), hd: 5 * sin(t * 1.8), nua: lerp(26, 42, k), nfa: lerp(-50, 74, k), fua: 46, ffa: lerp(10, -50, k), hand: 'open', fhand: 'open', face: k > .8 ? 'emu' : e(t) > .5 ? 'surpris' : 'triste', larme: t > T('L33%30') ? 1 : 0, look: k > .3 ? -.5 : .5, regy: .3}, 485, 1200, 1, 1.38, t); }, {use: 1, toon: {pants: '#5a5260', shirt: '#e2d8c4', shirtD: '#bfb39a', shoe: '#4a4048'}});
      p.vif(t => { const o = Fi.at('hand'), g = N.at('hand'), d = N.at('fhand'), ke = e(t), ka = a(t); return G(enveloppe() + G(sou(60), 0, 20, 1.2), lerp(o[0], d[0], ke), lerp(o[1] - 20, d[1] - 14, ke) - 40 * sin(ke * PI), .27, lerp(8, -8, ke))
        + (t > T('L33%42') ? G(G(arbre({H: 190, feu: 1, peche: 1, lueur: .6, t, sw: 5}), 0, -58) + pot(0), lerp(o[0] - 10, g[0] - 14, ka), lerp(o[1] + 20, g[1] + 24, ka) - 70 * sin(ka * PI), min(1, pr(t, 'L33%42', 'L33%50') * 1.15) * 1.12, 3 * sin(t * 2.4)) : ''); });
      p.fixe(P('M-400,1235 Q300,1205 1600,1240 V2300 H-400 Z', '#6fbf4a', 7) + [[120, 0], [200, 1], [860, 0], [960, 1]].map(q => G(peche(), q[0], 1268 + q[1] * 6, .7, q[0])).join(''));
      p.vif(t => { const k = pr(t, 'L33%74', 'L33%84'); return k > 0 ? [[190, 690, 0], [420, 560, 2], [130, 900, 4], [640, 480, 1]].map(q => G(etincelle('#ffe27a'), q[0], q[1], k * (.6 + .4 * sin(t * 4 + q[2])), t * 40)).join('') : ''; });
      p.vif(t => { const k = rebond(pr(t, 'L33e+.35', 'L33e+.7')); return k > 0 ? G(Tx('FIN', 0, 0, 130, '#ffd23f', `stroke="${OL}" stroke-width="24" paint-order="stroke" stroke-linejoin="round"`), 700, 430, k, -4) : ''; });
    });
  }
  function E2(g, d, fill) { return FX.E('path', {d, fill}, g); }
};

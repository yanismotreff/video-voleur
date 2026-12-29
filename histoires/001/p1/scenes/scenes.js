// « Le coffre à dix euros », partie 1 : 46 phrases, un plan (ou deux) par phrase. Tout est calé sur la voix (L0, L1%40…).
window.buildEpisode = (world, S) => {
  const { T, clamp, eio, eout } = S, C = Commun(S);
  const { E, G, pa, li, el, re, tx, tf, vis, clip, lin, lerp, n1, OL, p01, so, si, chute, mel, plan, mot, Perso, RUES } = C;
  const P = Toon.P, sin = Math.sin, cos = Math.cos, abs = Math.abs, J = (...a) => Object.assign({}, ...a);
  const walk = (ph, a = 1) => Toon.cycle(ph, a, 'walk'), run = (ph, a = 1) => Toon.cycle(ph, a, 'run');
  const sc = {}; for (const [id, tr] of [['s1', 'cut'], ['s2', 'flash'], ['s3', 'zoom'], ['s4', 'whip'], ['s5', 'cut'], ['s6', 'whip'], ['s7', 'cut'], ['s8', 'zoom'], ['s9', 'flash'], ['s10', 'cut']]) { sc[id] = S.scene(world, id, tr); sc[id].div.style.overflow = sc[id].svg.style.overflow = 'visible'; }   // pas de bord nu pendant les secousses
  const L = n => `L${n}-0.07`;                        // coupe juste avant la phrase
  const halo = (svg, col, op = .8) => FX.rad(svg, [[0, col, op], [1, col, 0]]);
  const cone = (g, svg, x, y, x0, x1, y1, col, op = .5) => pa(g, `M${x - 20},${y} L${x + 20},${y} L${x1},${y1} L${x0},${y1}Z`, FX.lin(svg, [[0, col, op], [1, col, op * .25]]), 0);
  const brosse = g => { const r = G(g); li(r, 'M0,0 H120', OL, 20); li(r, 'M0,0 H120', '#3fc1c9', 10); re(r, -30, -22, 42, 20, '#fff', 5, 4); re(r, -32, -4, 46, 12, '#3fc1c9', 5, 5); return r; };
  const mousse = (g, grand) => { const r = G(g); (grand ? [[-20, 4, 15], [18, 6, 16], [0, 14, 18], [-8, 26, 13], [12, 28, 12], [30, -2, 10], [-32, -2, 9]] : [[2, 24, 9], [12, 27, 7], [-7, 26, 6]]).forEach(([x, y, a]) => el(r, x, y, a, a * .9, '#fff', 4)); return r; };
  const goutte = g => pa(g, 'M0,-26 Q20,2 14,14 Q0,30 -14,14 Q-20,2 0,-26Z', '#bfe7ff', 5);
  const liasse = g => { const r = G(g); re(r, -40, -22, 80, 44, '#7cc98a', 5, 4); re(r, -12, -22, 24, 44, '#fbf3e4', 4); return r; };

  // =========================================================== s1 : l'accroche
  plan(sc.s1, 's1', L(1), [[0, 540, 795, 1.12], [1, 520, 790, 1]], c => {
    const { W, svg } = c; C.salle(W, svg); FX.rays(W, 470, 800, 16, '#fff2b0', .16, 5);
    const y = new Perso(W, 'yanis'), table = re(W, -300, 1286, 1700, 1000, '#8a4f28', 9), bord = re(W, -300, 1286, 1700, 36, '#c98a4a', 8), cof = C.coffre(W), toile = li(W, '', '#fff', 3), ar = C.araignee(W), b = G(W); C.billet(b, 10, 250); C.poussiere(c, W, 20);
    c.on((t, k) => {
      const f = t < T('L0%62') ? 'gene' : 'gene';
      y.set({ turn: .5, face: f, look: t > T('L0%62') ? -.9 : sin(t * 2) * .4, looky: t > T('L0%62') ? 1 : .4, hd: 6, tor: 6, rouge: so(t, 'L0%60') * .7, fua: 30, ffa: 40 }, 0, 0, 1, 2.1, t, { tete: [390, 560 + sin(t * 3) * 5], n: [690, 700 + sin(t * 2.6) * 16] });
      const h = y.at('hand'); tf(b, h[0] + 90, h[1] - 40, 1, 1, -8 + sin(t * 3.4) * 5);
      cof.set(470, 1290, 1.45, { open: .72 + .28 * si(t, .1, 1) + .02 * sin(t * 8), roue: 40 * si(t, .1, 1) });
      const q = p01(t, 'L0%45', 'L0%92'), X = lerp(450, 250, q), Y = lerp(1180, 1080, q) - sin(q * 3.14) * 60; ar(X, Y, .75 + q * .75, -20 + sin(t * 9) * 8, t); toile.setAttribute('d', `M440,925 Q${n1(X + 40)},${n1(Y - 80)} ${n1(X)},${n1(Y)}`);
    });
    mot(c, 'CRIIIC !', 760, 450, 7, .12, 'L0%42', '#ff8a3d', 120);
  });

  plan(sc.s1, L(1), L(2), [[0, 540, 800, 1], [.3, 540, 820, 1.03], [1, 600, 780, 1.14]], c => {
    const { W, svg } = c; C.rue(W, svg, J(RUES.matin, { graine: 5 })); const or = G(W); FX.rays(or, 500, 980, 18, '#ffd23f', .5, 14); el(or, 500, 960, 620, 560, halo(svg, '#fff2a8', .95), 0);
    const co = new Perso(W, 'corvane'), y = new Perso(W, 'yanis', { ph: 2 }), m = C.mallette(W), lum = el(W, 520, 900, 420, 330, halo(svg, '#ffe27a', .55), 0), bi = [...Array(7)].map(() => { const g = G(W); C.billet(g, 100, 110); return g; });
    c.on((t, k) => {
      const o = so(t, 'L1+0.3', .22); vis(or, o > .02); or.style.opacity = o; lum.style.opacity = o;
      co.set({ turn: .4, face: o > .5 ? 'faux' : 'froid', tor: 8, hd: 4, look: .8 }, 0, 0, 1, 1.75, t, { tete: [235, 560], n: [400, 1130], f: [560, 1010 - o * 60] });
      y.set({ turn: .4, face: o > .5 ? 'stupeur' : 'neutre', open: .3 + .25 * sin(t * 5), tor: o > .5 ? -8 : 4, hd: o > .5 ? -8 : 4, looky: .7, look: .4, hand: 'open', fhand: 'open', sq: 1 + .06 * sin(clamp((t - T('L1+0.3')) / .4) * 3.14) }, 0, 0, -1, 1.95, t, { tete: [765, 590 - o * 20], n: [690, 850 - 40 * o + sin(t * 9) * 8 * o] });
      m.set(480, 1240, 1.55, sin(t * 30) * 2 * (o > 0 && o < 1 ? 1 : 0), o * 1);
      bi.forEach((g, i) => { const d = Math.max(0, t - T('L1+0.35') - i * .13); vis(g, d > 0); tf(g, 480 + (i - 3) * 55 + sin(d * 2 + i) * 70, 1090 - d * 330 + 60 * d * d, .8 + d * .1, undefined, d * 90 * (i % 2 ? 1 : -1)); });
    });
    mot(c, 'CLAC !', 330, 390, -8, 'L1+0.3', 'L1%48', '#ffd23f', 130); mot(c, 'TING !', 760, 380, 8, 'L1%62', L(2), '#3ccf6e', 120);
  });

  plan(sc.s1, L(2), 's1e', [[0, 520, 780, 1.05], [.7, 520, 760, 1.12], [1, 520, 740, 1.28]], c => {
    const { W, svg } = c; re(W, -500, -300, 2100, 2500, lin(svg, '#ff8a5a', '#ff5a5a', '#c42f55'), 0); FX.rays(W, 460, 760, 14, '#ffd23f', .3, -7); re(W, -500, 1230, 2100, 900, '#7a2440', 8);
    const co = new Perso(W, 'corvane', { ph: 1 }), cof = C.coffre(W), y = new Perso(W, 'yanis', { brasDevant: 1, sansGants: 1 });
    c.on(t => {
      const n = t > T('L2%22') ? 1 : 0, s = sin((t - T('L2%22')) * 11) * n;
      co.set({ turn: .45, face: t > T('L2%55') ? 'stupeur' : 'faux', jaw: so(t, 'L2%55', .25) * .8, open: .2 + so(t, 'L2%55', .25) * .75, tor: -4, look: .5 }, 0, 0, -1, 1.45, t, { tete: [815, 560 + sin(t * 3) * 4], n: [850, 960] });
      cof.set(330, 1290, 1.75, { open: 0, roue: t * 20 });
      y.set({ turn: 1, face: n ? 'decide' : 'neutre', bouche: n ? 'moue' : undefined, look: -s * .8, hd: s * 9, tor: s * 2 }, 0, 0, 1, 2.25, t, { tete: [430 + s * 16, 640], n: [520, 985], f: [345, 1015] });
    });
    mot(c, 'NON !', 690, 1160, -8, 'L2%78', 's1e', '#ffd23f', 200);
  });

  // =========================================================== s2 : la salle des ventes
  plan(sc.s2, 's2', L(4), [[0, 540, 800, .98], [1, 560, 740, 1.24]], c => {
    const { W, svg } = c; C.salle(W, svg, { y: 960 }); cone(W, svg, 200, 200, -60, 330, 1300, '#fff2b0', .35); cone(W, svg, 880, 200, 760, 1200, 1300, '#fff2b0', .35);
    const lu = C.lustre(W); re(W, 130, 960, 820, 130, '#9c5f2c', 8); re(W, 100, 940, 880, 36, '#c98a4a', 8, 6); li(W, 'M300,980 V1084 M480,980 V1084 M660,980 V1084 M830,980 V1084', '#6b3f22', 5);
    // lots en vente
    pa(W, 'M212,936 q-34,-50 0,-90 q-10,-26 6,-40 h34 q16,14 6,40 q34,40 0,90Z', '#4fb3ff', 6); li(W, 'M206,890 q28,18 58,0', '#fff', 7); const cof = C.coffre(W); re(W, 806, 720, 90, 216, '#6d3f22', 7, 10); el(W, 851, 770, 32, 32, '#fbf3e4', 6); const aig = li(W, '', OL, 5), pend = G(W); li(pend, 'M0,0 V70', '#ffd23f', 6); el(pend, 0, 76, 14, 14, '#ffd23f', 5);
    const pr = new Perso(W, 'priseur'); pa(W, 'M560,944 V800 H740 V944Z', '#8a4f28', 8); re(W, 540, 782, 220, 28, '#c98a4a', 7, 6); re(W, 585, 830, 130, 80, '#a3642f', 5, 6);
    const ma = G(W); li(ma, 'M0,0 V-70', OL, 20); li(ma, 'M0,0 V-70', '#c08a4a', 10); re(ma, -46, -106, 92, 46, '#a3602c', 7, 8);
    const ch = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) ch.push(C.chaise(W, 90 + i * 180 + r * 60 - 40, 1190 + r * 130, 1.05 + r * .25, 0, r ? '#a83a42' : '#8c2f36'));
    const tetes = [[150, 1010, '#5a3822'], [690, 1020, '#c9a23c'], [880, 1010, '#3b3448']].map(([x, y2, col], i) => { const g = G(W); pa(g, 'M-56,90 Q-56,30 0,30 Q56,30 56,90Z', ['#3a8a7a', '#c9708e', '#4f73c9'][i], 6); el(g, 0, 0, 40, 44, col, 6); return [g, x, y2]; }); tetes.forEach(([g]) => W.insertBefore(g, ch[6])); C.poussiere(c, W, 40);
    c.on(t => {
      tf(lu, 400, 420, 1.1, 1.1, 7 + sin(t * 1.8) * 5); tf(pend, 851, 830, 1, 1, sin(t * 4) * 16); aig.setAttribute('d', 'M851,770 V748 M851,770 L866,776'); cof.set(400, 942, .72, {});
      const coups = ['L3%30', 'L3%62'], z = coups.reduce((a, q) => { const d = t - T(q); return d < -.4 || d > .45 ? a : d < 0 ? Math.min(a, 1 + 0 * d) : Math.min(a, d < .08 ? 0 : (d - .08) / .37); }, 1);
      pr.set({ turn: 1, face: 'ravi', tor: 0, hd: -(1 - z) * 6 }, 0, 0, 1, .98, t, { tete: [670, 610 + (1 - z) * 10], n: [lerp(545, 520, z), lerp(745, 570, z), 1], f: [745, 780] }); const h = pr.at('hand'); tf(ma, h[0], h[1], .9, .9, lerp(-78, 14, z)); tetes.forEach(([g, x, y2], i) => tf(g, x, y2 + sin(t * 3 + i) * 5, 1, 1, sin(t * 1.7 + i * 2) * 5));
    });
    mot(c, 'TOC !', 300, 660, -9, 'L3%30+0.06', 'L3%60', '#ff8a3d', 120); mot(c, 'TOC !', 850, 480, 8, 'L3%62+0.06', L(4), '#ffd23f', 130);
  });

  plan(sc.s2, L(4), L(5), [[0, 540, 800, 1], [.3, 540, 800, 1.02], [.75, 660, 890, 1.9], [1, 665, 885, 2.05]], c => {
    const { W, svg } = c; C.rue(W, svg, J(RUES.nuit, { graine: 9, astre: [180, 480, 62, 62, '#f7f0c8'] })); FX.streetlight(W, 870, 1160, 760, '#ffd27a', svg);
    const cam = C.camion(W, svg, { vitre: '#e2a24a' }); cam.set(420, 1240, 1.08, 1);
    const f = cam.fen; const bg = G(f); re(bg, 170, -360, 250, 150, '#f0b458', 0); f.insertBefore(bg, f.firstChild); re(f, 176, -262, 190, 40, '#c8955a', 5); li(f, 'M190,-250 h40', '#8a5f34', 4); const d = G(f), y = new Perso(d, 'yanis', { ph: 0, sansGants: 1 }), cou = pa(f, '', '#7a5fa8', 6), cl = li(f, '', '#ffd23f', 5, { 'stroke-dasharray': '10 9' });
    const zz = [0, 1, 2].map(() => tx(W, 'Z', 0, 0, 60, '#fff')); const pl = G(c.top); FX.rain(pl, L(4), L(5), 120, 'rgba(190,215,255,.55)', 5);
    c.on(t => {
      y.set({ turn: .5, face: 'dort', hd: 10, fige: 1, teint: 0 }, 0, 0, 1, .52, t, { tete: [240, -285 + sin(t * 2.4) * 2] }); d.setAttribute('transform', 'rotate(-34 240 -285)');
      const b = sin(t * 2.4) * 5; cou.setAttribute('d', `M224,-215 Q236,-262 272,${-288 + b} Q330,${-318 + b} 372,-215Z`); cl.setAttribute('d', `M244,-226 Q260,-262 286,${-272 + b} Q326,${-290 + b} 352,-226`);
      zz.forEach((e, i) => { const q = ((t * .6 + i / 3) % 1); tf(e, 700 + q * 90 + sin(q * 9) * 12, 850 - q * 190, .3 + q * .8, undefined, 12); e.style.opacity = sin(q * 3.14); });
    });
    mot(c, 'PLIC PLOC', 300, 420, -6, 'L4%6', 'L4%36', '#4fb3ff', 100);
  });

  plan(sc.s2, L(5), L(6), [[0, 540, 800, 1], [.5, 540, 795, 1.05], [1, 540, 790, 1.1]], c => {
    const { W, svg } = c; re(W, -300, -300, 1700, 2500, lin(svg, '#2f9e8f', '#7fd0b0', '#2f8a80'), 0); el(W, 540, 800, 900, 900, FX.dots(svg, '#1f7a70', 40, 9, .5), 0);
    const y = new Perso(W, 'yanis', { sansGants: 1, brasDevant: 1 }), poc = [-1, 1].map(() => { const g = G(W); pa(g, 'M-34,-10 Q0,-22 34,-10 Q48,60 22,112 Q0,128 -22,112 Q-48,60 -34,-10Z', '#fbf3e4', 7); li(g, 'M-20,8 Q-26,60 -10,100 M10,0 Q18,50 8,104', '#cbbf9f', 5); return g; });
    const bt = G(W); el(bt, 0, 0, 30, 30, '#e8343d', 7); for (const [a, b] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) el(bt, a, b, 4, 4, OL, 0); const mo = C.mouche(W);
    c.on(t => {
      const o = so(t, 'L5+0.25', .3), w = sin(t * 8) * 6 * o; y.m.nArm.g.parentNode;
      y.set({ turn: 1, face: 'triste', hd: 10, tor: 1, looky: .9, look: sin(t * 2.2) * .6, bouche: t > T('L5%55') ? 'gene' : undefined, sq: 1 }, 0, 0, 1, 2.25, t, { tete: [540, 580], n: [540 - 150 - o * 90, 1130 - o * 20 + w], f: [540 + 150 + o * 90, 1130 - o * 20 - w] });
      poc.forEach((g, i) => { const s = i ? 1 : -1; tf(g, 540 + s * (150 + o * 25), 1110, .5 + .6 * o, .2 + .95 * o, -s * (o * 42) + w * .6); });
      const d = t - T('L5%30'), f = Math.min(1, d / .42), yb = 1160 + (1262 - 1160) * f * f - (d > .42 ? abs(sin((d - .42) * 9)) * 60 * Math.max(0, 1 - (d - .42) * 1.4) : 0); vis(bt, d > 0); tf(bt, 330 - Math.max(0, d - .1) * 60 + Math.max(0, d - .42) * 340, yb, 1, 1, d * 420);
      const q = p01(t, 'L5%42', L(6)); mo(760 + sin(q * 12) * 90 + q * 60, 1130 - q * 640 + cos(q * 17) * 50, 2, t);
    });
    mot(c, 'BZZZ…', 800, 430, 8, 'L5%60', L(6), '#a46fc0', 100);
  });

  plan(sc.s2, L(6), 'L6%62', [[0, 540, 800, 1], [1, 540, 900, 1.3]], c => {
    const { W, svg } = c; re(W, -400, -300, 1900, 2500, lin(svg, '#1c1230', '#3a2450', '#1c1230'), 0); pa(W, 'M-300,-200 H200 Q130,500 170,1120 H-300Z', '#8c2440', 8); pa(W, 'M1400,-200 H880 Q950,500 910,1120 H1400Z', '#8c2440', 8); li(W, 'M20,-200 Q-10,500 30,1110 M110,-200 Q70,500 100,1110 M980,-200 Q1030,500 990,1110 M1060,-200 Q1100,500 1070,1110', '#5e152c', 9);
    re(W, -300, 1110, 1700, 1000, '#7d4a28', 9); re(W, -300, 1110, 1700, 34, '#c98a4a', 8); li(W, 'M100,1150 L-60,1900 M400,1150 L340,1900 M680,1150 L740,1900 M980,1150 L1140,1900', '#5a3218', 6); cone(W, svg, 540, 180, 150, 930, 1230, '#fff2b0', .6); el(W, 540, 1210, 400, 60, '#fff2b0', 0, { opacity: .5 });
    const cof = C.coffre(W); C.poussiere(c, W, 30); const et = [0, 1, 2].map(() => tx(W, '✶', 0, 0, 70, '#ffd23f', { 'font-family': 'sans-serif' }));
    c.on(t => { cof.set(530, 1220, 1.95, { open: si(t, 'L6%42', .55), roue: sin(t * 3) * 30, rot: sin((t - T('L6%22')) * 40) * 2 * Math.max(0, 1 - abs(t - T('L6%22') - .1) * 5) }); et.forEach((e, i) => { const a = t * 3 + i * 2.1; tf(e, 270 + cos(a) * 110, 640 + sin(a) * 26, .8 + .2 * sin(a)); vis(e, t > T('L6%22')); }); });
    mot(c, 'BONG !', 300, 470, -8, 'L6%22', 'L6%44', '#ff8a3d', 120);
  });
  // vu de l'intérieur du coffre
  plan(sc.s2, 'L6%62', L(7), [[0, 540, 780, .96], [1, 540, 760, 1.12]], c => {
    const { W, svg } = c; re(W, -600, -500, 2300, 2900, '#171020', 0); pa(W, 'M-200,0 L190,370 V1190 L-200,1700Z', '#2b2036', 8); pa(W, 'M1280,0 L890,370 V1190 L1280,1700Z', '#241a2e', 8); pa(W, 'M-200,0 L190,370 H890 L1280,0Z', '#1e1628', 8); pa(W, 'M-200,1700 L190,1190 H890 L1280,1700Z', '#3a2c40', 8);
    const cl = G(W, { 'clip-path': clip(svg, 'M190,370 H890 V1190 H190Z') }); re(cl, 100, 300, 900, 1000, lin(svg, '#fff2b0', '#f0b458'), 0); FX.rays(cl, 540, 760, 14, '#fff', .35, 6); const y = new Perso(cl, 'yanis'); re(W, 190, 370, 700, 820, 'none', 0, 4, { stroke: '#c8642a', 'stroke-width': 26 }); li(W, 'M190,370 L20,250 M190,470 Q100,440 90,310 M190,570 Q60,500 50,290', '#cfc6d6', 4); const ar = C.araignee(W); const P0 = T('L6%84');
    c.on(t => {
      const e = so(t, 'L6%62', .3), pre = p01(t, 'L6%70', 'L6%84'), at = t > P0; y.set({ turn: .85, face: at ? 'cri' : pre > .1 ? 'effort' : 'choc', look: at ? 0 : sin(t * 6), open: 1, hd: at ? 16 : -pre * 14, rouge: pre }, 0, 0, 1, 3 + (at ? .25 : 0), t, { tete: [540, 1050 - e * 290 + (at ? 30 : 0)] }); ar(250, 420 + sin(t * 3) * 30 + (at ? 90 : 0), 1, sin(t * 2) * 12, t);
    });
    C.nuage(c, W, 540, 1190, 'L6%84', '#e3c79a', 1.7, .75, 9); mot(c, 'ATCHOUM !', 510, 1215, -4, 'L6%84', L(7), '#ff8a3d', 115);
  });

  plan(sc.s2, L(7), L(8), [[0, 540, 780, 1], [1, 540, 760, 1.14]], c => {
    const { W, svg } = c; re(W, -400, -300, 1900, 2500, lin(svg, '#e8a23c', '#f2c25a', '#b5622a'), 0); FX.rays(W, 540, 700, 18, '#fff2b0', .4, 9);
    const D = [['#e3b48c', '#b98560', '#3a8a7a', '#5a3822', 'court', 190, 620], ['#8a5a3c', '#6a3f28', '#c9708e', '#1c1412', 'chignon', 450, 560], ['#f1cdb0', '#c99a7c', '#4f73c9', '#3b3448', 'chapeau', 720, 590], ['#f1cdb0', '#c99a7c', '#8a5aa8', '#d9a23c', 'long', 900, 760], ['#6a4630', '#4c2f1e', '#e8c23c', '#1c1412', 'court', 320, 820], ['#e3b48c', '#b98560', '#c43c4f', '#a3461e', 'long', 600, 800]];
    const X = D.map((d, i) => [new Perso(W, 'badaud', { peau: d[0], peauD: d[1], haut: d[2], hautD: d[2], cheveux: d[3], coupe: d[4], graine: i * 1.3, brasDevant: 1 }), d]); re(W, -300, 1130, 1700, 1100, '#6d3f22', 8); re(W, -300, 1130, 1700, 60, '#a3642f', 8); const y = new Perso(W, 'yanis', { dos: 1 });
    c.on(t => { X.forEach(([p, d], i) => { const b = abs(sin(t * 9 + i * 1.3)); p.set({ turn: .5, face: 'rire', tor: 6 + b * 12, hd: -10 + b * 14, index: 1 }, 0, 0, i % 3 === 2 ? -1 : 1, 1.3, t, { tete: [d[5], d[6] - b * 28], n: [d[5] + (i % 3 === 2 ? -170 : 170), d[6] + 215 + b * 16] }); }); y.set({ turn: .9, hd: 14, tor: 2, sq: .97 }, 0, 0, 1, 2.3, t, { tete: [760, 1060 + sin(t * 3) * 6] }); });
    mot(c, 'HA HA !', 270, 400, -8, L(7), L(8), '#ff5a5a', 85); mot(c, 'HI HI !', 760, 385, 7, 'L7%35', L(8), '#3ccf6e', 80);
  });

  plan(sc.s2, L(8), 's2e', [[0, 540, 800, 1], [.42, 540, 790, 1.03], [.55, 540, 780, 1.08], [1, 530, 800, 1.01]], c => {
    const { W, svg } = c; re(W, -400, -300, 1900, 1500, '#a8683a', 0); for (let i = 0; i < 9; i++) { re(W, -400, -200 + i * 150, 1900, 150, i % 2 ? '#a8683a' : '#b5743f', 7); li(W, `M${100 + (i * 317) % 800},${-130 + i * 150} q70,-26 150,0 M${-60 + (i * 211) % 700},${-90 + i * 150} h120`, '#7d4a28', 6); } re(W, -400, 1200, 1900, 900, '#6b3f22', 8);
    const y = new Perso(W, 'yanis'), b = G(W); C.billet(b, 10, 300); const pr = new Perso(W, 'priseur'), pu = G(W); el(pu, 0, 0, 24, 24, '#e8343d', 6); el(pu, -6, -7, 7, 6, '#ff9a90', 0);
    c.on(t => {
      const q = t - T('L8%40'), fix = q > 0; y.set({ turn: .4, face: 'vexe', hd: 6, tor: 6, rouge: so(t, 'L8%50') * .8, look: .3, looky: -.5 }, 850, 1330, -1, 1.45, t, { n: [780, 1010], f: [860, 1000] });
      const a = si(t, 'L8%22', .5), ap = si(t, 'L8%60', .4); tf(b, 590, 730, .92, .92, fix ? 4 + sin(q * 14) * 6 * Math.exp(-q * 2) : 4 + sin(t * 5) * 3);
      pr.set({ turn: .45, face: ap > .5 ? 'rire' : 'faux', tor: 4 + (ap > .5 ? abs(sin(t * 9)) * 8 : 0), hd: ap > .5 ? -12 : -4, rouge: .3, fhand: 'open' }, 0, 0, 1, 1.75, t, { tete: [270, 600 - (ap > .5 ? abs(sin(t * 9)) * 16 : 0)], n: ap > .02 ? [lerp(570, 370, ap), lerp(660, 1010, ap)] : [lerp(470, 570, a) - (q > -.12 && q < 0 ? 40 : 0), lerp(860, 660, a)], f: [480, lerp(800, 860, ap)] });
      const h = pr.at('hand'); tf(pu, fix ? 594 : h[0] + 24, fix ? 672 : h[1] - 8, fix && q < .15 ? 1.4 : 1);
    });
    mot(c, 'TOC !', 560, 430, 7, 'L8%40', 'L8%64', '#ffd23f', 110); mot(c, 'HÉ HÉ HÉ', 540, 400, -6, 'L8%66', 's2e', '#ff8a3d', 100);
  });

  // =========================================================== s3 : Anselme
  const marches = (W, svg) => { C.rue(W, svg, J(RUES.soir, { graine: 12, y: 1010, astre: [820, 560, 110, 110, '#fff0a0'] })); re(W, -300, 240, 560, 760, '#8a4a34', 9); re(W, 60, 560, 150, 440, '#5a2a34', 8, 6); for (let i = 0; i < 3; i++) { re(W, -300, 1000 + i * 90, 1700, 92, ['#d9905a', '#c47a48', '#a8623a'][i], 8); re(W, -300, 1000 + i * 90, 1700, 18, '#f0b070', 5); } };
  plan(sc.s3, 's3', L(10), [[0, 540, 800, .98], [.45, 540, 800, 1.05], [1, 580, 790, 1.18]], c => {
    const { W, svg } = c; marches(W, svg); const a = new Perso(W, 'anselme'), bal = C.balai(W), y = new Perso(W, 'yanis'), s0 = G(W), s1 = G(W), s2 = G(W), pap = G(W); C.sandwich(s0, 1.9); C.sandwich(s1, 1.15); C.sandwich(s2, .75); pa(pap, 'M-90,10 L-60,-14 L-20,8 L30,-12 L84,8 L70,40 L-70,44Z', '#fbf3e4', 5);
    c.on(t => {
      const cp = t > T('L9%26'), of = si(t, 'L9%36', .7), pr = si(t, 'L9%60', .4), m1 = [lerp(420, 545, of), lerp(860, 830, of) + sin(t * 3) * 4];
      if (pr > 0) { m1[0] = lerp(545, 650, pr); m1[1] = lerp(830, 850, pr); }
      y.set(J(P.sit, { turn: .4, face: pr > .5 ? 'ravi' : cp ? 'content' : 'effort', look: .6, hd: 2, tor: 6 + of * 8 }), 0, 0, 1, 1.55, t, { hanche: [240, 1010], n: [lerp(m1[0] - 40, 400, pr), lerp(m1[1] + 16, 900, pr)], f: [cp ? 400 : 470, cp ? 930 : 870] });
      a.set(J(P.sit, { turn: .4, tor: 20, hd: -14, face: pr > .3 ? 'content' : of > .3 ? 'choc' : 'triste', look: .5, looky: .3 }), 0, 0, -1, 1.65, t, { hanche: [850, 1010], n: [lerp(760, 668, Math.max(of * .7, pr)), lerp(900, 866, of)], f: [740, 880] });
      vis(s0, !cp); vis(s1, cp); vis(s2, cp); const vb = sin(t * 30) * 3; tf(s0, 440, 850, 1, 1, vb); tf(s1, m1[0] + 10, m1[1], 1, 1, -6); tf(s2, 415, 925, 1, 1, 10); tf(pap, 430, 1000, 1, 1 + .06 * sin(t * 22) * (1 - of), 3); tf(bal, 985, 1010, 1.25, 1.25, 7);
    });
    C.eclats(c, W, 440, 830, 'L9%26', ['#eab05f', '#59b84e', '#ef6a5a'], 12, 320, 5, .6); mot(c, 'CRAC !', 460, 640, -7, 'L9%26', 'L9%44', '#59b84e', 110); mot(c, 'MIAM !', 800, 420, 7, 'L9%72', L(10), '#ffd23f', 130);
  });

  plan(sc.s3, L(10), L(11), [[0, 520, 790, 1], [.4, 520, 830, 1.06], [1, 550, 840, 1.1]], c => {
    const { W, svg } = c; re(W, -300, -300, 1700, 1700, lin(svg, '#7a3450', '#d9663c', '#f5a850'), 0); el(W, 800, 560, 300, 300, halo(svg, '#fff0a0', .9), 0); for (let i = 0; i < 2; i++) { re(W, -300, 1010 + i * 250, 1700, 252 + i * 900, ['#c47a48', '#8f5030'][i], 9); re(W, -300, 1010 + i * 250, 1700, 24, '#f0b070', 6); }
    const a = new Perso(W, 'anselme'), poc = G(W); pa(poc, 'M-62,-14 L64,-20 L58,104 Q0,120 -56,104Z', '#a9b2bd', 8); li(poc, 'M-46,8 L48,4', '#5f6774', 5, { 'stroke-dasharray': '12 10' }); el(poc, 0, -16, 58, 12, '#3f4650', 6); const mi = [...Array(12)].map((_, i) => el(W, 0, 0, 7 + i % 3 * 2, 6 + i % 2 * 2, i % 2 ? '#eab05f' : '#d99545', 4)); const pg = C.pigeon(W), p2 = C.pigeon(W);
    c.on(t => {
      const u = (t - T(L(10))) % 1.1 / 1.1, hx = 440 + sin(u * 6.28) * 14, hy = 850 - abs(sin(u * 3.14)) * 40; tf(poc, 400, 950, 1, 1, 3);
      a.set(J(P.sit, { turn: .4, tor: 22, hd: 2, face: 'content', look: .3, looky: 1 }), 0, 0, 1, 2, t, { hanche: [310, 1010], n: [hx, hy], f: [hx + 60, hy + 10] });
      mi.forEach((e, i) => { const q = ((t * 1.5 + i / 12) % 1); tf(e, hx + 10 + sin(i * 9) * 26 * (1 - q * .4), hy + 34 + q * q * 60); e.style.opacity = q < .9 ? 1 : 0; });
      const ap = p01(t, 'L10%30', 'L10%60'), jo = t > T('L10%78'); pg.set(lerp(1080, 800, ap), 1262, 1.75, -1, t, { face: jo ? 'joie' : 'envie', pas: ap > 0 && ap < 1, hd: 14, bec: jo ? abs(sin(t * 14)) : undefined, aile: jo ? 1 : 0 }); p2.set(965, 1012, .75, -1, t + 1.3, { bas: 40 * Math.max(0, sin(t * 4)), av: 10 });
    });
    mot(c, 'ROUCOU !', 770, 430, 6, 'L10%50', L(11), '#7fb4ff', 88);
  });

  const ruelle = (W, svg, o = {}) => { re(W, -400, -400, 1900, 1600, lin(svg, ...(o.ciel || ['#4a2456', '#c9523c', '#f5a24a'])), 0); el(W, 540, 860, 330, 330, halo(svg, '#fff0b0', .9), 0); pa(W, 'M-400,-400 H200 L400,900 V1010 L-400,1240Z', '#6d3540', 9); pa(W, 'M1500,-400 H880 L680,900 V1010 L1500,1240Z', '#582a3a', 9); li(W, 'M-100,-100 L330,640 M-200,420 L360,800 M1200,-100 L750,640 M1300,420 L720,800', '#4a2030', 7); for (const [x, y, s] of [[60, 560, 1], [250, 690, .6], [960, 560, 1], [800, 690, .6]]) { re(W, x - 40 * s, y - 80 * s, 80 * s, 150 * s, '#ffcf6a', 7); li(W, `M${x},${y - 80 * s} v${150 * s}`, OL, 5); } pa(W, 'M400,1010 H680 L1500,1260 V2300 H-400 V1260Z', lin(svg, '#d98048', '#6d3428'), 9); li(W, 'M480,1010 L200,1900 M600,1010 L880,1900 M340,1060 H760 M200,1140 H900 M0,1250 H1080', '#8a4630', 5); };
  plan(sc.s3, L(11), L(12), [[0, 500, 800, 1], [.42, 500, 800, 1.02], [.58, 560, 780, 1.1], [1, 540, 800, 1.02]], c => {
    const { W, svg } = c; ruelle(W, svg); const d = C.diable(W), y = new Perso(W, 'yanis'), a = new Perso(W, 'anselme'), bal = C.balai(W); const F = T('L11%62');
    c.on(t => {
      d.set(330, 1270, 1.02, 0, 0, { roue: t * 25 }); y.set({ turn: .4, face: t > T('L11%66') ? 'doute' : 'ravi', look: .5 }, 175, 1290, 1, 1.4, t, { f: [d.poignee[0] + 20, d.poignee[1] + 10], n: [430 + sin(t * 6) * 10, 800] });
      const ch = t > T('L11%46'); a.set({ turn: .4, tor: ch ? 6 : 22, hd: ch ? -6 : -12, face: ch ? 'stupeur' : 'content', open: .3, teint: so(t, 'L11%50', .8) * .5, vib: ch ? 1.2 : 0, hand: 'open', nth: 6, nsh: -10, look: .6 }, 830, 1290, -1, 1.62 + (ch ? .05 * Math.exp(-(t - T('L11%46')) * 5) : 0), t, { n: ch ? [740, 900] : [690, 880], f: [760, 960] });
      const f = t - F, an = f < 0 ? 4 + sin(t * 2) * 2 : Math.min(88, 4 + f * f * 420) - (f > .45 ? abs(sin((f - .45) * 14)) * 9 * Math.max(0, 1 - (f - .45) * 3) : 0); tf(bal, 655 - Math.max(0, an - 4) * .1, 1270 - 10 * (an > 50 ? 1 : 0), 1.45, 1.45, 0); bal.setAttribute('transform', `translate(655,1280) rotate(${n1(-an)}) scale(1.45) translate(0,-218)`);
    });
    mot(c, '!!', 890, 400, 8, 'L11%46', 'L11%72', '#ff5a5a', 90); mot(c, 'CLAC !', 480, 410, -8, 'L11%62+0.42', L(12), '#ffd23f', 105);
  });

  plan(sc.s3, L(12), 'L12%36', [[0, 540, 780, 1], [1, 540, 760, 1.12]], c => {
    const { W, svg } = c; re(W, -300, -300, 1700, 2500, lin(svg, '#3a5a8a', '#7fa8c8', '#3a5a8a'), 0); FX.speed(W, 540, 720, 420, 1500, 40, '#dff0ff', L(12), 'L12%36', 34); const a = new Perso(W, 'anselme'), g = [goutte(W), goutte(W)];
    c.on(t => { a.set({ turn: .8, face: 'peur', teint: so(t, L(12), .5), vib: 2, tor: 6 }, 0, 0, -1, 4, t, { tete: [540, 760] }); g.forEach((e, i) => { const q = (t * 1.3 + i * .5) % 1; tf(e, i ? 790 : 290, 560 + q * 260, 1.3); e.style.opacity = 1 - q; }); });
  });
  plan(sc.s3, 'L12%36', 's3e', [[0, 540, 800, 1.02], [1, 540, 780, 1.1]], c => {
    const { W, svg } = c; ruelle(W, svg, { ciel: ['#2a1c4a', '#8a3a4c', '#e8803c'] }); const om = pa(W, '', '#2a1230', 0, { opacity: .55 }), a = new Perso(W, 'anselme', { dos: 1 }), y = new Perso(W, 'yanis'), s = G(W); C.sandwich(s, .8);
    c.on((t, k) => { const X = 600 + sin(k * 3) * 14, Y = lerp(1190, 1060, k), z = lerp(1.15, .62, k); om.setAttribute('d', `M${X - 40 * z},${Y} L${X + 40 * z},${Y} L${X + 330},1900 L${X - 60},1900Z`); a.set(J(walk(t * 13), { turn: .9, tor: 12, hd: 16 }), X, Y, 1, z, t, { n: [X - 10, Y - 330 * z], f: [X + 20, Y - 325 * z] }); y.set({ turn: .4, face: 'triste', tor: 4, look: .5, looky: -.2 }, 0, 0, 1, 1.9, t, { tete: [225, 690], n: [370, 960] }); const h = y.at('hand'); tf(s, h[0] + 26, h[1] - 20, 1.3, 1.3, -14); });
    mot(c, 'TAP TAP TAP', 700, 440, 5, 'L12%44', 's3e', '#ff8a3d', 90, false);
  });

  // =========================================================== s4 : un million
  plan(sc.s4, 's4', L(14), [[0, 480, 820, .95], [.4, 480, 860, 1], [1, 600, 900, 1.16]], c => {
    const { W, svg } = c; C.rue(W, svg, J(RUES.matin, { graine: 21, y: 1010, astre: [250, 520, 90, 90, '#fff6c8'] })); const ca = C.camion(W, svg), v = C.voiture(W), tr = li(W, '', '#2a2333', 14, { opacity: .6 }), B = T('L13%46'), fum = G(W); let vx;
    c.on(t => {
      const k = clamp((t - T('s4') - .05) / (B - T('s4'))), q = 1 - Math.pow(1 - k, 2.4), X = lerp(-420, 560, q); v.set(X, 1230, 1.12, X * .9, t > B - .5 && t < B + .1 ? 2.2 : 1.6 * Math.exp(-Math.max(0, t - B) * 6) * cos((t - B) * 16)); ca.set(850, 1240 + (t > B ? 6 * Math.exp(-(t - B) * 4) * sin((t - B) * 30) : 0), .62, -1, 0, t); const p = clamp((t - B + .7) / .7); tr.setAttribute('d', p > 0 ? `M${X - 330 - 420 * p},1236 H${X - 330}` : 'M0,0');
    });
    C.nuage(c, W, 330, 1230, 'L13%42', '#f2eee6', 1.3, 1, 8); mot(c, 'SCRIIIII !', 420, 460, -6, 'L13%16', 'L13%58', '#ff5a5a', 140); mot(c, 'TUT ?', 850, 640, 7, 'L13%72', L(14), '#ffd23f', 90);
  });

  plan(sc.s4, L(14), L(15), [[0, 540, 940, 1.08, 3], [1, 540, 790, 1, -3]], c => {
    const { W, svg } = c; re(W, -500, -500, 2100, 2700, lin(svg, '#4f9fd0', '#a9dcee', '#ffe9c2'), 0); for (const [d, col] of [['M-500,1300 L-300,-500 H-20 L170,1300Z', '#c98a70'], ['M1600,1300 L1400,-500 H1080 L900,1300Z', '#8fb59c'], ['M-500,1300 L-200,60 L-20,60 L60,1300Z', '#e0ab6a']]) pa(W, d, col, 9); for (let i = 0; i < 4; i++) { pa(W, `M${-60 + i * 22},${200 + i * 260} l62,0 l14,150 l-66,0Z`, '#5d8198', 7); pa(W, `M${1090 - i * 26},${200 + i * 260} l-62,0 l-14,150 l66,0Z`, '#5d8198', 7); }
    pa(W, 'M-500,1240 H1600 V2200 H-500Z', '#6d6a7c', 9); const co = new Perso(W, 'corvane'), m = C.mallette(W, true), po = G(W); pa(po, 'M-500,860 H150 Q230,870 236,960 V1500 H-500Z', '#1f1928', 9); pa(po, 'M-500,500 L40,500 Q120,520 150,860 H-500Z', '#4d5a78', 9); li(po, 'M-60,560 L30,800 M-120,560 L-20,810', '#93a3c6', 12); re(po, 80, 930, 100, 26, '#c9ccd2', 6, 10); const ec = G(W); pa(ec, 'M0,-60 L12,-12 L60,0 L12,12 L0,60 L-12,12 L-60,0 L-12,-12Z', '#fff6c8', 5);
    c.on((t, k) => { const s = si(t, L(14), .8), w = p01(t, 'L14%45', 'L14%95'); tf(po, lerp(60, -70, si(t, 'L14%30', .6)), 0); const X = lerp(420, 570, s), pd = w > 0 && w < 1 ? walk(w * 9.4, .8) : {}; co.set(J(pd, { turn: .5, face: t > T('L14%70') ? 'faux' : 'froid', hd: -8, tor: -4, look: .3 }), X, lerp(1560, 1330, s) + w * 20, 1, 1.42 + w * .08, t, { f: [X + 175, 900 + sin(w * 12) * 14], n: t > T('L14%55') ? [X - 10, 720] : [X - 130, 930] }); const h = co.at('fhand'); m.set(h[0] + 6, h[1] + 226, 1.1, sin(t * 6) * 4 * (w > 0 && w < 1 ? 1 : .4)); const b = co.at('hand'), q = p01(t, 'L14%62', 'L14%92'); tf(ec, b[0], b[1], sin(q * 3.14) * 1.3, undefined, q * 120); vis(ec, q > 0 && q < 1); });
    mot(c, 'CLONC !', 260, 420, -8, 'L14%6', 'L14%34', '#4fb3ff', 120); mot(c, 'TING !', 230, 470, 6, 'L14%64', L(15), '#ffd23f', 90);
  });

  // flanc du camion vu de près, avec la fenêtre de la portière
  const portiere = (W, svg, x, y, w, h) => { re(W, -600, -400, 2300, 2700, C.JAUNE, 0); li(W, `M-600,${y + h + 120} H1700`, C.JAUNE2, 12); li(W, `M${x - 60},-400 V2000 M${x + w + 60},-400 V2000`, C.JAUNE2, 9); li(W, `M${x + 20},${y + h + 300} q60,30 120,4 M${x + w + 120},300 q40,30 90,0`, '#a8842c', 8); const f = G(W, { 'clip-path': clip(svg, `M${x},${y} h${w} v${h} h${-w}Z`) }); re(f, x, y, w, h, lin(svg, '#3a2c4a', '#5a4668'), 0); return { f, cadre: () => { re(W, x, y, w, h, 'none', 0, 26, { stroke: OL, 'stroke-width': 34 }); re(W, x, y, w, h, 'none', 0, 26, { stroke: '#4a4055', 'stroke-width': 18 }); } }; };
  plan(sc.s4, L(15), L(16), [[0, 520, 800, 1], [.5, 520, 810, 1.06], [1, 580, 830, 1.2]], c => {
    const { W, svg } = c; const p = portiere(W, svg, 90, 390, 450, 560), y = new Perso(p.f, 'yanis', { sansGants: 1 }); p.cadre(); const br = brosse(p.f), co = new Perso(W, 'corvane'), m = C.mallette(W), lu = el(W, 520, 940, 300, 240, halo(svg, '#fff2a8', .8), 0), bi = [0, 1, 2].map(() => { const g = G(W); C.billet(g, 100, 130); return g; }); W.insertBefore(lu, m.g); bi.forEach(g => W.insertBefore(g, m.g));
    c.on(t => { const o = so(t, 'L15%38', .35); co.set({ turn: .4, tor: 20, hd: -8, face: 'faux', parle: t < T('L15e') ? 1 : 0, look: .7 }, 0, 0, -1, 1.75, t, { tete: [765, 600 + sin(t * 2) * 6], n: [640, 1130], f: [500, 1130] }); y.set({ turn: .45, face: o > .3 ? 'choc' : 'doute', look: .5, looky: o > .3 ? 1 : 0, tor: 8 }, 0, 0, 1, 1.9, t, { tete: [280, 650 + (o > .3 ? -8 : 0)] }); const h = y.at('head'); tf(br, h[0] + 45, h[1] + 72, 1.3, 1.3, 18 + sin(t * (o > .3 ? 0 : 24)) * 5); m.set(565, 1230, 1.35, -3, o * .5); lu.style.opacity = o; bi.forEach((g, i) => tf(g, 460 + i * 100, 1140 - o * 60 + sin(t * 4 + i) * 6, 1, 1, -26 + i * 26)); });
    mot(c, 'CLIC !', 700, 1010, 8, 'L15%38', 'L15%62', '#ffd23f', 110);
  });

  plan(sc.s4, L(16), L(17), [[0, 540, 780, 1], [.55, 540, 770, 1.08], [.62, 540, 750, 1.26], [1, 540, 760, 1.2]], c => {
    const { W, svg } = c; re(W, -300, -300, 1700, 2500, lin(svg, '#ff9a5a', '#ffd07a', '#ff8a5a'), 0); FX.rays(W, 540, 740, 20, '#fff2b0', .5, 12); re(W, 190, 860, 700, 900, '#a0614a', 9, 80); const y = new Perso(W, 'yanis', { sansGants: 1 }), v = C.volant(W), ex = mousse(y.ex, 1), br = brosse(y.ex); y.ex.insertBefore(br, ex);
    const bu = [...Array(9)].map((_, i) => el(W, 0, 0, 16 + i * 3 % 14, 16 + i * 3 % 14, '#fff', 5, { opacity: .85 }));
    c.on(t => { const g = t > T('L16%58'), z = p01(t, 'L16%22', 'L16%56'); y.set({ turn: .8, face: 'choc', open: .5, hd: g ? 10 : -4 - z * 6, vib: g ? 0 : 1.5 + z * 2, rouge: g ? .9 : z * .7, look: g ? 0 : sin(t * 3) * .2, sq: g ? 1 - .05 * Math.exp(-(t - T('L16%58')) * 5) * cos((t - T('L16%58')) * 22) : 1, hand: 'open', fhand: 'open' }, 0, 0, 1, 3.3, t, { tete: [540, 740] }); tf(br, lerp(26, -32, z), lerp(0, 4, z), .9, .9, g ? 0 : sin(t * 26) * 4); tf(v, 540, 1270, 1.9, 1.9, sin(t * 3) * 2); bu.forEach((e, i) => { const q = (t * .7 + i / 9) % 1; tf(e, 220 + (i * 173) % 640 + sin(q * 8 + i) * 24, 1100 - q * 620, .5 + q); e.style.opacity = (1 - q) * .9; }); });
    mot(c, 'GLOUPS !', 540, 1215, -4, 'L16%58', L(17), '#3fc1c9', 125);
  });

  plan(sc.s4, L(17), L(18), [[0, 480, 780, 1.02], [1, 440, 730, 1.3]], c => {
    const { W, svg } = c; const p = portiere(W, svg, 130, 360, 520, 640), y = new Perso(p.f, 'yanis', { sansGants: 1 }); p.cadre(); mousse(y.ex); const q = tx(W, '?', 0, 0, 260, '#ffd23f'), mo = C.mouche(W), co = new Perso(W, 'corvane', { dos: 1 });
    c.on(t => { const d = si(t, 'L17%20', .5); y.set({ turn: .5, face: 'doute', hd: -4 - d * 15, tor: -d * 5, look: .6, bouche: t > T('L17%72') && t < T('L17e') ? 'o' : undefined }, 0, 0, 1, 2.2, t, { tete: [370, 700] }); co.set({ turn: .8, tor: 5, hd: -4 }, 0, 0, -1, 2.3, t, { tete: [905, 900] }); const a = clamp((t - T('L17%72')) / .3); vis(q, a > 0); tf(q, 640, 560 - sin(t * 3) * 10, a < 1 ? a * 1.2 : 1 + .04 * sin(t * 7), undefined, 10 + sin(t * 4) * 6); const u = p01(t, 'L17%5', L(18)); mo(120 + u * 700, 460 + sin(u * 14) * 80, 1.7, t); });
  });

  plan(sc.s4, L(18), L(19), [[0, 540, 780, 1], [1, 540, 780, 1.2]], c => {
    const { W, svg } = c; const f = re(W, -300, -300, 1700, 2500, '#a08a5a', 0), f2 = re(W, -300, -300, 1700, 2500, lin(svg, '#1a2233', '#4a5a66', '#1a2233'), 0), co = new Perso(W, 'corvane'), g = goutte(W); FX.speed(W, 540, 740, 480, 1500, 34, 'rgba(10,10,20,.7)', L(18), L(19), 36);
    c.on(t => { const k = si(t, L(18), .55); f2.style.opacity = k; co.set({ turn: .5, face: k > .4 ? 'peur' : 'faux', teint: k, vib: k * .8, tor: 2 }, 0, 0, -1, 4.6, t, { tete: [555, 760] }); tf(g, 385 - 8 * k, 620 + eio(k) * 210, 1.6); });
  });

  plan(sc.s4, L(19), 's4e', [[0, 540, 780, 1.06], [.12, 540, 800, 1], [1, 520, 780, 1.09]], c => {
    const { W, svg } = c; re(W, -300, -300, 1700, 2500, lin(svg, '#2a0f24', '#8a1f3a', '#2a0f24'), 0); FX.rays(W, 600, 640, 14, '#ff4d4d', .18, -4); const om = pa(W, 'M300,1300 Q260,500 480,380 Q620,240 780,380 Q980,520 960,1300Z', '#14060f', 0, { opacity: .5 });
    const co = new Perso(W, 'corvane', { brasDevant: 1 }), y = new Perso(W, 'yanis', { sansGants: 1 }); mousse(y.ex); re(W, -300, 1210, 1700, 900, C.JAUNE, 9); re(W, -300, 1210, 1700, 40, '#4a4055', 8); const m = C.mallette(W), m2 = C.mallette(W), A = T('L19%10');
    c.on(t => { const k = clamp((t - A + .22) / .22), z = k * k, dg = so(t, 'L19%46', .25), im = t > A ? Math.exp(-(t - A) * 6) : 0; m.set(600, 1222 , 1.3, 0, 0); m2.set(600, lerp(860, 1128, z) , 1.3, (1 - z) * -8 + im * sin(t * 50) * 2, 0); om.setAttribute('transform', `translate(${sin(t) * 8},${-dg * 30})`);
      co.set({ turn: .85, face: 'menace', parle: t < T('L19%40') || (t > T('L19%46') && t < T('L19e')) ? .8 : 0, tor: 2, hd: dg * 5, look: -.6 }, 0, 0, 1, 1.95 + dg * .1, t, { tete: [625, 560 - dg * 8], n: [500, 1060], f: [lerp(720, 905, dg), lerp(1050, 700, dg), 1] }); y.set({ turn: .4, face: 'peur', tor: -16 - dg * 8, hd: 4, look: .8, hand: 'open', vib: dg * .8 }, 0, 0, 1, 1.75, t, { tete: [235 - dg * 14, 800], n: [330, 985] }); });
    // index levé, pouce écarté, trois doigts repliés : le « non » du maître d'école
    const doigt = G(W), DG = [['M-26,-8 L-34,-104', 27], ['M-26,14 L-62,-14', 25], ['M-2,-20 V8', 26], ['M20,-16 V10', 25], ['M40,-8 V12', 22]]; pa(doigt, 'M-42,-12 H50 V40 Q4,64 -42,40Z', '#f0dcc2', 14); DG.forEach(([d, w]) => { li(doigt, d, OL, w + 13); li(doigt, d, '#f0dcc2', w); }); pa(doigt, 'M-36,4 H44 V36 Q4,54 -36,36Z', '#f0dcc2', 0);
    c.on(t => { const h = co.at('fhand'); vis(doigt, t > T('L19%46')); tf(doigt, h[0], h[1] - 8, 1.05, 1.05, -8 + sin(t * 10) * 11); });
    mot(c, 'BAM !', 250, 480, -9, 'L19%10', 'L19%42', '#ff5a5a', 150);
  });

  // =========================================================== s5 : le refus
  plan(sc.s5, 's5', L(21), [[0, 540, 800, 1], [1, 540, 800, 1.03]], c => {
    const { W, svg } = c; re(W, -300, -300, 1700, 2500, '#fbf3e4', 0); el(W, 540, 800, 1000, 1200, FX.dots(svg, '#e8b84a', 34, 8, .5), 0);
    const h = G(W), b = G(W), ha = G(h, { 'clip-path': clip(svg, 'M70,330 H955 V770 H70Z') }), ba = G(b, { 'clip-path': clip(svg, 'M70,805 H955 V1295 H70Z') }); re(ha, 0, 300, 1080, 500, lin(svg, '#ffb03a', '#ffe27a'), 0); FX.rays(ha, 520, 640, 18, '#fff', .5, 12); const m = C.mallette(ha), ec = [...Array(6)].map(() => pa(ha, 'M0,-34 L7,-7 L34,0 L7,7 L0,34 L-7,7 L-34,0 L-7,-7Z', '#fff', 4)); re(h, 70, 330, 885, 440, 'none', 0, 8, { stroke: OL, 'stroke-width': 14 });
    re(ba, 0, 780, 1080, 600, lin(svg, '#5a86b8', '#9cc3dc'), 0); re(ba, 0, 1210, 1080, 200, '#7b7a88', 8); const pi = G(ba);
    pa(pi, 'M-330,-420 H-90 L-70,-190 H-330Z', '#2f66b8', 10); pa(pi, 'M-330,-226 H-60 V-180 H-330Z', '#3b78d0', 9);
    const ort = G(pi); pa(ort, 'M-60,-46 Q-50,-64 0,-64 Q62,-62 66,-20 Q66,24 10,26 H-60Z', '#bd8250', 9); pa(ort, 'M22,-52 Q58,-46 58,-20 Q40,-16 24,-24Z', '#f3cfae', 6); li(ort, 'M-26,-56 q-8,16 0,30', '#935c34', 6);
    pa(pi, 'M-330,-190 H-80 Q-50,-130 40,-116 Q150,-104 220,-88 L196,-62 L214,-40 L190,-18 L206,0 H-330Z', '#f7f4ec', 10); pa(pi, 'M-330,-6 H290 Q300,40 280,46 H-330Z', '#cfc8b8', 10); pi.appendChild(ort); pa(pi, 'M120,-8 H292 V8 H120Z', '#cfc8b8', 7); li(pi, 'M-70,-150 L-20,-172 M-34,-134 L20,-156 M4,-122 L58,-142', OL, 16); li(pi, 'M-70,-150 L-20,-172 M-34,-134 L20,-156 M4,-122 L58,-142', '#e8343d', 8); li(pi, 'M-200,-100 l24,20 l-20,18 M-300,-40 h120', '#b5ad9c', 7); re(b, 70, 805, 885, 490, 'none', 0, 8, { stroke: OL, 'stroke-width': 14 }); const mo = C.mouche(ba);
    c.on(t => { const e = so(t, 's5', .3), f = so(t, 'L20%46', .32), z = 1 + .3 * p01(t, 'L20', 'L20%50') * .3; tf(h, -1100 * (1 - e), 0); tf(b, 1200 * (1 - f), 0); m.set(515, 760, 1.75 * z, sin(t * 2) * 1, 1); ec.forEach((q, i) => { const u = (t * .9 + i / 6) % 1; tf(q, 180 + (i * 257) % 680, 420 + (i * 131) % 260, sin(u * 3.14) * 1.3, undefined, u * 90); }); tf(pi, 440, 1210, 1.05); const w = t > T('L20%56') ? sin(t * 15) * 13 : 0; tf(ort, 224, -34 + w * .3, 1.12, 1.12, w); mo(780 + sin(t * 3) * 60, 960 + cos(t * 4) * 36, 1.8, t); });
    mot(c, 'COUIC !', 730, 880, 8, 'L20%62', L(21), '#3ccf6e', 100);
  });

  plan(sc.s5, L(21), L(22), [[0, 540, 800, 1], [.33, 530, 800, 1.02], [.4, 530, 780, 1.1], [1, 510, 770, 1.12]], c => {
    const { W, svg } = c; C.rue(W, svg, J(RUES.matin, { graine: 33, y: 1050 })); const cof = C.coffre(W), co = new Perso(W, 'corvane'), m = C.mallette(W), y = new Perso(W, 'yanis'); W.insertBefore(m.g, y.m.root); const A = T('L21%34');
    c.on(t => { const f = 1 - clamp((t - A + .12) / .12), ap = t > A; cof.set(175, 1270, 1.15, { roue: 10 }); const lx = ap ? 6 * sin(t * 50) * Math.exp(-(t - A) * 6) : 0; m.set(620, 1000 + lx, 1.2, 0, f); co.set({ turn: .4, face: ap ? 'stupeur' : 'faux', jaw: ap ? .5 : 0, open: .5, tor: ap ? -6 : 6, look: .5 }, 850, 1310, -1, 1.42, t, { n: [715, 985], f: [640, 1000] }); const lv = si(t, L(21), .4) * f; y.set({ turn: .42, face: t > T('L21%55') ? 'inquiet' : 'decide', tor: 8, look: t > T('L21%55') ? sin(t * 2.4) * .8 : .6, hand: 'open' }, 330, 1310, 1, 1.62, t, { n: [600, lerp(920, 700, lv) + lx], f: [420, 1010] }); });
    C.eclats(c, W, 620, 930, 'L21%34', ['#ffd23f', '#fff'], 12, 480, 7, .45); mot(c, 'CLAC !', 610, 1190, 6, 'L21%34', 'L21%72', '#ffd23f', 130);
  });

  plan(sc.s5, L(22), 's5e', [[0, 540, 780, 1], [1, 540, 740, 1.22]], c => {
    const { W, svg } = c; const ciel = re(W, -400, -400, 1900, 2700, lin(svg, '#2b3048', '#5d6480', '#3a3f58'), 0); re(W, -400, 300, 1900, 2000, '#1f1928', 0); li(W, 'M-400,300 H1500', '#51475f', 10); pa(W, 'M130,1090 V500 Q140,380 270,370 H960 V1090Z', '#0f0b16', 12); const V = 'M150,1080 V510 Q160,400 280,390 H940 V1080Z', f = G(W, { 'clip-path': clip(svg, V) }); re(f, 100, 300, 900, 900, lin(svg, '#3a2450', '#6a3a5a'), 0); const co = new Perso(f, 'corvane'), vi = G(f); pa(vi, 'M100,0 H1000 V900 H100Z', '#2f4058', 9, { opacity: .8 }); li(vi, 'M240,120 L420,560 M300,100 L500,600', '#dff0ff', 16, { opacity: .3 }); const rf = G(vi, { opacity: .62 }), y = new Perso(rf, 'yanis'); li(W, V, OL, 14); re(W, 100, 1090, 880, 30, '#c9ccd2', 7, 8); re(W, 700, 1180, 180, 40, '#c9ccd2', 7, 14); const ec = re(W, -400, -400, 1900, 2700, '#dfe8ff', 0);
    c.on(t => { const m = eio(p01(t, 'L22%16', 'L22%74')); tf(vi, 0, lerp(1090, 400, m)); co.set({ turn: .5, face: 'froid', parle: t < T('L22e') && t > T('L22%30') ? .5 : 0, look: .4, fige: 0, tor: 2, hd: 3 }, 0, 0, -1, 2.7, t, { tete: [560, 700] }); y.set({ turn: .5, face: 'peur', fige: 0 }, 790, 660, -1, .5, t); const d = t - T('L22%78'); ec.style.opacity = d > 0 && d < .4 ? (d < .06 || (d > .12 && d < .2) ? .75 : .15) : 0; });
    mot(c, 'VRRRR', 300, 1220, 0, 'L22%26', 'L22%60', '#8fa0c0', 80, false); mot(c, 'BROOOUM…', 560, 1230, -3, 'L22%78', 's5e', '#6d7fd0', 110);
  });

  // =========================================================== s6 : le piano et la ceinture
  plan(sc.s6, 's6', L(24), [[0, 540, 800, 1], [.6, 540, 800, 1.06], [1, 480, 860, 1.22]], c => {
    const { W, svg } = c; re(W, -400, -400, 1900, 2700, lin(svg, '#3f7d8c', '#8fc9c0', '#3f7d8c'), 0); const mur = G(W), esc = G(W), sig = G(W), rampe = G(W); for (let i = -3; i < 9; i++) { re(mur, 160, i * 420, 160, 230, '#ffe9a8', 9, 80); li(mur, `M240,${i * 420} v230 M160,${i * 420 + 120} h160`, OL, 7); re(mur, 700, i * 420 + 200, 170, 200, '#7a5a3a', 9); }
    let d = 'M-500,1700', dr = ''; for (let i = -8; i < 26; i++) { const x = i * 120, y = 1290 - i * 80; d += ` L${x},${y + 80} L${x},${y} L${x + 120},${y}`; } pa(esc, d + ' L2700,3000 L-500,3000Z', '#a86a3c', 9); li(esc, [...Array(34)].map((_, i) => `M${(i - 8) * 120},${1290 - (i - 8) * 80 + 14} h114`).join(' '), '#e0a060', 12); for (let i = -8; i < 26; i++) dr += `M${i * 120 + 60},${1290 - i * 80} v-250 `; li(rampe, dr + `M-900,${1290 + 600 - 210} L3000,${1290 - 2000 - 290}`, OL, 10, { opacity: .35 });
    const no = [1, 2, 3, 4, 5, 6].map((_, i) => { const g = G(sig); el(g, 0, 0, 58, 58, '#fbf3e4', 8); tx(g, String(i + 1), 0, 28, 80, '#e8343d', { 'font-family': 'Anton', 'stroke-width': 0 }); return g; });
    const y = new Perso(W, 'yanis', { sansGants: 1 }), pn = G(W), po = G(W), go = [goutte(W), goutte(W), goutte(W)], nt = [...Array(8)].map((_, i) => { const g = G(W); li(g, i % 2 ? 'M0,0 V-60 L36,-72 V-14' : 'M0,0 V-60 q24,8 22,34', OL, 9); el(g, -10, 2, 15, 11, OL, 0); if (i % 2) el(g, 26, -12, 15, 11, OL, 0); return g; });
    pa(pn, 'M-270,-230 H200 Q270,-226 270,-160 V-60 H310 V0 H270 V60 H-270Z', '#3b1f2e', 10); re(pn, -250, -210, 440, 110, '#5a3044', 6, 6); re(pn, -240, -62, 545, 40, '#fff', 6); li(pn, [...Array(14)].map((_, i) => `M${-206 + i * 37},-62 v${i % 7 === 2 || i % 7 === 6 ? 0 : 24}`).join(' '), OL, 14); li(pn, 'M-230,58 v26 M230,58 v26', OL, 22); li(pn, 'M-150,-180 h120 M20,-180 h120', '#d9a23c', 7);
    [-16, 0, 16].forEach((a, i) => { const g = G(po, { transform: `rotate(${a}) translate(0,-34)` }); C.billet(g, 20, 84).setAttribute('transform', 'rotate(90)'); });
    c.on((t, k, dt) => { const v = dt * 1.75, st = Math.floor(v), u = v - st, av = st + eio(clamp(u * 1.5)); const X = -av * 120, Y = av * 80; tf(esc, X, Y); tf(rampe, X, Y); tf(mur, 0, (Y * .8) % 420); no.forEach((g, i) => { const yy = 460 + (av * 1.05 - i) * 330; tf(g, 860, yy); vis(g, yy > 350 && yy < 1000); });
      const b = abs(sin(u * 3.14)) * 22, q = u * 3.14 * 1; y.set({ turn: .4, face: 'effort', rouge: 1, tor: 36, hd: -26, nth: st % 2 ? 60 - u * 40 : 10 + u * 50, nsh: st % 2 ? -60 + u * 40 : -20 - u * 40, fth: st % 2 ? 10 + u * 50 : 60 - u * 40, fsh: st % 2 ? -20 - u * 40 : -60 + u * 40, vib: .6 }, 440, 1240 - b * .4, 1, 1.45, t, { n: [300, 780 - b], f: [540, 730 - b] });
      tf(pn, 305, 690 - b, 1.02, 1.02, -14 + sin(t * 5) * 2); const h = y.at('hip'); tf(po, h[0] + 12, h[1] - 30, 1, 1, 24); const H = y.at('head'); go.forEach((g, i) => { const w = (t * 1.4 + i / 3) % 1; tf(g, H[0] + 60 + i * 24 + w * 70, H[1] - 60 + w * w * 190 - w * 60, .8); g.style.opacity = 1 - w; }); nt.forEach((g, i) => { const a = v - i; const on = a > 0 && a < 1.6; vis(g, on); if (on) tf(g, 480 + (i % 3) * 110 + a * 90, 520 - a * 110, 1.2 - a * .3, undefined, sin(a * 5) * 18); }); });
    mot(c, 'PLING !', 800, 1170, -8, 'L23%12', 'L23%34', '#ffd23f', 95); mot(c, 'PLONG !', 800, 1190, 7, 'L23%44', 'L23%66', '#ff5a5a', 95); mot(c, 'OUF !', 800, 1170, -6, 'L23%80', L(24), '#4fb3ff', 110);
  });

  // cabine, avec le coffre côté passager : commun à s6, s7, s8
  const ceinture = (g) => [li(g, '', OL, 34), li(g, '', '#8a7fa8', 20), G(g)];
  const lune = (cb, svg) => { el(cb.vitre, 480, 470, 34, 34, '#f7f0c8', 5); li(cb.vitre, 'M350,560 H730', '#5566a8', 5); };
  plan(sc.s6, L(24), 's6e', [[0, 400, 860, 1.12], [.45, 400, 860, 1.2], [.6, 560, 800, 1], [1, 620, 780, 1.08]], c => {
    const { W, svg } = c, cb = C.cabine(W, svg); lune(cb, svg); el(cb.pl, 540, 420, 700, 560, halo(svg, '#ffcf6a', .28), 0); const cof = C.coffre(cb.pl), ce = ceinture(cb.pl), bn = G(cb.pl); re(ce[2], -34, -24, 68, 48, '#e8343d', 7, 8); pa(bn, 'M-120,0 Q-116,-120 0,-124 Q116,-120 120,0Z', '#3fa06a', 8); pa(bn, 'M-132,-10 H132 V30 H-132Z', '#5fc78c', 8); li(bn, [-90, -45, 0, 45, 90].map(x => `M${x},-6 v32`).join(' '), '#2f7d50', 6); el(bn, 0, -136, 30, 28, '#fbf3e4', 7);
    const y = new Perso(cb.pl, 'yanis', { sansGants: 1, brasDevant: 1 }), v = C.volant(cb.dev), zz = [0, 1, 2].map(() => tx(W, 'Z', 0, 0, 110, '#fff')); tf(v, 750, 1200, 1);
    c.on(t => { const b = si(t, 'L24%26', .5), bo = chute(t, 'L24%52', .4), so_ = t > T('L24%76'), r = sin(t * 3); cof.set(300, 1190, 1.12 + (t > T('L24%60') && t < T('L24%60+0.2') ? .02 : 0), {}); const x1 = lerp(480, 170, b), y1 = lerp(760, 1150, b); ce[0].setAttribute('d', `M470,740 L${x1},${y1}`); ce[1].setAttribute('d', `M470,740 L${x1},${y1}`); tf(ce[2], x1 + 10, y1 - 20, 1, 1, 40); vis(bn, t > T('L24%46')); tf(bn, 310, lerp(480, 832, bo), 1, 1, -7 + sin(t * 2) * 1.5);
      y.set({ turn: so_ ? .5 : .45, face: so_ ? 'dort' : 'content', hd: so_ ? 18 + r * 3 : 4, tor: so_ ? -4 : 6 - b * 2, look: .8, rouge: .15 }, 0, 0, -1, 1.72, t, { tete: [740 - (so_ ? 0 : 20), 660 + (so_ ? 14 + r * 6 : 0)], n: so_ ? [690, 1090] : [lerp(x1 + 60, 640, si(t, 'L24%44', .4)), lerp(y1 - 30, 1100, si(t, 'L24%44', .4))], f: so_ ? [830, 1090] : [800, 1090] }); zz.forEach((e, i) => { const q = (t * .55 + i / 3) % 1; vis(e, so_ && t - T('L24%76') > i * .3); tf(e, 640 - q * 150, 560 - q * 190, .3 + q * .7, undefined, -12); e.style.opacity = sin(q * 3.14); }); });
    mot(c, 'CLIC !', 330, 620, -8, 'L24%36', 'L24%54', '#ffd23f', 120); mot(c, 'RRRON…', 720, 1130, -4, 'L24%84', 's6e', '#a46fc0', 120);
  });

  // =========================================================== s7 : trois heures du matin
  plan(sc.s7, 's7', L(26), [[0, 540, 780, 1], [.5, 540, 780, 1.06], [.56, 545, 770, 1.12], [1, 545, 770, 1.2]], c => {
    const { W, svg } = c; re(W, -300, -300, 1700, 2500, lin(svg, '#4a4676', '#6d5f8c', '#3a3560'), 0); pa(W, 'M-300,1010 Q300,1130 560,1040 Q900,960 1400,1100 V2300 H-300Z', '#5a4f80', 0); const B = [[-40, 250, 150], [150, 190, 160], [370, 170, 150], [580, 160, 150], [800, 180, 160], [1000, 240, 150]]; const ch = G(W);
    const bl = pa(W, 'M200,700 Q540,460 900,690 Q920,860 560,960 Q240,900 200,700Z', '#e9ecff', 0), f = G(W), ir = G(f); el(ir, 0, 0, 128, 128, '#5e3a2a', 9); li(ir, [...Array(18)].map((_, i) => `M${n1(cos(i * .35) * 70)},${n1(sin(i * .35) * 70)} L${n1(cos(i * .35) * 114)},${n1(sin(i * .35) * 114)}`).join(' '), '#8a5a3a', 7); const pu = el(ir, 0, 0, 60, 60, OL, 0); el(ir, 42, -46, 24, 24, '#fff', 0); el(ir, -40, 40, 11, 11, '#cfe0ff', 0); const id = 'oeilc', cp = E('clipPath', { id }, svg.defs), cpd = E('path', {}, cp); f.setAttribute('clip-path', `url(#${id})`); const hau = pa(W, '', '#6d5f8c', 0), bas = pa(W, '', '#5a4f80', 0), lh = li(W, '', OL, 26), lb = li(W, '', OL, 13), cil = li(W, '', OL, 14), so1 = li(W, '', '#241a2c', 62); B.forEach(([x, y, r]) => { el(ch, x, y, r + 9, r + 9, OL, 0); }); B.forEach(([x, y, r]) => { el(ch, x, y, r, r, '#2a2036', 0); li(ch, `M${x - 60},${y + 20} a60,60 0 1,1 100,-10`, '#4a3d60', 12); }); W.appendChild(ch); tf(ch, 0, 40);
    const ho = G(W); re(ho, -165, -62, 330, 124, '#15111d', 9, 20); tx(ho, '03:00', 0, 40, 112, '#ff5a4a', { 'font-family': 'Anton', 'stroke-width': 0, 'letter-spacing': 6 }); const A = T('L25%56');
    c.on(t => { const d = t - A, o = d < 0 ? .02 + .03 * sin(t * 2.4) : Math.min(1.12, d / .09) * (((t - A) % 1.2) > 1.1 ? .15 : 1), h = 210 * o, hb = 150 * o; const up = `M180,740 Q540,${n1(740 - h * 1.55)} 920,720`, dn = `Q560,${n1(750 + hb * 1.5)} 180,740`; cpd.setAttribute('d', up + dn + 'Z'); vis(f, o > .08); vis(bl, o > .08); bl.setAttribute('d', up + dn + 'Z'); lh.setAttribute('d', o < .08 ? 'M180,740 Q540,850 920,720' : up); lb.setAttribute('d', o < .08 ? '' : `M920,720 ${dn}`); const yy = o < .08 ? 800 : 740 - h * .75; cil.setAttribute('d', [230, 340, 760, 870].map((x, i) => o < .08 ? `M${x},${790 - abs(x - 550) * .08} l${(x - 550) * .1},56` : `M${x},${n1(740 - h * (1 - ((x - 550) / 380) ** 2) * .78)} l${n1((x - 550) * .12)},-46`).join(' ')); const sy = d < 0 ? 560 : 560 - 70 * Math.min(1, d / .1); so1.setAttribute('d', `M210,${sy + 30} Q520,${sy - 70} 880,${sy + 10}`); tf(ir, 550 + (d > .5 ? sin((d - .5) * 7) * 120 : 0), 735, 1); pu.setAttribute('rx', d < .3 ? 74 - clamp(d / .3) * 40 : 34); pu.setAttribute('ry', d < .3 ? 74 - clamp(d / .3) * 40 : 34); tf(ho, 540, 1140, 1 + .02 * sin(t * 6), undefined, -3); ho.style.opacity = (1 - si(t, 'L25%50', .15)) * (t % 1 < .8 ? 1 : .55); });
    mot(c, 'CRAC !', 540, 1130, -6, 'L25%54', L(26), '#ff5a5a', 180);
  });

  const lampe = (g, svg, op = .75) => { const r = G(g); pa(r, 'M40,-22 L1300,-300 V300 L40,22Z', FX.lin(svg, [[0, '#fff6c0', op], [1, '#fff6c0', 0]], 0, 0, 1, 0), 0); re(r, -60, -18, 80, 36, '#4a4a5e', 6, 8); pa(r, 'M14,-22 L46,-34 V34 L14,22Z', '#7d8794', 6); return r; };
  const abatjour = g => { const r = G(g); pa(r, 'M-52,-96 H52 L92,20 Q0,44 -92,20Z', '#e8586a', 8); li(r, 'M-26,-94 L-46,28 M26,-94 L46,28 M0,-94 V34', '#a8303f', 6); li(r, 'M-88,24 Q0,48 88,24', '#ffd23f', 10); return r; };
  plan(sc.s7, L(26), L(27), [[0, 540, 800, 1.02], [.55, 540, 820, 1.06], [1, 540, 780, 1.16]], c => {
    const { W, svg } = c; C.rue(W, svg, J(RUES.nuit, { graine: 41, y: 1130 })); el(W, 540, 780, 640, 640, halo(svg, '#6f86e0', .55), 0); re(W, 215, 330, 650, 820, '#b89a44', 10, 12); const nr = re(W, 260, 385, 560, 700, '#0c0a18', 8); re(W, 235, 1150, 610, 40, '#4a4055', 8); el(W, 280, 1215, 60, 50, '#15111d', 8); el(W, 800, 1215, 60, 50, '#15111d', 8); re(W, 226, 1096, 50, 34, '#ff4d3d', 6, 6); re(W, 806, 1096, 50, 34, '#ff4d3d', 6, 6); const lu = el(W, 540, 730, 260, 330, halo(svg, '#ffcf6a', .5), 0), pg = G(W), pd = G(W);
    [pg, pd].forEach((g, i) => { const s = i ? -1 : 1; re(g, i ? -280 : 0, 0, 280, 700, '#d9b850', 9); re(g, i ? -250 : 30, 40, 220, 280, 'none', 5, 6); re(g, i ? -250 : 30, 370, 220, 280, 'none', 5, 6); li(g, `M${s * 256},300 v120`, OL, 18); li(g, `M${s * 256},300 v120`, '#c9ccd2', 8); });
    const gr = new Perso(W, 'fouilleur'), pt = new Perso(W, 'fouilleur', { graine: 2 }), pb = G(W); li(pb, 'M-150,0 H130 Q168,-2 168,-36', OL, 28); li(pb, 'M-150,0 H130 Q168,-2 168,-36', '#e8586a', 14); const A = T('L26%52');
    c.on(t => { const o = so(t, 'L26%52', .3), ef = t < A ? sin(t * 26) * 7 : 0; pg.setAttribute('transform', `translate(260,385) scale(${n1((1 - o * 1.45) * 100) / 100},1)`); pd.setAttribute('transform', `translate(820,385) scale(${n1((1 - o * 1.45) * 100) / 100},1)`); lu.style.opacity = o; gr.set({ turn: .4, tor: 14 - o * 20, face: t < A ? 'effort' : 'choc', nth: 24, nsh: -20, fth: -18 }, 265, 1290, 1, 1.5, t, { n: [430 + ef, 830 - o * 60], f: [500 + ef, 800 - o * 50] }); pt.set({ turn: .4, tor: 8, face: 'choc', look: .6 }, 850, 1290, -1, 1.02, t, { n: o > .5 ? [690, 800] : [700, 960], f: [740, 990] }); const h = gr.at('hand'); tf(pb, h[0] + 60, h[1] - 14, .95, .95, -8 + ef * .8 - o * 60); });
    C.eclats(c, W, 545, 790, 'L26%52', ['#ffd23f', '#fff', '#ff8a3d'], 16, 560, 6, .5); mot(c, 'CRRRAC !', 640, 1160, -5, 'L26%52', L(27), '#ff5a5a', 110);
  });

  plan(sc.s7, L(27), L(28), [[0, 540, 800, 1, -2], [.5, 540, 800, 1.06, 2], [1, 600, 840, 1.16, 0]], c => {
    const { W, svg } = c; re(W, -400, -300, 1900, 2500, '#15132e', 0); pa(W, 'M-400,-300 L230,360 V1010 L-400,1500Z', '#2a2752', 9); pa(W, 'M1500,-300 L850,360 V1010 L1500,1500Z', '#231f48', 9); re(W, 230, 360, 620, 650, '#35316a', 9); li(W, 'M350,360 V1010 M470,360 V1010 M590,360 V1010 M710,360 V1010', '#28245a', 7); pa(W, 'M-400,1500 L230,1010 H850 L1500,1500 V2300 H-400Z', '#453a5a', 9); FX.box(W, 330, 1050, 170, 150); FX.box(W, 480, 1070, 130, 110); FX.box(W, 360, 905, 120, 100); re(W, 690, 820, 130, 230, '#6d3f22', 8, 8); li(W, 'M690,900 h130 M690,975 h130', OL, 6); li(W, 'M742,862 h26 M742,938 h26 M742,1014 h26', '#ffd23f', 9);
    const fa = [lampe(W, svg), lampe(W, svg)], gr = new Perso(W, 'fouilleur'), pt = new Perso(W, 'fouilleur', { graine: 2 }), co = ['#8a5aa8', '#4f8a7a', '#c9703c'].map((x, i) => { const g = G(W); return [pa(g, '', x, 8), li(g, '', '#fff', 6, { 'stroke-dasharray': '16 14', opacity: .5 })]; }), ab = abatjour(W);
    c.on((t, k) => { gr.set({ turn: .4, tor: 16 + sin(t * 7) * 8, face: 'decide', look: sin(t * 5) }, 230, 1290, 1, 1.5, t, { n: [420, 850 + sin(t * 9) * 60], f: [360, 960] }); const on = chute(t, 'L27%60', .35), H0 = t > T('L27%60+0.25'); pt.set({ turn: .4, tor: H0 ? sin(t * 12) * 8 : 10, face: 'choc', sq: H0 ? 1 - .1 * Math.exp(-(t - T('L27%60+0.25')) * 7) : 1, hand: 'open', fhand: 'open' }, 790 + (H0 ? sin(t * 9) * 20 : 0), 1290, -1, 1.12, t, H0 ? { n: [660 + sin(t * 13) * 30, 930], f: [700, 900 - sin(t * 13) * 40] } : { n: [650, 1000 + sin(t * 8) * 40], f: [690, 1010] }); const a = gr.at('fhand'), b = pt.at('hand'); tf(fa[0], 380, 900, 1, 1, -20 + sin(t * 3.2) * 34); tf(fa[1], b[0], b[1], 1, 1, 200 + sin(t * 3.7 + 1) * 30); const h = pt.at('head'); vis(ab, t > T('L27%42')); tf(ab, H0 ? h[0] : 790, H0 ? h[1] - 14 : lerp(200, h[1] - 14, on), 1.05, 1.05, H0 ? sin(t * 12) * 9 : 20);
      co.forEach(([p, q], i) => { const u = ((t - T(L(27))) * .75 + i * .36) % 1, x = [540, 560, 520][i] + (u - .5) * [-130, 130, 50][i], y = 1090 - sin(u * 3.14) * [500, 340, 600][i], w = 120, z = sin(t * 11 + i * 2) * 34; const d = `M${n1(x - w)},${n1(y + z)} Q${n1(x - w / 2)},${n1(y - 60 - z)} ${n1(x)},${n1(y)} T${n1(x + w)},${n1(y - z)} L${n1(x + w - 20)},${n1(y + 110 - z)} Q${n1(x + w / 2)},${n1(y + 60 + z)} ${n1(x)},${n1(y + 120)} T${n1(x - w + 14)},${n1(y + 110 + z)}Z`; p.setAttribute('d', d); q.setAttribute('d', `M${n1(x - w + 20)},${n1(y + z + 24)} Q${n1(x - w / 2)},${n1(y - 36 - z)} ${n1(x)},${n1(y + 24)} T${n1(x + w - 16)},${n1(y - z + 24)}`); }); });
    mot(c, 'PLOC !', 790, 470, 8, 'L27%60+0.22', L(28), '#ffd23f', 105); mot(c, 'FROUTCH', 600, 400, -7, 'L27%8', 'L27%46', '#a46fc0', 100, false);
  });

  plan(sc.s7, L(28), L(29), [[0, 540, 820, 1], [1, 540, 830, 1.3]], c => {
    const { W, svg } = c; re(W, -300, -300, 1700, 2500, lin(svg, '#0d0b20', '#221c44', '#0d0b20'), 0); cone(W, svg, 760, 100, 130, 900, 1130, '#fff6c0', .85); FX.box(W, 540, 1330, 760, 330); el(W, 540, 985, 330, 46, '#fff6c0', 0, { opacity: .75 }); const b = [[-1, 380, 890, -14], [0, 560, 850, 4], [1, 700, 910, 16]].map(([, x, y, r]) => { const g = G(W); re(g, -140, -70, 300, 156, OL, 0, 8, { opacity: .35 }); C.billet(g, 20, 300); return [g, x, y, r]; }), m = C.main(W, { peau: '#2b2440', peauD: '#4a4068', manche: '#1a1528', poignet: '#4a4068' }); C.poussiere(c, W, 34, '#fff6c0', 6);
    c.on(t => { b.forEach(([g, x, y, r], i) => tf(g, x, y + sin(t * 1.6 + i) * 3, 1, 1, r + sin(t * 1.3 + i * 2) * 1.5)); const e = si(t, 'L28%30', .7), s = si(t, 'L28%68', .7), q = t > T('L28%50') && t < T('L28%68') ? sin(t * 9) * 8 : 0; tf(m, lerp(-560, 200, e) - s * 760 + q, lerp(620, 600, e) - s * 60, 1.25, 1.25, 8 + e * 6 - s * 20); });
    mot(c, 'TIC', 250, 450, -8, 'L28%8', 'L28%26', '#8fa0ff', 110, false); mot(c, 'TAC', 780, 520, 8, 'L28%26', 'L28%44', '#8fa0ff', 110, false); mot(c, 'TIC', 790, 440, -6, 'L28%62', 'L28%80', '#8fa0ff', 110, false); mot(c, 'TAC', 300, 480, 7, 'L28%80', L(29), '#8fa0ff', 110, false);
  });

  plan(sc.s7, L(29), L(30), [[0, 540, 820, 1], [.45, 540, 800, 1.05], [1, 640, 640, 1.24]], c => {
    const { W, svg } = c; re(W, -300, -300, 1700, 2500, lin(svg, '#252052', '#3d3780', '#1a163a'), 0); li(W, 'M120,-300 V2000 M900,-300 V2000', '#1c1842', 12); re(W, 480, 340, 470, 380, '#0c0a1c', 12, 30); const f = G(W, { 'clip-path': clip(svg, 'M490,350 H940 V710 H490Z') }); re(f, 480, 330, 480, 400, lin(svg, '#4a62b8', '#27336e'), 0); const y = new Perso(f, 'yanis', { sansGants: 1, brasDevant: 1 }); li(f, 'M520,700 L650,350 M560,700 L690,350', '#fff', 14, { opacity: .18 }); re(W, 480, 340, 470, 380, 'none', 0, 30, { stroke: '#6a62a8', 'stroke-width': 12 });
    const r = G(W); const on = G(r); re(r, -120, -210, 240, 430, '#2f3b36', 10, 26); li(r, 'M76,-210 V-400', OL, 28); li(r, 'M76,-210 V-400', '#51625a', 14); el(r, 76, -404, 16, 16, '#e8343d', 6); re(r, -84, -170, 168, 70, '#9be86a', 7, 8); const lg = li(r, '', '#1f5a1a', 6); el(r, 0, 20, 84, 84, '#1c2421', 8); li(r, 'M-56,-10 H56 M-66,10 H66 M-66,30 H66 M-56,50 H56', '#51625a', 9); const led = el(r, -84, -230, 12, 12, '#ff4d3d', 5);
    const mg = G(W); const m = C.main(mg, { peau: '#2b2440', peauD: '#4a4068', manche: '#17122a', poignet: '#4a4068', ferme: 1 });
    c.on(t => { const p = t > T('L29%30') && t < T('L29e') ? 1 : .25; y.set({ turn: .9, face: 'terreur', vib: 1.6, look: -.8, looky: .8 }, 0, 0, 1, 2, t, { tete: [715, 545], n: [708, 612], f: [728, 625] }); tf(r, 350 + sin(t * 70) * 4 * p, 900 + cos(t * 60) * 3 * p, 1.12, 1.12, -9); let d = 'M-74,-135 '; for (let i = 1; i <= 14; i++) d += `L${-74 + i * 10.6},${n1(-135 + sin(i * 2.4 + t * 40) * 24 * p * abs(sin(t * 9 + i)))} `; lg.setAttribute('d', d); led.style.opacity = t % .3 < .18 ? 1 : .3; tf(mg, 170, 1040, 1.15, 1.15, -8); on.setAttribute('transform', ''); });
    const ar = [0, 1, 2].map(i => li(W, '', '#ff5a5a', 14)); c.on(t => ar.forEach((e, i) => { const p = t > T('L29%30') && t < T('L29e') ? 1 : 0, R = 70 + i * 50 + (t * 130) % 50; vis(e, p); e.setAttribute('d', `M${520 + R * .4},${900 - R} Q${520 + R},${900} ${520 + R * .4},${900 + R}`); e.style.opacity = 1 - R / 230; }));
    mot(c, 'KRRRCH', 260, 430, -8, L(29), 'L29%30', '#3ccf6e', 120); mot(c, 'KRRRCH', 700, 1180, 5, 'L29%60', L(30), '#3ccf6e', 110);
  });

  plan(sc.s7, L(30), 'L30%50', [[0, 560, 800, 1.05], [.5, 550, 800, 1.04], [1, 550, 800, 1.09]], c => {
    const { W, svg } = c, cb = C.cabine(W, svg); lune(cb, svg); const cof = C.coffre(cb.pl), ce = ceinture(cb.pl); re(ce[2], -30, -20, 60, 40, '#e8343d', 7, 8); ce[0].setAttribute('d', 'M470,740 L170,1150'); ce[1].setAttribute('d', 'M470,740 L170,1150'); tf(ce[2], 180, 1130, 1, 1, 40); const v = C.volant(cb.dev), y = new Perso(cb.pl, 'yanis', { sansGants: 1, brasSur: cb.dev }); const A = T('L30%16'); FX.speed(W, 730, 850, 470, 1700, 44, 'rgba(255,230,120,.85)', 'L30%16', 'L30%50', 34);
    c.on(t => { const o = t > A, q = o ? sin(t * 60) * 5 : 0, l = si(t, L(30), .3) * (o ? 0 : 1); cof.set(300 + q, 1190, 1.12, { rot: q * .3 }); tf(v, 730 + q, 1190, 1.12, 1.12 - (o ? .08 : 0)); y.set({ turn: .95, face: o ? 'cri' : 'decide', open: 1, tor: o ? 6 : -4, hand: 'open', fhand: 'open', vib: o ? 1.5 : 0, rouge: o ? .5 : 0 }, 0, 0, 1, 1.8, t, { tete: [730, 690 - l * 30 + (o ? 30 : 0)], n: [690 + q, 1165 - l * 330], f: [775 + q, 1165 - l * 330] }); });
    mot(c, 'POUEEEET !', 440, 415, -5, 'L30%16', 'L30%50', '#ffd23f', 130);
  });
  plan(sc.s7, 'L30%50', 's7e', [[0, 540, 800, 1], [1, 520, 830, 1.12]], c => {
    const { W, svg } = c; C.rue(W, svg, J(RUES.nuit, { graine: 52, y: 1070 })); const ca = C.camion(W, svg, { allume: 1, vitre: '#ffcf6a' }), on = [0, 1, 2].map(() => li(W, '', '#ffd23f', 16)), gr = new Perso(W, 'fouilleur'), pt = new Perso(W, 'fouilleur', { graine: 2 }), ab = abatjour(W); W.insertBefore(pa(W, 'M690,1010 L-100,860 V1300 L690,1060Z', FX.lin(svg, [[0, '#fff6c0', .1], [1, '#fff6c0', .7]]), 0), gr.m.root);
    c.on((t, k, dt) => { ca.set(960, 1160, .8, -1, 0, t); const q = sin(t * 60) * 3; on.forEach((e, i) => { const R = 60 + i * 50 + (t * 260) % 50; e.setAttribute('d', `M${600 - R * .5},${900 - R} Q${600 - R},900 ${600 - R * .5},${900 + R}`); e.style.opacity = 1.1 - R / 230; }); const X = lerp(470, 235, k), X2 = lerp(800, 640, k); gr.set(J(run(dt * 19), { turn: .35, tor: 24, face: 'terreur' }), X, 1290, -1, 1.35, t); const p = run(dt * 23 + 1); pt.set(J(p, { turn: .35, tor: 12, nua: 100 + sin(t * 20) * 30, nfa: 20, fua: 120, ffa: 10, hand: 'open' }), X2, 1300, -1, 1.02, t); const h = pt.at('head'); tf(ab, h[0], h[1] - 16, 1, 1, sin(t * 19) * 10); });
    C.nuage(c, W, 620, 1290, 'L30%52', '#8f8fc0', 1, .7, 12); C.nuage(c, W, 480, 1290, 'L30%72', '#8f8fc0', 1, .7, 14); mot(c, 'AAAAAH !', 560, 420, -6, 'L30%56', 's7e', '#ff5a5a', 125);
  });

  // =========================================================== s8 : le nom
  plan(sc.s8, 's8', L(32), [[0, 540, 800, 1.04, -2], [.5, 520, 820, 1.06, 2], [.66, 490, 830, 1.13, -3], [1, 500, 820, 1.09, 0]], c => {
    const { W, svg } = c, cb = C.cabine(W, svg); const st = [...Array(8)].map((_, i) => re(cb.vitre, 0, 0, 24, 90, '#ffd27a', 0)); const cof = C.coffre(cb.pl), ce = ceinture(cb.pl); re(ce[2], -30, -20, 60, 40, '#e8343d', 7, 8); const v = C.volant(cb.dev), y = new Perso(cb.pl, 'yanis', { sansGants: 1, brasSur: cb.dev }); const B = T('L31%64');
    c.on(t => { const z = sin(t * 23) * 7, g = si(t, 'L31%46', .5), imp = Math.exp(-abs(t - B) * 5), a = lerp(sin(t * 9) * 3, -17, g) + (t > B ? 9 * (1 - Math.exp(-(t - B) * 5)) + sin((t - B) * 22) * 4 * Math.exp(-(t - B) * 3) : 0), cx = lerp(300, 205, g); cof.set(cx, 1190 + z * .6, 1.12, { rot: a, roue: t * 300 }); const d = `M470,740 Q${330 - g * 30},${900 - g * 20} 170,1150`; ce[0].setAttribute('d', d); ce[1].setAttribute('d', d); tf(ce[2], 180, 1130, 1, 1, 40); st.forEach((e, i) => { const q = (t * 2.4 + i / 8) % 1; e.setAttribute('x', n1(335 + q * 400)); e.setAttribute('y', 440 + (i % 3) * 30); e.setAttribute('opacity', .8); }); tf(v, 740, 1190 + z, 1.05, 1.05, sin(t * 9) * 14); y.set({ turn: .9, face: t > B ? 'peur' : 'effort', tor: 6 + sin(t * 9) * 6, hd: sin(t * 14) * 6, look: t > B ? -.9 : 0, vib: 1 }, 0, 0, 1, 1.75, t, { tete: [740 + sin(t * 9) * 22, 680 + z], n: [610, 1165 + z], f: [860, 1165 + z] }); });
    C.eclats(c, W, 80, 960, 'L31%64', ['#ffd23f', '#fff', '#ff8a3d'], 24, 800, 9, .8); mot(c, 'VROOOM !', 520, 430, -5, 's8+0.1', 'L31%42', '#4fb3ff', 115); mot(c, 'BONG !', 300, 590, 7, 'L31%64', L(32), '#ffd23f', 145);
  });

  // acier du coffre en gros plan, rouille autour d'une plaque nue
  const NU = 'M130,640 L210,560 L420,590 L560,545 L760,580 L910,550 L960,680 L930,860 L960,980 L800,1050 L600,1010 L430,1060 L230,1010 L120,900Z';
  const acier = (W, svg, nu) => { re(W, -500, -400, 2100, 2700, lin(svg, '#d9702a', '#b4501f', '#8f3f1a'), 0); const q = FX.rnd(17); for (let i = 0; i < 70; i++) { const x = -100 + q() * 1280, y = 100 + q() * 1800, r = 16 + q() * 60; el(W, n1(x), n1(y), n1(r), n1(r * .6), ['#e8944a', '#8f3f1a', '#f0a75c', '#a3471c'][i % 4], 0, { opacity: .8, transform: `rotate(${n1(q() * 60 - 30)} ${n1(x)} ${n1(y)})` }); } for (const [x, y] of [[90, 380], [990, 380], [90, 1230], [990, 1230]]) { el(W, x, y, 34, 34, '#8f3f1a', 8); li(W, `M${x - 16},${y - 10} L${x + 16},${y + 10}`, OL, 7); } if (nu) { pa(W, NU, OL, 26); pa(W, NU, lin(svg, '#dfe7ee', '#a9b5c2', '#7f8b99'), 8); li(W, 'M230,650 L520,620 M640,980 L850,960 M190,900 h120 M760,650 h110', '#fff', 5, { opacity: .6 }); } };
  plan(sc.s8, L(32), L(33), [[0, 540, 760, 1.02], [.5, 540, 800, 1.06], [1, 540, 900, 1.08]], c => {
    const { W, svg } = c; re(W, -400, -300, 1900, 2500, lin(svg, '#241f48', '#3a3370', '#1d1838'), 0); const cof = C.coffre(W); re(W, -300, 1120, 1700, 1000, '#4a3d5c', 9); let d = ''; for (let i = 0; i < 26; i++) d += `M${-200 + i * 60},1140 l-30,300 `; li(W, d, '#362b48', 9); const H = T('L32%58'), M = [['M-190,-60 L-120,-130 L-20,-110 L-40,10 L-150,30Z', -150, -40], ['M-20,-110 L90,-140 L180,-70 L60,-10 L-40,10Z', 60, -90], ['M-150,30 L-40,10 L10,110 L-90,130Z', -60, 110], ['M-40,10 L60,-10 L180,-70 L200,40 L110,120 L10,110Z', 150, 60]], pl = G(W), pc = M.map(m => { const g = G(pl); pa(g, m[0], '#e07a30', 9); return [g, m]; }); li(pc[1][0], 'M20,-90 q40,-10 70,6', '#f5b070', 9); li(pc[3][0], 'M60,40 q30,20 70,-10', '#8f3f1a', 9); li(pc[0][0], 'M-140,-50 q30,-30 60,-20', '#8f3f1a', 9);
    c.on(t => { cof.set(540, 1150, 2.5, { nu: t > T('L32%16') }); const k = p01(t, 'L32%16', 'L32%58'), f = t - H; tf(pl, lerp(395, 520, k), lerp(985, 1150, k * k) - sin(k * 3.14) * 330, 1.05, undefined, k * 200); pc.forEach(([g, m], i) => { if (f < 0) { g.setAttribute('transform', ''); return; } const e = 1 - Math.exp(-f * 4); g.setAttribute('transform', `translate(${n1(-m[1] * e * 1.5)},${n1(-m[2] * e * 1.0 + 0)}) rotate(${n1(e * (i - 1.5) * 40)})`); }); });
    C.eclats(c, W, 520, 1150, 'L32%58', ['#e07a30', '#8f3f1a', '#f0a75c'], 20, 520, 11, 1); C.nuage(c, W, 520, 1170, 'L32%58', '#d99a6a', 1.3, .8, 3); mot(c, 'KRAK !', 300, 430, -8, 'L32%14', 'L32%48', '#ff8a3d', 130); mot(c, 'CLING !', 760, 520, 8, 'L32%58', L(33), '#ffd23f', 130);
  });

  plan(sc.s8, L(33), L(34), [[0, 500, 800, 1.06, -4], [1, 570, 800, 1.16, 3]], c => {
    const { W, svg } = c; acier(W, svg, 1); const g = li(W, 'M230,700 v90 l40,-60 M320,790 l30,-80 l34,80 M430,700 v90 M430,700 h44 M520,790 v-86 l50,80 v-86 M640,700 q-50,44 0,90 M700,700 v88 h40 M790,790 l34,-88 l34,88 M260,860 h70 M296,860 v84 M380,940 l32,-82 M470,862 l28,80 l30,-84 M590,860 v84 M590,900 h44 M690,944 v-84 h46 M800,860 v84 h44', '#5d6875', 17); const ro = G(W), q = FX.rnd(4); for (let i = 0; i < 30; i++) { const x = 210 + q() * 660, y = 680 + q() * 280; el(ro, n1(x), n1(y), n1(14 + q() * 32), n1(9 + q() * 16), ['#b4501f', '#e8944a', '#8f3f1a'][i % 3], 0); }
    const id = clip(svg, NU), r = G(W, { 'clip-path': id }), br = pa(r, 'M-120,300 H60 L-120,1300 H-300Z', '#fff', 0, { opacity: .7 }), nuit = re(W, -500, -400, 2100, 2700, '#0b0a2a', 0), etc = pa(W, 'M0,-90 L16,-16 L90,0 L16,16 L0,90 L-16,16 L-90,0 L-16,-16Z', '#fff', 6);
    c.on((t, k) => { const u = (k * 1.9) % 1; tf(br, u * 1500, 0); nuit.style.opacity = .5 - .38 * sin(clamp(u * 1.1) * 3.14); g.setAttribute('stroke', C.hexmix('#5d6875', '#2a3440', sin(u * 3.14))); const e = (k * 1.9 + .5) % 1; tf(etc, k < .5 ? 330 : 780, k < .5 ? 690 : 880, sin(e * 3.14) * 1.1, undefined, e * 90); });
  });

  plan(sc.s8, L(34), L(35), [[0, 540, 800, 1], [.6, 540, 800, 1.06], [1, 540, 720, 1.4]], c => {
    const { W, svg } = c; re(W, -400, -300, 1900, 2500, lin(svg, '#2a2450', '#4a3f78', '#1d1838'), 0); re(W, 200, 420, 680, 900, '#5a4a7a', 9, 70); cone(W, svg, 540, 180, 40, 1040, 1300, '#ffe9a8', .7); re(W, 440, 300, 200, 40, '#fff6c8', 8, 16); const av = G(W), y = new Perso(W, 'yanis', { sansGants: 1, brasSur: av }), pl = G(W); pa(pl, 'M-300,1160 Q540,1080 1400,1160 V2200 H-300Z', '#c8642a', 10); pa(pl, 'M230,1160 L330,1130 L560,1140 L790,1126 L860,1170 L840,1290 L560,1300 L250,1286Z', '#b9c4cf', 8); li(pl, 'M320,1200 h70 m20,0 h90 m24,0 h60 m20,0 h120 M340,1245 h110 m20,0 h70 m24,0 h130', '#5d6875', 12); W.appendChild(av); const pu = [...Array(8)].map((_, i) => el(W, 0, 0, 10 + i, 8 + i * .7, i % 2 ? '#e8944a' : '#b4501f', 4)); const F = T('L34%62'); const gris = re(c.top, -20, -20, 1120, 1960, '#8fb4ff', 0);
    c.on(t => { const f = t > F, fr = f ? 0 : sin(t * 17) * 90; y.set({ turn: .85, face: f ? 'stupeur' : t > T('L34%30') ? 'decide' : 'effort', open: .35, tor: f ? 0 : 10, hd: f ? 0 : 12, looky: f ? .9 : 1, look: f ? 0 : fr / 100, fige: f ? 1 : 0, teint: 0 }, 0, 0, 1, 2.35, f ? 0 : t, { tete: [540 + (f ? 0 : fr * .1), 680 - (f ? 10 : 0)], n: [480 + fr, 1150], f: [760, 1130] }); pu.forEach((e, i) => { const q = (t * 2 + i / 8) % 1; vis(e, !f); tf(e, 480 + fr + sin(i * 5) * 90 * q, 1150 - q * 120 + q * q * 200); }); gris.style.opacity = f ? .22 * si(t, 'L34%62', .3) : 0; });
    mot(c, 'FROTT FROTT', 540, 390, -4, L(34), 'L34%44', '#ff8a3d', 80);
  });

  plan(sc.s8, L(35), L(36), [[0, 540, 800, .72, -5], [.16, 540, 800, 1.06, 0], [1, 540, 800, 1.13, 0]], c => {
    const { W, svg } = c; acier(W, svg, 1); const ligne = (s, y, z) => { tx(W, s, 540, y + 7, z, '#f4f8fb', { 'font-family': 'Anton', 'stroke-width': 0, 'letter-spacing': 8 }); tx(W, s, 540, y, z, '#1f2833', { 'font-family': 'Anton', 'stroke-width': 0, 'letter-spacing': 8 }); }; ligne('ANSELME', 790, 190); ligne('TAVERNEL', 995, 180); const r = G(W, { 'clip-path': clip(svg, NU) }), br = pa(r, 'M-120,300 H20 L-160,1300 H-300Z', '#fff', 0, { opacity: .55 }); FX.speed(W, 540, 800, 620, 1500, 40, 'rgba(23,17,27,.8)', L(35), 'L35%60', 40); c.on(t => tf(br, p01(t, 'L35%20', 'L35%75') * 1500, 0)); C.poussiere(c, W, 18, '#ffcf9a', 8);
  });

  plan(sc.s8, L(36), 's8e', [[0, 540, 800, 1], [.3, 540, 800, 1.02], [1, 560, 780, 1.1]], c => {
    const { W, svg } = c; re(W, -300, -300, 1700, 2500, lin(svg, '#3a2f78', '#6a55b0', '#2a2258'), 0); FX.rays(W, 300, 1000, 16, '#a890ff', .25, 8); const bu = G(W); for (const g of [0, 1]) [[620, 560, 330, 230], [400, 520, 150, 130], [850, 520, 120, 130], [520, 400, 170, 110], [760, 400, 160, 110], [500, 720, 170, 100], [760, 710, 170, 110]].forEach(([x, y, a, b]) => el(bu, x, y, a + (g ? 0 : 12), b + (g ? 0 : 12), g ? '#fff3d0' : OL, 0)); for (const [x, y, r] of [[420, 850, 38], [370, 910, 24]]) el(bu, x, y, r, r * .85, '#fff3d0', 8); const dd = G(bu, { 'clip-path': clip(svg, 'M300,300 H985 V806 H300Z') }), a = new Perso(dd, 'anselme'), bal = C.balai(dd), pg = C.pigeon(bu), mi = G(a.ex); for (const [x, y] of [[-22, -8], [-8, -12], [8, -6], [20, -10], [2, 2], [-14, 4]]) el(mi, x, y, 4.5, 3.8, '#eab05f', 2.5); const y = new Perso(W, 'yanis', { sansGants: 1, brasDevant: 1 }); const A = T('L36%36');
    c.on(t => { const e = so(t, L(36), .35), z = t > A; bu.setAttribute('transform', `translate(400,880) scale(${n1((.2 + .8 * e) * 1000) / 1000}) translate(-400,${n1(-880 + sin(t * 2.4) * 8)})`); a.set({ turn: .5, face: 'content', tor: 10, hd: -4 }, 0, 0, -1, 1.9, t, { tete: [625, 530], n: [470, 690] }); tf(bal, 462, 640, 1.05, 1.05, -5); pg.set(810, 760, .85, -1, t, { face: 'joie' }); y.set({ turn: 1, face: z ? 'choc' : 'stupeur', open: .2, hd: z ? -10 + 12 * Math.exp(-(t - A) * 6) : 0, looky: -.8, look: .5, fhand: 'open' }, 0, 0, 1, 2, t, { tete: [285, 1060], f: z ? [375, 985, 1] : [600, 1010, 1] }); });
    C.eclats(c, W, 300, 960, 'L36%36', ['#ffd23f', '#fff'], 12, 500, 6, .45); mot(c, 'PAF !', 800, 1010, 7, 'L36%36', 's8e', '#ffd23f', 130);
  });

  // =========================================================== s9 : la salle déserte
  plan(sc.s9, 's9', L(38), [[0, 540, 800, 1], [.5, 550, 830, 1.04], [1, 560, 800, 1]], c => {
    const { W, svg } = c; const loin = G(W), pres = G(W); C.rue(loin, svg, J(RUES.aube, { graine: 61, y: 1070, astre: [760, 620, 150, 150, '#fff0b0'] })); re(pres, 700, 420, 520, 660, '#f0b8a0', 9); re(pres, 740, 640, 270, 330, '#ffe9a8', 9); for (let i = 0; i < 4; i++) { re(pres, 770, 880 - i * 60, 200, 12, '#a86a3c', 4); for (let j = 0; j < 3; j++) el(pres, 800 + j * 64, 866 - i * 60, 28, 16, '#e0a050', 5); } for (let i = 0; i < 9; i++) pa(pres, `M${690 + i * 60},560 h60 v80 q-30,30 -60,0Z`, i % 2 ? '#fff' : '#e8343d', 7); re(pres, 1050, 640, 130, 440, '#7a3f7c', 9); const et = G(pres); re(et, -80, -56, 160, 112, '#fff', 8, 12); tx(et, '6 €', 0, 32, 90, '#e8343d', { 'font-family': 'Anton', 'stroke-width': 0 }); tf(et, 640, 700, 1.1, 1.1, -7); li(pres, 'M640,640 V560 H700', OL, 9);
    const pav = li(W, '', '#7a4a70', 7), pg = C.pigeon(W), d = C.diable(W), y = new Perso(W, 'yanis'), sa = G(y.ex); C.sandwich(sa, .95); tf(sa, 8, 6, .62, .62, 4); FX.streaks(W, -200, 1280, 500, 1240, 14, 'rgba(255,255,255,.5)', 's9', L(38), 1700);
    c.on((t, k, dt) => { const x = dt * 560; tf(loin, 300 - x * .28, 0); tf(pres, 60 - x * .85, 0); let p = ''; for (let i = 0; i < 16; i++) p += `M${n1(((i * 110 - x * 1.2) % 1760 + 1760) % 1760 - 300)},${1200 + (i % 3) * 36} q34,-22 68,0 `; pav.setAttribute('d', p); const b = abs(sin(dt * 16)) * 10; d.set(560, 1290 - b, 1.02, 17, x * 1.3, { nu: 1, roue: sin(t * 9) * 12 }); y.set(J(run(dt * 14), { turn: .35, face: 'decide', tor: 20, hd: -14 }), 285, 1290, 1, 1.5, t, { n: [d.poignee[0] - 6, d.poignee[1] + 34], f: [d.poignee[0] + 14, d.poignee[1] + 24] }); const q = p01(t, 'L37%30', 'L37%75'); pg.set(lerp(800, 1040, q), 1250 - q * 760, 1.1, 1, t, { face: 'surpris', aile: q > 0 ? 2.2 : 0, bec: .6 }); vis(pg.g, t > T('L37%12')); });
    mot(c, 'TAGADAC !', 740, 410, -6, 'L37%34', 'L37%62', '#ff8a3d', 95); mot(c, 'HUMPF !', 780, 430, 6, 'L37%74', L(38), '#ffd23f', 100);
  });

  const desert = (W, svg) => { C.salle(W, svg, { nuit: 1, y: 980 }); cone(W, svg, 870, 230, 150, 640, 1300, '#cfe0ff', .6); };
  plan(sc.s9, L(38), L(39), [[0, 540, 800, 1.1], [1, 540, 800, .98]], c => {
    const { W, svg } = c; desert(W, svg); const lu = C.lustre(W); re(W, 60, 940, 420, 90, '#3a3560', 8); re(W, 420, 560, 240, 420, '#ffd9a8', 9); const om = pa(W, 'M430,980 H650 L760,1500 H330Z', '#ffd9a8', 0, { opacity: .3 }); re(W, 430, 570, 220, 410, lin(svg, '#ffb08a', '#ffe9b8'), 0); pa(W, 'M420,560 L300,520 V1040 L420,980Z', '#5a3a4a', 9); pa(W, 'M660,560 L780,520 V1040 L660,980Z', '#5a3a4a', 9); const y = new Perso(W, 'yanis'); const os = pa(W, 'M500,985 H575 L640,1400 H470Z', '#0f0c22', 0, { opacity: .5 });
    [[180, 1220, 1.2, -88], [880, 1200, 1.1, 84], [330, 1130, .8, 12], [760, 1110, .8, -95], [560, 1300, 1.35, 100], [960, 1330, 1.4, -8]].forEach(([x, yy, s, r]) => C.chaise(W, x, yy, s, r, '#5a2f50')); C.poussiere(c, W, 60, '#dfe8ff', 5);
    c.on((t, k) => { tf(lu, 760, 400, 1, 1, 10 + sin(t * 1.4) * 4); y.set(J(k < .5 ? walk(t * 8, .6) : {}, { turn: .8, face: 'peur', look: sin(t * 3) }), 540, 965 + Math.min(k, .5) * 50, 1, .62, t); });
    mot(c, 'TOC… TOC…', 300, 420, -5, 'L38%8', 'L38%55', '#8fa0ff', 90, false); mot(c, 'ALLÔ ?', 740, 660, 6, 'L38%60', L(39), '#8fa0ff', 80, false);
  });

  plan(sc.s9, L(39), L(40), [[0, 540, 840, 1], [.5, 540, 820, 1.06], [1, 530, 810, 1.14]], c => {
    const { W, svg } = c; desert(W, svg); C.chaise(W, 900, 1100, 1.3, 95, '#5a2f50'); el(W, 460, 1280, 460, 60, '#cfe0ff', 0, { opacity: .25 }); const av = G(W), y = new Perso(W, 'yanis', { brasSur: av, sansGants: 1 }), a = C.balai(W, 1), b = C.balai(W, 2); W.appendChild(av); const la = goutte(W);
    c.on(t => { const p = si(t, 'L39%26', .7); y.set(J(P.kneel, { turn: .45, face: p > .5 ? 'triste' : 'choc', tor: lerp(34, 12, p), hd: lerp(20, 14, p), looky: 1, look: .4, hand: 'fist' }), 430, 1300, 1, 1.72, t, { n: [lerp(500, 400, p), lerp(1230, 1010, p)], f: [lerp(720, 700, p), lerp(1230, 970, p)] }); const h = y.at('hand'), f = y.at('fhand'); a.setAttribute('transform', `translate(${n1(h[0])},${n1(h[1])}) rotate(${n1(lerp(-88, -38, p))}) scale(1.35) translate(0,90)`); b.setAttribute('transform', `translate(${n1(f[0])},${n1(f[1])}) rotate(${n1(lerp(-82, -26, p))}) scale(1.35) translate(0,-70)`); const H = y.at('head'), q = p01(t, 'L39%70', L(40)); vis(la, q > 0); tf(la, H[0] + 66, H[1] + 62 + q * q * 420, .9); });
    C.poussiere(c, W, 30, '#dfe8ff', 12); mot(c, 'SCRRR…', 760, 480, 6, 'L39%18', 'L39%50', '#a46fc0', 100);
  });

  plan(sc.s9, L(40), 's9e', [[0, 540, 800, 1.3, -6], [1, 540, 800, 1, 3]], c => {
    const { W, svg } = c; for (let i = 0; i < 14; i++) { re(W, -500 + i * 160, -500, 160, 3000, i % 2 ? '#7a5a4c' : '#86655a', 7); li(W, `M${-440 + i * 160},${100 + (i * 313) % 900} q30,70 0,150 M${-400 + i * 160},${500 + (i * 217) % 800} v180`, '#5a4038', 6); el(W, -420 + i * 160, 200 + (i * 431) % 1200, 9, 9, '#4a342c', 0); }
    el(W, 540, 800, 620, 660, halo(svg, '#e8dcc0', .95), 0); el(W, 540, 780, 500, 440, '#d9cbb0', 0, { opacity: .75 }); const q = FX.rnd(8); for (let i = 0; i < 60; i++) el(W, n1(60 + q() * 960), n1(340 + q() * 940), n1(3 + q() * 8), n1(3 + q() * 6), '#f5ecd6', 0, { opacity: .7 }); const ms = [['NE', 590, 230], ['VENDS', 820, 230], ['PAS', 1050, 230]].map(([s, y, z]) => { const g = G(W); tx(g, s, 0, 0, z, '#5a3f34', { stroke: '#f7efdc', 'stroke-width': 26, 'letter-spacing': 10 }); return [g, y]; });
    const om = G(W, { opacity: .5 }); pa(om, 'M-150,900 Q-170,420 -70,360 Q-120,300 -110,220 Q-150,150 -90,120 Q-70,50 0,64 Q70,40 96,110 Q150,150 112,220 Q120,300 70,360 Q180,420 160,900Z', '#1a1020', 0); const ve = li(W, '', '#fff7e4', 9, { opacity: .7 }); const bris = C.balai(W, 2); tf(bris, 170, 1190, .95, .95, 70);
    c.on((t, k) => { ms.forEach(([g, y], i) => { const e = si(t, `L40%${[10, 24, 38][i]}`, .3); tf(g, 540 + (i - 1) * 30, y, 1 + (1 - e) * .12, undefined, -4 + i * 3); g.style.opacity = .25 + .75 * e; }); tf(om, lerp(1000, 860, eio(k)) + sin(t * 2) * 6, lerp(760, 560, eio(k)), 1.25, 1.25, -8); let d = ''; for (let i = 0; i < 5; i++) { const x = ((t * 520 + i * 330) % 1700) - 400; d += `M${n1(x)},${430 + i * 190} q60,-34 120,0 t120,0 `; } ve.setAttribute('d', d); });
  });

  // =========================================================== s10 : la porte
  const porteFond = (W, svg) => { re(W, 250, 250, 560, 760, '#2a1c30', 12, 10); };
  plan(sc.s10, 's10', L(42), [[0, 540, 800, 1], [.6, 540, 800, 1.04], [.68, 540, 800, 1.12], [1, 540, 800, 1.16]], c => {
    const { W, svg } = c; C.salle(W, svg, { nuit: 1, y: 1010, fenetres: 0 }); porteFond(W, svg); re(W, 262, 262, 536, 740, lin(svg, '#ff9a7a', '#ffe0a0'), 0); el(W, 530, 800, 300, 300, halo(svg, '#fff6c8', .8), 0); const lu = pa(W, 'M262,1010 H798 L1060,1700 H0Z', '#ffcf9a', 0, { opacity: .45 }), po = G(W); re(po, 0, 0, 536, 742, '#6d3f2e', 10); re(po, 50, 50, 190, 290, '#7d4a36', 7, 8); re(po, 296, 50, 190, 290, '#7d4a36', 7, 8); re(po, 50, 400, 190, 290, '#7d4a36', 7, 8); re(po, 296, 400, 190, 290, '#7d4a36', 7, 8); el(po, 490, 380, 18, 18, '#ffc83a', 6);
    const nr = re(W, -500, -400, 2100, 2700, '#07061a', 0), y = new Perso(W, 'yanis', { sansGants: 1, brasDevant: 1 }), B = T('L41%68');
    c.on(t => { const k = clamp((t - T('L41%38')) / (B - T('L41%38'))), z = k ** 2.6, ap = t > B; po.setAttribute('transform', `translate(262,262) scale(${n1(Math.max(.05, z) * 1000) / 1000},1)`); lu.style.opacity = .45 * (1 - z); nr.style.opacity = z * .62; const s = ap ? Math.exp(-(t - B) * 5) : 0; y.set({ turn: .9, face: ap ? 'terreur' : k > .02 ? 'choc' : 'triste', look: ap ? -1 : k > .02 ? -.9 : 0, looky: ap ? 0 : k > 0 ? 0 : .9, hd: ap ? -4 : 8 - k * 8, sq: 1 + .09 * s, hand: 'open', fhand: 'open', vib: ap ? 1.4 : 0, open: .5 }, 0, 0, 1, 2.35, t, { tete: [540, 790 - s * 60], n: ap ? [185, 800 - s * 60, 1] : [430, 1240], f: ap ? [895, 800 - s * 60, 1] : [650, 1240] }); });
    mot(c, 'BLAM !', 540, 415, -5, 'L41%68', L(42), '#ff5a5a', 145);
  });

  plan(sc.s10, L(42), L(43), [[0, 540, 820, 1], [.45, 540, 800, 1.06], [1, 540, 760, 1.18]], c => {
    const { W, svg } = c; re(W, -400, -300, 1900, 2500, lin(svg, '#0b0920', '#1d1840', '#0b0920'), 0); const f = G(W); FX.rays(f, 540, 640, 16, '#8f9cff', .2, 3); el(W, 540, 720, 560, 640, halo(svg, '#a9b6ff', .95), 0); re(W, 270, 330, 540, 860, '#cfd8ff', 0); li(W, 'M270,1190 V330 H810 V1190 M540,330 V1190', '#4a4f8a', 16); pa(W, 'M270,1190 H810 L1200,2000 H-120Z', '#7f8ce0', 0, { opacity: .5 }); re(W, -400, 1190, 1900, 6, OL, 0); const om = pa(W, '', '#07061a', 0, { opacity: .75 }), co = new Perso(W, 'corvane', { toon: { skin: '#2e2546', skinD: '#1d1732', shirt: '#1c1230', shirtD: '#120b20', pants: '#160e26', tie: '#07060f' } }); const ye = [el(W, 0, 0, 9, 6, '#fff6a0', 0), el(W, 0, 0, 9, 6, '#fff6a0', 0)], gl = [el(W, 0, 0, 40, 26, halo(svg, '#ffe45a', .9), 0), el(W, 0, 0, 40, 26, halo(svg, '#ffe45a', .9), 0)];
    c.on((t, k) => { const w = p01(t, 'L42%8', 'L42%62'), m = si(t, 'L42%66', .5), s = lerp(1.05, 1.34, eio(w)), Y = lerp(1200, 1290, w); om.setAttribute('d', `M480,${Y - 10} H610 L${760 + w * 100},2000 H${320 - w * 100}Z`); co.set(J(w > 0 && w < 1 ? walk(w * 18.8, .7) : {}, { turn: .94, face: 'menace', hd: 4, hand: 'open', fhand: 'open' }), 545, Y, 1, s, t, { n: [545 - lerp(130, 285, m) * s / 1.2, Y - lerp(270, 430, m) * s, m > .3 ? 1 : -1], f: [545 + lerp(130, 285, m) * s / 1.2, Y - lerp(270, 430, m) * s, m > .3 ? 1 : -1] }); const h = co.at('head'), z = co.m.s; const cl = t % 2.3 < .1; [-1, 1].forEach((q, i) => { tf(ye[i], h[0] + q * 21 * z, h[1] - 3 * z, z * (cl ? .1 : 1.1)); tf(gl[i], h[0] + q * 21 * z, h[1] - 3 * z, z * (1 + .15 * sin(t * 5))); }); });
    mot(c, 'TAC… TAC… TAC…', 540, 1150, -3, 'L42%10', 'L42%52', '#8fa0ff', 90, false);
  });

  // la clé, puis la main
  plan(sc.s10, L(43), 'L43%40', [[0, 540, 800, 1], [1, 540, 800, 1.18]], c => {
    const { W, svg } = c; re(W, -400, -300, 1900, 2500, lin(svg, '#3a2030', '#6d3f3a', '#2a1626'), 0); li(W, 'M130,-300 V2200 M960,-300 V2200', '#24121e', 12); re(W, 430, 440, 330, 720, '#c9963a', 12, 40); re(W, 460, 470, 270, 660, 'none', 0, 26, { stroke: '#8a5f14', 'stroke-width': 8 }); el(W, 595, 560, 62, 62, '#ffd667', 10); el(W, 595, 830, 48, 48, '#1a0f16', 9); pa(W, 'M575,850 H615 L632,980 H558Z', '#1a0f16', 9); const cl = G(W); re(cl, -250, -14, 260, 28, '#d9dde4', 8, 8); el(cl, -290, 0, 66, 66, '#d9dde4', 10); el(cl, -290, 0, 30, 30, '#6d3f3a', 9); const mg = G(W); C.main(mg, { ferme: 1, bague: 1, poignet: '#f4f1ea' });
    c.on(t => { const a = si(t, 'L43%12', .35) * 90; tf(cl, 600, 840, 1, 1 - .45 * sin(a * Math.PI / 180), 0); tf(mg, 150 + sin(t * 9) * 2, 850, 1.05, 1.05, a * .16); });
    mot(c, 'CLIC CLAC !', 540, 440, -5, 'L43%16', 'L43%40', '#ffd23f', 150);
  });
  plan(sc.s10, 'L43%40', L(44), [[0, 540, 800, 1], [1, 535, 810, 1.07]], c => {
    const { W, svg } = c; re(W, -400, -300, 1900, 2500, lin(svg, '#1a1438', '#4a2a5a', '#1a1438'), 0); el(W, 700, 800, 620, 620, halo(svg, '#c94f6a', .5), 0); re(W, -400, 1210, 1900, 900, '#241a3a', 9); const cof = C.coffre(W), y = new Perso(W, 'yanis'), go = goutte(W), mg = G(W); C.main(mg, { bague: 1, poignet: '#f4f1ea' }); const ec = pa(W, 'M0,-60 L12,-12 L60,0 L12,12 L0,60 L-12,12 L-60,0 L-12,-12Z', '#fff6c8', 5);
    c.on((t, k) => { cof.set(790, 1290, 1.35, { nu: 1 }); y.set({ turn: .92, face: 'peur', vib: 2.4, look: -.9, tor: 2, hand: 'open', fhand: 'open' }, 690, 1330, 1, 1.5, t, { n: [440, 740 + sin(t * 40) * 5, 1], f: [945, 740 + sin(t * 43) * 5, 1] }); const X = lerp(-300, 120, eio(k)); tf(mg, X, 1080 + sin(t * 3) * 10, 1.15, 1.15, -6 + sin(t * 4) * 3); const h = y.at('head'), q = (t * 1.6) % 1; tf(go, h[0] + 105, h[1] - 40 + q * 150, 1); go.style.opacity = 1 - q; const u = p01(t, 'L43%62', 'L43%90'); tf(ec, X + 214, 1030, sin(u * 3.14) * 1.2, undefined, u * 100); });
    mot(c, 'BOUM BOUM', 270, 440, -6, 'L43%46', L(44), '#ff5a5a', 82);
  });

  plan(sc.s10, L(44), L(45), [[0, 540, 800, 1], [1, 540, 800, 1.04]], c => {
    const { W, svg } = c; const g1 = G(W, { 'clip-path': clip(svg, 'M-100,-200 H560 L480,2100 H-100Z') }), g2 = G(W, { 'clip-path': clip(svg, 'M560,-200 H1200 V2100 H480Z') }), a = G(g1), b = G(g2);
    re(a, -400, -300, 1500, 2600, lin(svg, '#33406a', '#6d7aa0', '#2a3050'), 0); li(a, [...Array(8)].map((_, i) => `M-300,${400 + i * 150} H700`).join(' '), '#27304f', 8); cone(a, svg, 260, 100, 0, 540, 1250, '#dfe8ff', .55); el(a, 270, 980, 230, 60, '#1a2038', 0, { opacity: .6 }); const ec = G(a); li(ec, 'M80,1010 Q100,800 230,860 Q360,930 300,1010 Q220,1090 170,980 Q160,860 330,820 Q450,810 440,930 L450,1100', OL, 78); li(ec, 'M80,1010 Q100,800 230,860 Q360,930 300,1010 Q220,1090 170,980 Q160,860 330,820 Q450,810 440,930 L450,1100', '#dd2c36', 62); li(ec, 'M80,1010 Q100,800 230,860 Q360,930 300,1010 Q220,1090 170,980 Q160,860 330,820 Q450,810 440,930 L450,1100', '#a81722', 62, { 'stroke-dasharray': '9 42', 'stroke-linecap': 'butt' }); li(ec, 'M424,1134 v44 M442,1134 v50 M460,1134 v50 M478,1134 v42', OL, 14); li(ec, 'M424,1134 v44 M442,1134 v50 M460,1134 v50 M478,1134 v42', '#dd2c36', 7); const lun = G(a); el(lun, -36, 0, 32, 32, 'rgba(220,240,255,.35)', 0, { stroke: OL, 'stroke-width': 8 }); el(lun, 40, 0, 32, 32, 'rgba(220,240,255,.35)', 0, { stroke: OL, 'stroke-width': 8 }); li(lun, 'M-4,0 h12 M50,-20 l-16,22 l20,8', OL, 6); tf(lun, 170, 1190, 1, 1, 14);
    re(b, 300, -300, 1100, 2600, '#c8642a', 0); re(b, 560, 420, 700, 860, '#6d2c10', 12, 14); re(b, 600, 460, 700, 780, '#08060e', 9); pa(b, 'M600,460 L720,570 V1130 L600,1240Z', '#1c1426', 0); pa(b, 'M600,1240 L720,1130 H1300 V1240Z', '#2a1f34', 0); const oe = G(b); const w = [el(oe, -34, 0, 22, 26, '#fff6a0', 0), el(oe, 34, 0, 22, 26, '#fff6a0', 0)], qp = [el(oe, -30, 2, 8, 11, OL, 0), el(oe, 38, 2, 8, 11, OL, 0)]; const ar = C.araignee(b), fil = li(b, '', '#cfc6d6', 4); li(W, 'M560,-200 L480,2100', OL, 34); li(W, 'M560,-200 L480,2100', '#fbf3e4', 16); const q = tx(W, '?', 0, 0, 460, '#ffd23f');
    c.on((t, k) => { a.setAttribute('transform', `translate(270,950) scale(${n1((1 + k * .22) * 1000) / 1000}) translate(-270,-950)`); b.setAttribute('transform', `translate(840,850) scale(${n1((1 + k * .22) * 1000) / 1000}) translate(-840,-850)`); tf(ec, 0, sin(t * 2) * 3); vis(oe, false); const yy = lerp(470, 720, eio(k)) + sin(t * 3) * 12; ar(860, yy, 1.2, sin(t * 2) * 10, t); fil.setAttribute('d', `M860,440 V${n1(yy - 30)}`); const e = clamp((t - T('L44%64')) / .3); vis(q, e > 0); tf(q, 525, 860, (e < 1 ? e * 1.15 : 1 + .04 * sin(t * 6)), undefined, sin(t * 3) * 5); });
    mot(c, 'TIC', 250, 460, -8, 'L44%6', 'L44%26', '#dfe8ff', 110, false); mot(c, 'TAC', 780, 380, 8, 'L44%30', 'L44%52', '#dfe8ff', 110, false);
  });

  plan(sc.s10, L(45), 's10e', [[0, 540, 800, 1.12], [.18, 540, 800, 1], [1, 540, 800, 1.05]], c => {
    const { W, svg } = c; re(W, -400, -300, 1900, 2500, lin(svg, '#e8343d', '#ff8a3d', '#8a1f3a'), 0); pa(W, 'M540,-300 H1500 V2200 H420Z', lin(svg, '#2a1a5a', '#6a3f96', '#1d1240'), 0); FX.rays(W, 540, 800, 18, '#fff', .14, 3); el(W, 540, 700, 1100, 1100, FX.dots(svg, '#17111b', 36, 9, .28), 0); re(W, -400, 1230, 1900, 900, '#241a3a', 9); const cof = C.coffre(W), y = new Perso(W, 'yanis'), co = new Perso(W, 'corvane');
    c.on(t => { cof.set(520, 1270, 1.25, { nu: 1, open: 0 }); const z = t < T('L45%30') ? t : T('L45%30') + (t - T('L45%30')) * .12; y.set({ turn: .4, face: 'decide', tor: 10, nth: 18, fth: -20 }, 235, 1310, 1, 1.52, z, { n: [430, 960], f: [420, 920] }); co.set({ turn: .4, face: 'menace', tor: 14, nth: 16, fth: -18, hand: 'open' }, 850, 1310, -1, 1.4, z, { n: [640, 860], f: [700, 960] }); });
    re(W, 40, 312, 960, 1000, 'none', 0, 6, { stroke: '#fbf3e4', 'stroke-width': 16 });
    // la porte du coffre se referme sur l'écran
    const po = G(c.top), B = T('L45e+0.1'); re(po, -1100, -20, 1100, 1960, lin(svg, '#d9702a', '#b4501f', '#8f3f1a'), 14); const rd = FX.rnd(31); for (let i = 0; i < 60; i++) el(po, n1(-1060 + rd() * 1020), n1(rd() * 1900), n1(18 + rd() * 56), n1(12 + rd() * 30), ['#e8944a', '#8f3f1a', '#f0a75c', '#7d8794'][i % 4], 0, { opacity: .8 }); re(po, -1030, 60, 960, 1800, 'none', 0, 20, { stroke: OL, 'stroke-width': 10 }); const ro = G(po), A5 = [0, 72, 144, 216, 288].map(a => `M0,0 L${n1(cos(a * .01745) * 270)},${n1(sin(a * .01745) * 270)}`).join(' '); el(ro, 0, 0, 230, 230, '#8a5f14', 14); el(ro, 0, 0, 190, 190, '#e2ae3a', 9); li(ro, A5, OL, 66); li(ro, A5, '#ffd667', 38); el(ro, 0, 0, 66, 66, '#ffe9a8', 14);
    const nr = re(c.top, -20, -20, 1120, 1960, '#08060e', 0), fin = tx(c.top, 'À SUIVRE…', 0, 0, 170, '#ffd23f');
    c.on(t => { const k = clamp((t - B + .55) / .55), z = k ** 2.4, ap = t - B; vis(po, k > 0); po.setAttribute('transform', `translate(1090,0) skewY(${n1((1 - z) * -10)}) scale(${n1(Math.max(.02, z) * 1000) / 1000},1)`); tf(ro, -550, 800, 1, 1, ap > .08 ? eio(clamp((ap - .08) / .4)) * 200 : 0); nr.style.opacity = si(t, B + .4, .2); vis(fin, t > B + .55); tf(fin, 515, 830, .8 + .2 * so(t, B + .55, .2) + .015 * sin(t * 4), undefined, -4); });
  });

  // =========================================================== chocs et éclairs sur l'image entière
  for (const [a, d, m] of [['L1+0.3', .3, 14], ['L2%78', .35, 20], ['L3%30+0.06', .2, 10], ['L3%62+0.06', .25, 14], ['L6%22', .2, 10], ['L6%84', .5, 26], ['L8%40', .25, 14], ['L11%62+0.42', .3, 16], ['L13%46', .4, 22], ['L16%58', .4, 20], ['L19%10', .4, 26], ['L21%34', .35, 22], ['L22%78', .5, 14], ['L25%54', .3, 22], ['L26%52', .35, 22], ['L27%60+0.22', .25, 14], ['L30%16', 1.3, 16], ['s8+0.1', 1.4, 12], ['L31%64', .6, 36], ['L32%58', .3, 14], ['L35-0.05', .5, 26], ['L36%36', .35, 20], ['L41%68', .7, 40], ['L43%16', .2, 10], ['L45e+0.1', .5, 38]]) S.shake(a, d, m);
  S.impact('L2%78'); S.impact('L31%64'); S.impact('L41%68'); S.impact('L35-0.03', 2);
  S.flashAt('L1+0.32', .7, .3); S.flashAt('L30%16', .5, .2); S.flashAt('L36-0.05', .5, .3); S.flashAt('L45-0.05', .9, .3);
};

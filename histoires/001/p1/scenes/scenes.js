// Le coffre à dix euros, partie 1. Un plan par phrase, calé sur L0, L1...
window.buildEpisode = (world, S) => {
  const C = window.Commun, {OL, E, G, path, line, rect, ell, tf, show, clamp, lerp, n, Tete, LOOKS, passant, Perso, Coffre, Valise, Main, MAINS, Camion, Voiture, CamionFace} = C;
  const {T, ups, eout, eio, prog} = S, P = Toon.P, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const po = (...a) => Object.assign({}, ...a);
  const back = x => { x = clamp(x); return 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2); };
  const parle = t => .25 + .6 * abs(sin(t * 11) * sin(t * 4.3 + 1));

  // cou, épaules et capuche de Yanis pour les gros plans, placés sous la tête (x, y, s)
  const buste = (W, tete, x, y, s) => {
    const g = G(W, {transform: `translate(${x},${y}) scale(${s})`}); W.insertBefore(g, tete.g);
    path(g, 'M-190,520 Q-180,150 -84,104 L84,104 Q190,150 200,520 Z', '#f58220', 4.5); path(g, 'M-24,30 H34 V100 H-24 Z', '#a56c40', 4.5);
    path(g, 'M-86,112 C-96,66 -50,50 -30,56 Q4,84 40,56 C64,50 104,68 88,112 Q0,164 -86,112 Z', '#e07112', 4.5); line(g, 'M-26,132 L-32,190 M30,132 L34,186', '#fff3df', 5); return g;
  };
  // un plan : visible de a à b ; W suit la caméra, H reste fixe
  const plan = (sc, a, b, cams, build) => {
    const A = T(a), B = T(b), F = G(sc.svg), W = G(F), H = G(F);
    ups.push(t => { const on = t >= A && t < B; show(F, on); if (on) F.setAttribute('transform', `translate(${n(540 + sin(t * 1.3) * 5)},${n(860 + cos(t * 1.7) * 4)}) scale(1.012) translate(-540,-860)`); });
    FX.cam(W, cams);
    const anim = fn => ups.push(t => { if (t >= A && t < B) fn(t, (t - A) / (B - A)); });
    build({W, H, svg: sc.svg, anim, A, B});
  };
  // mot de bruitage sur une étoile
  const mot = (g, anim, txt, x, y, size, rot, at, until, fill = '#ffd23f', encre = '#fff') => {
    const A = T(at), B = T(until), q = G(g), w = txt.length * size * .23 + size * .35, h = size * .62, r = FX.rnd(txt.length * 97 + Math.round(x)); let d = '';
    for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, k = i % 2 ? .98 + r() * .1 : 1.24 + r() * .22; d += (i ? 'L' : 'M') + n(cos(a) * w * k) + ',' + n(sin(a) * h * k * (i % 2 ? 1 : 1.12)); }
    path(q, d + 'Z', fill, 9);
    const tx = E('text', {x: 0, y: size * .35, 'text-anchor': 'middle', 'font-family': 'Bangers, Anton, sans-serif', 'font-size': size, fill: encre, stroke: OL, 'stroke-width': size * .12, 'paint-order': 'stroke fill', 'stroke-linejoin': 'round'}, q); tx.textContent = txt;
    anim(t => { const on = t >= A && t < B; show(q, on); if (on) tf(q, x, y, back((t - A) / .3) * (1 + sin(t * 9) * .015), rot + sin(t * 5) * 1.2); });
    return q;
  };
  // petit texte sans étoile (tic-tac, reniflements...)
  const petit = (g, anim, txt, x, y, size, rot, at, until, fill = '#fff') => {
    const A = T(at), B = T(until), q = G(g), tx = E('text', {'text-anchor': 'middle', 'font-family': 'Bangers, Anton, sans-serif', 'font-size': size, fill, stroke: OL, 'stroke-width': size * .16, 'paint-order': 'stroke fill', 'stroke-linejoin': 'round'}, q); tx.textContent = txt;
    anim(t => { const on = t >= A && t < B; show(q, on); if (on) tf(q, x + sin(t * 6) * 4, y - (t - A) * 12, back((t - A) / .25), rot + sin(t * 8) * 3); });
  };
  const nuit = (H, svg, op = .55, coul = '#070a24') => rect(H, -100, -100, 1280, 2120, FX.rad(svg, [[0, coul, 0], [.45, coul, op * .35], [1, coul, op]], .5, .45, .75), 0);
  const bulleReve = (W, anim, cx, cy, rx, ry, pts, at, fill = '#fff') => {
    const g = G(W), dots = pts.map(([x, y, r]) => ell(g, x, y, r, r, fill, 7)), b = G(g); C.nuage(b, cx, cy, rx, ry, fill); const A = T(at);
    anim(t => { dots.forEach((d, i) => show(d, t > A - .25 + i * .1)); show(b, t > A); const k = back((t - A) / .4), f = sin(t * 1.8) * 5; b.setAttribute('transform', `translate(${cx},${n(cy + f)}) scale(${n(k * 1000) / 1000}) translate(${-cx},${-cy})`); });
    return b;
  };
  const vapeur = (g, anim, x, y, dx, dy, nb = 4, r = 34, coul = '#fff', op = .8) => { const e = [...Array(nb)].map(() => ell(g, 0, 0, r, r, coul, 0)); anim(t => e.forEach((c, i) => { const k = (t * .7 + i / nb) % 1; tf(c, x + dx * k + sin(t * 3 + i) * 8, y + dy * k, .3 + k * 1.1); c.setAttribute('opacity', n(op * (1 - k) * 100) / 100); })); };
  const ombre = (g, x, y, rx, op = .28) => ell(g, x, y, rx, rx * .13, '#17111b', 0, {opacity: op});

  // ================================================================== s1 : l'accroche
  {
    const sc = S.scene(world, 's1', 'cut');
    plan(sc, 's1', 'L1-0.1', [['s1', 540, 860, 1.02], ['L0%60', 560, 880, 1.06], ['L1', 610, 960, 1.2]], ({W, svg, anim}) => {
      C.marche(W, svg, 1040);
      const v = new Perso(W, 'vendeur');
      rect(W, 330, 1230, 1100, 900, '#a9683e', 8); rect(W, 300, 1200, 1100, 50, '#c98a55', 8); line(W, 'M330,1330 H1300 M330,1450 H1300', '#7f4a28', 6);
      const c = new Coffre(W), y = new Perso(W, 'yanis'), b = C.billet(W, 210), mouche = G(W);
      for (const s of [-1, 1]) ell(mouche, s * 10, -6, 12, 7, '#dfeaf8', 3); ell(mouche, 0, 0, 8, 10, OL, 0);
      anim(t => {
        const k = prog(t, 'L0%55', 'L0%95'), w = sin(t * 5) * 6;
        v.set({turn: .8, nua: 34, nfa: 96, fua: 34, ffa: 96, tor: 2}, ['ruse', {m: 'grand', mo: .3, px: -1}], 800, 1420, -1, 1.5, t);
        c.set(690, 1212, 1.4, 0, {ouv: .8 + .2 * k + sin(t * 3) * .03});
        y.set({tor: 6, turn: .4, nua: 92 + w * .4, nfa: 12, fua: 20, ffa: 60, hd: 4 + k * 8, hand: 'fist'}, k < .4 ? ['joie', {py: 2}] : ['choc', {py: 5, ps: .8}], 235, 1760, 1, 1.9, t);
        const h = y.at('hand'); tf(b, h[0] + 82, h[1] - 14, 1, -8 + w);
        const q = clamp((t - T('L0%55')) / 1.1); show(mouche, q > 0); tf(mouche, 690 + sin(t * 6) * 50, 1090 - q * 420, 1 + abs(sin(t * 30)) * .2, sin(t * 6) * 20);
      });
      mot(W, anim, 'VIDE !', 720, 560, 130, -6, 'L0%72', 'L1', '#e8504a');
    });
    plan(sc, 'L1-0.1', 's1e', [['L1-0.1', 540, 860, 1.12], ['L1%45', 540, 860, 1], ['s1e', 540, 800, 1.1]], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#3a1a5c'], [.55, '#8a3a7a'], [1, '#2a1240']]);
      const r = G(W); FX.rays(r, 540, 900, 18, '#ffd23f', .5, 9);
      const y = new Perso(W, 'yanis', .85); rect(W, -500, 1262, 2080, 1000, '#3a1f4c', 9); line(W, 'M-500,1330 H1580', '#5a3470', 8); const v = new Valise(W, svg);
      const m = [1, -1].map(s => { const g = G(W); path(g, 'M-420,420 L-70,30 L20,110 L-230,520 Z', '#5b2a86', 9); path(g, 'M-96,8 L-46,-24 L50,86 L6,122 Z', '#f4f1ea', 8); path(g, 'M-60,-10 Q-50,-86 20,-92 Q80,-92 84,-50 Q88,40 30,84 Q-20,70 -60,-10 Z', '#2d2836', 9); line(g, 'M34,-84 q22,30 14,64 M4,-88 q22,30 14,72', '#6a6278', 6); return [g, s]; });
      anim(t => {
        const k = eout(prog(t, 'L1%32', 'L1%55')), bob = sin(t * 14) * 2 * k;
        r.setAttribute('opacity', k);
        y.set({turn: .9, tor: 0, nua: 48, nfa: 112, fua: 48, ffa: 112, hd: 6, hand: 'open', fhand: 'open'}, k < .4 ? ['curieux', {py: 5}] : ['choc', {py: 4, mo: 1.4, etoile: .8}], 540, 1690 - 20 * k, 1, 2.1, t);
        v.set(540, 1290 + bob, 1.32, 0, k);
        m.forEach(([g, s]) => g.setAttribute('transform', `translate(${540 - s * (276 - 6 * k)},${n(1150 - 10 * k + bob)}) scale(${s},1)`));
      });
      const et = C.etincelles(W, [[250, 930, 1.3], [820, 900, 1.5], [420, 1050], [690, 1040, 1.2], [160, 700], [930, 660]], '#fff6c0'); anim(t => et(t, prog(t, 'L1%40', 'L1%60')));
      mot(H, anim, 'CLIC !', 790, 400, 100, 8, 'L1%32', 'L1%62', '#4fb3ff');
    });
  }

  // ================================================================== s2 : la vie de Yanis
  {
    const sc = S.scene(world, 's2', 'zoom');
    plan(sc, 's2', 'L3-0.1', [['s2', 540, 860, 1], ['L2%50', 480, 860, 1.08], ['L3', 600, 860, 1.16]], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#8b96a6'], [.5, '#c3cad2'], [1, '#a4abb4']]); C.nuages(W, '#aab3be', 380);
      FX.skyline(W, -200, 1300, 960, '#8d97a5', 21, 140, 380, '#c8cfd6').setAttribute('opacity', .8);
      rect(W, -500, 950, 2080, 1500, '#7f858f', 7); line(W, 'M-60,1420 L120,960 M1140,1420 L960,960 M540,1500 V1380', '#d8dce2', 12);
      // l'arrière grand ouvert du camion
      ombre(W, 540, 1330, 560, .4);
      for (const x of [150, 800]) rect(W, x, 1190, 130, 150, '#2a2430', 8, {rx: 20});
      path(W, 'M70,1230 V470 Q74,420 124,416 H956 Q1006,420 1010,470 V1230 Z', '#93cdea', 10); rect(W, 140, 490, 800, 640, '#33566e', 9);
      path(W, 'M140,490 L230,560 V1040 L140,1130 Z M940,490 L850,560 V1040 L940,1130 Z', '#48718c', 6); path(W, 'M140,1130 L230,1040 H850 L940,1130 Z', '#5a4a44', 6); line(W, 'M230,700 H850', '#2a485c', 6);
      for (const [x, s] of [[70, -1], [1010, 1]]) { path(W, `M${x},470 l${s * 210},-60 V1210 l${s * -210},20 Z`, '#a9dcf3', 9); line(W, `M${x + s * 60},800 q${s * 40},30 ${s * 80},0`, '#4f8fb0', 8); }
      rect(W, 60, 1160, 960, 60, '#c9ccd4', 9, {rx: 14}); rect(W, 92, 1080, 34, 64, '#e8343d', 7); rect(W, 954, 1080, 34, 64, '#e8343d', 7);
      // matelas, dormeur, couverture trop courte
      rect(W, 170, 1010, 760, 116, '#e9dfc8', 8, {rx: 38}); line(W, 'M200,1070 H900', '#bfae8c', 6); path(W, 'M176,1016 q-6,-86 70,-88 h130 q66,4 58,88 Z', '#fffdf4', 7);
      const corps = G(W), tete = new Tete(G(W), po(LOOKS.yanis)), pl = C.plaid(svg);
      const pieds = [0, 1].map(i => { const g = G(corps); path(g, 'M-150,-34 H0 V34 H-150 Z', '#4a78b8', 7); path(g, 'M-10,-28 H40 Q46,-96 76,-92 Q104,-84 90,20 Q84,40 40,34 H-10 Z', '#cf9563', 7); line(g, 'M70,-88 q14,6 22,20 M76,-60 q10,4 18,12', '#a56c40', 5); return g; });
      const couv = path(corps, '', pl, 8), bras = line(corps, 'M400,960 q50,-30 80,-6', OL, 58), bras2 = line(corps, 'M400,960 q50,-30 80,-6', '#f58220', 44), main = ell(corps, 486, 956, 26, 22, '#cf9563', 6);
      anim(t => {
        const j = sin(t * 48) * 4, tire = eio(prog(t, 'L2%45', 'L2%65')) * 46;
        tete.set(['froid', {f: 6, px: 1, joues: .7, blink: sin(t * 2.2) > .93}], t, 330 + j, 920, 1.95, -14 + j * .3);
        pieds.forEach((g, i) => tf(g, 800 + i * 34 - tire * .2, 1006 - i * 26 + j * .4, 1.08, sin(t * 9 + i * 2) * 7));
        couv.setAttribute('d', `M${n(425 - tire + j)},1026 Q${n(400 - tire)},918 ${n(500 - tire)},912 Q620,${n(880 + j)} ${n(752 - tire)},914 L${n(770 - tire)},1096 Q600,1066 ${n(425 - tire + j)},1080 Z`);
        for (const e of [bras, bras2, main]) e.setAttribute('transform', `translate(${n(j - tire)},0)`);
      });
      vapeur(W, anim, 420, 930, 170, -190, 4, 30, '#fff', .75);
      const vent = line(W, '', '#fff', 7, {opacity: .7}); anim(t => { const x = (t * 700) % 1700 - 400; vent.setAttribute('d', `M${n(x)},620 h190 q50,0 46,-36 q-8,-26 -34,-12 M${n(x - 160)},700 h260 M${n(x + 60)},560 h120`); });
      mot(H, anim, 'BRRR !', 660, 700, 130, 7, 'L2%30', 'L3', '#6fc3ff');
    });
    plan(sc, 'L3-0.1', 'L4-0.1', [['L3-0.1', 540, 870, 1.04], ['L3%45', 500, 850, 1.1], ['L4', 550, 860, 1.02]], ({W, svg, anim}) => {
      C.fond(W, svg, [[0, '#8fdcf5'], [.6, '#fff0c4'], [1, '#fff0c4']]);
      const cols = ['#f2a65a', '#e8736a', '#7fb8a4', '#f0cc66', '#c88ab0'];
      for (let i = 0; i < 6; i++) { const x = -260 + i * 270, h = 620 + (i * 137) % 190; rect(W, x, 1130 - h, 262, h, cols[i % 5], 7); path(W, `M${x - 10},${1130 - h} h282 l-24,-54 h-234 Z`, '#7a4a5a', 7); for (const wx of [40, 156]) for (const wy of [90, 280]) { rect(W, x + wx, 1130 - h + wy, 66, 104, '#dff3ff', 6); rect(W, x + wx - 14, 1130 - h + wy, 14, 104, '#4a7a8a', 4); rect(W, x + wx + 66, 1130 - h + wy, 14, 104, '#4a7a8a', 4); } }
      rect(W, -500, 1130, 2080, 160, '#d8d0c4', 7); rect(W, -500, 1280, 2080, 900, '#8a8f9a', 7); line(W, 'M-200,1132 V1280 M80,1132 V1280 M360,1132 V1280 M640,1132 V1280 M920,1132 V1280', '#b5ab9c', 5);
      ombre(W, 270, 1262, 150); ombre(W, 790, 1262, 150);
      const b = new Perso(W, 'balayeur'), y = new Perso(W, 'yanis'), bal = C.balai(W); b.root.parentNode.insertBefore(bal, b.root);
      const f = [0, 1, 2, 3].map(i => path(W, 'M-16,0 Q0,-18 18,0 Q0,16 -16,0 Z', ['#e08a3a', '#d95a3a', '#e8b53a', '#c96a2a'][i], 4));
      anim(t => {
        const salut = eio(prog(t, 'L3%38', 'L3%52')), sw = (1 - salut) * sin(t * 6);
        b.set(Toon.mix({tor: 24, hd: -6, nua: 50 + sw * 14, nfa: 30, fua: 62 + sw * 14, ffa: 28}, {tor: 18, hd: -14, nua: 58, nfa: 22, fua: 146, ffa: 22}, salut), salut > .3 ? ['joie', {capY: salut * 48, mo: .3}] : ['sourire', {py: 2}], 270, 1262, 1, 1.46, t);
        const h = b.at('hand'); tf(bal, h[0] + 6, h[1] + 20, .98, sw * 10 - 4);
        y.set({turn: .45, nua: -4, nfa: 18, fua: 150, ffa: 26 + sin(t * 11) * 26, fhand: 'open', lift: abs(sin(t * 5.5)) * 6}, ['joie', {mo: .5}], 790, 1262, -1, 1.4, t);
        f.forEach((e, i) => tf(e, 420 + i * 46 + (1 - salut) * sin(t * 6 + i) * 24, 1250 - abs(sin(t * 6 + i)) * 26 * (1 - salut), 1.2, t * 90 + i * 60));
      });
      petit(W, anim, 'FROUTCH FROUTCH', 330, 480, 78, -5, 'L3', 'L3%38', '#ffe08a');
    });
    plan(sc, 'L4-0.1', 's2e', [['L4-0.1', 540, 880, 1], ['L4%45', 540, 900, 1.12], ['s2e', 560, 910, 1.1]], ({W, svg, anim}) => {
      C.fond(W, svg, [[0, '#ffc98a'], [.5, '#ffe6b0'], [1, '#ffd9a0']]);
      ell(W, 600, 700, 120, 120, '#fff6d0', 0); FX.skyline(W, -100, 1200, 900, '#e0a070', 9, 80, 260, '#fff3c8');
      rect(W, -500, 890, 2080, 300, '#5aa9c4', 7); const eau = line(W, '', '#c8f0fa', 7); anim(t => { let d = ''; for (let i = 0; i < 12; i++) d += `M${n(((i * 197 + t * 50) % 1300) - 100)},${918 + (i % 5) * 42} h${60 + (i % 3) * 40} `; eau.setAttribute('d', d); });
      path(W, 'M-500,-500 H1580 V1160 H1010 V900 Q1000,420 540,410 Q80,420 70,900 V1160 H-500 Z', '#a89a94', 10);
      for (let i = 0; i <= 12; i++) { const a = (180 + i * 15) * Math.PI / 180; line(W, `M${n(540 + cos(a) * 472)},${n(900 + sin(a) * 490)} L${n(540 + cos(a) * 580)},${n(900 + sin(a) * 600)}`, '#6f6460', 7); }
      line(W, 'M-100,240 H1180 M-100,330 H330 M760,330 H1180', '#8a7d78', 6);
      rect(W, -500, 1150, 2080, 1100, '#c4b4a4', 8); line(W, 'M-100,1230 H1200 M200,1152 L150,1340 M560,1152 V1340 M900,1152 L950,1340', '#9a8a7c', 6);
      rect(W, 90, 1040, 900, 200, '#b0744a', 9); line(W, 'M90,1105 H990 M90,1170 H990 M300,1040 V1240 M780,1040 V1240', '#7f4a28', 7);
      const b = new Perso(W, 'balayeur'), y = new Perso(W, 'yanis'), pain = [G(W), G(W)];
      pain.forEach((g, i) => { const s = i ? 1 : -1; path(g, `M0,-34 L${s * 14},-12 L${s * -4},8 L0,32 Q${s * (i ? 120 : 84)},40 ${s * (i ? 132 : 90)},0 Q${s * (i ? 120 : 84)},-42 0,-34 Z`, '#e0a050', 7); path(g, `M0,-30 L${s * 14},-12 L${s * -4},8 L0,30 Q${s * 18},0 0,-30 Z`, '#fff0cc', 4); line(g, `M${s * 44},-26 l${s * 14},24 M${s * 72},-22 l${s * 12},20`, '#a86a28', 6); });
      const miettes = [...Array(8)].map(() => ell(W, 0, 0, 7, 5, '#ffe0a0', 2.5));
      anim(t => {
        const k = eout(prog(t, 'L4%35', 'L4%45')), d = eio(prog(t, 'L4%55', 'L4%75')), w = sin(t * 2) * 3;
        b.set(po(P.sit, {tor: 12, hd: 2, nua: 64 - k * 6, nfa: 44, fua: 72 + d * 14, ffa: 28 - d * 20}), d > .2 ? ['joie', {}] : ['sourire', {py: k < 1 ? 4 : 1}], 235, 1290, 1, 1.6, t);
        y.set(po(P.sit, {tor: 6 + d * 6, hd: 2, nua: 40 + d * 38, nfa: 50 - d * 34, fua: 40, ffa: 60, hand: 'open'}), d < .5 ? ['curieux', {px: 1, py: 3}] : ['emu', {larmes: .9, joues: .7}], 850, 1290, -1, 1.45, t);
        const h = b.at('hand'), h2 = b.at('fhand'), q0 = y.at('hand'), mx = (h[0] + h2[0]) / 2 + 40, my = (h[1] + h2[1]) / 2 - 8, bx = mx + k * 34, by = my - k * 8;
        tf(pain[0], mx - k * 26, my + k * 10, 1, k * -14); tf(pain[1], lerp(bx, q0[0] - 100, d), lerp(by, q0[1] - 10, d) + w, 1, k * 12 - d * 10);
        miettes.forEach((e, i) => { const q = (t - T('L4%36')) * 1.6; show(e, q > 0 && q < 1.4); tf(e, mx + (i - 3.5) * 24 * q, my - 60 * q + 190 * q * q + i * 4, 1, i * 40); });
      });
      mot(W, anim, 'CRAC !', 520, 640, 96, -6, 'L4%35', 'L4%58', '#ff9a3f');
    });
  }

  // ================================================================== s3 : le marché
  {
    const sc = S.scene(world, 's3', 'whip');
    plan(sc, 's3', 'L6-0.1', [['s3', 400, 860, 1], ['L5%45', 480, 860, 1], ['L5%75', 520, 890, 1.08, 0], ['L6', 540, 900, 1.12]], ({W, svg, anim}) => {
      C.marche(W, svg, 1040);
      const gens = [0, 1, 2, 3].map(i => new Perso(W, passant(i)));
      const lp = G(W, {transform: 'translate(520,1120)'}); // table d'objets
      ombre(W, 740, 1300, 330); for (const x of [510, 940]) rect(W, x, 1120, 26, 180, '#7f4a28', 7); rect(W, 470, 1090, 540, 44, '#c98a55', 8); path(W, 'M470,1134 H1010 V1190 q-34,26 -68,0 q-34,26 -68,0 q-34,26 -68,0 q-34,26 -68,0 q-34,26 -68,0 q-34,26 -68,0 q-34,26 -68,0 q-32,20 -64,0 Z', '#e8504a', 7);
      W.appendChild(lp); path(lp, 'M-26,-30 H26 L34,0 H-34 Z M-8,-30 V-150 H8 V-30 Z', '#d8a53a', 6); path(lp, 'M-36,-230 H36 L64,-140 H-64 Z', '#7fb8a4', 7); line(lp, 'M-20,-222 L-34,-148 M20,-222 L34,-148', '#5a9080', 5);
      const ch = G(W, {transform: 'translate(930,1094) rotate(-14)'}); line(ch, 'M-50,0 L-44,-96 H46 L54,-14 M-44,-96 L-52,-250 M46,-96 L52,-240', OL, 24); line(ch, 'M-50,0 L-44,-96 H46 L54,-14 M-44,-96 L-52,-250 M46,-96 L52,-240', '#b0744a', 12); line(ch, 'M-50,-220 H50 M-46,-160 L-10,-154 M20,-170 L48,-166', '#b0744a', 14);
      const c = new Coffre(W), y = new Perso(W, 'yanis'), et = C.etincelles(W, [[640, 880, 1.2], [840, 840, 1.5], [860, 1010, 1]], '#fff6c0');
      const ex = G(W); path(ex, 'M-16,-120 H20 L10,-30 H-8 Z', '#ffd23f', 8); ell(ex, 1, 0, 17, 17, '#ffd23f', 8);
      anim(t => {
        const k = prog(t, 's3', 'L5%42'), stop = k >= 1, x = lerp(-160, 270, k), a = T('L5%42');
        gens.forEach((g, i) => { const v = [90, -70, 60, -100][i], x0 = [100, 760, -200, 1180][i] + v * (t - T('s3')); g.set(Toon.cycle(t * 5 + i, .7, 'walk'), 'sourire', x0, 1090 + (i % 2) * 14, v > 0 ? 1 : -1, .88, t); });
        const fr = Math.exp(-(t - a) * 5) * cos((t - a) * 14);
        y.set(stop ? {tor: -4 - 12 * fr, nua: 24 + 30 * fr, nfa: 40, fua: 30, ffa: 50, nth: 14, nsh: -4, fth: -10, fsh: -6, fhand: 'open', hand: 'open'} : Toon.cycle(k * 13, 1.1, 'walk'), stop ? ['ravi', {px: 1, py: 1, m: 'o', mo: .4}] : 'neutre', x, 1300, 1, 1.5, t);
        c.set(730, 1096, 1.02 + (stop ? .05 * abs(sin(t * 4)) * Math.max(0, 1 - (t - a)) : 0));
        et(t, stop ? 1 : 0); show(ex, stop); tf(ex, x + 190, 530, back((t - a) / .3) * 1.05, 10 + sin(t * 8) * 4);
      });
    });
    plan(sc, 'L6-0.1', 'L7-0.1', [['L6-0.1', 470, 980, 1.14], ['L6%35', 540, 860, 1], ['L7', 580, 820, 1.06]], ({W, svg, anim}) => {
      C.fond(W, svg, [[0, '#ff9a5a'], [.6, '#ffce6a'], [1, '#ff9a5a']]); rect(W, -500, -500, 2080, 2920, FX.dots(svg, '#ff7a3a', 46, 9, .35), 0);
      const y = new Perso(W, 'yanis', .9), g = line(W, '', OL, 10), g2 = line(W, '', '#fff', 5);
      const b = bulleReve(W, anim, 710, 560, 240, 195, [[500, 830, 16], [560, 790, 24]], 'L6%18');
      const o1 = G(b), o2 = G(b), c = new Coffre(o1, {neuf: true}), et = C.etincelles(o1, [[590, 490, 1.2], [810, 450, 1.4], [800, 650, 1]], '#ffd23f');
      ell(o2, 690, 640, 170, 40, '#fff', 8); ell(o2, 690, 632, 120, 24, '#dfe6ee', 5); path(o2, 'M590,626 Q600,540 690,536 Q784,540 792,626 Q690,650 590,626 Z', '#e08a3a', 8); path(o2, 'M610,600 q40,-40 80,-6 q40,-34 80,10', 'none', 6); for (const [x, yy, cc] of [[640, 612, '#5ab85a'], [740, 606, '#e8504a'], [690, 580, '#5ab85a'], [716, 628, '#ffe08a']]) ell(o2, x, yy, 18, 14, cc, 5);
      const vap = line(o2, '', '#c9b8a8', 9);
      anim(t => {
        const gr = Math.max(0, sin(t * 7)), k = prog(t, 'L6%58', 'L6%66');
        y.set({turn: .4, tor: 4, hd: 2, nua: -34 + gr * 5, nfa: 96, fua: 8, ffa: 26, hand: 'open', nth: 4, fth: 4}, t < T('L6%22') ? ['triste', {py: 5}] : k < .5 ? ['ravi', {px: 1, py: -5, m: 'sourire'}] : ['ravi', {px: 1, py: -5, etoile: .7}], 300, 1790, 1, 1.95, t);
        let d = ''; for (const [r, s] of [[90, -1], [130, -1], [90, 1], [130, 1]]) d += `M${n(330 + s * (r + 40 + gr * 14))},1080 q${s * 22},40 0,80 q${-s * 22},40 0,76 `; g.setAttribute('d', d); g2.setAttribute('d', d);
        c.set(680, 690, .98 + sin(t * 3) * .02); et(t); show(o1, k < .5); show(o2, k >= .5); o2.setAttribute('transform', `translate(690,600) scale(${n(back((t - T('L6%62')) / .3) * 1.05 * 100) / 100 || .01}) translate(-690,-600)`);
        vap.setAttribute('d', [620, 690, 760].map((x, i) => `M${x},510 q${n(sin(t * 4 + i) * 22)},-24 0,-46 q${n(-sin(t * 4 + i) * 22)},-24 0,-40`).join(' '));
      });
      mot(W, anim, 'GROUÏÏK !', 720, 1160, 88, 6, 'L6%4', 'L6%58', '#8a5ab0');
    });
    plan(sc, 'L7-0.1', 'L8-0.1', [['L7-0.1', 500, 860, 1], ['L7%55', 560, 850, 1.1], ['L8', 640, 850, 1.16]], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#2f8f8a'], [1, '#1f5f66']]); const r = G(W); FX.rays(r, 540, 860, 16, '#7fe0d0', .25, 6);
      path(W, 'M700,-200 H1500 V2200 H640 Q760,1500 700,-200 Z', '#9aa0a8', 12); line(W, 'M760,-200 Q800,900 730,2200', '#7d838c', 8); path(W, 'M830,980 H1300 V1500 H800 Z', '#868c95', 9);
      const v = new Main(W, MAINS.vendeur), b = C.billet(W, 430, 1.8), y = new Main(W, MAINS.yanis), pouce = G(W);
      anim(t => {
        const k = eio(prog(t, 'L7%35', 'L7%72')), tr = sin(t * 26) * (1 - k) * 4, f = eout(prog(t, 'L7%70', 'L7%82'));
        y.set(lerp(230, 150, k) + tr, lerp(760, 700, k), 1.1, 14, [[12, 16 - 12 * k], [16, 18 - 12 * k], [20, 22 - 10 * k], [26, 30 - 10 * k]], [-10 - 24 * k, 14]);
        v.set(930, 1090 - f * 20, 1.15, 188, [[8 + f * 16, 8 + f * 40], [4 + f * 16, 8 + f * 44], [0 + f * 16, 8 + f * 48], [-4 + f * 16, 10 + f * 50]], [40, -20 - f * 20], 1);
        tf(b, lerp(500, 690, k) + tr, lerp(890, 965, k) - f * 14, 1, lerp(10, -6, k) + sin(t * 3) * 1.5);
      });
      mot(H, anim, 'DRING !', 690, 470, 130, 6, 'L7%60', 'L8', '#ffd23f', '#e8504a');
    });
    plan(sc, 'L8-0.1', 'L9-0.1', [['L8-0.1', 540, 860, 1.12], ['L8%50', 540, 860, 1], ['L9', 540, 830, 1.12]], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#9fe0f5'], [.7, '#ffe9b8'], [1, '#d8a878']]); C.store(W, -40, 420, 1160, '#e8504a', '#fff3df');
      const y = new Perso(W, 'yanis', .75), porte = G(W); path(porte, 'M0,0 H740 V800 H0 Z', '#7a3a1c', 14); path(porte, 'M50,50 H690 V750 H50 Z', '#8f4a24', 9); line(porte, 'M80,120 H660 M80,690 H660', '#5a2812', 12);
      path(W, 'M-600,-600 H1700 V2500 H-600 Z M190,430 V1200 H890 V430 Z', '#3a1c16', 0, {'fill-rule': 'evenodd'});
      path(W, 'M-60,120 L190,430 V1200 L-60,1560 Z', '#5a2c1c', 10); path(W, 'M1140,120 L890,430 V1200 L1140,1560 Z', '#4a2418', 10); path(W, 'M-60,120 H1140 L890,430 H190 Z', '#2f1610', 10); path(W, 'M-60,1560 H1140 L890,1200 H190 Z', '#7a3e22', 10);
      path(W, 'M20,700 q60,-20 70,40 q-30,70 -80,30 Z M960,980 q70,-10 60,60 q-50,40 -80,-10 Z M300,1330 q90,-30 140,10 q-40,50 -140,-10 Z', '#a85a2a', 0, {opacity: .8});
      line(W, 'M190,430 L320,430 M190,430 V560 M190,430 L290,530 M250,430 Q236,476 190,490 M310,430 Q270,510 190,550', '#cdbdb0', 4, {opacity: .7});
      const fil = line(W, '', '#efe6dc', 5), a = G(W), pat = line(a, '', OL, 8); ell(a, 0, 0, 38, 34, '#5a3a6a', 7); for (const s of [-1, 1]) { ell(a, s * 14, 4, 12, 13, '#fff', 4); ell(a, s * 12, 7, 5, 6, OL, 0); } line(a, 'M-9,22 Q0,30 9,22', OL, 4);
      anim(t => {
        const k = eio(prog(t, 'L8-0.1', 'L8%42')), sp = eout(prog(t, 'L8%48', 'L8%72'));
        porte.setAttribute('transform', `translate(170,415) scale(${n(lerp(1, .1, k) * 100) / 100},1)`);
        y.set({turn: .95, tor: 3, hd: 6}, sp < .3 ? ['curieux', {py: 2}] : ['triste', {px: -1, py: 2, bi: -13}], 540, 1950 - k * 30, 1, 2.35, t);
        const ay = lerp(380, 690, sp) + sin(t * 3) * 14, ax = 800 + sin(t * 2) * 10; fil.setAttribute('d', `M800,330 L${n(ax)},${n(ay)}`); tf(a, ax, ay, 1.15, sin(t * 2) * 8);
        let d = ''; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const w = sin(t * 9 + i) * 7; d += `M${s * 30},${-12 + i * 9} L${s * 62},${n(-38 + i * 18 + w)} L${s * 74},${n(-4 + i * 18 + w)} `; } pat.setAttribute('d', d);
      });
      petit(H, anim, 'CRIIIIC...', 420, 400, 84, -5, 'L8', 'L8%60', '#ffb05a');
    });
    plan(sc, 'L9-0.1', 's3e', [['L9-0.1', 540, 900, 1.2, -5], ['L9%30', 540, 860, 1, 0], ['s3e', 540, 860, 1, 3]], ({W, svg, anim}) => {
      C.fond(W, svg, [[0, '#e8b070'], [1, '#c98a50']]);
      for (let i = 0; i < 9; i++) ell(W, 540, 880, 130 + i * 150, 100 + i * 118, 'none', 7, {stroke: '#a86c3a'}); let d = ''; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; d += `M${n(540 + cos(a) * 130)},${n(880 + sin(a) * 100)} L${n(540 + cos(a) * 1500)},${n(880 + sin(a) * 1180)} `; } line(W, d, '#a86c3a', 5);
      ell(W, 540, 1120, 240, 80, '#7a4420', 0, {opacity: .4});
      const pos = [[190, 850, 1, .8], [370, 800, 1, .78], [700, 800, -1, .78], [890, 850, -1, .8], [110, 1110, 1, .92], [970, 1110, -1, .92], [220, 1390, 1, 1], [860, 1390, -1, 1]];
      const gens = pos.slice(0, 6).map((p, i) => { ombre(W, p[0], p[1], 90); return new Perso(W, passant(i)); }), y = new Perso(W, 'yanis');
      const cof = y.porte(g => {}), c = new Coffre(cof), dev = pos.slice(6).map((p, i) => new Perso(W, passant(i + 3)));
      anim(t => {
        const f = (g, i) => { const [x, yy, dir, sc] = pos[i], h = abs(sin(t * 10 + i * 1.3)); g.set(i % 2 ? {tor: 26 + h * 10, hd: -6, nua: 40, nfa: 100, fua: 88, ffa: 4, turn: .3, nth: 14, nsh: -20} : {tor: -8 + h * 8, hd: -14, nua: 96, nfa: 2 + h * 6, fua: 30, ffa: 90, turn: .3}, 'rire', x, yy, dir, sc, t); };
        gens.forEach(f); dev.forEach((g, i) => f(g, i + 6));
        y.set({turn: .6, tor: 8, hd: 16, nua: 54, nfa: 58, fua: 60, ffa: 56, nth: 8, nsh: -14, fth: -4, fsh: -8}, ['triste', {larmes: .9, joues: .9, py: 4}], 530, 1130, 1, .95, t); c.set(64, -34, .6);
      });
      for (const [x, yy, s, r, a] of [[540, 425, 92, -5, 'L9%8'], [540, 1270, 112, 4, 'L9%40']]) petit(W, anim, 'HA HA HA !', x, yy, s, r, a, 's3e', '#ffe14a');
    });
  }

  // ================================================================== s4 : l'homme en costume
  {
    const sc = S.scene(world, 's4', 'flash');
    plan(sc, 's4', 'L11-0.1', [['s4', 460, 900, 1.12, 3], ['L10%55', 540, 860, 1, 3], ['L11', 550, 870, 1.03, 0]], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#d95a6a'], [.6, '#ffb070'], [1, '#ffd9a0']]); C.nuages(W, '#ffd0a8', 420, .7);
      rect(W, -500, 1200, 2080, 1200, '#6a6478', 8); line(W, 'M-300,1420 L60,1206 M560,1420 L470,1206', '#d8d0dc', 14);
      const v = new Voiture(W), ca = G(W), h = new Perso(W, 'costume');
      // flanc du camion, très près
      rect(ca, 640, 330, 800, 850, '#93cdea', 11, {rx: 40}); rect(ca, 640, 1040, 800, 140, '#69abcd', 9); for (const x of [720]) { ell(ca, x + 80, 1190, 110, 110, '#2a2430', 10); ell(ca, x + 80, 1190, 56, 56, '#c9ccd4', 8); }
      const vit = 'M700,470 H940 V720 H700 Z'; path(ca, vit, '#33566e', 9); const oc = G(ca, {'clip-path': C.clip(svg, vit)}), ty = new Tete(oc, LOOKS.yanis); path(ca, vit, 'none', 10); line(ca, 'M660,360 V1030 M680,860 h44', OL, 8); path(ca, 'M960,800 q60,40 110,0', 'none', 8);
      ombre(W, 380, 1318, 250, .4); W.appendChild(h.root);
      const chocs = [0, 1, 2].map(i => line(W, 'M0,-50 V-96 M40,-34 L74,-70 M-40,-34 L-74,-70', '#ffe14a', 13));
      anim(t => {
        const q = ['L10%62', 'L10%72', 'L10%82'].map(T), a = eio(prog(t, 'L10%35', 'L10%55'));
        const coup = Math.max(...q.map(x => { const e = t - x; return e > -.12 && e < .14 ? 1 - abs(e) / .14 : 0; }));
        v.set(90, 1214, .62, 0, t);
        h.set({turn: .3, tor: 2 + coup * 5, hd: 4, fua: lerp(6, 84, a) + coup * 6, ffa: lerp(16, 46, a) - coup * 40, nua: -6, nfa: 20, nth: 5, fth: -6}, ['decide', {m: 'moue', py: 1, leve: 8}], 330, 1320, 1, 1.4, t);
        const hd = h.at('fhand'); chocs.forEach((c, i) => { const e = t - q[i]; show(c, e > 0 && e < .22); tf(c, hd[0] + 30, hd[1] - 14, 1 + e * 3, 20 + i * 12); });
        const m = eout(prog(t, 'L10%66', 'L10%76')); ty.set(['peur', {f: 0, px: -1, py: -3, dresse: .4}], t, 830, lerp(900, 640, m), 1.55, -6);
      });
      mot(H, anim, 'TOC !', 700, 850, 104, -12, 'L10%62', 'L10%99', '#ffd23f', '#fff'); mot(H, anim, 'TOC !', 850, 980, 104, 8, 'L10%72', 'L10%99', '#ff8a3f', '#fff'); mot(H, anim, 'TOC !', 700, 1120, 118, -4, 'L10%82', 'L10%99', '#e8504a', '#fff');
    });
    plan(sc, 'L11-0.1', 'L12-0.1', [['L11-0.1', 440, 860, 1.14], ['L11%30', 460, 830, 1.16], ['L11%55', 540, 870, 1], ['L12', 540, 870, 1.03]], ({W, svg, anim}) => {
      C.fond(W, svg, [[0, '#7a4aa8'], [.6, '#f08a7a'], [1, '#ffc98a']]); FX.skyline(W, -200, 1300, 1060, '#5a3a80', 14, 160, 460, '#ffd27a');
      rect(W, -500, 1050, 2080, 1300, '#5f5874', 8); line(W, 'M-100,1360 L100,1056 M1180,1360 L980,1056', '#b8a8cc', 12);
      ombre(W, 270, 1300, 190, .4); ombre(W, 800, 1300, 260, .4);
      rect(W, 800, 1130, 260, 150, '#b0744a', 8); line(W, 'M800,1180 H1060 M800,1230 H1060', '#7f4a28', 6); const c = new Coffre(W); c.set(910, 1140, .82);
      const y = new Perso(W, 'yanis'), v = new Valise(W, svg), h = new Perso(W, 'costume');
      const fl = path(W, 'M-60,-14 H10 V-36 L60,0 L10,36 V14 H-60 Z', '#ffe14a', 7);
      anim(t => {
        const k = eout(prog(t, 'L11%42', 'L11%52')), p = eio(prog(t, 'L11%25', 'L11%38'));
        y.set({turn: .4, tor: -4, hd: -4, nua: 24, nfa: 70, fua: 20 + k * 20, ffa: 60 + k * 30, fhand: 'open', hand: 'open'}, k < .5 ? ['inquiet', {py: -3}] : ['choc', {py: 2, mo: 1}], 790, 1310, -1, 1.24, t);
        h.set({turn: .35, tor: 6, hd: 2, nua: lerp(10, 92, p), nfa: 4, fua: 12, ffa: 44}, ['ruse', t < T('L11%22') || t > T('L11e') ? {} : {m: 'grand', mo: parle(t)}], 220, 1310, 1, 1.3, t);
        const mh = h.at('fhand'); v.set(mh[0] + 90, mh[1] + 34, .56, -3, k);
        const hd = h.at('hand'); show(fl, p >= 1 && t < T('L11%75')); tf(fl, hd[0] + 110 + sin(t * 10) * 12, hd[1] + 2, 1, 6);
      });
      mot(W, anim, '1 000 000 € !', 670, 420, 74, -3, 'L11%72', 'L12', '#3ccf6e');
    });
    plan(sc, 'L12-0.1', 's4e', [['L12-0.1', 540, 1010, 1.35], ['L12%35', 540, 860, 1], ['s4e', 540, 830, 1.06]], ({W, svg, anim}) => {
      C.fond(W, svg, [[0, '#ff8ab0'], [.6, '#ffc0c8'], [1, '#ff9ab8']]); const pts = [...Array(9)].map((_, i) => ell(W, 0, 0, 26 + (i % 4) * 16, 26 + (i % 4) * 16, '#fff', 0, {opacity: .35})); anim(t => pts.forEach((p, i) => tf(p, 60 + i * 124, 1500 - ((t * 70 + i * 233) % 1400))));
      const y = new Tete(W, po(LOOKS.yanis, {trait: .75})), b = bulleReve(W, anim, 540, 572, 350, 185, [[790, 860, 16], [750, 812, 24]], 'L12%28', '#fff8e4');
      path(b, 'M250,700 Q400,640 540,690 Q700,640 830,700 Q540,790 250,700 Z', '#7cc47e', 7); const ho = FX.house(b, 440, 705, 210, 150, '#fff0cc', '#e8504a', true); rect(b, 580, 440, 34, 74, '#b5604a', 6); b.insertBefore(b.lastChild, ho);
      const arb = G(b); rect(arb, 742, 640, 18, 60, '#8a5a3c', 5); ell(arb, 750, 610, 46, 54, '#5aa85a', 7);
      vapeur(b, anim, 597, 430, 50, -90, 4, 20, '#c9c0cc', .9);
      buste(W, y, 540, 1085, 2.8);
      const coeur = [0, 1].map(() => path(b, 'M0,20 C-34,-6 -20,-34 0,-14 C20,-34 34,-6 0,20 Z', '#ff5a7a', 6));
      anim(t => { y.set(['ravi', {f: 3, py: -5, etoile: 1.25, joues: .8, ps: 1.25, m: 'sourire', bi: -10}], t, 540, 1075 + sin(t * 2) * 6, 2.8, sin(t * 1.4) * 3); coeur.forEach((c, i) => tf(c, [330, 385][i], [590, 540][i] + sin(t * 3 + i * 2) * 10, 1 + sin(t * 6 + i) * .12)); });
      const et = C.etincelles(W, [[130, 820, 1.2], [950, 860, 1.4], [120, 1160, 1], [960, 1180, 1.1]]); anim(t => et(t));
    });
  }

  // ================================================================== s5 : il réfléchit
  {
    const sc = S.scene(world, 's5', 'cut');
    plan(sc, 's5', 'L14-0.1', [['s5', 540, 860, 1.08], ['L13%60', 560, 880, 1.02], ['L14', 600, 920, 1.14]], ({W, H, svg, anim}) => {
      C.cabane(W, svg, false, 1190); rect(W, 640, 400, 300, 230, '#fff0c4', 10); line(W, 'M790,400 V630 M640,515 H940', OL, 8); path(W, 'M940,630 L640,630 L300,1190 H1000 Z', '#fff0c4', 0, {opacity: .22});
      C.matelas(W, svg, 520, 1130, 620, false); const c = new Coffre(W), y = new Perso(W, 'yanis', .95);
      const pop = G(W), gout = [...Array(10)].map(() => ell(pop, 0, 0, 20, 14, '#fff8e4', 6)); const bul = C.nuage(pop, 560, 480, 280, 130, '#fff8e4');
      anim(t => {
        const e = t - T('L13-0.1'); show(bul, e < 0); show(pop, e < .55); gout.forEach((g, i) => { const a = i / 10 * 6.283; show(g, e >= 0); tf(g, 560 + cos(a) * (240 + e * 700), 480 + sin(a) * (120 + e * 500), Math.max(.01, 1.3 - e * 2), a * 57); });
        c.set(780, 1144, 1.42);
        const gr = t > T('L13%25');
        y.set({turn: .12, tor: 8, hd: 4, nua: 54, nfa: 122 + (gr ? sin(t * 13) * 7 : 0), fua: 30, ffa: 76, hand: 'fist'}, gr ? ['mefiant', {f: 17, px: 1, py: 3}] : ['choc', {f: 14, py: -5}], 290, 1800, 1, 1.95, t);
      });
      mot(H, anim, 'POP !', 560, 480, 130, -6, 'L13-0.1', 'L13%28', '#ff7aa8');
      petit(H, anim, 'TIC', 640, 760, 84, -8, 'L13%42', 'L13%95', '#fff'); petit(H, anim, 'TAC', 850, 800, 84, 8, 'L13%64', 'L14', '#ffe14a');
    });
    plan(sc, 'L14-0.1', 'L15-0.1', [['L14-0.1', 540, 860, 1.06], ['L14%55', 540, 860, 1], ['L15', 540, 900, 1.1]], ({W, svg, anim}) => {
      C.fond(W, svg, [[0, '#17807e'], [1, '#0f4f5c']]); const r = G(W); FX.rays(r, 540, 900, 14, '#5fd6c4', .22, 5);
      const y = new Perso(W, 'yanis', .9);
      rect(W, 520, 520, 40, 140, '#d8a53a', 8); const f = G(W); rect(f, -400, -20, 800, 40, '#e8b53a', 9, {rx: 20}); ell(f, 0, 0, 40, 40, '#ffe28a', 9);
      const pl = [0, 1].map(() => { const g = G(W); line(g, 'M0,0 L-150,250 M0,0 L150,250', '#ffe28a', 7); return g; }), c = new Coffre(pl[0]); c.set(-12, 252, .92, 0, {ouv: .85});
      let i = 0; for (const [yy, nb] of [[250, 4], [214, 3], [178, 3], [142, 2], [106, 1]]) for (let k = 0; k < nb; k++) C.liasse(pl[1], (k - (nb - 1) / 2) * 72 + (i % 2) * 5, yy, 82, 38, i++);
      for (const g of pl) path(g, 'M-180,248 H180 Q150,318 0,320 Q-150,318 -180,248 Z', '#d8a53a', 9);
      anim(t => {
        const q = t - T('L14'), a = eout(prog(t, 'L14', 'L14%35')) * 13 + sin(q * 3.2) * 4 * Math.exp(-q * .5), rad = a * Math.PI / 180;
        tf(f, 540, 520, 1, a); [-1, 1].forEach((s, k) => tf(pl[k], 540 + s * 315 * cos(rad), 520 + s * 315 * sin(rad), .9, sin(t * 3 + k) * 2));
        const rg = sin(t * 1.9); y.set({turn: 1, tor: rg * 2, hd: rg * 4, nua: 14, nfa: 116, fua: 14, ffa: 116}, ['mefiant', {f: rg * 7, px: rg, py: -1, leve: 18}], 540, 1950, 1, 1.95, t);
      });
      petit(W, anim, 'HMMM...', 240, 1010, 100, -4, 'L14%45', 'L15', '#fff');
    });
    plan(sc, 'L15-0.1', 'L16-0.1', [['L15-0.1', 540, 840, 1], ['L16', 560, 890, 1.16, 0, 'lin']], ({W, H, svg, anim}) => {
      C.cabane(W, svg, true, 1190); const halo = ell(W, 660, 700, 460, 460, FX.rad(svg, [[0, '#ffe88a', .75], [1, '#a06aff', 0]]), 0);
      rect(W, 400, 1170, 560, 60, '#5a3a5a', 8, {rx: 20}); const c = new Coffre(W), y = new Perso(W, 'yanis');
      const q = E('text', {'text-anchor': 'middle', 'font-family': 'Bangers, Anton, sans-serif', 'font-size': 330, fill: '#ffe14a', stroke: OL, 'stroke-width': 22, 'paint-order': 'stroke fill'}, W); q.textContent = '?';
      const et = C.etincelles(W, [[520, 520, 1.2], [860, 600, 1.4], [540, 760, .9], [880, 820, 1]], '#fff6c0');
      anim((t, u) => {
        const a = eio(prog(t, 'L15%8', 'L15%32')), b = eio(prog(t, 'L15%35', 'L15%80'));
        halo.setAttribute('opacity', n((.6 + .3 * sin(t * 3)) * a * 100) / 100); c.set(715, 1184, 1.4, t > T('L15%60') ? sin(t * 40) * .8 : 0, {roue: b * 70});
        tf(q, 740, 780 + sin(t * 2.4) * 14, Math.max(.01, a * (1 + sin(t * 4) * .04)), sin(t * 1.7) * 7);
        y.set({turn: .2, tor: 14 + b * 14, hd: 2, nua: 34 + b * 26, nfa: 40, fua: 30, ffa: 40, hand: 'open'}, ['curieux', {f: 15, px: 1, py: 2, ps: 1.1, m: b > .5 ? 'o' : 'plat', mo: 0}], 215 + b * 25, 1640, 1, 1.7, t); et(t, a);
      });
      nuit(H, svg, .9);
    });
    plan(sc, 'L16-0.1', 'L17-0.1', [['L16-0.1', 520, 880, 1.04], ['L16%45', 530, 890, 1.08], ['L17', 540, 870, 1]], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#ff7a3a'], [.6, '#ffc24a'], [1, '#ff8a3a']]); const r = G(W); FX.rays(r, 380, 800, 18, '#fff', .28, 8); rect(W, -500, 1270, 2080, 1200, '#6a5a78', 9); ombre(W, 330, 1300, 200, .4);
      const co = new Perso(W, 'costume'), v = new Valise(W, svg), y = new Perso(W, 'yanis'), c = new Coffre(y.porte(() => {})); v.lueur.style.display = 'none';
      const b = [...Array(9)].map((_, i) => { const g = G(W); C.liasse(g, 0, 20, 82, 40, i); return g; });
      anim(t => {
        const e = t - T('L16%45'), arm = eio(prog(t, 'L16%22', 'L16%42')), kick = e < 0 ? 0 : 1 - eio(clamp((e - .25) / .4));
        const nth = e < 0 ? -34 * arm : lerp(6, 88, kick), nsh = e < 0 ? -50 * arm : -6;
        y.set({turn: .35, tor: e < 0 ? 6 : -8 * kick, hd: 0, nua: 52, nfa: 54, fua: 58, ffa: 50, nth, nsh, fth: -3, fsh: -5}, e < -.05 ? ['decide', {m: t > T('L16%20') ? 'cri' : 'plat', mo: parle(t)}] : ['crie', {mo: .7}], 260, 1300, 1, 1.42, t); c.set(66, -34, .64);
        const q = Math.max(0, e), f = Math.min(q, .8); v.set(590 + f * 130, 1296 - f * 520 + f * f * 640, .62, f * 34, e < 0 ? 1 : 1 - clamp(q / .22));
        co.set({turn: .3, tor: e < 0 ? 4 : -14, nua: e < 0 ? 40 : 30, nfa: e < 0 ? 40 : 100, fua: e < 0 ? 36 : 34, ffa: e < 0 ? 40 : 100, hand: 'open', fhand: 'open'}, e < 0 ? 'ruse' : ['choc', {}], 825 + clamp(q * 2) * 15, 1280, -1, 1.18, t);
        b.forEach((g, i) => { show(g, e > 0); tf(g, 690 + (i - 4) * 90 * q, 1150 - (520 + (i % 3) * 150) * q + 820 * q * q, .9, q * 300 * (i % 2 ? 1 : -1)); });
      });
      mot(H, anim, 'NON !', 560, 430, 130, -6, 'L16%28', 'L16%95', '#e8343d'); mot(H, anim, 'CLAC !', 600, 720, 84, 8, 'L16%58', 'L17', '#4fb3ff');
    });
    plan(sc, 'L17-0.1', 's5e', [['L17-0.1', 540, 840, .95], ['s5e', 540, 860, 1.16, 0, 'lin']], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#4a1024'], [.6, '#c9202c'], [1, '#5a0f1c']]); const r = G(W); FX.rays(r, 540, 860, 20, '#ff9a3f', .4, 16);
      const vg = G(W), h = new Tete(W, po(LOOKS.costume, {trait: .7}));
      path(W, 'M400,1000 H680 V1440 H400 Z', '#d8503f', 11);
      path(W, 'M-200,1900 Q60,1300 370,1210 L540,1420 L710,1210 Q1020,1300 1280,1900 Z', '#5b2a86', 11); path(W, 'M370,1210 L540,1430 L430,1500 Z M710,1210 L540,1430 L650,1500 Z', '#f4f1ea', 9); path(W, 'M505,1400 H575 L600,1700 H480 Z', '#ffd21f', 9);
      W.appendChild(h.g);
      for (const s of [-1, 1]) vapeur(vg, anim, 540 + s * 215, 800, s * 330, -170, 6, 62, '#fff', .95);
      anim(t => {
        const k = eio(prog(t, 'L17', 'L17%65')), j = k * sin(t * 55) * 6; show(vg, k > .45); vg.setAttribute('opacity', clamp((k - .45) * 4));
        h.set(['colere', {f: 3, ph: 1.9, rouge: k, tremble: k, sueur: k, ps: 1 - k * .5, m: k > .5 ? 'dents' : 'plat'}], t, 540 + j, 850 + j * .5, 4.1, sin(t * 40) * k * 1.4);
      });
      mot(H, anim, 'TUUUUT !', 540, 420, 130, -4, 'L17%42', 's5e', '#fff', '#ff5a3a');
    });
  }

  // ================================================================== s6 : la nuit, le vol
  {
    const sc = S.scene(world, 's6', 'zoom');
    plan(sc, 's6', 'L19-0.1', [['s6', 560, 900, 1], ['L18%35', 520, 920, 1.12], ['L18%42', 520, 850, 1.1, 2, 'snap'], ['L19', 520, 860, 1.16]], ({W, H, svg, anim}) => {
      C.cabane(W, svg, true, 1200); rect(W, 660, 380, 270, 270, '#1a2a6a', 11); C.lune(W, 800, 500, 62); line(W, 'M795,380 V650 M660,515 H930', OL, 8); path(W, 'M660,650 H930 L760,1200 H240 Z', '#bcd0ff', 0, {opacity: .16});
      rect(W, 60, 1130, 960, 120, '#cfc8d8', 9, {rx: 38}); path(W, 'M90,1136 q-10,-90 80,-92 h170 q80,4 70,92 Z', '#f0eef8', 8);
      const y = new Perso(W, 'yanis', .95), tete = new Tete(W, LOOKS.yanis); rect(W, 40, 1236, 1000, 1000, '#2a2650', 9); const cv = path(W, '', C.plaid(svg), 9);
      anim(t => {
        const e = t - T('L18%35'), k = eout(clamp(e / .18)), res = sin(t * 2) * 8;
        show(tete.g, k <= 0); show(y.root, k > 0); tete.set(['dort', {f: 4}], t, 260, 1040 + res * .4, 1.75, -74);
        y.set({turn: .85, tor: -2, hd: 0, nua: 60, nfa: 70, fua: 60, ffa: 70, hand: 'open', fhand: 'open'}, ['peur', {f: 0, dresse: clamp(k * 1.2), sueur: 1, px: sin(t * 9) > 0 ? 1 : -1, mo: .7}], 470, lerp(2100, 1730, k) + sin(t * 45) * 2, 1, 1.75, t);
        cv.setAttribute('d', k > 0 ? 'M250,1260 Q240,1110 470,1096 Q700,1086 1010,1130 L1030,1262 Q640,1230 250,1260 Z' : `M330,1262 Q330,${n(1010 - res)} 520,${n(990 - res)} Q800,980 1010,1110 L1030,1262 Q640,1240 330,1262 Z`);
      });
      petit(H, anim, 'Zzz...', 430, 850, 110, -8, 's6', 'L18%33', '#bcd0ff');
      mot(H, anim, 'CRAAAC !', 540, 410, 122, -5, 'L18%35', 'L19', '#e8504a'); nuit(H, svg, .6);
      FX.speed(W, 500, 800, 480, 1400, 34, 'rgba(255,255,255,.5)', 'L18%35', 'L18%60', 14);
    });
    S.shake('L18%35', .5, 24);
    plan(sc, 'L19-0.1', 'L20-0.1', [['L19-0.1', 540, 860, 1], ['L20', 540, 830, 1.08, 0, 'lin']], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#101a4a'], [.6, '#3a4a9a'], [1, '#1a2358']]); FX.stars(W, 60, 1080, 900, 5); C.lune(W, 540, 640, 260); C.nuages(W, '#1c2560', 900, .9); rect(W, -500, 1160, 2080, 900, '#161a3a', 8);
      const h = new Perso(W, 'costume'), c = new Coffre(h.porte(() => {})), yx = [ell(W, 0, 0, 16, 11, '#ffe14a', 0), ell(W, 0, 0, 16, 11, '#ffe14a', 0)]; h.root.style.filter = 'brightness(.42) saturate(1.2)';
      // cadre : les portes ouvertes du camion
      path(W, 'M-600,-600 H1700 V2500 H-600 Z M130,340 V1230 H950 V340 Z', '#22305e', 0, {'fill-rule': 'evenodd'}); rect(W, 130, 340, 820, 890, 'none', 14); path(W, 'M130,340 L-40,250 V1330 L130,1230 Z M950,340 L1120,250 V1330 L950,1230 Z', '#38508e', 10); rect(W, -500, 1230, 2080, 900, '#2a2450', 9);
      path(W, 'M330,1232 H750 L960,1700 H120 Z', '#8fa4ff', 0, {opacity: .2});
      const ecl = path(W, 'M790,350 L700,560 L770,560 L690,760 L860,520 L790,520 L870,350 Z', '#fff6b0', 8), blanc = rect(H, -100, -100, 1280, 2120, '#dfe6ff', 0); W.insertBefore(ecl, h.root);
      anim(t => {
        const k = eio(prog(t, 'L19%8', 'L19%45')), e = t - T('L19%30'), fl = e > 0 && e < .6 && (e < .12 || (e > .2 && e < .3));
        h.set({turn: .55, tor: lerp(22, -4, k), hd: lerp(8, 2, k), nua: lerp(30, 82, k), nfa: lerp(30, 46, k), fua: lerp(34, 86, k), ffa: lerp(30, 44, k), nth: 12, fth: -10}, ['ruse', {}], 480, 1250, 1, 1.2, t);
        c.set(lerp(76, 118, k), lerp(-10, -72, k), .7, sin(t * 3) * 2);
        const p = h.at('head'); yx.forEach((q, i) => tf(q, p[0] + (i ? 45 : -24), p[1] - 27, 1.1, i ? -16 : 16)); show(ecl, fl); blanc.setAttribute('opacity', fl ? .55 : 0);
      });
      mot(H, anim, 'BRAOUM !', 540, 1200, 100, -4, 'L19%32', 'L19%85', '#8a7aff');
    });
    S.shake('L19%30', .5, 20);
    plan(sc, 'L20-0.1', 'L21-0.1', [['L20-0.1', 540, 890, 1.04], ['L20%40', 520, 890, 1.1, -3], ['L20%62', 540, 880, 1, 0, 'out'], ['L21', 540, 880, 1.03]], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#161f54'], [.6, '#4456b0'], [1, '#2a3580']]); C.lune(W, 850, 480, 80); FX.skyline(W, -200, 1300, 1080, '#1c2560', 31, 120, 360, '#ffd27a'); rect(W, -500, 1070, 2080, 1300, '#39406e', 9);
      ell(W, 750, 1262, 300, 46, '#7fa8f0', 8); ell(W, 770, 1254, 120, 14, '#cfe0ff', 0, {opacity: .7}); ombre(W, 290, 1290, 160, .4);
      FX.streaks(W, -100, 1180, 500, 1050, 16, 'rgba(255,255,255,.45)', 'L20%38', 'L20%60', 2600);
      const h = G(W), co = new Perso(h, 'costume'), y = new Perso(W, 'yanis'), c = new Coffre(W), pl = G(W), gt = [...Array(16)].map((_, i) => path(pl, 'M0,-26 Q18,6 0,18 Q-18,6 0,-26 Z', i % 3 ? '#9cc4ff' : '#dfeaff', 6)); W.insertBefore(c.g, y.root);
      const vg = path(pl, '', '#9cc4ff', 8);
      anim(t => {
        const e = t - T('L20%38'), q = clamp(e / .45), tir = e < 0 ? sin(t * 16) * 14 : 0;
        y.set({turn: .3, tor: e < 0 ? -14 + tir * .5 : lerp(-26, -4, q), hd: -2, nua: 62, nfa: e < 0 ? 8 : lerp(8, 60, q), fua: 66, ffa: e < 0 ? 8 : lerp(8, 56, q), nth: 26, nsh: -16, fth: -20, fsh: -12}, e < 0 ? 'effort' : ['crie', {}], 255 - (e < 0 ? 0 : q * 10) + tir * .5, 1290, 1, 1.34, t);
        const a = y.at('hand'), b = y.at('fhand'); c.set((a[0] + b[0]) / 2 + (e < 0 ? 74 : 44), (a[1] + b[1]) / 2 + 76, .66, e < 0 ? tir * .3 : -8 * (1 - q));
        co.set(e < 0 ? {turn: .3, tor: -10 - tir * .5, nua: 58, nfa: 12, fua: 62, ffa: 12, nth: 22, nsh: -14, fth: -18, fsh: -8} : {turn: .4, tor: -6, hd: -14, nua: 120, nfa: 30, fua: 80, ffa: 50, nth: 60, nsh: -30, fth: 34, fsh: -20, hand: 'open', fhand: 'open'}, e < 0 ? 'effort' : ['choc', {mo: 1.2}], 0, 0, -1, 1.16, t);
        const fk = e < 0 ? 0 : q * q; tf(h, lerp(740 + tir * .5, 300, fk), lerp(1280, 1250, fk) - sin(q * 3.14) * 60 * (e > 0), 1, fk * 74);
        const s = t - T('L20%62'); show(pl, s > 0 && s < .8); gt.forEach((g, i) => { const v = (i - 7.5) * 78; tf(g, 800 + v * s * 1.3, 1240 - (700 + (i * 137 % 420)) * s + 1300 * s * s, 1.3, v * .1); });
        const hh = Math.max(0, sin(clamp(s / .5) * 3.14)) * 170; vg.setAttribute('d', `M560,1262 Q580,${n(1262 - hh)} 540,${n(1230 - hh * 1.1)} Q680,${n(1262 - hh * .7)} 700,1262 Q800,${n(1262 - hh * .5)} 900,1262 Q930,${n(1262 - hh * .8)} 1060,${n(1230 - hh)} Q1010,${n(1262 - hh * .6)} 1040,1262 Z`);
      });
      mot(H, anim, 'PLOUF !', 680, 460, 130, 6, 'L20%62', 'L21', '#4fb3ff');
    });
    S.shake('L20%62', .4, 18);
    plan(sc, 'L21-0.1', 's6e', [['L21-0.1', 540, 830, 1.12], ['L21%60', 540, 880, 1.02], ['s6e', 540, 800, 1.2, 0, 'in']], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#101740'], [.6, '#33408a'], [1, '#1a2050']]); FX.stars(W, 50, 1080, 700, 8); FX.skyline(W, -200, 1300, 1000, '#1a2256', 17, 150, 420, '#ffd27a'); rect(W, -500, 990, 2080, 1300, '#2c3160', 8);
      const ca = new CamionFace(W, svg), D = ca.dedans; rect(D, -300, -760, 600, 330, '#3a3360', 0);
      for (const x of [-150, 140]) { rect(D, x - 95, -640, 190, 260, '#6a4a5a', 7, {rx: 30}); }
      const c = new Coffre(D), y = new Tete(D, po(LOOKS.yanis, {trait: .8})); c.set(130, -428, .92); line(D, 'M20,-660 L214,-470', OL, 34); line(D, 'M20,-660 L214,-470', '#d8d0c0', 22); rect(D, 96, -596, 44, 36, '#e8343d', 6, {rx: 6});
      const ep = path(D, 'M-290,-380 Q-270,-520 -150,-524 Q-30,-520 -14,-380 Z', '#f58220', 7); D.insertBefore(ep, y.g); D.insertBefore(c.g, ep);
      const vo = G(D); ell(vo, 0, 0, 96, 60, 'none', 34, {stroke: OL}); ell(vo, 0, 0, 96, 60, 'none', 20, {stroke: '#4a4658'}); for (const s of [-1, 1]) ell(vo, s * 84, -24, 24, 22, '#cf9563', 6);
      vapeur(W, anim, 900, 1240, 130, -150, 5, 50, '#c9c6da', .8);
      anim(t => {
        const go = t > T('L21%62'), tx = go ? sin(t * 40) * 3 : (sin(t * 7) > .2 ? sin(t * 60) * 9 : 0);
        tf(ca.g, 540 + tx, 1310 - (go ? abs(sin(t * 18)) * 10 : 0), 1.16, go ? sin(t * 9) * .8 : 0); ca.phares(go ? 1 : sin(t * 7) > .2 ? .5 : .1);
        y.set(['effort', {f: 2, o: .95, lb: .1, sueur: 1, px: sin(t * 3), dresse: .2}], t, -150, -590 + sin(t * 9) * 3, 1.12, sin(t * 5) * 3); tf(vo, -150, -452, 1, sin(t * 6) * 16);
      });
      petit(H, anim, 'TEUF... TEUF...', 540, 1220, 100, -4, 'L21%8', 'L21%58', '#c9c6da'); mot(H, anim, 'VROUM !', 540, 1190, 120, -5, 'L21%62', 's6e', '#ff8a3f');
    });
  }

  // ================================================================== s7 : la poursuite
  {
    const sc = S.scene(world, 's7', 'whip');
    plan(sc, 's7', 'L23-0.1', [['s7', 600, 900, 1.08, -5], ['L22%50', 540, 900, 1, -5], ['L23', 530, 920, 1.03, -7]], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#0c1238'], [.55, '#3a3a8a'], [1, '#141a40']]); C.lune(W, 840, 470, 70);
      const loin = G(W), pres = G(W); for (let i = 0; i < 2; i++) { const g = G(loin, {transform: `translate(${i * 1500},0)`}); FX.skyline(g, 0, 1470, 950, '#1c2256', 41, 160, 460, '#ffd27a'); }
      rect(W, -500, 940, 2080, 1500, '#2b2e58', 9); const li = line(W, '', '#ffe9a0', 16), arb = [0, 1, 2].map(() => FX.streetlight(pres, 0, 960, 500, '#ffd27a', svg)); W.appendChild(pres); path(W, 'M-500,1330 H1580 V2300 H-500 Z', '#20224a', 8);
      const v = new Voiture(W), ca = new Camion(W), fx = [path(W, '', '#ffe45a', 0, {opacity: .35}), path(W, '', '#fff2b0', 0, {opacity: .35})], fum = G(W);
      anim(t => {
        loin.setAttribute('transform', `translate(${n(-300 - (t * 260) % 1500)},0)`); let d = ''; for (let i = 0; i < 7; i++) { const x = 1500 - ((t * 1700 + i * 300) % 2100); d += `M${n(x)},1070 h130 M${n(x)},1290 h150 `; } li.setAttribute('d', d);
        arb.forEach((a, i) => a.setAttribute('transform', `translate(${n(1500 - ((t * 1250 + i * 800) % 2400))},0)`));
        const ap = eio(prog(t, 's7', 'L22%75')), x1 = lerp(200, 345, ap) + sin(t * 3) * 12, x2 = 740 + sin(t * 2.3) * 20, y2 = 1080 + sin(t * 4) * 6;
        v.set(x1, 1275, .68, sin(t * 11) * .7, t, 22); ca.set(x2, y2, .74, sin(t * 13) * 1.6, t, 24);
        fx[0].setAttribute('d', `M${n(x1 + 270)},1186 L${n(x1 + 1100)},1080 V1330 L${n(x1 + 270)},1202 Z`); fx[1].setAttribute('d', `M${n(x2 + 225)},${n(y2 - 116)} L1500,${n(y2 - 170)} V${n(y2 + 60)} L${n(x2 + 225)},${n(y2 - 90)} Z`);
      });
      vapeur(W, anim, 500, 1060, -240, -60, 5, 34, '#c9c6da', .6); FX.streaks(W, -200, 1300, 560, 1330, 14, 'rgba(255,255,255,.4)', 's7', 'L23', 3000);
      mot(H, anim, 'SCRIIII !', 430, 560, 104, -8, 'L22%10', 'L22%75', '#ff5a5a');
    });
    plan(sc, 'L23-0.1', 'L24-0.1', [['L23-0.1', 540, 860, .98], ['L23%50', 540, 860, 1.04], ['L24', 500, 800, 1.4]], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#1a2358'], [1, '#0c1030']]); rect(W, -500, 1230, 2080, 1200, '#1a1c3a', 8);
      const ca = new CamionFace(W, svg), D = ca.dedans; rect(D, -300, -760, 600, 330, '#141a3a', 0); const y = new Tete(D, po(LOOKS.yanis, {trait: .8}));
      C.brique(W, -640, -300, 830, 2700, '#5a3a58', '#3a2440'); C.brique(W, 890, -300, 830, 2700, '#5a3a58', '#3a2440'); rect(W, 10, 560, 90, 130, '#1a1430', 8); path(W, 'M960,500 h70 v300 h-70 Z', '#2a2040', 8);
      const noir = rect(W, -600, -600, 2300, 3200, '#060818', 0), yx = new Tete(W, po(LOOKS.yanis, {trait: .8})), pouls = rect(H, -100, -100, 1280, 2120, FX.rad(svg, [[0, '#c9202c', 0], [.55, '#c9202c', 0], [1, '#c9202c', .75]], .5, .45, .75), 0);
      for (const el of [...yx.g.children]) if (!yx.yeux.some(o => el === o.w || el === o.tour || el.contains(o.iris)) && el.tagName !== 'clipPath' && !yx.sourcils.includes(el)) el.style.visibility = 'hidden';
      yx.sourcils.forEach(s => { s.style.stroke = '#6a70a8'; }); yx.yeux.forEach(o => { o.tour.style.stroke = '#0a0c20'; });
      anim(t => {
        const off = t > T('L23%28'), b = Math.max(0, sin((t - T('L23%55')) * 7.5)), px = sin(t * 2.6) > 0 ? 1 : -1;
        tf(ca.g, 540, 1290 + (off ? 0 : sin(t * 30) * 3), .84, 0); ca.phares(off ? 0 : 1); noir.setAttribute('opacity', off ? .74 : .1); show(yx.g, off);
        const ex = ['peur', {f: 0, px, ph: .4, m: 'pince', dresse: .2}]; y.set(ex, t, -120, -575, 1.2); yx.set(ex, t, 540 - 120 * .84, 1290 - 575 * .84, 1.008);
        pouls.setAttribute('opacity', t > T('L23%55') ? n(b * 80) / 100 : 0);
      });
      mot(H, anim, 'CLIC', 540, 480, 90, -6, 'L23%28', 'L23%50', '#6a70a8'); petit(H, anim, 'BOUM BOUM', 540, 480, 110, 0, 'L23%56', 'L24', '#ff5a6a');
    });
    plan(sc, 'L24-0.1', 's7e', [['L24-0.1', 540, 860, 1], ['L24%60', 560, 850, 1.08], ['s7e', 460, 900, 1.16]], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#141b48'], [1, '#0a0d28']]); rect(W, 330, 300, 620, 800, '#3f4fa0', 0); FX.skyline(W, 320, 960, 900, '#28347a', 23, 200, 420, '#ffd27a'); rect(W, 320, 890, 640, 220, '#5a64a8', 6); line(W, 'M320,990 H960', '#ffe9a0', 10);
      const pas = G(W, {'clip-path': C.clip(svg, 'M360,200 H920 V1090 H360 Z')}), v = new Voiture(pas), fa = path(pas, '', '#ffe45a', 0, {opacity: .4});
      path(W, 'M-600,-600 H360 V1070 L-600,2300 Z', '#33244a', 11); path(W, 'M1700,-600 H920 V1070 L1700,2000 Z', '#2a1d40', 11); path(W, 'M360,1070 H920 L1700,2000 V2600 H-600 V2300 Z', '#1c1e40', 10);
      let d = ''; for (let i = 0; i < 12; i++) d += `M360,${330 + i * 66} L-200,${-60 + i * 190} M920,${330 + i * 66} L1400,${0 + i * 170} `; line(W, d, '#1c1430', 6);
      const y = new Tete(W, po(LOOKS.yanis, {trait: .75})), ep = buste(W, y, 290, 1040, 2.7);
      anim(t => {
        const x = lerp(-450, 1750, prog(t, 'L24%28', 'L24%60')); v.set(x, 1040, .78, 0, t, 24); fa.setAttribute('d', `M${n(x + 320)},930 L${n(x + 1000)},830 V1080 L${n(x + 320)},960 Z`);
        const s = t > T('L24%74'); y.set(s ? ['sourire', {f: 12, px: 1, ferme: 'dodo', m: 'o', mo: 0, sueur: .6}] : ['souffle', {f: 14, px: lerp(-.6, 1.4, prog(t, 'L24%28', 'L24%60')), gonfle: 1, sueur: 1}], t, 290, 1040 + (s ? 14 : sin(t * 30) * 1.5), 2.7, s ? 5 : 0);
      });
      const vf = G(W); vapeur(vf, anim, 420, 1160, 330, -60, 4, 44, '#dfe6ff', .85); anim(t => show(vf, t > T('L24%74')));
      FX.streaks(pas, 200, 1000, 600, 1080, 12, 'rgba(255,255,255,.5)', 'L24%30', 'L24%62', 3400); mot(H, anim, 'VROOOM !', 640, 470, 116, 5, 'L24%34', 'L24%72', '#ff8a3f'); petit(H, anim, 'OUF...', 700, 1130, 116, 4, 'L24%76', 's7e', '#dfe6ff');
      nuit(H, svg, .45);
    });
  }

  // ================================================================== s8 : le nom
  {
    const sc = S.scene(world, 's8', 'zoom');
    plan(sc, 's8', 'L26-0.1', [['s8', 540, 860, 1], ['L25%50', 560, 890, 1.06], ['L26', 570, 900, 1.14]], ({W, H, svg, anim}) => {
      C.cabane(W, svg, true, 1210); rect(W, 420, 1180, 620, 90, '#6a4a5a', 9, {rx: 26});
      path(W, 'M975,560 L300,900 V1400 L900,1300 Z', '#fff2a8', 0, {opacity: .28}); ell(W, 640, 960, 420, 300, FX.rad(svg, [[0, '#fff2a8', .6], [1, '#fff2a8', 0]]), 0);
      const la = C.lampe(W); la.setAttribute('transform', 'translate(925,520) rotate(118)'); line(W, 'M960,300 L950,440', '#c9ccd4', 8);
      const c = new Coffre(W), y = new Perso(W, 'yanis', .95), po2 = [...Array(12)].map((_, i) => ell(W, 0, 0, 12 + i % 4 * 5, 10 + i % 4 * 4, ['#e08a48', '#c9702a', '#f0b478'][i % 3], 3.5));
      anim((t, u) => {
        const f = sin(t * 13); c.set(680, 1200, 1.45, f * .4, {plaque: clamp((u - .45) * 1.8)});
        y.set({turn: .15, tor: 22, hd: 10, nua: 108 + f * 9, nfa: -6 - f * 14, fua: 40, ffa: 46}, ['effort', {f: 16, px: 1, py: 4, o: .8}], 255 + f * 8, 1590, 1, 1.66, t);
        po2.forEach((p, i) => { const k = (t * 1.1 + i / 12) % 1, a = (200 + i * 14) * Math.PI / 180; tf(p, 660 + cos(a) * 340 * k + f * 40, 820 + sin(a) * 330 * k + 200 * k * k, 1.3 - k); p.setAttribute('opacity', n((1 - k) * 100) / 100); });
      });
      petit(H, anim, 'FROTT', 600, 520, 100, -8, 'L25%8', 'L25%44', '#ffb05a'); petit(H, anim, 'FROTT FROTT', 590, 450, 96, 4, 'L25%46', 'L26', '#ffe14a'); nuit(H, svg, .6);
    });
    plan(sc, 'L26-0.1', 'L27-0.1', [['L26-0.1', 480, 860, 1.02, -4], ['L26%50', 540, 860, 1.1, -2], ['L27', 580, 850, 1.3, 2, 'lin']], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#b0521f'], [.5, '#cc6a30'], [1, '#8a3f1a']]); const r = FX.rnd(17); for (let i = 0; i < 46; i++) ell(W, r() * 1500 - 200, r() * 1800, 20 + r() * 90, 12 + r() * 50, ['#e08a48', '#94451d', '#7a3414'][i % 3], 0, {opacity: .5, transform: `rotate(${n(r() * 40 - 20)} 540 900)`});
      line(W, 'M-200,330 H1300 M-200,1330 H1300', '#6a2c10', 18); for (const x of [60, 340, 740, 1020]) for (const y of [330, 1330]) { ell(W, x, y, 34, 34, '#a85a2a', 9); line(W, `M${x - 14},${y - 10} q10,-12 22,-8`, '#f0b478', 7); }
      const defs = E('filter', {id: 'flouNom', x: '-10%', y: '-30%', width: '120%', height: '160%'}, svg.defs); E('feGaussianBlur', {stdDeviation: 5}, defs);
      const pl = G(W); rect(pl, 120, 600, 840, 480, OL, 0, {rx: 34}); rect(pl, 132, 612, 816, 456, FX.lin(svg, [[0, '#ffe88a'], [.5, '#f2b632'], [1, '#d08a1a']], 0, 0, 1, 1), 0, {rx: 26}); rect(pl, 164, 644, 752, 392, 'none', 8, {rx: 16, stroke: '#a8691a'});
      const gr = G(pl, {filter: 'url(#flouNom)'}); line(gr, 'M230,810 q20,-90 50,0 t44,-20 q10,60 40,10 t50,0 q20,-60 44,0 t40,0 M560,730 q-10,90 20,84 t46,-30 q20,50 46,10 t46,0 q20,-40 40,0 t60,0', '#7a4408', 22); line(gr, 'M330,940 q24,-60 50,0 t50,0 t50,0 q20,-70 50,0 t50,0 t50,0 q20,30 60,-10 t60,0', '#7a4408', 20);
      for (const [x, y] of [[196, 676], [884, 676], [196, 1004], [884, 1004]]) ell(pl, x, y, 15, 15, '#a8691a', 6);
      const cp = E('clipPath', {id: 'glintNom'}, svg.defs); E('rect', {x: 132, y: 612, width: 816, height: 456, rx: 26}, cp); const gl = G(pl, {'clip-path': 'url(#glintNom)'}), gp = path(gl, 'M0,560 L150,560 L20,1120 L-130,1120 Z M190,560 H230 L100,1120 H60 Z', '#fff', 0, {opacity: .6});
      const rouille = G(W), tach = [...Array(24)].map((_, i) => path(rouille, 'M-120,-30 Q-90,-100 0,-84 Q100,-110 124,-20 Q130,70 30,80 Q-90,100 -120,-30 Z', ['#b9581f', '#c9682a', '#a84a1a'][i % 3], 0)), m = new Main(W, MAINS.yanis);
      const et = C.etincelles(W, [[180, 560, 2], [900, 620, 2.4], [860, 1090, 1.8], [240, 1080, 1.6], [560, 560, 1.7]], '#fffbe0');
      anim(t => {
        const k = prog(t, 'L26-0.1', 'L26%42'), out = eio(prog(t, 'L26%42', 'L26%55')), mx = 120 + k * 760, my = 860 + sin(t * 12) * 130;
        tach.forEach((p, i) => { const x = 150 + (i % 8) * 112, y = 660 + Math.floor(i / 8) * 170; const e = clamp((mx - x + 120) / 130); tf(p, x, y + e * 30, Math.max(.01, 1.1 - e * 1.1), i * 37); });
        m.set(mx - out * 1100, my + out * 300, 1.25, 8, [[30, 30], [34, 32], [38, 34], [42, 36]], [6, 20]); gp.setAttribute('transform', `translate(${n(((t - T('L26%50')) * 620) % 1500 - 100)},0)`); et(t, out);
      });
      nuit(H, svg, .7, '#2a0c04');
    });
    plan(sc, 'L27-0.1', 'L28-0.1', [['L27-0.1', 620, 900, 1.3], ['L27%15', 540, 860, 1, 0, 'snap'], ['L28', 540, 850, 1.08]], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#2a1a5c'], [.6, '#5a3aa0'], [1, '#1c1240']]); const r = G(W); FX.rays(r, 700, 950, 20, '#b88aff', .3, 14);
      const y = new Perso(W, 'yanis', .8), la = C.lampe(W), fa = path(W, 'M66,-36 L620,-240 V240 L66,36 Z', '#fff2a8', 0, {opacity: .4}); W.insertBefore(fa, y.root);
      const b = bulleReve(W, anim, 330, 600, 230, 220, [[545, 890, 14], [505, 835, 22]], 'L27%38', '#e8f8dc'), v = new Tete(b, LOOKS.balayeur); path(b, 'M190,775 Q210,700 330,696 Q450,700 470,775 Q330,850 190,775 Z', '#46a85c', 8); b.appendChild(v.g);
      anim(t => {
        const e = Math.max(0, t - T('L27%12'));
        y.set({turn: 1, tor: 0, hd: 0, nua: 34, nfa: 110 - Math.min(20, e * 60), fua: 22, ffa: 126, hand: 'open', fhand: 'open'}, ['choc', {f: -4, px: -1, py: t > T('L27%38') ? -3 : 2, dresse: .5 * Math.exp(-e * 2), sueur: .8, mo: 1.1}], 680, 1830, 1, 1.8, t);
        const lx = 480 - e * 90, ly = 1080 + 900 * e * e - 180 * e, rr = 200 + e * 420; tf(la, lx, ly, 1.1, rr); tf(fa, lx, ly, 1.1, rr); show(la, ly < 1900); show(fa, ly < 1900);
        v.set(['joie', {f: 6}], t, 330, 590 + sin(t * 3) * 5, 1.95, sin(t * 2.4) * 4);
      });
      mot(H, anim, 'TA-DAAAM !', 640, 430, 118, 4, 'L27%8', 'L27%36', '#e8343d');
    });
    S.shake('L27%10', .4, 18);
    plan(sc, 'L28-0.1', 's8e', [['L28-0.1', 540, 880, 1.02], ['L28%50', 530, 870, 1.06, 2], ['s8e', 550, 870, 1.1, -2]], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#0d1640'], [.6, '#2f5a9a'], [1, '#14204a']]); C.lune(W, 230, 470, 76); FX.stars(W, 50, 1080, 700, 3);
      const mur = G(W), cols = ['#3a4a8a', '#5a3f7a', '#2f5f7a', '#4a3a6a']; for (let i = 0; i < 9; i++) { const x = i * 330, h = 460 + (i % 4) * 90; rect(mur, x, 1130 - h, 322, h, cols[i % 4], 8); path(mur, `M${x - 8},${1130 - h} h338 l-40,-70 h-258 Z`, '#1c2048', 8); for (const [wx, wy] of [[50, 90], [200, 90], [50, 260]]) rect(mur, x + wx, 1130 - h + wy, 74, 100, (i % 4 + wx) % 3 ? '#1a2048' : '#ffd27a', 7); rect(mur, x + 200, 1130 - 190, 84, 190, '#1c1838', 7); }
      rect(W, -500, 1130, 2080, 1300, '#4a5488', 9); const dl = line(W, '', '#343c6c', 7); ell(W, 530, 1292, 180, 20, '#0a0d28', 0, {opacity: .5}); const y = new Perso(W, 'yanis'), c = new Coffre(y.porte(() => {}));
      anim(t => {
        const s = (t - T('L28-0.1')) * 760; mur.setAttribute('transform', `translate(${n(-100 - s % 1320)},0)`); let d = ''; for (let i = 0; i < 8; i++) { const x = 1300 - ((s + i * 220) % 1760); d += `M${n(x)},1134 L${n(x - 130)},1420 `; } dl.setAttribute('d', d);
        y.set(po(Toon.cycle(t * 13, 1.05, 'sprint'), {nua: 34, nfa: 62, fua: 40, ffa: 58, hd: -10, tor: 14}), ['inquiet', {px: 1, sueur: 1, m: 'cri', mo: .2 + .2 * abs(sin(t * 6))}], 490, 1290, 1, 1.6, t); c.set(80, -16, .62, sin(t * 13) * 3, {plaque: 1});
      });
      vapeur(W, anim, 380, 1280, -260, -40, 4, 32, '#c9d4f0', .7); FX.streaks(W, -200, 1300, 480, 1240, 12, 'rgba(255,255,255,.4)', 'L28-0.1', 's8e', 2600);
      ['TAP', 'TAP', 'TAP', 'TAP'].forEach((m, i) => petit(H, anim, m, [170, 260, 150, 250][i], [1010, 880, 960, 830][i], 88, -10 + i * 6, `L28%${8 + i * 22}`, `L28%${28 + i * 22}`, '#ffe14a'));
    });
  }

  // ================================================================== s9 : la chambre vide
  {
    const sc = S.scene(world, 's9', 'zoom');
    const chambre = (W, svg) => {
      C.fond(W, svg, [[0, '#1f3a4a'], [.6, '#33606a'], [1, '#1f3a4a']]); rect(W, -500, 1090, 2080, 1300, '#4a3440', 9); let d = ''; for (let i = 0; i < 9; i++) d += `M${540 + (i - 4) * 150},1094 L${540 + (i - 4) * 330},1700 `; line(W, d, '#2f2030', 7);
      rect(W, 380, 470, 280, 290, '#22357a', 12); C.lune(W, 560, 580, 50); line(W, 'M520,470 V760 M380,615 H660', OL, 9); path(W, 'M380,1094 H660 L800,1500 H300 Z', '#a8c4ff', 0, {opacity: .2});
    };
    plan(sc, 's9', 'L30-0.1', [['s9', 560, 800, 1], ['L29%45', 480, 840, 1.1], ['L29%60', 540, 1060, 1.12], ['L30', 540, 1090, 1.2]], ({W, H, svg, anim}) => {
      chambre(W, svg); rect(W, 700, 860, 330, 60, '#6a5a78', 8); rect(W, 690, 910, 350, 180, '#7a4a3a', 9); path(W, 'M700,866 q60,-60 130,0 Z', '#e8e4f0', 7);
      const ch = G(W, {transform: 'translate(760,1200) rotate(82)'}); line(ch, 'M-60,0 V-120 H60 V0 M-60,-120 V-280 M60,-120 V-280 M-60,-260 H60 M-60,-200 H60', OL, 32); line(ch, 'M-60,0 V-120 H60 V0 M-60,-120 V-280 M60,-120 V-280 M-60,-260 H60 M-60,-200 H60', '#b0744a', 18);
      const b = C.balai(W); b.setAttribute('transform', 'translate(470,1235) rotate(82) scale(1.15)'); const halo = ell(W, 500, 1240, 400, 90, '#fff3a8', 0, {opacity: 0}); W.insertBefore(halo, b);
      const p = G(W); path(p, 'M0,0 H300 V780 L230,800 L190,740 L120,800 H0 Z', '#8a5a3c', 11); rect(p, 44, 60, 210, 250, '#754a30', 8); path(p, 'M44,390 H254 V690 L190,650 L150,700 H44 Z', '#754a30', 8); ell(p, 262, 390, 20, 20, '#e8b53a', 7); line(p, 'M210,350 L300,300 M230,380 L290,450 M180,330 L210,350 L190,420', OL, 9);
      path(W, 'M-600,-600 H70 V1700 H-600 Z M1010,-600 H1700 V1700 H1010 Z M-600,-600 H1700 V330 H-600 Z', '#231a30', 11); const ecl = [[110, 1130, 20], [220, 1180, -30], [330, 1140, 60], [160, 1240, 10]].map(([x, y, r]) => path(W, 'M-50,-8 L40,-14 L54,4 L-30,12 Z', '#b0744a', 6, {transform: `translate(${x},${y}) rotate(${r})`}));
      anim(t => { p.setAttribute('transform', `translate(84,330) rotate(${n(9 + sin(t * 2.1) * 4)}) scale(${n((.95 + sin(t * 2.1) * .05) * 100) / 100},1)`); halo.setAttribute('opacity', n(prog(t, 'L29%55', 'L29%70') * (.35 + .15 * sin(t * 6)) * 100) / 100); });
      petit(H, anim, 'CRIIIC...', 690, 430, 104, 5, 'L29%5', 'L29%55', '#ffb05a'); nuit(H, svg, .7);
    });
    plan(sc, 'L30-0.1', 'L31-0.1', [['L30-0.1', 540, 900, 1], ['L30%40', 560, 900, 1.1], ['L31', 580, 760, 1.2]], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#5a3e4c'], [1, '#3a2634']]); for (let i = 0; i < 9; i++) { rect(W, -400, 160 + i * 190, 1900, 184, i % 2 ? '#6b4a52' : '#5f414a', 7); line(W, `M${100 + i * 90},${240 + i * 190} q120,-20 240,0 t240,0`, '#46303a', 6); }
      path(W, 'M300,0 H800 L1080,1900 H160 Z', '#a8c4ff', 0, {opacity: .13});
      const b = C.balai(W); b.setAttribute('transform', 'translate(380,560) rotate(74) scale(2)');
      const om = ell(W, 640, 1130, 240, 60, '#17111b', 0, {opacity: .45}), g = G(W);
      path(g, 'M-90,170 Q-110,60 -96,0 L-150,-70 Q-176,-116 -140,-130 Q-112,-138 -84,-96 L-62,-70 L-72,-210 Q-68,-246 -40,-244 Q-14,-240 -14,-210 L-8,-110 L4,-236 Q14,-268 40,-262 Q64,-254 60,-222 L52,-104 L84,-204 Q100,-232 124,-220 Q146,-206 136,-174 L104,-60 Q120,60 96,170 Z', '#2d2836', 12); path(g, 'M-104,150 H108 V212 H-104 Z', '#17111b', 10); line(g, 'M-30,-60 L-34,20 M14,-66 L12,20 M58,-56 L54,20', '#6a6278', 8); ell(g, 4, 180, 14, 14, '#ffd21f', 6);
      const m = new Main(W, MAINS.yanis), po3 = G(W);
      anim(t => {
        const k = eio(prog(t, 'L30%5', 'L30%38')), up = eio(prog(t, 'L30%48', 'L30%80')), tr = sin(t * 34) * 5, f = clamp((t - T('L30%36')) / .3);
        const gx = 660 + tr * up, gy = 1050 - up * 260; tf(g, gx, gy, 1.12, 64 - up * 74 + sin(t * 2) * 3 * up); om.setAttribute('opacity', n((.45 - up * .3) * 100) / 100);
        m.set(lerp(-380, 390, k) + tr, lerp(1160, 1000, k) - up * 170 + tr * .4, 1.12, lerp(-4, 8, k), [[-6 + f * 14, 6 + f * 34], [0 + f * 14, 8 + f * 36], [6 + f * 14, 10 + f * 38], [14 + f * 14, 14 + f * 40]], [-34 + f * 40, 20]);
      });
      petit(H, anim, 'DOOONG...', 330, 1230, 110, -4, 'L30%40', 'L31', '#b88aff'); nuit(H, svg, .75);
    });
    plan(sc, 'L31-0.1', 'L32-0.1', [['L31-0.1', 540, 920, 1.3, 4], ['L32', 540, 860, 1, -2, 'out']], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#14202c'], [1, '#14202c']]);
      // pièce vue d'en haut : sol au centre, quatre murs qui s'ouvrent vers nous
      path(W, 'M-60,230 H1140 L900,520 H180 Z', '#3f7480', 11); path(W, 'M-60,230 L180,520 V1200 L-60,1700 Z', '#2f5a66', 11); path(W, 'M1140,230 L900,520 V1200 L1140,1700 Z', '#2a505c', 11); path(W, 'M-60,1700 L180,1200 H900 L1140,1700 Z', '#244652', 11); rect(W, 180, 520, 720, 680, '#6b4a52', 11);
      let d = ''; for (let x = 270; x < 900; x += 90) d += `M${x},520 V1200 `; line(W, d, '#4a323c', 6); path(W, 'M420,520 H660 L760,1200 H320 Z', '#a8c4ff', 0, {opacity: .22});
      rect(W, 700, 560, 170, 290, '#8a7a98', 9, {rx: 14}); rect(W, 716, 574, 138, 74, '#f0eef8', 7, {rx: 14}); const b = C.balai(W); b.setAttribute('transform', 'translate(300,760) rotate(28) scale(.75)');
      // le crochet vide et la trace de la casquette
      path(W, 'M196,420 q80,-90 160,0 q40,4 56,18 h-216 Z', 'none', 6, {stroke: '#a8d0d8', 'stroke-dasharray': '14 12'}); line(W, 'M276,342 v34 q0,24 24,20', OL, 20); line(W, 'M276,342 v34 q0,24 24,20', '#e8b53a', 10);
      ell(W, 540, 1064, 190, 56, OL, 0, {opacity: .45}); const c = new Coffre(W), y = new Perso(W, 'yanis');
      anim(t => { const q = sin(t * 2.2); y.set({turn: .6, tor: 2, hd: -6, nua: 10, nfa: 14, fua: 4, ffa: 20, hand: 'open', fhand: 'open'}, ['inquiet', {px: q, py: -4, bi: -13, larmes: t > T('L31%50') ? .9 : 0}], 530, 1070, q > -.2 ? 1 : -1, 1.12, t); c.set(690, 1100, .72, 0, {plaque: 1}); });
      const v = line(W, '', '#cfe4f0', 7, {opacity: .6}); anim(t => { const x = 200 + ((t - T('L31-0.1')) * 420) % 900; v.setAttribute('d', `M${n(x)},900 h150 q40,0 36,-30 q-8,-22 -28,-10 M${n(x - 100)},960 h200`); });
      nuit(H, svg, .85);
    });
    plan(sc, 'L32-0.1', 's9e', [['L32-0.1', 540, 860, .86], ['L32%14', 420, 920, 1.3, 0, 'snap'], ['L32%38', 420, 920, 1.34], ['L32%46', 540, 840, 1, 0, 'snap'], ['s9e', 510, 850, 1.14]], ({W, H, svg, anim}) => {
      C.fond(W, svg, [[0, '#1f3a4a'], [.6, '#33606a'], [1, '#1a2f3c']]); line(W, 'M-200,300 V1900 M60,300 V1900 M1130,300 V1900', '#28505a', 9);
      rect(W, 520, 380, 440, 400, '#141c48', 15); FX.stars(G(W, {transform: 'translate(530,390)'}), 18, 420, 180, 4); path(W, 'M528,700 H952 V772 H528 Z', '#0c1030', 0);
      const vo = G(W); path(vo, 'M560,760 V680 Q566,646 606,640 L650,570 Q660,558 680,558 H810 Q828,558 838,570 L880,640 Q920,646 926,680 V760 Z', '#231e30', 9); path(vo, 'M668,584 H820 L850,640 H636 Z', '#4a5680', 7); line(vo, 'M690,700 H796 M690,724 H796', '#8a8aa0', 8);
      const ph = [[600, 1], [886, -1]].map(([x, s]) => { const h = ell(vo, x, 690, 190, 190, FX.rad(svg, [[0, '#fff2a0', 1], [.3, '#ffe45a', .6], [1, '#ffe45a', 0]]), 0); const l = path(vo, `M${x - s * 40},664 L${x + s * 46},694 L${x + s * 34},716 L${x - s * 34},708 Z`, '#6a6a78', 7); return [h, l]; });
      rect(W, 520, 380, 440, 400, 'none', 17); line(W, 'M740,380 V780', OL, 12); rect(W, 490, 776, 500, 34, '#6a4a3a', 9); const lum = path(W, 'M520,780 H960 L700,1900 H-200 Z', '#ffe88a', 0);
      const y = new Tete(W, po(LOOKS.yanis, {trait: .7})), ep = buste(W, y, 370, 990, 2.75);
      anim(t => {
        const e = t - T('L32%45'), on = e > 0 && !(e > .14 && e < .24), k = on ? 1 : 0; ph.forEach(([h, l]) => { h.setAttribute('opacity', k * (.85 + .15 * sin(t * 30))); l.setAttribute('fill', on ? '#fffbd0' : '#6a6a78'); }); lum.setAttribute('opacity', k * .28); vo.setAttribute('transform', e > 0 ? `translate(${n(sin(t * 50) * 2)},0)` : '');
        y.set(['peur', {f: on ? 8 : -2, px: on ? 1.3 : sin(t * 8) > 0 ? 1 : -1, py: on ? -4 : 0, sueur: 1, dresse: on ? .5 : .1, m: on ? 'cri' : 'inquiet', mo: .7}], t, 370, 980, 2.75, sin(t * 30) * .8);
      });
      mot(H, anim, 'VRRRR !', 380, 470, 110, -8, 'L32%50', 'L32%92', '#ff8a3f'); nuit(H, svg, .5);
      const fin = G(H); rect(fin, -100, -100, 1280, 2120, '#0a0812', 0); FX.rays(G(fin), 540, 820, 16, '#e8343d', .16, 8);
      const tx = [['À SUIVRE...', 760, 170, '#ffd23f'], ['PARTIE 2', 960, 130, '#fff']].map(([s, y0, z, f]) => { const e = E('text', {x: 540, y: y0, 'text-anchor': 'middle', 'font-family': 'Bangers, Anton, sans-serif', 'font-size': z, fill: f, stroke: OL, 'stroke-width': 20, 'paint-order': 'stroke fill'}, fin); e.textContent = s; return e; });
      anim(t => { const e = t - T('L32e+0.8'); show(fin, e > 0); tx.forEach((x, i) => x.setAttribute('transform', `translate(540,850) scale(${n((back((e - i * .15) / .3) + sin(t * 4) * .01) * 1000) / 1000 || .01}) translate(-540,-850)`)); });
    });
  }
};

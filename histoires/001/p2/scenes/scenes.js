// « Le coffre à dix euros », partie 2 : dix scènes, une action par phrase.
window.buildEpisode = (world, S) => {
  const { T, clamp, eio, eout } = S, C = Commun(S);
  // les décors dépassent du cadre : pas de bord noir pendant les secousses
  const scene = (...a) => { const sc = S.scene(...a); sc.div.style.overflow = sc.svg.style.overflow = 'visible'; return sc; };
  const { G, pa, li, el, re, tx, tf, vis, clip, lin, hexmix, lerp, n1, OL, p01, so, si, chute, plan, mot, Perso, coffre } = C;
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, R = Math.PI / 180;
  const P = Toon.P, TAU = Math.PI * 2;
  const ps = (...a) => Object.assign({}, ...a);
  const cam = (cx, cy, z, cx2 = cx, cy2 = cy, z2 = z * 1.08, r = 0, r2 = 0) => [[0, cx, cy, z, r], [1, cx2, cy2, z2, r2]];
  // poses
  const DEBOUT = { nua: 10, nfa: 14, fua: -10, ffa: 18 };
  const ASSIS = { nth: 88, nsh: -84, fth: 80, fsh: -76, tor: 2 };                    // sur un siège
  const PARTERRE = { nth: 128, nsh: -112, fth: 112, fsh: -92, tor: -4 };             // par terre, genoux relevés
  const GENOUX = { nth: 6, nsh: -92, fth: 14, fsh: -98, tor: 6 };
  const marche = (t, v = 9, a = 1) => Toon.cycle(t * v, a, 'walk');
  // larmes qui coulent sur un visage
  function larmes(p, c, fn = () => 1, n = 4, col = '#8fd3ff') {
    const L = [...Array(n)].map((_, i) => pa(p.ex, 'M0,-11 Q9,2 0,8 Q-9,2 0,-11Z', col, 3));
    c.on(t => L.forEach((e, i) => { const k = (t * .8 + i / n) % 1, on = fn(t); vis(e, on > .05); tf(e, (i % 2 ? 23 : -21) + (i % 2 ? 5 : -5) * k, -28 + 52 * k * k, on * (.6 + .6 * Math.min(1, k * 4))); }));
  }
  function sueur(p, c, fn = () => 1) { const e = pa(p.ex, 'M0,-15 Q12,3 0,11 Q-12,3 0,-15Z', '#a5e0ff', 4); c.on(t => { const k = (t * .7) % 1; vis(e, fn(t)); tf(e, 36, -72 + 60 * k, 1.1); }); }
  // clin d'œil, à appeler après set()
  const clin = (p, on) => { const e = p.yx[1]; if (!on) return; [e.w, e.i, e.p, e.s].forEach(q => vis(q, false)); const X = +e.w.getAttribute('cx'); e.l.setAttribute('d', `M${n1(X - 15)},2 Q${n1(X)},-14 ${n1(X + 15)},2`); };
  const voile = (c, col, fn) => { const e = re(c.top, -100, -100, 1300, 2150, col, 0); c.on(t => { const o = clamp(fn(t)); vis(e, o > .005); e.style.opacity = o; }); return e; };
  const halo = (g, svg, x, y, r, col, op = .6) => el(g, x, y, r, r, FX.rad(svg, [[0, col, op], [1, col, 0]]), 0);
  const sepia = (c, k = .5) => { c.W.style.filter = `sepia(${k})`; const b = re(c.top, 0, 0, 1080, 1920, FX.rad(c.svg, [[0, '#6a3a10', 0], [.62, '#6a3a10', 0], [1, '#3a1c06', .75]], .5, .45, .75), 0); return b; };
  // case de bande dessinée qui claque à l'écran
  function caseBD(c, x, y, w, h, rot, at, fond, build) {
    const g = G(c.W), A = T(at); re(g, -w / 2 + 14, -h / 2 + 18, w, h, OL, 0, 0, { opacity: .5 });
    const d = `M${-w / 2},${-h / 2} h${w} v${h} h${-w}Z`, i = G(g, { 'clip-path': clip(c.svg, d) }); re(i, -w / 2, -h / 2, w, h, lin(c.svg, ...fond), 0); build(i);
    pa(g, d, 'none', 0, { stroke: '#fff', 'stroke-width': 26 }); pa(g, d, 'none', 9);
    c.on(t => { vis(g, t >= A - .001); const k = eout(clamp((t - A) / .22)), z = A <= 0 ? 1.12 - .12 * k : 1.9 - .9 * k; tf(g, x, y, z, z, rot + (1 - k) * 5 + sin(t * 1.4 + x + y) * .5); });
    if (A > 0) S.shake(at, .3, 20);
    return i;
  }
  // chariot lancé, couché sur le dos : coffre dessus, Yanis derrière
  function attelage(parent) {
    const g = G(parent), d = C.diable(g), y = new Perso(g, 'yanis', {});
    return { g, y, set(x, yy, s, rot, t, o = {}) { tf(g, x, yy, s, s, rot); d.set(0, 0, 1, -80, t * 1100); y.set(ps({ tor: 24, hd: -14, nth: 96, nsh: -104, fth: 84, fsh: -100, face: 'cri', turn: .35, vib: 1.5 }, o), -400, -40, 1, 1, t, { hanche: [-395, -165], n: [-262, -262], f: [-250, -345] }); } };
  }
  const sol = 1290;

  // ================================================================ s1 : la fuite
  {
    const sc = scene(world, 's1', 'cut');
    plan(sc, 's1', 'L1', cam(540, 820, 1, 540, 820, 1.05), c => {
      const { W, svg, on } = c; re(W, -200, -200, 1500, 2300, lin(svg, '#ff9a2a', '#e8343d', '#7a1636'), 0); FX.rays(W, 540, 820, 18, '#ffd23f', .28, 7);
      const a = caseBD(c, 505, 480, 860, 326, -2, 0, ['#2b5a8a', '#123055'], g => { FX.rays(g, 0, 20, 14, '#6fc0ff', .25, 9); el(g, 0, 150, 260, 30, '#0b1c36', 0, { opacity: .6 }); const k = coffre(g); on(t => k.set(-40, 156, .88, { open: .72 + .12 * sin(t * 2.6), roue: t * 60, rot: sin(t * 2) * 1.2 })); const m = C.mouche(g); on(t => m(-60 + 200 * sin(t * 1.9), -20 + 50 * cos(t * 2.7), 1, t)); });
      void a;
      caseBD(c, 565, 806, 830, 300, 2, 'L0%34', ['#8c2f6a', '#4a1540'], g => { FX.rays(g, 0, 0, 14, '#ff8fd0', .2, -8); const m = C.mallette(g); on(t => { const k = clamp((t - T('L0%34') - .35) / .22); m.set(0, 128 - sin(k * Math.PI) * 14, 1.25, sin(t * 3) * 1.5, 1 - k * k); }); });
      caseBD(c, 505, 1128, 860, 320, -1.5, 'L0%72', ['#3f8a5a', '#17452c'], g => { FX.rays(g, 0, 0, 14, '#a5f0b8', .2, 8); const h = C.balai(g, 1), b = C.balai(g, 2), e = G(g); pa(e, 'M-90,-20 Q0,-54 92,-14 L88,26 Q0,-10 -86,22Z', '#dd2c36', 6); on(t => { const k = eout(clamp((t - T('L0%72') - .2) / .3)); tf(h, -90 - 60 * k, 50 - 10 * k, .95, .95, 72 - 22 * k); tf(b, 20 + 80 * k, 0 + 10 * k, .95, .95, 72 + 26 * k + sin(t * 3) * 2); tf(e, 20, 100, 1.1, 1.1, sin(t * 2) * 3); }); });
      mot(c, 'CLAC !', 760, 740, 8, 'L0%34+0.5', 'L0%72', '#ffd23f', 92);
      mot(c, 'CRAC !', 740, 1060, -7, 'L0%72+0.2', 'L1', '#ff8a3d', 92);
    });
    plan(sc, 'L1', 'L2', [[0, 500, 850, 1.02, -1], [.55, 560, 850, 1.12, 1], [1, 640, 830, 1.3, 2]], c => {
      const { W, svg, on } = c; C.salle(W, svg, { nuit: true }); C.chaise(W, 60, 1150, 1.1, 70, '#4a2f5a'); C.chaise(W, 420, 1110, .9, 0, '#4a2f5a');
      const om = G(W, { opacity: .8 }), oc = new Perso(om, 'corvane', { sansGants: true }); om.style.filter = 'brightness(0)';
      const d = C.diable(W), y = new Perso(W, 'yanis', {}), k = new Perso(W, 'corvane', {});
      sueur(y, c);
      on(t => {
        const q = p01(t, 'L1', 'L2'), pas = Math.floor(q * 4) + eio(clamp((q * 4) % 1 * 1.6));
        oc.set({ face: 'menace', tor: 14, nua: 70, nfa: 40, fua: 60, ffa: 50, turn: .35 }, 260 + q * 210, 1240, 1, 1.5 + q * .55, t);
        d.set(770, sol, 1.1, 0, 0);
        y.set({ face: 'terreur', turn: .7, nua: 42, nfa: 30, fua: 46, ffa: 30, tor: -4, vib: 2, look: -1 }, 745, sol, -1, 1.35, t, { n: [900, 960], f: [640, 930] });
        k.set(ps(marche(pas * 1.55, 1), { face: q > .55 ? 'menace' : 'faux', turn: .35, nua: 48, nfa: 62, fua: 30, ffa: 70, hd: 6, tor: 9 }), 120 + pas * 62, sol, 1, 1.32, t);
      });
      mot(c, 'CRIIIC…', 510, 1190, -6, 'L1%12', 'L1%48', '#8a7ad0', 90);
      voile(c, '#070515', t => .32 - .1 * p01(t, 'L1', 'L2'));
    });
    plan(sc, 'L2', 'L3', [[0, 500, 830, 1.05], [.3, 520, 830, 1], [1, 600, 850, 1.1]], c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#241a3a', '#4a2f5e', '#1a1228'), 0);
      const g = G(W, { transform: 'rotate(15 540 1050)' }), mur = G(g); for (let i = 0; i < 16; i++) { re(mur, i * 260, 260, 40, 800, '#33224a', 6); el(mur, i * 260 + 150, 470, 34, 34, '#ffd98c', 6); el(mur, i * 260 + 150, 470, 110, 110, '#ffd98c', 0, { opacity: .16 }); }
      re(g, -700, 1050, 2800, 1300, lin(svg, '#8a6a4a', '#3a2820'), 9); const pl = G(g); for (let i = 0; i < 40; i++) li(pl, `M${i * 130},1054 l-60,900`, '#5a4030', 7);
      const k = new Perso(g, 'corvane', { brasDevant: true }), a = attelage(g), A = T('L2');
      on((t, q, d) => {
        const v = eio(clamp(d / 1)), dist = d < 1 ? d * d * 550 : 550 + (d - 1) * 1500; mur.setAttribute('transform', `translate(${n1(-(dist % 260) - 700)},0)`); pl.setAttribute('transform', `translate(${n1(-(dist % 130) - 700)},0)`);
        k.set({ face: q < .3 ? 'choc' : 'cri', tor: 34, nua: 92, nfa: 4, fua: 70, ffa: 20, nth: 40, nsh: -20, fth: -40, fsh: -20, turn: .3 }, lerp(150, -330, eio(clamp((d - .7) / 2.4))), 1050, 1, 1.15, t);
        const h = d < .45 ? -140 * sin(d / .45 * Math.PI) : -14 * abs(sin(t * 15)) * v; a.set(lerp(610, 830, eio(q)), 1050 + h, 1.12, -sin(t * 11) * 2 * v, t * v, { face: d < .5 ? 'effort' : 'cri' });
      });
      const e = G(c.top); FX.streaks(e, 0, 1080, 330, 1250, 22, 'rgba(255,255,255,.55)', 'L2+0.9', 'L3', 3400);
      C.eclats(c, g, 380, 1050, 'L2%30', ['#ffd23f', '#ff8a3d', '#fff'], 18, 460, 5, .9); C.eclats(c, g, 420, 1050, 'L2%62', ['#ffd23f', '#ff8a3d', '#fff'], 18, 460, 8, .9);
      mot(c, 'HOP !', 330, 420, -8, 'L2+0.15', 'L2%30', '#ffd23f', 130); mot(c, 'VROUUUM !', 420, 400, -5, 'L2%55', 'L3', '#ff8a3d', 118); void A;
    });
    S.shake('L2+0.45', .35, 18);
    plan(sc, 'L3', 's1e', [[0, 480, 850, 1.05], [.25, 420, 900, 1.2], [.45, 540, 830, .98], [1, 560, 830, 1.06]], c => {
      const { W, svg, on } = c, B = T('L3%24'); re(W, -400, -400, 1900, 2800, lin(svg, '#4fb0e8', '#bfe8f5', '#ffe9b0'), 0); el(W, 850, 480, 100, 100, '#fff2a8', 0); FX.rays(W, 850, 480, 16, '#fff', .3, 5);
      FX.skyline(W, 500, 1500, 1120, '#8fb8d0', 7, 160, 420, '#fff'); re(W, -400, 1110, 1900, 1100, lin(svg, '#c9b8a5', '#7d7084'), 9);
      re(W, -400, 300, 850, 820, '#c98a5a', 9); let b = ''; for (let i = 0; i < 40; i++) b += `M${-360 + (i * 7 % 11) * 72},${330 + (i * 5 % 13) * 58} h56 v26 h-56Z `; li(W, b, '#a86a40', 5); re(W, -400, 270, 890, 50, '#7a4a3a', 9);
      re(W, 60, 560, 340, 552, '#2a1a28', 9); const po = G(W); for (let i = 0; i < 4; i++) re(po, 66 + i * 82, 566, 82, 544, i % 2 ? '#a8683a' : '#94582e', 7); li(po, 'M66,690 H394 M66,980 H394', OL, 30); li(po, 'M66,690 H394 M66,980 H394', '#6d7480', 18);
      const tr = pa(W, '', '#17111b', 0), bu = G(W); FX.burst(bu, 240, 830, 330, 560, 15, '#fff', OL, 9, 6); FX.burst(bu, 240, 830, 230, 400, 13, '#ffd23f', OL, 7, 9);
      const a = attelage(W), q = FX.rnd(21), pls = [...Array(18)].map((_, i) => { const l = 80 + q() * 150; return [pa(W, `M${n1(-l)},-22 L${n1(l - 20)},-24 L${n1(l)},-4 L${n1(l - 26)},8 L${n1(l - 4)},24 L${n1(-l + 16)},22 L${n1(-l - 8)},4Z`, ['#a8683a', '#c98a4a', '#94582e'][i % 3], 7), q() * 900 - 200, -300 - q() * 900, q() * 700 - 350, .5 + q() * .8]; });
      on(t => {
        const d = t - B, on2 = d >= 0; po.setAttribute('transform', on2 ? '' : `translate(${n1(sin(t * 70) * 7)},0)`); vis(po, !on2); tr.setAttribute('d', on2 ? '' : `M240,${830 - 0} l-30,-90 l24,10 l10,-70 l20,80 l30,-20 l-20,60 l50,30 l-60,4 l-10,60 l-16,-54 l-44,10Z`);
        vis(bu, on2 && d < .3); bu.style.opacity = 1 - clamp((d - .15) / .15); vis(a.g, on2); if (!on2) { pls.forEach(p => vis(p[0], false)); return; }
        const k = clamp(d / 1.9), e = eout(k); a.set(lerp(430, 900, e), 1085 - 290 * sin(Math.min(1, e * 1.04) * Math.PI * .72) + 150 * k, lerp(.45, 1.16, e), lerp(-26, 12, k), t, { face: 'cri' });
        pls.forEach(([p, vx, vy, w, s]) => { vis(p, true); tf(p, 250 + vx * d, 830 + vy * d + 900 * d * d * .5, s * (1 + d * .5), undefined, w * d); });
      });
      C.nuage(c, W, 240, 1090, 'L3%24', '#e8d2b0', 2, 1.3); mot(c, 'CRAAAC !', 560, 1170, -5, 'L3%24', 's1e', '#ff5a3d', 125);
    });
    S.shake('L3%24', .6, 34); S.impact('L3%24', 2); S.flashAt('L3%24+0.12', .5, .2);
  }

  // ================================================================ s2 : à sec
  {
    const sc = scene(world, 's2', 'whip');
    plan(sc, 's2', 'L5', [[0, 420, 850, 1.05], [.5, 560, 850, 1.12], [1, 590, 830, 1.22]], c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#58b6c9', '#c9ecd8', '#ffe3a0'), 0); FX.skyline(W, -300, 1500, 1060, '#8ac0bd', 12, 100, 300, '#fff'); re(W, -400, 1050, 1900, 1200, lin(svg, '#9aa3ad', '#5b606e'), 9);
      re(W, 820, 340, 60, 760, '#e8e2d4', 8); re(W, -400, 330, 1800, 130, '#e8343d', 9); re(W, -400, 420, 1800, 34, '#fff', 6);
      const v = C.camion(W, svg), cf = coffre(v.fen); cf.set(262, -214, .4, {}); v.fen.appendChild(v.refl);
      const tuyau = li(W, '', OL, 24), tuyau2 = li(W, '', '#4a4055', 12); re(W, 800, 640, 200, 500, '#2fa88a', 9, 14); re(W, 826, 680, 148, 110, '#17323a', 7, 8); const bar = G(W); re(W, 790, 1120, 220, 40, '#7d8794', 8, 6); pa(W, 'M900,860 Q950,930 900,950 Q850,930 900,860Z', '#fff', 7);
      const y = new Perso(W, 'yanis', {}), pi = G(W), bi = [50, 20, 10].map(n => C.billet(W, n, 130)), m = C.main(W, { peau: '#e0b089', peauD: '#b98560', manche: '#2fa88a' });
      sueur(y, c); W.insertBefore(pi, y.m.root);
      for (let i = 0; i < 5; i++) { const e = re(bar, 842, 700, 20, 70, '#ffd23f', 4, 3); on(t => e.setAttribute('transform', `translate(${i * 25},0) translate(0,770) scale(1,${(.35 + .6 * abs(sin(t * 5 + i))).toFixed(2)}) translate(0,-770)`)); }
      pa(pi, 'M-70,-14 H20 V-30 H54 V26 H24 L16,64 H-8 L-10,16 H-70Z', '#e8343d', 7);
      on((t, q) => {
        v.set(20, 1240, 1.22, 1, 0, t); const h = [775 + sin(t * 2) * 4, 905 + sin(t * 3) * 5], f = [505, 1010];
        y.set({ face: q > .6 ? 'triste' : 'inquiet', turn: .35, tor: 4, look: q > .45 ? 1 : -.6, hd: q > .6 ? 10 : 0, parle: q > .15 && q < .4 ? .6 : 0 }, 620, sol, 1, 1.42, t, { n: [...h, 1], f: [...f, -1] });
        const fh = y.at('fhand'); tf(pi, fh[0], fh[1], 1.05); const D = `M850,980 C760,1330 ${n1(fh[0] + 90)},1330 ${n1(fh[0] + 14)},${n1(fh[1] + 60)}`; tuyau.setAttribute('d', D); tuyau2.setAttribute('d', D);
        const nh = y.at('hand'); bi.forEach((b, i) => { const k = si(t, `L4%${46 + i * 14}`, .4); vis(b, k < 1); tf(b, lerp(nh[0] + 24, 1010, k), lerp(nh[1] - 46 + i * 8, 1010, k) - sin(k * Math.PI) * 60, 1, 1, -28 + i * 16 + k * 60 + sin(t * 4 + i) * 3); });
        tf(m, 1130 - 30 * so(t, 'L4%35', .4), 1040 + sin(t * 3) * 5, -.62, .62, 0);
      });
      mot(c, 'GLOU GLOU', 330, 560, -6, 'L4%14', 'L4%42', '#4fb3ff', 92); mot(c, 'TCHING !', 330, 560, 5, 'L4%60', 'L4%95', '#ffd23f', 105);
    });
    plan(sc, 'L5', 'L5%50', cam(560, 850, 1.02, 600, 860, 1.1), c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#4a2a6a', '#e8604a', '#ffc05a'), 0); el(W, 780, 760, 120, 120, '#fff0a0', 0); el(W, 780, 760, 190, 190, '#ffe07a', 0, { opacity: .3 }); FX.skyline(W, -300, 1500, 900, '#7a3a5e', 15, 100, 280, '#ffd27a');
      re(W, -400, 890, 1900, 180, lin(svg, '#f0905a', '#5a3a7a'), 8); const va = [0, 1, 2, 3].map(i => li(W, '', '#ffe0a0', 7, { opacity: .7 })); re(W, -400, 1060, 1900, 1200, lin(svg, '#6a4a5a', '#2a1a2e'), 9); re(W, -400, 1056, 1900, 34, '#c98a6a', 7);
      const v = C.camion(W, svg), y = new Perso(v.fen, 'yanis', {}), fu = [...Array(8)].map(() => el(W, 0, 0, 34, 34, '#d8ccd8', 6));
      on((t, q, d) => {
        va.forEach((e, i) => e.setAttribute('d', `M${640 + i * 30 + n1(sin(t * 2 + i) * 20)},${925 + i * 30} h${240 - i * 50}`)); const k = eout(clamp(q / .75)), x = lerp(60, 420, k) + sin(t * 40) * 5 * (1 - k); v.set(x, 1270, 1.15, 1, k * 900 + (q < .75 ? .1 : 0), t); y.set({ face: 'triste', hd: 14, tor: 10 }, 262, -40, 1, .62, t, { tete: [262, -276] });
        fu.forEach((e, i) => { const z = (d * 1.1 + i / 8) % 1; vis(e, q > .3); tf(e, x + 460 - 50 * z + sin(i * 9) * 40, 1010 - 330 * z, .5 + 1.4 * z); e.style.opacity = .9 * (1 - z); });
      });
      mot(c, 'TEUF… TEUF…', 420, 470, -5, 'L5+0.2', 'L5%50', '#c9ccd2', 96);
    });
    plan(sc, 'L5%50', 'L6', cam(560, 800, 1, 600, 830, 1.14), c => {
      const { W, svg, on } = c, K = C.cabine(W, svg, { nuit: false }); re(K.vitre, 336, 406, 408, 178, lin(svg, '#e8604a', '#ffc05a'), 0);
      const cf = coffre(K.pl), y = new Perso(K.pl, 'yanis', { brasSur: K.dev }), v = C.volant(K.dev), gt = pa(W, 'M0,-26 Q22,6 0,20 Q-22,6 0,-26Z', '#a5e0ff', 5);
      on(t => {
        cf.set(300, 1290, 1.12, { rot: sin(t * 2) * .6 }); const k = chute(t, 'L5%58', .5); const s = sin(t * 1.6) * 6; y.set({ face: k > .6 ? 'dort' : 'triste', bouche: 'triste', turn: .5, tor: 4 + 26 * k, hd: 6 + 34 * k }, 730, 1700, -1, 1.55, t, { tete: [735 - 20 * k, lerp(690, 940, k) + s], n: [860, 1130], f: [600, 1130] });
        tf(v, 730, 1150, 1.15); const z = (t * .8) % 1; vis(gt, k > .9 && z < .8); tf(gt, 640, 1080 + 160 * z * z, .9);
      });
      mot(c, 'POC !', 330, 560, -8, 'L5%58+0.3', 'L6', '#ff8a3d', 120); voile(c, '#3a1030', t => .12 + .2 * p01(t, 'L5%50', 'L6'));
    });
    plan(sc, 'L6', 'L7', [[0, 540, 860, 1], [.35, 540, 820, 1.04], [1, 540, 700, 1.32]], c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#3a2a6a', '#c9508a', '#ffa45a'), 0); el(W, 200, 560, 80, 80, '#ffe9a0', 0); FX.skyline(W, -300, 1500, 1010, '#6a3a6e', 9, 80, 240, '#ffd27a'); re(W, -400, 1000, 1900, 900, lin(svg, '#7a5060', '#3a2438'), 8);
      C.facade(W, svg, 540, 1050); const q = FX.rnd(12), L = [];
      for (let i = 0; i < 27; i++) { const r = i % 3, n = Math.floor(i / 3); L.push([C.pigeon(W), 216 + n * 80 + r * 20 + q() * 10, [464, 528, 586][r] + 4, .36 + q() * .07, q() < .5 ? 1 : -1, q() * 9]); }
      const cad = G(c.top); pa(cad, 'M-100,-100 H1180 V360 Q540,310 -100,360Z', C.JAUNE, 9); pa(cad, 'M-100,-100 H20 Q40,700 -20,1500 H-100Z M1180,-100 H1060 Q1040,700 1100,1500 H1180Z', C.JAUNE, 9); pa(cad, 'M-100,1230 Q540,1170 1180,1230 V2000 H-100Z', '#5a3f4a', 9); li(cad, 'M150,460 L330,360 M130,560 L260,480', '#fff', 14, { opacity: .3 });
      const y = new Perso(c.top, 'yanis', { dos: true });
      on(t => { L.forEach(([p, x, yy, s, dir, f]) => { const e = (t * .7 + f) % 3; p.set(x, yy - (e < .3 ? 40 * sin(e / .3 * Math.PI) : 0), s, dir, t + f, { aile: e < .3 ? 1 : 0, bas: e > 1.5 && e < 1.9 ? 34 : 0 }); }); const k = so(t, 'L6%8', .5); y.set({ tor: 14 - 14 * k, hd: 26 - 30 * k, turn: 1, nua: 24, nfa: 60, fua: 24, ffa: 60 }, 770, 1900, 1, 1.6, t, { tete: [790, 1200 - 90 * k] }); });
      mot(c, 'ROU ROU !', 330, 1010, -6, 'L6%30', 'L6%62', '#a5b8e0', 90); mot(c, 'ROU ROU ROU !', 370, 1120, 4, 'L6%66', 'L7', '#8fa5d8', 74);
    });
    plan(sc, 'L7', 's2e', cam(540, 800, 1, 540, 760, 1.16), c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#c98d5a', '#bd8250', '#a86d3e'), 0); pa(W, 'M-400,-400 H1500 V300 Q1300,410 1150,330 Q1000,440 850,340 Q700,440 540,340 Q380,440 230,340 Q80,430 -60,330 Q-200,400 -400,300Z', '#33231d', 12); pa(W, 'M420,900 Q540,1120 660,900', 'none', 0, { stroke: '#935c34', 'stroke-width': 18, 'stroke-linecap': 'round' });
      const so2 = [pa(W, '', '#33231d', 8), pa(W, '', '#33231d', 8)], yx = [290, 790].map(x => { const g = G(W); const d = clip(svg, `M${x - 215},700 a215,215 0 1,0 430,0 a215,215 0 1,0 -430,0Z`); el(g, x, 700, 215, 215, '#fdfbf5', 14); const i = G(g, { 'clip-path': d }), ir = G(i); el(ir, 0, 0, 132, 132, '#7a4420', 10); el(ir, 0, 0, 112, 112, '#a5642f', 0); el(ir, 0, 0, 74, 74, OL, 0); pa(ir, 'M-46,16 q-10,-34 22,-36 q14,-26 42,-8 q36,2 28,32 q4,28 -28,24 q-30,16 -46,-2 q-20,2 -18,-10Z', '#f0b860', 6); li(ir, 'M-20,2 l12,6 M8,-8 l14,4 M16,12 l-10,6', '#a86a28', 6); el(ir, 52, -58, 25, 25, '#fff', 0); el(ir, -52, 60, 12, 12, '#fff', 0); return [g, ir, x]; });
      const ca = pa(W, 'M-400,1250 Q540,1140 1500,1250 V2300 H-400Z', C.JAUNE, 12), p = C.pigeon(W), mi = [0, 1, 2].map(i => pa(W, 'M-12,4 l6,-14 l14,2 l4,12 l-14,8Z', '#f0b860', 5)); void ca;
      on((t, q, d) => { const k = eout(clamp(d / .25)); so2.forEach((e, i) => { const x = i ? 790 : 290, w = i ? -1 : 1, y0 = 450 - 60 * k; e.setAttribute('d', `M${x - 190 * w},${y0 + 60} Q${x},${y0 - 50} ${x + 170 * w},${y0 + 10} L${x + 160 * w},${y0 + 54} Q${x},${y0 + 10} ${x - 180 * w},${y0 + 96}Z`); }); yx.forEach(([g, ir, x]) => { const z = .72 + .28 * k + sin(k * Math.PI) * .12; g.setAttribute('transform', `translate(${x},700) scale(1,${(.35 + .65 * k).toFixed(3)}) translate(${-x},-700)`); tf(ir, x + sin(t * 2) * 6, 712 + sin(t * 9) * 3, z); });
        const be = abs(sin(t * 9)); p.set(560, 1275, 1.25, -1, t, { bas: 74 * be, av: 16 * be, hd: 34 * be, face: 'joie' }); mi.forEach((e, i) => tf(e, 420 + i * 46, 1262 - 40 * abs(sin(t * 9 + i)) * (i % 2), 1.2)); });
      mot(c, 'DING !', 540, 1000, -5, 'L7+0.1', 's2e', '#ffd23f', 110);
    });
  }

  // ================================================================ s3 : retrouvailles
  {
    const sc = scene(world, 's3', 'zoom');
    plan(sc, 's3', 'L9', [[0, 480, 830, 1], [.4, 520, 840, 1.04], [1, 560, 900, 1.16]], c => {
      const { W, svg, on } = c; C.atelier(W, svg, 'vieux', { fenetre: [120, 360, 300, 330], etageres: [[520, 430], [900, 430]] }); pa(W, 'M130,360 L420,360 L900,1300 L420,1300Z', '#fff2c0', 0, { opacity: .16 }); C.poussiere(c, W, 24);
      re(W, 400, 880, 600, 410, '#141019', 0); const a = new Perso(W, 'anselme', {}); const et = C.etabli(W, 400, 830, 600, 460); void et; el(W, 520, 816, 30, 24, '#c9973a', 6); re(W, 800, 770, 110, 60, '#8c98a5', 7, 6);
      const ba = pa(W, '', '#a89468', 8), pli = li(W, '', '#7d6c48', 7), y = new Perso(W, 'yanis', {}); sueur(a, c);
      on(t => {
        const k = si(t, 'L8%14', .7), h = [lerp(420, 330, k), lerp(1180, 700, k) + sin(t * 3) * 5]; a.set(ps(PARTERRE, { face: 'peur', vib: 4, turn: .3, hd: 4, tor: 12 }), 730, 1285, -1, 1.28, t, { hanche: [770, 1225], n: [665, 1140], f: [650, 1165] }); a.lun.setAttribute('transform', 'rotate(13) translate(0,7)');
        y.set({ face: k < .6 ? 'inquiet' : 'stupeur', open: .2, turn: .35, tor: 6 + 16 * k, hd: 14, nth: 16, nsh: -26, fth: -6, fsh: -16 }, 215, sol, 1, 1.42, t, { n: h, f: [h[0] + 60, h[1] + 14] });
        const yb = lerp(1286, 860, k), x2 = lerp(1010, 640, k); ba.setAttribute('d', `M${n1(h[0] - 14)},${n1(h[1] - 10)} Q${n1(lerp(600, 480, k))},${n1(lerp(840, 770, k))} ${n1(x2)},838 L${n1(x2 + 10)},${n1(yb + 40)} Q${n1(x2 - 60)},${n1(yb + 10)} ${n1(x2 - 110)},${n1(yb + 46)} Q${n1(lerp(620, 470, k))},${n1(yb - 8)} ${n1(h[0] + 50)},${n1(lerp(1286, h[1] + 130, k))} Z`); pli.setAttribute('d', `M${n1(h[0] + 20)},${n1(h[1] + 10)} Q${n1(lerp(620, 480, k))},${n1(lerp(960, 810, k))} ${n1(x2 - 60)},${n1(yb - 10)}`);
      });
      mot(c, 'FLAP !', 330, 420, -8, 'L8%16', 'L8%42', '#e8cf9a', 115); mot(c, 'CLAC CLAC CLAC', 760, 480, 3, 'L8%56', 'L9', '#a5e0ff', 58);
    });
    plan(sc, 'L9', 'L10', cam(540, 800, 1, 560, 800, 1.14), c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#3a2440', '#7a4a3a', '#2a1a28'), 0); halo(W, svg, 540, 800, 620, '#ffb84a', .7); for (let i = 0; i < 7; i++) el(W, 80 + i * 160, 420 + (i * 137) % 260, 40 + i * 5, 40 + i * 5, '#ffcf7a', 0, { opacity: .13 });
      const d = G(W), v = C.main(d, { peau: '#f1d0b5', peauD: '#c99a7c', manche: '#98a1ad', rides: true, poignet: '#767f8c' }), s = C.sandwich(W, 1), y = C.main(W, { peau: '#bd8250', peauD: '#935c34', nu: true }), mi = [0, 1, 2, 3].map(() => pa(W, 'M-10,4 l6,-12 l12,2 l4,10 l-12,6Z', '#eab05f', 4)); void v;
      const pap = pa(W, 'M0,0', '#fbf3e4', 6); W.insertBefore(pap, s);
      on(t => { const k = so(t, 'L9', .7), a = eio(p01(t, 'L9%8', 'L9%80')), yy = 830 + sin(t * 1.7) * 8; tf(y, lerp(-300, 170, k), yy + 20, 1.12, 1.12, -4); const sx = lerp(10, 500, k); tf(s, sx, yy - 4, 2.5, 2.5, -7 + sin(t * 1.7) * 2); pap.setAttribute('d', `M${n1(sx - 170)},${n1(yy - 20)} l30,120 l60,-14 l50,30 l70,-28 l60,20 l50,-110Z`); tf(d, lerp(1420, 985, a), 800 + sin(t * 23) * 5, -.92, .92, -9 + sin(t * 2) * 2); mi.forEach((e, i) => { const z = (t * .9 + i / 4) % 1; tf(e, sx - 60 + i * 60, yy + 90 + 330 * z * z, 1.1, 1.1, z * 300); }); });
      C.poussiere(c, W, 16, '#ffd98c', 9); mot(c, 'FROUTCH !', 540, 470, -5, 'L9+0.25', 'L9%60', '#ffd23f', 105);
    });
    plan(sc, 'L10', 's3e', cam(520, 870, 1.06, 440, 830, 1.34), c => {
      const { W, svg, on } = c; C.atelier(W, svg, 'nuit', { y: 1120, fenetre: [380, 350, 320, 300] }); C.etabli(W, 100, 800, 840, 380, '#6a452c', '#432a1c'); halo(W, svg, 540, 1050, 640, '#ff9a3a', .5);
      const y = new Perso(W, 'yanis', { brasDevant: false }), a = new Perso(W, 'anselme', {}), b = C.bougie(W), s = [C.sandwich(W, .55), C.sandwich(W, .55)]; larmes(a, c, t => so(t, 'L10%18', .5));
      const gg = pa(c.top, 'M0,-26 Q22,6 0,20 Q-22,6 0,-26Z', '#a5e0ff', 5); vis(gg, false);
      on((t, q) => { a.set(ps(PARTERRE, { face: 'triste', turn: .4, hd: 14 + sin(t * 9) * 2, tor: 8, parle: q > .72 ? .9 : 0 }), 330, 1280, 1, 1.5, t, { hanche: [320, 1215], n: [440, 1130], f: [470, 1100] }); y.set(ps(PARTERRE, { face: 'triste', turn: .4, hd: 6, tor: 6, look: .6 }), 740, 1280, -1, 1.42, t, { hanche: [745, 1205], n: [640, 1140], f: [lerp(600, 425, si(t, 'L10%30', .6)), lerp(1060, 990, si(t, 'L10%30', .6))] }); b.set(545, 1275, 1.35, t); tf(s[0], 470, 1090, 1, 1, -10); tf(s[1], 620, 1130, 1, 1, 10); });
      mot(c, 'SNIF…', 330, 480, -7, 'L10%22', 'L10%70', '#8fd3ff', 110); voile(c, '#ffe9b8', t => p01(t, 'L10%90', 's3e') * .95);
    });
  }

  // ================================================================ s4 : le vol de la serrure
  {
    const sc = scene(world, 's4', 'flash');
    plan(sc, 's4', 'L12', [[0, 520, 860, 1.02], [.5, 520, 830, 1.05], [1, 500, 810, 1.14]], c => {
      const { W, svg, on } = c; C.atelier(W, svg, 'sepia', { y: 1100 }); const ra = G(W); FX.rays(ra, 470, 560, 16, '#fff6d0', .5, 9);
      C.etabli(W, 520, 1000, 420, 290, '#9a6530', '#6d431c'); const r = new Perso(W, 'rose', {}); re(W, 500, 996, 460, 52, '#9a6530', 8, 6); const en = [C.engrenage(W, 46, 10), C.engrenage(W, 30, 8)];
      const a = new Perso(W, 'anselme', { jeune: true }), s = C.serrure(W);
      on(t => { const k = so(t, 'L11%12', .4), f = sin(t * 16); r.set({ face: t > T('L11%50') ? 'rire' : 'ravi', turn: .5, tor: 2, lift: 8 * abs(sin(t * 8)) }, 760, 1250, -1, 1.42, t, { n: [690 + f * 24, 850], f: [640 - f * 24, 846] }); a.set({ face: k > .5 ? 'ravi' : 'content', turn: .5, tor: -4, hd: -10, lift: 14 * abs(sin(t * 6)) * k }, 330, sol, 1, 1.75, t, { n: [lerp(420, 470, k), lerp(980, 800, k), 1], f: [lerp(500, 540, k), lerp(980, 805, k), 1] }); const h = a.at('hand'), g = a.at('fhand'); s.set((h[0] + g[0]) / 2, h[1] - 84, 1.12, t, sin(t * 3) * 5); en[0].setAttribute('transform', `translate(880,954) rotate(${n1(t * 80)})`); en[1].setAttribute('transform', `translate(810,968) rotate(${n1(-t * 120)})`); });
      C.eclats(c, W, 470, 520, 'L11%20', ['#fff6c8', '#ffd23f'], 16, 420, 3, 1, 200); C.eclats(c, W, 470, 520, 'L11%60', ['#fff6c8', '#ffd23f'], 16, 420, 6, 1, 200); mot(c, 'TADAAA !', 700, 1180, -5, 'L11%22', 'L11%70', '#ffd23f', 95); sepia(c, .35);
    });
    plan(sc, 'L12', 'L13', [[0, 420, 860, 1.05], [.6, 560, 850, 1.08], [1, 700, 840, 1.2]], c => {
      const { W, svg, on } = c; C.atelier(W, svg, 'nuit', { y: 1100, fenetre: [330, 360, 340, 330] }); const m = G(W); el(m, 560, 450, 46, 46, '#fff3c0', 6); re(W, 830, 520, 240, 640, '#0e1128', 9); pa(W, 'M830,520 L760,560 V1230 L830,1160Z', '#6a452c', 9); pa(W, 'M330,690 L670,690 L880,1300 L380,1300Z', '#a5b8ff', 0, { opacity: .14 });
      const a = new Perso(W, 'anselme', { jeune: true }); C.etabli(W, -20, 1000, 420, 290, '#6a452c', '#432a1c'); const br = pa(W, 'M70,1000 Q90,930 190,940 L330,960 Q360,990 320,1004Z', '#e9e2d0', 8), z = [0, 1, 2].map(i => tx(W, 'Z', 0, 0, 70 + i * 16, '#fff')); void br;
      const k = new Perso(W, 'corvane', { jeune: true }), s = C.serrure(W), man = pa(W, '', '#3c1f5a', 8);
      on((t, q) => { a.set({ face: 'dort', turn: .5, tor: 40, hd: 44, nua: 60, nfa: 60, fua: 60, ffa: 60 }, 60, 1290, 1, 1.5, t, { tete: [215, 905 + sin(t * 3) * 6] }); vis(a.m.nArm.g, false); vis(a.m.fArm.g, false); z.forEach((e, i) => { const u = (t * .5 + i / 3) % 1; tf(e, 290 + 90 * u + sin(t * 3 + i) * 12, 800 - 330 * u, .5 + u * .8); e.style.opacity = sin(u * Math.PI); });
        const w = q * 5.5, st = Math.floor(w) + eio(w % 1), x = 420 + st * 74, stop = q > .42 && q < .58; k.set(ps(marche(st * Math.PI, 1, .9), { face: stop ? 'choc' : 'faux', look: stop ? -1 : 1, turn: .35, tor: 16, hd: stop ? -10 : 4, nft: -24, fft: -24, lift: 16 * abs(sin(st * Math.PI)) }), x, sol, 1, 1.3, t, { n: [x + 85, 890], f: [x + 180, 800 + sin(t * 4) * 12] }); const c0 = si(t, 'L12%62', .5); s.set(lerp(x + 96, x + 40, c0), lerp(880, 900, c0), .8 - .2 * c0, t, 8); man.setAttribute('d', c0 > .02 ? `M${n1(x - 40)},760 L${n1(x + lerp(0, 120, c0))},800 Q${n1(x + lerp(0, 150, c0))},930 ${n1(x + lerp(0, 90, c0))},1030 L${n1(x - 50)},1020Z` : ''); W.insertBefore(k.b0 || man, null); });
      mot(c, 'CHUT…', 300, 440, -6, 'L12%40', 'L12%62', '#b9a5f0', 90); mot(c, 'TAP TAP', 300, 470, -4, 'L12%68', 'L13', '#8a7ad0', 84); voile(c, '#0a0a2a', () => .16); sepia(c, .3);
    });
    plan(sc, 'L13', 'L14', [[0, 540, 770, 1.03], [.45, 540, 780, 1], [.6, 540, 800, 1], [1, 530, 815, 1.05]], c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 1230, lin(svg, '#150a2e', '#4a1f7a', '#a03a9a'), 0); const ec = pa(W, 'M200,200 L300,420 L240,430 L360,640 L330,470 L390,460 L300,200Z', '#fff6a0', 7), ec2 = pa(W, 'M860,220 L780,420 L840,430 L740,600 L920,400 L860,390 L930,220Z', '#fff6a0', 7); FX.skyline(W, -300, 1500, 830, '#2a1450', 5, 80, 260, '#ffd27a');
      pa(W, 'M400,800 L420,660 H660 L680,800Z', '#6a3aa0', 9); for (let i = 0; i < 4; i++) re(W, 446 + i * 52, 690, 32, 80, '#ffd23f', 6); re(W, 390, 640, 300, 34, '#8a55c8', 9); const k = new Perso(W, 'corvane', {});
      const bas = G(W); re(bas, -400, 800, 1900, 1400, lin(svg, '#5a6478', '#8d97a8'), 0); re(bas, 380, 800, 320, 330, '#4a2a78', 9); re(bas, 480, 900, 120, 230, '#1d0f38', 8); re(bas, -400, 1120, 1900, 60, '#c9ccd2', 9); re(bas, -400, 1175, 1900, 900, '#4a4f60', 8); re(W, -400, 786, 1900, 26, '#fff', 8);
      const a = new Perso(bas, 'anselme', {}), b = C.balai(bas), fe = [...Array(7)].map((_, i) => pa(bas, 'M0,-16 Q18,-6 0,18 Q-16,-4 0,-16Z', ['#e8944a', '#d9a23a', '#b8543a'][i % 3], 5)); larmes(a, c, () => 1, 2);
      on(t => { const f = t > T('L13+0.15') && t < T('L13+0.4') || t > T('L13%36') && t < T('L13%42'); vis(ec, f); vis(ec2, f); k.set({ face: 'rire', turn: .7, tor: -5, hd: -12, nua: 130 + sin(t * 3) * 8, nfa: 20, fua: 130 + sin(t * 3 + 1) * 8, ffa: 20, vib: 1 }, 540, 644, 1, .45, t); const w = sin(t * 4.2); a.set({ face: 'triste', turn: .4, tor: 20 + w * 5, hd: 14 }, 330, 1290, 1, .98, t, { n: [482 + w * 26, 1040, 1], f: [478 + w * 26, 1105, 1] }); tf(b, 484 + w * 26, 1105, .86, .86, 7 + w * 4); fe.forEach((e, i) => { const u = (t * .5 + i / 7) % 1; tf(e, 560 + 380 * u, 1270 - 60 * abs(sin(u * 9 + i)), 1.3, 1.3, t * 200 + i * 60); }); });
      mot(c, 'HA HA HA !', 780, 420, 7, 'L13%8', 'L13%44', '#b98aff', 62); mot(c, 'FROTT FROTT', 730, 985, -4, 'L13%60', 'L14', '#c9ccd2', 70);
    });
    S.flashAt('L13+0.15', .5, .25);
    plan(sc, 'L14', 's4e', cam(520, 830, 1, 530, 840, 1.06), c => {
      const { W, svg, on } = c; C.atelier(W, svg, 'nuit', { y: 1120, fenetre: 0, etageres: [[-60, 520], [720, 460]] }); halo(W, svg, 380, 860, 620, '#ff9a3a', .5); const cf = coffre(W), re0 = halo(W, svg, 700, 1060, 330, '#ffe07a', .8), a = new Perso(W, 'anselme', {}), b = C.bougie(W), pl = G(W); C.planBleu(pl, 640, 480); const bu = [el(pl, -330, 200, 0, 0, '#fff', 0)]; void bu;
      on(t => { cf.set(710, sol, 1.42, { roue: sin(t) * 6 }); a.set({ face: t > T('L14%45') ? 'content' : 'triste', turn: .35, tor: 6, hd: t > T('L14%45') ? -8 : 6, look: .8 }, 290, sol, 1, 1.72, t, { n: [545, 985], f: [440, 800, 1] }); const h = a.at('fhand'); b.set(h[0] + 10, h[1] - 12, 1.1, t); re0.style.opacity = .35 + .25 * sin(t * 3); const k = so(t, 'L14%36', .5); vis(pl, k > 0); tf(pl, 705, 620 - 20 * k + sin(t * 2) * 8, .72 * k, .72 * k, 4 + sin(t * 1.5) * 2); pl.style.opacity = .9; });
      C.poussiere(c, W, 18, '#ffd98c', 5);
    });
  }

  // ================================================================ s5 : vide, mais debout
  {
    const sc = scene(world, 's5', 'cut');
    plan(sc, 's5', 'L16', [[0, 540, 820, 1], [.5, 530, 840, 1.04], [1, 520, 890, 1.14]], c => {
      const { W, svg, on } = c; C.atelier(W, svg, 'nuit', { y: 1100, fenetre: [80, 380, 250, 300], etageres: [[640, 440]] }); halo(W, svg, 300, 950, 560, '#ff9a3a', .45); const y = new Perso(W, 'yanis', {}), cf = coffre(W), a = new Perso(W, 'anselme', {}), b = C.bougie(W), ar = C.araignee(W);
      on(t => { const k = si(t, 'L15%4', 1.1); cf.set(520, sol, 1.5, { open: k * .74, roue: 180 }); y.set({ face: 'triste', turn: .4, tor: 8, hd: 26 }, 850, 1270, -1, 1.45, t, { n: [lerp(660, 790, k), 1000], f: [740, 950] }); const q = si(t, 'L15%55', .7); a.set({ face: q > .5 ? 'stupeur' : 'gene', turn: .35, tor: 10 + 20 * q, hd: 8 + 6 * q, nth: 10, nsh: -22, open: .2 }, 200, sol, 1, 1.5, t, { n: [355, 1000], f: [330, 880, 1] }); const h = a.at('fhand'); b.set(h[0], h[1] - 8, .9, t); ar(560, 960 + 40 * sin(t * 2), .85, 0, t); });
      mot(c, 'CRIIIII…', 560, 440, -5, 'L15+0.2', 'L15%46', '#b9a5f0', 100);
    });
    plan(sc, 'L16', 'L17', [[0, 540, 840, 1], [.4, 530, 860, 1.04, -2], [1, 520, 870, 1.08, -3]], c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, '#12142c', 0); re(W, -400, 1000, 1900, 1200, '#2a2338', 8); const pi = el(W, 440, 1230, 520, 130, '#ffb84a', 0, { opacity: .25 }), cf = coffre(W), ec = G(W); pa(ec, 'M-110,0 Q-60,-34 0,-8 Q60,14 116,-14 L112,20 Q50,46 -10,24 Q-60,10 -106,30Z', '#dd2c36', 7);
      const a = new Perso(W, 'anselme', { sansEcharpe: true }), b = C.bougie(W); larmes(a, c);
      on(t => { const k = chute(t, 'L16%12', .45), f = clamp(1 - (t - T('L16%48')) / .15); cf.set(740, 1270, 1.3, { open: .74, roue: 180 }); a.set(k < .4 ? { face: 'choc', tor: 6, nth: 20, nsh: -50, fth: 10, fsh: -40 } : ps(GENOUX, { face: 'triste', tor: 24, hd: 34, nua: -6, nfa: 10, fua: 4, ffa: 8 }), 370, sol, 1, 1.85, t); const e = so(t, 'L16%20', .5); tf(ec, 200, lerp(900, 1270, e * e), 1.25, 1.25, -8 + 40 * (1 - e)); b.set(560, 1285, 1.1, t, f); pi.style.opacity = .3 * f; });
      C.nuage(c, W, 380, 1280, 'L16%12+0.3', '#8a7f9a', 1.5, .8); mot(c, 'POUF…', 680, 470, 6, 'L16%22', 'L16%60', '#8a7f9a', 115); voile(c, '#04040f', t => .04 + .24 * so(t, 'L16%48', .25));
    });
    S.shake('L16%12+0.32', .3, 14);
    plan(sc, 'L17', 'L17%46', cam(540, 800, 1, 560, 780, 1.16), c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, '#b85a26', 0); const q = FX.rnd(6); for (let i = 0; i < 46; i++) el(W, n1(q() * 1300 - 100), n1(q() * 1500 + 100), n1(20 + q() * 60), n1(12 + q() * 36), ['#8f3f1a', '#d9813a', '#a34a1e'][i % 3], 0);
      pa(W, 'M70,560 L210,500 L420,540 L700,490 L960,560 L1000,760 L940,940 L640,970 L340,930 L120,960 L40,780Z', '#aeb9c6', 12); li(W, 'M130,600 L300,560 M700,540 L880,590 M160,900 L380,880', '#e3eaf2', 9);
      const cl = G(W, { 'clip-path': clip(svg, 'M70,560 L210,500 L420,540 L700,490 L960,560 L1000,760 L940,940 L640,970 L340,930 L120,960 L40,780Z') }), n = tx(W, 'ANSELME', 530, 735, 170, '#4b5562', { stroke: '#e8eef5', 'stroke-width': 9 }), n2 = tx(W, 'TAVERNEL', 530, 890, 160, '#4b5562', { stroke: '#e8eef5', 'stroke-width': 9 }), br = pa(cl, 'M0,400 L130,400 L-70,1050 L-200,1050Z', '#fff', 0, { opacity: .75 }), m = C.main(W, { peau: '#bd8250', peauD: '#935c34', nu: true });
      on((t, u) => { tf(br, lerp(-200, 1300, eio(clamp((u - .3) / .5))), 0); const f = hexmix('#4b5562', '#e08a12', clamp((u - .4) * 3)); n.setAttribute('fill', f); n2.setAttribute('fill', f); tf(m, 420 + 340 * eio(clamp(u / .85)) + 20 * sin(t * 12), 1190 + 20 * cos(t * 12), .95, .95, -52); });
      C.eclats(c, W, 540, 720, 'L17%24', ['#fff', '#ffd23f'], 18, 520, 4, .9, 100);
    });
    plan(sc, 'L17%46', 'L18', [[0, 540, 870, 1.02, -2], [1, 540, 830, 1.05, 2]], c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#ff7a2a', '#ffc83a', '#e8343d'), 0); FX.rays(W, 540, 1100, 18, '#fff3b0', .45, 12); pa(W, 'M-400,1230 Q540,1130 1500,1230 V2300 H-400Z', '#4a2a3a', 10); const cf = coffre(W), a = new Perso(W, 'anselme', {}), y = new Perso(W, 'yanis', {});
      on(t => { const k = eout(clamp((t - T('L17%46')) / .7)); cf.set(540, 1265, 1.05, { nu: true }); a.set(k < .35 ? ps(GENOUX, { face: 'triste', hd: 20 }) : { face: 'decide', turn: .5, tor: 14 - 14 * k, hd: -10, nth: 30 * (1 - k), nsh: -60 * (1 - k) }, 330, sol, 1, 1.72, t, { n: [500, lerp(960, 640, k), 1], f: [250, 1010] }); y.set({ face: 'decide', turn: .5, tor: -4, hd: -8, nth: 14, fth: -12, parle: t < T('L17%85') ? .9 : 0 }, 740, sol, -1, 1.5, t, { n: [510, lerp(950, 630, k), 1], f: [880, 990] }); });
      mot(c, 'BOUM BOUM !', 540, 1190, -4, 'L17%60', 'L18', '#ff5a3d', 84);
    });
    plan(sc, 'L18', 'L19', [[0, 440, 840, 1.05], [.55, 590, 805, 1.12], [1, 620, 795, 1.18]], c => {
      const { W, svg, on } = c; C.rue(W, svg, ps(C.RUES.soir, { y: 1100, graine: 6 })); const v = C.camion(W, svg), oe = G(W), la = [0, 1, 2].map(() => pa(W, 'M0,-26 Q22,6 0,20 Q-22,6 0,-26Z', '#8fd3ff', 5)), y = new Perso(W, 'yanis', {}), cl = G(W), L = [50, 20, 50, 10].map(n => C.billet(W, n, 120)); li(cl, 'M0,0 m-26,0 a26,26 0 1,0 52,0 a26,26 0 1,0 -52,0 M10,24 l20,64 l18,-6 M-10,24 l-16,60 l-18,-4', OL, 20); li(cl, 'M0,0 m-26,0 a26,26 0 1,0 52,0 a26,26 0 1,0 -52,0 M10,24 l20,64 l18,-6 M-10,24 l-16,60 l-18,-4', '#ffc83a', 9);
      pa(oe, 'M-40,-26 Q0,-50 38,-10 L34,6 Q0,-22 -36,-6Z', C.JAUNE2, 7); el(oe, 4, 8, 9, 10, OL, 0); larmes(y, c, t => so(t, 'L18%60', .5), 2);
      on(t => { v.set(30, 1280, 1.4, 1, 0, t); tf(oe, 643, 1081 + sin(t * 2) * 2, 1.3, 1.3, 14); la.forEach((e, i) => { const u = (t * .7 + i / 3) % 1; tf(e, 650 + 8 * sin(i), 1110 + 170 * u * u, .5 + u); }); const f = abs(sin(t * 5)) * 34; y.set({ face: 'triste', turn: .4, tor: 8, hd: 14 }, 850, sol, -1, 1.45, t, { n: [610, 952 - f, 1], f: [630, 730, 1] }); const h = y.at('fhand'); L.forEach((b, i) => tf(b, h[0] - 10 + i * 9, h[1] - 50 - i * 5, 1, 1, -30 + i * 17 + sin(t * 3 + i) * 2)); const k = p01(t, 'L18%5', 'L18%40'); vis(cl, k > 0 && k < 1); tf(cl, lerp(800, 60, k), 800 - 420 * sin(k * Math.PI), 1.3, 1.3, t * 500); });
      mot(c, 'DING DING', 350, 430, -6, 'L18%8', 'L18%38', '#ffd23f', 95); mot(c, 'TAP… TAP…', 290, 590, 4, 'L18%55', 'L18%92', '#ff8a3d', 74);
    });
    plan(sc, 'L19', 's5e', cam(540, 830, 1, 550, 810, 1.08), c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#141a3a', '#2a3560', '#1a2040'), 0); li(W, [...Array(9)].map((_, i) => `M-400,${340 + i * 90} H1500`).join(' '), '#111732', 7); re(W, 310, 420, 460, 700, '#5a2f3a', 12); re(W, 350, 470, 380, 640, '#7a3f45', 8); re(W, 780, 560, 200, 110, '#ffd23f', 8, 8); tx(W, 'AVOCATE', 880, 634, 56, '#fff'); re(W, -400, 1110, 1900, 60, '#5b6488', 9); re(W, -400, 1165, 1900, 1100, lin(svg, '#333c66', '#12162e'), 8); halo(W, svg, 540, 700, 560, '#ffd98c', .35); for (const x of [180, 860]) el(W, x, 1300, 170, 22, '#6f86c9', 0, { opacity: .4 });
      const cf = coffre(W), a = new Perso(W, 'anselme', {}), y = new Perso(W, 'yanis', {}), pa0 = G(W); li(pa0, 'M0,0 V330 q0,40 36,40', OL, 20); li(pa0, 'M0,0 V330 q0,40 36,40', '#c9ccd2', 9); pa(pa0, 'M-330,40 Q-290,-170 0,-180 Q290,-170 330,40 Q270,-6 220,40 Q165,-6 110,40 Q55,-6 0,40 Q-55,-6 -110,40 Q-165,-6 -220,40 Q-270,-6 -330,40Z', '#2fa88a', 9); li(pa0, 'M0,-180 Q-120,-90 -110,40 M0,-180 Q120,-90 110,40', '#1c7560', 7); pa(pa0, 'M-190,-90 l40,-26 l44,16 l-6,46 l-50,14Z', '#1a2040', 7); pa(pa0, 'M170,-60 l30,-20 l30,24 l-26,26Z', '#1a2040', 7);
      const go = pa(W, 'M0,-26 Q22,6 0,20 Q-22,6 0,-26Z', '#a5e0ff', 5), pl = li(W, '', '#a5e0ff', 7);
      on(t => { cf.set(540, sol, 1.36, {}); const u = (t * 1.05) % 1, hit = u > .55; a.set(ps(ASSIS, { face: hit && u < .8 ? 'gene' : 'triste', turn: .4, hd: hit && u < .75 ? 8 : 0, tor: 4, vib: 1 }), 420, 1000, 1, 1.38, t, { hanche: [430, 850], n: [500, 880], f: [520, 860] }); y.set(ps(ASSIS, { face: 'triste', turn: .4, tor: 6, hd: 8, look: .5 }), 670, 1000, -1, 1.2, t, { hanche: [665, 850], n: [560, 760, 1], f: [720, 880] }); const h = y.at('hand'); tf(pa0, h[0], h[1] - 330 * .98, .98, .98, sin(t * 1.8) * 2); const hd = a.at('head'); vis(go, !hit); tf(go, hd[0] + 26, lerp(440, hd[1] + 2, (u / .55) ** 2), .8); pl.setAttribute('d', hit && u < .8 ? `M${n1(hd[0] + 26)},${n1(hd[1])} m-14,-12 l-22,-20 M${n1(hd[0] + 40)},${n1(hd[1] - 14)} l20,-24 M${n1(hd[0] + 26)},${n1(hd[1] - 20)} v-26` : ''); });
      FX.rain(G(W), 'L19', 's5e', 130, 'rgba(180,205,255,.55)'); mot(c, 'PLIC !', 250, 420, -8, 'L19%30', 'L19%62', '#6fc3ff', 100); mot(c, 'PLOC !', 830, 420, 8, 'L19%66', 's5e', '#6fc3ff', 100);
    });
  }

  // ================================================================ s6 : le tribunal
  const NOIR = '#2b2536';
  {
    const sc = scene(world, 's6', 'zoom');
    plan(sc, 's6', 'L21', [[0, 640, 850, 1.1], [.6, 540, 850, 1], [1, 560, 850, 1.05]], c => {
      const { W, svg, on } = c; C.tribunal(W, svg, { y: 1040 }); const L = [...Array(12)].map((_, i) => [new Perso(W, 'avocat', { ph: 0 }), i]).sort(() => 0); const k = new Perso(W, 'corvane', {}), m = C.mallette(W, true);
      on((t, q) => { const w = q * 7, x0 = lerp(400, 800, eout(q)); L.forEach(([p, i]) => { const r = i < 6 ? 0 : 1, j = i % 6, x = x0 - 165 - j * 104 - (r ? 0 : 38); p.set(ps(marche(t, 11, .55), { ph: 0, face: 'vexe', turn: .35, tor: 0, hd: -6 + 6 * sin(t * 11), nua: -24, nfa: -8, fua: -20, ffa: -10, lift: 12 * abs(sin(t * 11)) }), x, r ? sol : 1130, 1, r ? 1.02 : .95, t); }); void w; k.set(ps(marche(t, 7), { face: 'faux', turn: .35, tor: -6, hd: -12, nua: 6, nfa: 10 }), x0, sol, 1, 1.42, t); const h = k.at('hand'); m.set(h[0], h[1] + 205 * .9, .9, sin(t * 7) * 4); });
      mot(c, 'CLAP ! CLAP !', 350, 450, -3, 'L20%35', 'L21', '#ffd23f', 76);
    });
    plan(sc, 'L21', 'L22', [[0, 420, 850, 1.05], [.5, 430, 850, 1.12], [.7, 620, 830, 1.08], [1, 640, 830, 1.14]], c => {
      const { W, svg, on } = c; C.tribunal(W, svg, { y: 1080, balance: 0 }); const av = new Perso(W, 'avocate', {}), A = [0, 1, 2].map(i => new Perso(W, 'avocat', { ph: i * 2 })), cf = coffre(W), do2 = G(W); re(do2, -80, -110, 160, 210, '#ffd23f', 8, 6); re(do2, -80, -126, 70, 26, '#ffd23f', 7, 5); li(do2, 'M-46,-60 h92 M-46,-24 h70', '#b8860f', 7);
      const b2 = new Perso(W, 'avocate', {}); vis(b2.m.root, false); const lo = G(W); li(lo, 'M40,44 L120,130', OL, 36); li(lo, 'M40,44 L120,130', '#7a3f24', 20); el(lo, 0, 0, 66, 66, '#d9f2ff', 14, { opacity: .85 }); tx(lo, 'ANS', 0, 22, 62, '#4b5562', { stroke: '#fff', 'stroke-width': 4 }); el(lo, -22, -26, 14, 9, '#fff', 0);
      on(t => { cf.set(390, 1295, 1.12, { nu: true }); A.forEach((p, i) => { const h = abs(sin(t * 11 + i * 1.3)); p.set({ face: 'rire', turn: .4, tor: 20 + h * 5, hd: 12 - h * 10, lift: h * 10 }, [95, 330, 690][i], 1235, i === 2 ? -1 : 1, 1.3, t, i === 1 ? { n: [420, 1010], f: [442, 735, 1] } : { n: i ? [580, 735, 1] : [204, 735, 1], f: i ? [600, 1000] : [240, 1000] }); }); tf(lo, 405 + sin(t * 1.4) * 30, 1205, 1, 1, sin(t * 2) * 5); av.set({ face: 'vexe', turn: .4, tor: -2, hd: 4, look: .8, rouge: .3 * p01(t, 'L21%55', 'L22') }, 850, sol, -1, 1.55, t, { n: [800, 930], f: [780, 1000] }); tf(do2, 812, 945 + sin(t * 2.2) * 3, 1, 1, -8); });
      W.insertBefore(do2, av.m.root.nextSibling); W.appendChild(av.m.nArm.g.ownerSVGElement ? lo : lo); mot(c, 'HI HI HI !', 400, 365, -5, 'L21%22', 'L21%62', '#ffd23f', 76); mot(c, 'GRRR…', 500, 385, 6, 'L21%72', 'L22', '#ff5a3d', 88);
    });
    plan(sc, 'L22', 'L23', [[0, 540, 780, 1], [.45, 540, 830, 1.05], [1, 520, 890, 1.14]], c => {
      const { W, svg, on } = c; C.tribunal(W, svg, { y: 1060, by: 440 }); C.gens(c, W, [[90, 890, .95], [220, 910, .95], [860, 890, .95], [980, 910, .95]]); const bj = G(W), j = new Perso(W, 'juge', { brasSur: bj }); C.pupitre(W, 580, 1100, 470, 330); W.appendChild(bj); const cf = coffre(W), y = new Perso(W, 'yanis', {}); sueur(y, c);
      on(t => { const p = so(t, 'L22%4', .3); j.set({ face: 'decide', turn: .5, tor: 10 * p, index: p > .5, parle: t < T('L22%50') ? 1 : 0 }, 560, 1080, 1, 1.25, t, { n: [lerp(520, 700, p), lerp(740, 800, p), 1], f: [660, 742] }); cf.set(610, 1295, 1.16, { roue: 220 * eio(p01(t, 'L22%35', 'L22%80')) + 100 * eio(p01(t, 'L22%80', 'L23')), open: .12 * p01(t, 'L22%88', 'L23') }); const w = sin(t * 7) * 20; y.set(ps(GENOUX, { face: 'effort', turn: .35, tor: 38, hd: -26, vib: 1 }), 225, 1295, 1, 1.5, t, { n: [622 + w, 1125, 1], f: [622 - w, 1065, 1] }); });
      mot(c, 'CRRR… CRRR…', 700, 1225, -4, 'L22%42', 'L22%84', '#ffc83a', 68);
    });
    plan(sc, 'L23', 'L24+0.25', cam(540, 800, 1.02, 540, 800, 1.1), c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#f0c98a', '#c98a5a'), 0); const j = new Perso(W, 'juge', {}), a = new Perso(W, 'anselme', {}), y = new Perso(W, 'yanis', {}); pa(W, 'M-400,-400 H1500 V2300 H-400Z M130,350 V1190 H950 V350Z', '#0d0913', 0, { 'fill-rule': 'evenodd' }); pa(W, 'M130,350 H950 V1190 H130Z', 'none', 14); for (const d of ['M130,350 L-60,120', 'M950,350 L1140,120', 'M130,1190 L-60,1420', 'M950,1190 L1140,1420']) li(W, d, '#4a3a4c', 8); li(W, 'M130,470 Q210,440 250,350 M130,410 Q180,400 200,350 M130,350 L230,450', '#cfc6d6', 5); const m = C.mouche(W);
      on(t => { j.set({ face: 'triste', turn: 1, hd: -4 }, 540, 1700, 1, 2, t, { tete: [540, 580] }); y.set({ face: 'triste', turn: .8, hd: 12 }, 760, 1900, -1, 2, t, { tete: [765, 900] }); a.set({ face: 'triste', turn: .8, hd: 10 }, 320, 1900, 1, 2.3, t, { tete: [325, 910] }); m(300 + 500 * ((t * .9) % 1), 1090 + 50 * sin(t * 9), 2, t); });
      mot(c, 'BZZZ…', 720, 1110, -5, 'L23+0.12', 'L24+0.25', '#a5e0a0', 82);
    });
    plan(sc, 'L24+0.25', 's6e', cam(560, 800, 1.05, 560, 780, 1.2), c => {
      const { W, svg, on } = c; C.tribunal(W, svg, { y: 1200, by: 400 }); const j = new Perso(W, 'juge', {}); C.pupitre(W, 620, 1500, 860, 480); const li0 = G(W), co = G(W), fl = G(c.top), a = new Perso(fl, 'anselme', {}); fl.style.filter = 'blur(5px)'; pa(li0, 'M0,0 H270 V34 H0Z', '#b03a30', 8); re(li0, 6, -34, 258, 36, '#fbf3e4', 6); li(li0, 'M12,-22 h246 M12,-10 h246', '#c9bfa8', 4); pa(co, 'M0,0 H270 V-20 H0Z', '#d2483c', 8); re(co, 70, -17, 130, 12, '#ffd23f', 0);
      larmes(a, c, () => 1, 2);
      on((t, q) => { const k = eio(clamp((q - .1) / .8)), an = lerp(118, 0, k); j.set({ face: 'triste', turn: .5, hd: 10, tor: 6, blink: q > .6 && q < .7 ? 1 : 0 }, 620, 1450, 1, 1.85, t, { n: [lerp(520, 800, k), lerp(870, 950, k), 1], f: [830, 1000] }); tf(li0, 560, 1000, 1.05); co.setAttribute('transform', `translate(560,966) scale(1.05) rotate(${n1(-180 + 180 - an)})`); a.set({ face: 'dort', bouche: 'triste', turn: .4, hd: 16 }, 200, 2050, 1, 2.3, t, { tete: [215, 1010] }); });
      voile(c, '#1a0614', t => .1 + .35 * p01(t, 'L24', 's6e'));
      mot(c, 'BOUM… BOUM…', 280, 700, 0, 'L24%45', 's6e', '#e8343d', 86, false);
    });
  }

  // ================================================================ s7 : clic
  {
    const sc = scene(world, 's7', 'cut'), H = 'L25%76';
    plan(sc, 's7', 'L26', [[0, 540, 800, 1.05], [.7, 540, 810, 1.08], [.76, 545, 830, 1.14], [1, 545, 830, 1.16]], c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#8c1f4a', '#e8343d', '#5a1240'), 0); FX.rays(W, 480, 640, 18, '#ff8a5a', .3, 14); re(W, -400, 1230, 1900, 1000, '#3a1a30', 9); const k = new Perso(W, 'corvane', {}), cf = coffre(W), k2 = G(W); void k2;
      const on2 = [0, 1, 2].map(() => li(W, '', '#fff', 10));
      on(t => { const d = t - T(H), p = d < -.35 ? 0 : d < 0 ? (d + .35) / .35 : 1, rire = abs(sin(t * 10)); const v = d > 0 ? Math.exp(-d * 5) * sin(d * 60) * 10 : 0; cf.set(680, sol, 1.36, { rot: v * .25, roue: v * 3 }); const haut = d < -.35 ? 620 + rire * 14 : d < 0 ? lerp(620, 420, sin(p * Math.PI * .5)) : 805; k.set({ face: d > -.35 && d < .25 ? 'cri' : 'rire', turn: .4, tor: d >= 0 ? 24 : -10 - rire * 4, hd: d >= 0 ? 0 : -20 - rire * 6, open: rire }, 330, sol, 1, 1.42, t, { n: [d >= 0 ? 650 : 560, d > -.08 && d < 0 ? 620 : haut, 1], f: [260, 960] }); on2.forEach((e, i) => { const u = (d - i * .08) / .5; vis(e, u > 0 && u < 1); if (u > 0 && u < 1) e.setAttribute('d', `M${n1(650 - 110 - 200 * u)},${n1(800 - 40 * u)} Q650,${n1(700 - 260 * u)} ${n1(760 + 200 * u)},${n1(800 - 40 * u)}`); }); });
      W.appendChild(k.m.root); mot(c, 'HA HA HA !', 690, 420, -4, 'L25%6', 'L25%62', '#ffd23f', 90); mot(c, 'BONG !', 700, 1180, 5, H, 'L26', '#ff8a3d', 105); C.eclats(c, W, 650, 830, H, ['#ffd23f', '#e8944a', '#fff'], 18, 560, 7, .8);
    });
    S.shake(H, .55, 36); S.impact(H, 2);
    plan(sc, 'L26', 'L27+0.1', cam(540, 780, 1.05, 560, 780, 1.2), c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#1a1220', '#33243a', '#120c18'), 0); re(W, -400, 1090, 1900, 60, '#c8642a', 10); re(W, -400, 1150, 1900, 900, '#6d2c10', 0); re(W, -400, 330, 1900, 50, '#8f3f1a', 10); re(W, 90, 940, 900, 40, '#7d8794', 9); halo(W, svg, 560, 720, 520, '#ffc83a', .5);
      const g = [[330, 700, 190, 14], [640, 640, 130, 10], [810, 850, 110, 9]].map(([x, y, r, n], i) => [C.engrenage(W, r, n, ['#e2ae3a', '#ffd667', '#d9973a'][i]), x, y, n, i]), cl = G(W); re(cl, -30, -20, 190, 40, '#c9ccd2', 8, 10); el(cl, 0, 0, 20, 20, '#7d8794', 6); const et = G(W); FX.burst(et, 640, 480, 50, 130, 9, '#fff6c8', OL, 7, 3);
      on((t, q, d) => { const k = eout(clamp((d - .08) / .07)); g.forEach(([e, x, y, n, i]) => e.setAttribute('transform', `translate(${x},${y}) rotate(${n1((i % 2 ? -1 : 1) * (360 / n) * k + i * 9)})`)); tf(cl, 700, 470, 1, 1, 168 - 16 * sin(k * Math.PI) + 4 * k); vis(et, d > .08 && d < .34); });
      mot(c, 'CLIC !', 540, 1130, -4, 'L26+0.08', 'L27+0.1', '#ffd23f', 120);
    });
    plan(sc, 'L27+0.1', 'L28', [[0, 540, 670, 1], [.4, 540, 620, 1.1], [1, 530, 565, 1.35]], c => {
      const { W, svg, on } = c, f = G(W); f.style.filter = 'grayscale(1) blur(4px) brightness(.8)'; C.tribunal(f, svg, { y: 1000 }); C.gens(c, f, [...Array(14)].map((_, i) => [(i % 7) * 165 + 40 + (i > 6 ? 70 : 0), i > 6 ? 900 : 760, 1.35])); const y = new Perso(W, 'yanis', {}), on3 = [0, 1, 2].map(() => li(W, '', '#ffd23f', 11)); y.gC.after(y.m.head.ear, y.m.head.earIn);
      on(t => { const p = so(t, 'L27%30', .25); y.set({ face: p > .5 ? 'choc' : 'neutre', turn: .35, look: p > .5 ? -1 : 0, fige: 1, hd: -4 * p, blink: (t % 1.9) < .09 ? 1 : 0, nua: 10, fua: 4 }, 560, 1480, 1, 2.05, t); const h = y.at('head'), e = y.m.head; for (const o of [e.ear, e.earIn]) o.setAttribute('transform', `translate(-34,4) scale(1.45) translate(34,-4) rotate(${n1(sin(t * 38) * 13 * p)} -34 4)`); on3.forEach((o, i) => { const u = (t * 1.6 + i / 3) % 1, r = 60 + 150 * (1 - u); vis(o, p > .3); o.setAttribute('d', `M${n1(h[0] - 90 - r)},${n1(h[1] - 50)} q-26,60 0,120`); o.style.opacity = u; }); });
      mot(c, 'TIC ?', 220, 760, -8, 'L27%50', 'L28', '#ffd23f', 100);
    });
    plan(sc, 'L28', 'L29', [[0, 460, 860, 1.02], [.3, 520, 860, 1.05], [1, 520, 900, 1.16]], c => {
      const { W, svg, on } = c; C.tribunal(W, svg, { y: 1080, balance: 0 }); C.gens(c, W, [[120, 860, 1.05], [280, 830, 1.05], [440, 860, 1.05]]); const k = new Perso(W, 'corvane', {}), cf = coffre(W), y = new Perso(W, 'yanis', {}), tr = G(W); li(tr, 'M-60,0 h-150 M-40,-30 h-120 M-50,-60 h-90', '#fff', 12);
      on(t => { const s = eout(clamp((t - T('L28')) / .75)), e = si(t, 'L28%26', .35), x = lerp(-200, 300, s) - 105 * e; k.set({ face: t < T('L28%45') ? 'rire' : t < T('L28%62') ? 'choc' : 'inquiet', turn: .45, nua: 20, nfa: 70, fua: 14, ffa: 70, teint: .5 * p01(t, 'L28%45', 'L28%62') }, 890, 1275, -1, 1.25, t); cf.set(700, sol, 1.42, {}); y.set(ps(GENOUX, { face: t < T('L28%26') ? 'cri' : 'doute', turn: .35, tor: lerp(-14, 56, e), hd: lerp(-4, -34, e), look: 1 }), x, sol, 1, 1.62, t, e > .5 ? { n: [565, 1130], f: [250, 700 + sin(t * 3) * 6, 1] } : { n: [x + 190, 980], f: [x + 120, 640] }); const h = y.at('fhand'); void h; vis(tr, s < .95); tf(tr, x - 40, 1250, 1.2); });
      const dg = li(W, '', OL, 34), dg2 = li(W, '', '#bd8250', 21); on(t => { const h = y.at('fhand'), v = t > T('L28%26')+.2; vis(dg, v); vis(dg2, v); const d = `M${n1(h[0])},${n1(h[1])} l4,-62`; dg.setAttribute('d', d); dg2.setAttribute('d', d); });
      C.nuage(c, W, 200, 1290, 'L28+0.15', '#e8c796', 1.4, .8); mot(c, 'ATTENDEZ !', 400, 420, -5, 'L28+0.05', 'L28%36', '#ff5a3d', 96); mot(c, 'TIC', 480, 560, -8, 'L28%56', 'L28%72', '#ffd23f', 88); mot(c, 'TAC', 600, 600, 8, 'L28%74', 'L28%90', '#ffd23f', 88);
    });
    plan(sc, 'L29', 'L30', cam(540, 800, 1.02, 540, 830, 1.2), c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, '#1c1424', 0); pa(W, 'M-400,-400 L200,330 V800 L-400,1500Z', '#33263c', 10); pa(W, 'M1500,-400 L880,330 V800 L1500,1500Z', '#2b2034', 10); re(W, 200, 330, 680, 470, '#241a2e', 10); pa(W, 'M200,800 H880 L1240,1330 H-160Z', '#4a3a4c', 10); pa(W, 'M250,850 H830 L1010,1200 H70Z', '#ffe07a', 9); const lu = pa(W, '', '#fff3a8', 0, { opacity: .6 }), g = [[330, 960, 70, 10], [470, 1030, 90, 12], [660, 960, 80, 11], [780, 1080, 64, 9]].map(([x, y, r, n], i) => [C.engrenage(W, r, n), x, y, i]), pq = pa(W, '', '#7d8794', 10), pq2 = li(W, '', '#c9d2dc', 9), m = C.main(W, { peau: '#bd8250', peauD: '#935c34', nu: true });
      on(t => { const pr = si(t, 'L29%12', .35), k = eio(p01(t, 'L29%42', 'L29%88')); g.forEach(([e, x, y, i]) => e.setAttribute('transform', `translate(${x},${y}) scale(1,.62) rotate(${n1((i % 2 ? -1 : 1) * t * 130)})`)); const yy = lerp(1200, 560, k), dx = lerp(0, 105, k), ep = 30 * (1 - k * .4), e0 = 10 * pr * (1 - k); pq.setAttribute('d', `M250,${n1(850 + e0)} H830 L${n1(1010 - dx)},${n1(yy + e0)} v${n1(ep)} H${n1(70 + dx)} v${n1(-ep)}Z`); pq2.setAttribute('d', `M${n1(110 + dx)},${n1(yy + e0 - 16 + 32 * k)} H${n1(970 - dx)}`); lu.setAttribute('d', `M250,850 H830 L${n1(830 + 420 * k)},200 H${n1(250 - 420 * k)}Z`); lu.style.opacity = .55 * k; tf(m, lerp(960, 860, pr) + 160 * k, lerp(640, 790, pr) - 90 * k, -.85, .85, -38 + 10 * k); });
      C.poussiere(c, W, 26, '#fff3a8', 7, [200, 400, 700, 700]); mot(c, 'CLIC CLIC CLIC', 520, 440, -4, 'L29%40', 'L29%85', '#ffd23f', 90);
    });
    plan(sc, 'L30', 's7e', cam(540, 800, 1.04, 540, 780, 1.16), c => {
      const { W, svg, on } = c; C.tribunal(W, svg, { y: 1100, balance: 0 }); FX.rays(W, 540, 1250, 20, '#ffe07a', .4, 20); C.gens(c, W, [[90, 760, 1.2], [240, 740, 1.2], [840, 740, 1.2], [990, 760, 1.2]], () => 'oh'); const j = new Perso(W, 'juge', {}); C.pupitre(W, 540, 1160, 460, 330); C.gens(c, W, [[110, 1060, 1.5], [330, 1110, 1.5], [540, 1130, 1.5], [750, 1110, 1.5], [960, 1060, 1.5]], () => 'oh'); const lu = li(W, 'M-21,0 a21,21 0 1,0 42,0 a21,21 0 1,0 -42,0 M23,0 a21,21 0 1,0 42,0 a21,21 0 1,0 -42,0 M21,0 h2 M-21,0 l-22,-6 M65,0 l22,-6', '#e8242e', 8);
      on((t, q, d) => { const s = eout(clamp(d / .2)); j.set({ face: 'stupeur', open: .7, turn: 1, sansLun: true, nua: 120, nfa: 30, fua: 120, ffa: 30, lift: 60 * s }, 540, 1300, 1, 1.4, t); const h = j.at('head'); tf(lu, h[0] - 30 + 230 * d, h[1] - 20 - 90 * sin(clamp(d / .9) * Math.PI * .8), 1.7, 1.7, -20 + d * 260); });
      mot(c, 'OOOH !', 540, 875, -4, 'L30+0.05', 's7e', '#ffd23f', 125);
    });
    S.shake('L30', .4, 22);
  }

  // ================================================================ s8 : la preuve
  {
    const sc = scene(world, 's8', 'flash');
    plan(sc, 's8', 'L32', [[0, 540, 780, 1.05], [.5, 540, 830, 1.08], [1, 560, 960, 1.34]], c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#ffb52a', '#ffdc6a', '#f0803a'), 0); FX.rays(W, 540, 760, 20, '#fff6c8', .5, 10); const y = new Perso(W, 'yanis', {}), f = clip(svg, 'M-420,-330 H420 V330 H-420Z'), pp = G(W), cl = G(pp); void f; C.planBleu(cl, 800, 600); const ro = re(pp, -424, -20, 848, 44, '#d9b878', 9, 20), y2 = new Perso(W, 'yanis', {}); vis(y2.m.root, false);
      const id = 'dep', cp = C.E('clipPath', { id }, svg.defs), rc = C.E('rect', { x: -450, y: -330, width: 900, height: 700 }, cp); cl.setAttribute('clip-path', 'url(#dep)'); const mg = [el(W, 0, 0, 36, 32, '#bd8250', 8), el(W, 0, 0, 36, 32, '#bd8250', 8)];
      on(t => { const k = eio(p01(t, 'L31+0.05', 'L31%26')), b = 4 * sin(t * 3); y.set({ face: 'ravi', turn: 1, hd: 0, parle: 0 }, 540, 1385, 1, 1.6, t, { n: [150, 690 + b], f: [930, 690 + b] }); tf(pp, 540, 960 + b, 1, 1, sin(t * 1.6) * .6); rc.setAttribute('height', n1(30 + 640 * k)); ro.setAttribute('transform', `translate(0,${n1(lerp(-300, 306, k))})`); tf(mg[0], 134, 676 + b, 1); tf(mg[1], 946, 676 + b, 1); });
      C.eclats(c, W, 540, 900, 'L31%26', ['#fff', '#ffd23f', '#4fb3ff'], 22, 620, 5, 1.1, 300); mot(c, 'FRRRT !', 280, 1180, -7, 'L31+0.1', 'L31%30', '#4fb3ff', 100);
    });
    plan(sc, 'L32', 'L33', cam(510, 800, 1, 520, 820, 1.1), c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#5a3a6a', '#a86a7a', '#4a2a4a'), 0); halo(W, svg, 540, 760, 640, '#ffd0a0', .6); const a = new Perso(W, 'anselme', {}), ph = G(W); re(ph, -165, -200, 330, 410, '#fffaf0', 9, 6); const i = G(ph, { 'clip-path': clip(svg, 'M-138,-174 H138 V130 H-138Z') }); re(i, -140, -176, 280, 310, lin(svg, '#bfe6c8', '#fff0c0'), 0); const r = new Perso(i, 'rose', {}); re(ph, -138, -174, 276, 304, 'none', 6); li(ph, 'M-10,176 q-22,-26 -30,-4 q0,18 30,30 q30,-12 30,-30 q-8,-22 -30,4', '#e8343d', 7);
      const le = G(W); pa(le, 'M-130,-90 L120,-104 L134,90 L-120,104Z', '#fff3d6', 8); li(le, 'M-126,4 L128,-8', '#d9c49a', 5); li(le, 'M-90,-52 q20,-14 40,0 t40,0 t40,0 M-90,-22 q20,-14 40,0 t40,0 M-86,36 q20,-14 40,0 t40,0 t40,0 t30,0 M-84,66 q20,-14 40,0 t40,0', '#6a4a8a', 6); const D = [el(W, 0, 0, 30, 26, '#f1d0b5', 7), el(W, 0, 0, 30, 26, '#f1d0b5', 7)]; larmes(a, c, t => so(t, 'L32%20', .5));
      on(t => { const v = sin(t * 26) * 3, k = so(t, 'L32%30', .5); a.set({ face: t > T('L32%55') ? 'content' : 'choc', turn: .8, hd: 14, look: .3, looky: .8 }, 420, 1560, 1, 2.25, t, { n: [290, 1090 + v], f: [610, 1120] }); tf(le, 285, 1110 + v, 1.12, 1.12, -9 + v * .4); r.set({ face: 'content', turn: .6, nua: 20, nfa: 60, hd: 4 }, 0, 420, 1, 1.15, t, { tete: [0, -50] }); tf(ph, lerp(1300, 745, k), 960 + v + sin(t * 2) * 5, 1.12, 1.12, 7); tf(D[0], 200, 1200 + v, 1); tf(D[1], lerp(1240, 655, k), 1150 + v, 1); });
      C.poussiere(c, W, 18, '#ffe9c8', 11);
    });
    plan(sc, 'L33', 'L34', [[0, 540, 860, 1.05], [.5, 540, 900, 1.12], [1, 400, 760, 1.5]], c => {
      const { W, svg, on } = c; C.atelier(W, svg, 'sepia', { y: 1080, fenetre: [560, 360, 330, 320], etageres: [[-60, 440]] }); halo(W, svg, 700, 560, 560, '#fff6d0', .7); const cf = coffre(W), pq = G(W), r = new Perso(W, 'rose', {}), ro = G(W); pa(ro, 'M-90,-24 H90 V24 H-90Z', '#5b94cc', 7); el(ro, 90, 0, 12, 24, '#cfe6fa', 6); re(ro, -14, -26, 24, 52, '#e8343d', 6); re(pq, 0, -14, 226, 18, '#aeb9c6', 6);
      const co = [0, 1, 2, 3].map(() => pa(W, 'M0,10 C-34,-16 -18,-40 0,-20 C18,-40 34,-16 0,10Z', '#ff6a7a', 6));
      on(t => { const k = eio(p01(t, 'L33%5', 'L33%34')), f = si(t, 'L33%38', .4), cl = t > T('L33%62') && t < T('L33%84'); cf.set(690, sol, 1.42, { open: .8 - .0 * f }); r.set(ps(GENOUX, { face: t > T('L33%50') ? 'content' : 'neutre', turn: .45, tor: lerp(18, 4, f), hd: lerp(12, -4, f), parle: t > T('L33%50') && !cl ? .5 : 0 }), 330, sol, 1, 1.78, t, { n: f < .5 ? [lerp(470, 610, k), lerp(1010, 1170, k)] : [lerp(610, 420, si(t, 'L33%50', .5)), lerp(1180, 860, si(t, 'L33%50', .5)), 1], f: [560, 1080] }); clin(r, cl); vis(ro, f < .6); tf(ro, lerp(480, 660, k), lerp(1000, 1190, k), lerp(1, .8, k), undefined, 12); tf(pq, 575, 1215, 1.2, 1.2, -62 * (1 - f)); co.forEach((e, i) => { const u = (t * .45 + i / 4) % 1; vis(e, t > T('L33%55')); tf(e, 480 + 60 * sin(i * 4 + t), 760 - 330 * u, .6 + u); e.style.opacity = 1 - u; }); });
      mot(c, 'CLIC', 720, 760, 6, 'L33%42', 'L33%60', '#ffe08a', 90); sepia(c, .35);
    });
    plan(sc, 'L34', 'L35', [[0, 540, 840, 1.05], [.5, 540, 820, 1.12], [1, 560, 790, 1.3]], c => {
      const { W, svg, on } = c; C.tribunal(W, svg, { y: 1080, balance: 0 }); C.gens(c, W, [[80, 760, 1.2], [270, 730, 1.2], [460, 760, 1.2], [650, 730, 1.2], [840, 760, 1.2], [1000, 740, 1.2]], () => 'pleure'); const k = new Perso(W, 'corvane', {}), a = new Perso(W, 'avocat', {}), cr = pa(W, '', '#2b2233', 8), eau = [...Array(8)].map(() => pa(W, 'M0,-14 Q11,3 0,10 Q-11,3 0,-14Z', '#8fd3ff', 4)); larmes(a, c); larmes(a, c, () => 1, 3);
      on(t => { const s = t > T('L34%46') && t < T('L34%84'), v = s ? sin(t * 60) * 7 : 0; k.set({ face: s ? 'cri' : 'vexe', turn: .4, tor: -8, hd: -6, rouge: .3 + .7 * p01(t, 'L34%30', 'L34%70'), nua: 40, nfa: 90 }, 700, sol, -1, 1.45, t, { f: [560, 1080] }); a.set({ face: s ? 'effort' : 'triste', turn: .35, tor: 14 + (s ? 5 : -4 * sin(t * 5)), hd: s ? 10 : -6 }, 330, sol, 1, 1.62, t, { n: [492 + v, 668, 1], f: [506 + v, 655, 1] }); const n = k.at('neck'), h = a.at('hand'); cr.setAttribute('d', `M${n1(n[0] - 18)},${n1(n[1] + 20)} Q${n1((n[0] + h[0]) / 2)},${n1(n[1] + 110 + v * 2)} ${n1(h[0] + 10)},${n1(h[1] - 24)} l-34,-22 l-10,70 l34,22 Q${n1((n[0] + h[0]) / 2 + 10)},${n1(n[1] + 170 + v * 2)} ${n1(n[0] + 10)},${n1(n[1] + 60)}Z`); eau.forEach((e, i) => { const u = (t * 2.4 + i / 8) % 1; vis(e, s); tf(e, 470 + cos(i * 2.4) * 190 * u, 760 + sin(i * 2.4) * 150 * u + 120 * u * u, 1.3 - u * .5); }); });
      W.appendChild(a.m.nArm.g.ownerSVGElement ? cr : cr); mot(c, 'TRUUUUT !', 300, 400, -7, 'L34%46', 'L34%86', '#a5e06a', 88);
    });
    S.shake('L34%46', .6, 14);
    plan(sc, 'L35', 's8e', [[0, 560, 800, 1.05], [.4, 530, 810, 1.05], [1, 500, 850, 1.1]], c => {
      const { W, svg, on } = c; C.tribunal(W, svg, { y: 1080, by: 420 }); const j = new Perso(W, 'juge', {}); C.pupitre(W, 760, 1290, 420, 400); const k = new Perso(W, 'corvane', {}), ma = G(W); re(ma, -60, -34, 120, 68, '#a8603a', 8, 8); li(ma, 'M0,34 V170', OL, 26); li(ma, 'M0,34 V170', '#c98a4a', 14); const co = [0, 1, 2].map(() => li(W, '', '#fff', 8)); sueur(k, c);
      on(t => { const p = so(t, 'L35%4', .25), z = eio(p01(t, 'L35%34', 'L35%80')); j.set({ face: 'decide', turn: .4, tor: 14 * p, index: p > .5, parle: t < T('L35%36') ? 1 : 0, lift: 20 * p }, 770, 1230, -1, 1.55, t, { n: [lerp(720, 540, p), lerp(800, 690, p), 1], f: [860, 830] }); const m = sin(clamp((t - T('L35%2')) / .3) * Math.PI); tf(ma, 880, 860 - 90 * m, .9, .9, 80 + 40 * m);
        k.set({ face: z > .15 ? 'triste' : 'choc', turn: .5, look: 1, hd: 10 * z, tor: 5 * z, nua: 6, nfa: 6, fua: 0, ffa: 8, vib: z > 0 && z < 1 ? 3 : 0, teint: .8 * p01(t, 'L35%10', 'L35%50') }, 300, sol, 1, lerp(1.42, 1.02, z), t); const h = k.m.head.g; h.setAttribute('transform', h.getAttribute('transform') + ` translate(0,${n1(62 * z)}) scale(${(1 - .42 * z).toFixed(3)})`); for (const b of [k.m.nArm, k.m.fArm]) [b.h, b.hT, b.olH, b.olT, b.hl].forEach(e => vis(e, z < .5)); vis(k.bag, z < .5); co.forEach((e, i) => { const u = (t * 2 + i / 3) % 1; vis(e, z > 0 && z < 1); e.setAttribute('d', `M${n1(470 + u * 120)},${n1(700 + i * 90)} q30,-26 60,0 t60,0`); }); });
      mot(c, 'GONG !', 740, 1130, -7, 'L35+0.1', 'L35%32', '#ffd23f', 110); mot(c, 'PFFFIIIT…', 690, 1140, 5, 'L35%40', 'L35%90', '#b9a5f0', 90);
    });
    S.shake('L35+0.1', .35, 20);
  }

  // ================================================================ s9 : un million chacun
  {
    const sc = scene(world, 's9', 'zoom');
    plan(sc, 's9', 'L37', [[0, 540, 830, 1], [.5, 540, 840, 1.08], [1, 560, 800, 1.2]], c => {
      const { W, svg, on } = c; C.marches(W, svg, 1120, ['#3fa8e8', '#a5e0f5', '#fff0c0']); FX.rays(W, 900, 380, 16, '#fff', .22, 5); const a = new Perso(W, 'anselme', {}), y = new Perso(W, 'yanis', {}), moi = [-1, 1].map(s => { const g = G(W); pa(g, s < 0 ? 'M-330,-125 H0 l-22,42 l22,42 l-22,42 l22,42 l-22,42 l22,40 H-330Z' : 'M330,-125 H0 l-22,42 l22,42 l-22,42 l22,42 l-22,42 l22,40 H330Z', '#d5f5dc', 9); li(g, s < 0 ? 'M-306,-100 H-40 M-306,100 H-40 M-306,-100 V100' : 'M306,-100 H30 M306,100 H30 M306,-100 V100', '#3f8f55', 6); tx(g, 'UN', s * 172, -14, 84, '#2fa84f'); tx(g, 'MILLION', s * 172, 72, 84, '#2fa84f'); return g; }), D = [el(W, 0, 0, 30, 28, '#f1d0b5', 7), el(W, 0, 0, 30, 28, '#bd8250', 7)]; larmes(y, c, t => so(t, 'L36%62', .4));
      const ci = [G(W), G(W)]; ci.forEach((g, i) => { pa(g, 'M0,0 L-10,-120 Q4,-140 14,-116 L12,0Z', '#dfe5ec', 7); el(g, i ? -18 : 18, 40, 26, 30, 'none', 0, { stroke: '#e8343d', 'stroke-width': 15 }); });
      on(t => { const k = so(t, 'L36%40', .5), d = 26 * k + 22 * k * abs(sin(t * 3)); a.set({ face: k > .3 ? 'rire' : 'content', turn: .5, hd: 4 }, 260, sol, 1, 1.62, t, { n: [250 - d, 1010], f: [430 - d, 960] }); y.set({ face: k > .3 ? 'ravi' : 'stupeur', open: .2, turn: .5, hd: 6 }, 800, sol, -1, 1.45, t, { n: [830 + d, 1010], f: [640 + d, 960] }); tf(moi[0], 535 - d, 1020 + sin(t * 2) * 4, .98, .98, -2 - 3 * k); tf(moi[1], 545 + d, 1020 + sin(t * 2 + 1) * 4, .98, .98, 2 + 3 * k); tf(D[0], 232 - d, 1110, 1); tf(D[1], 846 + d, 1110, 1); const c0 = p01(t, 'L36%8', 'L36%40'), o = 16 + 14 * sin(t * 18); ci.forEach((g, i) => { vis(g, c0 < 1); tf(g, 535, lerp(790, 1150, c0) + 90, 1, 1, i ? o : -o); }); });
      FX.confetti(G(c.top), 'L36%62', 'L37', ['#ffd23f', '#e8343d', '#4fb3ff', '#3ccf6e'], 60, 0, 1080, 100, 620); mot(c, 'COUIC !', 480, 410, -6, 'L36%16', 'L36%42', '#ffd23f', 84); mot(c, 'TCHING !', 470, 410, 5, 'L36%64', 'L36%92', '#3ccf6e', 80);
    });
    plan(sc, 'L37', 'L38', [[0, 540, 800, 1], [.45, 540, 860, 1.08], [1, 540, 760, 1.1]], c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#4fc0f0', '#c5f0f5', '#fff3c8'), 0); el(W, 170, 440, 74, 74, '#fff2a8', 6); re(W, -400, 1040, 1900, 1200, lin(svg, '#8ad06a', '#4a9a4a'), 9); C.facade(W, svg, 540, 1070, true); re(W, 405, 800, 270, 84, '#fff3d6', 9, 12); tx(W, 'SERRURES', 540, 864, 64, '#e8343d');
      const q = FX.rnd(31), L = [...Array(12)].map((_, i) => [C.pigeon(W), 230 + i * 56, 484 + (i % 2) * 30, q() * 2 - 1, .6 + q() * .6]), ru = [0, 1].map(() => li(W, '', OL, 46)), rv = [0, 1].map(() => li(W, '', '#e8343d', 32)); for (const x of [60, 1000]) { re(W, x - 16, 960, 32, 320, '#fff3d6', 8); el(W, x, 950, 28, 28, '#ffc83a', 7); }
      const a = new Perso(W, 'anselme', {}), y = new Perso(W, 'yanis', {}), ci = G(W), cl = [-1, 1].map(s => { const g = G(ci); pa(g, 'M0,0 L-14,-130 Q2,-156 16,-126 L14,0Z', '#dfe5ec', 7); el(g, s * 18, 44, 26, 32, 'none', 0, { stroke: '#ffc83a', 'stroke-width': 15 }); return [g, s]; });
      on(t => { const u = t - T('L37%46'), k = clamp(u / .5); L.forEach(([p, x, yy, vx, vy], i) => { const d = Math.max(0, u - i * .03); p.set(x + vx * 420 * d, yy - vy * 260 * d + 20 * d * sin(t * 9 + i), .46 + d * .16, vx < 0 ? -1 : 1, t + i, { aile: d > 0 ? 1 : 0, face: d > 0 ? 'surpris' : 'calme' }); }); const B = 1080; const ds = u < 0 ? [`M60,970 Q300,${B} 560,${B - 30}`, `M1000,970 Q800,${B} 540,${B - 30}`] : [`M60,970 Q${n1(250 - 60 * k)},${B + 30} ${n1(520 - 330 * k)},${n1(B - 30 + 220 * k * k)}`, `M1000,970 Q${n1(820 + 60 * k)},${B + 30} ${n1(560 + 330 * k)},${n1(B - 30 + 220 * k * k)}`]; ds.forEach((d, i) => { ru[i].setAttribute('d', d); rv[i].setAttribute('d', d); }); a.set({ face: u > 0 ? 'rire' : 'content', turn: .5, lift: u > 0 ? 30 * abs(sin(t * 7)) : 0, nua: -142, nfa: -14, fua: 142, ffa: 14 }, 300, sol, 1, 1.42, t, u < 0 ? { n: [480, 1010], f: [500, 1000] } : {}); y.set({ face: u > 0 ? 'ravi' : 'content', turn: .5, lift: u > 0 ? 34 * abs(sin(t * 7 + 1)) : 0, nua: -142, nfa: -14, fua: 142, ffa: 14 }, 780, sol, -1, 1.32, t, u < 0 ? { n: [600, 1000], f: [580, 990] } : {}); const o = u < -.1 ? 16 + 12 * sin(t * 8) : 3; vis(ci, u < .35); tf(ci, 545, 1010 + Math.max(0, u) * 500, 1.1, 1.1, 180); cl.forEach(([g, s]) => tf(g, 0, 0, 1, 1, s * o)); });
      FX.confetti(G(c.top), 'L37%46', 'L38', ['#ffd23f', '#e8343d', '#4fb3ff', '#ff8fd0'], 70, 0, 1080, 100, 620, 9); mot(c, 'CLAC !', 250, 860, -8, 'L37%46', 'L37%70', '#ffd23f', 100); mot(c, 'FLAP FLAP !', 540, 1120, 5, 'L37%72', 'L38', '#a5d8f5', 80);
    });
    plan(sc, 'L38', 'L39', cam(540, 800, 1, 550, 800, 1.06), c => {
      const { W, svg, on } = c, A = C.atelier(W, svg, 'neuf', { y: 1100, fenetre: [290, 350, 500, 380], etageres: [[-90, 480], [840, 470]] }), ci = re(A.fen, 280, 340, 520, 400, '#6fc8f0', 0), et = FX.stars(A.fen, 0, 1, 1); void et; const es = G(A.fen, { transform: 'translate(290,350)' }); FX.stars(es, 40, 500, 380, 5, .9); const so3 = el(A.fen, 0, 0, 56, 56, '#ffe05a', 7), lu = pa(A.fen, 'M20,-54 A56,56 0 1,0 20,54 A44,44 0 1,1 20,-54Z', '#fff6d8', 7); const y = new Perso(W, 'yanis', {}); C.etabli(W, 90, 1040, 880, 260, '#b8743a', '#855024'); const s = [C.serrure(W), C.serrure(W), C.serrure(W)], y2 = G(W), m = G(W); li(m, 'M0,60 V-110', OL, 30); li(m, 'M0,60 V-110', '#c98a4a', 17); re(m, -70, -160, 140, 64, '#8c98a5', 8, 8); void y2; const en = C.engrenage(W, 60, 11); el(y.ex, -34, -12, 15, 10, '#2a2028', 0, { opacity: .6 }); el(y.ex, 26, -4, 11, 8, '#2a2028', 0, { opacity: .5 });
      const br = G(W);
      const nuit = voile(c, '#0a1040', t => .34 * (.5 - .5 * cos(p01(t, 'L38', 'L39') * TAU * 2.5))); void nuit; void br;
      on(t => { const u = p01(t, 'L38', 'L39') * 2.5, j = .5 - .5 * cos(u * TAU); ci.setAttribute('fill', hexmix('#6fc8f0', '#101a50', j)); es.style.opacity = j; const f = (u + .25) % 1, g = (u + .75) % 1; tf(so3, 220 + 640 * f * 1, 740 - 330 * sin(f * Math.PI), f < .5 || f >= .5 ? 1 : 0); vis(so3, j < .75); tf(lu, 220 + 640 * g, 740 - 330 * sin(g * Math.PI), 1); vis(lu, j > .25); const h = abs(sin(t * 8.4)), hy = 800 + 150 * (1 - h) - 60; y.set({ face: j > .6 ? 'effort' : 'decide', turn: .4, tor: 14, hd: 16 }, 380, 1290, 1, 1.55, t, { n: [540, lerp(960, 700, h), 1], f: [530, 1000, 1] }); const q = y.at('hand'); tf(m, q[0] + 8, q[1] - 10, .95, .95, lerp(78, 10, h)); s[0].set(640, 990 + (h < .15 ? 6 : 0), 1, t * 2); s[1].set(840, 996, .72, t); s[2].set(200, 996, .72, t); en.setAttribute('transform', `translate(960,900) rotate(${n1(t * 90)})`); void hy; });
      for (const x of [8, 34, 60, 84]) C.eclats(c, W, 640, 900, `L38%${x}`, ['#fff6c8', '#ffd23f'], 9, 420, x + 2, .35); mot(c, 'TOC ! TOC ! TOC !', 560, 1205, -4, 'L38%30', 'L38%70', '#ffd23f', 80);
    });
    plan(sc, 'L39', 's9e', [[0, 580, 800, 1.18], [.4, 540, 830, 1], [1, 500, 820, 1.1]], c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#3f9ae0', '#aee5f5', '#ffe9b0'), 0); FX.rays(W, 860, 420, 16, '#fff', .2, 4); const fu = [0, 1, 2, 3, 4, 5].map(() => el(W, 0, 0, 40, 34, '#fff', 6)); for (const x of [560, 690]) { re(W, x, 430, 64, 330, '#e8e2d4', 8); re(W, x, 460, 64, 30, '#e8343d', 6); } let d = 'M240,980 V700 '; for (let i = 0; i < 5; i++) d += `L${240 + i * 170},700 V600 L${410 + i * 170},700 `; pa(W, d + 'L1300,700 V980Z', '#5b86c9', 9); re(W, 240, 700, 1100, 290, '#7aa5e0', 9); for (let i = 0; i < 6; i++) re(W, 280 + i * 130, 740, 90, 70, '#dff5ff', 7); re(W, 560, 840, 300, 150, '#2a3560', 8); re(W, -400, 985, 1900, 1300, lin(svg, '#8d93a5', '#4a4f62'), 9); re(W, -400, 1110, 1900, 12, '#fff', 0, 0, { opacity: .6 });
      const V = [0, 1, 2, 3].map(() => C.camion(W, svg)), y = new Perso(W, 'yanisFin', {});
      on(t => { fu.forEach((e, i) => { const u = (t * .4 + (i % 3) / 3) % 1; tf(e, (i < 3 ? 592 : 722) + 70 * u, 420 - 150 * u, .5 + u); e.style.opacity = 1 - u; }); V.forEach((v, i) => { const x = 1500 - ((t * 190 + i * 480) % 1920); v.set(x, 1105 - abs(sin(t * 9 + i)) * 5, .47, -1, -t * 300, t); }); const k = so(t, 'L39%30', .4); y.set({ face: k > .5 ? 'ravi' : 'content', turn: .5, tor: -3, hd: -4 }, 330, sol, 1, 1.45, t, { n: [262, 1010, -1], f: k > .5 ? [560, 760 + sin(t * 9) * 26, 1] : [470, 960] }); });
      mot(c, 'TUT TUUUT !', 720, 1200, -4, 'L39%22', 'L39%80', '#ffd23f', 78);
    });
  }

  // ================================================================ s10 : la meilleure affaire
  {
    const sc = scene(world, 's10', 'whip');
    // billet dans son cadre doré, centré
    const cadre = g => { const r = G(g); re(r, -190, -130, 380, 260, '#e2ae3a', 9, 8); re(r, -172, -112, 344, 224, 'none', 0, 4, { stroke: '#ffe08a', 'stroke-width': 7 }); re(r, -150, -92, 300, 184, '#fff8e6', 7); C.billet(r, 10, 240); li(r, 'M-140,70 L-60,-84 M-110,84 L-30,-84', '#fff', 10, { opacity: .35 }); return r; };
    plan(sc, 's10', 'L41', [[0, 420, 850, 1.05], [.4, 540, 850, 1.04], [1, 600, 880, 1.2]], c => {
      const { W, svg, on } = c; C.salle(W, svg, {}); const lu = C.lustre(W); C.chaise(W, 540, 1130, .8); C.chaise(W, 640, 1130, .8); const y = new Perso(W, 'yanisFin', {}), p = new Perso(W, 'priseur', {}), cl = G(W), no = G(W); li(cl, 'M-40,0 a40,40 0 1,0 80,0 a40,40 0 1,0 -80,0', OL, 22); li(cl, 'M-40,0 a40,40 0 1,0 80,0 a40,40 0 1,0 -80,0', '#c9ccd2', 11); for (const a of [-34, -6, 22]) { const k = G(cl, { transform: `rotate(${a}) translate(0,38)` }); li(k, 'M0,0 V84 h22 M0,58 h18', OL, 22); li(k, 'M0,0 V84 h22 M0,58 h18', '#ffc83a', 11); } pa(no, 'M0,0 L-52,-30 Q-60,0 -52,30Z M0,0 L52,-30 Q60,0 52,30Z', '#2fa84f', 7); el(no, 0, 0, 14, 17, '#1f7a38', 6); sueur(p, c);
      on((t, q) => { tf(lu, 540, 330, .8, .8, sin(t * 1.4) * 3); const w = clamp(q / .28), x = lerp(-60, 300, eout(w)); y.set(w < 1 ? ps(marche(t, 8), { face: 'content', turn: .35 }) : { face: q > .72 ? 'rire' : 'content', turn: .4, hd: 4, look: .8 }, x, sol, 1, 1.5, t, w < 1 ? {} : { n: [480, 930, 1] }); const b = si(t, 'L40%28', .5), pop = t > T('L40%52'); p.set({ face: pop ? 'choc' : 'gene', turn: .35, tor: 6 + 44 * b + 4 * sin(t * 6) * b, hd: 10 + 8 * b, rouge: .9, nth: 4, fth: 2 }, 830, sol, -1, 1.5, t, { n: [570, lerp(1000, 960, b)], f: [720, 1090] }); vis(p.gE, !pop); const h = p.at('hand'); tf(cl, h[0] - 14, h[1] + 34, 1, 1, sin(t * 9) * 12); const u = clamp((t - T('L40%52')) / 1), n = p.at('neck'); vis(no, pop && u < 1); tf(no, n[0] - 180 * u, n[1] - 520 * sin(u * Math.PI * .8), 1.4, 1.4, u * 900); });
      mot(c, 'BOING !', 720, 425, 7, 'L40%52', 'L40%85', '#3ccf6e', 88); mot(c, 'GLING !', 590, 1180, -7, 'L40%30', 'L40%50', '#ffd23f', 100);
    });
    plan(sc, 'L41', 'L42', [[0, 420, 760, 1.1], [.4, 500, 800, 1.04], [1, 460, 780, 1.24]], c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#8a5a34', '#c08048', '#7a4a2a'), 0); for (let x = -300; x < 1500; x += 170) li(W, `M${x},-400 V2300`, '#6b3f22', 9); halo(W, svg, 380, 720, 560, '#ffe0a0', .6); const b = G(W); C.billet(b, 10, 520); const po = G(b); const q = FX.rnd(9), P0 = [...Array(26)].map(() => [q() * 500 - 250, q() * 250 - 125, 10 + q() * 22]); P0.forEach(([x, y, r]) => el(po, n1(x), n1(y), n1(r * 1.6), n1(r), '#b8a890', 0, { opacity: .75 })); el(b, 0, -118, 24, 24, '#e8343d', 7); el(b, -6, -125, 7, 6, '#fff', 0);
      const y = new Perso(W, 'yanisFin', {}), so4 = [0, 1, 2].map(() => li(W, '', '#fff', 11)), gr = P0.slice(0, 18).map(([, , r]) => el(W, 0, 0, n1(r), n1(r * .8), '#d0c0a8', 5));
      on(t => { const f = t > T('L41%36') && t < T('L41%62'), d = t - T('L41%36'), k = clamp(d / .8); tf(b, 360, 720, 1, 1, -4 + (f ? sin(t * 30) * 2.5 : sin(t * 1.5) * .8)); po.style.opacity = 1 - k; y.set({ face: d < 0 ? 'neutre' : f ? 'effort' : 'content', bouche: f ? 'o' : undefined, turn: .3, tor: f ? 10 : 2, hd: f ? 6 : 2, look: .8 }, 860, 1660, -1, 2.05, t, { tete: [f ? 775 : 810, 820], f: [640, 1220] }); so4.forEach((e, i) => { const u = (t * 3 + i / 3) % 1; vis(e, f); e.setAttribute('d', `M${n1(690 - 160 * u)},${830 + i * 34 - 34} q-40,-24 -80,0 t-60,0`); e.style.opacity = 1 - u; }); gr.forEach((e, i) => { const u = clamp((d - i * .02) / 1); vis(e, u > 0 && u < 1); tf(e, 360 + P0[i][0] - 260 * u, 720 + P0[i][1] - 160 * u * sin(i) - 120 * u, 1 + u); e.style.opacity = 1 - u; }); });
      larmes(y, c, t => (t > T('L41%72') ? .8 : 0), 2); mot(c, 'FFFOUUU !', 420, 450, -6, 'L41%36', 'L41%64', '#bfe6f5', 115); C.eclats(c, W, 360, 720, 'L41%68', ['#fff', '#ffd23f'], 14, 420, 4, .9, 100);
    });
    plan(sc, 'L42', 'L43', [[0, 540, 840, 1.05], [.5, 540, 820, 1.08], [1, 560, 780, 1.22]], c => {
      const { W, svg, on } = c; re(W, -400, -400, 1900, 2800, lin(svg, '#2a4a5a', '#3f7080', '#24404e'), 0); re(W, -400, 1130, 1900, 1200, lin(svg, '#a9703c', '#5d3519'), 9); re(W, -400, 1080, 1900, 56, '#e8dcc0', 8); pa(W, 'M480,-300 L760,-300 L1020,1250 L280,1250Z', '#fff3b0', 0, { opacity: .28 }); re(W, 370, 1130, 540, 160, '#fbf3e4', 9, 8); const cf = coffre(W), ca = cadre(W), clou = el(W, 640, 420, 12, 12, '#c9ccd2', 5), y = new Perso(W, 'yanisFin', {}), m = G(W); void clou; li(m, 'M0,60 V-90', OL, 28); li(m, 'M0,60 V-90', '#c98a4a', 15); re(m, -56, -132, 112, 54, '#8c98a5', 8, 8);
      on(t => { cf.set(630, 1132, 1.0, { roue: t * 12 }); const pose = si(t, 'L42%10', .5), k = t > T('L42%40') && t < T('L42%74'), h = k ? abs(sin((t - T('L42%40')) * 9)) : 0, ok = t > T('L42%78'); tf(ca, lerp(430, 640, pose), lerp(900, 570, pose), 1, 1, ok ? 0 : lerp(-14, -5, pose) + sin(t * 9) * (k ? 1.5 : .6)); y.set({ face: ok ? 'ravi' : 'decide', turn: .35, hd: -8, tor: 4 }, 230, sol, 1, 1.52, t, { n: ok ? [330, 960] : [lerp(420, 440, pose), lerp(980, 520, pose) - 120 * h, 1], f: ok ? [170, 980] : [lerp(420, 450, pose), lerp(900, 640, pose), 1] }); const q = y.at('hand'); vis(m, !ok); tf(m, q[0] + 4, q[1] - 6, 1, 1, lerp(82, 10, h)); });
      C.eclats(c, W, 640, 570, 'L42%78', ['#fff', '#ffd23f'], 18, 520, 6, .9, 100); mot(c, 'TOC TOC !', 650, 1210, -4, 'L42%42', 'L42%74', '#ffd23f', 88);
    });
    plan(sc, 'L43', 'L44', [[0, 540, 820, 1], [.5, 540, 840, 1.07], [1, 540, 850, 1.14]], c => {
      const { W, svg, on } = c; C.marches(W, svg, 1010, ['#6a2f6e', '#f0704a', '#ffc85a'], ['#ffd0a0', '#e8a070', '#a8604a']); halo(W, svg, 540, 560, 620, '#ffb04a', .4); const a = new Perso(W, 'anselme', {}), y = new Perso(W, 'yanisFin', {}), s1 = C.sandwich(W, 1.35), s2 = C.sandwich(W, .6), L = [[110, 1295, .78, 1], [240, 1310, .7, 1], [560, 1312, .72, -1], [900, 1300, .8, -1], [990, 1090, .62, -1], [70, 1080, .6, 1]].map(v => [C.pigeon(W), ...v]), mi = [0, 1, 2].map(() => pa(W, 'M-10,4 l6,-12 l12,2 l4,10 l-12,6Z', '#eab05f', 4));
      on(t => { const k = si(t, 'L43%26', .7), r = t > T('L43%62'); a.set(ps(ASSIS, { face: r ? 'rire' : k > .4 ? 'ravi' : 'content', turn: .45, hd: r ? -6 + 5 * sin(t * 12) : 4 }), 370, 1240, 1, 1.62, t, { hanche: [345, 1055], n: [lerp(440, 490, k), lerp(1020, 900, k), 1], f: [500, 920, 1] }); y.set(ps(ASSIS, { face: r ? 'rire' : 'content', turn: .45, hd: r ? 5 * sin(t * 11) : 8 }), 730, 1240, -1, 1.45, t, { hanche: [750, 1055], n: [lerp(660, 610, k), 930, 1], f: [810, 960] }); tf(s1, lerp(640, 500, k), lerp(880, 850, k) + sin(t * 2) * 4, 1.15, 1.15, -6); tf(s2, 925, 958, 1.1, 1.1, 4); L.forEach(([p, x, yy, sc2, dir], i) => { const b = Math.max(0, sin(t * 6 + i * 1.7)); p.set(x + 14 * sin(t * 1.3 + i), yy, sc2, dir, t + i, { bas: 70 * b, av: 12 * b, hd: 30 * b, pas: 1, face: i % 2 ? 'joie' : 'envie' }); }); mi.forEach((e, i) => { const u = (t * .8 + i / 3) % 1; tf(e, 480 + i * 40, lerp(900, 1290, u * u), 1.1, 1.1, u * 300); }); });
      mot(c, 'MIAM !', 320, 425, -7, 'L43%46', 'L43%68', '#ffd23f', 90); mot(c, 'HA HA !', 380, 405, 6, 'L43%70', 'L44', '#ff8a3d', 80);
    });
    plan(sc, 'L44', 's10e', [[0, 540, 780, 1], [.45, 540, 800, 1.04], [.75, 540, 830, 1.1], [1, 540, 830, 1.13]], c => {
      const { W, svg, on } = c; C.salle(W, svg, { nuit: true, fenetres: 0, y: 1080 }); pa(W, 'M420,-300 L660,-300 L960,1260 L120,1260Z', '#ffe9a0', 0, { opacity: .3 }); halo(W, svg, 540, 700, 640, '#ffd98c', .4); el(W, 540, 1285, 380, 40, '#0b0a1c', 0, { opacity: .5 }); const ca = cadre(W), cf = coffre(W), p = C.pigeon(W), A = 'L44%28', B = 'L44%62', mi = pa(W, 'M-10,4 l6,-12 l12,2 l4,10 l-12,6Z', '#f0b860', 4);
      on(t => { tf(ca, 540, 535, .98, .98, sin(t * 1.1) * .7); cf.set(530, sol, 1.32, { roue: 14 * so(t, B, .2), rot: 0 }); const k = eio(p01(t, 'L44%4', A)), b1 = [0, .18, .36].reduce((m, o) => { const u = (t - T(B) + .02 - o) / .16; return u > 0 && u < 1 ? Math.max(m, sin(u * Math.PI)) : m; }, 0); p.set(lerp(1200, 540, k), lerp(420, 858, k) - 130 * sin(k * Math.PI), 1.05, -1, t, { aile: k < 1 ? 1 : 0, bas: 78 * b1, av: 10 * b1, hd: 34 * b1, face: t > T('L44%84') && t < T('L44%84') + .5 ? 'joie' : 'calme' }); tf(mi, 420, 850, 1.3); });
      C.poussiere(c, W, 22, '#ffe9b8', 13); mot(c, 'TOC TOC', 780, 960, 6, B, 'L44%84', '#ffd23f', 84); mot(c, 'CLIC !', 540, 1130, -4, 's10e-1.35', 's10e-0.35', '#ffd23f', 110); voile(c, '#07050f', t => p01(t, 's10e-0.8', 's10e-0.05'));
    });
  }
};

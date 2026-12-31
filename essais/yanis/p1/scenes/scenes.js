// « Ses 20 derniers euros » : une image simple par phrase. Chaque plan est calculé seulement à partir du temps.
window.buildEpisode = (world, S) => {
  const { T, scene, ups } = S, { E, n, cl, lerp, out, io, ressort, h, L, O, B, G, OL, mot, boum, rayons, halo, etincelle, nuage } = C;
  const VIOLET = ['#7a3fd0', '#8f57e4'], NUIT = ['#1c2a78', '#2b3d9c'], VERT = ['#22a861', '#3cc479'], JAUNE = ['#ffc62e', '#ffd95e'], CIEL = ['#22a7c9', '#45bfdd'], ROSE = ['#e8508c', '#f26ea3'];
  const fond = ([a, b], t, x = 540, y = 820) => B(-300, -300, 1680, 2520, a, 0) + rayons(x, y, b, 14, t, 1);
  // mot de bruitage : surgit à a, disparaît à b
  const bruit = (t, a, b, txt, x, y, taille, r = -6, f = '#ffd23f', c = '#fff') => t < a || t >= b ? '' : G(boum(txt, taille, f, c), x, y, Math.max(.01, ressort((t - a) / .28)) * (1 + .02 * Math.sin(t * 22)), r);
  const scenes = {};
  // secousses [début, durée, force] : appliquées dans le plan, dont le fond déborde, pour ne jamais montrer le bord de l'image
  const CHOCS = [['L4+.55', .3, 14], ['L12+.05', .4, 20], ['L16+.58', .3, 18]].map(([a, d, f]) => [T(a), d, f]);
  const secousse = t => { for (const [a, d, f] of CHOCS) if (t >= a && t < a + d) { const q = f * (1 - (t - a) / d); return [q * Math.sin((t - a) * 71), q * Math.cos((t - a) * 59)]; } return [0, 0]; };
  // un plan = un groupe visible de a à b : fait(couches, A) crée les marionnettes, puis la fonction rendue dessine chaque image (t, u = secondes depuis le début du plan)
  const plan = (id, a, b, fait, choc = .07) => {
    const sc = scenes[id] || (scenes[id] = scene(world, id, 'cut')), A = T(a), Z = T(b), g = E('g', {}, sc.cam);
    const dessine = fait({ bas: E('g', {}, g), pers: E('g', {}, g), haut: E('g', {}, g) }, A);
    ups.push(t => {
      const on = t >= A && t < Z; g.style.display = on ? '' : 'none'; if (!on) return;
      const k = 1 + (A > 0 ? choc * (1 - out((t - A) / .3)) : 0);
      const [sx, sy] = secousse(t);
      g.setAttribute('transform', `translate(${n(540 + sx)},${n(850 + sy)}) scale(${k.toFixed(4)}) translate(-540,-850)`); dessine(t, t - A);
    });
  };
  // personnage de face, le centre de la tête en (x, y)
  const poser = (p, x, y, s, t, o) => p.set(Object.assign({ turn: 1, tor: 0 }, o), x, y + p.H * s, 1, s, t);

  // ---------------------------------------------------------------- s1 : 20 euros
  plan('s1', 's1', 'L1', ({ bas, pers, haut }) => {
    const c = new Canard(pers), y = new C.Yanis(pers, true);
    return t => {
      const z = 1 + .1 * out((t - .75) / .25), tx = 9 * Math.sin(t * 47), ty = 6 * Math.cos(t * 39), saut = 40 * Math.sin(cl((t - .2) / .4) * Math.PI);
      bas.innerHTML = fond(VIOLET, t, 760, 780) + O(790, 1300, 95, 13, '#4d2496', 0);
      c.set({ x: 790, y: 1300, s: .6, t, dir: -1, face: 'choc', regard: [.5, -.9], bras: [45, 45], saut: saut * .8 });
      poser(y, 350, 770 - saut, 1.75, t, { v: 'choc', look: [.9, .1], hd: 3 * Math.sin(t * 9), sueur: 1, main: [305 + tx * .4, 1090 - saut], fmain: [755 + tx, 900 + ty - saut], devant: true, blink: 0 });
      haut.innerHTML = G(C.billet20(0, 0, 2.5 * z, 7 + 5 * Math.sin(t * 41)), 778 + tx, 785 + ty - saut);
    };
  });
  plan('s1', 'L1', 'L2', ({ bas, pers, haut }) => {
    const y = new C.Yanis(pers, true), vol = q => [610 + 250 * q + 34 * Math.sin(q * 12), 1010 - 560 * q + 30 * Math.cos(q * 14)];
    return (t, u) => {
      const sec = u < .75 ? Math.sin(u * 30) : 0, dy = 16 * sec, k = cl((u - .05) / 1.3), [mx, my] = vol(k);
      bas.innerHTML = fond(VIOLET, t);
      poser(y, 480, 730, 1.7, t, { v: 'triste', look: [.2 + .8 * k, .7 - 1.3 * k], hd: 5 * Math.sin(u * 3), main: [325, 1120 + dy * 1.7], fmain: [635, 1120 + dy * 1.7], devant: true, blink: 0, objet: C.portefeuille(0, -22 + dy, .92, 7 * sec) });
      let tr = ''; for (let i = 1; i < 9; i++) { const q = k - i * .05; if (q > 0) { const [a, b] = vol(q); tr += O(a, b, 7, 7, '#fff', 0); } }
      haut.innerHTML = tr + C.mouche(mx, my, 1.9, t) + bruit(t, T('L1') + .45, T('L2'), 'BZZZ', 835, 1190, 76, 8, '#fff', '#ffd23f');
    };
  });
  const kebabBulle = (x, y, r, t, petits) => C.bulle(x, y, r, '#fff', petits) + C.kebab(x, y + r * .17, r / 235, 4 * Math.sin(t * 3), t);
  const ordiBulle = (x, y, r, t) => C.bulle(x, y, r) + halo(x, y, r * .95, '#ffd23f', .9) + C.ordi(x, y - r * .1, r / 275, 3 * Math.sin(t * 3)) + etincelle(x + r * .72, y - r * .56, r * .19 * (1 + .3 * Math.sin(t * 9)), '#ff9d1e') + etincelle(x - r * .74, y - r * .5, r * .15 * (1 + .3 * Math.cos(t * 9)), '#ff9d1e');
  plan('s1', 'L2', 'L3', ({ bas, pers, haut }) => {
    const y = new C.Yanis(pers, true);
    return (t, u) => {
      const g = u > .25 ? 5 * Math.sin(t * 34) : 0;
      bas.innerHTML = fond(ROSE, t, 330, 640) + kebabBulle(325, 620, 230, t, [[548, 850, 24]]);
      poser(y, 755, 790, 1.4, t, { v: 'riant', look: [-1, -.3], bave: 1, hd: -4, tor: -3 + 2 * Math.sin(t * 6), main: [710 + g, 1050], fmain: [800 + g, 1068], devant: true });
      haut.innerHTML = bruit(t, T('L2') + .22, T('L3'), 'GROUIK !', 305, 1120, 90, -7);
    };
  });
  plan('s1', 'L3', 's1e', ({ bas, pers }) => {
    const y = new C.Yanis(pers, true);
    return (t, u) => {
      const q = Math.sin(u * 7.5 + 1.2), k = .6 + .4 * ressort(u / .35);
      bas.innerHTML = fond(ROSE, t, 540, 900) + kebabBulle(290, 580, 195 * (1 - .06 * q), t, [[415, 812, 20]]) + G(ordiBulle(0, 0, 200 * (1 + .06 * q), t), 785, 580, k) + O(660, 815, 20, 17, '#fff', 8);
      poser(y, 540, 1025, 1.22, t, { v: 'gene', look: [q * 1.1, -.8], hd: 12 * q, sueur: 1, nua: 62 - 22 * q, nfa: 62, fua: 62 + 22 * q, ffa: 62, hand: 'open', fhand: 'open' });
    };
  });

  // ---------------------------------------------------------------- s2 : il achète
  plan('s2', 's2', 'L5', ({ bas, pers, haut }) => {
    const y = new C.Yanis(pers, true), A = T('L4');
    return t => {
      const k = io((t - A - .12) / .55), ox = 690, oy = 770, s = 1.3, fy = oy + 40 * s, by = lerp(1040, fy - 130, k), gl = t > A + .6 ? .07 * Math.sin((t - A - .6) * 30) * Math.exp(-(t - A - .6) * 5) : 0;
      bas.innerHTML = fond(NUIT, t, ox, oy) + halo(ox, oy, 430, '#8fd8ff', .8);
      poser(y, 265, 720, 1.4, t, { v: 'fige', look: [1, .2], hd: -3, main: [225, 985], fmain: [312, 1005], devant: true, blink: 0 });
      haut.innerHTML = G(C.ordi(0, 0, s, 0, { fente: true }), ox, oy, [1 + gl, 1 - gl]) + (k < 1 ? `<clipPath id="fenteS2"><rect x="0" y="${n(fy)}" width="1080" height="900"/></clipPath><g clip-path="url(#fenteS2)">` + C.billet20(ox, by, 1.75, 90 + 4 * Math.sin(t * 40) * (1 - k)) + '</g>' : '')
        + bruit(t, A + .42, T('L5'), 'SLURP !', 690, 1175, 105, -6, '#ff5f8f');
    };
  });
  plan('s2', 'L5', 's2e', ({ bas, pers, haut }) => {
    const y = new C.Yanis(pers, true), txt = 'Rends-moi riche.', ARIAL = 'font-family="Arial, Helvetica, sans-serif" font-weight="700" dominant-baseline="central"';
    return (t, u) => {
      const nb = Math.floor(cl((u - .1) / 1.15) * txt.length), cur = u % .5 < .28 || nb < txt.length;
      bas.innerHTML = fond(NUIT, t, 540, 1100) + halo(540, 1130, 480, '#9fe4ff', .9);
      poser(y, 540, 1075, 2, t, { v: 'joie', nua: 14, fua: 14 });
      haut.innerHTML = B(-300, 1312, 1680, 1000, '#16215e', 9) + B(70, 350, 940, 740, '#454a58', 10, 34) + B(104, 384, 872, 672, '#fff6e6', 6, 16) + B(104, 384, 872, 110, '#e9dcc3', 6, 16)
        + `<text x="540" y="442" text-anchor="middle" ${ARIAL} font-size="62" fill="#2b2f3a">Claude</text>` + C.P('M176,570 H904 Q936,570 936,602 V800 Q936,832 904,832 H870 L900,894 L800,832 H176 Q144,832 144,800 V602 Q144,570 176,570 Z', '#5a8ff0', 8)
        + `<text x="186" y="704" ${ARIAL} font-size="88" fill="#fff">${txt.slice(0, nb)}${cur ? '<tspan fill="#ffd23f">|</tspan>' : ''}</text>` + B(144, 940, 792, 76, '#fff', 6, 38) + O(894, 978, 26, 26, '#ff9d1e', 6) + L('M894,990 V966 M884,976 L894,966 L904,976', '#fff', 6);
    };
  }, .04);

  // ---------------------------------------------------------------- s3 : le jeu
  const jeu = nuages => B(-300, -300, 1680, 2520, '#7fd4ff', 0) + (nuages ? nuage(170, 470, 100, '#fff', 0) + nuage(880, 560, 90, '#fff', 0) : '') + B(-300, 1190, 1680, 1200, '#5fcf62', 0) + L('M-300,1190 H1400', OL, 9);
  plan('s3', 's3', 'L7', ({ bas, pers, haut }, A) => {
    const tel = new C.Tel(pers);
    return (t, u) => {
      const k = .82 + .18 * ressort(u / .4), e = out(u / .75); bas.innerHTML = fond(VIOLET, t);
      tel.set({ x: 540, y: 830, s: 1.88 * k, r: 2.5 * Math.sin(t * 2.4), t, canard: { face: u < 1.1 ? 'fier' : 'malin', bras: [lerp(12, 40, out(u / .4)), lerp(20, 150, out((u - .3) / .4))], penche: -5 + 2 * Math.sin(t * 4), regard: [0, 0] } });
      let p = ''; if (u < .75) for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28; p += nuage(540 + Math.cos(a) * (270 + 260 * e), 840 + Math.sin(a) * (360 + 90 * e), 120 * (1 - e) + 10, '#fff', 8, 1.4 - e * 1.2); }
      haut.innerHTML = p + bruit(t, A + .12, A + 1.25, 'POUF !', 315, 490, 108, -9, '#ff9d1e');
    };
  });
  plan('s3', 'L7', 'L8', ({ bas, pers, haut }) => {
    const c = new Canard(pers);
    return (t, u) => {
      bas.innerHTML = jeu(false); c.set({ x: 520, y: 1800, s: 2.55, t: 1, face: 'jaloux', bras: [6, 6], regard: [-.15, 0] });
      haut.innerHTML = C.P('M-300,1345 Q540,1305 1380,1345 V2300 H-300 Z', '#4dbb55', 9) + [0, 1].map(i => u > .15 + i * .3 ? mot('cri…', 205 + i * 665, 450 + i * 70, 118, '#fff', i ? 8 : -8) : '').join('');
    };
  }, .12);
  plan('s3', 'L8', 's3e', ({ bas, pers, haut }, A) => {
    const c = new Canard(pers);
    return (t, u) => {
      const k = cl((u - .1) / .5), air = Math.sin(k * Math.PI), sq = u < .1 ? 1 - 2.2 * u : k < 1 ? 1 + .08 * air : 1 - .24 * Math.exp(-(u - .6) * 9) * Math.cos((u - .6) * 26);
      bas.innerHTML = jeu(false) + nuage(150, 470, 90, '#fff', 0) + O(430, 1272, 180 - 70 * air, 24 - 8 * air, '#3fa84a', 0) + C.souche(880, 1275, 2);
      c.set({ x: 430, y: 1272, s: 1.3, t: 1, face: 'jaloux', saut: 140 * air, sq, bras: [10 + 50 * air, 10 + 50 * air] });
      haut.innerHTML = bruit(t, A + .1, T('s3e'), 'BOING !', 790, 480, 80, 8, '#ff9d1e');
    };
  }, 0);

  // ---------------------------------------------------------------- s4 : un seul joueur
  plan('s4', 's4', 'L10', ({ bas, pers }) => {
    const y = new C.Yanis(pers);
    return (t, u) => {
      let li = ''; for (let i = 0; i < 2; i++) li += L(`M190,${778 + i * 76} H890`, '#33406e', 20, 'stroke-dasharray="2 46"');
      bas.innerHTML = fond(NUIT, t, 540, 600) + L('M250,880 V1300 M830,880 V1300', OL, 44) + L('M250,880 V1300 M830,880 V1300', '#7d88a8', 26) + B(-200, 1290, 1500, 900, '#16215e', 9) + B(100, 340, 880, 580, '#8d99bd', 10, 30) + B(136, 376, 808, 508, '#141a38', 7, 16)
        + G(mot('1 JOUEUR', 0, 0, 200, '#ffd23f', 0, 14, 'Anton'), 540, 560, 1 + .05 * Math.max(0, Math.sin(u * 7))) + li;
      poser(y, 540, 927, .82, t, { v: 'triste', look: [.1, -1], hd: 5 * Math.sin(t * 2.2), nua: 12, nfa: 8, fua: 12, ffa: 8, fft: u % .4 < .2 ? -16 : 0, blink: u > 1.2 && u < 1.3 ? 1 : 0 });
    };
  });
  plan('s4', 'L10', 's4e', ({ bas, pers, haut }, A) => {
    const m = new C.Mere(pers, true), tel = new C.Tel(E('g', {}, pers));
    return (t, u) => {
      const tap = Math.abs(Math.sin(u * 16)), fx = 345 + 24 * tap, fy = 1035 + 22 * tap;
      bas.innerHTML = fond(ROSE, t, 640, 760);
      poser(m, 655, 800, 1.95, t, { v: 'ruse', look: [-.5, .15], hd: -5 + 2 * tap, main: [280, 1180], fmain: [fx + 128, fy + 112], devant: true, blink: 0 });
      tel.set({ x: 290, y: 1010, s: .95, r: -8, t, obstacle: false, canard: { x: 0, s: .52, saut: 60 * (1 - tap) } });
      haut.innerHTML = C.doigt(fx, fy, 1.5, -50) + bruit(t, A + .15, T('s4e'), 'TAP TAP !', 320, 470, 84, -8);
    };
  });

  // ---------------------------------------------------------------- s5 : la foule
  plan('s5', 's5', 'L12', ({ bas, pers, haut }) => {
    const CO = ['#ff9d1e', '#35b89a', '#e8343d', '#ffcf24', '#9a5be0'], PE = ['#ffd3b0', '#8a5a3c', '#c98a5e', '#f3c19b', '#5e3a26'];
    const R = [[375, 760, .66], [705, 760, .66], [205, 1070, .78], [540, 1085, .82], [875, 1070, .78]].map((p, i) => { const g = E('g', {}, pers); return { p, i, bras: E('g', {}, g), tel: new C.Tel(g), main: E('g', {}, g) }; });
    return (t, u) => {
      const j = Math.abs(Math.sin(u * 6.5)); bas.innerHTML = fond(VERT, t, 540, 420);
      for (const { p: [x, y, s], i, bras, tel, main } of R) {
        const yy = y - 14 * j, bout = yy + 250 * s;
        bras.innerHTML = L(`M${x},${n(bout + 30)} V2000`, OL, 130 * s) + L(`M${x},${n(bout + 30)} V2000`, CO[i], 112 * s);
        tel.set({ x, y: yy, s, r: i % 2 ? 3 : -3, t, obstacle: false, canard: { x: 0, s: .52, saut: 95 * j, face: 'rire', bras: [20 + 60 * j, 20 + 60 * j] } });
        main.innerHTML = G(C.P('M-104,-24 C-104,-60 -160,-150 -176,-132 C-190,-110 -166,-10 -120,50 H120 C160,10 176,-40 172,-78 C168,-100 146,-96 142,-74 L128,-26 Z', PE[i], 8) + L('M-60,-22 V8 M0,-22 V8 M60,-22 V8', '#00000055', 6), x, bout, s);
      }
      haut.innerHTML = B(-300, 1325, 1680, 1000, '#157a45', 9) + G(mot('1 000', 0, 0, 260, '#ffd23f', 0, 34), 540, 450, .8 + .2 * ressort(u / .35) + .03 * j, -3);
    };
  });
  plan('s5', 'L12', 's5e', ({ bas, pers, haut }) => {
    const D = [-193, -152, -111, -69, -28, 13].map(a => { const g = E('g', {}, pers); return [a, g, new Canard(g)]; });
    return (t, u) => {
      const R = 232 + 6 * Math.sin(t * 9), X = 540, Y = 790;
      bas.innerHTML = fond(['#3a1f8f', '#5230b5'], t, X, Y);
      D.forEach(([a, g, c], i) => { g.setAttribute('transform', `translate(${X},${Y}) rotate(${n(a + 90 + 5 * Math.sin(t * 2))})`); c.set({ x: 0, y: -R + 6, s: .33, t: t + i, face: 'rire', saut: 50 * Math.abs(Math.sin(u * 6.5 + i * 1.3)), bras: [120, 120], dir: i % 2 ? 1 : -1 }); });
      haut.innerHTML = C.terre(X, Y, R, t) + G(boum('1 000 000', 138, '#ff9d1e', '#fff'), 540, 1135, (.6 + .4 * ressort(u / .4)) * (1 + .025 * Math.sin(t * 18)), -4);
    };
  });

  // ---------------------------------------------------------------- s6 : millionnaire
  const pluie = (t, nb, graine, s0) => { let r = ''; for (let i = 0; i < nb; i++) { const v = 520 + 420 * h(i + graine), y = ((h(i * 3 + graine) * 2100 + t * v) % 2100) - 100, x = 30 + 1020 * h(i * 7 + graine); r += C.billet(x + 40 * Math.sin(t * 3 + i), y, s0 * (.9 + .3 * h(i)), 40 * Math.sin(t * 3 + i * 2), .35 + .65 * Math.abs(Math.cos(t * 4 + i))); } return r; };
  plan('s6', 's6', 'L14', ({ bas, pers }) => {
    const c = new Canard(pers), y = new C.Yanis(pers);
    return (t, u) => {
      const j = Math.abs(Math.sin(u * 6 + .9)), j2 = Math.abs(Math.sin(u * 6 + 2.2));
      bas.innerHTML = fond(VERT, t) + pluie(t, 12, 2, 1.15) + B(-300, 1275, 1680, 1000, '#178a4c', 9);
      c.set({ x: 800, y: 1310, s: .92, t, face: 'rire', saut: 150 * j2, bras: [150, 150], dir: -1 });
      poser(y, 365, 722 - 110 * j, 1.26, t, { v: 'joie', lun: 1, open: 1, hd: 6 * Math.sin(u * 12), nua: 142 + 14 * j, nfa: 12, fua: 142 + 14 * j, ffa: 12, nth: 14 * j, nsh: -30 * j, fth: 14 * j, fsh: -30 * j });
    };
  });
  plan('s6', 'L14', 's6e', ({ bas, pers, haut }, A) => {
    const y = new C.Yanis(pers, true);
    return (t, u) => {
      const g = u > .2 ? Math.sin(t * 38) : 0;
      bas.innerHTML = fond(CIEL, t, 540, 1000);
      poser(y, 540 + 3 * g, 690, 1.65, t, { v: 'pleure', lun: 2, larme: 1, hd: 4 * Math.sin(u * 3), main: [490 + 5 * g, 1005], fmain: [590 + 5 * g, 1025], devant: true, hand: 'open', fhand: 'open' });
      haut.innerHTML = (u > .2 ? L('M255,960 q-34,60 0,120 M210,930 q-50,90 0,180 M825,960 q34,60 0,120 M870,930 q50,90 0,180', '#fff', 13, `opacity="${t % .2 < .1 ? 1 : .45}"`) : '') + bruit(t, A + .25, T('s6e'), 'GROUIIIK !', 540, 1190, 90, -4);
    };
  });

  // ---------------------------------------------------------------- s7 : le billet de 500
  plan('s7', 's7', 'L16', ({ bas, pers, haut }) => {
    const y = new C.Yanis(pers, true);
    return (t, u) => {
      const x = lerp(775, 710, out((u - .1) / .7));
      bas.innerHTML = fond(ROSE, t, x, 830) + halo(x, 830, 470, '#fff0a0', 1);
      poser(y, 255, 790, 1.3, t, { v: 'riant', lun: 2, look: [1, .3], bave: 1, tor: 0, hd: 6, main: [160, 1110], fmain: [350, 1110], devant: true });
      haut.innerHTML = C.comptoir(1130) + C.kebab(x, 825, 1.75, 5 * Math.sin(u * 14) * Math.exp(-u * 2), t, { look: [-.8, 0], v: 'riant' }) + [[-215, -250, 44], [225, -230, 54], [225, 110, 38]].map(([a, b, r], i) => etincelle(x + a, 830 + b, r * (.7 + .4 * Math.sin(t * 8 + i * 2)), '#fff')).join('');
    };
  });
  plan('s7', 'L16', 'L17', ({ bas, pers, haut }, A) => {
    const y = new C.Yanis(pers, true);
    return (t, u) => {
      const k = cl((u - .3) / .28), e = k * k, bx = lerp(765, 640, e), by = lerp(850, 1085, e), im = u > .58 ? Math.exp(-(u - .58) * 7) * Math.sin((u - .58) * 40) : 0, br = Math.max(0, Math.sin(u * 4 - 1));
      bas.innerHTML = fond(CIEL, t, 480, 740);
      poser(y, 400, 710, 1.5, t, { v: 'star', lun: 1, hd: -9 + 3 * Math.sin(u * 5), main: u > .75 ? [170, 800, -1] : [235, 1070], fmain: [bx + 30, by - 95], devant: true, hand: 'open' });
      haut.innerHTML = etincelle(480, 670, 64 * br, '#fff') + G(C.comptoir(1130), 0, 10 * im) + C.billet500(bx - 20, by, 3.1, lerp(-14, -4, e) + 3 * im) + bruit(t, A + .58, T('L17'), 'CLAC !', 775, 500, 88, 8, '#ff5f8f');
    };
  });
  plan('s7', 'L17', 's7e', ({ bas, pers, haut }) => {
    const v = new C.Vendeur(pers, true);
    return (t, u) => {
      const r = 5 * Math.sin(u * 7);
      bas.innerHTML = fond(JAUNE, t, 640, 700);
      poser(v, 650, 720, 1.85, t, { v: 'moue', look: [-.5, .1], paup: .46, leve: out((u - .2) / .25), hd: -4, main: [250, 885, -1], fua: 10, ffa: 6, blink: 0 });
      haut.innerHTML = C.doigt(262, 742, 1.4, 10, '#f0b98f') + C.billet500(228, 665, 2, -8 + r) + C.doigt(212, 752, 1.4, -12, '#f0b98f') + C.flaque(270, 1240, .95, t);
    };
  });

  // ---------------------------------------------------------------- s8 : et toi ?
  plan('s8', 's8', 's8e', ({ bas, pers, haut }) => {
    const c = new Canard(pers);
    return (t, u) => {
      const q = Math.sin(u * 4.2), X = 540, Y = 1295, s = 1.4, ag = 98 + 30 * q, ad = 98 - 30 * q, g = C.aile(X, Y, s, 1, ag, -1), d = C.aile(X, Y, s, 1, ad, 1);
      bas.innerHTML = fond(VIOLET, t, X, 800);
      c.set({ x: X, y: Y, s, t, face: 'malin', bras: [ag, ad], regard: [-.12, 0] });
      haut.innerHTML = C.kebab(g[0] - 14, g[1] - 135, .86, -4 * q, t) + C.ordi(d[0] + 2, d[1] - 108, .6, 4 * q);
    };
  });
};

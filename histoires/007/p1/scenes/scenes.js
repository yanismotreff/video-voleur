// « Des parapluies au désert ?! » : une image par phrase. Tout dépend seulement du temps.
window.buildEpisode = (world, S) => {
  const { E, scene, T, ups } = S, { n, cl, lerp, out, io, ressort, h, P, L, O, B, G, mot, boum, etincelle, aile } = C;
  // un plan : construit ses calques une fois, puis les redessine entre a et b. u = secondes depuis le début du plan
  const secousses = [['L0+.35', .3, 14], ['L6+.05', .35, 16], ['L13+.02', .4, 20]];   // dans le plan : le fond déborde, donc aucun bord noir
  const plan = (sc, a, b, build, zoom = true) => {
    const g = E('g', {}, sc.cam), A = T(a), Z = T(b), calque = () => { const e = E('g', {}, g); return s => { e.innerHTML = s; }; }, maj = build(g, calque);
    ups.push(t => {
      const on = t >= A && t < Z; g.style.display = on ? '' : 'none'; if (!on) return;
      const u = t - A, k = zoom ? 1 + .08 * (1 - out(u / .22)) : 1;
      let dx = 0, dy = 0; for (const [q, dur, amp] of secousses) { const p = (t - T(q)) / dur; if (p >= 0 && p < 1) { dx += amp * (1 - p) * Math.sin(p * 61); dy += amp * (1 - p) * Math.cos(p * 47); } }
      g.setAttribute('transform', `translate(${n(540 + dx)},${n(860 + dy)}) scale(${k.toFixed(4)}) translate(-540,-860)`); maj(u, t);
    });
  };
  const bruit = (txt, x, y, taille, u, a, r = -6, f = '#ffd23f', c = '#fff') => u < a ? '' : G(boum(txt, taille, f, c), x, y, Math.max(.01, ressort((u - a) / .3)), r);
  const s = ['s1', 's2', 's3', 's4', 's5', 's6', 's7'].map(i => scene(world, i, 'cut'));

  // ------------------------------------------------ s1
  plan(s[0], 0, 'L1', (g, calque) => {
    const f = calque(), H = new C.Hector(g), d = calque(), c = new Canard(g);
    return (u, t) => {
      f(C.desert(t, { sun: [172, 438, 82] }));
      const saut = 30 * Math.abs(Math.sin(t * 5.2)), o = ressort((t - .55) / .3);
      H.set({ turn: 1, tor: 4 * Math.sin(t * 5.2), v: 'joie', open: .6, main: [296, 615 - saut], fmain: [770, 620 - saut], hand: 'open', fhand: 'open' }, 530, 1300 - saut, 1, 1.22, t);
      let p = ''; for (let i = 0; i < 5; i++) p += G(C.parapluieFerme(0, 440, 1), (i - 2) * 30, -200 - 16 * Math.abs(Math.sin(t * 5.2 + i)), .7, 180 + (i - 2) * 9);
      let table = ''; for (const x of [170, 590]) table += B(x, 1060, 40, 235, '#b8733a', 8);
      table += B(110, 1020, 560, 54, '#e0a45c', 9, 8) + C.planche(390, 1172, 470, 130, -2, mot('PARAPLUIES', 0, 4, 98, '#fff', 0, 14));
      d(table + C.tonneau(800, 1296, 1, p) + (t >= .55 ? C.parapluie(800, 1040, .1 + .72 * o, 5 + 4 * Math.sin(t * 6), cl(o)) : '') + (t < 1.9 ? bruit('POUF !', 815, 1175, 62, t, .6, 6) : ''));
      c.set({ x: 245, y: 1024, s: .64, t, face: 'jaloux', regard: [.9, -.4], saut: 14 * Math.abs(Math.sin(t * 5.2)) });   // le canard, consterné, sur la table
    };
  }, false);
  plan(s[0], 'L1', 's1e', (g, calque) => {
    const f = calque(), H = new C.Hector(g), d = calque();
    return (u, t) => {
      const ha = 14 * Math.abs(Math.sin(t * 13));
      f(C.desert(t, { sol: 1180, sun: [560, 522 - ha, 124], v: 'ricane', look: [-.2, 1] }) + bruit('HA HA !', 222, 400, 64, u, .25, -10, '#ff7a3d'));
      H.set({ turn: 1, hd: -6, v: u < .7 ? 'content' : 'gene', look: [.5, -1], sueur: 1, main: [250, 1420], fmain: [850, 1020 + 6 * Math.sin(t * 6), 1], fhand: 'open' }, 500, 965 + H.H * 1.4, 1, 1.4, t);
      d(C.dune(1310));   // sable devant : rien derrière les sous-titres
    };
  });

  // ------------------------------------------------ s2
  plan(s[1], 's2', 'L3', (g, calque) => {
    const f = calque(), H = new C.Hector(g), d = calque();
    return (u, t) => {
      f(C.desert(t, { sun: null, sol: 1130 }));
      const k = ressort((u + .12) / .3), poche = c => G(P(`M${c * 14},-20 L${c * 62},-22 Q${n(c * (100 + 20 * k))},${n(20 + 40 * k)} ${c * 74},${n(34 + 44 * k)} Q${c * 46},${n(40 + 34 * k)} ${c * 14},-20 Z`, '#fff', 7) + L(`M${c * 40},4 L${c * 62},${n(30 + 30 * k)}`, '#c8cede', 5), 0, 6);
      H.set({ turn: 1, nth: 9, fth: 9, nsh: -4, fsh: -4, hd: 6, v: 'gene', look: [.6, 1], main: [436, 1052], fmain: [644, 1052], objet: poche(-1) + poche(1) }, 540, 1285, 1, 1.18, t);
      const q = cl((u - .1) / .5), y = lerp(1010, 1222, q * q), rb = u > .6 ? 60 * Math.abs(Math.sin(Math.min(u - .6, .6) / .3 * Math.PI)) * Math.max(0, 1 - (u - .6) / .6) : 0;
      d((u > .6 ? O(820, 1288, 84, 14, '#c9742a', 0) : '') + C.piece(lerp(740, 820, cl(u / .6)), y - rb, 66, u < .6 ? Math.max(.25, Math.abs(Math.cos(u * 11))) : 1, 10) + bruit('CLING !', 832, 660, 70, u, .6, 8));
    };
  });
  plan(s[1], 'L3', 'L4', (g, calque) => {
    const f = calque(), H = new C.Hector(g), d = calque();
    return (u, t) => {
      f(C.fond('#ffc078') + C.rayons(540, 800, '#ffd9a3', 16, t, .9) + C.dune(1180));
      const b = 12 * Math.sin(t * 7), A = [212, 760 - b], Z = [868, 800 + b];
      H.set({ turn: 1, v: 'fier', hd: -4, tache: 1, look: [-.5, -.1], main: [A[0], A[1], 1], fmain: [Z[0], Z[1], 1] }, 540, 780 + H.H * 1.62, 1, 1.62, t);
      d(C.pot(A[0], A[1], 1.5, 3 * Math.sin(t * 6)) + C.poing(A[0], A[1] - 18, 1.5) + C.pinceau(Z[0], Z[1], 1.5, 10 + 8 * Math.sin(t * 7)) + C.poing(Z[0], Z[1], 1.5) + C.dune(1294));
    };
  });
  plan(s[1], 'L4', 's2e', (g, calque) => {
    const f = calque(), H = new C.Hector(g), d = calque();
    return (u, t) => {
      f(C.fond('#ffc078') + C.rayons(540, 900, '#ffd9a3', 16, t, .9) + C.dune(1180));
      const b = 9 * Math.abs(Math.sin(t * 9));
      H.set({ turn: 1, v: 'joie', open: .5, tache: 1, look: [0, .8], main: [226, 715 - b, 1], fmain: [854, 715 - b, 1] }, 540, 515 + H.H * 1.22, 1, 1.22, t);
      const coul = (x, y, l) => L(`M${x},${y} v${n(l * cl(u / .9))}`, '#17111b', 11), noir = (txt, x, y, sz, r) => `<text transform="translate(${x},${y}) rotate(${r})" text-anchor="middle" dominant-baseline="central" font-family="Bangers" font-size="${sz}" fill="#17111b">${txt}</text>`;
      d(C.planche(540, 990, 850, 470, -2, noir('OMBRE', -20, -122, 190, -3) + noir('À VENDRE', 10, 112, 184, 2) + coul(128, -60, 40) + coul(262, 172, 34) + coul(-112, 172, 30))
        + C.doigt(226, 815 - b, 1.25, 176) + G(C.doigt(0, 0, 1.25, 176), 854, 815 - b, [-1, 1]));
    };
  });

  // ------------------------------------------------ s3
  plan(s[2], 's3', 's3e', (g, calque) => {
    const f = calque(), c = new Canard(g), d = calque();
    return (u, t) => {
      const x = 570, y = 1290, k = .98, b = 112 + 2 * Math.sin(t * 5), m = aile(x, y, k, 1, b, -1), tend = ressort((u - .25) / .35), px = 10 * tend;
      f(C.desert(t, { sun: null, sol: 1130 }) + O(540, 1284, 420, 30, '#c9742a', 0) + C.parapluie(m[0], m[1], 1.6, 14 + 2 * Math.sin(t * 3)));
      c.set({ x, y, s: k, t, face: 'neutre', bras: [b, 14], regard: [.3, 0], penche: 3 * tend });
      d(C.billet10(x + 226 + px, y - 246 + 8 * tend, 1.5, 6 + 5 * Math.sin(t * 8)));
    };
  });

  // ------------------------------------------------ s4
  plan(s[3], 's4', 'L7', (g, calque) => {
    const f = calque(), H = new C.Hector(g), d = calque();
    return (u, t) => {
      f(C.desert(t, { sun: null, sol: 1130 }));
      const dx = 230 * (1 - out((u + .12) / .4)), saut = 90 * Math.sin(Math.PI * cl(u / .5)), tr = u < .9 ? 4 * Math.sin(t * 60) : 0;
      H.set({ turn: .9, tor: -10, v: 'choc', open: 1, look: [1, 0], main: [88, 800 - saut], fmain: [292, 815 - saut], hand: 'open', fhand: 'open', nth: 18, fth: 14, nsh: -20, fsh: -20 }, 215 + tr, 1272 - saut, 1, .92, t);
      d(G(C.cou('M-50,40 C-130,120 -150,260 -150,560', 150) + C.teteChameau(0, 0, 1, 4 * Math.sin(t * 4), { blink: [.35, .6, .85].some(a => u > a && u < a + .12), look: [.5, .2] }), 738 + dx, 800, [-2, 2])
        + (u > .35 ? etincelle(930, 430, 46) + etincelle(540, 480, 34) : '') + C.dune(1312));
    };
  });
  plan(s[3], 'L7', 'L8', (g, calque) => {
    const f = calque(), H = new C.Hector(g), d = calque();
    return (u, t) => {
      f(C.desert(t, { sun: null, sol: 1130 }));
      const q = ressort((u + .05) / .3), b = 10 * Math.sin(t * 8), x = 470, y = 1010 + b;
      H.set({ turn: .9, hd: 24 * q, v: 'moue', look: [1, -.1], main: [150, 1010], fmain: [300, 1010] }, 215, 1272, 1, .92, t);
      d(G(mot('?', 0, 0, 210, '#ffd23f', 12), 330, 440, Math.max(.01, q)) + G(C.cou('M-50,40 C-130,120 -150,260 -150,960', 150), 840, 760, [-1.4, 1.4]) + C.parapluieFerme(x - 24, y - 10, 1, -9) + C.parapluieFerme(x + 24, y - 10, 1, 5)
        + C.cou(`M1180,1210 Q700,1270 ${x + 40},${n(y + 60)}`, 84) + C.sabot(x, y + 24, 1.5, -24) + C.teteChameau(840, 720, [-1.38, 1.38], 3 * Math.sin(t * 4), { lid: .5, look: [.6, .2], blink: u > .75 && u < .87 }) + C.dune(1312));
    };
  });
  plan(s[3], 'L8', 's4e', (g, calque) => {
    const f = calque();
    return (u, t) => {
      const k = 1.25, x = 440, y = 1285, b = 10 * Math.abs(Math.sin(t * 7)), o = .55 + .45 * ressort((u + .1) / .3), m = (bx, r) => C.parapluie(x + bx * k, y - b - 400 * k, .66, r + 3 * Math.sin(t * 5), o);
      f(C.desert(t, { sun: null, sol: 1130 }) + O(x, 1284, 380, 24, '#c9742a', 0) + m(-122, -13) + m(70, -1) + C.chameau(x, y - b, k, { t, lid: .45, blink: u > .5 && u < .62 }));
    };
  });

  // ------------------------------------------------ s5
  plan(s[4], 's5', 'L10', (g, calque) => {
    const f = calque();
    return (u, t) => {
      let q = ''; const N = 13;
      for (let i = N - 1; i >= 0; i--) {   // du fond vers l'avant, 3 chameaux par virage
        const r = Math.pow(.85, i), k = .5 * r, z = (i + .3) / 3, tri = Math.abs((z % 2) - 1), sens = (z % 2) < 1 ? 1 : -1;
        q += C.chameau(520 + (tri * 2 - 1) * 290 * Math.pow(.93, i), 470 + 815 * r - 30 * k * Math.abs(Math.sin(t * 9 + i)), [k * sens, k], { t: t + i * .37, pas: 1, lid: .4 });
      }
      f(C.fond('#ffc078') + C.dune(570) + q);
    };
  });
  plan(s[4], 'L10', 'L11', (g, calque) => {
    const f = calque(); E('rect', { x: 0, y: 0, width: 1080, height: 990 }, E('clipPath', { id: 'tonneauclip' }, g));
    const w = E('g', {}, E('g', { 'clip-path': 'url(#tonneauclip)' }, g)), H = new C.Hector(w), d = calque();
    return (u, t) => {
      f(C.desert(t, { sun: null, sol: 1130 }) + O(540, 1290, 330, 28, '#c9742a', 0) + G(C.tonneauFond, 540, 1290, 1.45));
      const a = 26 * Math.sin(t * 15); w.setAttribute('transform', `translate(540,${n(872 + 8 * Math.sin(t * 15))}) rotate(${n(180 + 4 * Math.sin(t * 7))})`);
      C.poser(H, { turn: 1, nth: 14 + a, fth: 14 - a, nsh: -18 - a * .6, fsh: -18 + a * .6, nua: 170, fua: 170 }, 0, 0, 1, 1.5, t);
      let b = ''; for (let i = 0; i < 9; i++) { const q = i / 9 * 6.2832 + t * 1.3; b += C.billet(540 + Math.cos(q) * (350 + 50 * h(i)), 740 + Math.sin(q) * 340, 1.15 + .3 * h(i + 5), 40 * Math.sin(t * 4 + i), .55 + .45 * Math.abs(Math.cos(t * 5 + i))); }
      d(b + G(C.tonneauAvant, 540, 1290, 1.45));
    };
  });
  plan(s[4], 'L11', 's5e', (g, calque) => {
    const f = calque(), H = new C.Hector(g);
    let tas = ''; for (let r = 0; r < 12; r++) for (let i = 0; i < 11; i++) { const x = -20 + i * 112 + (r % 2) * 50, y = 400 + r * 82; if (y > 520 - 130 * Math.sin(cl((x + 20) / 1120) * Math.PI)) tas += C.billet(x + 20 * h(r * 11 + i), y, 1.1, (h(r * 13 + i * 3) - .5) * 70); }
    const mont = P('M-160,600 Q540,220 1240,600 V2100 H-160 Z', '#5dbb77', 8), bas = P('M-160,1330 Q540,1290 1240,1330 V2100 H-160 Z', '#5dbb77', 8);
    return (u, t) => {
      const k = .5 - .5 * Math.cos(t * 8), sec = (x, y, r, a, b) => { const p = q => `${n(x + r * Math.sin(q * Math.PI / 180))},${n(y + r * Math.cos(q * Math.PI / 180))}`; return P(`M${x},${y} L${p(a)} A${r},${r} 0 0 0 ${p(b)} Z`, '#e4fbe6', 7); };
      f(C.fond('#ffc078') + C.rayons(540, 560, '#ffd9a3', 16, t, .9) + mont + `<clipPath id="tasclip"><path d="M-160,600 Q540,220 1240,600 V2100 H-160 Z"/></clipPath><g clip-path="url(#tasclip)" opacity=".4">${tas}</g>` + bas + sec(590, 800, 290, 55, 140) + sec(490, 800, 290, -140, -55) + sec(560, 960, 330, 4, 48) + sec(520, 960, 330, -48, -4));
      const a = lerp(62, 132, k), j = lerp(8, 38, k);
      C.poser(H, { turn: 1, tor: 0, v: 'joie', open: .8, nua: a, fua: a, nfa: 4, ffa: 4, nth: j, fth: j, nsh: 0, fsh: 0, hand: 'open', fhand: 'open' }, 540, 985, 1, 1.12, t);
    };
  });

  // ------------------------------------------------ s6 : le transat, au sec puis sous la pluie
  const transat = mouille => (g, calque) => {
    const f = calque(), H = new C.Hector(g), d = calque();
    return (u, t) => {
      const X = 480, Y = 1040, bois = q => L(q, C.OL, 34) + L(q, '#c98344', 19), toile = `M${X - 236},${Y - 330} Q${X - 90},${Y - 60} ${X - 10},${Y + 66} Q${X + 120},${Y + 92} ${X + 330},${Y + 30}`;
      f(C.plage(mouille) + (mouille ? O(480, 1288, 440, 34, '#8fd0f0', 7) : O(500, 1288, 360, 20, '#c9a968', 0)) + bois(`M${X - 250},${Y - 350} L${X + 160},${Y + 246} M${X + 350},${Y + 20} L${X - 170},${Y + 246}`) + L(toile, C.OL, 66) + L(toile, '#fff', 50) + L(toile, '#3fa9f5', 50, 'style="stroke-dasharray:44 44;stroke-linecap:butt"') + (mouille ? C.pluie(t, 44) : ''));
      const bouee = G(L('M-78,-66 Q0,-6 78,-66', C.OL, 66) + L('M-78,-66 Q0,-6 78,-66', '#ff7ab8', 50) + L('M-78,-66 Q0,-6 78,-66', '#fff', 50, 'style="stroke-dasharray:30 34;stroke-dashoffset:-20;stroke-linecap:butt"'), 0, 0, 1, -32);
      C.poser(H, { turn: .55, tor: -32, hd: 26, v: 'beat', lun: 1, mouille, objet: bouee, nth: 78, nsh: 4, fth: 90, fsh: -6, nft: -10, fft: -4, nua: 34, nfa: 30, fua: 48, ffa: 12, hand: 'open', fhand: 'open' }, X, Y, 1, 1.3, t);
      d(mouille ? C.pluie(t, 16, [[60, 400, 380]], 33) + bruit('SPLASH !', 680, 540, 108, u, .05, 7, '#4fb3ff') : C.soleil(840, 490, 86, t));
    };
  };
  plan(s[5], 's6', 'L13', transat(0));
  plan(s[5], 'L13', 'L14', transat(1), false);
  plan(s[5], 'L14', 's6e', (g, calque) => {
    const f = calque(); E('rect', { x: 0, y: 0, width: 1080, height: 1200 }, E('clipPath', { id: 'valiseclip' }, g));
    const H = new C.Hector(E('g', { 'clip-path': 'url(#valiseclip)' }, g)), d = calque();   // les jambes restent cachées derrière la valise
    return (u, t) => {
      const k = io((u - .35) / .4), pose = u > .75, yl = lerp(850, 500, k) + (pose ? 8 * Math.sin(t * 9) : 0);
      f(C.plage(1) + C.pluie(t, 30, [], 5));
      let b = ''; for (let i = 0; i < 9; i++) b += C.billet(270 + i * 68, 1096 - 26 * Math.sin((i + .5) / 9 * Math.PI) - (i % 2) * 22, 1.15, (h(i + 2) - .5) * 60);
      const arriere = P('M210,1120 L250,880 Q540,850 830,880 L870,1120 Z', '#9c5a2c', 9) + P('M246,1110 L278,906 Q540,880 802,906 L834,1110 Z', '#f2d2a0', 6);
      const avant = B(196, 1104, 688, 184, '#b8683a', 9, 20) + B(290, 1104, 44, 184, '#7a4120', 6) + B(746, 1104, 44, 184, '#7a4120', 6) + P('M480,1122 q0,48 60,48 q60,0 60,-48', 'none', 24) + L('M480,1122 q0,48 60,48 q60,0 60,-48', '#ffd23f', 11);
      H.set({ turn: 1, v: pose ? 'gene' : 'triste', mouille: 1, look: [0, pose ? -.9 : lerp(1, -.8, k)], main: [404, Math.max(yl + 34, 690), 1], fmain: [676, Math.max(yl + 34, 690), 1], hand: 'open', fhand: 'open' }, 540, 655 + H.H * 1.2, 1, 1.2, t);
      d(arriere + b + avant + C.liasse(540, yl, 1.12, 0, .6 + .4 * k) + C.pluie(t, 16, [[330, 750, 450]], 21) + (pose ? [-1, 0, 1].map(i => C.goutte(540 + i * 90, yl - 56 - 30 * Math.abs(Math.sin(t * 12 + i)), 1.3)).join('') : ''));
    };
  });

  // ------------------------------------------------ s7
  plan(s[6], 's7', 'L16', (g, calque) => {
    const f = calque(), H = new C.Hector(g), m = calque(), c = new Canard(g), d = calque();
    return (u, t) => {
      const x = 405, y = 1285, k = .98, b = 105, p = aile(x, y, k, 1, b, -1);
      f(C.plage(1) + O(790, 1286, 170, 24, '#8fd0f0', 7) + C.pluie(t, 44, [[30, 640, 440]], 3));
      H.set({ turn: .9, v: 'machoire', mouille: 1, choir: ressort((u - .5) / .35), look: [1, .3], nua: 6, fua: 6, nfa: 4, ffa: 4, hand: 'open', fhand: 'open' }, 800, 1290, -1, 1.02, t);
      m(C.parapluie(p[0], p[1], 1.36, 21));
      c.set({ x, y, s: k, t, face: 'malin', bras: [b, 20 + 72 * ressort((u - .05) / .35)], regard: [.8, -.1] });
      d([730, 800, 870].map((X, i) => C.goutte(X, 545 - 34 * Math.abs(Math.sin(t * 11 + i)), 1.4)).join(''));   // la pluie rebondit sur sa tête
    };
  });
  plan(s[6], 'L16', 's7e', (g, calque) => {
    const f = calque(), c = new Canard(g), d = calque();
    return (u, t) => {
      const k = io(u / .9), x = 530;
      f(C.plage(1, 1240) + C.pluie(t, 40, [[90, 990, 480]], 8) + C.parapluie(x + 20, 1365, 2.2, 0));
      c.set({ x, y: 1560, s: 1.85, t, face: 'malin', bras: [14, 14], regard: [lerp(1, -.28, k), 0], penche: lerp(4, 0, k) });
      d(C.dune(1288, '#cdb58c'));   // sable devant : rien derrière les sous-titres
      // il lève un sourcil : on remonte seulement celui de droite
      const br = [...c.root.querySelectorAll('path')].filter(e => e.getAttribute('d') === 'M-30,0 Q0,-12 30,0').pop(), l = ressort((u - 1) / .35);
      if (br) { const q = br.parentNode, v = q.getAttribute('transform').match(/-?[\d.]+/g).map(Number); q.setAttribute('transform', `translate(${v[0]},${n(v[1] - 9 * l)}) rotate(${n(v[2] + 18 * l)})`); }
    };
  });
};

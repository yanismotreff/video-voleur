window.buildEpisode = (world, S) => {
  const { T, ups, clamp } = S;
  // décor visible hors du cadre : une secousse ne montre jamais de bord noir
  const scene = (...a) => { const q = S.scene(...a); q.svg.style.overflow = q.div.style.overflow = 'visible'; return q; };
  const { E, P, L, O, B, G, mot, rayons, halo, glace, billet, piece, prise, etincelle, nuage, out, io, ressort, lerp, h, OL } = C;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const voix = t => Canard.voix(S, t);
  // un plan : son groupe n'existe à l'écran que de a à b ; fn construit et rend la fonction de mise à jour (t, secondes, 0..1)
  const plan = (sc, a, b, fn) => { const g = E('g', {}, sc.svg), A = T(a), Z = T(b), up = fn(g, A, Z); ups.push(t => { const on = t >= A && t < Z; g.style.display = on ? '' : 'none'; if (on) up(t, t - A, (t - A) / (Z - A)); }); };
  const fixe = (g, html) => { const e = E('g', {}, g); e.innerHTML = html; return e; };
  const vif = g => { const e = E('g', {}, g); return s => { e.innerHTML = s; }; };
  const p = (t, a, d = .3) => clamp((t - T(a)) / d);          // avancement 0..1 à partir du moment a, en d secondes
  // bruitage dans son étoile, de a à b
  const bruit = (g, txt, x, y, taille, rot, a, b, f, c) => { const e = fixe(g, C.boum(txt, taille, f, c)), A = T(a), Z = T(b);
    ups.push(t => { const on = t >= A && t < Z; e.style.display = on ? '' : 'none'; if (on) { const k = A <= 0 ? 1 : .35 + .65 * ressort((t - A) / .28); e.setAttribute('transform', `translate(${x},${y}) rotate(${rot + 2 * sin(t * 11)}) scale(${(k * (1 + .02 * sin(t * 17))).toFixed(3)})`); } }); };
  const F0 = { x: 330, y: 1290, s: 1.42 };                    // place du frigo dans la cuisine

  // ================================================================ s1 : l'accroche, puis l'évier
  {
    const sc = scene(world, 's1', 'cut');
    plan(sc, 0, 'L1-0.06', g => {
      const W = E('g', {}, g); fixe(W, C.cuisine({ evier: false, fenetre: null })); const ray = vif(W), jet = vif(W), fr = new C.Frigo(W), flot = vif(W), gus = new C.Gus(W), devant = vif(W), can = new Canard(W), pluie = vif(g);
      FX.cam(W, [[0, 540, 860, 1], ['L0%58', 540, 850, 1.05], ['L0%70', 690, 640, 1.6, -4, 'out'], ['L1', 690, 630, 1.75, -2, 'lin']]);
      bruit(W, 'BRAOUM !', 285, 510, 104, -8, 0, 'L0%64', '#ff5a4d');
      S.shake(.05, .85, 18); S.shake('L0%68', .3, 16);
      return t => {
        const riche = t > T('L0%66'), by = 18 * sin(t * 9);
        ray(rayons(480, 900, riche ? '#fff2a8' : '#fff', 18, t * 2, .5));
        const X = k => lerp(395, 690, k) + 10 * sin(k * 9 - t * 14), Y = k => 1090 - 330 * Math.pow(k, .8) - 60 * sin(k * PI) + by * k;
        let d = `M${X(0)},${Y(0)}`; for (let i = 1; i <= 10; i++) d += ` L${X(i / 10).toFixed(0)},${Y(i / 10).toFixed(0)}`;
        jet(''); fr.set({ x: 330, y: 1290, s: 1.12, rot: -5, t, ouvert: 118, tremble: 7, face: 'choc', regard: [.7, -.6], lum: 'froid', cordon: false });
        let s = L(d, OL, 176) + L(d, '#bdeeff', 158) + L(d, '#fff', 84);
        for (let i = 0; i < 9; i++) s += nuage(690 + (i - 4) * 48, 800 + by + 26 * sin(i * 2 + t * 8) + abs(i - 4) * 9, 54, '#fff', 7);
        for (let i = 0; i < 26; i++) { const k = (t * .85 + i / 26) % 1, a = (h(i) - .5) * 2; let x, y;
          if (k < .4) { const q = k / .4; x = X(q) + a * 46; y = Y(q); } else { const q = (k - .4) / .6; x = 690 + a * 560 * q; y = 780 - (300 + 260 * h(i + 40)) * q + 900 * q * q; }
          s += i % 2 ? billet(x, y, .72, t * 200 * a + i * 40, .6 + .4 * cos(t * 6 + i)) : glace(x, y, .52, t * 160 * a + i * 50, i >> 1, true); }
        flot(s);
        gus.set({ turn: 1, tor: 4 * sin(t * 8), hd: -6, nua: 128 + 22 * sin(t * 15), nfa: 20, fua: 128 + 22 * cos(t * 15), ffa: 20, nth: 44 + 12 * sin(t * 13), nsh: -50, fth: 44 + 12 * cos(t * 13), fsh: -50, hand: 'open', fhand: 'open', v: riche ? 'riche' : 'crie', open: .5 + .5 * sin(t * 20), blink: 0, rot: 7 * sin(t * 5) - 6 }, 690, 790 + by, 1, .84, t);
        const chute = out(t / 1.2); can.set({ x: 800 + 40 * chute, y: 1296, s: .74, dir: -1, t, face: 'choc', parle: voix(t), penche: -20 - 42 * chute, bras: [120 + 30 * sin(t * 22), 120 + 30 * cos(t * 22)], regard: [.6, -1] });
        devant('');
        let q = ''; if (riche) for (let i = 0; i < 22; i++) { const y = ((h(i) * 1700 + (t - T('L0%66')) * (900 + 500 * h(i + 9))) % 1900) - 100, x = h(i + 60) * 1080; if (abs(x - 540) > 230) q += billet(x, y, 1, t * 150 + i * 60, cos(t * 7 + i)); } pluie(q);
      };
    });
    plan(sc, 'L1-0.06', 's1e', g => {
      const W = E('g', {}, g); fixe(W, C.cuisine({ evier: false, fenetre: [180, 640], sol: 1500 }) + B(-700, 960, 2500, 200, '#dfe8ef', 0) + L('M860,1140 V700 Q860,600 760,610 L720,622', OL, 62) + L('M860,1140 V700 Q860,600 760,610 L724,621', '#c3cedd', 42) + C.vaisselle(150, 1130, 1.25, 1));
      const can = new Canard(W), pot = vif(W); fixe(W, C.vaisselle(930, 1150, 1.1, 3) + B(-700, 1120, 2500, 70, '#fff', 10, 24) + B(-600, 1190, 2300, 1000, '#eaf2f7', 9) + O(300, 1118, 60, 44, '#eafaff', 6) + O(372, 1108, 40, 34, '#fff', 6) + O(236, 1112, 34, 28, '#fff', 6)); const eau = vif(W);
      FX.cam(W, [['L1-0.06', 540, 860, 1], ['L1%22', 540, 880, 1.04], ['L1%34', 520, 900, 1.38, 3, 'out'], ['L1%72', 520, 890, 1.42, 2, 'lin'], ['L1%82', 520, 860, 1.6, -3, 'out'], ['s1e', 520, 850, 1.64, -3]]);
      bruit(g, 'BONG !', 800, 420, 120, 10, 'L1%80', 's1e', '#ffd23f'); S.shake('L1%80', .3, 14);
      return (t, dt) => {
        const m = ressort(dt / .45), y = lerp(1500, 1345, m), aj = p(t, 'L1%36', .2) * (1 - p(t, 'L1%74', .2)), b = p(t, 'L1%80', .5), tombe = 34 * sin(b * PI * 3) * (1 - b);
        can.set({ x: 520, y: y + tombe * .5, s: 1.2, t, face: b > 0 && b < .8 ? 'choc' : 'malin', parle: voix(t), bras: [30, lerp(30, 178 + 5 * sin(t * 18), aj)], regard: [aj ? .2 : .7 * sin(t * 3), 0] });
        pot(C.casserole(524, y - 432 * 1.2 + tombe, 1.12, -5 + 3 * sin(t * 5) + tombe * .3));
        let s = ''; for (let i = 0; i < 9; i++) { const q = dt / .6, a = (i - 4) / 4; if (q > .16 && q < 1) s += O(520 + a * 420 * q, 1100 - (420 * q - 520 * q * q) * (1.2 - abs(a) * .5), 17 * (1 - q * .5), 21 * (1 - q * .5), '#9fe4ff', 6); } eau(s);
      };
    });
  }

  // ================================================================ s2 : Gus, la brocante, le frigo en panne
  {
    const sc = scene(world, 's2', 'whip');
    plan(sc, 's2', 'L3-0.08', g => {
      const W = E('g', {}, g); fixe(W, C.rue()); const gus = new C.Gus(W), obj = vif(W), can = new Canard(W);
      FX.cam(W, [['s2', 620, 760, 1.35], ['L2%38', 610, 780, 1.3], ['L2%50', 540, 870, 1.02, 0, 'out'], ['L2%70', 540, 880, 1.04], ['L2%84', 600, 1000, 1.3, 2, 'out'], ['L3', 600, 1000, 1.36, 2]]);
      const nom = fixe(g, B(-150, -72, 300, 144, '#fff', 10, 20) + mot('GUS', 0, 6, 120, '#ff8a1f'));
      return t => {
        const tire = p(t, 'L2%44', .25), v = p(t, 'L2%44', .4);
        gus.set({ turn: 1, nua: lerp(20, 48, tire), nfa: lerp(-20, -46, tire) + 3 * sin(t * 12) * tire, fua: lerp(20, 48, tire), ffa: lerp(-20, -46, tire) - 3 * sin(t * 12) * tire, hd: 3 * sin(t * 4), v: tire ? 'triste' : 'content', look: [tire ? .3 * sin(t * 5) : 0, tire ? 1 : 0] }, 640, 1270, 1, 1.32, t);
        nom.style.display = t < T('L2%46') ? '' : 'none'; nom.setAttribute('transform', `translate(250,560) rotate(-8) scale(${ressort((t - T('L2%12')) / .3).toFixed(3)})`);
        let s = ''; if (tire > 0) for (const c of [-1, 1]) { const [hx, hy] = gus.at(c < 0 ? 'hand' : 'fhand'); s += P(`M${640 + c * 88},${1082} C${640 + c * 130},1060 ${hx},${hy - 34} ${hx + c * 16},${hy - 6} C${hx + c * 10},${hy + 40} ${640 + c * 120},1140 ${640 + c * 84},1118 Z`, '#fffdf5', 7) + O(hx, hy, 24, 22, '#ffd3b0', 7); }
        [0, 1, 2].forEach(i => { const q = t - T('L2%60') - i * .16; if (q > 0) { const x = 560 + i * 82 + (i - 1) * 60 * Math.min(1, q), z = q < .33 ? 1080 + 1450 * q * q : 1240 - 90 * abs(sin(Math.min((q - .33) * 6, PI * 2))) * Math.max(0, 1 - (q - .33) * .9); s += piece(x, Math.min(z, 1240), 1.15, q < 1.3 ? q * 400 : 520, cos(Math.min(q, 1.05) * 12)); } });
        if (v > 0) { const q = t - T('L2%44'), x = 770 + 70 * sin(q * 7) + 40 * q, y = 1040 - 330 * q, w = 12 * abs(sin(t * 60)); s += O(x - 13, y - 14 - w * .3, 15, 8 + w, '#e6f6ff', 5, 'opacity=".9"') + O(x + 13, y - 14 - w * .3, 15, 8 + w, '#e6f6ff', 5, 'opacity=".9"') + O(x, y, 20, 15, '#4a4258', 6) + O(x + 12, y - 5, 7, 8, '#fff', 4) + O(x + 14, y - 5, 3, 3, OL, 0); }
        obj(s); can.set({ x: 235, y: 1290, s: .78, t, face: t > T('L2%62') ? 'triste' : 'neutre', parle: voix(t), carnet: true, regard: [1, t > T('L2%60') ? .8 : -.2], bras: [12, 30] });
      };
    });
    plan(sc, 'L3-0.08', 'L4-0.08', g => {
      const W = E('g', {}, g); fixe(W, C.brocante()); const bg = vif(W), fr = new C.Frigo(W), gus = new C.Gus(W), et = vif(W);
      FX.cam(W, [['L3-0.08', 540, 850, 1.02], ['L3%42', 530, 850, 1.1], ['L3%54', 575, 800, 1.34, 4, 'out'], ['L4', 580, 805, 1.4, 4, 'lin']]);
      return (t, dt) => {
        const w = 5 * sin(t * 7); bg(rayons(560, 900, '#fff', 14, t, .35));
        fr.set({ x: 610, y: 1280, s: 1.22, rot: w * .7, t, face: t > T('L3%50') ? 'choc' : 'amour', regard: [-.8, .1], tremble: t > T('L3%50') ? 3 : 0 });
        gus.set({ turn: .35, tor: 10 + w * .5, hd: 8, nua: 92, nfa: -6 + w, fua: 72, ffa: 10, nth: 10, nsh: -14, v: 'joie', hand: 'open' }, 340, 1290, 1, 1.18, t);
        const k = ressort(p(t, 'L3%14', .35)), bal = 9 * sin(t * 5);
        let s = L('M728,640 Q770,650 772,690', OL, 7) + G(P('M-116,0 L-70,-72 H122 V72 H-70 Z', '#ffe14a', 10) + O(-76, 0, 14, 14, '#fff', 7) + mot('3 €', 28, 6, 120, '#e8343d'), 800, 730, k * (1 + .12 * sin(p(t, 'L3%52', .5) * PI)), bal + 6);
        for (let i = 0; i < 5; i++) { const q = (dt * .7 + i / 5) % 1; s += G(C.coeur(0, 0, .5 + .4 * h(i)), 170 + h(i + 3) * 260, 700 - 260 * q, 1 - q * .4, 20 * sin(t * 5 + i), `opacity="${(1 - q * q).toFixed(2)}"`); } et(s);
      };
    });
    plan(sc, 'L4-0.08', 's2e', g => {
      const W = E('g', {}, g); fixe(W, C.cuisine({ evier: false, fenetre: [840, 560] })); const can = new Canard(W), fr = new C.Frigo(W), ob = vif(W);
      FX.cam(W, [['L4-0.08', 430, 900, 1.3], ['L4%30', 430, 900, 1.34], ['L4%44', 540, 860, 1.02, 0, 'out'], ['s2e', 540, 860, 1.08]]);
      bruit(W, 'CLONK !', 745, 440, 106, 8, 'L4%60', 's2e', '#ffd23f'); S.shake('L4%60', .3, 14);
      return t => {
        const a = T('L4%16'), b = T('L4%46'), q = t - a, r = t - b, tousse = t > b;
        fr.set({ x: 380, y: 1290, s: 1.36, rot: 4 * sin(t * 13) * (tousse ? 1 : .6), t, tremble: 5, face: tousse ? 'serre' : 'peur', regard: [.4, 1], poignee: t < b, sq: 1 + .03 * sin(t * 19) });
        let s = ''; if (q > 0) { const vx = 560 + 300 * Math.min(q, 1.1), vy = q < .62 ? 760 - 560 * q + 2100 * q * q * .75 : 1262; s += G(O(0, -16, 26, 14, '#c3cedd', 7) + L('M-10,-18 L10,-14', OL, 5) + P('M-9,-4 h18 l-4,48 h-10 Z', '#8593a8', 6), vx, Math.min(vy, 1262), 1.1, q * 700); }
        if (r > 0) { const y = r < .24 ? 960 + 5200 * r * r : 1262 - 60 * abs(sin(Math.min(r - .24, .5) * 2 * PI)) * (1 - Math.min(1, (r - .24) * 2)); s += G(L('M0,-60 V60', OL, 38) + L('M0,-60 V60', '#dfe7f1', 20), 530 + 60 * Math.min(1, r), Math.min(y, 1262) + 40 * Math.min(1, r * 3), 1, 90 * Math.min(1, r * 4)); }
        for (let i = 0; i < 9; i++) { const k = ((t - T('L4')) * .9 + i / 9) % 1; if (t > a) s += nuage(380 + cos(i * 2.4) * (130 + 190 * k), 1210 - 330 * k * h(i + 2) + 40 * h(i), 34 + 56 * k, '#e6d9c2', 6, 1.1 - k); } ob(s);
        can.set({ x: 820, y: 1295, s: .95, dir: -1, t, face: 'neutre', parle: voix(t), regard: t > T('L4%52') ? [.2, -1] : [1, 0], bras: t > T('L4%52') ? [52, 52] : [14, 14], penche: t > T('L4%52') ? -5 : 0 });
      };
    });
  }

  // ================================================================ s3 : douze glaces, la prise
  {
    const sc = scene(world, 's3', 'flash');
    plan(sc, 's3', 'L6-0.08', g => {
      const W = E('g', {}, g); fixe(W, C.cuisine({ evier: false, fenetre: [850, 520] })); const ray = vif(W), fr = new C.Frigo(W), ec = vif(W), gus = new C.Gus(W);
      FX.cam(W, [['s3', 560, 860, 1.05], ['L5%26', 560, 870, 1.08], ['L5%36', 540, 860, 1, 0, 'out'], ['L5%56', 500, 890, 1.06], ['L5%64', 370, 925, 1.42, -2, 'out'], ['L5%82', 370, 925, 1.47, -2, 'lin'], ['L5%90', 730, 850, 1.55, 2, 'out'], ['L6', 740, 850, 1.6, 2]]);
      return t => {
        const o = ressort(p(t, 'L5%32', .4)), ou = o > .02, g2 = p(t, 'L5%84', .3);
        ray(ou ? rayons(330, 1000, '#fff6c0', 18, t * 1.5, .75 * Math.min(1, o)) + halo(330, 1000, 620, '#ffe45c', .8) : '');
        fr.set({ ...F0, t, ouvert: 116 * o, face: ou ? 'amour' : 'calme', regard: [.8, 0], lum: 'or', dedans: C.douze(t), tremble: ou ? 0 : 2 });
        let s = ''; if (ou) for (let i = 0; i < 9; i++) s += etincelle(170 + h(i) * 330, 800 + h(i + 20) * 380, 30 * abs(sin(t * 5 + i * 1.3))); ec(s);
        gus.set({ turn: .35, tor: ou ? -8 : 10, hd: ou ? -4 : 0, nua: ou ? 62 : 84, nfa: ou ? 52 : 6, fua: ou ? 76 : 74, ffa: ou ? 50 : 10, hand: 'open', fhand: 'open', v: ou ? 'choc' : 'content', open: g2, grand: 1 + .28 * g2, blink: 0, look: [.9, .3], lift: 26 * abs(sin(p(t, 'L5%34', .35) * PI)) }, 780, 1290, -1, 1.16, t);
      };
    });
    plan(sc, 'L6-0.08', 'L7-0.08', g => {
      const W = E('g', {}, g); fixe(W, B(-700, -400, 4200, 2800, '#ffd45c', 0) + Array.from({ length: 21 }, (_, i) => B(-600 + i * 200, -400, 92, 2800, '#ffdf82', 0)).join('') + G(B(-130, -130, 260, 260, '#fff', 12, 34) + O(0, 0, 88, 88, '#e6ecf3', 8) + O(-30, 0, 13, 16, OL, 0) + O(30, 0, 13, 16, OL, 0), 790, 560)
        + B(1500, -400, 1300, 2800, '#9fdcff', 0) + L('M1500,-400 V2400', '#e2609e', 90) + L('M1455,-400 V2400 M1545,-400 V2400', OL, 10) + B(1545, 1235, 1400, 44, '#fff', 9) + [0, 1, 2].map(i => glace(1790 + i * 250, 1020, 1.8, 0, i, true)).join('')); const pr = vif(W);
      FX.cam(W, [['L6-0.08', 540, 860, 1], ['L6%48', 540, 840, 1.16, -3, 'lin'], ['L6%62', 2090, 860, 1.06, 0, 'io'], ['L7', 2060, 870, 1.16, 0, 'lin']]);
      bruit(g, 'BRRR !', 540, 470, 150, -6, 'L6%64', 'L7-0.08', '#4fa8ff');
      return t => {
        const a = 15 * sin(t * 4.2), r = a * PI / 180, x = 430 - 640 * sin(r), y = 260 + 640 * cos(r) * 1;
        let s = L(`M430,-260 Q430,320 ${x.toFixed(0)},${(y - 80).toFixed(0)}`, OL, 48) + L(`M430,-260 Q430,320 ${x.toFixed(0)},${(y - 80).toFixed(0)}`, '#6a5a86', 28) + prise(x, y + 90, 2.6, 180 + a, null) + G(O(-26, 0, 25, 30, '#fff', 8) + O(34, 0, 25, 30, '#fff', 8) + O(-20 + 8 * sin(t * 3), -4, 10, 12, OL, 0) + O(40 + 8 * sin(t * 3), -4, 10, 12, OL, 0) + P('M-14,54 Q4,38 24,54', 'none', 9), x, y + 100, 1.2, a);
        s += L(`M${x + 210},${y} q40,40 20,90 M${x - 210},${y} q-40,40 -20,90`, OL, 10);
        for (let i = 0; i < 12; i++) { const k = (t * .45 + i / 12) % 1; s += nuage(1640 + h(i) * 820 + 60 * sin(t * 2 + i), 1260 - 620 * k, 60 + 70 * k, '#fff', 0, .9 * (1 - k)); } for (let i = 0; i < 9; i++) s += etincelle(1650 + h(i + 5) * 760, 620 + h(i + 31) * 560, 24 * abs(sin(t * 4 + i)));
        pr(s);
      };
    });
    plan(sc, 'L7-0.08', 's3e', g => {
      const W = E('g', {}, g); fixe(W, B(-700, -400, 2500, 2800, '#35c0b4', 0)); const ray = vif(W), can = new Canard(W), ob = vif(W);
      FX.cam(W, [['L7-0.08', 540, 870, 1.02], ['L7%52', 540, 860, 1.1, 0, 'lin'], ['L7%62', 560, 800, 1.42, -4, 'out'], ['s3e', 560, 800, 1.48, -4, 'lin']]);
      bruit(g, '2 FOIS !', 325, 425, 96, -8, 'L7%64', 's3e', '#ff5a4d');
      return t => {
        ray(rayons(540, 900, '#ffe98a', 16, t, .55)); const X = 520, Y = 1290, s = 1.42, deux = p(t, 'L7%60', .18), a = 118 + 4 * sin(t * 6), [px, py] = C.aile(X, Y, s, 1, a, 1), gx = lerp(456, 630, io(deux)), gy = 764 + 8 * sin(t * 7);
        can.set({ x: X, y: Y, s, t, face: 'jaloux', parle: voix(t), bras: [150 - 6 * deux, a], regard: [.9, 0] });
        const [ax, ay] = C.aile(X, Y, s, 1, 150 - 6 * deux, -1), fil = `M${px},${py + 60} C${px + 10},${py + 260} ${px + 140},${py + 200} 1240,1330`;
        ob(L(fil, OL, 28) + L(fil, '#6a5a86', 14) + prise(px, py - 20, 1.2, 8 + 6 * sin(t * 9), [-1, 0]) + O(px - 6, py + 22, 40, 28, '#19b5b0', 8)
          + L(`M${ax},${ay} L${gx - 66},${gy + 64}`, OL, 40) + L(`M${ax},${ay} L${gx - 66},${gy + 64}`, '#c9713c', 22) + O(gx, gy, 108, 108, '#e4f8ff', 0) + O(gx, gy, 88, 94, '#fff', 8) + O(gx + 26, gy + 4, 42, 48, OL, 0) + O(gx + 42, gy - 16, 15, 16, '#fff', 0) + P(`M${gx - 104},${gy - 30} A108,108 0 0 1 ${gx + 104},${gy - 30} Z`, '#19b5b0', 8) + O(gx, gy, 108, 108, 'none', 26) + `<circle cx="${gx}" cy="${gy}" r="108" fill="none" stroke="#ffc83a" stroke-width="11"/>` + O(ax, ay, 32, 27, '#19b5b0', 8));
      };
    });
  }

  // ================================================================ s4 : Gus goûte, Gus vend
  {
    const sc = scene(world, 's4', 'zoom');
    plan(sc, 's4', 'L9-0.08', g => {
      const W = E('g', {}, g); fixe(W, B(-700, -400, 2500, 2800, '#ff9fc4', 0)); const ray = vif(W), gus = new C.Gus(W), ob = vif(W), can = new Canard(W), ap = vif(W);
      FX.cam(W, [['s4', 460, 840, 1.25], ['L8%30', 470, 840, 1.3], ['L8%42', 540, 860, 1, 0, 'out'], ['L9', 540, 860, 1.07, 0, 'lin']]);
      bruit(g, 'MIAM !', 800, 430, 120, 8, 'L8%6', 'L8%42', '#ffd23f'); bruit(g, 'SPLASH !', 755, 435, 108, 7, 'L8%50', 'L9-0.08', '#4fa8ff');
      return t => {
        ray(rayons(430, 850, '#ffd0e2', 16, t, .8)); const pl = p(t, 'L8%40', .15), X = 400, Y = 1560, s = 1.75;
        gus.set({ turn: .5, tor: 2, hd: 4 * sin(t * 8) - 4, nua: -14, nfa: 34, fua: 48, ffa: 146, v: pl ? 'pleure' : 'leche', open: .5 + .5 * sin(t * 14), blink: 0 }, X, Y, 1, s, t);
        const [hx, hy] = gus.at('fhand'); let q = glace(hx + 14, hy - 62, 1.4, 8, 0) + O(hx, hy, 44, 40, '#ffd3b0', 8), z = '';
        const pb = p(t, 'L8%58', .25);
        if (pl) { const [ex, ey] = gus.at('head'), cible = [[-30, 400, pb > .3 ? 760 : 900], [32, 820, pb > .3 ? 775 : 900]];
          for (const [dx, tx, ty] of [[-30, -60, 1080], cible[1]]) { const x0 = ex + dx * s + 20, y0 = ey - 4, d = `M${x0},${y0} Q${(x0 + tx) / 2},${y0 - 330} ${lerp(x0, tx, pl)},${lerp(y0, ty, pl)}`; q += L(d, OL, 50) + L(d, '#5cc8ff', 36) + L(d, '#d6f4ff', 12, `stroke-dasharray="34 40" stroke-dashoffset="${(-t * 700).toFixed(0)}"`); }
          for (let i = 0; i < 9; i++) { const k = (t * 2 + i / 9) % 1, a = (h(i) - .5) * 2; z += O(820 + a * 250 * k, (pb > .3 ? 770 : 900) - 190 * k + 330 * k * k, 13, 16, '#8fdcff', 6); } }
        ob(q); can.set({ x: 820, y: 1298, s: .8, dir: -1, t, face: pb > .5 ? 'jaloux' : pl ? 'choc' : 'neutre', parle: voix(t), bras: [20, pl ? 128 : 20], regard: [.8, -.8], penche: pl && !pb ? -8 : 0 });
        if (pl) { const [ax, ay] = C.aile(820, 1298, .8, -1, 128, 1), o = ressort(pb); z = L(`M${ax},${ay + 30} V${lerp(ay - 60, 800, Math.min(1, o))}`, OL, 20) + (o > 0 ? G(P('M-210,0 C-190,-170 190,-170 210,0 Q175,-34 140,0 Q105,-34 70,0 Q35,-34 0,0 Q-35,-34 -70,0 Q-105,-34 -140,0 Q-175,-34 -210,0 Z', '#ffd23f', 9) + P('M-70,0 C-60,-90 -30,-120 0,-128 C30,-120 60,-90 70,0 Q35,-34 0,0 Q-35,-34 -70,0 Z', '#ff6b5e', 7), 800, 900, [Math.max(.1, o), 1]) : '') + O(ax, ay, 25, 20, '#19b5b0', 7) + z; }
        ap(z);
      };
    });
    plan(sc, 'L9-0.08', 's4e', g => {
      const W = E('g', {}, g); fixe(W, C.rue()); const gus = new C.Gus(W), pl = vif(W), can = new Canard(W);
      FX.cam(W, [['L9-0.08', 540, 860, 1], ['L9%44', 540, 870, 1.08, 0, 'lin'], ['L9%54', 540, 920, 1.32, -2, 'out'], ['s4e', 540, 920, 1.38, 2, 'lin']]);
      // [quelle glace, moment, d'où vient la main, manche, peau]
      const M = [[0, .08, [-160, 760], 0, 0], [5, .22, [1240, 700], 1, 2], [2, .36, [120, 260], 3, 3], [4, .5, [1240, 1130], 2, 1], [1, .62, [-160, 1060], 4, 4], [3, .74, [900, 240], 5, 0]].map(([i, k, o, c, q]) => [i, T('L9') + k * 2.05, o, C.HAUTS[c][0], C.PEAUX[q]]);
      bruit(g, 'MIAM !', 245, 430, 92, -9, 'L9%56', 's4e', '#ff5a4d');
      return t => {
        gus.set({ turn: 1, nua: 24, nfa: -72, fua: 24, ffa: -72, hd: 5 * sin(t * 8), v: 'joie', open: .5, lift: 10 * abs(sin(t * 9)) }, 540, 1290, 1, 1.32, t);
        const py = 1085 - 10 * abs(sin(t * 9)), cx = i => 325 + i * 86; let s = '', bras = '';
        M.forEach(([i, a, [ox, oy], c, q]) => { const k = clamp((t - a) / .22), r = clamp((t - a - .22) / .3), x0 = cx(i), y0 = py - 92, pr = r > 0, m = pr ? 1 - io(r) : out(k), x = lerp(ox, x0, m), y = lerp(oy, y0 + 20, m);
          if (!pr) s += glace(x0, y0 - 18, 1, 0, i, true); if (t > a && r < 1) { const f = lerp(0, 1, .74), mx = lerp(ox, x, f), my = lerp(oy, y, f); bras += (pr ? glace(x, y - 38, 1, 0, i, true) : '') + L(`M${ox},${oy} L${x},${y}`, OL, 74) + L(`M${ox},${oy} L${x},${y}`, q, 58) + L(`M${ox},${oy} L${mx},${my}`, OL, 92) + L(`M${ox},${oy} L${mx},${my}`, c, 76) + O(x, y, 42, 38, q, 8); } });
        pl(s + P(`M270,${py - 8} H810 L782,${py + 40} H298 Z`, '#c9713c', 9) + G(B(-88, -50, 176, 100, '#fff', 8, 12) + mot('5 €', 0, 4, 84, '#ffd23f'), 540, py + 62, 1, 3 * sin(t * 6)) + O(286, py + 16, 32, 28, '#ffd3b0', 8) + O(794, py + 16, 32, 28, '#ffd3b0', 8) + bras);
        can.set({ x: 900, y: 1700, s: .1, t });
        can.root.style.display = 'none';
      };
    });
  }

  // ================================================================ s5 : l'avalanche, la porte fermée
  {
    const sc = scene(world, 's5', 'whip');
    plan(sc, 's5', 'L11-0.08', g => {
      const W = E('g', {}, g); fixe(W, C.cuisine({ evier: false, fenetre: [850, 520] })); const fr = new C.Frigo(W), gus = new C.Gus(W), tas = vif(W);
      // le tas : des cornets rangés en colline, qui tombent chacun à leur tour
      const N = []; for (let j = 0; j < 8; j++) { const w = 430 - j * 47, m = Math.max(2, Math.round(w / 48)); for (let i = 0; i < m; i++) N.push([660 + (m > 1 ? (i / (m - 1) - .5) * 2 : 0) * w * .92 + (h(i + j * 9) - .5) * 30, 1240 - j * 72 + (h(i * 3 + j) - .5) * 26, j * .055 + h(i + j * 17) * .16, i + j * 2]); }
      FX.cam(W, [['s5', 560, 870, 1.12], ['L10%46', 540, 870, 1.05], ['L10%58', 540, 860, 1, 0, 'out'], ['L10%84', 560, 850, 1.04], ['L10%98', 660, 790, 1.42, 0, 'out'], ['L11', 660, 790, 1.46]]);
      bruit(g, 'BLOUMPF !', 610, 440, 118, -5, 'L10%60', 'L11-0.08', '#ff7aa8'); S.shake('L10%58', .7, 22);
      return t => {
        const A = T('L10%50'), q = t - A, o = ressort(p(t, 'L10%46', .2));
        fr.set({ ...F0, t, ouvert: 118 * o, face: o ? 'choc' : 'serre', tremble: o ? 5 : 3 + 5 * p(t, 's5', .9), regard: [1, 0], sq: o ? 1 : 1 + .04 * sin(t * 26), dedans: C.douze(t) });
        const recule = out(q / .3); gus.set({ turn: .35, tor: q > 0 ? -16 * recule : 8, nua: q > 0 ? 70 : 88, nfa: q > 0 ? 40 : 10, fua: q > 0 ? 88 : 70, ffa: q > 0 ? 36 : 14, hand: 'open', fhand: 'open', v: q > 0 ? 'crie' : 'joie', look: [1, 0], blink: 0 }, 760 - 100 * recule, 1290, -1, 1.12, t);
        gus.grp.style.display = q > .52 ? 'none' : '';
        let s = ''; if (q > 0) { for (const [x, y, d, i] of N) { const k = clamp((q - d) / .3); if (k > 0) s += glace(lerp(360, x, k), lerp(1000, y, k) - 330 * k * (1 - k) * 2, .92, h(i + x) * 300 * (.4 + k) - 100, i, i % 3 === 0); }
          if (q > .5) { const b = 10 * abs(sin(t * 8)), dessus = G(O(0, 0, 50, 47, '#fff3d6', 10) + L('M-22,-12 l14,14 M14,-24 l-4,18 M18,14 l-14,-6', '#e2c99a', 8) + P('M-44,34 Q0,20 44,34 L52,80 H-52 Z', '#ff8a1f', 9), 660, 700 - b * ressort((q - .5) / .3), 1.25, 9 * sin(t * 10)); s += dessus; } }
        tas(s);
      };
    });
    plan(sc, 'L11-0.08', 's5e', g => {
      const W = E('g', {}, g); let v = ''; const VX = [430, 640];
      fixe(W, B(-700, -400, 2500, 2800, '#26357f', 0) + Array.from({ length: 13 }, (_, i) => B(-600 + i * 180, -400, 80, 1600, '#2d3f93', 0)).join('') + B(-700, 1210, 2500, 1300, '#1b2560', 0) + L('M-700,1210 H1800', OL, 8) + B(270, 370, 540, 840, '#141c4c', 10) + B(300, 400, 480, 810, '#7a5fae', 9, 6) + B(350, 440, 380, 170, '#6a4f9e', 7, 6) + B(350, 900, 380, 260, '#6a4f9e', 7, 6) + halo(540, 800, 620, '#8fc4ff', .35));
      const ver = vif(W), can = new Canard(W), gus = new C.Gus(W), gt = vif(W);
      FX.cam(W, [['L11-0.08', 540, 860, 1.1], ['L11%14', 540, 800, 1.2], ['L11%26', 540, 800, 1.8, -3, 'out'], ['L11%50', 540, 850, 1.9, -3, 'lin'], ['L11%60', 540, 870, 1.02, 0, 'out'], ['s5e', 540, 880, 1.16, 0, 'lin']]);
      bruit(g, 'CLIC ! CLAC !', 540, 420, 100, -4, 'L11%30', 'L11%54', '#8f7bf0');
      return t => {
        v = ''; for (let i = 0; i < 10; i++) { const y = 470 + (i >> 1) * 150, d = i % 2, sx = d ? 1 : -1, x = 540 + sx * 125, f = clamp((t - T('L11%20') - i * .05) / .12), c = ['#ffc83a', '#c3cedd', '#ff9f5a'][i % 3];
          v += i % 3 === 0 ? G(L(`M-26,-20 V${-54 - 20 * (1 - f)} A26,26 0 0 1 26,${-54 - 20 * (1 - f)} V-20`, OL, 24) + L(`M-26,-20 V${-54 - 20 * (1 - f)} A26,26 0 0 1 26,${-54 - 20 * (1 - f)} V-20`, '#dfe7f1', 10) + B(-46, -26, 92, 72, c, 8, 10) + O(0, 4, 10, 11, OL, 0) + P('M-6,8 h12 l3,20 h-18 Z', OL, 0), x, y + 14, 1, 0) : G(B(-74, -24, 148, 48, '#8593a8', 8, 8) + B(-60 + 46 * f, -14, 92, 28, c, 7, 8) + O(-14 + 46 * f, 0, 9, 9, OL, 0), x, y, 1); } ver(v);
        const r = t > T('L11%54'), z = T('L11%74'), sx = t > z ? 1 : .2;
        can.set({ x: 250, y: 1298, s: .98, t, face: r ? 'peur' : 'neutre', parle: voix(t), regard: [sx, 0], bras: [26 + 5 * sin(t * 30), 40 + 5 * cos(t * 30)] });
        gus.set({ turn: .4, nua: 60, nfa: 100, fua: 56, ffa: 104, v: 'peur', look: [sx, 0], blink: 0, tor: 2 + sin(t * 40) }, 810, 1295, -1, 1.08, t);
        gt(r ? mot('?', 540, 560 - 12 * sin(t * 5), 230 * ressort(p(t, 'L11%62', .3)) + 1, '#ffe14a', 8 * sin(t * 4)) : '');
      };
    });
  }

  // ================================================================ s6 : la file, le maire, la fortune
  {
    const sc = scene(world, 's6', 'flash');
    plan(sc, 's6', 'L13-0.08', g => {
      const W = E('g', {}, g); fixe(W, B(-700, -400, 2500, 900, '#8fdcff', 0) + O(820, 400, 74, 74, '#ffe14a', 8) + nuage(300, 380, 70, '#fff', 0) + Array.from({ length: 26 }, (_, i) => B(-300 + i * 68, 500 - 40 - 110 * h(i), 62, 170, ['#c9b4f5', '#ffb38a', '#ffe08a', '#a8e6c4', '#ff9fbe'][i % 5], 5)).join('') + B(-700, 500, 2500, 2000, '#a6dd86', 0) + L('M-700,500 H1800', OL, 7));
      const route = E('g', {}, W), gens = []; let y = 1370, pts = [], i = 0;
      for (let j = 0; y > 520; j++) { const s = .06 + .34 * Math.pow((y - 500) / 870, 1.15), dem = 200 + 260 * ((y - 500) / 870), nb = Math.round(2 * dem / (165 * s + 14)); pts.push([540 + (j % 2 ? 1 : -1) * dem, y, s], [540 + (j % 2 ? -1 : 1) * dem, y - 150 * s, s]);
        for (let k = 0; k < nb; k++) { const u = (k + .5) / nb; gens.push([540 + (j % 2 ? 1 : -1) * dem * (1 - 2 * u), y - 150 * s * u, s, j % 2 ? -1 : 1, i++]); } y -= 600 * s + 4; }
      let d = ''; pts.slice(1).forEach(([x, y1, s], k) => { d += L(`M${pts[k][0]},${pts[k][1]} L${x},${y1}`, '#f3e3c0', 230 * s); }); route.innerHTML = d;
      gens.sort((a, b) => a[1] - b[1]); const el = gens.map(([x, y1, s, dir, n]) => { const q = E('g', {}, W); if (s > .2) new C.Passant(q, n).set({ turn: .5, nua: 10 + 40 * h(n), nfa: 30, v: ['joie', 'content', 'choc', 'leche'][n % 4], blink: 0, look: [.6, 0] }, x, y1, dir, s, 0); else { const c = C.HAUTS[n % 7][0]; q.innerHTML = G(P('M-60,0 C-66,-250 66,-250 60,0 Z', c, 22) + O(0, -260, 66, 70, C.PEAUX[n % 5], 22) + P('M-66,-270 C-66,-370 66,-370 66,-270 Z', ['#2a1a14', '#8a4a22', '#e8b64a'][n % 3], 16), x, y1, s * 1.25); } return q; });
      const oi = vif(W);
      FX.cam(W, [['s6', 380, 1080, 1.9, -5], ['L12%22', 420, 1050, 1.75, -4], ['L12%62', 540, 860, 1, 0, 'io'], ['L13', 540, 850, 1.03, 0, 'lin']]);
      return t => { gens.forEach(([, , s, , n], k) => el[k].setAttribute('transform', `translate(${(8 * s * sin(t * 6 + n)).toFixed(1)},${(-60 * s * abs(sin(t * 7 + n * 1.7))).toFixed(1)})`));
        oi([0, 1, 2].map(i => P(`M${360 + i * 90 + t * 20 % 60},${450 + 20 * i} q14,-18 26,0 q14,-18 26,0`, 'none', 5)).join('')); };
    });
    plan(sc, 'L13-0.08', 'L14-0.08', g => {
      const W = E('g', {}, g); fixe(W, C.rue()); const autres = [2, 5].map(i => new C.Passant(W, i)), ma = new C.Maire(W), ob = vif(W), can = new Canard(W), co = vif(W);
      FX.cam(W, [['L13-0.08', 510, 840, 1.08], ['L13%44', 505, 840, 1.12, 0, 'lin'], ['L13%56', 430, 945, 1.48, -4, 'out'], ['L13%74', 430, 945, 1.52, -4, 'lin'], ['L13%86', 540, 860, 1.04, 0, 'out'], ['L14', 540, 860, 1.08]]);
      return t => {
        autres[0].set({ turn: .4, v: 'choc', look: [1, 0], nua: 20 }, 90, 1230, 1, .95, t); autres[1].set({ turn: .4, v: 'joie', nua: 100, nfa: 50 }, 960, 1220, -1, .95, t);
        ma.set({ turn: 1, nua: 16, nfa: -30, fua: 34, ffa: -96, hd: 4 * sin(t * 5), v: 'content', look: [.5 * sin(t * 4), 0], lift: 6 * abs(sin(t * 7)) }, 420, 1290, 1, 1.32, t);
        const [x, y] = ma.at('fhand'); ob(C.doudou(x + 10, y + 8, .95, 10 + 6 * sin(t * 6)) + O(x, y + 10, 32, 27, '#f3c19b', 8));
        can.set({ x: 815, y: 1300, s: .9, dir: -1, t, face: 'fier', parle: voix(t), bras: [30, 150], regard: [.7, -.4], penche: -4 + 3 * sin(t * 6) });
        co([0, 1, 2].map(i => { const k = (t * .8 + i / 3) % 1; return G(C.coeur(0, 0, .8), 720 + i * 90, 800 - 220 * k, 1 - .3 * k, 14 * sin(t * 6 + i), `opacity="${(1 - k * k).toFixed(2)}"`); }).join(''));
      };
    });
    plan(sc, 'L14-0.08', 's6e', g => {
      const W = E('g', {}, g); fixe(W, C.cuisine({ evier: false, fenetre: [820, 520] })); const ray = vif(W), pl = vif(W), fr = new C.Frigo(W), mer1 = vif(W), can = new Canard(W), gus = new C.Gus(W), mer2 = vif(W);
      FX.cam(W, [['L14-0.08', 540, 860, 1], ['L14%34', 540, 860, 1.06, 0, 'lin'], ['L14%46', 520, 900, 1.4, 4, 'out'], ['L14%66', 560, 900, 1.44, 2, 'lin'], ['L14%76', 540, 860, 1.02, 0, 'out'], ['s6e', 540, 860, 1.07]]);
      bruit(g, 'CLING !', 330, 420, 120, -7, 'L14%74', 's6e', '#ffd23f');
      const vague = (y, a, t, f, n0, gr) => { let d = `M-200,2400 L-200,${y}`; for (let x = -200; x <= 1300; x += 50) d += ` L${x},${(y + a * sin(x * .012 + t * 3.4)).toFixed(0)}`; let s = P(d + ' L1300,2400 Z', f, 9); for (let i = 0; i < n0; i++) { const x = -100 + i * 1280 / n0; s += billet(x, y + a * sin(x * .012 + t * 3.4) + 6 + 34 * (i % 3), 1.05, (h(i + gr) - .5) * 50 + 6 * sin(t * 4 + i)); } return s; };
      return (t, dt) => {
        ray(rayons(540, 800, '#fff6c0', 16, t, .6)); let s = ''; for (let i = 0; i < 30; i++) s += billet(h(i) * 1140 - 30, ((h(i + 50) * 1500 + dt * (420 + 380 * h(i + 7))) % 1400) - 60, .85, t * 120 * (h(i) - .5) * 2 + i * 50, cos(t * 5 + i)); pl(s);
        fr.set({ x: 850, y: 1240 + 24 * sin(t * 3.4 + 1), s: 1.02, rot: 9 * sin(t * 3), t, face: 'amour', cordon: false }); mer1(vague(1010, 22, t, '#5fbf78', 17, 1));
        const e = ressort(p(t, 'L14%72', .35)); can.set({ x: 640, y: lerp(1760, 1420, e) + 12 * sin(t * 4), s: .84, dir: -1, t, face: 'rire', parle: voix(t), bras: [150, 150 + 12 * sin(t * 14)] });
        const ph = t * 7, X = 230 + 130 * dt; gus.set({ turn: .35, tor: 34, hd: -30, nua: 110 + 90 * sin(ph), nfa: 14, fua: 110 - 90 * sin(ph), ffa: 14, hand: 'open', fhand: 'open', v: 'joie', open: .3, noeud: true, tuba: true }, X, 1400 + 16 * sin(t * 4), 1, 1.2, t);
        mer2(vague(1160, 24, t + .8, '#4fae69', 15, 5) + B(-300, 1330, 1700, 900, '#4fae69', 0));
      };
    });
  }

  // ================================================================ s7 : le mot
  {
    const sc = scene(world, 's7', 'cut');
    plan(sc, 's7', 'L16-0.08', g => {
      const W = E('g', {}, g); fixe(W, C.cuisine({ evier: false, fenetre: [850, 520] }) + B(-700, -500, 2500, 3000, '#5f8fe0', 0, 0, 'opacity=".28"')); const can = new Canard(W), fr = new C.Frigo(W), gus = new C.Gus(W), pa = vif(W);
      FX.cam(W, [['s7', 560, 860, 1.02], ['L15%36', 540, 870, 1.08, 0, 'lin'], ['L15%48', 430, 960, 1.6, -3, 'out'], ['L15%66', 440, 950, 1.66, -3, 'lin'], ['L15%80', 680, 850, 1.35, 2, 'out'], ['L16', 690, 850, 1.42, 2, 'lin']]);
      return t => {
        const pris = io(p(t, 'L15%60', .4)), tend = io(p(t, 'L15%22', .4)), X = lerp(720, 770, pris);
        fr.set({ ...F0, t, ouvert: 116, face: pris ? 'peur' : 'calme', regard: [.7, .8], lum: 'vide', dedans: B(-134, -170, 268, 12, '#fff', 5) + B(-134, -262, 268, 12, '#fff', 5) + L('M-100,-300 l30,-30 M-84,-296 l22,-22 M60,-110 l34,-34', '#fff', 8) });
        gus.set({ turn: .35, tor: lerp(6, 18, tend) * (1 - pris), hd: pris * 8, nua: 26, nfa: 20, fua: lerp(20, 92, tend) - 10 * pris, ffa: lerp(16, 2, tend) + 62 * pris, fhand: 'fist', v: pris > .5 ? 'choc' : 'content', look: [.9, pris ? .6 : .3], noeud: true, blink: 0 }, X, 1290, -1, 1.18, t);
        const [hx, hy] = gus.at('fhand'), x = pris > 0 ? hx - 20 : 462, yy = pris > 0 ? hy - 30 : 1005; pa((pris > 0 ? '' : halo(462, 1005, 150, '#fff', .9)) + C.papier(x, yy, 1.05, pris ? -6 : 5 + 3 * sin(t * 6)) + (tend > .5 ? O(hx, hy, 25, 23, '#ffd3b0', 7) : '') + etincelle(x + 60, yy - 50, 26 * abs(sin(t * 4))) + etincelle(x - 56, yy + 40, 20 * abs(cos(t * 4))));
        can.set({ x: 660, y: 1240, s: .1, t }); can.root.style.display = 'none';
      };
    });
    plan(sc, 'L16-0.08', 'L17-0.1', g => {
      const W = E('g', {}, g); fixe(W, B(-700, -400, 2500, 2800, '#3f6fc9', 0)); const ray = vif(W), pa = vif(W);
      FX.cam(W, [['L16-0.08', 540, 860, 1.16, 5], ['L16%12', 540, 860, 1, 0, 'out'], ['L16%60', 540, 850, 1.05, 0, 'lin'], ['L16%70', 540, 825, 1.07, -3, 'out'], ['L17', 540, 825, 1.09, -3, 'lin']]);
      const LG = [['ACHÈTE', 575, 178, 'L16%34'], ['PLUS DE', 775, 158, 'L16%53'], ['FRAISES', 975, 178, 'L16%75']];
      return t => {
        ray(rayons(540, 840, '#8fb8ff', 14, t, .4)); let s = P('M130,400 L936,372 L968,1210 L560,1232 L118,1200 Z', '#f6fcff', 11) + P('M130,400 L300,394 L124,600 Z M968,1210 L770,1221 L960,990 Z', '#bfe8ff', 0) + L('M180,470 l60,-56 M190,520 l100,-100 M900,1170 l44,-60 M860,1180 l70,-100', '#fff', 9);
        LG.forEach(([m, y, z, a], j) => { const w = z * .47, x0 = 540 - (m.length - 1) * w / 2; [...m].forEach((c, i) => { const k = ressort((t - T(a) - i * .03) / .22); if (k > 0 && c !== ' ') s += mot(c, x0 + i * w, y + (h(i + j * 8) - .5) * 38, z * (.9 + .22 * h(i * 3 + j)) * k, j === 2 ? '#e8343d' : '#2f62c4', (h(i * 5 + j) - .5) * 24, 9); }); });
        const f = ressort(p(t, 'L16%80', .3)); s += C.fraise(260, 1120, 1.05 * f, -14 + 6 * sin(t * 9)) + C.fraise(800, 1125, 1.05 * f, 12 - 6 * sin(t * 9)) + G(P('M-90,60 C-70,-10 40,-40 78,-18 C108,2 84,34 40,36 L30,70 Z', '#ffd3b0', 9), 80, 900, 1.25) + G(P('M-90,60 C-70,-10 40,-40 78,-18 C108,2 84,34 40,36 L30,70 Z', '#ffd3b0', 9), 1002, 900, [-1.25, 1.25]);
        pa(G(s, 0, 4 * sin(t * 5), 1, .8 * sin(t * 6)));
      };
    });
    plan(sc, 'L17-0.1', 's7e', g => {
      const W = E('g', {}, g); fixe(W, B(-700, -400, 2500, 2800, '#ff6b4a', 0)); const ray = vif(W), fr = new C.Frigo(W), gus = new C.Gus(W), can = new Canard(W), ob = vif(W);
      FX.cam(W, [['L17-0.1', 540, 860, 1.25], ['L17%14', 540, 860, 1, 0, 'out'], ['L17%50', 540, 860, 1.04, 0, 'lin'], ['L17%60', 540, 870, 1.14, -4, 'out'], ['s7e', 540, 870, 1.17, 4, 'lin']]);
      S.shake('L17', .8, 20); bruit(g, 'AAAAAH !', 540, 408, 125, -3, 'L17-0.05', 's7e', '#ffe14a', '#e8343d');
      return (t, dt) => {
        ray(rayons(540, 860, '#ffd23f', 18, t * 3, .8)); const sa = abs(sin(dt * 9)), v = 6 * sin(t * 60);
        fr.set({ x: 550, y: 1085 - 36 * sa, s: .84, rot: 5 * sin(t * 20), t, face: 'choc', tremble: 6, cordon: false });
        gus.set({ turn: .5, tor: -6, hd: -10, nua: 62 + v, nfa: 48, fua: 96 - v, ffa: 44, hand: 'open', fhand: 'open', v: 'crie', open: .5 + .5 * sin(t * 30), bonnet: false, noeud: true, blink: 0, lift: 20 * sa }, 325, 1330, -1, 1.32, t);
        can.set({ x: 735 + v * .5, y: 1318, s: 1.16, dir: 1, t, face: 'choc', parle: 1, bras: [70, 140 + 3 * v], regard: [.4, -.4], saut: 24 * sa });
        let s = C.bonnet(235, 625 - 40 * sin(Math.min(1, dt) * PI), 1.05, -20 + 12 * sin(t * 9)); for (let i = 0; i < 7; i++) { const k = clamp(dt / 1.4), a = -2.6 + i * .34; s += G(P('M0,-34 C22,-14 18,20 0,36 C-18,20 -22,-14 0,-34 Z', '#19b5b0', 6) + L('M0,-14 V44', OL, 5), 760 + cos(a) * (190 + 260 * out(k)) * (i % 2 ? 1 : .8), 850 + sin(a) * (220 + 130 * out(k)), .9, t * 160 + i * 50); } ob(s);
      };
    });
  }

  // ================================================================ s8 : la nuit
  {
    const sc = scene(world, 's8', 'cut');
    plan(sc, 's8', 'L20-0.1', g => {
      const W = E('g', {}, g); fixe(W, C.cuisine({ nuit: true, evier: false, fenetre: [330, 520] }) + halo(330, 520, 420, '#bcd0ff', .35) + L('M190,800 V1290 M1330,800 V1290', OL, 48) + L('M190,800 V1290 M1330,800 V1290', '#a8683c', 28) + B(190, 820, 1140, 480, '#0d1240', 0, 0, 'opacity=".35"'));
      const can = new Canard(W), pas = vif(W), gus = new C.Gus(W); let d = 'M80,770 H1440 V840 '; for (let i = 0; i < 10; i++) d += `L${1372 - i * 136},${i % 2 ? 850 : 906} L${1304 - i * 136},840 `; fixe(W, P(d + 'L80,840 Z', '#ff6b5e', 9) + L('M80,792 H1440', '#ffb3a8', 9) + C.vaisselle(700, 770, .62, 2)); const ob = vif(W);
      FX.cam(W, [['s8', 540, 860, 1], ['L18%36', 540, 870, 1.05, 0, 'lin'], ['L18%48', 480, 1010, 1.42, 2, 'out'], ['L18%72', 470, 1010, 1.46, 2, 'lin'], ['L18%82', 400, 1000, 1.62, -3, 'out'], ['L19-0.1', 400, 1000, 1.66, -3, 'lin'], ['L19%26', 900, 1055, 1.72, 0, 'io'], ['L20', 900, 1050, 1.86, 0, 'lin']]);
      bruit(g, 'TING !', 770, 470, 120, 8, 'L18%78', 'L19-0.05', '#ffd23f'); bruit(g, 'CLAC CLAC CLAC', 540, 425, 90, -4, 'L19%40', 'L20-0.1', '#9d6be0');
      return t => {
        const lv = io(p(t, 'L18%68', .3)), tr = 2.5 * sin(t * 45);
        gus.set({ turn: .4, tor: 14, hd: -8 + 2 * sin(t * 3), nua: 40, nfa: 60, fua: lerp(50, 104, lv), ffa: lerp(40, 14, lv), nth: 82, nsh: -112, fth: 74, fsh: -104, nft: 30, fft: 30, v: lv > .5 ? 'ruse' : 'peur', look: [.9 * (lv > .5 ? 1 : sin(t * 5)), 0], noeud: true }, 520, 1292, -1, .9, t);
        const [x, y] = gus.at('fhand'); ob(C.louche(x, y, .82, lerp(-70, -14, lv) + 3 * sin(t * 6)) + O(x, y, 21, 19, '#ffd3b0', 7) + (lv > .8 ? etincelle(x - 40, y - 200, 46 * abs(sin(p(t, 'L18%80', .6) * PI))) : ''));
        const cs = .72, cx = 900 + tr, cy = 1296; can.set({ x: cx, y: cy, s: cs, dir: -1, t, face: 'peur', parle: voix(t), bras: [70 + tr * 3, 70 - tr * 3], regard: [.8 * sin(t * 4), 0] }); pas(C.passoire(cx - 3, cy - 424 * cs, .72, 6 + tr * 1.4));
      };
    });
    plan(sc, 'L20-0.1', 'L21-0.08', g => {
      const W = E('g', {}, g); fixe(W, C.cuisine({ nuit: true, evier: false, fenetre: null })); const lu = vif(W), fr = new C.Frigo(W), ray = vif(W), ho = vif(W);
      FX.cam(W, [['L20-0.1', 790, 560, 1.75, 3], ['L20%24', 790, 560, 1.85, -2, 'lin'], ['L20%38', 520, 860, 1, 0, 'io'], ['L20%52', 500, 870, 1.05, 0, 'lin'], ['L20%64', 480, 910, 1.42, -2, 'out'], ['L21', 490, 910, 1.5, -2, 'lin']]);
      bruit(g, 'DONG !', 280, 440, 125, -9, 'L20', 'L20%30', '#ffd23f'); bruit(g, 'CRIIIC…', 790, 430, 96, 7, 'L20%68', 'L21-0.08', '#4fa8ff');
      return t => {
        const o = io(p(t, 'L20%58', .8)), to = io(p(t, 'L20%42', .6)); lu(o ? halo(560, 980, 560, '#aeeaff', .75 * o) : '');
        fr.set({ x: 360, y: 1290, s: 1.42, t, ouvert: 34 * o, tourne: 42 * to, face: 'peur', regard: [.6, 1], tremble: 2 + 3 * o, lum: '#e6fbff' });
        ray(o ? P(`M548,${792} L${548 + 620 * o},${640} L${548 + 620 * o},1420 L548,1212 Z`, '#c9f4ff', 0, `opacity="${(.5 * o).toFixed(2)}"`) : '');
        const c = 14 * sin(t * 6), a = 0; let m = ''; for (let i = 0; i < 12; i++) m += L(`M0,-112 V${i % 3 ? -102 : -92}`, OL, i % 3 ? 7 : 12, `transform="rotate(${i * 30})"`);
        ho(L(`M790,700 L${790 + c * 3},755`, OL, 14) + O(790 + c * 3, 765, 30, 30, '#ffc83a', 8) + G(O(-86, -128, 44, 34, '#ffc83a', 9, 'transform="rotate(-32 -86 -128)"') + O(86, -128, 44, 34, '#ffc83a', 9, 'transform="rotate(32 86 -128)"') + O(0, 0, 156, 156, '#c9713c', 11) + O(0, 0, 126, 126, '#fff8e2', 8) + m + L('M0,8 V-58', OL, 15) + L('M0,8 V-92', OL, 9) + O(0, 0, 13, 13, '#e8343d', 6) + O(-34, 34, 9, 12, OL, 0) + O(34, 34, 9, 12, OL, 0) + O(0, 60, 14, 15, '#7a1420', 6), 790, 560, 1, (t < T('L20%34') ? 5 : 1) * sin(t * 38)));
      };
    });
    // l'ombre : un rond et un énorme chapeau mou, rien d'autre
    const ombre = (x, y, s, r, op = 1) => G(P('M-104,0 C-150,-60 -140,-210 0,-214 C140,-210 150,-60 104,0 Z', '#1a1f5e', 0) + P('M-96,-186 C-104,-240 -170,-250 -168,-318 C-166,-388 -86,-400 -56,-372 C-34,-436 74,-440 92,-376 C140,-408 206,-356 184,-296 C170,-252 104,-240 100,-186 Z', '#1a1f5e', 0), x, y, s, r, `opacity="${op}"`);
    plan(sc, 'L21-0.08', 'L22-0.08', g => {
      const W = E('g', {}, g); fixe(W, B(-700, -500, 2500, 1750, '#3d55b8', 0) + Array.from({ length: 13 }, (_, i) => B(-600 + i * 180, -500, 82, 1750, '#4560c6', 0)).join('') + P('M-100,1130 L230,330 H1180 V1230 H-100 Z', '#b9ecff', 0, 'opacity=".55"') + halo(620, 800, 520, '#e6fbff', .8) + B(-700, 1230, 2500, 1200, '#222f7a', 0) + L('M-700,1230 H1800', OL, 8));
      const om = vif(W), can = new Canard(W), gus = new C.Gus(W), ob = vif(W);
      FX.cam(W, [['L21-0.08', 540, 860, 1.12], ['L21%40', 540, 860, 1.04, 0, 'lin'], ['L21%54', 560, 850, 1.14, 3, 'out'], ['L22', 560, 850, 1.18, 3, 'lin']]);
      return (t, dt) => {
        const k = ressort(p(t, 'L21%8', .7)), gr = io(p(t, 'L21%46', .5)); om(ombre(610 + 26 * sin(t * 3), 1232, 1e-3 + (1.15 + .6 * gr) * k, 4 * sin(t * 4)));
        const tr = 3 * sin(t * 48); can.set({ x: 880 + tr, y: 1300, s: .62, dir: -1, t, face: 'peur', parle: voix(t), bras: [80, 80 + tr * 3], regard: [.6, -1] }); ob(C.passoire(878 + tr, 1300 - 424 * .62, .62, 6 + tr));
        gus.set({ turn: .4, tor: -6, hd: -12, nua: 70, nfa: 90, fua: 66, ffa: 94, v: 'peur', look: [.7, -1], blink: 0, noeud: true }, 235 - tr, 1300, 1, .78, t);
      };
    });
    plan(sc, 'L22-0.08', 's8e', g => {
      const W = E('g', {}, g); fixe(W, B(-700, -400, 2500, 2800, '#2b3a9c', 0)); const ray = vif(W), om = vif(W), can = new Canard(W), ob = vif(W);
      FX.cam(W, [['L22-0.08', 540, 860, 1.25], ['L22%8', 540, 860, 1, 0, 'out'], ['L22%28', 540, 860, 1.04, 0, 'lin'], ['L22%38', 540, 850, 1.22, -4, 'out'], ['L22%54', 540, 850, 1.24, -3, 'lin'], ['L22%62', 540, 860, 1, 0, 'out'], ['L22e', 540, 860, 1.03], ['L22e+0.35', 540, 850, 1.1, 3, 'out'], ['s8e', 540, 850, 1.14, 3, 'lin']]);
      const pan = fixe(g, B(-215, -72, 430, 144, '#ffd23f', 11, 22) + mot('PARTIE 2', 0, 6, 112, '#fff'));
      return t => {
        ray(halo(540, 700, 900, '#aeeaff', .9) + rayons(540, 720, '#d6f6ff', 16, t, .35));
        const c = sin((t - T('L22')) * 2.6), cache = p(t, 'L22%30', .2); om(ombre(540 + 230 * c, 1290 + 12 * sin(t * 9), 1.8, 5 * c) + B(-700, 1250, 2500, 1300, '#1a1f5e', 0));
        const g1 = c < 0; can.set({ x: 540 - 26 * c, y: 1790, s: 2.12, t, face: 'choc', parle: t < T('L22e') ? Math.max(.12, voix(t)) : .5, regard: [0, 0], bras: [cache ? (g1 ? 152 : 100) + 5 * sin(t * 13) : 30, cache ? (g1 ? 100 : 152) + 5 * sin(t * 12) : 30], sq: 1 + .025 * sin(t * 10) });
        ob([[190, 540, 0], [885, 530, .12], [160, 880, .24], [905, 860, .36]].map(([x, y, d], i) => mot('?', x, y + 14 * sin(t * 5 + i), 1 + 170 * ressort((t - T('L22%40') - d) / .3), ['#ffe14a', '#ff7aa8', '#7fe0b8', '#ff9f5a'][i], 14 * sin(t * 4 + i))).join(''));
        const k = ressort((t - T('L22%74')) / .32); pan.style.display = k > 0 ? '' : 'none'; pan.setAttribute('transform', `translate(540,400) rotate(${(-4 + 2 * sin(t * 6)).toFixed(1)}) scale(${k.toFixed(3)})`);
      };
    });
  }
};

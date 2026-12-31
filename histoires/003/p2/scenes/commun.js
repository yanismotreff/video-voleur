// Personnages, animaux, décors et accessoires communs de « Payé avec un arbre mort ».
// Tout est dessiné en chaînes SVG ; les personnes sont des marionnettes Toon habillées à la main (classe Perso).
(() => {
  const OL = '#17111b', R = Math.PI / 180, E = Toon.E;
  const n = x => Math.round(x * 10) / 10;
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const sin = Math.sin, cos = Math.cos;

  // ---- petites briques SVG (chaînes)
  const P = (d, f, sw = 6, x = '') => `<path d="${d}" fill="${f}" ${sw ? `stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${x}/>`;
  const C = (x, y, rx, ry, f, sw = 6, a = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(Math.max(0, rx))}" ry="${n(Math.max(0, ry))}" fill="${f}" ${sw ? `stroke="${OL}" stroke-width="${sw}"` : ''} ${a}/>`;
  const B = (x, y, w, h, f, sw = 6, rx = 0, a = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" rx="${rx}" fill="${f}" ${sw ? `stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"` : ''} ${a}/>`;
  const Li = (d, col, w, a = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;
  const Tr = (d, col, w, o = 12) => Li(d, OL, w + o) + Li(d, col, w);           // trait épais avec contour
  const G = (s, x = 0, y = 0, k = 1, r = 0, a = '') => `<g transform="translate(${n(x)},${n(y)}) rotate(${n(r)}) scale(${Array.isArray(k) ? k.map(v => v.toFixed(3)).join(',') : k.toFixed(3)})" ${a}>${s}</g>`;
  const Tx = (s, x, y, size, f = OL, a = '', font = 'Bangers') => `<text x="${n(x)}" y="${n(y)}" text-anchor="middle" font-family="${font}" font-size="${size}" fill="${f}" ${a}>${s}</text>`;
  const mk = (parent, html = '') => { const g = E('g', {}, parent); if (html) g.innerHTML = html; return g; };
  const rng = FX.rnd;

  // ---- expressions : sourcils (intérieur, extérieur), paupières haut/bas, taille des yeux, bouche
  const X = {
    neutre: {b: [0, 0], hi: .14, lo: 0, w: 1, m: 'plat'}, doux: {b: [-4, -1], hi: .12, lo: .05, w: 1, m: 'sourire'},
    joie: {b: [-6, -4], heureux: 1, m: 'grand'}, ravi: {b: [-9, -7], hi: 0, lo: 0, w: 1.15, m: 'grand', eclat: 1},
    triste: {b: [-9, 6], hi: .32, lo: 0, w: 1, m: 'moue'}, gene: {b: [-8, 3], hi: .1, lo: .1, w: 1, m: 'biais'},
    surpris: {b: [-13, -11], hi: 0, lo: 0, w: 1.2, m: 'o', iris: .85}, cri: {b: [-12, -9], hi: 0, lo: 0, w: 1.26, m: 'cri', iris: .75},
    peur: {b: [-13, 2], hi: 0, lo: 0, w: 1.22, m: 'tremble', iris: .62}, avale: {b: [-12, 4], hi: 0, lo: .05, w: 1.12, m: 'avale', iris: .8},
    effort: {b: [7, -3], hi: .32, lo: .2, w: 1, m: 'serre'}, malin: {b: [3, -8], hi: .22, lo: .15, w: 1, m: 'coin'},
    mechant: {b: [10, -7], hi: .3, lo: .08, w: 1, m: 'mechant'}, rire: {b: [4, -8], heureux: 1, m: 'cri'},
    decide: {b: [8, -4], hi: .16, lo: .06, w: 1.05, m: 'ferme'}, rage: {b: [11, -6], hi: .22, lo: .15, w: 1.1, m: 'serre', iris: .7},
    emu: {b: [-12, 3], hi: .06, lo: .16, w: 1.12, m: 'sourire', eclat: 1},
    dort: {b: [0, 0], ferme: 1, m: 'plat'}, pleure: {b: [-13, 6], ferme: 1, m: 'cri'}, croque: {b: [-6, -3], heureux: 1, m: 'mache'},
  };

  const LOOKS = {
    firmin: {toon: {skin: '#d9935c', skinD: '#b06f40', top: 'tee', shirt: '#fbf6ea', shirtD: '#d8d0c0', trim: '#fbf6ea', num: null, legs: 'pants', pants: '#7ba7cf',
      shoe: '#ffd02e', shoeD: '#d9a010', sole: '#8a6414', hairStyle: 'bald', build: .74}, L: {ua: 112, fa: 106, th: 134, sh: 130, tor: 190}, jambe: 44,
      iris: '#2fa84f', oeil: [14.5, 17.5], poil: '#d9541e', poilD: '#a83a10', sourcil: 8, bouche: 1.05},
    noir: {toon: {skin: '#f3d3bd', skinD: '#d9a68c', top: 'shirt', shirt: '#fbf6ea', shirtD: '#cfc7ba', trim: '#fff', num: null, legs: 'pants', pants: '#3a3145',
      shoe: '#241c2b', shoeD: '#120d17', sole: '#6b5a78', hairStyle: 'bald', build: 1.5}, L: {ua: 84, fa: 76, th: 64, sh: 62, tor: 165, hr: 60}, jambe: 58,
      iris: '#6b4a2a', oeil: [12, 13.5], poil: '#8d8a94', poilD: '#66636e', sourcil: 14, bouche: 1.25},
    fille: {toon: {kid: true, skin: '#8a5433', skinD: '#673a20', top: 'tee', shirt: '#ff8a1f', shirtD: '#d9660a', trim: '#ff8a1f', num: null, shorts: '#ff8a1f', shortsD: '#d9660a', stripe: false,
      shoe: '#8b5a2b', shoeD: '#6a4018', sole: '#3a2412', sock: null, hair: '#1f1722', hairStyle: 'short'}, L: {},
      iris: '#9a5f24', oeil: [15.5, 18.5], poil: '#1f1722', poilD: '#3a2c40', sourcil: 6.5, bouche: 1},
    // la voisine dix ans plus tard : mêmes couettes, salopette orange
    jeune: {toon: {skin: '#8a5433', skinD: '#673a20', top: 'tee', shirt: '#fff6dc', shirtD: '#ddcfae', trim: '#fff6dc', num: null, legs: 'pants', pants: '#ff8a1f',
      shoe: '#8b5a2b', shoeD: '#6a4018', sole: '#3a2412', hair: '#1f1722', hairStyle: 'short', build: .78}, L: {tor: 160, hr: 52}, jambe: 46,
      iris: '#9a5f24', oeil: [15, 18], poil: '#1f1722', poilD: '#3a2c40', sourcil: 6.5, bouche: 1},
  };

  // ---- marionnette Toon habillée : regard, bouche, chapeau et costume redessinés à chaque image
  class Perso {
    constructor(parent, type, o = {}) {
      const d = this.d = LOOKS[type], T = this.t = new Toon(parent, {...d.toon, ...(o.toon || {}), back: !!o.dos});
      this.type = type; this.o = o; this.ph = o.ph || 0;
      Object.assign(T.L, d.L);
      if (d.jambe) for (const l of [T.nLeg, T.fLeg]) {
        for (const [k, w] of [['olT', 12], ['fT', 0]]) l[k].setAttribute('stroke-width', d.jambe + w);
        for (const [k, w] of [['olS', 12], ['fS', 0]]) l[k].setAttribute('stroke-width', d.jambe * .86 + w);
      }
      const h = T.head;
      for (const e of [...h.eyes.flatMap(e => [e.w, e.p, e.s, e.lid]), ...h.brows, h.nose, h.mouth, h.teeth, h.tongue]) e.setAttribute('visibility', 'hidden');
      this.cost = E('g', {}, T.body); T.body.insertBefore(this.cost, h.g);
      this.arr = E('g', {}); h.g.insertBefore(this.arr, h.g.firstChild);
      this.av = E('g', {}, h.g);
      this.entre = E('g', {}); T.body.insertBefore(this.entre, T.nArm.g);   // objet serré entre le corps et le bras
      if (o.dos) for (const b of [T.nArm.g, T.fArm.g]) T.body.insertBefore(b, T.body.firstChild);
      if (o.sansF) T.fArm.g.style.display = 'none';     // bras remplacé par une grande main au premier plan
      if (o.sansN) T.nArm.g.style.display = 'none';
      if (o.brasDevant) T.body.insertBefore(T.fArm.g, T.nArm.g);
      this.botte = [T.nLeg, T.fLeg].map(l => { const g = E('g', {}); l.g.insertBefore(g, l.shoe); return g; });
      this.piece = [T.nLeg, T.fLeg].map(l => E('g', {}, l.g));
    }
    at(k) { return this.t.at(k); }
    // pose par la position de la tête : pratique pour les gros plans
    tete(pose, hx, hy, dir, s, t) { this.set(pose, 0, 0, dir, s, t); const h = this.at('head'); return this.set(pose, hx - h[0], hy - h[1], dir, s, t); }
    set(pose, x, y, dir = 1, s = 1, t = 0) {
      const T = this.t, p = {...pose}, ph = this.ph;
      p.tor = (p.tor ?? 3) + .9 * sin(t * 2.3 + ph); p.hd = (p.hd ?? 0) + .8 * sin(t * 1.7 + ph);
      p.turn = (p.turn ?? .35) < .7 ? Math.min(p.turn ?? .35, .5) : Math.max(p.turn, .98);   // entre les deux, les membres proches s'écrasent
      p.sq = (p.sq ?? 1) * (1 + .007 * sin(t * 2.3 + ph));
      if (p.blink == null) p.blink = ((t + ph + 1) % 3.1) < .13 ? 1 : 0;
      T.set(p, x, y, dir, s, t);
      const turn = clamp(T.p.turn), bd = T.o.build * (T.o.kid ? .72 : 1), q = T.p;
      this.cost.setAttribute('transform', `rotate(${n(q.tor)})`);
      this.cost.innerHTML = this.costume(p, turn, bd, t);
      const [a, v] = this.visage(p, turn, t); this.arr.innerHTML = a; this.av.innerHTML = v;
      if (this.type === 'firmin') {
        const mN = clamp(1 - 4 * (turn - .5), -1, 1), L = T.L;
        [[lerp(0, -24 * bd, turn), q.nth, q.nsh, mN], [lerp(3, 24 * bd, turn), q.fth, q.fsh, 1]].forEach(([hx, th, sh, m], i) => {
          const k = [hx + sin(th * R) * m * L.th, cos(th * R) * L.th], an = [k[0] + sin((th + sh) * R) * m * L.sh, k[1] + cos((th + sh) * R) * L.sh];
          const at = u => `${n(lerp(k[0], an[0], u))},${n(lerp(k[1], an[1], u))}`;
          this.botte[i].innerHTML = Li(`M${at(.5)} L${at(1.09)}`, OL, 58, 'style="stroke-linecap:butt"') + Li(`M${at(.54)} L${at(1.09)}`, '#ffd02e', 46, 'style="stroke-linecap:butt"') + Li(`M${at(.54)} L${at(.64)}`, '#fff0a0', 46, 'style="stroke-linecap:butt"');
          const gauche = !this.o.neuf && (dir > 0 ? i === 1 : i === 0);
          this.piece[i].innerHTML = gauche ? G(B(-17, -18, 34, 36, '#ffd02e', 4, 4) + Li('M-11,-12 h5 M4,-12 h6 M-11,11 h6 M4,11 h6', '#8a6414', 3), k[0], k[1], 1, -th + 5) : '';
        });
      }
      return this;
    }
    costume(p, turn, bd, t) {
      const L = this.t.L, Lt = L.tor, hs = lerp(42, 80, turn) * bd, hc = lerp(46, 72, turn) * bd, hw = lerp(38, 56, turn) * bd * (this.t.o.kid ? 1.1 : 1), f = lerp(12, 0, turn);
      if (this.type === 'firmin' || this.type === 'jeune') {
        const bl = this.type === 'jeune' ? '#ff8a1f' : '#7ba7cf', bw = hc * .78, x = f * .8, y1 = -Lt * .6;
        const bas = P(`M${n(-hw - 3)},12 L${n(hw + f * .3 + 3)},12 L${n(hc + f * .8)},${n(-Lt * .3)} L${n(-hc)},${n(-Lt * .3)} Z`, bl, 5);
        if (this.o.dos) return bas + Tr(`M${n(-hw * .7)},${n(-Lt * .3)} L${n(hs * .55)},${n(-Lt * .96)} M${n(hw * .7)},${n(-Lt * .3)} L${n(-hs * .55)},${n(-Lt * .96)}`, bl, 13, 9);
        return Tr(`M${n(x - bw * .72)},${n(y1 + 8)} L${n(-hs * .46 + f * .4)},${n(-Lt * .97)} M${n(x + bw * .72)},${n(y1 + 8)} L${n(hs * .5 + f * .5)},${n(-Lt * .97)}`, bl, 12, 9) + bas
          + P(`M${n(x - bw)},${n(-Lt * .28)} L${n(x - bw * .9)},${n(y1)} L${n(x + bw * .9)},${n(y1)} L${n(x + bw)},${n(-Lt * .28)}`, bl, 5) + B(x - bw - 4, -Lt * .3 + 3, bw * 2 + 8, 14, bl, 0)
          + P(`M${n(x - bw * .5)},${n(-Lt * .48)} h${n(bw)} v24 q0,10 -10,10 h${n(-bw + 20)} q-10,0 -10,-10 Z`, this.type === 'jeune' ? '#ffa64a' : '#6794bd', 4)
          + C(x - bw * .72, y1 + 9, 6, 6, '#ffd02e', 3) + C(x + bw * .72, y1 + 9, 6, 6, '#ffd02e', 3);
      }
      if (this.type === 'noir') {
        const v = p.ventre || 0, cx = f * .9, rx = hc * 1.16, cy = -Lt * .34 + v, ry = Lt * .5;
        const us = this.o.use;
        let s = C(cx, cy, rx, ry, us ? '#8d759c' : '#7b3fa8', 6) + P(`M${n(cx - rx * .82)},${n(cy + ry * .5)} Q${n(cx - rx * .3)},${n(cy + ry * 1.02)} ${n(cx + rx * .3)},${n(cy + ry * .92)} Q${n(cx - rx * .4)},${n(cy + ry * .8)} ${n(cx - rx * .82)},${n(cy + ry * .5)} Z`, us ? '#6c5879' : '#592a80', 0);
        s += P(`M${n(cx - rx * .42)},${n(cy - ry * .93)} L${n(cx)},${n(cy - ry * .2)} L${n(cx + rx * .42)},${n(cy - ry * .93)} Q${n(cx)},${n(cy - ry * 1.12)} ${n(cx - rx * .42)},${n(cy - ry * .93)} Z`, '#fbf6ea', 5);
        s += Li(`M${n(cx)},${n(cy - ry * .2)} V${n(cy + ry * .98)}`, OL, 4) + [0, .32, .64].map(k => C(cx + 9, cy + ry * k, 6, 6, '#ffc83a', 3)).join('');
        if (us) s += G(B(-20, -18, 40, 36, '#b99a6a', 4, 3) + Li('M-14,-12 h6 M4,-12 h7 M-14,12 h6 M4,12 h7', OL, 3), cx - rx * .52, cy + ry * .28, 1, -9) + G(B(-15, -15, 30, 30, '#7d8a5a', 4, 3) + Li('M-9,-9 h5 M4,9 h5', OL, 3), cx + rx * .58, cy - ry * .1, 1, 12)
          + [[-.2, .62, 15], [.3, .5, 11], [-.66, -.2, 10], [.45, .72, 13]].map(q => C(cx + rx * q[0], cy + ry * q[1], q[2], q[2] * .6, '#d9c39a', 0, 'opacity=".75"')).join('');
        if (p.cle !== 0 && !us) s += Li(`M${n(-hs * .34)},${n(-Lt * .98)} Q${n(cx - 24)},${n(cy - ry * .5)} ${n(cx - 6)},${n(cy - ry * .3)} M${n(hs * .4)},${n(-Lt * .98)} Q${n(cx + 26)},${n(cy - ry * .5)} ${n(cx - 2)},${n(cy - ry * .3)}`, '#c98a10', 5) + G(cle(), cx - 4, cy - ry * .3, .62, 6 * sin(t * 2.6));
        return s;
      }
      const po = p.poche || 0, sw = 5 * sin(t * 2.4 + this.ph) + (p.vent || 0), yb = 62;
      return P(`M${n(-hs * .8)},${n(-Lt * .84)} Q0,${n(-Lt * .7)} ${n(hs * .8 + f)},${n(-Lt * .84)} L${n(hc * .95 + f)},${n(-Lt * .35)} Q${n(64 + sw)},20 ${n(68 + sw)},${yb} Q0,${yb + 14} ${n(-64 + sw)},${yb} Q${n(-60 + sw)},20 ${n(-hc * .95)},${n(-Lt * .35)} Z`, '#ff8a1f', 5)
        + P(`M${n(-62 + sw)},${yb - 3} Q${n(-56 + sw)},20 ${n(-hc * .95 + 3)},${n(-Lt * .35)} l14,4 Q${n(-42 + sw)},24 ${n(-44 + sw)},${yb + 3} Z`, '#d9660a', 0)
        + (po ? [-24, -6, 12, 28, 2].map((a, i) => G(noyau(), a + f * .5, -22 - (i % 2) * 8 - po * 8, .42, a * 3)).join('') : '')
        + (this.o.dos ? '' : P(`M${n(-34 - po * 12 + f * .5)},-16 H${n(34 + po * 12 + f * .5)} Q${n(44 + po * 26)},${n(34 + po * 14)} ${n(f * .5)},${n(38 + po * 20)} Q${n(-44 - po * 26)},${n(34 + po * 14)} ${n(-34 - po * 12 + f * .5)},-16 Z`, '#ffa64a', 5));
    }
    visage(p, turn, t) {
      const d = this.d, ty = this.type, r = this.t.L.hr, rx = r * .92, ry = r * 1.05, fs = lerp(14, 0, turn), sk = d.toon.skin, skD = d.toon.skinD;
      const F = X[p.face] || X.neutre, [ew, eh] = d.oeil, w = F.w || 1, dos = this.o.dos;
      let a = '', v = '', sourcils = '';
      // yeux
      const ey = ty === 'fille' ? 0 : -5, ex = [fs - lerp(14, 20, turn), fs + lerp(21, 20, turn)], k2 = [1, lerp(.78, 1, turn)];
      const lx = (p.look || 0) * ew * .34, ly = (p.regy || 0) * eh * .34;
      if (!dos) {
        if (ty !== 'firmin') v += C(ex[0] - 9, ey + 24, 12, 8, ty === 'noir' ? '#ee5f5f' : '#c4653c', 0, 'opacity=".75"') + C(ex[1] + 9, ey + 24, 12 * k2[1], 8, ty === 'noir' ? '#ee5f5f' : '#c4653c', 0, 'opacity=".75"');
        ex.forEach((x, i) => {
          const W = ew * w * k2[i], H = eh * w;
          if (F.heureux) v += Li(`M${n(x - W)},${n(ey + 5)} Q${n(x)},${n(ey - H)} ${n(x + W)},${n(ey + 5)}`, OL, 6);
          else if (F.ferme || p.blink > .85) v += C(x, ey, W, H * .8, sk, 0) + Li(`M${n(x - W)},${n(ey)} Q${n(x)},${n(ey + 9)} ${n(x + W)},${n(ey)}`, OL, 5.5);
          else {
            const ir = ew * .64 * (F.iris || 1);
            v += C(x, ey, W, H, '#fffdf6', 0) + C(x + lx + (turn < .6 ? 2 : 0), ey + ly, ir * k2[i], ir * 1.08, d.iris, 2) + C(x + lx + (turn < .6 ? 2 : 0), ey + ly, ir * .55 * k2[i], ir * .6, OL, 0)
              + C(x + lx + 4, ey + ly - 5, ir * .32, ir * .32, '#fff', 0) + (F.eclat ? C(x + lx - 4, ey + ly + 4, 2.4, 2.4, '#fff', 0) : '');
            const lid = (yl, haut) => { const xx = W * Math.sqrt(Math.max(0, 1 - (yl / H) ** 2)); return P(`M${n(x - xx)},${n(ey + yl)} A${n(W)},${n(H)} 0 ${(yl > 0) === haut ? 1 : 0} ${haut ? 1 : 0} ${n(x + xx)},${n(ey + yl)} Z`, sk, 3); };
            if (F.hi) v += lid(-H + 2 * H * F.hi, true);
            if (F.lo) v += lid(H - 2 * H * F.lo, false);
            v += C(x, ey, W, H, 'none', 4);
          }
          const inn = i === 0 ? 1 : -1, by = ey - eh * Math.max(1, w) - (ty === 'noir' ? 6 : 9), bw = (ew + 2) * k2[i];
          sourcils += (d.sourcil > 7 ? Li(`M${n(x - bw * inn)},${n(by + F.b[1])} L${n(x + bw * inn)},${n(by + F.b[0])}`, OL, d.sourcil + 6) : '') + Li(`M${n(x - bw * inn)},${n(by + F.b[1])} L${n(x + bw * inn)},${n(by + F.b[0])}`, d.sourcil > 7 ? d.poil : OL, d.sourcil);
        });
        // bouche
        const mx = fs + lerp(6, 0, turn), my = ry * (ty === 'fille' ? .58 : .62), op = p.open || 0, m = d.bouche, noirB = '#4a0f1a';
        let b = '';
        const dents = `<path d="M-15,-7 H15 L12,0 H-12 Z" fill="#fffdf6"/>` + (ty === 'fille' ? B(1, -8, 8, 9, noirB, 0) : '');
        switch (F.m) {
          case 'plat': b = Li('M-11,0 Q0,2 11,-1', OL, 5); break;
          case 'sourire': b = Li('M-14,-4 Q0,12 14,-5', OL, 5); break;
          case 'moue': b = Li('M-13,6 Q0,-7 13,6', OL, 5); break;
          case 'biais': b = Li('M-13,3 Q-4,-5 3,1 T14,-3', OL, 5); break;
          case 'ferme': b = Li('M-13,1 L13,-1 M-8,9 Q0,6 8,8', OL, 4.5); break;
          case 'coin': b = Li('M-13,3 Q4,9 16,-8', OL, 5); break;
          case 'o': b = C(0, 3, 8, 10, noirB, 4.5); break;
          case 'avale': b = Li(`M-9,2 Q-3,${n(-4 + 3 * sin(t * 9))} 1,2 T10,2`, OL, 5); break;
          case 'tremble': b = P(`M-16,2 Q-8,${n(-6 + 2 * sin(t * 26))} 0,-3 T16,2 Q8,12 0,${n(9 + 2 * sin(t * 26))} T-16,2 Z`, '#fffdf6', 4) + Li('M-9,3 H9', OL, 2.5); break;
          case 'grand': b = P('M-18,-8 Q0,-4 18,-8 Q15,17 0,18 Q-15,17 -18,-8 Z', noirB, 4.5) + dents + P('M-8,13 Q0,6 8,13 Q0,18 -8,13 Z', '#e0606a', 0); break;
          case 'mache': b = C(0, 2, 12 + 3 * sin(t * 16), 8, sk, 4.5) + Li('M-7,2 Q0,6 7,1', OL, 4); break;
          case 'cri': { const h = 18 + op * 12; b = P(`M-17,-8 Q0,-12 17,-8 Q17,${h} 0,${h + 2} Q-17,${h} -17,-8 Z`, noirB, 4.5) + dents + P(`M-9,${h - 3} Q0,${h - 13} 9,${h - 3} Q0,${h + 2} -9,${h - 3} Z`, '#e0606a', 0); break; }
          case 'serre': b = B(-16, -6, 32, 13, '#fffdf6', 4.5, 5) + Li('M-8,-5 V6 M0,-5 V6 M8,-5 V6 M-15,0 H15', OL, 2.2); break;
          case 'mechant': b = P('M-20,-7 Q0,8 21,-13 Q17,14 0,14 Q-13,13 -20,-7 Z', '#fffdf6', 4.5) + Li('M-9,-1 V11 M0,2 V14 M9,-2 V12', OL, 2.2); break;
        }
        const nx = fs + lerp(14, 0, turn), ny = ry * .2;
        if (ty === 'noir') v += P(`M${n(mx - 13)},${n(ry * .84)} Q${n(mx)},${n(ry * .78)} ${n(mx + 13)},${n(ry * .84)} L${n(mx + 5 + 2 * sin(t * 3))},${n(ry * 1.5)} Z`, d.poil, 5);
        v += G(b, mx, my + (ty === 'firmin' ? 4 : 0), m);
        if (ty === 'firmin') {
          const mo = p.mo ?? (F.m === 'grand' ? .8 : F.m === 'moue' ? -.2 : 0), e = 27 - mo * 38 + 1.5 * sin(t * 2.3), half = `M0,-7 C12,-17 34,-13 40,${n(4 - mo * 6)} Q${n(47 + mo * 6)},${n(e * .6)} ${n(41 + mo * 7)},${n(e + 8)} Q32,${n(e * .5 + 2)} 22,7 Q10,12 0,5 Z`;
          v += G(P(half, d.poil, 4.5) + G(P(half, d.poil, 4.5), 0, 0, [-1, 1]) + Li('M9,-5 Q22,-6 30,3 M-9,-5 Q-22,-6 -30,3', d.poilD, 3), nx * .75, ny + 16, [lerp(.86, 1, turn), 1]);
          v += C(nx, ny + 1, 10, 13, '#e2a06a', 4.5) + C(nx + 3, ny - 4, 3, 3.5, '#f7c79a', 0);
        } else if (ty === 'noir') v += C(nx, ny + 2, 13, 11, '#ee8f80', 4.5) + C(nx + 4, ny - 2, 3.5, 3, '#fff', 0, 'opacity=".7"');
        else v += Li(`M${n(nx - 7)},${n(ny + 6)} Q${n(nx)},${n(ny + 13)} ${n(nx + 7)},${n(ny + 6)}`, skD, 5);
        if (p.sueur) for (let i = 0; i < 3; i++) { const q = (t * .8 + i / 3) % 1, X0 = [-rx * .8, rx * .75, -rx * .35][i]; v += `<g opacity="${n(p.sueur * (1 - q * .5))}">` + G(goutte(), X0, -ry * .35 + q * 70, .5) + '</g>'; }
        if (p.larme) for (let i = 0; i < 2; i++) { const q = (t * .7 + i * .5) % 1; v += G(goutte(), ex[i] + (i ? 6 : -6), ey + 18 + q * 46, .5); }
      }
      // cheveux et coiffes
      if (ty === 'firmin') {
        const poil = d.poil, ch = p.chap || 0, bob = 1.5 * sin(t * 2.3);
        if (dos) v += P(`M${-rx - 2},-10 C${-rx},-70 ${rx},-70 ${rx + 2},-10 L${rx + 6},22 L${rx - 6},18 L${rx - 10},40 L${rx - 24},32 L16,52 L2,38 L-14,52 L${-rx + 22},32 L${-rx + 8},40 L${-rx + 6},18 L${-rx - 6},22 Z`, poil, 5);
        else {
          a += P(`M${-rx + 6},-40 L${-rx - 16},-24 L${-rx - 4},-16 L${-rx - 20},4 L${-rx - 3},4 L${-rx - 12},26 L${-rx + 16},18 Z M${rx - 6},-40 L${rx + 14},-24 L${rx + 3},-16 L${rx + 16},4 L${rx - 12},14 Z`, poil, 5);
          v += P(`M${-rx - 1},-44 L${-rx + 1},2 L${-rx + 9},-14 L${-rx + 15},-2 L${-rx + 22},-30 Z`, poil, 4);
          if (this.o.nu) v += P(`M${-rx - 4},-8 L${-rx - 18},-34 L${-rx - 4},-36 L${-rx - 8},-66 L-26,-56 L-22,-90 L-2,-64 L18,-92 L22,-62 L46,-72 L40,-46 L${rx + 14},-38 L${rx},-12 L34,-38 L18,-30 L4,-42 L-12,-30 L-28,-40 Z`, poil, 5);
        }
        if (this.o.neuf && !dos) v += Li(`M${-rx - 6},-14 l-6,15 M${-rx + 5},-32 l3,24 M${rx + 5},-20 l7,13`, '#fff', 5);   // quelques cheveux blancs
        if (!this.o.nu) v += G(chapPaille(this.o.neuf), fs * .3, -51 + ch * 60 + bob, 1, -3 - ch * 2);
      } else if (ty === 'noir') {
        a += P(`M${-rx + 8},-30 L${-rx - 12},-6 L${-rx - 2},22 L${-rx + 16},14 Z M${rx - 8},-30 L${rx + 12},-6 L${rx + 2},18 Z`, d.poil, 5);
        if (this.o.tete) v += Li('M-28,-42 q10,-9 24,-9', '#fff', 5, 'opacity=".6"');   // tête nue
        else v += G(chapNoir(this.o.use), fs * .3, -50 + (p.chap || 0) * 44, 1, (p.chapr || 0) + sin(t * 2.3));
      } else {
        const sw = 5 * sin(t * 3.1 + this.ph) + (p.couette || 0);
        const pom = i => { const m = [[0, -20, 21], [19, -9, 20], [22, 13, 20], [4, 24, 21], [-17, 15, 19], [-18, -8, 18]]; return m.map(q => C(q[0], q[1], q[2] + 5, q[2] + 5, OL, 0)).join('') + m.map(q => C(q[0], q[1], q[2], q[2], '#2b2031', 0)).join('') + C(2, 2, 24, 24, '#2b2031', 0) + Li('M-8,-16 q8,-8 16,0 M8,4 q8,-6 14,2 M-12,10 q8,-6 14,4', '#57455f', 4); };
        a += G(pom(), -rx * 1.28, -ry * .42, 1, sw) + G(pom(), rx * 1.28, -ry * .42, [-1, 1], -sw);
        if (dos) v += P(`M${n(-rx)},${n(-ry * .1)} C${n(-rx)},${n(-ry * 1.08)} ${n(rx)},${n(-ry * 1.08)} ${n(rx)},${n(-ry * .1)} C${n(rx)},${n(ry * .6)} ${n(rx * .5)},${n(ry * .9)} 0,${n(ry * .9)} C${n(-rx * .5)},${n(ry * .9)} ${n(-rx)},${n(ry * .6)} ${n(-rx)},${n(-ry * .1)} Z`, '#2b2031', 5) + Li(`M0,${n(-ry * .8)} V${n(ry * .8)}`, '#57455f', 4);
        v += Li(`M${n(fs * .4)},${n(-ry * .52)} Q${n(fs * .2)},${n(-ry * .8)} 0,${n(-ry * .88)}`, '#57455f', 3.5) + C(-rx * .93, -ry * .38, 7, 11, '#ff8a1f', 4) + C(rx * .93, -ry * .38, 7, 11, '#ff8a1f', 4);
      }
      if ((p.chap || 0) < .3) v += sourcils;      // sourcils par-dessus le chapeau : l'expression reste lisible
      return [a, v];
    }
  }

  // ---- accessoires
  const goutte = (f = '#8fdcff') => P('M0,-24 Q20,4 14,14 Q0,28 -14,14 Q-20,4 0,-24 Z', f, 5) + C(-4, 8, 3.5, 5, '#fff', 0);
  const cle = () => C(0, 22, 21, 21, 'none', 22) + `<ellipse cx="0" cy="22" rx="21" ry="21" fill="none" stroke="#ffc83a" stroke-width="12"/>` + Tr('M0,46 V108 M0,84 H20 M0,104 H24', '#ffc83a', 11, 10);
  const noyau = () => P('M0,-30 Q26,-14 22,10 Q14,32 0,34 Q-16,32 -22,10 Q-26,-14 0,-30 Z', '#a9662e', 5) + Li('M-8,-12 q6,10 0,22 M8,-14 q-4,12 4,24 M-1,16 v8', '#6d3b14', 4);
  const peche = (croc = 0) => P('M0,-30 C34,-44 50,-6 30,22 Q14,40 0,34 Q-14,40 -30,22 C-50,-6 -34,-44 0,-30 Z', '#ffc21f', 5) + P('M12,-30 C34,-36 44,-4 28,18 Q18,32 6,34 Q28,8 12,-30 Z', '#ff8f2b', 0) + Li('M0,-28 Q-10,0 0,24', '#d9720a', 4) + C(-17, -12, 6, 9, '#fff6c4', 0)
    + P('M0,-30 Q6,-52 32,-48 Q26,-28 0,-30 Z', '#4fcf3a', 4.5) + (croc ? P('M44,-24 Q22,-18 24,-6 Q12,2 24,10 Q22,24 42,24 L60,0 Z', '#fff0b8', 5) : '');
  const piece = (r = 30) => C(0, 0, r, r, '#d9dde6', 6) + C(0, 0, r * .7, r * .7, '#ffc83a', 3) + Tx('2', 0, r * .36, r * 1.05, '#7a4b06') + Li(`M${n(-r * .72)},${n(-r * .3)} Q${n(-r * .55)},${n(-r * .7)} ${n(-r * .2)},${n(-r * .8)}`, '#fff', r * .09);
  const sou = (r = 22) => C(0, 0, r, r, '#ffc83a', 5) + C(0, 0, r * .6, r * .6, '#ffe07a', 0) + Tx('€', 0, r * .42, r * 1.2, '#a8690a');
  const billet = (v = '') => B(-62, -34, 124, 68, '#8fd68a', 5, 6) + B(-50, -23, 100, 46, '#c4f0b8', 0, 4) + C(0, 0, 19, 19, '#8fd68a', 3) + (v ? Tx(v, 0, 17, 50, '#1f5a2a', 'stroke="#fff" stroke-width="6" paint-order="stroke"') : '');
  const verre = (niv = 1, w = 1) => { const h = 96, y = -h * niv * .86; return (niv > 0 ? P(`M${n(-28 - 8 * niv * .86)},${n(y)} Q0,${n(y + 6)} ${n(28 + 8 * niv * .86)},${n(y)} L28,-4 H-28 Z`, '#5fd0f5', 0) : '') + P('M-38,-98 L-28,0 H28 L38,-98', 'rgba(230,250,255,.35)', 6) + Li('M-22,-80 L-17,-20', '#fff', 6, 'opacity=".8"'); };
  const pot = (vide = 1) => P('M-44,-62 L-32,0 H32 L44,-62 Z', '#d2693a', 6) + P('M-38,-56 L-28,-5 H-14 L-20,-56 Z', '#e88a58', 0) + C(0, -66, 52, 15, '#e07a48', 6) + C(0, -66, 38, 9, vide ? '#5a2814' : '#7a4a24', 4);
  const confiture = () => P('M-34,-70 Q-42,-62 -42,-48 V-8 Q-42,0 -34,0 H34 Q42,0 42,-8 V-48 Q42,-62 34,-70 Z', '#ffb11f', 6) + P('M-34,-54 V-14', 'none', 0) + Li('M-30,-52 V-18', '#ffe89a', 7) + B(-24, -42, 50, 28, '#fff6dc', 4, 4) + G(peche(), 1, -28, .27) + B(-38, -88, 76, 20, '#e2483a', 5, 5);
  const etincelle = (f = '#fff') => P('M0,-40 Q5,-5 40,0 Q5,5 0,40 Q-5,5 -40,0 Q-5,-5 0,-40 Z', f, 0);
  const pelle = () => Tr('M0,0 V-250', '#b97a3e', 13) + Tr('M-22,-262 H22', '#b97a3e', 13) + P('M-34,-4 H34 V44 Q30,86 0,98 Q-30,86 -34,44 Z', '#b9c2cf', 6) + Li('M-20,10 V46', '#fff', 6);
  const pioche = () => Tr('M0,30 V-250', '#b97a3e', 14) + P('M-96,-206 Q-50,-262 0,-258 Q50,-262 96,-206 Q50,-232 0,-228 Q-50,-232 -96,-206 Z', '#b9c2cf', 6);
  const seau = () => Li('M-58,-108 Q0,-210 58,-108', OL, 9) + P('M-62,-110 L-46,0 H46 L62,-110 Z', '#8fa3b5', 7) + P('M-54,-102 L-40,-5 H-22 L-30,-102 Z', '#c0d0dc', 0) + C(0, -110, 62, 17, '#4a5866', 7) + Li('M-52,-50 Q0,-40 53,-50', OL, 5);
  const arrosoir = () => Tr('M60,-70 L140,-130', '#3fae8f', 18) + P('M126,-152 L166,-124 L150,-108 L118,-134 Z', '#3fae8f', 6) + Li('M-60,-90 Q-130,-70 -58,-14', OL, 14) + P('M-62,-110 H62 L70,0 H-70 Z', '#4cc7a4', 7) + C(0, -110, 62, 15, '#1f6b58', 6);
  const lanterne = () => Li('M-24,8 Q0,-34 24,8', OL, 6) + B(-26, 8, 52, 14, '#5a4a3a', 5, 4) + B(-22, 22, 44, 54, '#ffe27a', 5) + P('M0,30 Q14,52 0,66 Q-14,52 0,30 Z', '#ff8f2b', 0) + B(-28, 76, 56, 14, '#5a4a3a', 5, 4);
  const coffre = () => P('M-110,-70 Q-110,-130 -60,-130 H60 Q110,-130 110,-70 Z', '#ffcf3a', 7) + B(-110, -74, 220, 82, '#f0a81a', 7, 4) + B(-78, -128, 22, 134, '#c4780a', 5) + B(56, -128, 22, 134, '#c4780a', 5) + B(-22, -92, 44, 46, '#fff0a8', 6, 6) + C(0, -70, 7, 9, OL, 0);
  const rabat = k => P(`M-306,-196 L0,${n(-196 - 190 * k)} L306,-196 Z`, '#e8d2a4', 8);
  const enveloppe = (ouv = 0) => B(-310, -200, 620, 400, '#fff3d8', 9, 10) + Li('M-304,194 L-60,10 M304,194 L60,10', '#d9c096', 7)
    + (ouv > .5 ? '' : P(`M-306,-196 L0,${n(-196 + 210 * (1 - ouv * 2))} L306,-196 Z`, '#ffe9bf', 8));
  const soleilTampon = (t = 0) => G([...Array(12)].map((_, i) => G(P('M-13,-74 L0,-112 L13,-74 Z', '#ff8f2b', 5), 0, 0, 1, i * 30)).join(''), 0, 0, 1, t * 14) + C(0, 0, 64, 64, '#ffd02e', 7) + C(-20, -8, 6, 9, OL, 0) + C(20, -8, 6, 9, OL, 0) + Li('M-22,16 Q0,38 22,16', OL, 6);
  // grosse main au premier plan (bras vers le bas), paume tournée vers nous
  const main = (sk = '#d9935c', skD = '#b06f40', manche = '#fbf6ea') => B(-46, 60, 92, 520, sk, 8) + (manche ? B(-66, 170, 132, 430, manche, 8, 14) + Li('M-60,206 H60', '#cfc7ba', 7) : '') + P('M-60,70 Q-72,0 -50,-30 H50 Q72,0 60,70 Q0,100 -60,70 Z', sk, 8)
    + [-42, -14, 14, 42].map((x, i) => B(x - 16, -104 + [16, 2, 0, 14][i], 32, 100, sk, 7, 16)).join('') + B(-52, -34, 104, 50, sk, 0) + P('M52,40 Q98,16 92,-28 Q74,-44 64,-20 Q58,0 40,4', sk, 7) + Li('M-30,30 Q0,14 34,34', skD, 6);

  // ---- l'arbre : tronc en S reconnaissable, sec ou couvert de feuilles et de pêches
  const BR = [[.52, -1, .3, .2], [.7, 1, .34, .26], [.84, -1, .3, .3], [1, 1, .2, .26], [1, -1, .12, .3]];
  const FEUIL = [[-.36, -.02, .2], [-.24, -.24, .23], [0, -.36, .25], [.25, -.24, .23], [.38, -.01, .2], [.17, .06, .19], [-.16, .07, .19], [0, -.12, .28]];
  const PECH = [[-.42, .06], [-.3, -.2], [-.13, .0], [-.08, -.4], [.08, -.2], [.12, .12], [.27, -.34], [.3, -.08], [.44, .08], [-.24, .16], [-.2, -.36], [.02, .02]];
  // o : H hauteur, feu 0..1 feuillage, vert (sinon gris), peche 0..1, racines, t (balancement), lueur, coupe
  const arbre = (o = {}) => {
    const {H = 300, feu = 0, vert = feu > 0, peche: pk = 0, racines = 0, t = 0, lueur = 0, ph = 0} = o;
    const A = H * .15, W0 = H * .062, col = vert ? '#a8703c' : '#a39c98', colD = vert ? '#7a4a20' : '#746c6c', sw = o.sw || 6;
    const cx = u => A * sin(2 * Math.PI * u * .97) * (1 - .15 * u) + sin(t * 1.6 + ph) * H * .008 * u, w = u => W0 * (1.25 - .8 * u);
    let s = '', L = [], Rr = [];
    for (let i = 0; i <= 14; i++) { const u = i / 14, dx = i === 0 ? 0 : (cx(u + .01) - cx(u - .01)) / .02 / H, l = Math.hypot(1, dx); L.push([cx(u) - w(u) / l, -H * u - w(u) * dx / l]); Rr.unshift([cx(u) + w(u) / l, -H * u + w(u) * dx / l]); }
    if (racines) s += Tr(`M0,-6 Q${n(-H * .1)},${n(H * .02)} ${n(-H * .16)},${n(H * .12)} M0,-4 Q2,${n(H * .08)} ${n(-H * .02)},${n(H * .16)} M0,-6 Q${n(H * .1)},${n(H * .02)} ${n(H * .15)},${n(H * .1)}`, col, H * .03, sw * 1.8);
    let br = '';
    for (const [u, sd, bx, by] of BR) { const x = cx(u), y = -H * u; br += `M${n(x)},${n(y)} Q${n(x + sd * H * bx * .7)},${n(y - H * by * .2)} ${n(x + sd * H * bx)},${n(y - H * by)} `; if (!feu) br += `M${n(x + sd * H * bx * .68)},${n(y - H * by * .42)} l${n(sd * H * .11)},${n(-H * .01)} `; }
    s += Tr(br, col, H * .032, sw * 1.8);
    s += P('M' + [...L, ...Rr].map(q => n(q[0]) + ',' + n(q[1])).join(' L') + ' Z', col, sw);
    s += C(cx(1), -H, w(1) * 1.15, w(1) * 1.15, col, 0);
    s += Li('M' + L.map((q, i) => n(q[0] + w(i / 14) * .55) + ',' + n(q[1])).join(' L'), colD, H * .014) + C(cx(.36) + 2, -H * .36, H * .018, H * .028, colD, 0) + Li(`M${n(cx(.2))},${n(-H * .16)} l${n(H * .02)},${n(-H * .07)} M${n(cx(.6))},${n(-H * .57)} l${n(H * .012)},${n(-H * .07)}`, colD, H * .013);
    if (feu) {
      const X0 = cx(1), Y0 = -H * 1.06, q = FEUIL.map(([x, y, r], i) => [X0 + H * (x * 1.12) * feu + sin(t * 1.7 + i + ph) * H * .008, Y0 + H * y * feu + cos(t * 1.4 + i * 2) * H * .006, H * r * feu]);
      s += q.map(a => C(a[0], a[1], a[2] + sw, a[2] + sw, OL, 0)).join('') + q.map(a => C(a[0], a[1], a[2], a[2], '#2fae3f', 0)).join('') + q.map(a => C(a[0] - a[2] * .12, a[1] - a[2] * .2, a[2] * .74, a[2] * .7, '#4fd04a', 0)).join('')
        + q.map((a, i) => Li(`M${n(a[0] - a[2] * .45)},${n(a[1] - a[2] * .25)} q${n(a[2] * .22)},${n(-a[2] * .32)} ${n(a[2] * .5)},${n(-a[2] * .2)}`, '#a5f07a', H * .014)).join('');
      if (pk) s += PECH.map(([x, y], i) => { const k = clamp(pk * PECH.length - i), px = X0 + H * x * 1.1, py = Y0 + H * y + sin(t * 2 + i) * H * .006; return k <= 0 ? '' : (lueur ? C(px, py, H * (.085 + .014 * sin(t * 3 + i * 1.7)), H * (.085 + .014 * sin(t * 3 + i * 1.7)), '#fff2a0', 0, `opacity="${lueur}"`) : '') + G(peche(), px, py, H / 620 * k, 8 * sin(t * 1.5 + i)); }).join('');
    }
    return s;
  };
  const souche = () => P('M-52,6 Q-40,-30 -42,-78 L44,-86 Q42,-30 58,6 Q0,22 -52,6 Z', '#a8703c', 7) + C(1, -82, 44, 16, '#f0cf98', 6) + C(1, -82, 28, 9, 'none', 0, 'stroke="#b98a4a" stroke-width="4"') + C(1, -82, 12, 4, '#b98a4a', 0) + Li('M-26,-50 L-22,-14 M20,-54 L26,-16', '#7a4a20', 5);

  // ---- décors
  const CIEL = {jour: [[0, '#ffc22e'], [.45, '#ffe27a'], [.7, '#fff3bd']], cuisant: [[0, '#ff9a2e'], [.5, '#ffd24a'], [.8, '#fff0a8']], soir: [[0, '#6a2f86'], [.32, '#e2546a'], [.55, '#ffa04a'], [.75, '#ffe08a']],
    nuit: [[0, '#0b1038'], [.5, '#1f2f73'], [.8, '#35579b']], crepuscule: [[0, '#123a63'], [.5, '#1f7a8c'], [1, '#5fc4a8']], aube: [[0, '#ff9fb0'], [.5, '#ffd0a0'], [1, '#fff0c0']], violet: [[0, '#2c1245'], [.6, '#6a2f86'], [1, '#c4557a']]};
  const ciel = (svg, W, k, m = 400) => FX.rect(W, -m, -m, 1080 + 2 * m, 1920 + 2 * m, FX.lin(svg, CIEL[k]));
  const soleil = (x, y, r, t, f = '#fff6c4', f2 = '#ffb01f') => G([...Array(14)].map((_, i) => G(P(`M${n(-r * .15)},${n(-r * 1.14)} L0,${n(-r * (1.42 + .06 * sin(t * 3 + i * 2)))} L${n(r * .15)},${n(-r * 1.14)} Z`, f2, 6), 0, 0, 1, i * 360 / 14)).join(''), x, y, 1, t * 5) + C(x, y, r, r, f, 8);
  const lune = (x, y, r) => C(x, y, r * 1.7, r * 1.7, '#cfe2ff', 0, 'opacity=".14"') + C(x, y, r * 1.3, r * 1.3, '#cfe2ff', 0, 'opacity=".2"') + C(x, y, r, r, '#f4f1d8', 7) + C(x - r * .3, y - r * .2, r * .2, r * .17, '#d8d3b0', 0) + C(x + r * .3, y + r * .3, r * .26, r * .22, '#d8d3b0', 0) + C(x + r * .25, y - r * .42, r * .11, r * .1, '#d8d3b0', 0);
  const mer = (y, h, t, nuit) => B(-500, y, 2100, h + 300, nuit ? '#1f5f86' : '#1fc4c0', 0) + Li(`M-500,${y} H1600`, OL, 6) + [...Array(9)].map((_, i) => { const yy = y + 18 + (i % 4) * h * .22, x = -80 + i * 150 + 26 * sin(t * 1.1 + i * 1.8); return Li(`M${n(x)},${n(yy)} q20,-13 40,0 q20,13 40,0`, nuit ? '#5fa8c8' : '#b8fff0', 7); }).join('');
  const sable = (y, o = {}) => { const {f = '#e5a13c', f2 = '#c67f22', seed = 5, h = 1500, bosse = 24} = o, r = rng(seed); let s = P(`M-600,${y + 10} Q-200,${y - bosse} 240,${y + 4} T900,${y - 4} T1700,${y + 6} V${y + h} H-600 Z`, f, 7);
    for (let i = 0; i < 26; i++) { const x = -300 + r() * 1700, yy = y + 50 + r() * r() * 900; s += Li(`M${n(x)},${n(yy)} q${n(30 + r() * 30)},-12 ${n(80 + r() * 70)},0`, f2, 6, 'opacity=".6"'); }
    return s; };
  const nuage = (x, y, k, f = '#fff8dc') => G(P('M-110,20 Q-130,-24 -80,-30 Q-64,-78 -10,-62 Q34,-92 66,-46 Q124,-46 112,20 Z', f, 6), x, y, k);
  // cabane de Firmin, base au centre (0,0), 460 x 340
  const cabane = (o = {}) => { const nu = o.nuit, a = nu ? '#2f5f9e' : '#3f8fe0', b = nu ? '#264f86' : '#2f78c4'; let s = B(-230, -330, 460, 330, a, 8);
    for (let i = 0; i < 9; i++) s += B(-230, -330 + i * 37, 460, 37, i % 2 ? a : b, 4);
    s += P('M-280,-318 L-190,-470 H190 L280,-318 Z', nu ? '#a8742e' : '#e0a040', 8) + Li('M-230,-345 H230 M-210,-385 H210 M-190,-425 H190', nu ? '#7a5018' : '#b9761e', 7) + Li('M-150,-465 l-24,144 M-50,-465 l-8,144 M50,-465 l8,144 M150,-465 l24,144', nu ? '#7a5018' : '#b9761e', 4);
    s += B(-176, -232, 124, 110, nu ? (o.lampe ? '#ffd766' : '#14204a') : '#bff0ff', 7) + Li('M-114,-232 V-122 M-176,-177 H-52', OL, 6) + B(-186, -120, 144, 16, '#fff3d8', 5);
    s += B(40, -236, 126, 236, o.porte ? '#ffd766' : '#8a4f28', 8); if (!o.porte) s += Li('M82,-230 V-6 M124,-230 V-6', '#5f3214', 5) + C(150, -112, 8, 8, '#ffc83a', 4);
    return s; };
  // puits en pierre, base au centre (0,0)
  const puits = (o = {}) => { const st = o.sombre ? '#6f6a80' : '#b3aaa0', st2 = o.sombre ? '#8a849c' : '#d0c8bc'; let s = Tr('M-126,-150 V-390 M126,-150 V-390', '#8a5a30', 22) + P('M-190,-372 L0,-490 L190,-372 Z', o.sombre ? '#5a3a78' : '#7b3fa8', 8) + Tr('M-126,-318 H126', '#8a5a30', 16) + Li('M0,-316 V-216', '#e8d2a4', 7);
    s += C(0, -166, 168, 34, '#1c1626', 8) + P('M-168,-166 V-6 Q0,38 168,-6 V-166 Q0,-116 -168,-166 Z', st, 8);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = -158 + i * 54 + (j % 2) * 20, y = -138 + j * 46 + 16 * Math.sqrt(Math.max(0, 1 - ((x + 22) / 175) ** 2)); if (x < 122) s += B(x, y, 44, 34, st2, 4, 10); }
    if (!o.toile) s += G(seau(), 0, -196, .42); return s; };
  const barriere = (x0, x1, y, h = 190, f = '#c98a4a', pas = 74) => { let s = Tr(`M${x0},${y - h * .68} H${x1} M${x0},${y - h * .28} H${x1}`, f, 18); for (let x = x0, i = 0; x < x1; x += pas, i++) s += P(`M${x},${y} V${y - h + (i % 3) * 8} L${x + pas * .3},${y - h - 26 + (i % 3) * 8} L${x + pas * .6},${y - h + (i % 3) * 8} V${y} Z`, i % 2 ? f : '#dba262', 6); return s; };
  // vieille école sans toit, avec sa cloche
  const ecole = () => P('M-200,0 V-190 L-170,-176 L-150,-204 L-110,-180 L-60,-196 V-300 Q0,-350 60,-300 V-190 L110,-206 L140,-176 L200,-196 V0 Z', '#d98a6a', 7) + P('M-34,-210 V-280 Q0,-312 34,-280 V-210 Z', '#ffe9a8', 6) + P('M-18,-236 Q-16,-274 0,-276 Q16,-274 18,-236 Z', '#ffc83a', 5) + B(-150, -130, 60, 60, '#5a3448', 6) + B(90, -130, 60, 60, '#5a3448', 6) + P('M-34,0 V-90 Q0,-120 34,-90 V0 Z', '#5a3448', 6);
  // habitant : silhouette colorée, base (0,0), environ 330 de haut ; geste : 'bas' | 'montre' | 'leve'
  const habitant = (f, o = {}) => { const {geste = 'bas', t = 0, ph = 0, coiffe = 0} = o, b = 6 * sin(t * (o.v || 2) + ph), l = o.las ? 14 : 0; let s = Tr('M-24,-6 V-90 M24,-6 V-90', f, 30);
    const bras = geste === 'montre' ? `M44,${-196 + b} L128,${-222 + b}` : geste === 'leve' ? `M44,${-196 + b} L86,${-286 + b * 2} M-44,${-196 + b} L-84,${-280 - b * 2}` : `M50,${-190 + b} L62,${-104 + b} M-50,${-190 + b} L-62,${-104 + b}`;
    s += Tr(bras, f, 24) + P(`M-56,-70 Q-68,${-222 + b} 0,${-226 + b} Q68,${-222 + b} 56,-70 Z`, f, 6) + C(l, -268 + b + l, 42, 46, f, 6);
    if (coiffe === 1) s += P(`M${-44 + l},${-280 + b + l} Q${l},${-350 + b + l} ${44 + l},${-280 + b + l} Z`, 'rgba(0,0,0,.28)', 5); if (coiffe === 2) s += C(l, -322 + b + l, 22, 20, f, 6);
    if (o.rit) s += P(`M${l - 6},${-262 + b} h34 q-4,${n(20 + 8 * sin(t * 14 + ph))} -17,20 q-15,0 -17,-20 Z`, '#fffdf6', 4);
    return s; };

  // ---- bateau blanc avec le coffre sur le pont, base = ligne de flottaison
  const bateau = t => { let s = ''; for (let i = 0; i < 4; i++) { const q = (t * .45 + i / 4) % 1; s += C(60 - q * 190, -330 - q * 110, 20 + q * 40, 18 + q * 34, '#fff', 5, `opacity="${n(1 - q)}"`); }
    return s + B(36, -320, 52, 120, '#e2483a', 7) + B(36, -290, 52, 22, '#fff', 5) + B(-60, -230, 210, 130, '#fffdf6', 8, 8) + [-28, 32, 92].map(x => C(x + 14, -166, 20, 20, '#7fe0f0', 6)).join('') + G(coffre(), -190, -104, .84) + P('M-350,-104 H330 Q320,-20 250,20 H-250 Q-330,-20 -350,-104 Z', '#fffdf6', 9) + P('M-342,-66 H322 L312,-42 H-330 Z', '#1f9fd0', 5) + Tr('M250,-110 V-250', '#8a5a30', 12) + P(`M256,-248 Q${n(300)},${n(-262 + 10 * sin(t * 6))} 340,${n(-236 + 12 * sin(t * 6 + 1))} L334,${n(-196 + 12 * sin(t * 6 + 1))} Q300,${n(-216 + 10 * sin(t * 6))} 256,-200 Z`, '#ffd02e', 6); };

  // ---- animaux : le lézard (tête, œil, bouche, langue, quatre pattes, queue)
  // e : {t, marche 0..1, langue 0..1, humeur: 'calme'|'surpris'|'epuise', tete: angle}
  const lezard = e => { const {t, marche = 0, langue = 0, humeur = 'calme', tete = 0} = e, v = '#58b84a', vD = '#3a8a34', vC = '#b8e86a';
    const pat = (x, y, ph, sd) => { const a = marche * sin(t * 13 + ph), kx = x + sd * 30 + a * 12, fx = x + sd * 44 + a * 34, fy = -8 - marche * 14 * Math.max(0, cos(t * 13 + ph)); return Tr(`M${x},${y} L${n(kx)},${n(y + 22)} L${n(fx)},${n(fy)}`, sd > 0 ? v : vD, 19, 11) + Tr(`M${n(fx)},${n(fy)} l20,3 M${n(fx)},${n(fy)} l15,-9`, v, 7, 8); };
    const q = [0, 1, 2, 3].map(i => 16 * sin(t * 3.4 - i * 1.1)), res = 3 * sin(t * 4);
    let s = pat(-96, -52, 2, -1) + pat(74, -52, 0, 1);
    s += Tr(`M-110,-62 C-190,${n(-60 + q[0])} -220,${n(-10 + q[1])} -290,${n(-40 + q[2])} S-360,${n(-120 + q[3])} -330,${n(-150 + q[3])}`, v, 26, 13) + Tr(`M-110,-62 C-150,${n(-60 + q[0] * .6)} -170,-44 -190,${n(-36 + q[0])}`, v, 46, 13);
    s += P(`M-150,-60 Q-120,${n(-122 - res)} 0,${n(-116 - res)} Q110,-120 130,-70 Q80,-20 -20,-22 Q-120,-22 -150,-60 Z`, v, 7) + P('M-120,-46 Q-20,-16 100,-54 Q50,-24 -20,-26 Q-90,-26 -120,-46 Z', vC, 0);
    s += [-90, -48, -6, 36].map((x, i) => P(`M${x},${n(-114 + Math.abs(x + 10) * .1 - res)} l16,-24 l16,24 Z`, '#ff9f2e', 5)).join('') + [[-70, -76], [-20, -86], [30, -74]].map(a => C(a[0], a[1], 11, 9, vD, 0)).join('');
    s += pat(-62, -44, 0, -1) + pat(96, -44, 2.4, 1);
    const b = humeur === 'epuise' ? 13 : humeur === 'surpris' ? 17 : 4 + langue * 8;
    let h = langue > 0 ? Tr(`M66,8 Q${n(66 + 60 * langue)},${n(6 + 10 * sin(t * 20))} ${n(66 + 120 * langue)},${n(22 + 12 * sin(t * 20 + 1))} m0,0 l16,-10 m-16,10 l16,10`, '#ff5a7a', 9, 8) : humeur === 'epuise' ? P(`M50,14 q26,6 26,${n(48 + 4 * sin(t * 9))} q-20,8 -28,-6 Z`, '#ff5a7a', 5) : '';
    h = P(`M-30,20 Q30,${n(26 + b * 1.6)} 92,${n(8 + b)} L60,2 Z`, vC, 6) + h + P('M-50,26 Q-66,-40 0,-52 Q70,-50 104,-4 Q100,12 60,12 Q0,18 -50,26 Z', v, 7) + C(86, -10, 4, 4, OL, 0);
    const o = humeur === 'surpris' ? 1.2 : 1; h += C(22, -40, 27 * o, 27 * o, '#fffdf6', 6) + C(30, -38, 10 / o, 13 / o, OL, 0) + C(33, -43, 4, 4, '#fff', 0);
    if (((t + .4) % 2.7) < .13) h += C(22, -40, 27, 27, v, 6) + Li('M-3,-38 H47', OL, 6); else if (humeur === 'epuise') h += P('M-5,-40 A27,27 0 0 1 49,-40 Z', v, 6);
    return s + G(h, 146, -92, 1, tete + 3 * sin(t * 2.2)); };
  const araignee = t => [-1, 1].map(d => [0, 1, 2, 3].map(i => Li(`M${d * 18},${-4 + i * 7} Q${d * 52},${n(-34 + i * 18 + 5 * sin(t * 7 + i + d))} ${d * 60},${n(12 + i * 16 + 6 * sin(t * 7 + i + d))}`, OL, 6)).join('')).join('') + C(0, 0, 32, 30, '#5a4a7a', 6) + C(-11, 0, 11, 12, '#fff', 4) + C(12, 0, 11, 12, '#fff', 4) + C(-9, 3, 4.5, 5, OL, 0) + C(12, 3, 4.5, 5, OL, 0) + Li('M-8,18 Q1,24 10,17', OL, 4);
  const mite = t => { const a = .35 + .65 * Math.abs(sin(t * 15)); return G(P('M0,0 Q-50,-46 -58,-6 Q-50,30 0,8 Z', '#d8c8a8', 5), 0, 0, [a, 1]) + G(P('M0,0 Q50,-46 58,-6 Q50,30 0,8 Z', '#eadcc0', 5), 0, 0, [a, 1]) + C(0, 2, 9, 19, '#8a7458', 5) + Li('M-3,-16 q-6,-14 -16,-14 M3,-16 q6,-14 16,-14', OL, 4) + C(-4, -10, 3, 3, '#fff', 0) + C(5, -10, 3, 3, '#fff', 0); };
  const toile = r => { let s = ''; for (let i = 0; i < 5; i++) s += `M0,0 L${n(cos(i * 22.5 * R) * r)},${n(sin(i * 22.5 * R) * r)} `; for (let j = 1; j < 5; j++) for (let i = 0; i < 4; i++) { const q = r * j / 4.6, a = i * 22.5 * R, b = (i + 1) * 22.5 * R; s += `M${n(cos(a) * q)},${n(sin(a) * q)} Q${n(cos((a + b) / 2) * q * .84)},${n(sin((a + b) / 2) * q * .84)} ${n(cos(b) * q)},${n(sin(b) * q)} `; } return Li(s, '#f0ecff', 4.5, 'opacity=".9"'); };

  // ---- ajouts de la partie 2
  const chapPaille = neuf => P('M-48,2 C-52,-66 -30,-74 0,-74 C30,-74 54,-66 48,2 Z', '#f2c75c', 5.5) + Li('M-40,-34 Q0,-26 42,-36 M-34,-54 Q0,-46 36,-56 M-18,-70 L-22,-24 M14,-71 L18,-24', '#c9962e', 3)
    + (neuf ? '' : P('M12,-58 l14,-5 8,12 -7,13 -14,-4 Z', '#d9541e', 4) + Li('M16,-60 l-3,-15 M23,-62 l5,-16 M29,-55 l12,-8', '#d9541e', 5))
    + P('M-50,-16 Q0,-4 50,-17 L50,1 Q0,12 -50,1 Z', '#c4452e', 4.5)
    + P('M-96,8 Q-60,-14 0,-9 Q60,-14 96,6 L82,14 L72,9 L58,18 Q0,26 -52,18 L-64,24 L-72,15 Z', '#f6d372', 5.5) + Li('M-78,8 Q0,-6 78,7 M-52,14 Q0,8 50,14', '#c9962e', 3);
  const chapNoir = use => { const f = use ? '#5b5260' : '#2b2433'; return P('M-46,4 L-54,-118 Q0,-134 54,-118 L46,4 Z', f, 6) + P('M-42,0 L-50,-112 Q-38,-120 -28,-120 L-24,0 Z', use ? '#756b7a' : '#453a55', 0) + P('M-48,-26 Q0,-14 48,-26 L46,2 Q0,14 -46,2 Z', use ? '#8d759c' : '#7b3fa8', 5)
    + P('M-88,4 Q-50,-10 0,-7 Q50,-10 88,4 Q50,22 0,22 Q-50,22 -88,4 Z', f, 6)
    + (use ? Li('M10,-116 L22,-84 L8,-60', OL, 5) + C(-14, -70, 16, 9, '#cbb48c', 0, 'opacity=".7"') + C(30, -38, 13, 7, '#cbb48c', 0, 'opacity=".7"') + C(-48, 8, 18, 6, '#cbb48c', 0, 'opacity=".7"') : ''); };
  // grande scie : poignée à gauche (0,0), lame vers la droite, dents en bas
  const scie = (l = 460) => { const nb = 17, yb = x => 12 + (l - x) / (l - 20) * 40; let d = `M20,-62 L${l},-22 L${l},12 `;
    for (let i = 0; i < nb; i++) { const x = l - (l - 20) * (i + .5) / nb, x2 = l - (l - 20) * (i + 1) / nb; d += `L${n(x)},${n(yb(x) + 24)} L${n(x2)},${n(yb(x2))} `; }
    return P(d + 'Z', '#cfd8e2', 7) + P(`M34,-48 L${l - 14},-14 L${l - 14},-4 L34,-24 Z`, '#fff', 0, 'opacity=".75"')
      + `<path d="M40,-70 L-60,-84 Q-118,-80 -112,-10 Q-108,60 -56,72 L40,64 Z M-14,-38 L-54,-44 Q-80,-40 -76,-6 Q-74,26 -50,34 L-14,32 Z" fill="#c4452e" fill-rule="evenodd" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>` + C(18, -40, 8, 8, '#ffc83a', 4) + C(18, 34, 8, 8, '#ffc83a', 4); };
  const sciure = (l = 700) => P(`M${-l / 2},20 Q${-l * .42},-22 ${-l * .28},-14 Q${-l * .14},-52 0,-38 Q${l * .16},-60 ${l * .26},-18 Q${l * .42},-26 ${l / 2},20 Q0,58 ${-l / 2},20 Z`, '#f5dca0', 6) + [...Array(18)].map((_, i) => C(-l * .4 + i * l * .047, (i * 37 % 26) - 12, 8, 5, i % 2 ? '#dcb566' : '#fff3cc', 0)).join('');
  // stylo : pointe en (0,0), corps vers le haut
  const stylo = () => P('M0,0 L-15,-46 H15 Z', '#ffc83a', 5) + Li('M0,-6 V-30', OL, 3) + B(-19, -200, 38, 156, '#7b3fa8', 6, 5) + B(-19, -76, 38, 16, '#ffc83a', 5) + P('M-19,-200 Q0,-246 19,-200 Z', '#592a80', 6) + Li('M-9,-184 V-90', '#c79be0', 6);
  // poing fermé vu de côté : doigts à gauche, bras vers la droite
  const poing = (sk = '#d9935c', skD = '#b06f40', manche = '#fbf6ea', long = 620) => B(30, -48, long, 96, sk, 8) + B(190, -70, long, 140, manche, 8, 16) + Li('M228,-62 V62', 'rgba(0,0,0,.2)', 7) + P('M-40,-66 Q50,-92 84,-46 V46 Q50,86 -34,70 Z', sk, 8)
    + [-50, -16, 18, 52].map((y, i) => B(-72 + [6, 0, 2, 12][i], y - 18, 82, 36, sk, 7, 18)).join('') + P('M44,-58 Q0,-104 -52,-88 Q-74,-72 -50,-56 Q-10,-58 20,-30', sk, 7) + Li('M30,-20 Q44,0 30,24', skD, 6);
  const feuille = (f = '#4fd04a') => P('M0,0 Q-34,-30 0,-84 Q34,-30 0,0 Z', f, 5) + Li('M0,-6 V-60', '#2fae3f', 5);
  // petite branche verte à trois feuilles ; k = pousse 0..1
  const pousse = (k, t = 0) => { if (k <= 0) return ''; const f = i => clamp(k * 2.2 - .5 - i * .3), s = 3 * sin(t * 2.2); return G(Tr('M0,4 Q14,-30 2,-62 Q-6,-88 6,-112', '#6fbf3a', 11, 9) + G(feuille(), 4, -44, .8 * f(0), 62 + s) + G(feuille('#5fdc52'), -1, -70, .8 * f(1), -58 - s) + G(feuille('#7be85c'), 6, -106, .95 * f(2), 8 + s), 0, 0, Math.min(1, k * 1.5)); };
  const soucheVerte = (k, t, rac = 0) => (rac ? Tr('M-34,-4 Q-60,24 -88,34 M-10,4 Q-14,44 -34,66 M16,4 Q24,40 14,74 M38,-4 Q62,20 90,24', '#a8703c', 13, 11) : '') + G(pousse(k, t), 6, -84) + souche();
  const papier = (w, h) => { let s = B(-w / 2, 0, w, h, '#fff3d8', 7) + C(0, 0, w / 2 + 14, 15, '#e8d2a4', 6); if (h > 90) s += Tx('CONTRAT', 0, 76, w * .25, '#8a1f2b'); for (let y = 112, i = 0; y < h - 40; y += 34, i++) s += Li(`M${-w * .38},${y} H${n(w * (.38 - (i * 7 % 4) * .06))}`, '#a89878', 7); return s + C(0, h, w / 2 + 14, 15, '#e8d2a4', 6); };
  // cloche suspendue en (0,0) ; bat = angle du battant
  const cloche = (bat = 0) => B(-20, -14, 40, 34, '#8a5a30', 6, 6) + G(Tr('M0,120 V236', '#8a5a30', 12) + C(0, 246, 25, 25, '#c98a10', 6), 0, 0, 1, bat) + P('M-128,214 Q-92,170 -88,100 Q-84,16 0,14 Q84,16 88,100 Q92,170 128,214 Q0,250 -128,214 Z', '#ffc83a', 8) + P('M-108,208 Q-74,168 -70,100 Q-66,40 -30,28 Q-44,60 -44,110 Q-44,180 -66,218 Z', '#fff0a8', 0) + Li('M-94,150 Q0,176 94,150', '#c98a10', 8);
  // coffre ouvrable, base au centre ; k = ouverture 0..1
  const coffreO = k => { const h = 150 * k; return (k > .05 ? P(`M-128,-108 L-118,${n(-108 - h)} Q0,${n(-150 - h * 1.25)} 118,${n(-108 - h)} L128,-108 Z`, '#c4780a', 8) + C(0, -112, 118, 22 + 12 * k, '#fff0a8', 0) + [-84, -50, -14, 24, 58, 88].map((x, i) => G(sou(26), x, -116 - (i % 2) * 20 * k, k)).join('') : P('M-128,-108 Q-124,-176 -66,-176 H66 Q124,-176 128,-108 Z', '#ffcf3a', 8))
    + B(-128, -110, 256, 112, '#f0a81a', 8, 5) + B(-94, -110, 26, 112, '#c4780a', 5) + B(68, -110, 26, 112, '#c4780a', 5) + B(-24, -118, 48, 48, '#fff0a8', 6, 6) + C(0, -94, 7, 9, OL, 0); };
  // tas de pièces, base au centre
  const tas = (nb, l = 190, r = 25) => { let s = '', k = 0; for (let j = 0; k < nb; j++) { const m = Math.max(1, Math.floor(2 * l / (r * 1.7)) - j); for (let i = 0; i < m && k < nb; i++, k++) s += G(sou(r), (i - (m - 1) / 2) * r * 1.7, -r - j * r * 1.05, 1, (i * 47 + j * 31) % 40 - 20); } return s; };
  const calendrier = () => B(-150, 0, 300, 360, '#fffdf6', 8, 6) + B(-150, 0, 300, 74, '#e2483a', 8, 6) + C(-80, 4, 10, 18, '#cfd8e2', 5) + C(80, 4, 10, 18, '#cfd8e2', 5) + Tx('7 JOURS', 0, 60, 58, '#fff')
    + G(P('M-80,0 H80 L56,40 H-56 Z', '#fffdf6', 7) + B(-30, -40, 66, 40, '#fff', 6) + B(6, -84, 22, 44, '#e2483a', 6) + Li('M-104,56 q26,-16 52,0 q26,16 52,0 q26,-16 52,0 q26,16 52,0', '#1fa8c4', 9), 0, 180, 1.05) + [...Array(7)].map((_, i) => B(-126 + i * 37, 270, 28, 34, i === 6 ? '#ffc83a' : '#ece4d0', 4)).join('') + Li('M-126,330 H126', '#cbbfa4', 6);
  // bulle ronde dont la pointe va vers (px,py)
  const bulle = (w, h, px, py, f = '#fffdf6') => { const a = Math.atan2(py, px), q = d => `${n(cos(a + d) * w * .92)},${n(sin(a + d) * h * .92)}`; return P(`M${q(-.24)} L${px},${py} L${q(.24)} Z`, f, 8) + C(0, 0, w, h, f, 7) + P(`M${q(-.2)} L${n(px * .95)},${n(py * .95)} L${q(.2)} Z`, f, 0); };
  // mur en ruine de l'école, base y
  const muret = (x0, x1, y, h, f = '#b8705a', seed = 3) => { const r = rng(seed); let d = `M${x0},${y} V${n(y - h)} `, s = ''; for (let x = x0 + 60; x < x1; x += 60) d += `L${x},${n(y - h * (.72 + r() * .36))} `; s = P(d + `L${x1},${n(y - h)} V${y} Z`, f, 7); for (let i = 0; i < 26; i++) s += B(x0 + 20 + r() * (x1 - x0 - 80), y - 24 - r() * h * .55, 44, 18, 'rgba(0,0,0,.13)', 0, 4); return s; };

  window.C1 = {OL, R, E, n, lerp, clamp, P, C, B, Li, Tr, G, Tx, mk, rng, Perso, goutte, cle, noyau, peche, piece, sou, billet, verre, pot, confiture, etincelle, pelle, pioche, seau, arrosoir, lanterne, coffre, enveloppe, rabat, soleilTampon, main,
    arbre, souche, ciel, soleil, lune, mer, sable, nuage, cabane, puits, barriere, ecole, habitant, bateau, lezard, araignee, mite, toile,
    chapPaille, chapNoir, scie, sciure, stylo, poing, feuille, pousse, soucheVerte, papier, cloche, coffreO, tas, calendrier, bulle, muret};
})();

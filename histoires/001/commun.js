// Personnages, objets et décors qui reviennent d'une scène (et d'une partie) à l'autre.
// Tout dépend seulement du temps. Les têtes sont dessinées ici (classe Tete) et posées sur les corps Toon.
(() => {
  const OL = '#17111b', E = FX.E, R = Math.PI / 180;
  const n = x => Math.round(x * 10) / 10;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const G = (p, a) => FX.g(p, a);
  const path = (g, d, fill, sw = 6, a = {}) => E('path', Object.assign({d, fill, stroke: sw ? OL : 'none', 'stroke-width': sw, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'}, a), g);
  const line = (g, d, stroke, sw, a = {}) => E('path', Object.assign({d, fill: 'none', stroke, 'stroke-width': sw, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'}, a), g);
  const rect = (g, x, y, w, h, fill, sw = 6, a = {}) => E('rect', Object.assign({x, y, width: w, height: h, fill, stroke: sw ? OL : 'none', 'stroke-width': sw, 'stroke-linejoin': 'round'}, a), g);
  const ell = (g, cx, cy, rx, ry, fill, sw = 6, a = {}) => E('ellipse', Object.assign({cx, cy, rx, ry, fill, stroke: sw ? OL : 'none', 'stroke-width': sw}, a), g);
  const tf = (el, x, y, s = 1, r = 0, sx = 1) => el.setAttribute('transform', `translate(${n(x)},${n(y)}) rotate(${n(r)}) scale(${Math.round(s * sx * 1000) / 1000},${Math.round(s * 1000) / 1000})`);
  const show = (el, on) => { el.style.display = on ? '' : 'none'; };
  let uid = 0;
  const clip = (svg, d) => { const id = 'cl' + (++uid), c = E('clipPath', {id}, svg.defs); E('path', {d}, c); return `url(#${id})`; };

  // ------------------------------------------------------------------ expressions
  // bi / be : sourcil côté nez / côté oreille (+ = plus bas), o : ouverture de l'oeil, lb : paupière du bas, m : bouche, mo : ouverture
  const EX = {
    neutre: {bi: 0, be: 0, o: 1, lb: 0, m: 'plat'},
    joie: {bi: -4, be: -3, o: 1, lb: .45, m: 'grand', mo: .3},
    sourire: {bi: -4, be: 0, o: .95, lb: .3, m: 'sourire'},
    ravi: {bi: -9, be: -5, o: 1.15, lb: .2, m: 'grand', mo: .5},
    rire: {bi: -6, be: -2, ferme: 'joie', m: 'rire', mo: 1},
    triste: {bi: -10, be: 5, o: .75, lb: 0, m: 'triste', py: 3},
    emu: {bi: -11, be: 3, o: 1, lb: .35, m: 'sourire'},
    inquiet: {bi: -11, be: 3, o: 1.12, lb: 0, m: 'inquiet', ps: .85},
    peur: {bi: -14, be: -4, o: 1.4, lb: -.35, m: 'cri', mo: .5, ps: .55},
    choc: {bi: -14, be: -10, o: 1.38, lb: -.3, m: 'o', mo: 1, ps: .7},
    froid: {bi: -8, be: 5, o: .65, lb: .3, m: 'dents'},
    effort: {bi: 10, be: -5, o: .6, lb: .4, m: 'dents'},
    decide: {bi: 9, be: -5, o: .82, lb: .1, m: 'plat'},
    crie: {bi: 11, be: -7, o: .9, lb: .1, m: 'cri', mo: 1},
    mefiant: {bi: 5, be: 0, o: .62, lb: .35, m: 'moue', leve: 16},
    curieux: {bi: -5, be: -6, o: 1.15, lb: 0, m: 'plat'},
    ruse: {bi: 9, be: -8, o: .72, lb: .3, m: 'large'},
    colere: {bi: 15, be: -9, o: .85, lb: .25, m: 'dents', ps: .6},
    souffle: {bi: -10, be: 0, o: 1.2, lb: 0, m: 'pince', ps: .75},
    dort: {bi: -2, be: 2, ferme: 'dodo', m: 'triste'},
  };
  // bouche centrée en (0,0) : [contour, fond, dents, langue]
  const bouche = (m, o = 0) => {
    switch (m) {
      case 'sourire': return ['M-18,-4 Q0,14 18,-6', 'none', '', ''];
      case 'triste': return ['M-15,7 Q0,-8 15,7', 'none', '', ''];
      case 'inquiet': return ['M-17,3 q6,-9 11,0 t11,0 t11,-1', 'none', '', ''];
      case 'moue': return ['M-14,2 Q2,-5 17,-4', 'none', '', ''];
      case 'pince': return ['M-7,0 Q0,-5 7,0 Q0,5 -7,0', '#b0605a', '', ''];
      case 'o': return [`M${-9 - 3 * o},2 a${9 + 3 * o},${10 + 8 * o} 0 1,0 ${18 + 6 * o},0 a${9 + 3 * o},${10 + 8 * o} 0 1,0 ${-18 - 6 * o},0 Z`, '#4a1018', '', `M-7,${n(8 + 8 * o)} Q0,${n(2 + 6 * o)} 7,${n(8 + 8 * o)} Q0,${n(13 + 8 * o)} -7,${n(8 + 8 * o)} Z`];
      case 'grand': case 'rire': { const h = 18 + 12 * o; return [`M-23,-8 Q0,-2 23,-9 Q20,${n(h)} 0,${n(h)} Q-20,${n(h)} -23,-8 Z`, '#4a1018', 'M-20,-6 Q0,-1 20,-7 L17,2 Q0,6 -17,2 Z', `M-11,${n(h - 4)} Q0,${n(h - 13)} 11,${n(h - 4)} Q0,${n(h + 1)} -11,${n(h - 4)} Z`]; }
      case 'large': return ['M-34,-10 Q0,4 34,-13 Q30,20 0,22 Q-30,20 -34,-10 Z', '#fffaf0', '', ''];
      case 'dents': return ['M-20,-7 Q0,-10 20,-8 L18,8 Q0,11 -18,8 Z', '#fffaf0', '', ''];
      case 'cri': { const h = 16 + 20 * o; return [`M-20,-9 Q0,-15 20,-9 Q18,${n(h)} 0,${n(h)} Q-18,${n(h)} -20,-9 Z`, '#4a1018', 'M-17,-8 Q0,-13 17,-8 L15,-2 Q0,-5 -15,-2 Z', `M-10,${n(h - 3)} Q0,${n(h - 13)} 10,${n(h - 3)} Q0,${n(h + 1)} -10,${n(h - 3)} Z`]; }
      default: return ['M-15,1 Q0,3 15,-1', 'none', '', ''];
    }
  };
  const lignesDents = m => m === 'dents' ? 'M-9,-8 V9 M1,-9 V10 M11,-8 V8 M-19,0 Q0,2 19,0' : m === 'large' ? 'M-23,-6 V16 M-12,-3 V20 M0,-2 V21 M12,-4 V20 M23,-8 V15 M-31,2 Q0,14 32,0' : '';

  const FORME = {
    ovale: f => `M-54,-8 C-56,-70 56,-70 55,-8 C56,30 ${n(f + 32)},64 ${n(f * .7)},65 C-30,65 -54,34 -54,-8 Z`,
    pointu: f => `M-50,-14 C-53,-74 55,-74 52,-14 L51,18 Q46,40 ${n(f * .8 + 17)},78 Q${n(f * .8)},90 ${n(f * .8 - 15)},78 Q-42,48 -49,20 Z`,
    rond: f => `M-56,-4 C-58,-66 58,-66 57,-4 C58,42 32,61 ${n(f * .5)},61 C-34,61 -57,42 -56,-4 Z`,
  };

  class Tete {
    constructor(parent, look) {
      const L = this.L = Object.assign({forme: 'ovale', iris: '#7a4a24', cheveux: 'court', sourcilW: 7, sourcil: look.poil || OL}, look), q = L.trait || 1;
      const g = this.g = G(parent), P = (d, fill, sw = 5, a) => path(g, d, fill, sw * q, a);
      this.arriere = P('', L.poil);
      this.oreille = ell(g, -50, 4, 11, 16, L.skin, 5 * q); this.oreilleIn = line(g, '', L.skinD, 3.5 * q);
      this.base = P('', L.skin, 6);
      this.rouge = P('', '#e3202a', 0);
      this.ombre = P('', L.skinD, 0, {opacity: .5});
      this.barbe = P('', L.poil, 0); this.barbeTour = P('', L.skin, 0);
      this.rides = line(g, '', L.skinD, 3.5 * q);
      this.joues = [0, 1].map(() => ell(g, 0, 0, 10, 6, '#f0705a', 0, {opacity: 0}));
      const cid = 'oe' + (++uid);
      this.yeux = [0, 1].map(i => {
        const c = E('clipPath', {id: cid + i}, g), cp = E('path', {}, c), w = path(g, '', '#fffdf6', 0), ig = G(g, {'clip-path': `url(#${cid + i})`});
        return {cp, w, iris: ell(ig, 0, 0, 9, 9.5, L.iris, 2.5 * q), pup: ell(ig, 0, 0, 5, 5.5, OL, 0), ecl: ell(ig, 0, 0, 2.8, 3, '#fff', 0), et: path(ig, '', '#fff', 0), tour: line(g, '', OL, 4.5 * q)};
      });
      this.nez = line(g, '', L.skinD, 5 * q);
      this.larmes = [0, 1].map(() => path(g, '', '#9fdcff', 2.5 * q, {stroke: '#3a7fb8'}));
      this.bou = P('', 'none', 4.5); this.dents = P('', '#fffaf0', 0); this.langue = P('', '#d9596a', 0); this.dl = line(g, '', OL, 2.4 * q);
      this.moustache = P('', L.moustache || L.poil, L.cheveux === 'casquette' ? 5 : 0);
      this.poils = P('', L.poil); this.meches = line(g, '', L.poilL || '#fff', 3.5 * q, {opacity: .7});
      this.sourcils = [0, 1].map(() => line(g, '', L.sourcil, L.sourcilW));
      if (L.lunettes) this.lun = path(g, '', 'rgba(215,240,255,.22)', 4.5 * q);
      this.cap = G(g);
      if (L.cheveux === 'casquette') {
        path(this.cap, 'M-59,-20 C-66,-92 62,-94 59,-22 Q0,-38 -59,-20 Z', L.casquette, 6 * q);
        path(this.cap, 'M-59,-20 Q0,-38 59,-22 L58,-12 Q0,-28 -58,-10 Z', L.casquetteD, 5 * q);
        path(this.cap, 'M4,-24 Q40,-28 58,-22 Q92,-16 96,-4 Q60,-12 8,-14 Z', L.casquetteD, 6 * q);
        ell(this.cap, -2, -78, 7, 5, L.casquetteD, 4 * q);
        line(this.cap, 'M-38,-52 Q-26,-72 -10,-74', '#fff', 5 * q, {opacity: .35});
      }
      for (const s of this.sourcils) g.appendChild(s);   // par-dessus cheveux et casquette
      if (this.lun) g.appendChild(this.lun);
      this.sueur = [0, 1, 2].map(() => path(g, '', '#bfe9ff', 3 * q, {stroke: '#3a7fb8'}));
    }
    // e : nom d'expression ou [nom, réglages]. x, y, s, rot : place de la tête quand elle est utilisée seule
    set(e, t = 0, x = 0, y = 0, s = 1, rot = 0, dir = 1) {
      const L = this.L, [nom, plus] = Array.isArray(e) ? e : [e, {}];
      const v = Object.assign({f: 11, px: 0, py: 0, ps: 1, mo: 0, rouge: 0, larmes: 0, sueur: 0, leve: 0, dresse: 0, tremble: 0, capY: 0, joues: 0, gonfle: 0, etoile: 0, blink: 0, ph: 0}, EX[nom] || EX.neutre, plus);
      const f = v.f;
      tf(this.g, x, y, s, rot, dir);
      const base = FORME[L.forme](f);
      this.base.setAttribute('d', base); this.rouge.setAttribute('d', base); this.rouge.setAttribute('opacity', n(v.rouge * .72 * 10) / 10);
      if (L.forme === 'pointu') { const c = v.rouge > .4; this.oreille.setAttribute('fill', c ? '#ee6a5c' : L.skin); for (const l of [this.nez, this.rides]) l.setAttribute('stroke', c ? '#a81c24' : L.skinD); this.ombre.setAttribute('fill', c ? '#a81c24' : L.skinD); }
      this.ombre.setAttribute('d', L.forme === 'pointu' ? `M-47,2 L-47,20 Q-40,48 ${n(f * .8 - 14)},76 Q-24,44 -30,14 Z` : `M-52,4 C-50,38 -28,63 ${n(f * .5)},62 C-22,52 -36,30 -38,2 Z`);
      const ox = lerp(-55, -47, clamp(f / 16));
      this.oreille.setAttribute('cx', n(ox)); this.oreilleIn.setAttribute('d', `M${n(ox + 1)},-5 q-7,9 0,18`);
      // yeux
      const cy = L.forme === 'pointu' ? -12 : -6, wE = (L.oeil || 14.5), hE = wE * 1.2;
      const fermeAuto = v.blink || ((t + v.ph + 1.3) % 3.4) < .11;
      this.yeux.forEach((o, i) => {
        const w = i ? wE * (1 - Math.max(0, f) * .012) : wE, cx = f + (i ? 21 : -20), ferme = v.ferme || (fermeAuto ? 'dodo' : '');
        for (const el of [o.w, o.iris, o.pup, o.ecl, o.et]) show(el, !ferme);
        if (ferme) { o.tour.setAttribute('d', ferme === 'joie' ? `M${n(cx - w)},${cy + 5} Q${n(cx)},${cy - 15} ${n(cx + w)},${cy + 5}` : `M${n(cx - w)},${cy} Q${n(cx)},${cy + 9} ${n(cx + w)},${cy}`); }
        else {
          const hu = hE * v.o * 1.33, hl = hE * (1 - v.lb) * 1.05, d = `M${n(cx - w)},${cy} C${n(cx - w)},${n(cy - hu)} ${n(cx + w)},${n(cy - hu)} ${n(cx + w)},${cy} C${n(cx + w)},${n(cy + hl)} ${n(cx - w)},${n(cy + hl)} ${n(cx - w)},${cy} Z`;
          for (const el of [o.cp, o.w, o.tour]) el.setAttribute('d', d);
          const ix = cx + 1.5 + v.px * 6, iy = cy + v.py * 1.6 + (v.o > 1.2 ? -1 : 0), k = v.ps * wE / 14.5;
          const put = (el, a, b, rx, ry) => { el.setAttribute('cx', n(a)); el.setAttribute('cy', n(b)); el.setAttribute('rx', n(rx)); el.setAttribute('ry', n(ry)); };
          put(o.iris, ix, iy, 9.5 * k, 10 * k); put(o.pup, ix, iy, 5.2 * k, 5.6 * k); put(o.ecl, ix + 3, iy - 4, 3, 3.2);
          const r = v.etoile * (8 + Math.sin(t * 7 + i) * 1.2);
          o.et.setAttribute('d', r > .5 ? `M${n(ix)},${n(iy - r)} Q${n(ix)},${n(iy)} ${n(ix + r)},${n(iy)} Q${n(ix)},${n(iy)} ${n(ix)},${n(iy + r)} Q${n(ix)},${n(iy)} ${n(ix - r)},${n(iy)} Q${n(ix)},${n(iy)} ${n(ix)},${n(iy - r)} Z` : '');
        }
        const by = cy - hE * 1.15 - 7, inn = i ? -1 : 1, up = i ? v.leve : 0, bw = 14;
        this.sourcils[i].setAttribute('d', `M${n(cx - bw * inn)},${n(by + v.be - up)} Q${n(cx)},${n(by + (v.bi + v.be) / 2 - 4 - up)} ${n(cx + bw * inn)},${n(by + v.bi - up)}`);
        const lx = cx + (i ? 6 : -6), ly = cy + 16 + ((t * .8 + i * .5) % 1) * 34;
        this.larmes[i].setAttribute('d', `M${n(lx)},${n(ly - 9)} Q${n(lx + 8)},${n(ly + 5)} ${n(lx)},${n(ly + 8)} Q${n(lx - 8)},${n(ly + 5)} ${n(lx)},${n(ly - 9)} Z`); this.larmes[i].setAttribute('opacity', v.larmes);
        const j = this.joues[i]; j.setAttribute('cx', n(f + (i ? 33 : -34))); j.setAttribute('cy', 19); j.setAttribute('opacity', v.joues);
        if (v.gonfle) { j.setAttribute('rx', 15); j.setAttribute('ry', 13); j.setAttribute('cy', 30); j.setAttribute('opacity', .65); }
      });
      this.nez.setAttribute('d', L.forme === 'pointu' ? `M${n(f + 4)},-8 L${n(f + 17)},14 L${n(f + 1)},16` : `M${n(f + 2)},4 Q${n(f + 15)},17 ${n(f - 1)},18`);
      // bouche
      const my = L.forme === 'pointu' ? 46 : L.cheveux === 'casquette' ? 47 : 39, mx = f * 1.05 + 1, B = bouche(v.m, v.mo), mt = `translate(${n(mx)},${my}) scale(${L.cheveux === 'casquette' ? .72 : 1})`;
      this.bou.setAttribute('d', B[0]); this.bou.setAttribute('fill', B[1]); this.dents.setAttribute('d', B[2]); this.langue.setAttribute('d', B[3]); this.dl.setAttribute('d', lignesDents(v.m));
      for (const el of [this.bou, this.dents, this.langue, this.dl]) el.setAttribute('transform', mt);
      if (L.barbe) {
        this.barbe.setAttribute('d', `M-53,6 C-53,40 -30,68 ${n(f * .7)},69 C${n(f + 34)},67 57,34 55,4 C51,26 ${n(f + 36)},38 ${n(f + 27)},30 Q${n(f)},19 ${n(f - 26)},31 C-36,42 -47,28 -53,6 Z`);
        this.barbeTour.setAttribute('d', `M${n(mx - 25)},36 Q${n(mx)},24 ${n(mx + 25)},35 Q${n(mx + 21)},${n(52 + v.mo * 9)} ${n(mx)},${n(53 + v.mo * 10)} Q${n(mx - 21)},${n(52 + v.mo * 9)} ${n(mx - 25)},36 Z`);
      }
      this.cheveux(v, f, t);
      this.sueur.forEach((d, i) => {
        const k = (t * .9 + i / 3) % 1, a = [-150, -35, -100][i] * R, r = 72 + k * 30, x0 = Math.cos(a) * r, y0 = Math.sin(a) * r;
        d.setAttribute('d', `M${n(x0)},${n(y0 - 10)} Q${n(x0 + 8)},${n(y0 + 4)} ${n(x0)},${n(y0 + 7)} Q${n(x0 - 8)},${n(y0 + 4)} ${n(x0)},${n(y0 - 10)} Z`); d.setAttribute('opacity', n(v.sueur * (1 - k) * 10) / 10);
      });
      return this;
    }
    cheveux(v, f, t) {
      const L = this.L, w = Math.sin(t * 2.4) * 1.2;
      if (L.cheveux === 'boucles') {
        const N = 10, pts = [];
        for (let i = 0; i <= N; i++) {
          const a = (188 + (344 - 188) * i / N) * R, m = [0, 5, 1, 7, 3, 8, 2, 6, 1, 4, 0][i] + (i > 0 && i < N ? v.dresse * (i % 2 ? 40 : 12) + w : 0);
          pts.push([Math.cos(a) * (61 + m), -8 + Math.sin(a) * (62 + m)]);
        }
        let d = `M${n(pts[0][0])},${n(pts[0][1])}`;
        for (let i = 1; i <= N; i++) { const c = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) * (v.dresse > .5 ? .9 : .56); d += ` A${n(c)},${n(c)} 0 0,1 ${n(pts[i][0])},${n(pts[i][1])}`; }
        for (const [x, y] of [[47 + f * .15, -40], [27 + f * .3, -48], [5 + f * .3, -51], [-17 + f * .3, -49], [-36, -40], [-48, -24], [-56, -6]]) d += ` A12,11 0 0,1 ${n(x)},${n(y)}`;
        this.poils.setAttribute('d', d + ' Z');
        this.meches.setAttribute('d', 'M-38,-50 q8,-14 18,-4 M-8,-66 q12,-10 18,3 M20,-54 q12,-8 18,4 M-20,-52 q6,-10 14,-2');
      } else if (L.cheveux === 'plaques') {
        this.poils.setAttribute('d', `M-55,8 C-68,-40 -52,-86 4,-84 C44,-84 60,-52 53,-26 Q46,-48 ${n(f + 14)},-52 L${n(f + 4)},-42 L${n(f - 8)},-52 Q-34,-46 -40,-16 L-42,6 Z`);
        this.meches.setAttribute('d', 'M-46,-26 Q-40,-64 6,-74 M-30,-44 Q-12,-66 28,-68 M-52,-8 Q-56,-44 -28,-68');
        const tr = v.tremble * Math.sin(t * 60) * 3;
        this.moustache.setAttribute('d', `M${n(f + 2)},${n(27 + tr)} Q${n(f - 16)},${n(22 - tr)} ${n(f - 36)},${n(33 + tr)} Q${n(f - 16)},${n(31 - tr)} ${n(f + 2)},${n(32 + tr)} Q${n(f + 18)},${n(30 + tr)} ${n(f + 36)},${n(31 - tr)} Q${n(f + 18)},${n(21 + tr)} ${n(f + 2)},${n(27 + tr)} Z`);
        this.rides.setAttribute('d', `M${n(f - 30)},14 q-5,6 -7,14 M${n(f + 34)},12 q4,6 4,13`);
      } else if (L.cheveux === 'casquette') {
        this.arriere.setAttribute('d', 'M-46,-22 q-26,-2 -24,16 q-16,10 -4,24 q4,18 24,14 L-34,-10 Z');
        tf(this.cap, v.capY * -.25, -14 - v.capY, 1, -v.capY * .22);
        this.moustache.setAttribute('d', `M${n(f + 3)},24 C${n(f - 14)},14 ${n(f - 34)},20 ${n(f - 47)},${n(38 + w)} C${n(f - 30)},46 ${n(f - 10)},44 ${n(f + 3)},36 C${n(f + 16)},44 ${n(f + 34)},45 ${n(f + 46)},${n(36 + w)} C${n(f + 34)},18 ${n(f + 16)},14 ${n(f + 3)},24 Z`);
        this.rides.setAttribute('d', `M${n(f - 42)},8 q-6,3 -8,8 M${n(f - 42)},2 q-7,0 -10,3 M${n(f + 41)},6 q5,3 6,8 M-24,-48 Q0,-54 26,-48 M-18,-58 Q0,-63 20,-58`);
        if (this.lun) this.lun.setAttribute('d', [f - 20, f + 21].map(c => `M${n(c - 18)},-5 a18,18 0 1,0 36,0 a18,18 0 1,0 -36,0`).join(' ') + ` M${n(f - 2)},-7 q2,-5 5,0 M${n(f - 38)},-7 L-50,-4`);
      } else if (L.cheveux === 'court') {
        this.poils.setAttribute('d', `M-57,0 C-66,-76 64,-80 57,-12 Q40,-46 ${n(f)},-38 Q-34,-44 -46,-4 Z`);
        this.meches.setAttribute('d', '');
      } else if (L.cheveux === 'long') {
        this.arriere.setAttribute('d', 'M-58,-10 C-70,-86 68,-88 60,-8 Q74,40 56,72 L-60,72 Q-72,30 -58,-10 Z');
        this.poils.setAttribute('d', `M-57,6 C-66,-78 64,-82 57,-4 Q44,-40 ${n(f + 10)},-44 Q-34,-34 -57,6 Z`);
      } else if (L.cheveux === 'chauve') {
        this.poils.setAttribute('d', 'M-56,4 Q-62,-24 -46,-36 Q-44,-16 -44,6 Z');
      }
    }
  }

  // ------------------------------------------------------------------ allures
  const LOOKS = {
    yanis: {forme: 'ovale', skin: '#cf9563', skinD: '#a56c40', poil: '#2c1f28', poilL: '#6b5060', iris: '#7b4720', cheveux: 'boucles', barbe: true, oeil: 15.5, sourcilW: 8,
      toon: {top: 'shirt', shirt: '#f58220', shirtD: '#c95f10', trim: '#c95f10', legs: 'pants', pants: '#4a78b8', shoe: '#efe8d8', shoeD: '#b7a585', sole: '#8f8068', num: null}},
    balayeur: {forme: 'rond', skin: '#f3cba8', skinD: '#cf9a78', poil: '#f4f2ee', moustache: '#fbfaf6', iris: '#5b7fa6', cheveux: 'casquette', casquette: '#3da35a', casquetteD: '#2a7a41', lunettes: true, oeil: 11.5, sourcilW: 10,
      toon: {top: 'shirt', shirt: '#efe2c4', shirtD: '#cbb98f', legs: 'pants', pants: '#8b8f9a', shoe: '#6b4a34', shoeD: '#4a3222', sole: '#2a2230', num: null, scale: .84, build: 1.04}},
    costume: {forme: 'pointu', skin: '#f0c9ab', skinD: '#c8957a', poil: '#9aa0ac', poilL: '#dfe3ea', moustache: '#17111b', sourcil: '#3a3540', iris: '#5f6b3a', cheveux: 'plaques', oeil: 12.5, sourcilW: 8,
      toon: {top: 'suit', shirt: '#5b2a86', shirtD: '#3f1a62', tie: '#ffd21f', legs: 'pants', pants: '#4d2274', shoe: '#2b2533', shoeD: '#5a5266', sole: '#0d0a10', num: null, scale: 1.14, build: 1.22}},
    vendeur: {forme: 'rond', skin: '#e8b48c', skinD: '#b98360', poil: '#7a4426', iris: '#4a5a3a', cheveux: 'chauve', oeil: 12, sourcilW: 9, barbe: true,
      toon: {top: 'shirt', shirt: '#d9574a', shirtD: '#a83a30', legs: 'pants', pants: '#5a4a3a', num: null, build: 1.2}},
  };
  // partie 2 : le balayeur jeune (inventeur) et le juge
  LOOKS.jeune = Object.assign({}, LOOKS.balayeur, {poil: '#6b3f22', moustache: '#6b3f22', toon: Object.assign({}, LOOKS.balayeur.toon, {pants: '#6d6256'})});
  LOOKS.juge = {forme: 'ovale', skin: '#d9a57e', skinD: '#ad7a56', poil: '#b9bcc6', sourcil: '#6f727d', iris: '#4a5f7a', cheveux: 'court', oeil: 13.5, sourcilW: 9,
    toon: {top: 'shirt', shirt: '#3b3548', shirtD: '#282333', legs: 'pants', pants: '#3b3548', shoe: '#2b2533', shoeD: '#5a5266', num: null, build: 1.12}};
  const PASS = [['#e0b089', '#b98360', '#5a3a22', 'court', '#4fb3a5', '#37807a', '#5a4a6a'], ['#8a5a3c', '#6a3f28', '#231820', 'long', '#e8c341', '#b8952a', '#7a3a4a'], ['#f3cba8', '#cf9a78', '#c9702a', 'long', '#c9577c', '#96385a', '#3f5a7a'],
    ['#c58c62', '#9c6844', '#33272e', 'court', '#6b8fd6', '#4a69a6', '#5a5048'], ['#f0c9ab', '#c8957a', '#d9c08a', 'court', '#8a5ab0', '#653d86', '#4a5a4a'], ['#6e4630', '#4e2f1f', '#1f161c', 'chauve', '#d97a3a', '#a85622', '#3a4a6a']];
  const passant = i => { const [skin, skinD, poil, cheveux, shirt, shirtD, pants] = PASS[i % PASS.length]; return {forme: i % 2 ? 'ovale' : 'rond', skin, skinD, poil, cheveux, oeil: 12, toon: {top: i % 3 ? 'shirt' : 'tee', shirt, shirtD, legs: 'pants', pants, num: null, trim: shirtD, build: .95 + (i % 3) * .1}}; };

  class Perso {
    constructor(parent, look, trait = 1) {
      const L = typeof look === 'string' ? LOOKS[look] : look; this.nom = look; this.ph = (typeof look === 'string' ? look.length : 3) * .37;
      const tn = this.tn = new Toon(parent, Object.assign({skin: L.skin, skinD: L.skinD, hair: L.poil}, L.toon));
      this.trait = trait; this.root = tn.root;
      // la tête Toon est cachée et remplacée par la nôtre
      const hid = G(tn.head.g); hid.style.display = 'none';
      [...tn.head.g.children].forEach(c => { if (c !== hid) hid.appendChild(c); });
      this.tete = new Tete(tn.head.g, Object.assign({trait}, L)); this.tq = L.tq || 1.22;
      if (trait !== 1) tn.body.querySelectorAll('path').forEach(p => { if (tn.head.g.contains(p) || p.getAttribute('stroke') !== OL) return; const w = +p.getAttribute('stroke-width'); p.setAttribute('stroke-width', w > 24 ? w - 12 + 12 * trait : w * trait); });
      const T = this.torse = G(tn.tor.g);
      if (look === 'yanis') {
        tn.tor.collar.style.display = 'none';
        path(T, 'M-50,-172 C-72,-206 -30,-212 0,-206 C34,-212 74,-204 52,-170 C30,-150 -28,-150 -50,-172 Z', '#e07112', 6 * trait);
        line(T, 'M-14,-158 L-18,-112 M16,-158 L18,-116', '#fff3df', 5 * trait);
        path(T, 'M-30,-58 L34,-58 L46,-14 L-42,-14 Z', '#e97a18', 4.5 * trait);
        line(T, 'M30,-100 l12,6 M34,-90 l9,3', '#c95f10', 3);
        this.pieces = [tn.nArm, tn.fArm].map(a => { const p = G(a.g); rect(p, -17, -16, 34, 32, '#3b82d8', 4 * trait, {rx: 5}); line(p, 'M-11,-10 H11 M-11,10 H11', '#e8f2ff', 2.5, {'stroke-dasharray': '4 5'}); return p; });
        this.trous = [tn.nLeg, tn.fLeg].map(l => { const p = G(l.g); path(p, 'M-16,-9 L-6,-14 L4,-10 L15,-12 L17,8 L6,13 L-5,9 L-16,12 Z', L.skin, 3.5 * trait); line(p, 'M-13,-2 H13 M-11,5 H12', '#dfeaf8', 2.5); return p; });
        this.taches = [tn.nLeg, tn.fLeg].map(l => ell(l.g, 0, 0, 7, 4, '#a08c68', 0));
      }
      if (look === 'jeune') this.tete.rides.style.display = 'none';
      if (look === 'juge') { path(T, 'M-62,0 H62 L96,150 H-96 Z', '#3b3548', 6 * trait); line(T, 'M-30,10 L-44,140 M20,10 L30,140', '#282333', 6); path(T, 'M-10,-172 H22 L30,-104 H8 L4,-112 L0,-104 H-20 Z', '#fbf8f1', 5 * trait); line(T, 'M5,-168 V-114', '#c9c4b8', 4); }
      if (look === 'balayeur' || look === 'jeune') {
        tn.tor.shirt.setAttribute('fill', '#46a85c'); tn.tor.shade.setAttribute('fill', '#2f7d42');
        line(T, 'M4,-150 V4', OL, 4.5 * trait); for (const y of [-120, -80, -40]) ell(T, 14, y, 4.5, 4.5, '#ffe08a', 2.5 * trait);
        path(T, 'M22,-62 h26 v26 h-26 Z', '#3a9450', 4 * trait);
      }
      if (look === 'costume') {
        for (const a of [tn.nArm, tn.fArm]) { a.h.setAttribute('fill', '#2d2836'); a.hT.setAttribute('fill', '#2d2836'); a.hl.setAttribute('stroke', '#6a6278'); }
        line(T, 'M-22,-168 L-6,-70 L4,-6 M36,-168 L16,-74', '#2f1249', 6 * trait);
        path(T, 'M34,-116 l22,-4 l-2,16 l-18,2 Z', '#ffd21f', 3 * trait); ell(T, 10, -48, 5, 5, '#ffd21f', 2.5 * trait);
      }
      if (look === 'vendeur') { path(T, 'M-34,-128 L40,-128 L56,6 L-48,6 Z', '#9aa0a8', 5 * trait); line(T, 'M-30,-128 L-22,-178 M36,-128 L30,-178', '#7d838c', 8); path(T, 'M-22,-66 H32 V-26 H-22 Z', '#868c95', 4 * trait); }
    }
    set(pose, ex, x, y, dir = 1, s = 1, t = 0) {
      const tn = this.tn, p = Object.assign({}, pose), br = Math.sin(t * 2.3 + this.ph);
      p.tor = (p.tor ?? 3) + br * .9; p.nua = (p.nua ?? 8) + br * 1.2; p.fua = (p.fua ?? -8) - br * 1.2;
      tn.set(p, x, y, dir, s, t);
      const [nm, pl] = Array.isArray(ex) ? ex : [ex, {}];
      this.tete.set([nm, Object.assign({f: lerp(13, 0, clamp(p.turn ?? .35) * 1.0), ph: this.ph}, pl)], t, 0, -6, this.tq);
      this.torse.setAttribute('transform', `rotate(${n(p.tor)}) scale(${n(lerp(.72, 1, clamp(p.turn ?? .35)) * 100) / 100},1)`);
      if (this.trait !== 1) for (const a of [tn.nArm, tn.fArm]) for (const [o, h] of [[a.olH, a.h], [a.olT, a.hT]]) for (const r of ['rx', 'ry']) o.setAttribute(r, +h.getAttribute(r) + 6 * this.trait);
      if (this.pieces) {
        const at = (el, k = 1) => el.getAttribute('d').split(/[ML ]+/).filter(Boolean)[k].split(',').map(Number);
        [tn.nArm, tn.fArm].forEach((a, i) => { const e = at(a.fF, 0), w = at(a.fF); tf(this.pieces[i], e[0], e[1], 1, Math.atan2(w[1] - e[1], w[0] - e[0]) / R); show(this.pieces[i], (dir > 0) === (i === 0)); });
        [tn.nLeg, tn.fLeg].forEach((l, i) => { const e = at(l.fS, 0), w = at(l.fS); tf(this.trous[i], e[0], e[1], 1, Math.atan2(w[1] - e[1], w[0] - e[0]) / R - 90); show(this.trous[i], (dir > 0) !== (i === 0)); tf(this.taches[i], w[0] + 14, w[1] + 4); });
      }
      return this;
    }
    at(j) { return this.tn.at(j); }
    // glisse un objet entre le corps et le bras proche ; il se place en coordonnées du corps (hanche = 0,0)
    porte(fn) { const g = G(this.tn.body); this.tn.body.insertBefore(g, this.tn.nArm.g); fn(g); return g; }
  }

  // ------------------------------------------------------------------ objets
  // le coffre : 200 x 200, posé sur (0,0). ouv 0..1 porte, plaque 0..1 (plaque dorée sur le dessus)
  class Coffre {
    constructor(parent, {neuf = false, trait = 1} = {}) {
      const g = this.g = G(parent), q = trait, C = neuf ? ['#b7c9dc', '#dbe7f2', '#8ba0b8', '#a7bbd0'] : ['#cc6a30', '#e08a48', '#94451d', '#b95a26'];
      path(g, 'M-100,-200 L-52,-246 H148 L100,-200 Z', C[1], 6 * q);
      path(g, 'M100,-200 L148,-246 V-46 L100,0 Z', C[2], 6 * q);
      this.pl = G(g);
      path(this.pl, 'M-36,-211 L-14,-234 H92 L70,-211 Z', '#ffd24a', 4 * q); line(this.pl, 'M-8,-218 q7,-7 12,0 t12,0 t12,0 t12,0 t12,0 M2,-227 q6,-5 11,0 t11,0 t11,0 t11,0', '#a8741a', 3);
      path(g, 'M-100,-200 H100 V0 H-100 Z', C[0], 6 * q);
      if (!neuf) {
        path(g, 'M-97,-197 h52 q-6,18 -24,16 q-10,18 -28,12 Z M97,-40 q-22,-4 -24,14 q-18,4 -16,23 h40 Z', '#8f8b90', 0);
        path(g, 'M112,-170 l20,-18 v34 l-20,16 Z M116,-60 l22,-18 v18 l-22,20 Z M20,-240 h40 l-12,10 h-34 Z', '#7e3a18', 0, {opacity: .6});
      } else line(g, 'M-86,-30 V-180 H-30', '#fff', 7, {opacity: .8});
      rect(g, -82, -182, 164, 164, '#1a1220', 5 * q);
      path(g, 'M-79,-179 L-46,-150 V-46 L-79,-21 Z', '#4a2a22', 0); path(g, 'M-79,-21 L-46,-46 H79 V-21 Z', '#6a3a26', 0); path(g, 'M-46,-150 H79 V-46 H-46 Z', '#2c1a22', 0);
      const d = this.porte = G(g);
      path(d, 'M0,-182 H164 V-18 H0 Z', C[3], 6 * q);
      this.ext = G(d); this.int = G(d);
      path(this.ext, 'M12,-170 H152 V-30 H12 Z', C[0], 4 * q);
      if (!neuf) { path(this.ext, 'M14,-168 h34 q2,20 -14,18 q-8,14 -20,8 Z M150,-32 h-40 q2,-20 18,-16 q8,-16 22,-10 Z M112,-166 h30 v14 q-18,8 -30,-14 Z', '#8a3f1a', 0, {opacity: .75}); line(this.ext, 'M30,-60 l16,8 M34,-48 l10,5 M128,-124 l12,10', '#f0a468', 4); }
      ell(this.ext, 86, -100, 40, 40, OL, 0); ell(this.ext, 86, -100, 35, 35, '#e8b53a', 0); ell(this.ext, 86, -100, 22, 22, '#b9851c', 4 * q);
      this.roue = G(this.ext); line(this.roue, 'M0,-31 V31 M-31,0 H31', '#ffe28a', 8); ell(this.roue, 0, 0, 10, 10, '#ffe28a', 4 * q);
      path(this.int, 'M14,-168 H150 V-32 H14 Z', '#8a4522', 4 * q); line(this.int, 'M30,-150 H134 M30,-50 H134', '#6a3216', 5);
      for (const y of [-160, -52]) rect(g, -98, y, 18, 32, '#8f8b90', 4 * q, {rx: 4});
      this.set(0, 0);
    }
    set(x, y, s = 1, rot = 0, {ouv = 0, plaque = 0, roue = 0} = {}) {
      tf(this.g, x, y, s, rot);
      const a = ouv * 128 * R, c = Math.cos(a), sn = Math.sin(a);
      this.porte.setAttribute('transform', `matrix(${n(c * 100) / 100 || .01},${n(sn * 16) / 100},0,1,-82,0)`);
      show(this.ext, c > 0); show(this.int, c <= 0);
      this.roue.setAttribute('transform', `translate(86,-100) rotate(${n(roue)})`);
      this.pl.setAttribute('opacity', plaque);
      return this;
    }
  }
  const billet = (parent, w = 200, trait = 1) => {
    const g = G(parent), h = w * .52;
    rect(g, -w / 2, -h / 2, w, h, '#f29a8a', 5 * trait, {rx: 5}); rect(g, -w * .44, -h * .38, w * .88, h * .76, '#fbd2c4', 0);
    ell(g, w * .24, 0, h * .24, h * .24, '#e06a5c', 0); ell(g, w * .24, 0, h * .15, h * .15, '#fbd2c4', 0);
    const tx = E('text', {x: -w * .16, y: h * .2, 'text-anchor': 'middle', 'font-family': 'Anton, sans-serif', 'font-size': h * .56, fill: '#b5382c'}, g); tx.textContent = '10 €';
    return g;
  };
  const liasse = (g, x, y, w, h, i = 0) => { const p = G(g, {transform: `translate(${n(x)},${n(y)})`}); rect(p, -w / 2, -h, w, h, ['#8ed08a', '#7cc47e', '#a2dc96'][i % 3], 4.5, {rx: 3}); rect(p, -w * .13, -h, w * .26, h, '#fff2c0', 3); line(p, `M${-w * .42},${n(-h * .35)} H${-w * .2} M${w * .2},${n(-h * .35)} H${w * .42}`, '#4f9a58', 3); return p; };
  // la valise ouverte vers nous, posée sur (0,0), largeur 420
  class Valise {
    constructor(parent, svg) {
      const g = this.g = G(parent);
      this.lueur = ell(g, 0, -190, 420, 300, FX.rad(svg, [[0, '#ffe88a', .95], [1, '#ffd23f', 0]]), 0);
      this.derriere = path(g, '', '#7b3fa8', 7); this.dl = line(g, '', '#a86bd0', 5);
      path(g, 'M-210,-90 L-182,-170 H182 L210,-90 Z', '#2a1436', 6);
      this.b = G(g); let i = 0;
      for (const [y, x0, w, nb] of [[-138, -168, 62, 6], [-112, -182, 68, 6], [-86, -196, 74, 6]]) for (let k = 0; k < nb; k++) liasse(this.b, x0 + (k + .5) * (-2 * x0 / nb), y, w * .95, 38, i++ + k);
      path(g, 'M-214,-94 H214 V-8 Q214,0 204,0 H-204 Q-214,0 -214,-8 Z', '#5a3524', 7); line(g, 'M-204,-74 H204', '#8a5a3c', 6);
      for (const x of [-120, 120]) rect(g, x - 20, -98, 40, 34, '#e8b53a', 5, {rx: 5});
      this.devant = path(g, '', '#6b4230', 7);
      this.set(0, 0);
    }
    set(x, y, s = 1, rot = 0, k = 1) {
      tf(this.g, x, y, s, rot);
      const a = k * 100 * R, yE = -170 + 80 * Math.cos(a) - 190 * Math.sin(a), wE = lerp(212, 196, k), d = `M-184,-170 H184 L${n(wE)},${n(yE)} H${n(-wE)} Z`, av = yE > -170;
      this.derriere.setAttribute('d', av ? '' : d); this.devant.setAttribute('d', av ? d : ''); this.dl.setAttribute('d', av || yE > -210 ? '' : `M-150,-186 L${n(-wE + 22)},${n(yE + 18)} H${n(wE - 22)} L150,-186`);
      this.lueur.setAttribute('opacity', n(clamp(k * 1.4 - .3) * 10) / 10); show(this.b, k > .05);
      return this;
    }
  }
  const balai = parent => {
    const g = G(parent);
    line(g, 'M0,-300 V150', OL, 26); line(g, 'M0,-300 V150', '#e03a34', 15); line(g, 'M-3,-290 V130', '#ff8a7a', 4);
    path(g, 'M-22,140 H22 L58,280 Q0,300 -58,280 Z', '#e8c35a', 6); line(g, 'M-12,170 L-30,276 M0,170 V284 M12,170 L30,276', '#a87a22', 4); rect(g, -26, 138, 52, 22, '#b5382c', 5, {rx: 4});
    return g;
  };
  // grande main de gros plan : poignet en (0,0), vers la droite. doigts : [angle, pliure] par doigt, pouce : [angle, pliure]
  class Main {
    constructor(parent, {skin, skinD, manche, mancheD, gant = false, piece = false}) {
      const g = this.g = G(parent), W = 9;
      this.bras = G(g); path(this.bras, 'M-900,-92 L-60,-74 V74 L-900,92 Z', manche, 10); path(this.bras, 'M-900,40 L-60,34 V74 L-900,92 Z', mancheD, 0, {opacity: .7}); path(this.bras, 'M-84,-82 Q-70,-88 -52,-82 V82 Q-70,88 -84,82 Z', mancheD, 9);
      if (piece) { rect(this.bras, -420, -60, 150, 120, '#3b82d8', 8, {rx: 14}); line(this.bras, 'M-404,-44 H-288 M-404,44 H-288', '#e8f2ff', 5, {'stroke-dasharray': '12 12'}); }
      this.palO = line(g, 'M-40,0 L70,0', OL, 136 + 2 * W); this.dg = [0, 1, 2, 3].map(() => [line(g, '', OL, 46 + 2 * W), line(g, '', skin, 46)]);
      line(g, 'M-40,0 L70,0', skin, 136); line(g, 'M-20,46 Q40,62 92,40', skinD, 9, {opacity: .7}); if (gant) line(g, 'M20,-34 L66,-36 M20,-10 L70,-12 M20,14 L66,12', '#6a6278', 6);
      this.pc = [line(g, '', OL, 50 + 2 * W), line(g, '', skin, 50)];
      if (gant) line(g, 'M-46,-62 V62', '#1c1822', 12);
      this.g.querySelectorAll('path').forEach(() => {});
    }
    set(x, y, s, rot, doigts, pouce, flip = 1) {
      this.g.setAttribute('transform', `translate(${n(x)},${n(y)}) rotate(${n(rot)}) scale(${s},${s * flip})`);
      const seg = (bx, by, a, c, len) => { let d = `M${n(bx)},${n(by)}`; for (const [k, q] of [[.42, 0], [.32, 1], [.26, 2]]) { bx += Math.cos((a + c * q) * R) * len * k; by += Math.sin((a + c * q) * R) * len * k; d += ` L${n(bx)},${n(by)}`; } this.bout = [bx, by]; return d; };
      this.dg.forEach(([o, f], i) => { const j = 3 - i, [a, c] = doigts[j] || doigts[0], d = seg(98, -48 + j * 32, a, c, [128, 142, 134, 108][j]); o.setAttribute('d', d); f.setAttribute('d', d); });
      const d = seg(18, -56, pouce[0], pouce[1], 136); this.pc[0].setAttribute('d', d); this.pc[1].setAttribute('d', d);
      return this;
    }
  }
  const MAINS = {yanis: {skin: '#cf9563', skinD: '#a56c40', manche: '#f58220', mancheD: '#c95f10', piece: true}, vendeur: {skin: '#e8b48c', skinD: '#b98360', manche: '#d9574a', mancheD: '#a83a30'}, costume: {skin: '#2d2836', skinD: '#4a4458', manche: '#5b2a86', mancheD: '#3f1a62', gant: true}};
  const lampe = parent => { const g = G(parent); path(g, 'M-90,-22 H30 V22 H-90 Z', '#d8433a', 6); path(g, 'M30,-22 L66,-38 V38 L30,22 Z', '#5a5a66', 6); ell(g, 67, 0, 9, 35, '#fff6b8', 5); rect(g, -50, -30, 30, 12, '#ffd21f', 4); return g; };

  // ------------------------------------------------------------------ véhicules
  const roue = (g, x, y, r) => { const w = G(g, {}); ell(w, 0, 0, r, r, '#2a2430', 7); ell(w, 0, 0, r * .56, r * .56, '#c9ccd4', 5); line(w, `M0,${-r * .5} V${r * .5} M${-r * .5},0 H${r * .5}`, '#7a7d88', 6); return {set: a => tf(w, x, y, 1, a)}; };
  // camionnette de côté, vers la droite, roues sur y = 0
  class Camion {
    constructor(parent) {
      const g = this.g = G(parent), c = this.c = G(g);
      path(c, 'M-320,-60 V-330 Q-320,-352 -298,-352 H96 Q112,-352 122,-340 L188,-218 L290,-196 Q316,-190 316,-164 V-60 Z', '#93cdea', 8);
      path(c, 'M-316,-116 H312 V-64 H-316 Z', '#69abcd', 0); line(c, 'M-320,-118 H314', OL, 5);
      path(c, 'M70,-316 H98 L164,-214 H70 Z', '#dff3ff', 7); line(c, 'M54,-330 V-66 M54,-208 H180', OL, 5); rect(c, 74, -186, 40, 12, '#e8edf2', 4, {rx: 5});
      rect(c, -286, -318, 300, 176, '#a9dcf3', 5, {rx: 10}); line(c, 'M-250,-250 q26,22 54,2 M-240,-236 q18,12 34,2 M-90,-190 l28,14 l-10,16', '#4f8fb0', 6); path(c, 'M-160,-316 h46 l-8,22 h-28 Z M-20,-146 h30 v-34 q-26,6 -30,34 Z', '#c07a48', 0);
      this.phare = ell(c, 306, -146, 17, 24, '#fff2b0', 6, {transform: 'rotate(24 306 -146)'}); line(c, 'M298,-118 l12,14', '#8f8b90', 6);
      rect(c, 288, -84, 48, 24, '#c9ccd4', 6, {rx: 6}); rect(c, -340, -84, 40, 24, '#c9ccd4', 6, {rx: 6}); rect(c, -322, -140, 12, 28, '#e8343d', 4);
      this.r = [roue(g, -196, -54, 54), roue(g, 196, -54, 54)];
    }
    set(x, y, s, rot, t, v = 0) { tf(this.g, x, y, s, rot); this.c.setAttribute('transform', `translate(0,${n(Math.sin(t * (v ? 24 : 2)) * (v ? 4 : 1))})`); this.r.forEach(r => r.set((t * v * 60) % 360)); return this; }
  }
  class Voiture {
    constructor(parent) {
      const g = this.g = G(parent), c = this.c = G(g);
      path(c, 'M-420,-58 V-132 Q-416,-160 -376,-166 L-250,-178 L-170,-256 Q-160,-266 -140,-266 H60 Q78,-266 92,-254 L176,-176 L372,-158 Q418,-152 422,-112 V-58 Z', '#2a2533', 8);
      path(c, 'M-226,-180 L-158,-246 H-44 V-180 Z M-24,-246 H58 L138,-180 H-24 Z', '#6d7fa8', 6); path(c, 'M-140,-240 h36 l-56,56 h-36 Z M20,-240 h22 l-50,56 h-10 Z', '#a9bbe0', 0, {opacity: .7});
      line(c, 'M-410,-128 H410', '#6a6080', 6); line(c, 'M-34,-176 V-64', OL, 5); line(c, 'M-370,-154 L-250,-166 M200,-164 L360,-150', '#8a80a0', 6);
      path(c, 'M340,-146 L420,-132 L414,-104 L356,-116 Z', '#ffe45a', 6); rect(c, -424, -140, 18, 30, '#ff3d3d', 5); path(c, 'M372,-92 H424 V-62 H372 Z', '#c9ccd4', 5); line(c, 'M384,-90 V-64 M398,-90 V-64 M411,-90 V-64', OL, 4);
      this.r = [roue(g, -270, -50, 52), roue(g, 262, -50, 52)];
    }
    set(x, y, s, rot, t, v = 0) { tf(this.g, x, y, s, rot); this.c.setAttribute('transform', `translate(0,${n(Math.sin(t * 19) * (v ? 3 : 0))})`); this.r.forEach(r => r.set((t * v * 60) % 360)); return this; }
  }
  // camionnette vue de face ; .dedans reçoit le conducteur (découpé par le pare-brise). Largeur 760, roues sur y = 0
  class CamionFace {
    constructor(parent, svg) {
      const g = this.g = G(parent), VIT = 'M-300,-430 L-268,-716 Q-264,-734 -244,-734 H244 Q264,-734 268,-716 L300,-430 Z';
      for (const x of [-300, 220]) rect(g, x, -90, 84, 96, '#2a2430', 8, {rx: 14});
      path(g, 'M-370,-60 V-400 L-330,-760 Q-324,-796 -286,-796 H286 Q324,-796 330,-760 L370,-400 V-60 Z', '#93cdea', 10);
      path(g, VIT, '#22304a', 10); const c = G(g, {'clip-path': clip(svg, VIT)}); this.fond = path(c, VIT, '#26395c', 0); this.dedans = G(c);
      line(c, 'M-230,-440 L-130,-740 M-190,-440 L-90,-740', '#fff', 14, {opacity: .16}); path(g, VIT, 'none', 9);
      path(g, 'M-370,-400 H370 V-60 H-370 Z', '#93cdea', 0); line(g, 'M-370,-400 Q0,-430 370,-400', OL, 8); path(g, 'M-370,-170 H370 V-64 H-370 Z', '#69abcd', 0);
      line(g, 'M-330,-190 q50,30 90,-4 M200,-360 l40,20 l-14,22', '#4f8fb0', 8); path(g, 'M120,-398 h70 q-10,30 -40,24 q-20,12 -30,-24 Z', '#c07a48', 0);
      rect(g, -130, -330, 260, 116, '#5a6474', 8, {rx: 16}); line(g, 'M-110,-300 H110 M-110,-272 H110 M-110,-244 H110', '#c9ccd4', 9);
      this.ph = [G(g, {transform: 'translate(-248,-270)'}), G(g, {transform: 'translate(252,-246) rotate(18)'})].map(q => { const h = ell(q, 0, 0, 150, 150, FX.rad(svg, [[0, '#fff3a8', .9], [1, '#fff3a8', 0]]), 0); return {h, l: ell(q, 0, 0, 54, 54, '#fff2b0', 9)}; });
      line(g, 'M284,-186 q14,20 2,34', '#8f8b90', 8); rect(g, -396, -128, 792, 52, '#c9ccd4', 9, {rx: 16});
      for (const x of [-1, 1]) path(g, `M${x * 345},-560 L${x * 420},-580 V-480 L${x * 350},-490 Z`, '#69abcd', 8);
    }
    phares(k) { this.ph.forEach(p => { p.h.setAttribute('opacity', k); p.l.setAttribute('fill', k > .3 ? '#fff6c0' : '#7a8290'); }); }
  }

  // ------------------------------------------------------------------ décors et effets
  const plaid = svg => { const id = 'pl' + (++uid), p = E('pattern', {id, width: 80, height: 80, patternUnits: 'userSpaceOnUse'}, svg.defs); rect(p, 0, 0, 80, 80, '#d9483b', 0); rect(p, 0, 0, 28, 80, '#8f2430', 0, {opacity: .7}); rect(p, 0, 0, 80, 28, '#8f2430', 0, {opacity: .7}); line(p, 'M54,0 V80 M0,54 H80', '#ffe9c0', 6); return `url(#${id})`; };
  const fond = (g, svg, stops) => rect(g, -500, -500, 2080, 2920, FX.lin(svg, stops), 0);
  const store = (g, x, y, w, c1, c2) => { const nb = Math.round(w / 60), s = w / nb; for (let i = 0; i < nb; i++) path(g, `M${n(x + i * s)},${y} h${n(s)} v90 a${n(s / 2)},30 0 0,1 ${n(-s)},0 Z`, i % 2 ? c2 : c1, 5); rect(g, x - 8, y - 14, w + 16, 20, '#8a5a3c', 5); };
  const marche = (g, svg, sol = 1160) => {
    fond(g, svg, [[0, '#7fd0f0'], [.5, '#ffe9b8'], [1, '#ffe9b8']]);
    FX.skyline(g, -300, 1400, sol - 120, '#e8b98a', 12, 300, 560, '#fff3c8').setAttribute('opacity', .75);
    rect(g, -500, sol, 2080, 1200, '#d8a878', 0); line(g, `M-500,${sol} H1580`, OL, 6); line(g, `M-500,${sol + 90} H1580 M-500,${sol + 220} H1580 M100,${sol} L-60,${sol + 700} M420,${sol} L360,${sol + 700} M740,${sol} L820,${sol + 700}`, '#b98a5c', 5);
    for (const [x, w, a, b] of [[-260, 420, '#e8504a', '#fff3df'], [250, 480, '#3fa7a0', '#fff3df'], [820, 480, '#f2b632', '#fff3df']]) { rect(g, x + 14, sol - 420, 14, 420, '#8a5a3c', 5); rect(g, x + w - 28, sol - 420, 14, 420, '#8a5a3c', 5); rect(g, x + 10, sol - 130, w - 20, 130, '#b0744a', 6); store(g, x, sol - 440, w, a, b); }
  };
  const nuages = (g, c, y, op = 1) => { const q = G(g, {opacity: op}); for (const [x, dy, s] of [[40, 0, 1], [460, 60, 1.4], [900, -20, 1.1], [1250, 50, 1]]) path(q, 'M-120,30 q-40,-50 20,-60 q20,-60 80,-30 q60,-30 80,30 q60,10 20,60 Z', c, 0, {transform: `translate(${x},${y + dy}) scale(${s})`}); return q; };
  // intérieur du camion, vu de côté : parois nervurées, matelas, couverture à carreaux
  const cabane = (g, svg, nuit, sol = 1150) => {
    fond(g, svg, nuit ? [[0, '#141c40'], [.6, '#2c3f78'], [1, '#18204a']] : [[0, '#5a9ab8'], [.6, '#8cc4dc'], [1, '#5a8aa4']]);
    for (let x = -300; x < 1500; x += 180) { rect(g, x, 180, 26, sol - 180, nuit ? '#1c2856' : '#6aa8c4', 5); }
    line(g, 'M-500,300 H1580', nuit ? '#101736' : '#4a86a2', 22); rect(g, -500, sol, 2080, 1200, nuit ? '#1d1a38' : '#7a6a5c', 7);
  };
  const matelas = (g, svg, x, y, w, couv = true) => { rect(g, x, y, w, 110, '#e9dfc8', 7, {rx: 34}); line(g, `M${x + 24},${y + 58} H${x + w - 24}`, '#bfae8c', 6); if (couv) path(g, `M${x + w * .5},${y - 14} Q${x + w * .76},${y - 34} ${x + w + 8},${y - 8} L${x + w + 14},${y + 96} Q${x + w * .8},${y + 80} ${x + w * .5},${y + 98} Z`, plaid(svg), 7); };
  const nuage = (g, cx, cy, rx, ry, fill = '#fff') => { const N = 11; let d = ''; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, c = (rx + ry) / 2 * .36; d += i ? ` A${n(c)},${n(c)} 0 0,1 ${n(x)},${n(y)}` : `M${n(x)},${n(y)}`; } return path(g, d + 'Z', fill, 8); };
  const lune = (g, x, y, r) => { ell(g, x, y, r * 1.5, r * 1.5, '#fff3c0', 0, {opacity: .14}); ell(g, x, y, r, r, '#fff0b8', 7); for (const [a, b, c] of [[-.35, -.2, .2], [.3, .25, .26], [.15, -.45, .13]]) ell(g, x + a * r, y + b * r, c * r, c * r, '#ead48a', 0); };
  const brique = (g, x, y, w, h, c, c2) => { rect(g, x, y, w, h, c, 8); let d = ''; for (let j = 0, yy = y + 50; yy < y + h; yy += 50, j++) { d += `M${x},${yy} H${x + w} `; for (let xx = x + (j % 2 ? 50 : 100); xx < x + w; xx += 100) d += `M${xx},${yy - 50} v50 `; } line(g, d, c2, 5); };
  const etincelles = (g, pts, coul = '#fff') => { const els = pts.map(() => path(g, 'M0,-26 Q3,-3 26,0 Q3,3 0,26 Q-3,3 -26,0 Q-3,-3 0,-26 Z', coul, 0)); return (t, k = 1) => els.forEach((e, i) => tf(e, pts[i][0], pts[i][1], k * (pts[i][2] || 1) * Math.max(0, Math.sin(t * 4 + i * 2.1)), t * 40)); };

  // ------------------------------------------------------------------ ajouts de la partie 2
  // veste bleu marine ouverte par-dessus le sweat orange (fin de l'histoire)
  const veste = p => {
    const M = '#24407e', D = '#182c5a', T = p.torse, q = p.trait;
    for (const a of [p.tn.nArm, p.tn.fArm]) { a.fU.setAttribute('stroke', M); a.fF.setAttribute('stroke', M); a.sh.setAttribute('stroke', D); a.cuff.setAttribute('stroke', '#f58220'); }
    p.pieces.forEach(x => { x.style.visibility = 'hidden'; });
    path(T, 'M-58,-176 L-24,-184 L-14,-120 L-22,10 H-60 C-74,-50 -76,-110 -66,-160 Z', M, 6 * q); path(T, 'M62,-172 L32,-184 L28,-120 L34,10 H60 C78,-50 80,-110 70,-158 Z', M, 6 * q);
    path(T, 'M-40,-184 L-22,-186 L-10,-118 L-34,-138 Z M44,-184 L30,-186 L24,-118 L48,-138 Z', D, 4.5 * q);
    return p;
  };
  // la serrure inventée : plaque de laiton 120 x 160 centrée en (0,0), pêne qui sort à droite
  class Serrure {
    constructor(parent, trait = 1) {
      const g = this.g = G(parent), q = trait;
      this.halo = ell(g, 0, 0, 150, 150, '#fff3a8', 0, {opacity: 0});
      this.pene = G(g); rect(this.pene, 20, -26, 62, 52, '#dfe5ee', 6 * q, {rx: 6}); line(this.pene, 'M58,-14 H72', '#fff', 6 * q);
      rect(g, -60, -80, 120, 160, '#ffc93a', 7 * q, {rx: 16}); rect(g, -46, -66, 92, 132, '#f0a92a', 4 * q, {rx: 10});
      for (const [x, y] of [[-50, -70], [50, -70], [-50, 70], [50, 70]]) ell(g, x, y, 5, 5, '#8a5a14', 0);
      this.roue = G(g); let d = ''; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 4 < 2 ? 38 : 29; d += `${i ? 'L' : 'M'}${n(Math.cos(a) * r)},${n(Math.sin(a) * r)} `; } path(this.roue, d + 'Z', '#ffe58a', 4 * q);
      path(g, 'M0,-20 a13,13 0 0,1 8,23 L13,28 H-13 L-8,3 A13,13 0 0,1 0,-20 Z', OL, 0);
      line(g, 'M-44,-48 Q-42,-62 -24,-62', '#fff', 7 * q, {opacity: .9});
    }
    set(x, y, s = 1, rot = 0, {pene = 1, eclat = 0} = {}) { tf(this.g, x, y, s, rot); tf(this.pene, (pene - 1) * 50, 0); tf(this.roue, 0, 0, 1, pene * 90); this.halo.setAttribute('opacity', n(eclat * 5) / 10); return this; }
  }
  // sous le pont de pierre : sol à y = 1120, arche ouverte sur le fleuve
  const PONT = {matin: ['#ffb98a', '#ffe9c4', '#b3a493', '#8d7f70', '#86bccb', '#c2ae8e', '#e0a58c'], nuit: ['#101a44', '#33478a', '#474a72', '#30325a', '#23386e', '#3a3a5c', '#1b2550'], soleil: ['#63c6f2', '#d9f4ff', '#d8c3a0', '#b39b78', '#4fb3d8', '#e3cb98', '#a9d2b0']};
  const sousPont = (g, svg, mode) => {
    const [c1, c2, p, pd, eau, sol, loin] = PONT[mode];
    rect(g, -500, -500, 2080, 1700, p, 0);
    let d = ''; for (let j = 0, y = -480; y < 1120; y += 90, j++) { d += `M-500,${y} H1580 `; for (let x = -500 + (j % 2) * 80; x < 1580; x += 160) d += `M${x},${y} v90 `; } line(g, d, pd, 5);
    const A = 'M90,1130 V740 A450,430 0 0,1 990,740 V1130 Z', o = G(g, {'clip-path': clip(svg, A)});
    rect(o, 0, 200, 1080, 950, FX.lin(svg, [[0, c1], [1, c2]]), 0);
    if (mode === 'nuit') { FX.stars(o, 60, 1080, 900, 5); lune(o, 760, 520, 60); } else ell(o, mode === 'matin' ? 720 : 300, mode === 'matin' ? 800 : 520, 74, 74, mode === 'matin' ? '#fff1b8' : '#ffe25a', 6);
    FX.skyline(o, 60, 1020, 960, loin, 9, 60, 220, mode === 'nuit' ? '#ffd27a' : '#fff3c8');
    rect(o, 0, 960, 1080, 200, eau, 6); const v = line(o, 'M120,1000 q30,-12 60,0 t60,0 M420,1040 q30,-12 60,0 t60,0 t60,0 M740,1000 q30,-12 60,0 t60,0 M160,1080 q30,-12 60,0 t60,0', '#fff', 7, {opacity: .55});
    window.Short.ups.push(t => v.setAttribute('transform', `translate(${n(Math.sin(t * 1.3) * 26)},0)`));
    let vs = ''; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 + i / 12); vs += `M${n(540 + Math.cos(a) * 450)},${n(740 + Math.sin(a) * 430)} L${n(540 + Math.cos(a) * 530)},${n(740 + Math.sin(a) * 510)} `; }
    line(g, 'M10,1130 V740 A530,510 0 0,1 1070,740 V1130', OL, 6); line(g, vs, OL, 5); line(g, 'M90,1130 V740 A450,430 0 0,1 990,740 V1130', OL, 9);
    rect(g, -500, 1120, 2080, 1300, sol, 0); line(g, 'M-500,1120 H1580', OL, 8); line(g, 'M60,1190 h130 M420,1230 h180 M790,1180 h140 M-60,1300 h200 M640,1330 h220', pd, 6);
  };
  // salle du tribunal : boiseries, colonnes, dallage
  const salle = (g, svg, sol = 1180) => {
    fond(g, svg, [[0, '#a8583a'], [.6, '#c9804e'], [1, '#8a4630']]);
    for (let x = -460; x < 1500; x += 250) { rect(g, x, 330, 200, sol - 430, '#b5683f', 6); rect(g, x + 28, 360, 144, sol - 490, '#a65a36', 4); }
    for (const x of [-60, 1020]) { rect(g, x, 120, 120, sol - 120, '#efe0c0', 7); line(g, `M${x + 34},130 V${sol} M${x + 62},130 V${sol} M${x + 90},130 V${sol}`, '#cdb88e', 6); }
    rect(g, -500, sol - 90, 2080, 90, '#7a3a26', 7); rect(g, -500, sol, 2080, 1200, '#d8b88a', 7);
    line(g, `M100,${sol} L-160,1960 M400,${sol} L300,1960 M700,${sol} L780,1960 M980,${sol} L1240,1960 M-500,${sol + 90} H1580 M-500,${sol + 230} H1580`, '#b08c5c', 5);
  };
  const caisse = (g, x, y, w, h, c = '#c8955a') => { const q = G(g); rect(q, x - w / 2, y - h, w, h, c, 7); line(q, `M${x - w / 2},${n(y - h * .66)} h${w} M${x - w / 2},${n(y - h * .33)} h${w}`, '#8a5a2c', 5); rect(q, x - w / 2, y - h, 24, h, '#dcae74', 5); rect(q, x + w / 2 - 24, y - h, 24, h, '#dcae74', 5); return q; };
  const pain = (g, trait = 1) => { const q = G(g); path(q, 'M-70,18 Q-86,-26 -40,-32 H44 Q86,-28 70,18 Q0,32 -70,18 Z', '#dd9a4a', 6 * trait); line(q, 'M-34,-20 l14,22 M0,-22 l14,22 M34,-20 l12,20', '#ffe0a0', 7 * trait); return q; };
  const marteau = parent => { const g = G(parent); line(g, 'M0,0 V-130', OL, 26); line(g, 'M0,0 V-130', '#a5673a', 14); rect(g, -70, -190, 140, 72, '#8a4a26', 7, {rx: 12}); rect(g, -52, -192, 18, 76, '#ffc93a', 4); rect(g, 34, -192, 18, 76, '#ffc93a', 4); return g; };
  // le dessin de la serrure : feuille jaunie 520 x 640 centrée en (0,0), signature illisible en bas
  const feuille = (parent, trait = 1) => {
    const g = G(parent), q = trait, b = '#3d5a9a';
    path(g, 'M-260,-316 L-90,-322 L60,-314 L258,-320 L262,-60 L254,120 L262,316 L40,322 L-150,314 L-262,320 L-256,60 L-264,-120 Z', '#f6e2a8', 8 * q);
    line(g, 'M-258,-106 H258 M-258,108 H258 M0,-316 V316', '#d9bd78', 5 * q);
    rect(g, -120, -230, 200, 280, 'none', 9 * q, {stroke: b, rx: 24}); ell(g, -20, -100, 62, 62, 'none', 8 * q, {stroke: b}); ell(g, -20, -100, 40, 40, 'none', 5 * q, {stroke: b, 'stroke-dasharray': '12 9'});
    path(g, 'M-20,-128 a17,17 0 0,1 10,30 L-4,-64 H-36 L-30,-98 A17,17 0 0,1 -20,-128 Z', b, 0); rect(g, 80, -130, 80, 60, 'none', 8 * q, {stroke: b});
    line(g, 'M-190,-230 V50 M-202,-230 h24 M-202,50 h24 M190,-150 l30,-30 h20 M-120,84 H80 M-120,72 v24 M80,72 v24', '#b5382c', 5 * q); line(g, 'M130,-20 h90 M130,6 h70 M130,32 h84 M-230,-280 h130 M-230,-258 h90', '#7a6a4a', 5 * q);
    line(g, 'M-40,226 q18,-60 34,-18 t24,-8 q10,-30 20,4 t22,-2 t20,2 q14,-46 26,-6 t30,-4 l52,-14 M-50,252 Q80,236 210,246', OL, 7 * q); line(g, 'M70,280 l10,-16 l8,18 M100,264 l-6,18 M112,280 q10,-24 18,-2 M144,264 v18 M158,280 q8,-22 18,-4 M188,264 l-4,18', OL, 5 * q);
    return g;
  };

  window.Commun = {veste, Serrure, sousPont, salle, caisse, pain, marteau, feuille,OL, E, G, path, line, rect, ell, tf, show, clip, clamp, lerp, n, EX, Tete, LOOKS, passant, Perso, Coffre, billet, liasse, Valise, balai, Main, MAINS, lampe, roue, Camion, Voiture, CamionFace, plaid, fond, store, marche, nuages, cabane, matelas, nuage, lune, brique, etincelles};
})();

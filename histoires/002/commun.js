// Personnages et décors qui reviennent d'une scène (et d'une partie) à l'autre.
// Tout est fonction pure du temps. Les dessins « chaîne » renvoient du SVG à mettre dans innerHTML.
(() => {
  const OL = '#17111b', n = x => Math.round(x * 10) / 10, { sin, cos, PI, max, min, abs, floor } = Math;
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => max(a, min(b, x));
  const st = sw => sw ? `stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : '';
  // ---- petites briques
  const p = (d, f, sw = 6, x = '') => `<path d="${d}" fill="${f}" ${st(sw)} ${x}/>`;
  const l = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const e = (cx, cy, rx, ry, f, sw = 6, x = '') => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f}" ${st(sw)} ${x}/>`;
  const c = (cx, cy, r, f, sw = 6, x = '') => e(cx, cy, r, r, f, sw, x);
  const r = (x, y, w, h, f, sw = 6, rx = 0, a = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${f}" ${st(sw)} ${a}/>`;
  const g = (x, y, s, rot, inner, a = '') => `<g transform="translate(${n(x)},${n(y)}) rotate(${n(rot)}) scale(${Array.isArray(s) ? s.map(v => v.toFixed(3)).join(',') : s.toFixed(3)})" ${a}>${inner}</g>`;
  const txt = (s, x, y, size, f = OL, a = '', font = 'Anton, Impact, sans-serif') => `<text x="${n(x)}" y="${n(y)}" text-anchor="middle" font-family="${font}" font-size="${size}" fill="${f}" ${a}>${s}</text>`;
  const halo = (x, y, R, col, op) => [1, .8, .6, .4].map(k => c(x, y, R * k, col, 0, `opacity="${(op / 3).toFixed(3)}"`)).join('');
  const cache = {};
  const alea = (seed, k) => { if (!cache[seed]) { const R = FX.rnd(seed); cache[seed] = Array.from({ length: k }, R); } return cache[seed]; };
  // contour ébouriffé (mèches pointues) autour d'une ellipse
  const meches = (cx, cy, rx, ry, k, amp, seed = 3, lean = .5) => {
    const A = FX.rnd(seed * 97 + 5); let d = '';
    for (let i = 0; i < k; i++) {
      const a0 = i / k * 2 * PI, a1 = (i + 1) / k * 2 * PI, am = a0 + (a1 - a0) * (.5 + lean * .5), h = amp * (.6 + A() * .8);
      const P = (a, q) => `${n(cx + cos(a) * (rx + q))},${n(cy + sin(a) * (ry + q))}`;
      d += (i ? '' : 'M' + P(a0, 0)) + ` Q${P((a0 + am) / 2, h * .75)} ${P(am, h)} Q${P(am, h * .3)} ${P(a1, 0)}`;
    }
    return d + 'Z';
  };

  // ================================================================= GASPARD
  const ROUX = '#e0591c', ROUXD = '#b23f12', JAUNE = '#ffd21f', JAUNED = '#e0a800', BLEU = '#2f6fd0', BLEUD = '#1f4f9c';
  const PEAU = '#f3b98d', PEAUD = '#d88f63';
  const GASPARD = { skin: PEAU, skinD: PEAUD, top: 'shirt', shirt: '#3a9a4b', shirtD: '#27733a', num: null, legs: 'pants', pants: BLEU, hair: ROUX, hairStyle: 'bald',
    shoe: '#7a4524', shoeD: '#57301a', sole: '#2a1a12', build: 1.35 };
  class Gaspard extends Toon {
    constructor(parent, o = {}) {
      super(parent, Object.assign({}, GASPARD, o));
      const T0 = Toon.E, h = this.head, S = { stroke: OL, 'stroke-width': 6, 'stroke-linejoin': 'round' };
      this.tor.collar.style.display = 'none';
      // salopette, dessinée par-dessus le bassin
      this.sal = T0('g', {}); this.body.insertBefore(this.sal, this.nLeg.g);
      this.brO = this.line(this.sal, OL, 26); this.br = this.line(this.sal, BLEU, 15);
      this.bav = T0('path', Object.assign({ fill: BLEU }, S), this.sal);
      this.bavP = T0('path', { fill: BLEUD, stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, this.sal);
      this.bou = [0, 1].map(() => T0('circle', { r: 8, fill: JAUNE, stroke: OL, 'stroke-width': 4 }, this.sal));
      // pièce au genou
      this.piece = T0('g', {}, this.nLeg.g);
      T0('path', { d: 'M-20,-19 L19,-21 L21,18 L-18,20 Z', fill: '#e8a13a', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' }, this.piece);
      T0('path', { d: 'M-12,-10 h8 M2,-11 h8 M-11,10 h8 M3,9 h8', stroke: OL, 'stroke-width': 3 }, this.piece);
      // barbe, joues, nez, bonnet
      const eye = h.eyes[0].w, add = (tag, a) => { const q = T0(tag, a); h.g.insertBefore(q, eye); return q; };
      this.barbe = add('path', Object.assign({ fill: ROUX }, S));
      this.barbeD = add('path', { fill: 'none', stroke: ROUXD, 'stroke-width': 5, 'stroke-linecap': 'round' });
      this.givre = add('path', { fill: 'none', stroke: '#eefaff', 'stroke-width': 9, 'stroke-linecap': 'round' });
      this.joues = [0, 1].map(() => add('ellipse', { rx: 11, ry: 8, fill: '#ff7f7a', opacity: .75 }));
      this.dome = add('path', Object.assign({ fill: JAUNE }, S));
      this.domeD = add('path', { fill: 'none', stroke: JAUNED, 'stroke-width': 5, 'stroke-linecap': 'round' });
      this.pompon = add('path', Object.assign({ fill: '#fff0a8' }, S));
      this.bord = add('path', Object.assign({ fill: '#ffc400' }, S));
      this.bordD = add('path', { fill: 'none', stroke: JAUNED, 'stroke-width': 4, 'stroke-linecap': 'round' });
      this.neigeB = add('path', { fill: '#fff', stroke: OL, 'stroke-width': 4, 'stroke-linejoin': 'round' });
      h.nose.style.display = 'none'; h.shine.style.display = 'none';
      this.nez = T0('ellipse', { rx: 14, ry: 11, fill: '#f29a78', stroke: OL, 'stroke-width': 4.5 }); h.g.insertBefore(this.nez, h.mouth);
      h.brows.forEach(b => { b.setAttribute('stroke', '#8a2e0c'); b.setAttribute('stroke-width', 8); });
    }
    mkLeg(parent, near) {
      this.W.th = 66; this.W.sh = 52;
      const q = super.mkLeg(parent, near), o = Toon.E('path', { fill: 'none', stroke: OL, 'stroke-width': 80, 'stroke-linecap': 'butt' }), b = Toon.E('path', { fill: 'none', stroke: '#7a4524', 'stroke-width': 68, 'stroke-linecap': 'butt' });
      q.g.insertBefore(o, q.shoe); q.g.insertBefore(b, q.shoe); q.bo = o; q.b = b; return q;
    }
    drawLeg(a, q, foot) {
      super.drawLeg(a, q, foot);
      const P = k => `${n(lerp(q.k[0], q.an[0], k))},${n(lerp(q.k[1], q.an[1], k))}`;
      a.bo.setAttribute('d', `M${P(.55)} L${P(1.08)}`); a.b.setAttribute('d', `M${P(.61)} L${P(1.1)}`);
      const court = `M${P(0)} L${P(.72)}`; a.olS.setAttribute('d', court); a.fS.setAttribute('d', court); a.sh.setAttribute('d', '');
      if (a.near) this.piece.setAttribute('transform', `translate(${n(q.k[0])},${n(q.k[1] - 4)}) rotate(${n(-Math.atan2(q.an[0] - q.hip[0], q.an[1] - q.hip[1]) * 180 / PI)})`);
    }
    set(q, x, y, d, s, t) { // debout, la salopette passe devant la cuisse ; assis, derrière
      const ref = abs(q.nth || 0) < 45 ? this.head.g : this.nLeg.g;
      if (this.sal.nextSibling !== ref) this.body.insertBefore(this.sal, ref);
      return super.set(q, x, y, d, s, t);
    }
    drawTorso(q, turn, bd, loc, neck) {
      super.drawTorso(q, turn, bd, loc, neck);
      const L = this.L.tor, P = (x, y) => { const v = loc(x, y); return n(v[0]) + ',' + n(v[1]); };
      const hs = lerp(62, 94, turn), hb = lerp(92, 122, turn), hw = lerp(68, 86, turn), f = lerp(18, 0, turn), bw = lerp(38, 56, turn);
      this.tor.shirt.setAttribute('d', `M${P(-hw, 14)} L${P(hw + f * .3, 14)} C${P(hb + f, -20)} ${P(hb + f, -95)} ${P(hs + f * .5, -L * .86)} Q${P(hs * .9, -L * 1.02)} ${P(hs * .34, -L * 1.03)} L${P(-hs * .34, -L * 1.03)} Q${P(-hs * .9, -L * 1.02)} ${P(-hs, -L * .86)} C${P(-hb, -95)} ${P(-hb, -20)} ${P(-hw, 14)} Z`);
      this.tor.shade.setAttribute('d', '');
      this.bav.setAttribute('d', `M${P(-bw + f, -112)} L${P(bw + f, -112)} L${P(bw + f + 6, -66)} Q${P(hb + f - 12, -62)} ${P(hb + f - 9, -50)} C${P(hb + f - 8, -15)} ${P(hw + 8, 6)} ${P(hw, 26)} Q${P(0, 62)} ${P(-hw, 26)} C${P(-hw - 8, 6)} ${P(-hb + 8, -15)} ${P(-hb + 9, -50)} Q${P(-hb + 12, -62)} ${P(-bw + f - 6, -66)} Z`);
      this.bavP.setAttribute('d', `M${P(-26 + f, -88)} L${P(26 + f, -88)} L${P(24 + f, -52)} Q${P(f, -42)} ${P(-24 + f, -52)} Z`);
      const br = `M${P(-bw * .8 + f, -104)} L${P(-hs * .55, -L)} M${P(bw * .8 + f, -104)} L${P(hs * .55, -L)}`;
      this.brO.setAttribute('d', br); this.br.setAttribute('d', br);
      this.bou.forEach((b, i) => { const v = loc((i ? 1 : -1) * bw * .8 + f, -101); b.setAttribute('cx', n(v[0])); b.setAttribute('cy', n(v[1])); });
    }
    drawHead(q, turn, ct, rot, time) {
      super.drawHead(q, turn, ct, rot, time);
      const R = 51.5, H = 58.8, f = lerp(14, 0, turn), bal = sin(time * 2.6) * 3, S = (el, d) => el.setAttribute('d', d);
      const ouvre = q.face === 'shout' || q.face === 'roar' ? 14 : 0;
      S(this.barbe, `M${-R - 3},-6 C${-R - 16},24 ${-R - 14},50 ${-R - 6},62 Q${-R - 8},78 ${-R + 8},84 Q${-R + 10},104 ${-14 + bal},${102 + ouvre} Q${f * .5 + bal},${124 + ouvre} ${18 + bal},${103 + ouvre} Q${R - 8},104 ${R - 6},84 Q${R + 10},76 ${R + 5},60 C${R + 14},46 ${R + 14},20 ${R + 3},-6 C${R - 4},10 ${f + 36},22 ${f + 26},20 Q${f + 12},12 ${f},20 Q${f - 14},12 ${f - 28},20 C${f - 38},22 ${-R + 4},10 ${-R - 3},-6 Z`);
      S(this.barbeD, `M${-R + 2},42 q4,16 14,24 M${R - 4},42 q-3,16 -12,24 M${-18 + bal * .5},76 q4,12 12,18 M${18 + bal * .5},76 q-4,12 -10,18`);
      S(this.givre, this.gel ? `M${-R},40 l-2,14 M${-R + 14},70 l0,18 M-16,86 l0,22 M8,90 l0,24 M30,82 l0,18 M${R - 2},44 l1,16 M${f - 24},24 l8,2 M${f + 14},24 l8,-1` : '');
      this.joues.forEach((j, i) => { j.setAttribute('cx', n(f + (i ? 36 : -37))); j.setAttribute('cy', 12); });
      S(this.dome, `M${-R - 4},-36 C${-R - 6},-112 ${-20},-124 0,-122 C${26},-122 ${R + 6},-108 ${R + 4},-36 Z`);
      S(this.domeD, `M-26,-60 Q-28,-94 -10,-112 M0,-60 V-112 M26,-60 Q28,-94 10,-112`);
      S(this.pompon, meches(bal * .8, -134, 18, 17, 11, 9, 5));
      S(this.bord, `M${-R - 8},-26 Q${f * .5},-37 ${R + 8},-26 L${R + 7},-54 Q${f * .5},-66 ${-R - 7},-54 Z`);
      S(this.bordD, [-36, -18, 0, 18, 36].map(x => `M${x},${-56 + abs(x) * .06} v18`).join(' '));
      S(this.neigeB, this.gel ? `M${-R - 2},-58 Q-50,-74 -30,-72 Q-20,-92 4,-86 Q30,-92 34,-72 Q54,-72 ${R + 2},-58 Q20,-68 ${-R - 2},-58 Z` : '');
      this.nez.setAttribute('cx', n(f + lerp(14, 0, turn))); this.nez.setAttribute('cy', 11);
      const m = f + lerp(6, 0, turn); this.head.mouth.setAttribute('transform', `translate(${n(m * -.1)},7) scale(1.1)`);
      this.head.teeth.setAttribute('transform', `translate(${n(m * -.1)},7) scale(1.1)`); this.head.tongue.setAttribute('transform', `translate(${n(m * -.1)},7) scale(1.1)`);
    }
  }

  // ================================================================= L'HOMME AU MANTEAU ROUGE
  const ROUGE = '#e0202c', ROUGED = '#a51220';
  const PATRON = { skin: '#f0c9a8', skinD: '#cf9a78', top: 'suit', shirt: ROUGE, shirtD: ROUGED, tie: '#fff', num: null, legs: 'pants', pants: '#2b2436', hair: '#a9adb8', hairStyle: 'short',
    shoe: '#1d1822', shoeD: '#4a4456', sole: '#000', build: .82 };
  class Patron extends Toon {
    constructor(parent, o = {}) {
      super(parent, Object.assign({}, PATRON, o));
      const T0 = Toon.E, h = this.head, S = { stroke: OL, 'stroke-width': 6, 'stroke-linejoin': 'round' };
      this.rouge = 0; this.clin = 0; this.vitre = 0; this.blanc = 0; this.chute = 0;
      this.tor.collar.style.display = this.tor.tie.style.display = 'none';
      [this.nArm, this.fArm].forEach(a => { a.h.setAttribute('fill', '#2a2433'); a.hT.setAttribute('fill', '#3b3447'); a.hl.setAttribute('stroke', '#6a6078'); });
      this.pan = T0('g', {}); this.body.insertBefore(this.pan, h.g);
      this.jupe = T0('path', Object.assign({ fill: ROUGE }, S), this.pan);
      this.jupeD = T0('path', { fill: ROUGED }, this.pan);
      this.ourlet = T0('path', Object.assign({ fill: '#fff' }, S), this.pan);
      this.devant = T0('path', { fill: 'none', stroke: ROUGED, 'stroke-width': 6, 'stroke-linecap': 'round' }, this.pan);
      this.bou = [0, 1, 2].map(() => T0('circle', { r: 7, fill: '#ffc83a', stroke: OL, 'stroke-width': 4 }, this.pan));
      this.col = T0('path', Object.assign({ fill: '#fff' }, S), this.pan);
      this.bras = T0('g', {}); this.body.insertBefore(this.bras, this.nArm.g); // bras croisés (pose {croise: 1})
      this.bras.innerHTML = l('M84,-66 L-14,-96', OL, 44) + l('M84,-66 L-14,-96', ROUGE, 32) + l('M-14,-96 L-24,-99', '#fff', 33) + e(-46, -106, 25, 20, '#2a2433', 6, 'transform="rotate(17 -46 -106)"');
      h.nose.style.display = 'none';
      this.nez = T0('path', Object.assign({ fill: '#f0b48f' }, S)); h.g.insertBefore(this.nez, h.tears[0]);
      this.mous = this.line(h.g, OL, 5.5);
      this.meche = T0('path', { fill: 'none', stroke: '#7d818e', 'stroke-width': 4, 'stroke-linecap': 'round' }); h.g.insertBefore(this.meche, h.eyes[0].w);
      h.brows.forEach(b => { b.setAttribute('stroke', '#3a3640'); b.setAttribute('stroke-width', 9); });
    }
    drawTorso(q, turn, bd, loc, neck) {
      super.drawTorso(q, turn, bd, loc, neck);
      const L = this.L.tor, P = (x, y) => { const v = loc(x, y); return n(v[0]) + ',' + n(v[1]); };
      const w = lerp(38, 50, turn), sw = sin((this.tps || 0) * 2.2) * 5, b = lerp(70, 88, turn), f = lerp(12, 0, turn);
      this.jupe.setAttribute('d', `M${P(-w, -30)} L${P(w + f, -30)} L${n(b + sw)},186 L${n(-b + sw)},186 Z`);
      this.jupeD.setAttribute('d', `M${P(-w + 3, -24)} L${P(-w + 18, -24)} L${n(-b + 34 + sw)},180 L${n(-b + 6 + sw)},180 Z`);
      this.ourlet.setAttribute('d', `M${n(-b - 6 + sw)},176 Q${n(-b * .5 + sw)},166 ${n(sw)},178 Q${n(b * .5 + sw)},166 ${n(b + 6 + sw)},176 L${n(b + 8 + sw)},202 Q${n(b * .5 + sw)},212 ${n(sw)},202 Q${n(-b * .5 + sw)},212 ${n(-b - 8 + sw)},202 Z`);
      this.devant.setAttribute('d', `M${P(f, -L * .8)} L${P(f, 0)} L${n(f * .5 + sw)},172`);
      this.bou.forEach((k, i) => { const v = loc(f + 13, -L * .62 + i * 44); k.setAttribute('cx', n(v[0])); k.setAttribute('cy', n(v[1])); });
      if (this.o.tablier) {
        [this.jupe, this.jupeD, this.ourlet, this.devant, this.col, ...this.bou].forEach(a => { a.style.display = 'none'; });
        if (!this.tab) { this.tab = Toon.E('g', {}); this.pan.appendChild(this.tab); }
        const bre = `M${P(-22 + f, -L * .74)} L${P(-w * .6, -L)} M${P(22 + f, -L * .74)} L${P(w * .6, -L)}`;
        this.tab.innerHTML = l(bre, OL, 15) + l(bre, '#fff', 6)
          + p(`M${P(-30 + f, -L * .76)} L${P(32 + f, -L * .76)} L${P(w + f, -46)} L${n(b * .8 + sw)},140 L${n(-b * .8 + sw)},140 L${P(-w, -46)} Z`, '#fff', 6) + l(`M${P(-w + 2, -44)} L${P(w + f - 2, -44)}`, '#b9c2d2', 6);
      }
      const v = loc(f * .4, -L * .99); this.col.setAttribute('d', meches(v[0], v[1], lerp(46, 62, turn), 21, 13, 9, 8, .2));
    }
    drawHead(q, turn, ct, rot, time) {
      super.drawHead(q, turn, ct, rot, time);
      const h = this.head, f = lerp(14, 0, turn), nx = f + lerp(12, 0, turn);
      h.g.setAttribute('transform', h.g.getAttribute('transform') + ' translate(0,-8) scale(.86,1.13)');
      const tx = nx + lerp(66, 20, turn), ty = lerp(20, 34, turn);
      this.nez.setAttribute('d', this.vitre ? `M${nx - 7},4 Q${nx - 26},10 ${nx - 22},23 Q${nx},34 ${nx + 22},23 Q${nx + 26},10 ${nx + 7},4 Z` : `M${n(nx - 6)},-10 Q${n(nx + 14)},0 ${n(tx)},${n(ty)} Q${n(nx + 14)},${n(ty + 8)} ${n(nx - 9)},19`);
      const my = this.vitre ? 34 : 27, mx = f + lerp(4, 0, turn);
      this.mous.setAttribute('d', `M${n(mx - 3)},${my} Q${n(mx - 20)},${my - 3} ${n(mx - 32)},${n(my - 11 + this.chute * 36)} M${n(mx + 3)},${my} Q${n(mx + 20)},${my - 3} ${n(mx + 32)},${n(my - 11 + this.chute * 36)}`);
      this.meche.setAttribute('d', 'M-40,-34 Q-10,-62 36,-40 M-42,-22 Q-14,-50 22,-44');
      const k = this.rouge, mixc = (a, b) => Math.round(lerp(a, b, k));
      const peau = `rgb(${mixc(240, 236)},${mixc(201, 70)},${mixc(168, 58)})`;
      h.base.setAttribute('fill', peau); h.ear.setAttribute('fill', peau); h.ear2.setAttribute('fill', peau); this.nez.setAttribute('fill', k ? `rgb(${mixc(240, 220)},${mixc(180, 50)},${mixc(143, 46)})` : '#f0b48f');
      const q2 = this.blanc, m2 = (a, b) => Math.round(lerp(a, b, q2));
      if (q2) [h.base, h.ear, h.ear2, this.nez].forEach(a => a.setAttribute('fill', `rgb(${m2(240, 246)},${m2(201, 248)},${m2(168, 255)})`));
      h.cheek.setAttribute('fill', q2 > .5 ? '#c3cbe0' : '#cf9a78');
      if (this.clin) { const y = h.eyes[1]; [y.w, y.p, y.s].forEach(a => { a.style.display = 'none'; }); const x = f + lerp(17, 20, turn); y.lid.setAttribute('d', `M${n(x - 10)},-5 Q${n(x)},6 ${n(x + 10)},-6`); }
    }
    set(q, x, y, d, s, t) { this.tps = t || 0; this.bras.style.display = q.croise ? '' : 'none'; return super.set(q, x, y, d, s, t); }
  }
  // place un personnage pour que sa tête soit en (hx, hy) : gros plans
  const buste = (k, pose, hx, hy, dir, s, t) => { k.set(pose, 0, 0, dir, s, t); const [a, b] = k.at('head'); return k.set(pose, hx - a, hy - b, dir, s, t); };
  const cligne = (t, o = 0) => ((t + o + 1) % 2.7) < .11 ? 1 : 0;
  const vie = (t, o = 0) => ({ sq: 1 + .012 * sin(t * 2.6 + o), blink: cligne(t, o) });

  // ================================================================= LA VIEILLE CHÈVRE
  const POIL = '#fbfaf5', POILD = '#cfd3df';
  const oeilC = (x, y, k, m, look, t, o) => {
    if (m === 'content') return l(`M${x - 15 * k},${y + 5} Q${x},${y - 17} ${x + 15 * k},${y + 5}`, OL, 6);
    if (m === 'ferme' || (cligne(t, o))) return l(`M${x - 15 * k},${y} Q${x},${y + 11} ${x + 15 * k},${y}`, OL, 6);
    const big = m === 'surpris' ? 1.18 : m === 'triste' ? 1.1 : 1, rx = 18 * k * big, ry = 21 * big, ix = x + 2 + look * 5, pr = m === 'surpris' ? .7 : 1;
    let s = e(x, y, rx, ry, '#fff', 5) + e(ix, y + 2, 12.5 * k * pr, 14 * pr, '#f2a51e', 0);
    s += r(ix - 9 * k * pr, y - 3, 18 * k * pr, m === 'triste' ? 14 : 10, OL, 0, 5) + c(ix + 5, y - 5, m === 'triste' ? 5 : 3.6, '#fff', 0);
    if (m === 'malin') s += p(`M${x - rx - 3},${y - 5} Q${x},${y - 13} ${x + rx + 3},${y - 7} L${x + rx},${y - ry - 4} L${x - rx},${y - ry - 4} Z`, POIL, 0) + l(`M${x - rx - 2},${y - 5} Q${x},${y - 13} ${x + rx + 3},${y - 7}`, OL, 6);
    return s;
  };
  const cloche = (x, y, a) => g(x, y, 1, a, p('M-7,0 Q-19,8 -20,32 L20,32 Q19,8 7,0 Z', '#ffc42e', 5) + c(0, 36, 6, '#c98500', 4) + l('M-10,12 q-3,6 -3,12', '#fff3b8', 4));
  const teteChevre = o => {
    const { t = 0, oeil = 'malin', look = 0, bouche = 0, neige = 0, dir = 1, oreille = 0, mache = 0 } = o;
    const fl = sin(t * 3.1) * 5 + oreille, m = bouche * 22 + abs(sin(t * 11)) * 7 * mache;
    const corne = (x, cas) => cas ? p(`M${x - 11},-38 L${x - 9},-62 L${x - 1},-55 L${x + 4},-66 L${x + 12},-40 Z`, '#b79b78', 5) : p(`M${x - 12},-36 Q${x - 18},-84 ${x - 50},-104 Q${x + 2},-102 ${x + 13},-40 Z`, '#c9ad88', 5) + l(`M${x - 13},-56 l15,-5 M${x - 20},-74 l14,-7`, '#8f7452', 4);
    let s = '';
    s += g(40, -22, 1, -28 - fl, p('M0,-8 Q34,-22 58,-2 Q36,16 0,10 Z', POILD, 5));
    s += corne(22, dir > 0) + p(`M22,${26 + m} L62,${24 + m} Q58,${62 + m} ${38 + sin(t * 2.7) * 6},${92 + m} Q36,${70 + m} 28,${60 + m} Q26,${44 + m} 22,${26 + m} Z`, '#a7abb8', 5);
    if (m > 1) s += p(`M20,20 Q24,${40 + m} 46,${40 + m} Q72,${36 + m} 72,16 Z`, '#7d1f2c', 5) + e(46, 30 + m, 13, 7, '#f0808a', 0);
    s += `<g stroke="${OL}" stroke-width="12">${p(meches(0, 0, 47, 44, 13, 8, 4), OL, 12)}${e(42, 16, 34, 25, OL, 12)}</g>`;
    s += p(meches(0, 0, 47, 44, 13, 8, 4), POIL, 0) + e(42, 16, 34, 25, POIL, 0) + p('M-44,14 Q-24,44 14,42 Q-10,28 -22,8 Z', POILD, 0);
    s += corne(-14, dir < 0) + p('M-22,-40 Q-20,-62 -4,-56 Q4,-72 14,-54 Q28,-58 26,-38 Q14,-30 8,-38 Q-2,-26 -8,-36 Q-16,-28 -22,-40 Z', POIL, 5);
    s += oeilC(-8, -9, 1, o.clin ? 'ferme' : oeil, look, t, 1) + oeilC(30, -11, .88, oeil, look, t, 1);
    if (oeil === 'triste' || oeil === 'surpris') s += l('M-24,-34 L-2,-42 M26,-42 L46,-35', OL, 6); else if (oeil === 'malin') s += l('M-26,-36 L-2,-30 M22,-32 L44,-39', OL, 6);
    s += p('M56,2 Q72,-4 76,8 Q72,18 64,18 Q56,12 56,2 Z', '#ef9aa2', 5) + (m > 1 ? '' : l(oeil === 'triste' ? 'M64,20 Q54,26 34,34' : 'M64,20 Q56,36 30,28', OL, 5));
    s += g(-42, -6, 1, 158 - fl, p('M0,-12 Q38,-20 62,4 Q34,18 0,12 Z', POIL, 5) + l('M12,0 Q28,-4 44,4', '#f3b5b8', 7));
    if (neige) s += p('M-44,-34 Q-46,-60 -20,-62 Q-8,-88 18,-76 Q44,-78 42,-52 Q56,-46 46,-34 Q28,-46 12,-38 Q-10,-48 -22,-34 Q-34,-42 -44,-34 Z', '#fff', 5);
    return s;
  };
  // origine : sol, sous le ventre. Hauteur ~340 à s = 1, regarde à droite (dir 1).
  const chevre = o => {
    const { x = 0, y = 0, dir = 1, s = 1, rot = 0, t = 0, ph = 0, amp = 0, hx = 122, hy = -262, hd = 0, tremble = 0, pattes = 'sol', queue = 1, nage = 0 } = o;
    const j = tremble * sin(t * 58) * 3.5, br = 1 + .015 * sin(t * 2.7), bob = -abs(sin(ph)) * 8 * amp;
    const jambe = (bx, a, plie, col) => {
      const k = a * PI / 180, K = [bx + sin(k) * 56, -122 + cos(k) * 56], b = (a - plie) * PI / 180, F = [K[0] + sin(b) * 50, K[1] + cos(b) * 50], d = `M${bx},-124 L${n(K[0])},${n(K[1])} L${n(F[0])},${n(F[1])}`;
      return l(d, OL, 35) + l(d, col, 23) + g(F[0], F[1], 1, -(a - plie), p('M-14,-4 L14,-4 L19,17 L-17,17 Z', '#4a3f4c', 5));
    };
    const pas = f => { const v = ph + f; return pattes === 'saut' ? null : [28 * sin(v) * amp, 46 * max(0, cos(v)) * amp]; };
    const J = (bx, f, col, av) => { const q = (o.gratte && av && col === POIL) ? o.gratte : pas(f) || (av ? [62, 46] : [-58, 12]); return jambe(bx, q[0], q[1], col); };
    let b = '';
    if (!nage) b += J(-46, 1.1, POILD, 0) + J(56, 4.2, POILD, 1);
    b += g(-104, -190, 1, -18 + sin(t * 8) * 17 * queue, p('M8,14 Q-24,12 -40,-24 Q-26,-20 -22,-36 Q-8,-22 0,-34 Q14,-12 14,8 Z', POIL, 6));
    const cou = `M70,-168 L${n(hx - 10)},${n(hy + 22)}`;
    b += l(cou, OL, 76) + g(0, -158, [1, br], 0, p(meches(0, 0, 108, 62, 22, 14, 6), POIL, 6) + p('M-88,24 Q-40,60 40,52 Q84,42 92,20 Q40,38 -10,32 Q-50,34 -88,24 Z', POILD, 0) + l('M-46,-20 q10,12 22,8 M-10,-34 q10,14 24,8 M-64,8 q10,10 20,6 M22,2 q10,12 22,6', POILD, 5));
    if (!nage) b += J(-74, 0, POIL, 0) + J(84, 3.1, POIL, 1);
    b += l(cou, POIL, 64);
    const cx = lerp(78, hx - 10, .5), cy = lerp(-168, hy + 22, .5);
    b += l(`M${n(cx - 32)},${n(cy + 2)} Q${n(cx + 4)},${n(cy + 32)} ${n(cx + 38)},${n(cy + 12)}`, OL, 19) + l(`M${n(cx - 32)},${n(cy + 2)} Q${n(cx + 4)},${n(cy + 32)} ${n(cx + 38)},${n(cy + 12)}`, '#c0392b', 9) + cloche(cx + 8, cy + 26, sin(t * 6) * (8 + 14 * amp + 8 * tremble));
    b += g(hx + j, hy, 1, hd, teteChevre(o));
    return g(x + j * s * .5, y + bob * s, [dir * s, s], rot, b);
  };
  // la chèvre vue de dos
  const croupe = t => l('M-40,-70 V-14 M40,-70 V-14', OL, 38) + l('M-40,-70 V-14 M40,-70 V-14', POIL, 26) + p('M-57,-16 h34 l3,18 h-40 Z M23,-16 h34 l3,18 h-40 Z', '#4a3f4c', 5)
    + p(meches(0, -130, 84, 80, 18, 14, 9), POIL, 6) + p('M-66,-92 Q0,-40 66,-92 Q40,-60 0,-58 Q-40,-60 -66,-92 Z', POILD, 0)
    + g(0, -176, 1, sin(t * 11) * 24, p('M-16,10 Q-34,-30 -14,-66 Q-8,-50 0,-74 Q8,-50 16,-62 Q32,-28 16,10 Z', POIL, 6));

  // ================================================================= LE PAPIER (300 x 390, centré)
  const papier = (o = {}) => {
    const v = (o.t || 0), q = sin(v * 5) * (o.bat || 0);
    return p(`M-150,-190 Q${-60},${-204 + q} 0,-190 Q80,-176 148,-194 L${152 + q},-60 L146,${60 + q} L152,188 Q70,${204 - q} 4,188 Q-80,176 -152,192 L-146,40 L${-153 - q},-70 Z`, '#f4dc92', 8)
      + p('M-150,-190 L-112,-196 Q-122,-160 -151,-150 Z M152,188 L112,195 Q120,160 149,150 Z', '#d8b45c', 5)
      + (o.vide ? '' : txt('LA RÈGLE', -8, -118, 56, '#7a2b16') + l('M-108,-74 q20,-10 40,0 t40,0 t40,0 t40,0 t40,0 M-108,-34 q20,-10 40,0 t40,0 t40,0 t40,0 M-108,6 q20,-10 40,0 t40,0 t40,0 t40,0 t40,0 M-108,46 q20,-10 40,0 t40,0', '#7a5a2a', 7))
      + p('M62,132 L46,186 L70,176 L82,196 L92,140 Z', '#b3121f', 5) + p(meches(76, 112, 38, 38, 12, 6, 7, 0), '#d81e2c', 6) + c(76, 112, 24, '#b3121f', 4) + l('M66,112 l8,9 l14,-18', '#ff8d8d', 5);
  };

  // ================================================================= ARGENT, FEU, NEIGE, VAPEUR
  const piece = (x, y, R, sq = 1, s = '€') => g(x, y, [sq === 0 ? .02 : sq, 1], 0, c(0, 0, R, '#ffc42e', max(4, R * .13)) + c(0, 0, R * .74, '#ffdb63', max(2.5, R * .06)) + txt(s, 0, R * .37, n(R * 1.02), '#9a5b00') + l(`M${n(-R * .55)},${n(-R * .3)} A${R * .65},${R * .65} 0 0,1 ${n(-R * .1)},${n(-R * .62)}`, '#fff', max(3, R * .1), 'opacity=".9"'));
  const billet = (x, y, s, rot) => g(x, y, s, rot, r(-62, -32, 124, 64, '#57c27a', 6, 6) + r(-50, -21, 100, 42, '#a5e6b4', 0, 4) + c(0, 0, 17, '#57c27a', 4) + txt('€', 0, 10, 27, '#17512d'));
  const pluieArgent = (t, dt, k, seed = 12) => { // dt : secondes depuis le début
    const A = alea(seed, k * 5); let s = '';
    for (let i = 0; i < k; i++) { const [a, b, v, f, q] = A.slice(i * 5, i * 5 + 5), y = -80 - b * 900 + dt * (820 + v * 420); if (y < -120 || y > 2000) continue; s += q < .62 ? piece(40 + a * 1000 + sin(t * 2 + f * 9) * 20, y, 26 + v * 18, cos(t * 7 + f * 9)) : billet(40 + a * 1000, y, .8 + v * .4, sin(t * 3 + f * 9) * 50); }
    return s;
  };
  const feu = (t, w, h) => ['#ff4d1f', '#ff9a1f', '#ffe14a'].map((col, k) => {
    const q = 1 - k * .27, W = w * q, H = h * q; let d = `M${n(-W / 2)},0`;
    for (let i = 0; i < 5; i++) { const x0 = -W / 2 + W * i / 5, pic = H * [.5, .8, 1, .74, .46][i] * (1 + .16 * sin(t * 10 + i * 2.1 + k) + .08 * sin(t * 17 + i)); d += ` Q${n(x0 - W * .03)},${n(-pic * .6)} ${n(x0 + W * .1 + sin(t * 8 + i) * W * .03)},${n(-pic)} Q${n(x0 + W * .22)},${n(-pic * .5)} ${n(x0 + W * .2)},${n(i < 4 ? -H * .2 : 0)}`; }
    return p(d + 'Z', col, k ? 0 : 7);
  }).join('');
  const buches = l('M-90,-8 L80,-22 M-80,-24 L90,-6', OL, 42) + l('M-90,-8 L80,-22', '#7a4a2a', 30) + l('M-80,-24 L90,-6', '#8f5a34', 30);
  const neige = (t, k, vx, vy, size, op = .95, seed = 21, col = '#fff') => {
    const A = alea(seed, k * 4); let a = '', b = '';
    for (let i = 0; i < k; i++) {
      const [u, v, w, z] = A.slice(i * 4, i * 4 + 4), q = .6 + w * .8, W = 1500, H = 2100;
      const x = (((u * W + t * vx * q + sin(t * 1.7 + z * 9) * 26) % W) + W) % W - 210, y = (((v * H + t * vy * q) % H) + H) % H - 90;
      const d = abs(vx) > 500 ? `M${n(x)},${n(y)} l${n(vx * .03 * q)},${n(vy * .03 * q)} ` : `M${n(x)},${n(y)} h.1 `;
      if (z < .6) a += d; else b += d;
    }
    return `<g opacity="${op}">${l(a, col, size)}${l(b, col, size * 1.8)}</g>`;
  };
  const vapeur = (t, x, y, k, w, h, R = 34, op = .5, v = .35) => {
    let s = ''; for (let i = 0; i < k; i++) { const f = (t * v + i / k) % 1, a = (i * .618) % 1; s += c(x + (a - .5) * w + sin(t * 1.3 + i * 2) * 20, y - f * h, R * (.5 + f), '#fff', 0, `opacity="${n(sin(f * PI) * op * 10) / 10}"`); }
    return s;
  };
  const nuage = (x, y, R, k, col = '#fff', sw = 7) => { let a = '', b = ''; for (let i = 0; i < 9; i++) { const q = i / 9 * 2 * PI, rr = R * (.38 + .1 * sin(i * 2.3)); const X = x + cos(q) * R * .66 * k, Y = y + sin(q) * R * .5 * k; a += c(X, Y, rr, OL, sw * 2); b += c(X, Y, rr, col, 0); } return a + b + e(x, y, R * .7 * k, R * .5 * k, col, 0); };

  // ================================================================= LA MONTAGNE, L'HÔTEL, LA CABANE
  const TON = {
    jour: { a: '#ffffff', b: '#b9d6f2', d: '#7fa6d3', roc: '#8b7f94', rocD: '#5f5570', pin: '#2c7a5a' },
    soir: { a: '#ffd9e4', b: '#c79bd6', d: '#8466b5', roc: '#6d5580', rocD: '#463660', pin: '#3b3a72' },
    nuit: { a: '#a9bff0', b: '#5f78c0', d: '#3b4d93', roc: '#3d3a66', rocD: '#292649', pin: '#1d2856' },
  };
  const pin = (x, y, s, col) => g(x, y, s, 0, r(-8, -20, 16, 24, '#5a3b2a', 5) + p('M-52,-16 L0,-86 L52,-16 Z', col, 6) + p('M-42,-58 L0,-124 L42,-58 Z', col, 6) + p('M-20,-92 L0,-124 L20,-92 Q0,-82 -20,-92 Z', '#fff', 0));
  const hotel = (x, y, s, allume, t = 0, gai = 0) => {
    let f = ''; const col = (i) => allume ? (sin(i * 5.3) > -.6 ? '#ffd45a' : '#ff9d3c') : '#9fd4f0';
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) f += r(-128 + i * 56, -196 + j * 56, 32, 36, col(i + j * 5), 5, 3);
    return g(x, y, s, 0, (allume ? halo(0, -110, 260, '#ffc84a', .36) : '')
      + r(-150, -215, 300, 218, gai ? '#ffb62e' : '#b5402f', 8) + r(-150, -34, 300, 37, gai ? '#ff6f91' : '#7c2a22', 6) + f + r(-24, -40, 48, 43, '#4a2418', 5, 4)
      + p('M-190,-200 L-80,-318 L80,-318 L190,-200 Z', '#fff', 8) + p('M-190,-200 L-166,-226 L166,-226 L190,-200 Z', gai ? '#1fb5a8' : '#5e2c22', 6)
      + p('M-46,-318 L0,-376 L46,-318 Z', '#fff', 7) + l('M0,-376 V-436', OL, 9) + p(`M2,-436 Q30,${n(-446 + sin(t * 6) * 6)} 58,${n(-430 + sin(t * 6 + 1) * 7)} L56,${n(-402 + sin(t * 6 + 1) * 7)} Q30,-412 2,-404 Z`, ROUGE, 5)
      + r(-86, -296, 172, 58, '#ffe9b0', 6, 8) + txt('HÔTEL', 0, -246, 40, '#8c1c1c'));
  };
  const cabane = (x, y, s, allume, t = 0, neuf = 0) => g(x, y, s, 0, (allume ? halo(-20, -80, 200, '#ffb84a', .42) : '')
    + r(52, -236, 34, 80, '#6a6070', 7) + p('M-120,2 L-108,-140 L104,-150 L122,2 Z', '#9a653c', 8) + l('M-112,-36 L118,-40 M-110,-72 L114,-76 M-108,-108 L110,-112', '#6d4326', 5)
    + r(-86, -104, 58, 52, allume ? '#ffd45a' : '#6b86b0', 7, 3) + l('M-57,-104 V-52 M-86,-78 H-28', OL, 5) + p('M14,2 L12,-108 L76,-110 L80,2 Z', '#5f3820', 7) + c(66, -50, 6, '#ffc42e', 3)
    + p(`M-160,-128 Q-30,${neuf ? -262 : -286} 6,${neuf ? -262 : -236} Q60,-226 154,-136 Q160,-112 138,-116 Q90,-156 50,-140 Q0,-160 -40,-140 Q-90,-142 -138,-110 Q-164,-108 -160,-128 Z`, '#fff', 8)
    + (allume ? vapeur(t, 70, -240, 5, 14, 150, 20, .7, .4) : ''));
  // massif : sommet (430,400) ; hôtel accroché au rocher en bas à droite (790,1090) ; cabane en haut (410,665)
  const montagne = (mode, o = {}) => {
    const k = TON[mode], t = o.t || 0;
    return p('M-420,1300 L-160,820 L40,960 L240,700 L560,1300 Z M640,1300 L980,690 L1180,880 L1560,1300 Z', k.d, 7, 'opacity=".75"')
      + p('M-300,1420 L-60,1090 L60,1010 L170,800 L250,720 L330,540 L430,400 L500,490 L560,520 L650,700 L740,790 L800,910 L930,1010 L1010,1130 L1400,1420 Z', k.a, 9)
      + p('M430,400 L500,490 L560,520 L650,700 L740,790 L800,910 L930,1010 L1010,1130 L1400,1420 L760,1420 L680,1160 L600,1010 L560,850 L480,740 L500,620 Z', k.b, 0)
      + p('M430,400 L450,480 L420,540 L470,600 L500,620 L480,560 L500,490 Z M170,800 L230,850 L210,930 L290,990 L250,860 Z M60,1010 L150,1050 L140,1130 L220,1190 L190,1060 Z', k.d, 0)
      + l('M330,540 L360,600 L340,640 M620,760 L660,840 L650,890 M320,900 L380,960 L370,1020', k.d, 8)
      + p('M560,1420 L590,1190 L640,1130 L660,1086 L940,1084 L1000,1140 L1060,1240 L1120,1420 Z', k.roc, 8) + p('M700,1090 L690,1180 L740,1240 L720,1420 L560,1420 L590,1190 L640,1130 L660,1086 Z M880,1090 L900,1180 L870,1260 L920,1420 L990,1420 L960,1220 L940,1084 Z', k.rocD, 0)
      + p('M640,1100 Q720,1072 800,1086 Q880,1074 956,1100 Q900,1112 860,1102 Q800,1120 740,1104 Q690,1118 640,1100 Z', k.a, 5)
      + p('M-700,1400 Q200,1360 540,1396 Q900,1370 1900,1410 V2700 H-700 Z', k.a, 8)
      + pin(560, 1080, .8, k.pin) + pin(500, 1160, 1, k.pin) + pin(150, 1150, 1.05, k.pin) + pin(60, 1220, 1.2, k.pin) + pin(1010, 1200, .9, k.pin)
      + (o.sansCabane ? '' : p('M290,674 Q420,662 610,678 Q520,706 420,698 Q340,706 290,674 Z', k.b, 0) + cabane(410, 672, .46, o.cabane, t)) + hotel(800, 1092, .82, o.hotel, t, o.gai);
  };

  // ================================================================= FIGURANTS (simples et muets)
  const rieur = (x, y, s, col, t, ph, rire = 1) => { const b = abs(sin(t * 9 + ph)) * 14 * rire + sin(t * 2 + ph) * 3; return g(x, y - b * s, s, sin(t * 9 + ph) * 4 * rire, p('M-74,130 Q-78,10 0,6 Q78,10 74,130 Z', col, 7) + c(0, -44, 46, '#e8c7a4', 7) + p('M-46,-50 Q-44,-98 0,-96 Q44,-98 46,-50 Q0,-72 -46,-50 Z', col, 5) + l('M-24,-44 q8,-10 16,0 M10,-44 q8,-10 16,0', OL, 5) + (rire ? p('M-20,-28 Q0,-34 20,-28 Q16,0 0,0 Q-16,0 -20,-28 Z', '#7d1f2c', 4) : l('M-14,-22 q14,12 28,0', OL, 5))); };
  const baigneur = (x, y, s, peau, serv, chev, t, ph) => { const b = abs(sin(t * 5 + ph)) * 10; return g(x, y - b * s, s, sin(t * 2.5 + ph) * 2, l('M-22,-120 V-14 M22,-120 V-14', OL, 38) + l('M-22,-120 V-14 M22,-120 V-14', peau, 26) + p('M-40,-14 h36 v14 h-44 Z M4,-14 h36 l8,14 h-44 Z', serv, 5)
    + p('M-56,-300 Q0,-320 56,-300 L52,-190 L-52,-190 Z', peau, 7) + p('M-56,-222 L56,-228 L64,-84 Q0,-70 -64,-84 Z', serv, 7) + l('M-50,-110 L50,-114', '#fff', 9) + l(`M-54,-286 Q-86,-240 -58,-200 M54,-286 Q${88},-250 ${n(74 + sin(t * 5 + ph) * 8)},-206`, OL, 32) + l(`M-54,-286 Q-86,-240 -58,-200 M54,-286 Q88,-250 ${n(74 + sin(t * 5 + ph) * 8)},-206`, peau, 20)
    + c(0, -356, 50, peau, 7) + p('M-51,-352 Q-54,-412 0,-412 Q54,-412 51,-352 Q22,-386 -51,-352 Z', chev, 6) + c(-16, -352, 5.5, OL, 0) + c(18, -352, 5.5, OL, 0) + p('M-18,-334 Q0,-330 20,-335 Q14,-312 0,-312 Q-14,-312 -18,-334 Z', '#7d1f2c', 4)); };
  const lanterne = (x, y, s, t = 0, eteinte = 0) => g(x, y, s, sin(t * 3) * 6, (eteinte ? '' : halo(0, 62, 150 + 6 * sin(t * 13), '#ffce4a', .42)) + l('M-22,24 Q0,-22 22,24', OL, 7) + p('M-30,26 L30,26 L22,10 L-22,10 Z', '#4b4254', 6) + r(-27, 26, 54, 66, eteinte ? '#5b6a86' : '#ffe27a', 6, 6) + (eteinte ? '' : p('M0,36 Q18,62 0,82 Q-18,62 0,36 Z', '#ff8a1f', 0)) + r(-33, 90, 66, 15, '#4b4254', 6, 4));

  // ================================================================= AJOUTS DE LA PARTIE 2
  const sac = (x, y, s, rot = 0) => g(x, y, s, rot, p('M-34,-62 Q-112,10 -84,72 Q0,104 84,72 Q112,10 34,-62 Z', '#d9a35a', 8) + p('M-78,40 Q-86,62 -80,70 Q0,100 80,70 Q30,78 -20,72 Q-60,64 -78,40 Z', '#b37c38', 0)
    + p('M-34,-64 L-54,-104 L-22,-92 L0,-110 L22,-92 L54,-104 L34,-64 Z', '#e9bd78', 7) + l('M-38,-64 L38,-64', OL, 20) + l('M-38,-64 L38,-64', '#c0392b', 10) + c(0, 18, 38, '#ffdb63', 6) + txt('€', 0, 37, 52, '#9a5b00'));
  const cle = (x, y, s, rot = 0) => g(x, y, s, rot, l('M0,30 V150 M0,142 h34 M0,112 h26', OL, 26) + c(0, 0, 32, 'none', 26) + l('M0,30 V150 M0,142 h34 M0,112 h26', '#ffc42e', 13) + '<circle r="32" fill="none" stroke="#ffc42e" stroke-width="13"/>');
  const couverture = (x, y, s, t) => { const b = sin(t * 2.4) * 7; return g(x, y, s, 0, p(`M-46,-26 Q0,-44 46,-26 L${72 + b},150 Q${36 + b},166 ${b},150 Q${-36 + b},134 ${-72 + b},152 Z`, '#ff8fa8', 7) + l(`M-20,-34 L${-28 + b},140 M20,-34 L${30 + b},154 M-52,20 Q0,4 54,22 M-60,72 Q0,56 62,74 M-68,118 Q0,102 68,120`, '#fff', 8) + l(`M${-70 + b},156 v18 M${-36 + b},144 v18 M${b},156 v18 M${36 + b},166 v16 M${70 + b},156 v18`, OL, 6)); };
  const chevreCouchee = (x, y, s, t, o = {}) => { const q = 1 + .03 * sin(t * 1.9); return g(x, y, s, 0, g(-140, -60, 1, -60 + sin(t * 1.5) * 6, p('M8,14 Q-24,12 -40,-24 Q-26,-20 -22,-36 Q-8,-22 0,-34 Q14,-12 14,8 Z', POIL, 6))
    + g(0, 0, [1, q], 0, p(meches(0, -78, 144, 74, 24, 14, 6), POIL, 6) + p('M-128,-52 Q-60,2 60,-6 Q120,-14 134,-50 Q60,-26 -10,-30 Q-80,-34 -128,-52 Z', POILD, 0) + l('M-60,-108 q12,12 24,8 M-16,-122 q12,14 26,8 M-84,-76 q12,10 22,6 M20,-92 q10,12 24,6', POILD, 5))
    + l('M-40,-14 H-108 M40,-12 H108', OL, 34) + l('M-40,-14 H-108 M40,-12 H108', POIL, 22) + p('M-104,-29 h-20 l-10,30 h30 Z M106,-27 h22 l10,30 h-32 Z', '#4a3f4c', 5)
    + cloche(86, -50, sin(t * 2) * 6 + (o.tinte || 0)) + g(128, -86 + sin(t * 1.9) * 3, 1, o.hd ?? 14, teteChevre(Object.assign({ t, oeil: 'ferme' }, o)))); };
  const FIG = [['#f2c6a0', '#4f9ed8', '#5a3420'], ['#8f5a3a', '#f08a4b', '#1f1512'], ['#f5d0b0', '#9b6fd0', '#e8c14a'], ['#c98f63', '#3fb38a', '#2a1a14'], ['#f2c6a0', '#e86a92', '#b5512a'], ['#e0ad84', '#5c6bb5', '#8a8f9c']];
  // client de l'hôtel, ~410 px de haut à s = 1, origine aux pieds. mode : neutre, oh, fache, bravo, nez (avec valise)
  const client = (x, y, s, i, o = {}) => {
    const [peau, hab, chev] = FIG[i % 6], { t = 0, mode = 'neutre', dir = 1, marche = 0 } = o, h = i * 1.7, joie = mode === 'bravo', F = mode === 'oh';
    const pas = marche ? sin(t * 8 + h) * 44 : 0, b = joie ? abs(sin(t * 8 + h)) * 16 : marche ? abs(cos(t * 8 + h)) * 9 : sin(t * 2.4 + h) * 3;
    const jambe = (bx, d) => l(`M${bx},-150 L${n(bx + d)},-16`, OL, 40) + l(`M${bx},-150 L${n(bx + d)},-16`, '#3a3550', 28) + e(bx + d + 9, -9, 25, 12, '#2a2030', 5);
    const bras = a => a.map(d => { const m = d.match(/(-?[\d.]+),(-?[\d.]+)$/); return l(d, OL, 38) + l(d, hab, 26) + c(+m[1], +m[2], 17, peau, 5); }).join('');
    const k = joie ? abs(sin(t * 10 + h)) * 34 : 0;
    const B = { oh: ['M-52,-268 L-92,-232 L-52,-312', 'M52,-268 L92,-232 L52,-312'], fache: ['M-54,-266 L-66,-196 L34,-212', 'M54,-266 L66,-190 L-34,-184'], bravo: [`M-52,-268 L-88,-210 L${n(-12 - k)},-244`, `M52,-268 L88,-210 L${n(12 + k)},-244`] }[mode] || ['M-54,-266 L-76,-200 L-66,-136', 'M54,-266 L76,-200 L66,-136'];
    const v = mode === 'nez' ? g(66, -118, 1, marche ? sin(t * 8 + h) * 5 : 0, l('M-18,0 v-14 h36 v14', OL, 9) + r(-58, 0, 116, 86, ['#c97b3d', '#d64545', '#3f8f7f'][i % 3], 7, 10) + l('M-30,2 V84 M30,2 V84', OL, 5)) : '';
    const yeux = F ? c(-17, -4, 12, '#fff', 4) + c(17, -4, 12, '#fff', 4) + c(-16, -3, 4.5, OL, 0) + c(18, -3, 4.5, OL, 0) : joie || mode === 'nez' ? l(joie ? 'M-26,-1 q9,-13 18,0 M8,-1 q9,-13 18,0' : 'M-26,-5 q9,9 18,0 M8,-5 q9,9 18,0', OL, 5.5) : cligne(t, h) ? l('M-24,-3 h14 M10,-3 h14', OL, 5) : c(-16, -4, 6, OL, 0) + c(18, -4, 6, OL, 0);
    const sour = F ? 'M-28,-26 q10,-10 20,-4 M10,-30 q12,-4 20,6' : mode === 'fache' ? 'M-30,-22 L-8,-13 M32,-22 L10,-13' : 'M-28,-20 h18 M10,-20 h18';
    const bou = F ? e(1, 24, 11, 15, '#7d1f2c', 5) : joie ? p('M-20,12 Q0,16 22,12 Q16,36 0,36 Q-16,36 -20,12 Z', '#7d1f2c', 5) : l(mode === 'neutre' ? 'M-12,20 q13,6 26,0' : 'M-14,26 q14,-12 28,0', OL, 5.5);
    const chv = i % 2 ? p('M-52,30 Q-66,-62 0,-62 Q66,-62 52,30 L38,30 Q46,-20 20,-34 Q-20,-20 -40,-26 Q-42,0 -38,30 Z', chev, 6) : p('M-49,-6 Q-56,-62 0,-60 Q56,-62 49,-6 Q34,-34 0,-32 Q-34,-34 -49,-6 Z', chev, 6);
    return g(x, y - b * s, [dir * s, s], 0, jambe(-22, pas) + jambe(22, -pas) + p('M-62,-276 Q0,-306 62,-276 L74,-110 Q0,-94 -74,-110 Z', hab, 7) + l('M0,-286 V-104', OL, 4) + (F ? '' : bras(B)) + v + g(0, -348, 1, mode === 'nez' ? -17 : F ? sin(t * 5 + h) * 3 : 0, c(0, 0, 49, peau, 7) + yeux + l(sour, OL, 5.5) + bou + chv) + (F ? bras(B) : ''));
  };
  const tonneau = (x, y, s) => g(x, y, s, 0, p('M-90,0 Q-124,-130 -90,-260 L90,-260 Q124,-130 90,0 Z', '#9a653c', 8) + l('M-34,-256 Q-48,-130 -34,-4 M34,-256 Q48,-130 34,-4', '#6d4326', 5) + l('M-102,-200 H102 M-102,-62 H102', OL, 26) + l('M-100,-200 H100 M-100,-62 H100', '#8a8f9c', 14) + e(0, -260, 90, 20, '#7a4a2a', 7));
  const etoile = (rx, ry, k, seed) => { const A = FX.rnd(seed * 31 + 7); let d = ''; for (let i = 0; i < k * 2; i++) { const a = i / (k * 2) * 2 * PI, q = i % 2 ? .72 * (.9 + A() * .2) : .95 + A() * .25; d += (i ? 'L' : 'M') + n(cos(a) * rx * q) + ',' + n(sin(a) * ry * q); } return d + 'Z'; };

  window.Commun = { sac, cle, couverture, chevreCouchee, client, tonneau, etoile, OL, halo, n, lerp, clamp, p, l, e, c, r, g, txt, alea, meches, Gaspard, Patron, buste, cligne, vie, chevre, teteChevre, croupe, cloche, papier, piece, billet, pluieArgent, feu, buches, neige, vapeur, nuage,
    montagne, hotel, cabane, pin, rieur, baigneur, lanterne, PEAU, PEAUD, ROUX, ROUXD, JAUNE, JAUNED, BLEU, POIL, ROUGE, ROUGED, TON };
})();

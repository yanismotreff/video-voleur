// Personnages, objets et décors de « Des parapluies au désert ?! ». Chargé avant scenes.js et couverture.js.
//   Hector : new C.Hector(groupe, buste, rouge).set(pose, x, y, dir, s, t)   x, y = sous les sandales.
//     pose = angles Toon + {v: visage, look: [x, y], main: [x, y], fmain: [x, y] (la main va à ce point), objet: SVG entre le torse et les bras,
//     tache, sueur, mouille, lun (lunettes de soleil), choir 0..1 (mâchoire qui tombe)}
//   C.poser(hector, pose, x, y, dir, s, t) : pareil, mais x, y = le bassin.   Le reste : fonctions qui rendent du texte SVG.
(() => {
  const OL = '#17111b', E = Toon.E;
  const n = v => Math.round(v * 10) / 10, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const out = k => 1 - Math.pow(1 - cl(k), 3), io = k => { k = cl(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const ressort = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + Math.sin(k * Math.PI * 1.3) * (1 - k) * .5 - Math.pow(1 - k, 5);
  const h = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };     // hasard fixe 0..1
  let uid = 0; const id = p => p + 'c' + (++uid);

  const P = (d, f = 'none', w = 7, x = '') => `<path d="${d}" fill="${f}" ${w ? `stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${x}/>`;
  const L = (d, c, w = 7, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
  const O = (x, y, rx, ry, f, w = 7, a = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(Math.max(0, rx))}" ry="${n(Math.max(0, ry))}" fill="${f}" ${w ? `stroke="${OL}" stroke-width="${w}"` : ''} ${a}/>`;
  const B = (x, y, w, ht, f, sw = 7, r = 0, a = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(ht)}" rx="${r}" fill="${f}" ${sw ? `stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"` : ''} ${a}/>`;
  const G = (s, x = 0, y = 0, k = 1, r = 0, a = '') => `<g transform="translate(${n(x)},${n(y)}) rotate(${n(r)}) scale(${Array.isArray(k) ? k.map(q => q.toFixed(3)).join(',') : (+k).toFixed(3)})" ${a}>${s}</g>`;
  const mot = (t, x, y, taille, f = '#fff', r = 0, w = taille * .16, police = 'Bangers') => `<text transform="translate(${n(x)},${n(y)}) rotate(${n(r)})" text-anchor="middle" dominant-baseline="central" font-family="${police}, Anton, sans-serif" font-size="${n(taille)}" fill="${f}" stroke="${OL}" stroke-width="${n(w)}" stroke-linejoin="round" paint-order="stroke fill">${t}</text>`;

  // étoile de bruitage, large comme le mot
  const boum = (t, taille, f = '#ffd23f', c = '#fff', graine = 3) => {
    const rx = t.length * taille * .235 + taille * .35, ry = taille * .72; let d = '';
    for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, k = i % 2 ? 0 : taille * (.3 + h(i + graine) * .2); d += (i ? 'L' : 'M') + n(Math.cos(a) * (rx + k)) + ',' + n(Math.sin(a) * (ry + k)); }
    return P(d + 'Z', f, 9) + mot(t, 0, 4, taille, c);
  };
  const rayons = (x, y, c, nb = 16, t = 0, op = .5) => { let d = ''; for (let i = 0; i < nb; i++) { const a = i / nb * 6.2832 + t * .25, b = a + 3.1416 / nb; d += `M${x},${y}L${n(x + Math.cos(a) * 2400)},${n(y + Math.sin(a) * 2400)}L${n(x + Math.cos(b) * 2400)},${n(y + Math.sin(b) * 2400)}Z`; } return P(d, c, 0, `opacity="${op}"`); };
  const etincelle = (x, y, r, f = '#fff') => P(`M${n(x)},${n(y - r)} Q${n(x)},${n(y)} ${n(x + r)},${n(y)} Q${n(x)},${n(y)} ${n(x)},${n(y + r)} Q${n(x)},${n(y)} ${n(x - r)},${n(y)} Q${n(x)},${n(y)} ${n(x)},${n(y - r)} Z`, f, 0);

  // ---------------------------------------------------------------- visages : f = décalage quand la tête tourne
  const V = { // sourcils [hauteur, pente], yeux, pupille, bouche
    content: [0, 0, 1, 1, 'sourire'], joie: [-8, 0, 'arc', 1, 'rire'], choc: [-10, 0, 1.25, .62, 'o'], gene: [-6, -12, 1.1, .7, 'dents'], triste: [-4, -11, 1, 1.05, 'moue'], moue: [0, 0, 1, 1, 'moue'],
    ricane: [4, 10, .7, .95, 'rire'], beat: [-8, 0, 'arc', 1, 'sourire'], machoire: [-16, -10, 1.35, .5, 'rien'], fier: [-4, 6, .8, 1, 'rire'] };
  // paupière lourde : k = part de l'œil couverte (0 à .5)
  const paupiere = (x, rx, ry, k, c) => { const y = -ry + 2 * ry * k, w = rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2)); return P(`M${n(x - w)},${n(y)} A${n(rx)},${n(ry)} 0 0 1 ${n(x + w)},${n(y)} Z`, c, 6); };
  const visage = (o) => {
    const { f = 0, look = [0, 0], v = 'content', blink = 0, open = 0, iris = '#2f8fe8', nez = '#f7a98a', by = 50 } = o, q = V[v] || V.content;
    const oeil = (x, c) => {
      const br = G(P('M-17,0 Q0,-8 17,0', 'none', 10), x, -46 + q[0], 1, c * q[1]);
      if (q[2] === 'arc' || blink) return L(`M${x - 21},6 Q${x},${blink && q[2] !== 'arc' ? 16 : -22} ${x + 21},6`, OL, 9) + br;
      const rx = 24 * Math.sqrt(q[2]), ry = 29 * q[2], px = x + look[0] * 9, py = 2 + look[1] * 10, r = 15 * q[3];
      return O(x, 0, rx, ry, '#fff', 6) + O(px, py, r, Math.min(r * 1.1, ry - 3), iris, 0) + O(px, py, r * .55, r * .6, OL, 0) + O(px + 5, py - 6, 4.5, 4.5, '#fff', 0) + br; };
    const b = by, bouche = { sourire: P(`M${f - 20},${b - 4} Q${f},${b + 18} ${f + 20},${b - 4}`, 'none', 7), moue: P(`M${f - 20},${b + 8} Q${f},${b - 12} ${f + 20},${b + 8}`, 'none', 7),
      rire: P(`M${f - 27},${b - 8} Q${f},${b - 2} ${f + 27},${b - 8} Q${f + 22},${b + 28 + open * 8} ${f},${b + 28 + open * 8} Q${f - 22},${b + 28 + open * 8} ${f - 27},${b - 8} Z`, '#7a1420', 6) + O(f, b + 19 + open * 6, 13, 7, '#ff6f7d', 0),
      o: O(f, b + 6, 15 + open * 6, 19 + open * 12, '#7a1420', 6),
      dents: P(`M${f - 25},${b - 6} Q${f},${b - 14} ${f + 25},${b - 6} L${f + 23},${b + 14} Q${f},${b + 7} ${f - 23},${b + 14} Z`, '#fff', 6) + L(`M${f - 9},${b - 8} V${b + 9} M${f + 9},${b - 8} V${b + 9}`, OL, 4) }[q[4]] || '';
    return O(f - 56, 26, 16, 11, '#ff7f8f', 0, 'opacity=".75"') + O(f + 56, 26, 16, 11, '#ff7f8f', 0, 'opacity=".75"') + bouche + oeil(f - 29, 1) + oeil(f + 29, -1) + O(f * 1.25, 21, 15, 12, nez, 6);
  };

  // marionnette Toon dont la tête et le torse sont habillés à la main
  class Perso {
    // buste = gros plan : les jambes descendent sous le bord de l'image. H = hauteur du centre de la tête au sol, à s = 1
    constructor(parent, look, os, tete, habit, buste = false) {
      this.grp = E('g', {}, parent); const T = this.toon = new Toon(this.grp, Object.assign({ num: null, top: 'polo', legs: 'pants', stripe: false }, look)); Object.assign(T.L, os, buste ? { th: 660, sh: 60 } : {});
      this.H = T.L.neck + T.L.hr * .95 + T.L.tor + T.L.th + T.L.sh + 22;
      const cacher = (g, L2) => { const c = E('g', { style: 'display:none' }, g); L2.forEach(e => e && c.appendChild(e)); };
      cacher(T.head.g, [...T.head.g.children]); cacher(T.tor.g, [T.tor.shirt, T.tor.shade, T.tor.trim, T.tor.collar]);
      // de face, le bassin sans trait relie les deux jambes
      const w = 24 * T.o.build + 22; this.bassin = E('path', { d: `M${-w},16 H${w} V26 Q0,52 ${-w},26 Z`, fill: T.o.pants }); T.body.insertBefore(this.bassin, T.head.g);
      T.body.insertBefore(T.tor.g, T.head.g);        // le haut tombe par-dessus le pantalon
      this.objet = E('g', {}); T.body.insertBefore(this.objet, T.nArm.g);
      this.tete = E('g', {}, T.head.g); this.habit = E('g', {}, T.tor.g); this.fT = tete; this.fH = habit; this.clip = id('g');
    }
    // place les mains sur les points demandés ; 3e valeur = côté du coude (1 dehors, -1 dedans)
    viser(q, x, y, dir, s, t) {
      this.toon.set(q, x, y, dir, s, t); const T = this.toon, mN = cl(1 - 4 * ((q.turn ?? .35) - .5), -1, 1), r = Object.assign({}, q);
      [['main', 'shoulder', 'nua', 'nfa', mN], ['fmain', 'fshoulder', 'fua', 'ffa', 1]].forEach(([k, ep, u, a, m]) => {
        if (!q[k]) return;
        const e = T.at(ep), vx = (q[k][0] - e[0]) / s * dir * (m < 0 ? -1 : 1), vy = (q[k][1] - e[1]) / s, l1 = T.L.ua, l2 = T.L.fa + T.L.hand * .7, D = cl(Math.hypot(vx, vy), 20, l1 + l2 - 1);
        const phi = Math.atan2(vx, vy), a1 = phi + (q[k][2] ?? 1) * Math.acos(cl((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1)), a2 = Math.atan2(D * Math.sin(phi) - l1 * Math.sin(a1), D * Math.cos(phi) - l1 * Math.cos(a1));
        r[u] = a1 * 180 / Math.PI + (q.tor ?? 3); r[a] = (a2 - a1) * 180 / Math.PI;
      });
      return r;
    }
    set(p, x, y, dir = 1, s = 1, t = 0) {
      if (p.main || p.fmain) p = this.viser(p, x, y, dir, s, t);
      this.objet.innerHTML = p.objet || '';
      const turn = p.turn ?? .35, f = (1 - turn) * 26, q = Object.assign({ f, t, dir, blink: ((t + .8) % 2.7) < .09 ? 1 : 0 }, p, { look: Array.isArray(p.look) ? p.look : [0, 0] });
      this.toon.set(Object.assign({}, p, { look: 0, open: 0, blink: 0 }), x, y, dir, s, t);
      this.bassin.style.display = turn > .8 ? '' : 'none'; this.toon.seat.setAttribute('stroke', turn > .8 ? 'none' : OL);
      this.tete.innerHTML = this.fT(q); this.habit.setAttribute('transform', `rotate(${n(p.tor ?? 3)})`); this.habit.innerHTML = this.fH(q, this.clip);
      return this;
    }
    at(m) { return this.toon.at(m); }
  }

  // ---------------------------------------------------------------- Hector
  const goutte = (x, y, s, c = '#8fdcff') => P(`M${n(x)},${n(y - 16 * s)} Q${n(x + 14 * s)},${n(y + 4 * s)} ${n(x)},${n(y + 10 * s)} Q${n(x - 14 * s)},${n(y + 4 * s)} ${n(x)},${n(y - 16 * s)} Z`, c, 4);
  const PEAU = '#f6bd92', PEAUR = '#f47f62', NOIR = '#241c2b', JAUNE = '#ffd426', JD = '#e5a800', MARINE = '#25366e', BOISD = '#8a4f26';
  const teteHector = peau => q => {
    const f = q.f, t = q.t || 0, m = q.mouille, c = 136 + (q.choir || 0) * 70;
    const meche = m ? 'M-82,-4 C-96,-124 96,-124 82,-4 L66,-38 L54,-2 L38,-56 L16,-26 L0,-62 L-20,-24 L-40,-58 L-54,0 L-66,-38 Z'
      : 'M-80,-26 L-98,-72 L-70,-82 L-76,-132 L-38,-112 L-22,-164 L6,-118 L38,-156 L46,-110 L84,-126 L72,-80 L98,-66 L80,-26 Q66,-88 0,-92 Q-66,-88 -80,-26 Z';
    const coule = k => 10 * (.5 + .5 * Math.sin(t * 7 + k * 2));
    const mous = m ? P(`M${f - 48},${n(104 + coule(0))} Q${f - 46},46 ${f},42 Q${f + 46},46 ${f + 48},${n(104 + coule(1))} L${f + 33},70 L${f + 20},${n(70 + coule(2))} L${f + 8},64 L${f - 6},${n(70 + coule(3))} L${f - 18},64 L${f - 33},70 Z`, NOIR, 6)
      + [-46, 46].map((d, i) => { const k = (t * 1.6 + i * .5) % 1; return goutte(f + d, 124 + k * 70, 1.3); }).join('')
      : P(`M${f - 44},72 L${f - 32},46 Q${f},36 ${f + 32},46 L${f + 44},72 L${f + 31},67 L${f + 21},76 L${f + 10},68 L${f},77 L${f - 10},68 L${f - 21},76 L${f - 31},67 Z`, NOIR, 6);
    return O(-78, 14, 16, 23, peau, 7) + O(78, 14, 16, 23, peau, 7)
      + P(`M-78,-20 C-82,-108 82,-108 78,-20 C82,60 52,${n(c)} 0,${n(c)} C-52,${n(c)} -82,60 -78,-20 Z`, peau, 8)
      + (q.choir ? P(`M${f - 30},84 H${f + 30} L${f + 26},${n(c - 30)} Q${f},${n(c - 6)} ${f - 26},${n(c - 30)} Z`, '#7a1420', 7) + O(f, c - 30, 17, 11, '#ff6f7d', 0) : '')
      + G(visage(Object.assign({}, q, { iris: '#3b2a5c', nez: peau, by: 102 })), 0, -14)
      + (q.lun ? L(`M${f - 74},-16 L-80,-10 M${f + 74},-16 L80,-10`, OL, 10) + [-1, 1].map(k => P(`M${f + k * 5},-32 H${f + k * 68} Q${f + k * 70},18 ${f + k * 38},18 Q${f + k * 10},18 ${f + k * 5},-32 Z`, '#2b2f4a', 8) + L(`M${f + k * 36 - 10},6 l16,-26`, '#9fc4ff', 6)).join('') + L(`M${f - 8},-28 H${f + 8}`, OL, 11) : '')
      + P(meche, NOIR, 8) + mous + O(f * 1.5, 22, 32, 28, '#ef4a3c', 7) + O(f * 1.5 - 10, 12, 9, 6, '#ffb3a6', 0)
      + (q.tache ? P(`M${n(f * 1.5 - 8)},2 q20,-10 32,6 q16,14 2,26 q4,18 -8,16 q-8,0 -10,-14 q-20,2 -20,-14 q-8,-12 4,-20 Z`, OL, 0) + O(f * 1.5 + 8, 12, 5, 4, '#8d86a0', 0) + O(f + 60, 46, 8, 7, OL, 0) : '')
      + (q.sueur ? goutte(72, -40 + (t * 1.1 % 1) * 70, 1.9) + goutte(-74, -20 + ((t * 1.1 + .5) % 1) * 70, 1.7) + goutte(-46, -70 + ((t * .8 + .3) % 1) * 30, 1.3) : '');
  };
  const habitHector = (q, c) => {
    const f = q.f * .6, corps = 'M-44,18 C-50,-40 -56,-120 -46,-152 Q0,-176 46,-152 C56,-120 50,-40 44,18 Z';
    return `<clipPath id="${c}"><path d="${corps}"/></clipPath><g clip-path="url(#${c})">` + B(-100, -190, 200, 220, JAUNE, 0) + P('M-100,-190 L-44,-180 C-38,-100 -38,-40 -26,30 L-100,30 Z', JD, 0) + '</g>' + P(corps, 'none', 8)
      + L(`M${n(f)},-140 V16`, OL, 5) + [-100, -62, -24].map(y => O(f + 9, y, 4.5, 4.5, '#fff', 3)).join('')
      + P(`M${n(f)},-138 L${n(f - 38)},-128 L-30,-170 Q0,-160 30,-170 L${n(f + 38)},-128 Z`, '#ffe477', 6) + L(`M-22,-163 L${n(f)},-138 L22,-163`, OL, 5);
  };
  class Hector extends Perso {
    constructor(p, buste, rouge) {
      const peau = rouge ? PEAUR : PEAU;
      super(p, { skin: peau, skinD: rouge ? '#d55f45' : '#d99468', top: 'tee', legs: 'shorts', shirt: JAUNE, shirtD: JD, trim: MARINE, shorts: MARINE, shortsD: '#1a2750', pants: MARINE, sock: '#fff', shoe: '#fff', shoeD: BOISD, sole: BOISD, build: .78 },
        { th: 116, sh: 124, tor: 168, ua: 100, fa: 94, hr: 82, neck: 112 }, teteHector(peau), habitHector, buste);
      const T = this.toon, w = (e, v) => e.setAttribute('stroke-width', v); this.sangles = [];
      T.W.th = 44; T.W.sh = 30;
      for (const l of [T.nLeg, T.fLeg]) { w(l.olT, 48); w(l.fT, 36); w(l.olS, 42); w(l.fS, 30); w(l.sock, 31); w(l.sole, 15); this.sangles.push([l, E('path', { fill: 'none', stroke: BOISD, 'stroke-width': 11, 'stroke-linecap': 'round' }, l.g)]); }
    }
    set(...a) {
      super.set(...a);
      for (const [l, s] of this.sangles) {   // chaussettes hautes et lanières des sandales
        const nb = e => e.getAttribute('d').match(/-?[\d.]+/g).map(Number), v = nb(l.fS), q = nb(l.shoe);
        l.sock.setAttribute('d', `M${n(lerp(v[0], v[2], .3))},${n(lerp(v[1], v[3], .3))} L${v[2]},${v[3]}`);
        const mid = (i, j, k) => n(lerp(q[2 * i], q[2 * j], k)) + ',' + n(lerp(q[2 * i + 1], q[2 * j + 1], k));
        s.setAttribute('d', `M${mid(2, 3, .2)} L${mid(6, 5, .75)} M${mid(0, 1, .7)} L${mid(6, 5, .2)}`);
      }
      return this;
    }
  }
  const poser = (p, pose, x, y, dir, s, t) => { p.set(pose, x, y, dir, s, t); return p.set(pose, x, 2 * y - p.at('hip')[1], dir, s, t); };
  // poing fermé, posé par-dessus un objet tenu
  const poing = (x, y, s = 1, r = 0, c = PEAU) => G(O(0, 0, 27, 24, c, 6) + L('M-10,-12 V2 M2,-14 V2 M14,-12 V0', OL, 4) + O(-4, 15, 15, 9, c, 5), x, y, s, r);
  // main qui montre du doigt : le bout du doigt est en (0, 0), la main en dessous
  const doigt = (x, y, s, r, c = PEAU) => G(P('M-13,8 C-14,-10 14,-10 13,8 L16,62 C40,56 62,70 60,96 C58,130 -6,136 -20,108 C-28,90 -16,78 -14,62 Z', c, 5) + L('M22,74 q14,4 18,16 M8,96 q16,2 24,12', '#d99468', 4), x, y, s, r);

  // ---------------------------------------------------------------- le chameau (regarde à droite ; échelle [-k, k] pour l'autre côté)
  const BE = '#e6bd7f', BED = '#c4934f', BEL = '#f6dcae';
  const oeilCh = (x, y, r, o) => {
    const cils = c => [-58, -28, 2, 32, 60].map(a => { const b = (c ? 90 - a : a - 90) * Math.PI / 180, e = c ? .5 : 1; return `M${n(x + Math.cos(b) * r)},${n(y + Math.sin(b) * r * e)} L${n(x + Math.cos(b) * r * 1.75)},${n(y + Math.sin(b) * r * (c ? 1.25 : 1.75))}`; }).join(' ');
    if (o.blink) return L(cils(1), OL, 6) + L(`M${x - r},${y} Q${x},${y + r} ${x + r},${y}`, OL, 9);
    const g = o.look || [0, 0];
    return L(cils(0), OL, 7) + O(x, y, r, r, '#fff', 6) + O(x + 4 + g[0] * 10, y + 6 + g[1] * 9, 13, 15, OL, 0) + O(x + 9 + g[0] * 10, y - 1 + g[1] * 9, 5, 5, '#fff', 0) + G(paupiere(0, r, r, o.lid ?? .38, '#c98fb4'), x, y);
  };
  const teteChameau = (x, y, k = 1, r = 0, o = {}) => G(
    G(O(0, -20, 17, 32, BE, 7) + O(0, -16, 7, 18, '#f0a58f', 0), -84, -92, 1, -38) + G(O(0, -20, 17, 32, BE, 7), 18, -110, 1, 16)
    + P('M-112,-30 C-116,-110 -50,-136 0,-122 C44,-108 62,-76 80,-54 C140,-58 188,-20 186,34 C184,94 110,122 30,116 C-60,108 -110,60 -112,-30 Z', BE, 8)
    + P('M74,-38 C130,-46 172,-14 170,26 Q100,50 24,34 C26,0 44,-28 74,-38 Z', BEL, 0)
    + P('M-64,-112 C-76,-140 -58,-150 -46,-140 C-44,-162 -18,-162 -14,-142 C2,-154 20,-138 8,-116 Q-24,-100 -64,-112 Z', BED, 7)
    + L('M116,-18 q8,8 18,4 M150,-12 q8,7 16,1', OL, 7) + O(-40, 30, 26, 17, '#ff9d8f', 0, 'opacity=".7"')
    + P('M4,40 Q92,66 176,32 Q170,98 92,100 Q26,96 4,40 Z', '#fff', 7) + L('M34,54 V78 M64,58 V90 M94,58 V94 M124,54 V90 M150,46 V72', OL, 5) + L('M-8,34 Q0,36 6,44', OL, 7)
    + oeilCh(-42, -50, 31, o) + oeilCh(30, -60, 29, o), x, y, k, r);
  const cou = (d, w = 120) => L(d, OL, w + 16) + L(d, BE, w);
  const sabot = (x, y, k = 1, r = 0) => G(P('M-30,-22 C-34,10 -38,24 -30,26 H30 C38,24 34,10 30,-22 Z', BED, 7) + L('M0,2 V26', OL, 6), x, y, k, r);
  // entier, de profil : sous les sabots (0, 0). Sommet des bosses en (-122, -440) et (70, -440)
  const chameau = (x, y, k = 1, o = {}) => {
    const t = o.t || 0, a = 14 * (o.pas || 0) * Math.sin(t * 9), patte = (px, r, c) => G(L('M0,0 V176', OL, 60) + L('M0,0 V176', c, 44) + sabot(0, 182, .9), px, -207, 1, r), qx = n(-250 + 12 * Math.sin(t * 6)), queue = `M-208,-280 Q-262,-250 ${qx},-176`;
    return G(patte(-112, -a, BED) + patte(118, a, BED) + L(queue, OL, 20) + L(queue, BE, 7) + O(qx, -170, 15, 22, BED, 6)
      + cou('M170,-250 C280,-220 286,-330 284,-450', 84) + patte(-168, a, BE) + patte(166, -a, BE)
      + P('M-215,-235 C-225,-330 -196,-345 -184,-360 C-176,-468 -76,-468 -62,-362 Q-28,-344 8,-362 C22,-468 122,-468 132,-356 C190,-340 225,-290 214,-225 C200,-150 -195,-150 -215,-235 Z', BE, 8)
      + L('M-150,-400 Q-134,-432 -110,-432 M44,-400 Q60,-432 84,-432', BEL, 11)
      + teteChameau(298, -490 + 5 * Math.sin(t * 7), .68, 0, o), x, y, k);
  };

  // ---------------------------------------------------------------- parapluies : la main est en (0, 0), le manche monte
  const RO = '#ec2f3b', ROD = '#b81f2c';
  const manche = haut => L(`M0,${haut} V34 a22,22 0 0 0 44,0 v-6`, OL, 24) + L(`M0,${haut} V34 a22,22 0 0 0 44,0 v-6`, '#c98344', 11);
  const TOILE = 'M-200,-270 C-190,-400 -90,-442 0,-442 C90,-442 190,-400 200,-270 Q160,-304 120,-270 Q60,-306 0,-270 Q-60,-306 -120,-270 Q-160,-304 -200,-270 Z';
  // ouvert : 400 de large, 470 de haut. o = ouverture 0..1
  const parapluie = (x, y, k = 1, r = 0, o = 1) => G(manche(-300) + L('M0,-440 V-468', OL, 15)
    + G(P(TOILE, RO, 0) + P('M-200,-270 C-190,-400 -90,-442 0,-442 C-70,-420 -116,-360 -120,-270 Q-160,-304 -200,-270 Z', ROD, 0)
      + L('M0,-442 C-70,-420 -116,-360 -120,-270 M0,-442 V-270 M0,-442 C70,-420 116,-360 120,-270', OL, 6) + P(TOILE, 'none', 8) + L('M60,-412 Q120,-386 146,-334', '#ff8b91', 10), 0, 0, [lerp(.18, 1, o), 1]), x, y, k, r);
  const parapluieFerme = (x, y, k = 1, r = 0) => G(manche(-130) + L('M0,-430 V-466', OL, 15) + P('M0,-446 C-22,-380 -40,-210 -38,-124 L-18,-140 L0,-116 L18,-140 L38,-124 C40,-210 22,-380 0,-446 Z', RO, 8) + L('M-4,-400 C-14,-320 -18,-220 -17,-146 M6,-390 C14,-320 18,-220 17,-146', ROD, 6) + L('M-32,-200 Q0,-186 32,-200', OL, 9), x, y, k, r);

  // ---------------------------------------------------------------- objets
  // tonneau : posé en (0, 0), 280 de large, 290 de haut. Le contenu se dessine entre le fond et l'avant
  const tonneauFond = O(0, -290, 112, 30, '#4a2812', 8);
  const tonneauAvant = P('M-112,-290 C-150,-200 -150,-90 -112,0 Q0,30 112,0 C150,-90 150,-200 112,-290 Q0,-236 -112,-290 Z', '#c98344', 8) + L('M-56,-266 C-74,-180 -74,-90 -56,10 M0,-262 V14 M56,-266 C74,-180 74,-90 56,10', BOISD, 6)
    + L('M-130,-226 Q0,-176 130,-226 M-130,-62 Q0,-14 130,-62', OL, 32) + L('M-130,-226 Q0,-176 130,-226 M-130,-62 Q0,-14 130,-62', '#8d97a8', 18);
  const tonneau = (x, y, k = 1, dedans = '') => G(tonneauFond + dedans + tonneauAvant, x, y, k);
  const planche = (x, y, w, ht, r, s = '') => G(B(-w / 2, -ht / 2, w, ht, '#e0a45c', 9, 12) + L(`M${-w / 2 + 30},${-ht * .2} H${w * .1} M${-w * .2},${ht * .3} H${w / 2 - 34} M${w * .22},${-ht * .28} H${w / 2 - 26}`, '#c4853f', 6) + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => O(a * (w / 2 - 22), b * (ht / 2 - 22), 6, 6, '#6b4422', 0)).join('') + s, x, y, 1, r);
  const chiffre = (t, x, y, s, c) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Anton" font-size="${s}" fill="${c}">${t}</text>`;
  const billet = (x, y, s = 1, r = 0, k = 1) => G(B(-62, -34, 124, 68, '#7ed492', 7, 6) + B(-50, -23, 100, 46, 'none', 0, 4, 'stroke="#3f9f5c" stroke-width="4"') + O(0, 0, 19, 19, '#d9f7dc', 0) + chiffre('€', 0, 1, 29, '#2c7d46'), x, y, [s, s * k], r);
  const billet10 = (x, y, s = 1, r = 0) => G(B(-74, -40, 148, 80, '#ff9f8f', 6, 6) + B(-63, -29, 126, 58, '#ffd3c6', 0, 4) + mot('10 €', 0, 2, 50, '#fff', 0, 8, 'Anton'), x, y, s, r);
  const piece = (x, y, r, k = 1, a = 0) => G(O(0, 0, r, r, '#dfe5ee', 7) + O(0, 0, r * .72, r * .72, '#ffcb3a', 4) + mot('2 €', 0, 2, r * .74, '#fff', 0, r * .13, 'Anton'), x, y, [k, 1], a);
  // liasse pliée en toit
  const liasse = (x, y, s = 1, r = 0, plie = 1) => {
    const b = 34 * plie; let g = P(`M-150,${n(b - 30)} L0,${n(-b - 30)} L150,${n(b - 30)} V${n(b + 30)} L0,${n(-b + 30)} L-150,${n(b + 30)} Z`, '#7ed492', 8);
    for (const o of [-10, 4, 18]) g += L(`M-144,${n(b + o)} L0,${n(-b + o)} L144,${n(b + o)}`, '#3f9f5c', 4);
    return G(g + P(`M-32,${n(-b * .58 - 31)} L0,${n(-b - 31)} L32,${n(-b * .58 - 31)} V${n(-b * .58 + 31)} L0,${n(-b + 31)} L-32,${n(-b * .58 + 31)} Z`, '#fff6d8', 6) + chiffre('€', 0, n(-b + 4), 42, '#2c7d46'), x, y, s, r);
  };
  const pot = (x, y, s = 1, r = 0) => G(L('M-62,24 C-62,-30 62,-30 62,24', OL, 9) + P('M-66,24 L-58,140 Q0,160 58,140 L66,24 Z', '#c9d2de', 8) + O(0, 24, 66, 18, OL, 7) + P('M-60,30 Q-40,46 -40,84 q-10,16 -18,0 Z M10,42 Q26,42 30,40 V100 q-9,16 -18,0 Z', OL, 4) + L('M46,60 L42,128', '#fff', 7), x, y, s, r);
  const pinceau = (x, y, s = 1, r = 0) => G(L('M0,70 V-90', OL, 26) + L('M0,70 V-90', '#c98344', 13) + B(-20, -128, 40, 42, '#c9d2de', 6) + P('M-22,-128 C-34,-170 -16,-190 4,-222 C14,-190 34,-170 22,-128 Z', OL, 6) + O(-6, -160, 5, 12, '#6d6580', 0), x, y, s, r);
  // soleil ; v = visage (ou rien)
  const soleil = (x, y, r, t, v, look) => {
    let d = ''; for (let i = 0; i < 36; i++) { const a = i / 36 * 6.2832 + t * .5, R = r * (i % 2 ? 1.1 : 1.34); d += (i ? 'L' : 'M') + n(x + Math.cos(a) * R) + ',' + n(y + Math.sin(a) * R); }
    return P(d + 'Z', '#ff9d1e', 8) + O(x, y, r, r, '#ffe02e', 8) + (v ? G(visage({ v, look, f: 0, nez: '#ffb61e', iris: '#3a2a1e', by: 48, open: 1 }), x, y - r * .12, r / 98) : L(`M${n(x - r * .62)},${n(y - r * .3)} Q${n(x - r * .45)},${n(y - r * .62)} ${n(x - r * .12)},${n(y - r * .7)}`, '#fff6b0', 14));
  };
  const fond = c => B(-200, -200, 1480, 2320, c, 0);
  const dune = (y, c = '#f39a3f') => P(`M-160,${y + 24} Q260,${y - 56} 560,${y + 8} T1240,${y - 6} V2100 H-160 Z`, c, 8);
  const desert = (t, { sol = 1120, sun = [860, 470, 120], v, look } = {}) => fond('#ffc078') + (sun ? rayons(sun[0], sun[1], '#ffd59b', 14, t, .75) + soleil(sun[0], sun[1], sun[2], t, v, look) : '') + dune(sol);
  const plage = (sombre, sol = 1180) => fond(sombre ? '#7f97ad' : '#a3bacb') + dune(sol, sombre ? '#cdb58c' : '#ecd29c');
  // grosse pluie ; abris = [[x0, x1, y]] : rien ne tombe dessous
  const pluie = (t, nb = 46, abris = [], graine = 0, bas = 1310) => {
    let s = '';
    for (let i = 0; i < nb; i++) {
      const x = 20 + 1040 * ((i * .618 + h(i + graine) * .1) % 1), y = -80 + ((t * (1.5 + h(i + 40) * .5) + h(i + 9 + graine)) % 1) * (bas + 80);
      if (!abris.some(([a, b, c]) => x > a && x < b && y > c)) s += G(P('M0,-46 Q20,-6 17,10 A17,17 0 0 1 -17,10 Q-20,-6 0,-46 Z', '#6cc8ff', 6) + L('M-7,8 q1,7 7,8', '#fff', 4), x, y, 1 + h(i + 70) * .5);
    }
    return s;
  };

  // bout de l'aile du canard, pour lui mettre un objet « en main » (cote 1 = celle de droite, -1 = l'autre)
  const aile = (x, y, s, dir, a, cote = 1) => { const r = a * Math.PI / 180; return [x + s * dir * cote * (104 + 132 * Math.sin(r)), y + s * (-206 + 132 * Math.cos(r))]; };
  window.C = { OL, E, n, cl, lerp, out, io, ressort, h, P, L, O, B, G, mot, boum, rayons, etincelle, visage, Perso, Hector, poser, poing, doigt, goutte, teteChameau, chameau, cou, sabot, parapluie, parapluieFerme, tonneau, tonneauFond, tonneauAvant, planche, billet, billet10, piece, liasse, pot, pinceau, soleil, fond, dune, desert, plage, pluie, aile, PEAU, PEAUR };
})();

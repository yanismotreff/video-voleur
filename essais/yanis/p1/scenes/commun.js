// Personnages, objets et décors de « Ses 20 derniers euros ». Chargé avant scenes.js et couverture.js.
//   Yanis, Mere, Vendeur : new C.Yanis(groupe).set(pose, x, y, dir, s, t)
//     pose = angles Toon + {v: visage, look: [x, y], main: [x, y], fmain: [x, y] (la main va à ce point), devant: true (les deux bras devant le corps),
//     objet: SVG tenu entre le torse et les bras (repère du corps, bassin en 0, 0), …}
//   Tel : new C.Tel(groupe).set({x, y, s, r, t, canard})   le téléphone avec le jeu.   Le reste : fonctions qui rendent du texte SVG.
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
  const halo = (x, y, r, c, op = 1) => { const i = id('h'); return `<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#${i})"/>`; };
  const etincelle = (x, y, r, f = '#fff') => P(`M${n(x)},${n(y - r)} Q${n(x)},${n(y)} ${n(x + r)},${n(y)} Q${n(x)},${n(y)} ${n(x)},${n(y + r)} Q${n(x)},${n(y)} ${n(x - r)},${n(y)} Q${n(x)},${n(y)} ${n(x)},${n(y - r)} Z`, f, 0);
  const nuage = (x, y, r, f = '#efe6d8', w = 6, op = 1) => `<g opacity="${n(cl(op) * 100) / 100}">` + P(`M${n(x - r)},${n(y + r * .4)} a${n(r * .45)},${n(r * .45)} 0 0 1 ${n(r * .1)},${n(-r * .8)} a${n(r * .6)},${n(r * .6)} 0 0 1 ${n(r * 1.1)},${n(-r * .1)} a${n(r * .5)},${n(r * .5)} 0 0 1 ${n(r * .7)},${n(r * .9)} Z`, f, w) + '</g>';

  // ---------------------------------------------------------------- visages : f = décalage quand la tête tourne
  const V = { // sourcils [hauteur, pente], yeux, pupille, bouche
    content: [0, 0, 1, 1, 'sourire'], joie: [-8, 0, 'arc', 1, 'rire'], riant: [-12, 0, 1.25, 1, 'rire'], choc: [-10, 0, 1.25, .62, 'o'], fige: [-12, -4, 1.3, .5, 'plat'], gene: [-6, -12, 1.1, .7, 'dents'], star: [2, 8, .62, .95, 'sourire'],
    triste: [-4, -11, 1, 1.05, 'moue'], moue: [0, 0, 1, 1, 'moue'], pleure: [-10, -11, 'arc', 1, 'rire'], ruse: [6, 8, .62, .95, 'plat'], leche: [-10, -4, 'arc', 1, 'langue'] };
  // paupière lourde : k = part de l'œil couverte (0 à .5)
  const paupiere = (x, rx, ry, k, c) => { const y = -ry + 2 * ry * k, w = rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2)); return P(`M${n(x - w)},${n(y)} A${n(rx)},${n(ry)} 0 0 1 ${n(x + w)},${n(y)} Z`, c, 6); };
  const visage = (o) => {
    const { f = 0, look = [0, 0], v = 'content', blink = 0, open = 0, iris = '#2f8fe8', nez = '#f7a98a', by = 50, t = 0, paup = 0, peau = '#fff', sourcils = true } = o, q = V[v] || V.content;
    const oeil = (x, c) => {
      const br = !sourcils ? '' : G(P('M-17,0 Q0,-8 17,0', 'none', 10), x, -46 + q[0], 1, c * q[1]);
      if (q[2] === 'arc' || blink) return L(`M${x - 21},6 Q${x},${blink && q[2] !== 'arc' ? 16 : -22} ${x + 21},6`, OL, 9) + br;
      const rx = 24 * Math.sqrt(q[2]), ry = 29 * q[2], px = x + look[0] * 9, py = 2 + look[1] * 10, r = 15 * q[3];
      return O(x, 0, rx, ry, '#fff', 6) + O(px, py, r, Math.min(r * 1.1, ry - 3), iris, 0) + O(px, py, r * .55, r * .6, OL, 0) + O(px + 5, py - 6, 4.5, 4.5, '#fff', 0) + (paup ? paupiere(x, rx, ry, paup, peau) : '') + br; };
    const b = by, bouche = { sourire: P(`M${f - 20},${b - 4} Q${f},${b + 18} ${f + 20},${b - 4}`, 'none', 7), plat: P(`M${f - 16},${b} L${f + 16},${b - 3}`, 'none', 7), moue: P(`M${f - 20},${b + 8} Q${f},${b - 12} ${f + 20},${b + 8}`, 'none', 7),
      rire: P(`M${f - 27},${b - 8} Q${f},${b - 2} ${f + 27},${b - 8} Q${f + 22},${b + 28 + open * 8} ${f},${b + 28 + open * 8} Q${f - 22},${b + 28 + open * 8} ${f - 27},${b - 8} Z`, '#7a1420', 6) + O(f, b + 19 + open * 6, 13, 7, '#ff6f7d', 0),
      o: O(f, b + 6, 15 + open * 6, 19 + open * 12, '#7a1420', 6),
      dents: P(`M${f - 25},${b - 6} Q${f},${b - 14} ${f + 25},${b - 6} L${f + 23},${b + 14} Q${f},${b + 7} ${f - 23},${b + 14} Z`, '#fff', 6) + L(`M${f - 9},${b - 8} V${b + 9} M${f + 9},${b - 8} V${b + 9}`, OL, 4),
      langue: P(`M${f - 18},${b - 6} Q${f},${b + 2} ${f + 24},${b - 6} Q${f + 14},${b + 18} ${f},${b + 16} Z`, '#7a1420', 6) + P(`M${f + 2},${b + 4} Q${f + 44},${b + 24} ${f + 50},${n(b - 2 + 6 * Math.sin(t * 16))} Q${f + 38},${b - 8} ${f + 10},${b - 4} Z`, '#ff6f7d', 6) }[q[4]];
    return O(f - 56, 26, 16, 11, '#ff7f8f', 0, 'opacity=".75"') + O(f + 56, 26, 16, 11, '#ff7f8f', 0, 'opacity=".75"') + bouche + oeil(f - 29, 1) + oeil(f + 29, -1) + O(f * 1.25, 21, 15, 12, nez, 6);
  };

  // marionnette Toon dont la tête et le torse sont habillés à la main
  class Perso {
    // buste = gros plan : les jambes descendent sous le bord de l'image. H = hauteur du centre de la tête au sol, à s = 1
    constructor(parent, look, os, tete, habit, buste = false) {
      this.grp = E('g', {}, parent); const T = this.toon = new Toon(this.grp, Object.assign({ num: null, top: 'polo', legs: 'pants', stripe: false }, look)); Object.assign(T.L, os, buste ? { th: 660, sh: 60 } : {});
      this.H = T.L.neck + T.L.hr * .95 + T.L.tor + T.L.th + T.L.sh + 22;
      const cacher = (g, L) => { const c = E('g', { style: 'display:none' }, g); L.forEach(e => e && c.appendChild(e)); };
      cacher(T.head.g, [...T.head.g.children]); cacher(T.tor.g, [T.tor.shirt, T.tor.shade, T.tor.trim, T.tor.collar]);
      // de face, le bassin sans trait relie les deux jambes
      const w = 24 * T.o.build + 22; this.bassin = E('path', { d: `M${-w},16 H${w} V26 Q0,52 ${-w},26 Z`, fill: T.o.pants }); T.body.insertBefore(this.bassin, T.head.g);
      if (buste && look.large) { const [a, b, fente] = look.large, g = E('g', {}); g.innerHTML = P(`M${-a},-10 H${a} L${b},700 H${-b} Z`, T.o.pants, 7) + (fente ? L('M0,60 V700', OL, 7) : ''); T.body.insertBefore(g, T.head.g); }   // bas large des personnages ronds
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
      const corps = this.toon.body, fa = this.toon.fArm.g;
      if (p.devant) corps.appendChild(fa); else if (corps.firstChild !== fa) corps.insertBefore(fa, corps.firstChild);
      this.objet.innerHTML = p.objet || '';
      const turn = p.turn ?? .35, f = (1 - turn) * 26, q = Object.assign({ f, t, dir, blink: ((t + .8) % 2.7) < .09 ? 1 : 0 }, p, { look: Array.isArray(p.look) ? p.look : [0, 0] });
      this.toon.set(Object.assign({}, p, { look: 0, open: 0, blink: 0 }), x, y, dir, s, t);
      this.bassin.style.display = turn > .8 ? '' : 'none'; this.toon.seat.setAttribute('stroke', turn > .8 ? 'none' : OL);
      this.tete.innerHTML = this.fT(q); this.habit.setAttribute('transform', `rotate(${n(p.tor ?? 3)})`); this.habit.innerHTML = this.fH(q, this.clip);
      return this;
    }
    at(m) { return this.toon.at(m); }
  }

  // ---------------------------------------------------------------- Yanis
  const CHV = '#2b2036', BOUCLE = '#57456b', PEAU = '#dfa274';
  const boucles = L2 => L2.map(([x, y, r]) => O(x, y, r, r, CHV, 9)).join('') + L2.map(([x, y, r]) => O(x, y, r, r, CHV, 0)).join('')
    + L2.map(([x, y, r], i) => i % 2 ? '' : L(`M${n(x - r * .4)},${n(y + r * .1)} a${n(r * .4)},${n(r * .4)} 0 1 1 ${n(r * .62)},${n(r * .24)}`, BOUCLE, 6)).join('');
  const lunettes = (f, y) => {
    const br = `M${f - 72},${y - 6} L-86,${y - 2} M${f + 72},${y - 6} L86,${y - 2}`;
    return L(br, OL, 13) + L(br, '#ffc21a', 6) + [-1, 1].map(c => {
      const d = `M${f + c * 6},${y - 22} H${f + c * 72} Q${f + c * 74},${y + 30} ${f + c * 40},${y + 30} Q${f + c * 10},${y + 30} ${f + c * 6},${y - 22} Z`;
      return P(d, '#4a3208', 19) + L(d, '#ffc21a', 8) + L(`M${f + c * 38 - 14},${y + 12} l16,-24 M${f + c * 38 + 4},${y + 14} l10,-15`, '#fff', 5, 'opacity=".85"');
    }).join('') + L(`M${f - 8},${y - 18} H${f + 8}`, '#ffc21a', 9);
  };
  const goutte = (x, y, s, c = '#8fdcff') => P(`M${n(x)},${n(y - 16 * s)} Q${n(x + 14 * s)},${n(y + 4 * s)} ${n(x)},${n(y + 10 * s)} Q${n(x - 14 * s)},${n(y + 4 * s)} ${n(x)},${n(y - 16 * s)} Z`, c, 4);
  const teteYanis = q => {
    const f = q.f, t = q.t || 0, arr = [], av = [];
    for (let i = 0; i < 12; i++) { const a = (172 + i * 196 / 11) * Math.PI / 180; arr.push([Math.cos(a) * 98, -44 + Math.sin(a) * 88, 33 + (i % 3) * 3]); }
    for (let i = 0; i < 6; i++) av.push([-70 + i * 28, -100 + Math.abs(i - 2.5) * 9, 21]);
    return boucles(arr) + O(0, -60, 96, 80, CHV, 0) + O(-84, 12, 15, 20, PEAU, 7) + O(84, 12, 15, 20, PEAU, 7)
      + P('M-82,-10 C-84,-100 84,-100 82,-10 C86,46 48,96 0,96 C-48,96 -86,46 -82,-10 Z', PEAU, 8) + boucles(av)
      + visage(Object.assign({}, q, { iris: '#7a4522', nez: '#c98555', peau: PEAU, by: 56 }))
      + (q.bave ? P(`M${f + 14},66 q18,0 16,${n(26 + 10 * Math.sin(t * 6))} q-8,14 -15,0 Z`, '#aee6ff', 4) + goutte(f + 23, 104 + (t * 1.4 % 1) * 70, 1) : '')
      + (q.larme ? goutte(f + 52, 22 + (t * .9 % 1) * 44, 1.25) + goutte(f - 52, 22 + ((t * .9 + .5) % 1) * 44, 1.25) : '')
      + (q.sueur ? goutte(76, -40 + (t * 1.1 % 1) * 60, 1.4) + goutte(-78, -30 + ((t * 1.1 + .5) % 1) * 60, 1.1) : '')
      + (q.lun === 1 ? lunettes(f, 0) : q.lun === 2 ? lunettes(f, -92) : '');
  };
  const JA = '#ffcf24', JD = '#e09f00';
  const habitYanis = (q, c) => {
    const f = q.f * .7, corps = 'M-54,18 C-68,-40 -76,-118 -56,-150 Q0,-170 56,-150 C76,-118 68,-40 54,18 Z';
    return O(0, -150, 66, 30, JD, 8) + `<clipPath id="${c}"><path d="${corps}"/></clipPath><g clip-path="url(#${c})">` + B(-120, -190, 240, 220, JA, 0)
      + P('M-120,-190 L-54,-170 C-62,-90 -58,-40 -40,30 L-120,30 Z', JD, 0) + B(-120, -2, 240, 40, JD, 6) + '</g>' + P(corps, 'none', 8)
      + P(`M${n(f - 28)},-66 H${n(f + 28)} L${n(f + 42)},-14 H${n(f - 42)} Z`, '#ffdf6b', 6) + P('M-50,-152 Q0,-96 50,-152 Q0,-128 -50,-152 Z', JD, 7)
      + L(`M${n(f - 16)},-122 v34 M${n(f + 16)},-122 v28`, OL, 11) + L(`M${n(f - 16)},-122 v34 M${n(f + 16)},-122 v28`, '#fff', 5);
  };
  class Yanis extends Perso {
    constructor(p, buste) {
      super(p, { skin: PEAU, skinD: '#b87748', shirt: JA, shirtD: JD, pants: '#3f74c9', shoe: '#fff', shoeD: '#d5dae6', sole: '#c4cad8', build: .88 },
        { th: 110, sh: 106, tor: 156, ua: 92, fa: 86, hr: 82 }, teteYanis, habitYanis, buste);
    }
    // assis en tailleur : cache les jambes ; les dessiner avec C.tailleur dans « objet »
    assis() { for (const e of [this.toon.nLeg.g, this.toon.fLeg.g, this.toon.seat, this.bassin]) e.setAttribute('visibility', 'hidden'); return this; }
  }
  const tailleur = () => { const j = c => { const d = `M${-c * 34},2 L${-c * 108},20 L${c * 26},30`; return O(c * 62, 34, 34, 19, '#fff', 7) + L(d, OL, 58) + L(d, '#3f74c9', 45); }; return j(-1) + j(1); };
  // Yanis fondu de honte : une flaque jaune et sa tête
  const flaque = (x, y, s, t) => {
    const w = 4 * Math.sin(t * 5);
    return G(P(`M-190,40 C-210,6 -150,-6 -112,-10 C-90,-60 90,-60 112,-10 C150,-8 214,4 190,42 C160,72 60,${n(60 + w)} 10,66 C-60,${n(80 - w)} -160,72 -190,40 Z`, JA, 8)
      + L('M-140,34 Q-100,48 -60,40', JD, 9) + G(teteYanis({ f: 0, v: 'gene', look: [.9, -.7], lun: 2, sueur: 1, t }), 0, -78 + w, [1.08, .86], -7), x, y, s);
  };

  // ---------------------------------------------------------------- sa mère et le vendeur
  const tronc = (c, d, extra = '', k = [1, 1]) => (q, clip) => {
    const corps = 'M-66,16 C-88,-40 -92,-130 -66,-164 Q0,-182 66,-164 C92,-130 88,-40 66,16 Z';
    return G(`<clipPath id="${clip}"><path d="${corps}"/></clipPath><g clip-path="url(#${clip})">` + B(-120, -190, 240, 220, c, 0)
      + P('M-120,-190 L-62,-190 C-70,-100 -66,-40 -46,30 L-120,30 Z', d, 0) + extra + '</g>' + P(corps, 'none', 7), 0, 0, k);
  };
  const teteMere = q => {
    const f = q.f, r = d => L(d, OL, 15) + L(d, '#f0323f', 8);
    return O(0, -134, 46, 42, CHV, 8) + L('M-22,-146 Q0,-164 22,-146', BOUCLE, 7) + P('M-98,30 C-120,-130 120,-130 98,30 C80,50 -80,50 -98,30 Z', CHV, 8)
      + O(-90, 16, 14, 19, PEAU, 7) + O(90, 16, 14, 19, PEAU, 7) + P('M-88,-6 C-88,-92 88,-92 88,-6 C94,56 56,94 0,94 C-56,94 -94,56 -88,-6 Z', PEAU, 8)
      + P('M-88,-6 C-96,-112 96,-112 88,-6 C70,-30 44,-66 0,-72 C-44,-66 -70,-30 -88,-6 Z', CHV, 7) + L('M-44,-76 Q-20,-92 6,-94', BOUCLE, 7)
      + visage(Object.assign({}, q, { iris: '#7a4522', nez: '#c98555', peau: PEAU, by: 58, sourcils: false }))
      + r(`M${f - 66},0 a34,36 0 1 0 68,0 a34,36 0 1 0 -68,0 Z`) + r(`M${f - 2},0 a34,36 0 1 0 68,0 a34,36 0 1 0 -68,0 Z`) + L(`M${f - 48},-50 l28,8 M${f + 48},-50 l-28,8`, OL, 9);
  };
  class Mere extends Perso {
    constructor(p, buste) {
      super(p, { skin: PEAU, skinD: '#b87748', shirt: '#9a5be0', shirtD: '#7440b5', pants: '#4a4258', shoe: '#f0323f', shoeD: '#b5222b', build: 1.5, large: [92, 150] },
        { th: 56, sh: 54, tor: 138, ua: 84, fa: 78, hr: 82 }, teteMere, tronc('#9a5be0', '#7440b5', L('M-80,-20 H80', '#7440b5', 7), [1.42, .84]), buste);
    }
  }
  const PV = '#f0b98f';
  const teteVendeur = q => {
    const f = q.f, l = q.leve || 0;
    return O(-94, 14, 15, 21, PV, 7) + O(94, 14, 15, 21, PV, 7) + P('M-92,-14 C-92,-96 92,-96 92,-14 C100,70 62,100 0,100 C-62,100 -100,70 -92,-14 Z', PV, 8)
      + visage(Object.assign({}, q, { iris: '#4a3324', nez: '#dd8f62', peau: '#dd9a6c', by: 84, sourcils: false }))
      + P(`M${f},42 C${f - 16},28 ${f - 58},32 ${f - 82},66 C${f - 56},74 ${f - 20},78 ${f},62 C${f + 20},78 ${f + 56},74 ${f + 82},66 C${f + 58},32 ${f + 16},28 ${f},42 Z`, CHV, 7)
      + L(`M${f - 54},56 q18,-10 34,-6 M${f + 54},56 q-18,-10 -34,-6`, BOUCLE, 5)
      + P('M-98,-58 C-104,-160 104,-160 98,-58 Q0,-84 -98,-58 Z', '#e8343d', 8) + P('M-88,-66 Q0,-96 88,-66 Q104,-44 78,-46 Q0,-66 -78,-46 Q-104,-44 -88,-66 Z', '#b5222b', 7) + L('M-62,-104 Q-50,-122 -30,-128', '#ff8a8f', 8)
      + L(`M${f - 52},-34 L${f - 10},-31`, OL, 14) + L(`M${f + 10},${n(-36 - l * 10)} Q${f + 34},${n(-42 - l * 30)} ${f + 56},${n(-34 - l * 8)}`, OL, 14);
  };
  class Vendeur extends Perso {
    constructor(p, buste) {
      super(p, { skin: PV, skinD: '#cf8c60', shirt: '#7d8aa3', shirtD: '#5d6981', pants: '#6b4a3a', build: 1.65, large: [98, 108, true] }, { th: 92, sh: 88, tor: 178, ua: 98, fa: 86, hr: 86 }, teteVendeur,
        tronc('#7d8aa3', '#5d6981', L('M-40,-176 L-32,-118 M40,-176 L32,-118', OL, 20) + L('M-40,-176 L-32,-118 M40,-176 L32,-118', '#fff', 10) + P('M-46,-122 H46 L62,40 H-62 Z', '#fff', 6) + P('M-26,-56 H26 V-26 Q0,-12 -26,-26 Z', '#e3e9f2', 5), [1.55, 1.08]), buste);
    }
  }

  // ---------------------------------------------------------------- objets
  const chiffre = (t, x, y, s, c) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Anton" font-size="${s}" fill="${c}">${t}</text>`;
  const billet = (x, y, s = 1, r = 0, k = 1) => G(B(-62, -34, 124, 68, '#7ed492', 7, 6) + B(-50, -23, 100, 46, 'none', 0, 4, 'stroke="#3f9f5c" stroke-width="4"') + O(0, 0, 19, 19, '#d9f7dc', 0) + chiffre('€', 0, 1, 29, '#2c7d46'), x, y, [s, s * k], r);
  const billet20 = (x, y, s = 1, r = 0) => G(P('M-66,-30 L-34,-38 L2,-31 L36,-39 L65,-28 L59,2 L66,32 L30,37 L-4,31 L-38,39 L-64,30 L-58,0 Z', '#8fcbff', 5)
    + P('M-34,-38 L-20,0 L-38,39 L-64,30 L-58,0 L-66,-30 Z M36,-39 L46,0 L30,37 L66,32 L59,2 L65,-28 Z', '#5fa6ea', 0) + L('M-34,-38 L-20,0 L-38,39 M36,-39 L46,0 L30,37 M-58,0 L-20,0 M46,0 L59,2', '#2f6fb3', 3) + mot('20 €', 8, 1, 40, '#fff', -3, 7, 'Anton'), x, y, s, r);
  const billet500 = (x, y, s = 1, r = 0) => G(B(-74, -38, 148, 76, '#b78bff', 5, 6) + B(-65, -29, 130, 58, 'none', 0, 4, 'stroke="#7a4ad0" stroke-width="3"') + mot('500 €', 0, 2, 44, '#fff', 0, 7, 'Anton'), x, y, s, r);
  const portefeuille = (x, y, s = 1, r = 0) => G(P('M-100,-46 Q0,-66 100,-46 L96,20 H-96 Z', '#5e3419', 6) + P('M-88,-34 Q0,-52 88,-34 L84,20 H-84 Z', '#2c1609', 0) + P('M-108,-14 Q0,14 108,-14 L102,66 Q0,86 -102,66 Z', '#a8622f', 6)
    + L('M-92,4 Q0,28 92,4 M-90,54 Q0,72 90,54', '#e0a066', 3.5, 'stroke-dasharray="9 8"') + L('M0,10 V78', '#6d3d1a', 8) + B(24, 26, 52, 32, '#c67a40', 4, 5) + O(50, 42, 6, 6, '#ffd23f', 3), x, y, s, r);
  const mouche = (x, y, s, t) => {
    const b = 26 * Math.sin(t * 60);
    return G(G(O(-20, -20, 14, 26, '#e8f6ff', 5), 0, 0, 1, -35 + b) + G(O(20, -20, 14, 26, '#e8f6ff', 5), 0, 0, 1, 35 - b) + O(0, 6, 22, 26, '#4a4460', 6) + O(-10, -12, 12, 13, '#fff', 5) + O(11, -12, 12, 13, '#fff', 5)
      + O(-8, -10, 4.5, 5, OL, 0) + O(9, -10, 4.5, 5, OL, 0) + L('M-7,8 Q0,14 7,8', '#fff', 4), x, y, s, 8 * Math.sin(t * 9));
  };
  const vapeur = (x, y, s, t) => { let r = ''; for (let i = -1; i <= 1; i++) { const u = 10 * Math.sin(t * 4 + i * 2), d = `M${i * 58},0 C${n(i * 58 + 26 + u)},-26 ${n(i * 58 - 26 + u)},-48 ${n(i * 58 + u)},-78`; r += L(d, OL, 20) + L(d, '#fff', 10); } return G(r, x, y, s); };
  // le kebab : centre (0, 0), environ 260 x 330 à s = 1
  const kebab = (x, y, s = 1, r = 0, t = 0, o = {}) => {
    const { v = 'joie', look = [0, 0] } = o; let g = '';
    for (let i = 0; i < 6; i++) g += O(-85 + i * 34, -92 - 16 * Math.sin((i + .5) / 6 * Math.PI), 25, 23, i % 2 ? '#5fc24d' : '#7ddb62', 6);
    for (const [a, b] of [[-58, -92], [4, -110], [64, -90]]) g += O(a, b, 28, 26, '#f0402f', 6) + O(a, b, 16, 15, '#ff8068', 0);
    for (let i = 0; i < 6; i++) g += G(B(-28, -13, 56, 27, i % 2 ? '#c9782a' : '#e39a35', 6, 12) + L('M-14,-4 H8', '#ffd28a', 4), -76 + i * 31, -70 + (i % 2) * 9, 1, i % 2 ? 26 : -24);
    return G(vapeur(0, -178, .85, t) + P('M-112,-50 C-126,-196 126,-196 112,-50 Z', '#e8b064', 8) + L('M-84,-112 C-70,-146 -40,-154 -14,-156', '#ffe0a8', 8) + g + P('M-114,-62 C-70,-40 70,-40 114,-62 C120,20 100,90 74,130 H-74 C-100,90 -120,20 -114,-62 Z', '#f5c57c', 8) + L('M-96,-26 Q-94,4 -86,28', '#ffe6b5', 9)
      + G(visage({ v, look, f: 0, t, nez: '#e8a357', iris: '#5a3a1e', by: 44, blink: ((t + .4) % 2.3) < .09 ? 1 : 0 }), 0, -8, .74)
      + P('M-118,40 L-88,58 L-59,40 L-29,58 L0,40 L29,58 L59,40 L88,58 L118,40 L70,166 Q68,176 56,176 H-56 Q-68,176 -70,166 Z', '#fff', 8) + mot('KEBAB', 0, 102, 50, '#f0402f', 0, 0) + L('M-62,142 H62', '#f0402f', 8), x, y, s, r);
  };
  // l'ordinateur : centre de l'écran (0, 0), environ 400 x 340 à s = 1. fente : une fente sous le mot
  const ordi = (x, y, s = 1, r = 0, o = {}) => G(P('M-176,128 H176 L212,196 Q212,212 196,212 H-196 Q-212,212 -212,196 Z', '#5a5f6e', 8) + P('M-150,142 H150 L166,172 H-166 Z', '#2f323d', 0) + L('M-154,158 H154', '#6d7385', 5) + B(-42, 182, 84, 14, '#434855', 0, 5)
    + B(-180, -130, 360, 258, '#454a58', 8, 18) + B(-158, -108, 316, 214, '#fff6e6', 5, 8)
    + `<text x="0" y="${o.fente ? -46 : 2}" text-anchor="middle" dominant-baseline="central" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${o.fente ? 66 : 82}" fill="#2b2f3a">Claude</text>` + (o.fente ? B(-112, 28, 224, 24, OL, 0, 12) : ''), x, y, s, r);
  const bulle = (x, y, r, f = '#fff', petits = []) => {
    let d = ''; const N = 13;
    for (let i = 0; i <= N; i++) { const a = i / N * 6.2832; d += i ? ` A${n(r * .27)},${n(r * .27)} 0 0 1 ${n(x + Math.cos(a) * r)},${n(y + Math.sin(a) * r)}` : `M${n(x + r)},${n(y)}`; }
    return P(d + 'Z', f, 9) + petits.map(([a, b, q]) => O(a, b, q, q * .85, f, 8)).join('');
  };
  const terre = (x, y, r, t) => {
    const i = id('t');
    return O(x, y, r, r, '#3fa9f5', 0) + `<clipPath id="${i}"><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/></clipPath><g clip-path="url(#${i})">`
      + G(P('M-1.05,-.5 C-.8,-1 -.3,-.95 -.2,-.7 C-.1,-.5 -.45,-.5 -.5,-.3 C-.6,-.1 -.95,0 -1.1,-.2 Z M.2,-1 C.6,-1 1,-.7 1,-.3 C.8,-.2 .75,-.45 .5,-.5 C.3,-.55 .1,-.8 .2,-1 Z M-.8,.45 C-.5,.4 -.35,.6 -.45,.85 C-.6,1 -.9,.8 -.8,.45 Z M.6,.35 C.9,.25 1.1,.5 .9,.8 C.7,.95 .45,.6 .6,.35 Z', '#5fcf62', 0), x, y, r) + '</g>' + O(x, y, r, r, 'none', 10)
      + G(visage({ v: 'riant', f: 0, t, nez: '#2f86cf', iris: '#3a2a1e', by: 48, look: [Math.sin(t * 5) * .5, 0] }), x, y - r * .08, r / 118);
  };
  // main qui montre du doigt : le bout du doigt est en (0, 0), la main en dessous
  const doigt = (x, y, s, r, c = PEAU) => G(P('M-13,8 C-14,-10 14,-10 13,8 L16,62 C40,56 62,70 60,96 C58,130 -6,136 -20,108 C-28,90 -16,78 -14,62 Z', c, 5) + L('M22,74 q14,4 18,16 M8,96 q16,2 24,12', '#b87748', 4), x, y, s, r);

  // le téléphone et son jeu : centre (0, 0), 300 x 480 à s = 1 ; le sol du jeu est à y = 128
  const decorJeu = () => B(-135, -215, 270, 430, '#7fd4ff', 0) + nuage(-60, -120, 34, '#fff', 0) + nuage(70, -160, 26, '#fff', 0) + B(-135, 128, 270, 215, '#5fcf62', 0) + L('M-135,128 H135', OL, 5) + L('M-100,160 h30 M-20,180 h36 M60,156 h28', '#3fa84a', 6);
  const souche = (x, y, s) => G(P('M-30,0 L-26,-52 H26 L30,0 Z', '#b0703a', 7) + O(0, -52, 26, 10, '#eac08a', 6) + L('M-10,-30 v16 M10,-34 v12', '#7d4a20', 5), x, y, s);
  class Tel {
    constructor(p) {
      this.root = E('g', {}, p); this.bas = E('g', {}, this.root); const i = id('tel');
      E('g', {}, this.root).innerHTML = `<clipPath id="${i}"><rect x="-135" y="-215" width="270" height="430" rx="16"/></clipPath>`;
      this.ecran = E('g', { 'clip-path': `url(#${i})` }, this.root); this.fond = E('g', {}, this.ecran); this.canard = new Canard(this.ecran); this.haut = E('g', {}, this.root);
    }
    set(o = {}) {
      const { x = 540, y = 830, s = 1, r = 0, t = 0, canard = {}, obstacle = true } = o;
      this.root.setAttribute('transform', `translate(${n(x)},${n(y)}) rotate(${n(r)}) scale(${s.toFixed(3)})`);
      this.bas.innerHTML = B(-150, -240, 300, 480, '#3a3f4e', 9, 34); this.fond.innerHTML = decorJeu() + (obstacle ? souche(98, 142, .95) : '');
      this.canard.set(Object.assign({ x: -24, y: 146, s: .47, t }, canard)); this.haut.innerHTML = B(-135, -215, 270, 430, 'none', 6, 16) + B(-34, -231, 68, 8, OL, 0, 4); return this;
    }
  }
  const comptoir = y => { let s = B(-200, y, 1500, 1200, '#e8543d', 9); for (let i = -1; i < 9; i++) s += B(-60 + i * 150, y + 60, 70, 1200, '#fff', 0, 0, 'opacity=".22"'); return s + B(-200, y - 34, 1500, 74, '#ffe1a6', 9); };

  // bout de l'aile du canard, pour lui mettre un objet « en main » (cote 1 = celle de droite, -1 = l'autre)
  const aile = (x, y, s, dir, a, cote = 1) => { const r = a * Math.PI / 180; return [x + s * dir * cote * (104 + 132 * Math.sin(r)), y + s * (-206 + 132 * Math.cos(r))]; };
  window.C = { OL, E, n, cl, lerp, out, io, ressort, h, P, L, O, B, G, mot, boum, rayons, halo, etincelle, nuage, visage, Perso, Yanis, Mere, Vendeur, tailleur, flaque, billet, billet20, billet500, portefeuille, mouche, kebab, ordi, bulle, terre, doigt, Tel, souche, comptoir, aile };
})();

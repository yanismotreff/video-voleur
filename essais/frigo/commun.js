// Personnages, objets et décors de « Le frigo qui rend riche ». Chargé avant scenes.js et couverture.js.
//   Gus, Maire, Passant : new C.Gus(groupe).set(pose, x, y, dir, s, t)   pose = angles Toon + {v: visage, look, open, …}
//   C.Frigo : new C.Frigo(groupe).set({x, y, s, ouvert (degrés), face, dedans, lum, …})   le reste : fonctions qui rendent du texte SVG.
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

  // ---------------------------------------------------------------- objets
  const PARFUMS = [['#ff7aa8', '#e0508a'], ['#7fe0b8', '#4dbb90'], ['#ffe58f', '#efc04f'], ['#9a5f3e', '#74432a'], ['#9d8cf2', '#7463cf'], ['#ff9f5a', '#e07a30']];
  const glace = (x, y, s = 1, r = 0, i = 0, visage = false) => { const [a, b] = PARFUMS[((i % 6) + 6) % 6], w = s < .3 ? 10 : 8;
    return G(P('M-46,0 L0,122 L46,0 Z', '#f2b35e', w) + L('M-26,10 L16,76 M4,8 L27,46 M26,10 L-16,76 M-4,8 L-27,46', '#c97f2e', 5)
      + P('M-58,2 C-72,-84 72,-84 58,2 C46,20 34,2 22,12 C8,24 -6,2 -20,14 C-34,22 -46,16 -58,2 Z', a, w) + L('M34,-38 C44,-26 44,-14 42,-6', b, 8) + L('M-34,-34 C-28,-46 -20,-50 -12,-52', '#fff', 8)
      + (visage ? O(-17, -22, 6, 8, OL, 0) + O(17, -22, 6, 8, OL, 0) + P('M-10,-8 Q0,6 10,-8 Z', '#7a1420', 4) : ''), x, y, s, r); };
  const billet = (x, y, s = 1, r = 0, k = 1) => G(B(-62, -34, 124, 68, '#7ed492', 7, 6) + B(-50, -23, 100, 46, 'none', 0, 4, 'stroke="#3f9f5c" stroke-width="4"') + O(0, 0, 19, 19, '#d9f7dc', 0) + `<text x="0" y="1" text-anchor="middle" dominant-baseline="central" font-family="Anton" font-size="29" fill="#2c7d46">€</text>`, x, y, [s, s * k], r);
  const piece = (x, y, s = 1, r = 0, k = 1) => G(O(0, 0, 40, 40, '#ffc83a', 7) + O(0, 0, 28, 28, '#ffe07a', 0) + `<text y="2" text-anchor="middle" dominant-baseline="central" font-family="Anton" font-size="34" fill="#a86a08">1€</text>`, x, y, [s * Math.max(.12, Math.abs(k)), s], r);
  const casserole = (x, y, s = 1, r = 0) => G(L('M118,-30 L236,-44', OL, 36) + L('M118,-30 L234,-43', '#5b4a6b', 20) + P('M-124,0 L-112,-108 Q0,-136 112,-108 L124,0 Q0,24 -124,0 Z', '#aeb9c9', 8) + P('M-104,-10 L-95,-96 Q-76,-102 -62,-104 L-66,-2 Z', '#e6eef7', 0) + L('M-124,0 Q0,24 124,0', '#7a879b', 6), x, y, s, r);
  const passoire = (x, y, s = 1, r = 0) => { let p = ''; for (let j = 0; j < 3; j++) for (let i = -3 + j; i <= 3 - j; i++) p += O(i * 30, -26 - j * 30, 7, 7, OL, 0); return G(P('M-120,2 h-52 v-24 h52 M120,2 h52 v-24 h-52', 'none', 12) + P('M-130,0 C-124,-150 124,-150 130,0 Q0,24 -130,0 Z', '#ff8a5c', 8) + L('M-104,-30 C-96,-80 -70,-100 -50,-108', '#ffc3a6', 9) + p, x, y, s, r); };
  const louche = (x, y, s = 1, r = 0) => G(L('M0,30 L0,-170', OL, 26) + L('M0,30 L0,-170', '#c3cedd', 13) + P('M-52,-222 C-52,-150 52,-150 52,-222 Z', '#c3cedd', 8) + O(0, -222, 52, 14, '#8593a8', 7) + L('M-32,-204 C-28,-186 -20,-180 -12,-176', '#fff', 7), x, y, s, r);
  const prise = (x, y, s = 1, r = 0, visage = null) => G(L('M-22,-56 V-104 M22,-56 V-104', OL, 24) + L('M-22,-60 V-102 M22,-60 V-102', '#d5dce8', 11) + P('M-56,-58 H56 V-6 C56,34 26,46 16,62 H-16 C-26,46 -56,34 -56,-6 Z', '#6a5a86', 8) + L('M-40,-44 V-8', '#9c8cba', 9)
    + (visage ? O(-18, -20, 13, 16, '#fff', 5) + O(20, -20, 13, 16, '#fff', 5) + O(-18 + visage[0] * 5, -18 + visage[1] * 5, 6, 7, OL, 0) + O(20 + visage[0] * 5, -18 + visage[1] * 5, 6, 7, OL, 0) + P('M-12,14 Q2,4 16,14', 'none', 6) : ''), x, y, s, r);
  const papier = (x, y, s = 1, r = 0) => G(P('M-60,-44 L56,-50 L62,42 L-54,48 Z', '#f4fbff', 7) + L('M-38,-20 L36,-24 M-36,2 L40,-2 M-34,24 L10,22', '#3b6fb0', 7) + P('M-60,-44 l24,-1 -22,22 Z M62,42 l-26,1 24,-22 Z', '#aee2ff', 0), x, y, s, r);
  const coeur = (x, y, s = 1, r = 0, f = '#ff4d79') => G(P('M0,34 C-60,-6 -44,-52 -16,-44 C-6,-42 0,-32 0,-24 C0,-32 6,-42 16,-44 C44,-52 60,-6 0,34 Z', f, 7), x, y, s, r);
  const fraise = (x, y, s = 1, r = 0) => G(P('M0,60 C-56,26 -62,-32 -30,-36 C-16,-38 -8,-32 0,-28 C8,-32 16,-38 30,-36 C62,-32 56,26 0,60 Z', '#f0384a', 7) + P('M-34,-40 L-10,-30 L0,-14 L10,-30 L34,-40 L8,-46 L4,-62 L-6,-46 Z', '#3fae55', 6) + L('M-22,-4 v5 M0,10 v5 M22,-4 v5 M-10,28 v5 M12,30 v5', '#ffe08a', 6), x, y, s, r);
  const etincelle = (x, y, r, f = '#fff') => P(`M${n(x)},${n(y - r)} Q${n(x)},${n(y)} ${n(x + r)},${n(y)} Q${n(x)},${n(y)} ${n(x)},${n(y + r)} Q${n(x)},${n(y)} ${n(x - r)},${n(y)} Q${n(x)},${n(y)} ${n(x)},${n(y - r)} Z`, f, 0);
  const nuage = (x, y, r, f = '#efe6d8', w = 6, op = 1) => `<g opacity="${n(cl(op) * 100) / 100}">` + P(`M${n(x - r)},${n(y + r * .4)} a${n(r * .45)},${n(r * .45)} 0 0 1 ${n(r * .1)},${n(-r * .8)} a${n(r * .6)},${n(r * .6)} 0 0 1 ${n(r * 1.1)},${n(-r * .1)} a${n(r * .5)},${n(r * .5)} 0 0 1 ${n(r * .7)},${n(r * .9)} Z`, f, w) + '</g>';

  // ---------------------------------------------------------------- le frigo : (x, y) = le sol sous ses pieds ; 550 px de haut à s = 1
  class Frigo {
    constructor(p) { this.root = E('g', {}, p); this.clip = id('f'); }
    set(o = {}) {
      const { x = 540, y = 1290, s = 1, rot = 0, t = 0, ouvert = 0, tremble = 0, face = 'calme', regard = [0, 0], poignee = true, tourne = 0, dedans = '', lum = 'froid', sq = 1, cordon = true } = o;
      const ROSE = '#ff8fc0', FONCE = '#e2609e', CLAIR = '#ffc9e0', a = ouvert * Math.PI / 180, tx = tremble * Math.sin(t * 71), tr = tremble * .16 * Math.sin(t * 57);
      const FOND = { froid: '#bfeaff', or: '#ffe27a', noir: '#131740', vide: '#d9f1fb' }[lum] || lum;
      const pied = (px, r) => G(P('M-17,-14 L-22,30 Q0,42 24,30 L17,-14 Z', '#8c7aa8', 7), px, -32, 1, r);
      const corps = P('M-152,-40 C-172,-200 -170,-420 -148,-500 C-130,-562 130,-562 148,-500 C170,-420 172,-200 152,-40 C150,-22 -150,-22 -152,-40 Z', ROSE, 9)
        + P('M120,-534 C160,-520 166,-200 146,-36 L122,-32 C142,-200 142,-420 120,-534 Z', FONCE, 0) + L('M-126,-492 C-116,-522 -84,-530 -50,-532', '#fff', 10) + L('M-150,-374 H152', OL, 8)
        + L('M88,-512 q14,14 34,8 M96,-498 q12,8 22,6', FONCE, 6) + G(B(-26, -9, 52, 18, '#ffe1b8', 5, 8) + B(-9, -26, 18, 52, '#ffe1b8', 5, 8), 116, -412, .7, 24);
      const f = { calme: [0, 0, 0], choc: [1.25, 1, -14], peur: [1.12, .55, -8], serre: [1, 0, 6, 1], amour: [1.05, .3, -4], dort: [1, 0, 0, 2] }[face] || [0, 0, 0], re = 27 * (f[0] || 1), clin = f[3] || ((t + 1.7) % 2.9) < .1;
      const oeil = (px, c) => clin ? P(f[3] === 1 ? `M${px - 20},-468 L${px + 8 * c},-452 L${px - 20},-438` : `M${px - 22},-452 Q${px},-436 ${px + 22},-452`, 'none', 9, f[3] === 1 && c < 0 ? `transform="rotate(180 ${px} -453)"` : '')
        : O(px, -454, re, re, '#fff', 7) + O(px + regard[0] * 11, -454 + regard[1] * 11, face === 'choc' ? 8 : 12, face === 'choc' ? 8 : 13, OL, 0) + O(px + regard[0] * 11 + 4, -459 + regard[1] * 11, 4, 4, '#fff', 0);
      const tete = O(-96, -422, 17, 10, '#ff5f9c', 0) + O(84, -422, 17, 10, '#ff5f9c', 0) + oeil(-46, 1) + oeil(46, -1)
        + (face === 'choc' ? O(0, -406, 17, 20, '#5a1030', 7) : face === 'peur' || face === 'serre' ? P('M-28,-406 L-14,-416 L0,-406 L14,-416 L28,-406', 'none', 8) : face === 'amour' ? P('M-24,-414 Q0,-382 24,-414 Z', '#5a1030', 7) : P('M-18,-410 Q0,-400 18,-410', 'none', 8));
      const chrome = (cx, cy) => G(L('M0,0 V96', OL, 28) + L('M0,0 V96', '#dfe7f1', 14) + L('M-3,4 V60', '#fff', 5), cx, cy, 1, -tourne);
      const porteX = [-134, 134], y0 = -362, y1 = -54;
      let porte;
      if (ouvert < 1) porte = B(-134, y0, 268, 308, ROSE, 8, 26) + L('M-112,-322 C-110,-336 -100,-342 -84,-342', '#fff', 9) + L('M-60,-120 q20,16 44,2 M-52,-104 q14,8 26,2', FONCE, 6) + (poignee ? chrome(98, -262) : O(98, -258, 7, 7, OL, 0) + O(98, -170, 7, 7, OL, 0));
      else {
        const fx = porteX[0] + 268 * Math.cos(a), p = 48 * Math.sin(a), ext = ouvert < 90, X = k => n(lerp(porteX[0], fx, k)), Y = (k, v) => n(lerp(y0 - p * k, y1 + p * k, v));
        porte = P(`M${X(0)},${Y(0, 0)} L${X(1)},${Y(1, 0)} L${X(1)},${Y(1, 1)} L${X(0)},${Y(0, 1)} Z`, ext ? ROSE : CLAIR, 9)
          + (ext ? (poignee ? L(`M${X(.86)},${Y(.86, .34)} L${X(.86)},${Y(.86, .62)}`, OL, 24) + L(`M${X(.86)},${Y(.86, .34)} L${X(.86)},${Y(.86, .62)}`, '#dfe7f1', 11) : '')
            : [.34, .62, .9].map(v => P(`M${X(.12)},${Y(.12, v - .1)} L${X(.88)},${Y(.88, v - .1)} L${X(.88)},${Y(.88, v)} L${X(.12)},${Y(.12, v)} Z`, '#fff', 6)).join(''));
      }
      const dans = ouvert >= 1 ? `<clipPath id="${this.clip}">${B(-130, -358, 260, 300, '#000', 0, 20)}</clipPath>` + B(-134, y0, 268, 308, FOND, 8, 24) + `<g clip-path="url(#${this.clip})">${dedans}</g>` + B(-134, y0, 268, 308, 'none', 8, 24) : '';
      const sw = 12 * Math.sin(t * 3.4) + tx * 1.5, fil = `M158,-300 C214,-330 236,-250 ${n(212 + sw)},-168`;
      this.root.setAttribute('transform', `translate(${n(x + tx * s)},${n(y)}) rotate(${n(rot + tr)}) scale(${(s / Math.sqrt(sq)).toFixed(3)},${(s * sq).toFixed(3)})`);
      this.root.innerHTML = (cordon ? L(fil, OL, 17) + L(fil, '#6a5a86', 7) + prise(212 + sw, -132, .5, 180 - sw * .8) : '') + pied(-104, 14) + pied(104, -16) + corps + tete + dans + porte;
      return this;
    }
  }
  const douze = (t = 0, k = 1) => { let g = ''; for (let j = 0; j < 3; j++) { for (let i = 0; i < 4; i++) g += glace(-93 + i * 62, -312 + j * 98 - 5 * Math.abs(Math.sin(t * 5 + i + j)), .46 * k, 0, i + j * 5, true); g += B(-134, -258 + j * 98, 268, 9, '#fff', 4); } return g; };

  // ---------------------------------------------------------------- visages : f = décalage quand la tête tourne
  const V = { // sourcils [hauteur, pente], yeux, pupille, bouche
    content: [0, 0, 1, 1, 'sourire'], joie: [-8, 0, 'arc', 1, 'rire'], choc: [-16, 0, 1.25, .5, 'o'], peur: [-12, -9, 1.18, .5, 'dents'], triste: [-4, -11, 1, 1.05, 'moue'],
    pleure: [-10, -11, 'arc', 1, 'rire'], crie: [-18, -6, 1.3, .4, 'cri'], riche: [-14, 0, 1.3, 'euro', 'rire'], ruse: [6, 8, .62, .95, 'plat'], leche: [-10, -4, 'arc', 1, 'langue'] };
  const visage = (o) => {
    const { f = 0, look = [0, 0], v = 'content', blink = 0, open = 0, iris = '#2f8fe8', nez = '#f7a98a', by = 50, larmes = 0, t = 0, grand = 1 } = o, q = V[v] || V.content;
    const oeil = (x, c) => { const br = G(P('M-17,0 Q0,-8 17,0', 'none', 10), x, -46 + q[0], 1, c * q[1]);
      if (q[2] === 'arc' || blink) return L(`M${x - 21},6 Q${x},${blink && q[2] !== 'arc' ? 16 : -22} ${x + 21},6`, OL, 9) + br;
      const rx = 24 * (typeof q[2] === 'number' ? Math.sqrt(q[2]) : 1) * grand, ry = 29 * q[2] * grand;
      if (q[3] === 'euro') return O(x, 0, rx, ry, '#ffe07a', 6) + `<text x="${n(x)}" y="2" text-anchor="middle" dominant-baseline="central" font-family="Anton" font-size="44" fill="#2c7d46">€</text>` + br;
      const px = x + look[0] * 9, py = 2 + look[1] * 10, r = 15 * q[3];
      return O(x, 0, rx, ry, '#fff', 6) + O(px, py, r, Math.min(r * 1.1, ry - 3), iris, 0) + O(px, py, r * .55, r * .6, OL, 0) + O(px + 5, py - 6, 4.5, 4.5, '#fff', 0) + br; };
    const b = by, bouche = { sourire: P(`M${f - 20},${b - 4} Q${f},${b + 18} ${f + 20},${b - 4}`, 'none', 7), plat: P(`M${f - 16},${b} L${f + 16},${b - 3}`, 'none', 7), moue: P(`M${f - 20},${b + 8} Q${f},${b - 12} ${f + 20},${b + 8}`, 'none', 7),
      rire: P(`M${f - 27},${b - 8} Q${f},${b - 2} ${f + 27},${b - 8} Q${f + 22},${b + 28 + open * 8} ${f},${b + 28 + open * 8} Q${f - 22},${b + 28 + open * 8} ${f - 27},${b - 8} Z`, '#7a1420', 6) + O(f, b + 19 + open * 6, 13, 7, '#ff6f7d', 0),
      o: O(f, b + 6, 15 + open * 6, 19 + open * 12, '#7a1420', 6), cri: O(f, b + 14, 27, 32 + open * 10, '#7a1420', 7) + O(f, b + 32 + open * 8, 15, 10, '#ff6f7d', 0) + B(f - 15, b - 16, 30, 9, '#fff', 0, 4),
      dents: P(`M${f - 25},${b - 6} Q${f},${b - 14} ${f + 25},${b - 6} L${f + 23},${b + 14} Q${f},${b + 7} ${f - 23},${b + 14} Z`, '#fff', 6) + L(`M${f - 9},${b - 8} V${b + 9} M${f + 9},${b - 8} V${b + 9}`, OL, 4),
      langue: P(`M${f - 18},${b - 6} Q${f},${b + 2} ${f + 24},${b - 6} Q${f + 14},${b + 18} ${f},${b + 16} Z`, '#7a1420', 6) + P(`M${f + 2},${b + 4} Q${f + 44},${b + 24} ${f + 50},${b - 2 + 6 * Math.sin(t * 16)} Q${f + 38},${b - 8} ${f + 10},${b - 4} Z`, '#ff6f7d', 6) }[q[4]];
    return O(f - 56, 26, 16, 11, '#ff7f8f', 0, 'opacity=".75"') + O(f + 56, 26, 16, 11, '#ff7f8f', 0, 'opacity=".75"') + bouche + oeil(f - 29, 1) + oeil(f + 29, -1) + O(f * 1.25, 21, 15, 12, nez, 6);
  };

  // marionnette Toon dont la tête et le torse sont habillés à la main
  class Perso {
    constructor(parent, look, os, tete, habit, rayures) {
      this.grp = E('g', {}, parent); const T = this.toon = new Toon(this.grp, Object.assign({ num: null, top: 'polo', legs: 'pants', stripe: false }, look)); Object.assign(T.L, os);
      const cacher = (g, L) => { const c = E('g', { style: 'display:none' }, g); L.forEach(e => e && c.appendChild(e)); };
      cacher(T.head.g, [...T.head.g.children]); cacher(T.tor.g, [T.tor.shirt, T.tor.shade, T.tor.trim, T.tor.collar]);
      // de face, le bassin sans trait relie les deux jambes
      const w = 24 * T.o.build + 22; this.bassin = E('path', { d: `M${-w},16 H${w} V26 Q0,52 ${-w},26 Z`, fill: T.o.pants }); T.body.insertBefore(this.bassin, T.head.g);
      this.tete = E('g', {}, T.head.g); this.habit = E('g', {}, T.tor.g); this.fT = tete; this.fH = habit; this.clip = id('g');
      this.ray = rayures ? [T.nArm, T.fArm].flatMap(a => [a.fU, a.fF].map(src => { const e = E('path', { fill: 'none', stroke: rayures, 'stroke-width': src.getAttribute('stroke-width'), 'stroke-dasharray': '11 13', 'stroke-dashoffset': -9 }); a.g.insertBefore(e, a.sh); return [e, src]; })) : [];
    }
    set(p, x, y, dir = 1, s = 1, t = 0) {
      const turn = p.turn ?? .35, f = (1 - turn) * 26, q = Object.assign({ f, t, dir, blink: ((t + .8) % 2.7) < .09 ? 1 : 0 }, p, { look: Array.isArray(p.look) ? p.look : [0, 0] });
      this.toon.set(Object.assign({}, p, { look: 0, open: 0, blink: 0 }), x, y, dir, s, t);
      this.bassin.style.display = turn > .8 ? '' : 'none'; this.toon.seat.setAttribute('stroke', turn > .8 ? 'none' : OL);
      this.tete.innerHTML = this.fT(q); this.habit.setAttribute('transform', `rotate(${n(p.tor ?? 3)})`); this.habit.innerHTML = this.fH(q, this.clip);
      this.ray.forEach(([e, src]) => e.setAttribute('d', src.getAttribute('d')));
      this.grp.setAttribute('transform', p.rot ? `rotate(${n(p.rot)} ${n(x)} ${n(y - 250 * s)})` : ''); return this;
    }
    at(m) { return this.toon.at(m); }
  }

  const bonnet = (x = 0, y = 0, s = 1, r = 0) => G(P('M-80,-48 C-84,-142 84,-142 80,-48 Z', '#ff8a1f', 8) + L('M-34,-112 V-66 M0,-120 V-66 M34,-112 V-66', '#d96a08', 7) + B(-90, -68, 180, 32, '#ffa84d', 8, 15) + O(0, -134, 29, 27, '#fff3d6', 8) + L('M-12,-140 l8,8 M8,-146 l-2,10 M10,-126 l-8,-4', '#e2c99a', 5), x, y, s, r);
  const CH = '#9a5a2c';
  const teteGus = q => { const f = q.f, dresse = q.bonnet === false;
    return (dresse ? P('M-88,10 L-118,-50 L-84,-46 L-104,-124 L-54,-86 L-46,-166 L-4,-98 L26,-172 L46,-92 L98,-132 L84,-54 L120,-54 L88,10 Z', CH, 8) : P('M-84,20 L-116,8 L-94,-8 L-120,-34 L-84,-50 L84,-50 L118,-36 L94,-10 L116,8 L84,20 Z', CH, 8))
      + O(-86, 10, 15, 20, '#ffc49c', 7) + O(86, 10, 15, 20, '#ffc49c', 7) + P('M-84,-10 C-86,-96 86,-96 84,-10 C88,50 54,90 0,90 C-54,90 -88,50 -84,-10 Z', '#ffd3b0', 8)
      + P(`M-84,8 C-90,64 -58,104 0,106 C58,104 90,64 84,8 C74,20 70,34 ${n(f + 48)},34 C${n(f + 30)},22 ${n(f + 12)},24 ${n(f)},32 C${n(f - 12)},24 ${n(f - 30)},22 ${n(f - 48)},34 C-70,34 -76,20 -84,8 Z`, CH, 8) + L('M-60,58 l8,12 M-34,78 l6,10 M34,78 l-6,10 M60,58 l-8,12', '#6f3d1a', 6)
      + (dresse ? '' : bonnet()) + visage(q)
      + (q.tuba ? L(`M${n(f + 6)},58 C${n(f + 60)},76 112,50 112,0 V-150`, OL, 30) + L(`M${n(f + 6)},58 C${n(f + 60)},76 112,50 112,0 V-150`, '#ff4d4d', 15) + L('M112,-150 V-120', '#fff', 15) : ''); };
  const habitGus = (q, c) => { const f = q.f * .7, corps = 'M-78,16 C-110,-36 -100,-118 -64,-148 Q0,-166 64,-148 C100,-118 110,-36 78,16 Z', V1 = '#3fa35a', V2 = '#2c7d43';
    return `<clipPath id="${c}"><path d="${corps}"/></clipPath><g clip-path="url(#${c})">` + B(-120, -170, 240, 200, '#fdfaf0', 0) + L('M-120,-132 Q0,-116 120,-132 M-120,-106 Q0,-90 120,-106 M-120,-80 Q0,-64 120,-80 M-120,-54 Q0,-38 120,-54', '#1f3568', 12)
      + L(`M${n(f - 44)},-92 L${n(f - 58)},-160 M${n(f + 44)},-92 L${n(f + 58)},-160`, OL, 30) + L(`M${n(f - 44)},-92 L${n(f - 58)},-160 M${n(f + 44)},-92 L${n(f + 58)},-160`, V1, 17)
      + P(`M-130,-36 L${n(f - 56)},-46 L${n(f - 52)},-104 L${n(f + 52)},-104 L${n(f + 56)},-46 L130,-36 L130,40 L-130,40 Z`, V1, 7) + P('M-130,-30 L-84,-34 C-88,-10 -80,10 -70,30 L-130,40 Z', V2, 0) + P(`M${n(f - 30)},-72 H${n(f + 30)} V-40 Q${n(f)},-24 ${n(f - 30)},-40 Z`, V2, 6)
      + G(B(-19, -17, 38, 34, '#ff9f5a', 5, 3) + L('M-19,-8 h-7 M-19,8 h-7 M19,-8 h7 M19,8 h7 M-8,-17 v-7 M8,-17 v-7', OL, 4), f + 62, -8, 1, 12) + '</g>' + O(f - 42, -90, 9, 9, '#ffd23f', 5) + O(f + 42, -90, 9, 9, '#ffd23f', 5) + P(corps, 'none', 8)
      + (q.noeud ? G(P('M0,0 L-50,-27 L-50,27 Z M0,0 L50,-27 L50,27 Z', '#ffc83a', 7) + O(0, 0, 14, 15, '#ffe07a', 7) + L('M-40,-10 L-22,-2 M40,-10 L22,-2', '#fff3c4', 5), f, -100, 1.1) : ''); };
  class Gus extends Perso { constructor(p) { super(p, { skin: '#ffd3b0', skinD: '#eba780', shirt: '#fdfaf0', shirtD: '#d9dbe8', pants: '#3fa35a', shoe: '#ffd23f', shoeD: '#dba414', sole: '#fff', build: 1.4 }, { th: 62, sh: 60, tor: 150, ua: 88, fa: 80, hr: 82 }, teteGus, habitGus, '#1f3568'); } }

  const tronc = (c, d, extra = '') => (q, clip) => { const corps = 'M-66,16 C-88,-40 -92,-130 -66,-164 Q0,-182 66,-164 C92,-130 88,-40 66,16 Z'; return `<clipPath id="${clip}"><path d="${corps}"/></clipPath><g clip-path="url(#${clip})">` + B(-120, -190, 240, 220, c, 0) + P('M-120,-190 L-62,-190 C-70,-100 -66,-40 -46,30 L-120,30 Z', d, 0) + extra + '</g>' + P(corps, 'none', 8); };
  const canardMotif = (x, y, r = 0) => G(P('M-16,2 C-16,16 14,16 16,0 C10,2 6,0 6,-6 C10,-18 -8,-22 -8,-8 C-8,0 -12,-2 -16,2 Z', '#ffb31a', 0) + P('M6,-10 l10,3 -10,3 Z', '#e8543d', 0), x, y, 1.15, r);
  class Maire extends Perso { constructor(p) {
    let m = ''; for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) m += canardMotif(-72 + i * 48 + (j % 2) * 22, -150 + j * 38, (i * 37 + j * 20) % 30 - 15);
    const echarpe = [['#2456b8', -17], ['#fff', 0], ['#e8343d', 17]].map(([c, o]) => L(`M${-84 + o},-176 L${70 + o},20`, c, 19)).join('');
    super(p, { skin: '#f3c19b', skinD: '#d6946b', shirt: '#cfe6ff', shirtD: '#9cc3ee', pants: '#cfe6ff', shoe: '#ff9fbe', shoeD: '#e0709a', sole: '#fff', build: 1.25 }, { th: 78, sh: 76, tor: 166, ua: 88, fa: 80, hr: 80 },
      q => O(-84, 10, 14, 20, '#f3c19b', 7) + O(84, 10, 14, 20, '#f3c19b', 7) + P('M-92,18 C-112,-4 -100,-40 -78,-44 L-70,14 Z M92,18 C112,-4 100,-40 78,-44 L70,14 Z', '#e9edf5', 7) + P('M-82,-10 C-84,-100 84,-100 82,-10 C86,54 54,92 0,92 C-54,92 -86,54 -82,-10 Z', '#f3c19b', 8)
        + P('M-84,-44 C-70,-130 10,-172 96,-118 C130,-96 136,-60 128,-26 C112,-60 96,-74 78,-70 L84,-44 Q0,-66 -84,-44 Z', '#7f9cf0', 8) + O(128, -14, 20, 20, '#fff', 7) + B(-90, -62, 180, 26, '#fff', 7, 13) + visage(Object.assign({}, q, { iris: '#6b4a2c', by: 64, nez: '#e88f74' }))
        + P(`M${q.f},36 C${q.f - 16},24 ${q.f - 50},30 ${q.f - 58},52 C${q.f - 36},56 ${q.f - 14},54 ${q.f},46 C${q.f + 14},54 ${q.f + 36},56 ${q.f + 58},52 C${q.f + 50},30 ${q.f + 16},24 ${q.f},36 Z`, '#e9edf5', 7),
      tronc('#cfe6ff', '#aed0f5', m + L('M-101,-176 L53,20 M-50,-176 L104,20', OL, 5) + echarpe));
  } }
  const HAUTS = [['#e8543d', '#b93a28'], ['#4f8df0', '#3468bd'], ['#ffc83a', '#d99a14'], ['#9d6be0', '#7647b5'], ['#35b89a', '#218a72'], ['#ff8fc0', '#d9609a'], ['#f4f1ea', '#cfc7b6']], PEAUX = ['#ffd3b0', '#c98a5e', '#8a5a3c', '#f3c19b', '#5e3a26'], CHEV = ['#2a1a14', '#8a4a22', '#e8b64a', '#d8d8e2', '#c4472a'];
  class Passant extends Perso { constructor(p, i = 0) {
    const [c, d] = HAUTS[i % 7], pe = PEAUX[(i * 3 + 1) % 5], ch = CHEV[(i * 2 + (i >> 2)) % 5], st = i % 4;
    super(p, { skin: pe, skinD: '#00000033', shirt: c, shirtD: d, pants: ['#34466e', '#6b4a3a', '#4a4258'][i % 3], build: 1.1 }, { th: 84, sh: 82, tor: 166, ua: 84, fa: 76, hr: 78 },
      q => (st === 1 ? P('M-92,70 C-116,-90 116,-90 92,70 Z', ch, 8) : '') + O(-82, 10, 13, 18, pe, 7) + O(82, 10, 13, 18, pe, 7) + P('M-80,-10 C-82,-98 82,-98 80,-10 C84,52 52,90 0,90 C-52,90 -84,52 -80,-10 Z', pe, 8)
        + (st === 2 ? P('M-88,-34 C-96,-130 96,-130 88,-34 C40,-54 -40,-54 -88,-34 Z', c, 8) + P('M30,-48 Q120,-54 126,-28 Q80,-26 30,-34 Z', d, 7) : P('M-86,-8 C-104,-120 104,-124 86,-8 C70,-40 40,-56 6,-46 C-30,-40 -66,-46 -86,-8 Z', ch, 8)) + visage(Object.assign({}, q, { iris: '#4a3324', nez: pe })), tronc(c, d));
  } }
  const doudou = (x, y, s = 1, r = 0) => G(O(-34, -92, 18, 18, '#c98a4e', 7) + O(34, -92, 18, 18, '#c98a4e', 7) + O(-46, 6, 17, 26, '#c98a4e', 7) + O(46, 6, 17, 26, '#c98a4e', 7) + O(-26, 58, 20, 24, '#c98a4e', 7) + O(26, 58, 20, 24, '#c98a4e', 7) + O(0, 14, 44, 50, '#dba266', 7) + O(0, -58, 46, 42, '#dba266', 7) + O(-16, -64, 5, 6, OL, 0) + O(16, -64, 5, 6, OL, 0) + O(0, -46, 18, 14, '#ffe6c4', 5) + O(0, -51, 6, 5, OL, 0) + B(-16, 6, 28, 26, '#7fa8f0', 5, 2), x, y, s, r);

  // ---------------------------------------------------------------- décors (monde de x -600 à 1700)
  const lune = (x, y, r) => P(`M${x + r * .3},${y - r} A${r},${r} 0 1 0 ${x + r * .3},${y + r} A${r * 1.35},${r * 1.35} 0 0 1 ${x + r * .3},${y - r} Z`, '#fff3b8', 6);
  const cuisine = (o = {}) => { const { nuit = false, fenetre = [790, 560], evier = true, sol = 1200 } = o; let s = B(-700, -500, 2500, sol + 500, '#ffd45c', 0);
    for (let i = -7; i < 19; i++) s += B(i * 100, -500, 46, sol + 500, '#ffdf82', 0);
    let c = ''; for (let j = 0; j < 3; j++) for (let i = -9; i < 23; i++) c += B(i * 80, sol - 270 + j * 70, 74, 64, (i + j) % 2 ? '#fff4d8' : '#ffe9b8', 0, 6);
    s += B(-700, sol - 280, 2500, 280, '#eebb45', 0) + c + L(`M-700,${sol - 284} H1800`, OL, 7) + B(-700, sol - 36, 2500, 36, '#c9713c', 7) + B(-700, sol, 2500, 1300, '#f0d9ae', 0) + L(`M-700,${sol} H1800`, OL, 7);
    let d = ''; for (let i = -8; i < 20; i++) d += `M${540 + (i - 5.4) * 130},${sol} L${540 + (i - 5.4) * 330},${sol + 900} `; s += L(d, '#e2c48e', 6) + L(`M-700,${sol + 70} H1800 M-700,${sol + 175} H1800 M-700,${sol + 330} H1800 M-700,${sol + 550} H1800`, '#e2c48e', 6);
    let v = ''; if (fenetre) { const [x, y] = fenetre; v = B(x - 140, y - 150, 280, 300, nuit ? '#1c2a6e' : '#8fdcff', 10, 8) + (nuit ? lune(x + 62, y - 14, 60) + [[-90, -90], [-60, 60], [100, 90], [-100, 0]].map(([a, b]) => etincelle(x + a, y + b, 12, '#fff')).join('') : O(x + 60, y - 70, 40, 40, '#ffe14a', 0) + nuage(x - 50, y + 20, 50, '#fff', 0)) + L(`M${x},${y - 150} V${y + 150} M${x - 140},${y} H${x + 140}`, OL, 9)
      + P(`M${x - 172},${y - 172} H${x + 172} V${y - 110} Q${x + 130},${y - 80} ${x + 86},${y - 110} Q${x + 43},${y - 80} ${x},${y - 110} Q${x - 43},${y - 80} ${x - 86},${y - 110} Q${x - 130},${y - 80} ${x - 172},${y - 110} Z`, '#ff6b5e', 8) + B(x - 166, y + 146, 332, 26, '#fff', 8, 6); }
    if (evier) { s += B(640, sol - 300, 560, 300, '#58b8c4', 9) + B(620, sol - 330, 600, 44, '#fff', 9, 8) + L(`M830,${sol - 286} V${sol} M1010,${sol - 286} V${sol}`, OL, 7) + O(806, sol - 160, 9, 9, '#ffd23f', 5) + O(856, sol - 160, 9, 9, '#ffd23f', 5) + vaisselle(730, sol - 330, .75) + vaisselle(930, sol - 330, .9, 4) + L(`M1060,${sol - 330} V${sol - 450} Q1060,${sol - 500} 1010,${sol - 490}`, OL, 32) + L(`M1060,${sol - 334} V${sol - 450} Q1060,${sol - 500} 1010,${sol - 490}`, '#c3cedd', 18); }
    return nuit ? s + B(-700, -500, 2500, 3000, '#1d2c8c', 0, 0, 'opacity=".8"') + v : s + v; };
  const vaisselle = (x, y, s = 1, k = 0) => { let q = ''; const C = ['#fff', '#ff9f8a', '#9adcf0', '#ffe07a', '#c9b4f5']; for (let i = 0; i < 6; i++) q += O((i % 2 ? 7 : -7) * (i % 3), -12 - i * 21, 78 - i * 4, 15, C[(i + k) % 5], 7); return G(q + P('M-34,-138 h60 v-52 h-60 Z M26,-178 q28,2 26,20 q-2,14 -26,12', C[(k + 2) % 5], 7), x, y, s); };
  const immeuble = (x, y, w, ht, c, i) => { let s = B(x, y - ht, w, ht, c, 8); for (let j = 0; j < Math.floor((ht - 330) / 130); j++) for (let k = 0; k < 2; k++) s += B(x + w * (.16 + k * .42), y - ht + 40 + j * 130, w * .26, 80, '#d8f4ff', 7, 4) + B(x + w * (.13 + k * .42), y - ht + 118 + j * 130, w * .32, 12, '#fff', 5);
    let a = ''; for (let k = 0; k < 6; k++) a += P(`M${n(x - 12 + k * (w + 24) / 6)},${y - 260} h${n((w + 24) / 6)} v52 a${n((w + 24) / 12)},22 0 0 1 ${n(-(w + 24) / 6)},0 Z`, (k + i) % 2 ? '#fff' : ['#ff6b5e', '#35b89a', '#5a8ff0'][i % 3], 6); return s + B(x + w * .12, y - 220, w * .76, 180, '#ffe9b0', 7) + a; };
  const rue = () => B(-700, -500, 2500, 1700, '#7fd4ff', 0) + O(890, 420, 100, 100, '#ffe14a', 8) + nuage(250, 440, 110, '#fff', 0) + nuage(620, 380, 70, '#fff', 0) + immeuble(-420, 1180, 330, 760, '#c9b4f5', 2) + immeuble(-80, 1180, 330, 640, '#ffb38a', 0) + immeuble(258, 1180, 320, 780, '#ffe08a', 1) + immeuble(586, 1180, 300, 600, '#a8e6c4', 2) + immeuble(894, 1180, 330, 720, '#ff9fbe', 0) + immeuble(1232, 1180, 330, 640, '#9adcf0', 1)
    + B(-700, 1180, 2500, 1200, '#e9dcc8', 0) + L('M-700,1180 H1800', OL, 8) + L('M-700,1330 H1800', '#cdbb9f', 7);
  const brocante = () => { let s = B(-700, -500, 2500, 1700, '#9be3f7', 0) + O(150, 430, 80, 80, '#ffe14a', 8) + nuage(480, 400, 80, '#fff', 0) + P('M-700,1180 V860 Q-200,720 300,850 Q800,700 1800,860 V1180 Z', '#8fd67a', 7);
    const tente = (x, c, d) => { let a = ''; for (let k = 0; k < 6; k++) a += P(`M${x - 40 + k * 13},620 L${x - 170 + k * 57 - 0},780 h57 L${x - 27 + k * 13},620 Z`, k % 2 ? '#fff' : c, 6) + P(`M${x - 170 + k * 57},780 h57 v26 a28,24 0 0 1 -57,0 Z`, k % 2 ? '#fff' : c, 6); return L(`M${x - 150},800 V1180 M${x + 150},800 V1180`, OL, 18) + a + B(x - 170, 1010, 340, 170, d, 8) + L(`M${x - 170},1050 H${x + 170}`, OL, 5); };
    s += tente(130, '#ff6b5e', '#ffc46b') + tente(930, '#9d6be0', '#7fd6c2') + P('M60,1010 l14,-90 h44 l14,90 Z', '#5a8ff0', 7) + O(96, 916, 24, 9, '#345fb0', 6) + P('M200,1010 v-70 M160,940 l18,-64 h44 l18,64 Z', '#ffd23f', 7) + vaisselle(890, 1010, .6, 2) + G(O(0, 0, 44, 44, '#fff', 8) + L('M0,0 V-26 M0,0 L18,10', OL, 7), 1000, 966);
    let g = '', d = 'M-100,560 Q540,700 1180,560'; for (let i = 0; i < 15; i++) { const k = (i + .5) / 15, x = -100 + 1280 * k, y = 560 + 280 * k * (1 - k); g += P(`M${n(x - 28)},${n(y)} h56 l-28,58 Z`, ['#ff6b5e', '#ffd23f', '#35b89a', '#5a8ff0'][i % 4], 6); }
    return s + L(d, OL, 7) + g + B(-700, 1180, 2500, 1200, '#e8cf9a', 0) + L('M-700,1180 H1800', OL, 8); };

  // ================================================================ PARTIE 2 : personnages
  // toque de chef : (x, y) = le bas du bandeau, 150 px de large à s = 1
  const toque = (x, y, s = 1, r = 0) => G(P('M-66,-44 C-128,-60 -122,-150 -62,-150 C-50,-206 40,-214 58,-164 C128,-172 142,-76 72,-46 Z', '#fff', 8) + L('M-34,-62 C-40,-84 -40,-100 -34,-116 M8,-60 C6,-86 10,-104 18,-124 M46,-62 C52,-80 58,-92 68,-102', '#c9d3ea', 7) + P('M-72,-50 Q0,-34 72,-50 L70,0 Q0,16 -70,0 Z', '#fff', 8) + L('M-56,-12 Q0,0 56,-12', '#c9d3ea', 6), x, y, s, r);
  // cuillère à glace en argent, manche en haut, tête en bas (elle prolonge l'aile). boule = n° de parfum ou null
  const cuillere = (x, y, s = 1, r = 0, boule = null) => { const c = boule === null ? null : PARFUMS[boule % 6][0];
    return G(L('M0,-30 V66', OL, 28) + L('M0,-28 V64', '#cfd9e8', 14) + L('M-3,-24 V40', '#fff', 5) + (c ? O(0, 122, 52, 48, c, 8) + L('M-28,134 Q-20,154 0,156', '#fff', 7) : '') + P('M-48,112 C-52,52 52,52 48,112 Q0,128 -48,112 Z', '#cfd9e8', 8) + L('M-30,96 C-26,82 -18,76 -8,74', '#fff', 8), x, y, s, r); };
  const PF = { // sourcils [hauteur, pente], paupière, pupille, bec ouvert, yeux
    serieux: [4, 17, .24, 1, 0], fier: [-2, 12, .2, 1, .25], joie: [-12, 4, 0, 1, .9, 'arc'], choc: [-20, -10, 0, .5, .8], degout: [6, -16, .46, .8, .1], reve: [-14, -12, 0, 1.25, .3, 'etoile'], fige: [-16, -14, 0, .45, 0], triste: [-6, -20, .3, 1.05, 0] };
  // LE PINGOUIN : (x, y) = ses pattes ; 380 px de haut à s = 1, 550 avec la toque. bras comme le canard.
  const pingouin = (o = {}) => {
    const { x = 540, y = 1250, s = 1, dir = 1, rot = 0, t = 0, face = 'serieux', parle = 0, bras = [20, 20], regard = [0, 0], sq = 1, coiffe = true, cuil = true, boule = null, deguise = 0, goutte = 0, marche = 0, foulard = '#2f7df0' } = o;
    const f = PF[face] || PF.serieux, NOIR = '#2a3150', clin = ((t + .5 + (x % 7) * .3) % 2.9) < .1, ouv = Math.max(f[4], parle);
    const patte = (px, k) => G(P('M-34,-4 C-40,-26 -8,-34 0,-30 C14,-34 42,-24 38,-4 Q26,6 14,-2 Q2,8 -10,-2 Q-24,6 -34,-4 Z', '#ff9d1e', 7), px, -2 - 16 * Math.max(0, Math.sin(marche + k)));
    const aileP = c => G((c > 0 && cuil ? cuillere(6, 128, .95, 0, boule) : '') + P('M-22,-12 C-40,30 -32,92 -6,130 C6,142 22,134 26,116 C38,70 34,20 20,-12 C8,-26 -12,-26 -22,-12 Z', NOIR, 8), c * 124, -212, [c, 1], -c * bras[c < 0 ? 0 : 1]);
    const oeil = c => { const cx = c * 43, cy = -284, r = 29; let z;
      if (f[5] === 'arc' || clin) z = P(`M${cx - 21},${cy + 6} Q${cx},${cy + (clin && f[5] !== 'arc' ? 18 : -20)} ${cx + 21},${cy + 6}`, 'none', 9);
      else { z = O(cx, cy, r, r + 2, '#fff', 7) + O(cx + regard[0] * 11, cy + regard[1] * 11, 14 * f[3], 16 * f[3], OL, 0) + (f[5] === 'etoile' ? etincelle(cx + regard[0] * 11, cy + regard[1] * 11, 15, '#ffe27a') : O(cx + regard[0] * 11 + 5, cy + regard[1] * 11 - 6, 5, 5, '#fff', 0));
        if (f[2]) { const d = r - 2 * r * f[2], w = Math.sqrt(r * r - d * d); z += P(`M${n(cx - w)},${n(cy - d)} A${r},${r + 2} 0 0 1 ${n(cx + w)},${n(cy - d)} Z`, '#aebbdc', 6); } }
      return z + G(L('M-26,0 H26', OL, 18), cx, cy - 46 + f[0], 1, -c * f[1]); };
    const corps = P('M0,-388 C96,-388 130,-318 134,-232 C176,-160 160,-14 0,-12 C-160,-14 -176,-160 -134,-232 C-130,-318 -96,-388 0,-388 Z', NOIR, 9) + L('M-96,-330 C-84,-352 -66,-364 -44,-370', '#5d6890', 9)
      + P('M0,-322 C18,-352 106,-350 106,-276 C106,-214 52,-190 0,-190 C-52,-190 -106,-214 -106,-276 C-106,-350 -18,-352 0,-322 Z', '#fff', 0) + P('M0,-186 C82,-186 118,-138 112,-88 C106,-40 58,-26 0,-26 C-58,-26 -106,-40 -112,-88 C-118,-138 -82,-186 0,-186 Z', '#fff', 0) + P('M-108,-96 C-104,-46 -58,-30 -10,-28 C-60,-46 -84,-66 -92,-120 Z', '#d5def0', 0);
    const bec = deguise > 0 ? G(P('M-20,-24 C40,-28 116,-8 138,6 C112,18 36,30 -20,22 C-34,8 -34,-12 -20,-24 Z', '#ff8a1f', 8) + L('M22,-22 l4,16 M58,-14 l4,14 M38,22 l2,-12', '#d2600a', 6) + P('M-20,-20 C-50,-40 -48,-10 -26,-4 C-52,8 -42,26 -20,16', '#46b05a', 6), 0, -236, ressort(deguise))
      : P(`M-32,-242 C-26,${n(-226 + ouv * 44)} 26,${n(-226 + ouv * 44)} 32,-242 Z`, ouv > .15 ? '#7a1420' : '#d97706', 6) + (ouv > .3 ? O(0, -226 + ouv * 18, 13, 7, '#ff6f7d', 0) : '') + P('M-46,-244 C-26,-280 26,-280 46,-244 Q24,-232 0,-236 Q-24,-232 -46,-244 Z', '#ff9d1e', 8) + L('M-16,-258 Q-6,-264 4,-264', '#ffd08a', 6);
    const joue = O(-82, -238, 16, 10, '#ff9db0', 0) + O(82, -238, 16, 10, '#ff9db0', 0);
    const noue = (c, d) => G(P('M0,0 C10,26 4,50 14,74 L48,62 C36,42 40,20 32,-6 Z', c, 7), 34, -186, 1, 7 * Math.sin(t * 5)) + P('M-118,-206 C-60,-176 60,-176 118,-206 C130,-190 126,-170 112,-162 C56,-138 -56,-138 -112,-162 C-126,-170 -130,-190 -118,-206 Z', c, 8) + L('M-94,-172 C-50,-154 50,-154 94,-172', d, 6);
    return G(patte(-54, 0) + patte(54, Math.PI) + aileP(-1) + corps + joue + (deguise > 0 ? [-120, -84, -48].map(v => O(0, v, 9, 9, OL, 0)).join('') : '') + [-1, 1].map(oeil).join('') + (deguise > 0 ? noue('#ff5a4d', '#ffd23f') : noue(foulard, '#a9cdff')) + bec + (coiffe ? toque(-6, -360, 1.02, -9 + 3 * Math.sin(t * 4)) : '') + aileP(1)
      + (goutte ? P(`M88,${n(-372 + goutte * 70)} q24,34 0,44 q-24,-10 0,-44 Z`, '#8fdcff', 6) : ''), x, y, [s * dir / Math.sqrt(sq), s * sq], rot); };
  class Pingouin { constructor(p) { this.root = E('g', {}, p); } set(o) { this.root.innerHTML = pingouin(o); return this; } }

  // LE DIRECTEUR DU ZOO : très grand, tout maigre. pose : rage 0..1
  const BG = '#e3c28c', BGD = '#c49a5c';
  class Directeur extends Perso { constructor(p) {
    super(p, { skin: '#f6cfae', skinD: '#d99f78', shirt: BG, shirtD: BGD, pants: BG, shoe: '#7a4a2a', shoeD: '#5a3218', sole: '#2a1a14', build: .72 }, { th: 138, sh: 138, tor: 196, ua: 110, fa: 100, hr: 74 },
      q => { const f = q.f, m = Math.sin(q.t * 9) * 3 * (q.rage || 0), y = v => n(v + m), X = v => n(f + v);
        return O(-64, 6, 13, 20, '#f6cfae', 7) + O(64, 6, 13, 20, '#f6cfae', 7) + P('M-62,-30 C-62,-90 62,-90 62,-30 C68,40 44,112 0,114 C-44,112 -68,40 -62,-30 Z', q.rage ? '#ff9d86' : '#f6cfae', 8) + visage(Object.assign({}, q, { iris: '#5a7a3a', by: 84, nez: '#f6cfae', grand: .86 }))
          + P(`M${X(-12)},20 C${X(26)},14 ${X(92)},24 ${X(100)},42 C${X(98)},60 ${X(30)},60 ${X(-10)},52 Z`, q.rage ? '#ff7a62' : '#f0b48e', 7)
          + P(`M${X(0)},50 C${X(24)},40 ${X(52)},70 ${X(74)},${y(56)} C${X(92)},${y(44)} ${X(84)},${y(24)} ${X(70)},${y(32)} C${X(108)},${y(6)} ${X(118)},${y(70)} ${X(70)},${y(80)} C${X(40)},86 ${X(18)},74 ${X(0)},64 C${X(-18)},74 ${X(-40)},86 ${X(-70)},${y(80)} C${X(-118)},${y(70)} ${X(-108)},${y(6)} ${X(-70)},${y(32)} C${X(-84)},${y(24)} ${X(-92)},${y(44)} ${X(-74)},${y(56)} C${X(-52)},70 ${X(-24)},40 ${X(0)},50 Z`, '#4a2f20', 6)
          + P('M-72,-40 C-80,-122 80,-122 72,-40 Z', '#2f9e58', 8) + P(`M${X(-50)},-50 C${X(0)},-66 ${X(60)},-64 ${X(92)},-34 C${X(50)},-30 ${X(0)},-34 ${X(-50)},-34 Z`, '#1f7a40', 8) + G(B(-38, -19, 76, 36, '#fff', 6, 8) + mot('ZOO', 0, 1, 32, '#2f9e58', 0, 0, 'Anton'), f, -76, [q.dir, 1]); },
      (q, c) => { const f = q.f * .5, corps = 'M-44,20 C-58,-40 -66,-150 -46,-190 Q0,-206 46,-190 C66,-150 58,-40 44,20 Z';
        return `<clipPath id="${c}"><path d="${corps}"/></clipPath><g clip-path="url(#${c})">` + B(-90, -210, 180, 240, BG, 0) + P('M-90,-210 H-34 C-40,-120 -36,-40 -24,30 H-90 Z', BGD, 0) + P(`M${n(f - 26)},-206 L${n(f)},-150 L${n(f + 26)},-206 Z`, '#fff', 6) + L(`M${n(f)},-150 V20`, OL, 5) + B(f - 44, -128, 32, 34, BG, 5, 4) + B(f + 14, -128, 32, 34, BG, 5, 4) + B(-90, -38, 180, 26, '#7a4a2a', 6) + B(f - 15, -42, 30, 34, '#ffd23f', 6, 4) + '</g>' + P(corps, 'none', 8); });
  } }
  // filet à papillons : (x, y) = la main sur le manche
  const filet = (x, y, s = 1, r = 0) => G(P('M-88,-262 C-70,-340 40,-440 128,-430 C150,-380 110,-300 88,-262 Z', '#ffffffaa', 7) + L('M-60,-262 Q0,-340 100,-420 M-20,-262 Q40,-330 122,-420 M24,-262 Q70,-320 126,-400 M-74,-300 Q20,-300 104,-300 M-30,-350 Q40,-340 124,-350', '#8fa0c4', 5) + L('M0,110 V-240', OL, 28) + L('M0,108 V-240', '#b9793f', 14) + O(0, -262, 90, 26, 'none', 20) + `<ellipse cx="0" cy="-262" rx="90" ry="26" fill="none" stroke="#ffd23f" stroke-width="8"/>`, x, y, s, r);
  class Mamie extends Perso { constructor(p) {
    let fl = ''; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) fl += O(-84 + i * 42 + (j % 2) * 20, -150 + j * 38, 9, 9, '#ffe07a', 0) + O(-84 + i * 42 + (j % 2) * 20, -150 + j * 38, 4, 4, '#ff6b5e', 0);
    super(p, { skin: '#f7d0b4', skinD: '#dba488', shirt: '#9d6be0', shirtD: '#7647b5', pants: '#6b4aa8', shoe: '#ff8fc0', shoeD: '#d9609a', sole: '#fff', build: 1.15 }, { th: 66, sh: 64, tor: 150, ua: 80, fa: 74, hr: 80 },
      q => O(0, -112, 46, 42, '#eef0f8', 8) + L('M-26,-118 Q0,-140 26,-118 M-20,-100 Q0,-118 20,-100', '#b9c0d6', 6) + P('M-94,30 C-116,-104 116,-104 94,30 Z', '#eef0f8', 8) + P('M-78,-6 C-80,-70 80,-70 78,-6 C82,54 50,88 0,88 C-50,88 -82,54 -78,-6 Z', '#f7d0b4', 8) + P('M-84,-10 C-76,-86 -20,-84 0,-62 C20,-84 76,-86 84,-10 C56,-22 24,-36 0,-50 C-24,-36 -56,-22 -84,-10 Z', '#eef0f8', 7)
        + visage(Object.assign({}, q, { iris: '#7a5ad0', nez: '#f0a88c' })) + O(q.f - 30, 2, 34, 34, 'none', 7) + O(q.f + 32, 2, 34, 34, 'none', 7) + O(-84, 44, 9, 9, '#ffd23f', 5) + O(84, 44, 9, 9, '#ffd23f', 5), tronc('#9d6be0', '#7647b5', fl));
  } }

  // PARTIE 2 : objets et décors
  const poisson = (x, y, s = 1, r = 0, c = '#7fb4d8') => G(P('M-70,0 C-40,-44 30,-40 58,0 C30,40 -40,44 -70,0 Z', c, 8) + P('M-62,0 L-108,-34 L-98,0 L-108,34 Z', c, 8) + L('M20,-24 Q8,0 20,24 M-30,-12 q8,12 0,24 M-10,-14 q8,14 0,28', '#4d86ad', 5) + O(36, -8, 9, 9, '#fff', 5) + O(38, -8, 4, 4, OL, 0), x, y, s, r);
  const seau = (x, y, s = 1) => G(poisson(-46, -150, .9, -70) + poisson(40, -160, .95, -105, '#9ac4b0') + poisson(2, -172, .9, -88, '#8fa8e0') + P('M-104,-140 H104 L82,0 Q0,16 -82,0 Z', '#c3cedd', 9) + P('M-98,-134 H-60 L-50,2 L-78,-4 Z', '#e8eef7', 0) + L('M-104,-140 H104', OL, 12) + L('M-94,-92 Q0,-78 94,-92', '#8593a8', 6), x, y, s);
  const sac = (x, y, s = 1, r = 0) => G(billet(-60, -396, .8, -24) + billet(50, -404, .85, 18) + billet(0, -420, .85, -4) + P('M-60,-350 C-190,-290 -230,-60 -170,-14 Q0,20 170,-14 C230,-60 190,-290 60,-350 Z', '#d9a45a', 10) + P('M-64,-342 C-184,-286 -220,-64 -164,-20 L-110,-8 C-160,-90 -130,-270 -30,-342 Z', '#b57f38', 0) + P('M-70,-392 Q0,-364 70,-392 L58,-344 Q0,-326 -58,-344 Z', '#d9a45a', 9) + L('M-62,-346 Q0,-326 62,-346', '#e8343d', 16) + `<text y="-160" text-anchor="middle" dominant-baseline="central" font-family="Anton" font-size="170" fill="#7a4f16">€</text>`, x, y, s, r);
  const caisse = (x, y, s = 1, k = 0) => G(B(-150, -60, 300, 60, '#d9609a', 9, 8) + (k ? B(-140, -52 + k * 24, 280, 60, '#ffe1b8', 8, 6) + [-90, -30, 30, 90].map(a => piece(a, -26 + k * 24, .6)).join('') : '') + P('M-130,-60 L-104,-210 H104 L130,-60 Z', '#ff8fc0', 9) + B(-84, -282, 168, 78, '#7fe0b8', 9, 10) + mot('€ € €', 0, -242, 46, '#fff', 0, 9, 'Anton') + [0, 1, 2].map(j => [0, 1, 2, 3].map(i => O(-66 + i * 44, -176 + j * 38, 14, 12, ['#fff', '#ffe07a', '#7fe0b8'][j], 5)).join('')).join(''), x, y, s);
  const couronne = (x, y, s = 1, r = 0) => G(P('M-84,0 L-98,-92 L-48,-46 L0,-116 L48,-46 L98,-92 L84,0 Q0,18 -84,0 Z', '#ffc83a', 8) + L('M-74,-14 Q0,2 74,-14', '#fff3c4', 7) + O(-98, -94, 12, 12, '#ff4d79', 6) + O(0, -118, 14, 14, '#4fb3ff', 6) + O(98, -94, 12, 12, '#ff4d79', 6), x, y, s, r);
  const flocon = (x, y, s = 1, r = 0) => { let d = ''; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, u = Math.cos(a), v = Math.sin(a); d += `M0,0 L${n(u * 50)},${n(v * 50)} M${n(u * 38 - v * 16)},${n(v * 38 + u * 16)} L${n(u * 24)},${n(v * 24)} L${n(u * 38 + v * 16)},${n(v * 38 - u * 16)} `; } return G(L(d, OL, 20) + L(d, '#fff', 9), x, y, s, r); };
  const eclat = (x, y, s, r) => G(P('M-14,-46 L26,-18 L18,34 L-22,44 L-34,-4 Z', '#c9f2ff', 7) + P('M-12,-38 L-6,6 L-20,38 L-30,-4 Z', '#fff', 0), x, y, s, r);
  const table = (x, y, l = 420) => { const d = `M${x},${y} V${y + 200} M${x - 80},${y + 206} H${x + 80}`; return L(d, OL, 34) + L(d, '#fff', 18) + B(x - l / 2, y - 6, l, 36, '#7fe0b8', 9, 18); };
  const comptoir = (x, y, l = 520) => { let s = B(x, y - 250, l, 250, '#ff9fc6', 9, 10), b = ''; for (let i = 1; (i + 1) * 65 < l; i += 2) s += B(x + i * 65, y - 206, 65, 200, '#fff', 0); for (let i = 0; i < Math.floor(l / 100); i++) b += O(x + 66 + i * 98, y - 268, 44, 34, PARFUMS[i % 6][0], 7); return b + s + B(x - 16, y - 262, l + 32, 40, '#7fe0b8', 9, 12); };

  // boutique vue de dedans ; trou = [x, y, l, h] de la vitrine ou de la porte (ce qui est dehors se dessine AVANT)
  const boutique = (o = {}) => { const { trou = [110, 470, 400, 380], sol = 1180, enseigne = [800, 480] } = o, i = id('m'), [x, y, l, ht] = trou;
    let c = B(-700, sol, 2500, 1300, '#ffe9f1', 0); for (let k = -6; k < 17; k++) for (let j = 0; j < 3; j++) if ((k + j) % 2) c += B(k * 110, sol + j * 52, 110, 52, '#c9f2e0', 0);
    return `<pattern id="${i}" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#ffc4dc"/><rect width="60" height="120" fill="#c9f2e0"/></pattern><path fill-rule="evenodd" fill="url(#${i})" d="M-700,-500 H1800 V${sol} H-700 Z M${x},${y} V${y + ht} H${x + l} V${y} Z"/>` + B(x, y, l, ht, 'none', 26, 6) + `<rect x="${x}" y="${y}" width="${l}" height="${ht}" rx="6" fill="none" stroke="#fff" stroke-width="12"/>` + c + L(`M-700,${sol} H1800`, OL, 8)
      + (enseigne ? G(B(-190, -62, 380, 124, '#ff5c9a', 9, 24) + mot('CHEZ GUS', 0, 4, 82, '#fff', 0, 13), enseigne[0], enseigne[1]) : ''); };
  // façade de la boutique, (x, y) = milieu du bas, 960 px de haut avec la glace du toit
  const facade = (x, y, s = [1, 1]) => { let a = ''; for (let k = 0; k < 8; k++) a += P(`M${-320 + k * 80},-430 h80 v90 a40,34 0 0 1 -80,0 Z`, k % 2 ? '#fff' : '#ff8fc0', 8);
    return G(G(glace(0, 0, 1.5, 0, 0, true), 0, -790) + B(-290, -640, 580, 640, '#ffc4dc', 10) + B(-285, -635, 80, 630, '#ff9fc6', 0) + B(-240, -300, 290, 210, '#c4f1ff', 9, 8) + [0, 1, 2].map(i => glace(-170 + i * 75, -190, .62, 0, i, true)).join('') + B(90, -310, 150, 305, '#7fe0b8', 9, 8) + B(112, -284, 106, 130, '#e4fbff', 7, 6) + O(116, -120, 9, 9, '#ffd23f', 5) + a + B(-260, -590, 520, 130, '#ff5c9a', 10, 26) + mot('CHEZ GUS', 0, -522, 108, '#fff', 0, 16), x, y, s); };
  const parasol = (x, y, s, c) => G(L('M0,0 V-300', OL, 20) + L('M0,0 V-300', '#fff', 9) + P('M-150,-260 C-130,-390 130,-390 150,-260 Q112,-240 75,-260 Q38,-240 0,-260 Q-38,-240 -75,-260 Q-112,-240 -150,-260 Z', c, 8) + P('M-75,-260 C-66,-350 -20,-356 0,-358 C20,-356 66,-350 75,-260 Q38,-240 0,-260 Q-38,-240 -75,-260 Z', '#fff', 7), x, y, s);
  const plage = () => B(-700, -500, 2500, 1300, '#6fd2ff', 0) + O(840, 470, 60, 60, '#ffe14a', 8) + nuage(300, 470, 60, '#fff', 0) + B(-700, 620, 2500, 130, '#2f9fe0', 7) + L('M60,660 q30,-14 60,0 t60,0 M500,690 q30,-14 60,0 t60,0 M760,656 q30,-14 60,0 t60,0', '#fff', 6) + B(-700, 744, 2500, 700, '#ffe0a0', 7) + parasol(200, 830, .9, '#ff6b5e') + parasol(560, 800, .75, '#9d6be0') + parasol(900, 840, .95, '#35b89a');
  const murZoo = (y = 860, sol = 1180) => { let s = B(-700, y, 2500, sol - y, '#b9896a', 9); for (let j = 0; (j + 1) * 54 < sol - y - 20; j++) for (let i = -6; i < 16; i++) if (h(i * 3 + j * 7) > .4) s += B(i * 118 + (j % 2) * 59, y + 34 + j * 54, 96, 38, h(i + j) > .5 ? '#a37456' : '#cb9b7b', 0, 6); return s + B(-700, y - 22, 2500, 44, '#e0b492', 9); };
  const nuitZoo = () => { let s = B(-700, -500, 2500, 1700, '#1c2a6e', 0) + halo(760, 520, 420, '#fff3b8', .5) + O(760, 520, 130, 130, '#fff3b8', 8) + O(720, 490, 20, 18, '#e8d68c', 0) + O(800, 560, 28, 24, '#e8d68c', 0); for (let i = 0; i < 26; i++) s += etincelle(-300 + h(i) * 1700, 180 + h(i + 50) * 560, 8 + h(i + 9) * 9, '#fff'); return s + P('M-700,1180 V760 Q-520,560 -340,760 Q-200,620 -40,780 Q120,600 260,790 Q420,680 560,820 Q800,700 960,800 Q1200,620 1800,780 V1180 Z', '#16205a', 0); };
  const panneauZoo = (x, y, s = 1) => G(L('M-130,0 V-190 M130,-190 V0', OL, 24) + L('M-130,0 V-190 M130,-190 V0', '#7a4a2a', 11) + B(-180, -290, 360, 130, '#2f9e58', 10, 18) + mot('ZOO', 0, -222, 112, '#fff', 0, 16), x, y, s);
  const jourZoo = (sol = 1180) => B(-700, -500, 2500, 1700, '#8fe0ff', 0) + O(160, 440, 84, 84, '#ffe14a', 8) + nuage(480, 420, 80, '#fff', 0) + nuage(900, 480, 100, '#fff', 0) + P(`M-700,${sol} V800 Q-300,640 100,790 Q500,640 900,780 Q1300,640 1800,800 V${sol} Z`, '#7fce6a', 8);
  const banquise = (sol = 1180) => jourZoo(sol) + P(`M-700,${sol + 10} V960 L-420,820 L-240,930 L-60,760 L120,940 L330,840 L520,960 L760,780 L930,930 L1120,800 L1800,960 V${sol + 10} Z`, '#e8f8ff', 9) + P('M-54,774 L-20,930 L116,934 Z M764,792 L800,940 L920,926 Z M1120,812 L1160,940 L1300,860 Z', '#bfe4f7', 0) + B(-700, sol, 2500, 1300, '#d6f1fc', 0) + L(`M-700,${sol} H1800`, OL, 8);
  const bureau = () => { let s = B(-700, -500, 2500, 1700, '#8fbf8a', 0); for (let i = -7; i < 19; i++) s += B(i * 100, -500, 12, 1700, '#7dae78', 0); s += B(-700, 1010, 2500, 170, '#8a5a34', 8) + B(-700, 1180, 2500, 1300, '#d9b184', 0) + L('M-700,1180 H1800', OL, 8);
    return s + B(130, 400, 420, 330, '#ffe9b0', 12, 6) + P('M170,690 Q230,560 300,600 Q360,500 420,560 Q480,520 510,690 Z', '#7fce6a', 6) + O(430, 650, 40, 20, '#4fb3ff', 6) + L('M200,664 Q290,610 370,676', '#ff6b5e', 7, 'stroke-dasharray="14 14"') + G(B(-90, -28, 180, 56, '#2f9e58', 7, 10) + mot('MON ZOO', 0, 2, 42, '#fff', 0, 7), 340, 446); };
  const interieurFrigo = () => { let s = B(-700, -500, 2500, 1750, '#c4ecff', 0); for (let i = 0; i < 9; i++) s += L(`M${-240 + i * 200},300 V1180`, '#aadcf5', 9); s += B(-700, 640, 2500, 22, '#fff', 7) + B(-700, 1180, 2500, 1300, '#a6d8f0', 0) + L('M-700,1180 H1800', OL, 8);
    for (let i = 0; i < 6; i++) s += O(90 + i * 70, 606, 28, 36, i % 2 ? '#fff' : '#ffe3c4', 7); s += B(620, 520, 92, 120, '#ff9f5a', 8, 10) + mot('LAIT', 666, 582, 34, '#fff', 0, 7) + B(740, 560, 120, 80, '#ffe07a', 8, 6) + O(772, 590, 9, 9, '#e0b030', 0) + O(824, 612, 12, 12, '#e0b030', 0);
    let g = 'M-700,-500 H1800 V380 '; for (let i = 0; i < 26; i++) g += `L${1750 - i * 98},${n(400 + h(i + 4) * 90)} L${1702 - i * 98},380 `; return s + P(g + 'Z', '#fff', 8); };
  const girafe = (x, y, s, t, dir = 1) => { const l = 16 * Math.sin(t * 7), c = '#ffc64a', T1 = '#c47a28'; let p = ''; for (let i = 0; i < 9; i++) p += O((i % 2 ? 24 : -22) - i * 1.5, -90 - i * 62, 17, 23, T1, 0);
    return G(P('M-90,60 C-80,-200 -70,-420 -60,-640 L46,-640 C50,-420 70,-200 100,60 Z', c, 9) + p + G(L('M-14,-70 V-120 M34,-70 V-120', OL, 22) + L('M-14,-70 V-116 M34,-70 V-116', c, 9) + O(-14, -122, 14, 14, T1, 6) + O(34, -122, 14, 14, T1, 6) + P('M-60,-60 L-116,-84 L-70,-26 Z', c, 8) + P(`M130,26 Q${n(176 + l)},${n(40 + l)} ${n(212 + l)},${n(4 - l)} Q${n(180 + l)},${n(70 + l)} 116,46 Z`, '#ff6f7d', 7) + P('M-66,-40 C-60,-92 60,-94 74,-48 C130,-44 176,-22 172,14 C166,50 90,54 40,50 C-30,50 -74,20 -66,-40 Z', c, 9) + P('M98,-30 C146,-26 170,-10 165,14 C160,40 118,46 94,42 C84,18 86,-8 98,-30 Z', '#ffe3ae', 0) + O(146, -8, 5, 7, OL, 0) + O(24, -38, 21, 24, '#fff', 7) + O(32, -36, 10, 12, OL, 0) + O(36, -41, 4, 4, '#fff', 0), -4, -650, 1, 5 * Math.sin(t * 7)), x, y, [s * dir, s]); };
  const montagne = (x, y, l, ht, nb = 90) => { let s = P(`M${x - l},${y + 700} V${y} Q${x - l * .5},${y - ht * .4} ${x - l * .16},${y - ht} Q${x},${y - ht * 1.08} ${x + l * .16},${y - ht} Q${x + l * .5},${y - ht * .4} ${x + l},${y} V${y + 700} Z`, '#ffb92e', 10); for (let i = 0; i < nb; i++) { const u = h(i + 3) * 2 - 1, haut = ht * Math.pow(1 - Math.abs(u), 1.25); s += piece(x + u * l * .92, y - haut * .9 * Math.sqrt(h(i * 7 + 1)) + 40, .85 + h(i) * .4, h(i + 8) * 90 - 45, .55 + h(i + 2) * .45); } return s; };

  // bout de l'aile du canard, pour lui mettre un objet « en main » (cote 1 = celle de droite, -1 = l'autre)
  const aile = (x, y, s, dir, a, cote = 1) => { const r = a * Math.PI / 180; return [x + s * dir * cote * (104 + 132 * Math.sin(r)), y + s * (-206 + 132 * Math.cos(r))]; };
  window.C = { OL, E, n, cl, lerp, out, io, ressort, h, P, L, O, B, G, mot, boum, rayons, halo, glace, billet, piece, casserole, passoire, louche, prise, papier, coeur, fraise, etincelle, nuage, Frigo, douze, Gus, Maire, Passant, Perso, bonnet, doudou, vaisselle, cuisine, rue, brocante, lune, aile, HAUTS, PEAUX,
    toque, cuillere, pingouin, Pingouin, Directeur, Mamie, filet, poisson, seau, sac, caisse, couronne, flocon, eclat, table, comptoir, boutique, facade, parasol, plage, murZoo, nuitZoo, panneauZoo, jourZoo, banquise, bureau, interieurFrigo, girafe, montagne };
})();

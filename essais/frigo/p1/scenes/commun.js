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
      + (q.noeud ? G(P('M0,0 L-50,-27 L-50,27 Z M0,0 L50,-27 L50,27 Z', '#ffc83a', 7) + O(0, 0, 14, 15, '#ffe07a', 7) + L('M-40,-10 L-22,-2 M40,-10 L22,-2', '#fff3c4', 5), f, -128, 1) : ''); };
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

  // bout de l'aile du canard, pour lui mettre un objet « en main » (cote 1 = celle de droite, -1 = l'autre)
  const aile = (x, y, s, dir, a, cote = 1) => { const r = a * Math.PI / 180; return [x + s * dir * cote * (104 + 132 * Math.sin(r)), y + s * (-206 + 132 * Math.cos(r))]; };
  window.C = { OL, E, n, cl, lerp, out, io, ressort, h, P, L, O, B, G, mot, boum, rayons, halo, glace, billet, piece, casserole, passoire, louche, prise, papier, coeur, fraise, etincelle, nuage, Frigo, douze, Gus, Maire, Passant, Perso, bonnet, doudou, vaisselle, cuisine, rue, brocante, lune, aile, HAUTS, PEAUX };
})();

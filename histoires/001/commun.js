// Personnages, animaux, accessoires et décors communs aux deux parties. Usage : const C = Commun(Short);
window.Commun = S => {
  const { E, T, ups, clamp, eio, eout, prog } = S;
  const OL = '#17111b', R = Math.PI / 180, n1 = x => Math.round(x * 10) / 10;
  const lerp = (a, b, k) => a + (b - a) * k;
  const sin = Math.sin, cos = Math.cos;

  // ------------------------------------------------------------------ traits de base
  const G = (g, a = {}) => E('g', a, g);
  const pa = (g, d, fill = 'none', sw = 6, a = {}) => E('path', Object.assign({ d, fill, stroke: sw ? OL : 'none', 'stroke-width': sw, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, a), g);
  const li = (g, d, col = OL, sw = 6, a = {}) => E('path', Object.assign({ d, fill: 'none', stroke: col, 'stroke-width': sw, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, a), g);
  const el = (g, cx, cy, rx, ry, fill, sw = 6, a = {}) => E('ellipse', Object.assign({ cx, cy, rx, ry, fill, stroke: sw ? OL : 'none', 'stroke-width': sw }, a), g);
  const re = (g, x, y, width, height, fill, sw = 6, rx = 0, a = {}) => E('rect', Object.assign({ x, y, width, height, rx, fill, stroke: sw ? OL : 'none', 'stroke-width': sw, 'stroke-linejoin': 'round' }, a), g);
  const tx = (g, txt, x, y, size, fill = '#fff', a = {}) => { const e = E('text', Object.assign({ x, y, 'text-anchor': 'middle', 'font-family': 'Bangers', 'font-size': size, fill, stroke: OL, 'stroke-width': size * .11, 'paint-order': 'stroke fill', 'stroke-linejoin': 'round' }, a), g); e.textContent = txt; return e; };
  const tf = (e, x, y, sx = 1, sy = sx, r = 0) => e.setAttribute('transform', `translate(${n1(x)},${n1(y)}) rotate(${n1(r)}) scale(${sx.toFixed(4)},${sy.toFixed(4)})`);
  const vis = (e, on) => { e.style.display = on ? '' : 'none'; };
  let uid = 0;
  const clip = (svg, d) => { const id = 'cl' + (++uid), c = E('clipPath', { id }, svg.defs); E('path', { d }, c); return `url(#${id})`; };
  const lin = (svg, ...cols) => FX.lin(svg, cols.map((c, i) => Array.isArray(c) ? c : [i / (cols.length - 1), c]));
  const hexmix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k))).toString(16).padStart(2, '0')).join('');

  // ------------------------------------------------------------------ temps
  const p01 = (t, a, b) => clamp((t - T(a)) / (T(b) - T(a)));
  const so = (t, a, d = .3) => eout(clamp((t - T(a)) / d));                 // sortie rapide à partir de a
  const si = (t, a, d = .3) => eio(clamp((t - T(a)) / d));
  const chute = (t, a, d = .4) => { const k = clamp((t - T(a)) / d); return k < .72 ? (k / .72) ** 2 : 1 - .14 * sin((k - .72) / .28 * Math.PI); };
  const mel = (a, b, k) => { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) { const u = a[q] ?? ST[q], v = b[q] ?? ST[q]; o[q] = typeof (u ?? v) === 'number' ? lerp(u ?? 0, v ?? 0, k) : (k < .5 ? u : v) ?? u ?? v; } return o; };

  // Un plan : un groupe visible entre a et b, avec sa caméra. cam = [[k, cx, cy, zoom, rot], …]
  function plan(sc, a, b, cam, build) {
    const A = T(a), B = T(b), root = G(sc.svg), W = G(root), top = G(root), upd = [];
    build({ W, top, svg: sc.svg, A, B, on: f => upd.push(f) });
    ups.push(t => {
      const on = t >= A && t < B; vis(root, on); if (!on) return;
      const k = (t - A) / (B - A); let i = 0;
      while (i < cam.length - 2 && k > cam[i + 1][0]) i++;
      const c0 = cam[i], c1 = cam[Math.min(i + 1, cam.length - 1)], q = c1[0] > c0[0] ? eio(clamp((k - c0[0]) / (c1[0] - c0[0]))) : 0;
      const [cx, cy, z, r] = [1, 2, 3, 4].map(j => lerp(c0[j] ?? (j === 3 ? 1 : 0), c1[j] ?? (j === 3 ? 1 : 0), q));
      W.setAttribute('transform', `translate(540,800) rotate(${(r + sin(t * .9) * .25).toFixed(2)}) scale(${(z * (1.015 + .008 * sin(t * 1.1))).toFixed(4)}) translate(${n1(-cx + sin(t * .8) * 4)},${n1(-cy + cos(t * .7) * 3)})`);
      upd.forEach(f => f(t, k, t - A));
    });
  }

  // Mot de bruitage : étoile + lettres, en coordonnées d'écran
  function mot(c, txt, x, y, rot, a, b, fill = '#ffd23f', size = 130, etoile = true) {
    const hw = txt.length * size * .235, A = T(a), B = Math.min(T(b), c.B);
    const large = etoile ? (hw + size * .42) * 1.1 : hw; x = large > 445 ? 510 : clamp(x, 65 + large, 960 - large);
    const g = G(c.top), rd = FX.rnd(Math.round(x * 3 + y + size));
    if (etoile) {
      let d = ''; const n = 13, w = hw + size * .42, h = size * .92;
      for (let i = 0; i < n * 2; i++) { const an = i / n * Math.PI, q = i % 2 ? .78 : .98 + rd() * .14; d += (i ? 'L' : 'M') + n1(cos(an) * w * q) + ',' + n1(sin(an) * h * q); }
      pa(g, d + 'Z', OL, 0, { transform: 'translate(12,14)' });
      pa(g, d + 'Z', fill, 9);
    }
    tx(g, txt, 0, size * .34, size, etoile ? '#fff' : fill);
    c.on(t => {
      const on = t >= A && t < B; vis(g, on); if (!on) return;
      const k = clamp((t - A) / .28), z = k < 1 ? .3 + .7 * k + sin(k * Math.PI) * .4 : 1 + .025 * sin((t - A) * 9);
      tf(g, x, y, z, z, rot + sin((t - A) * 13) * 1.6 * Math.max(.3, 1 - (t - A)));
    });
    return g;
  }

  // ------------------------------------------------------------------ visages
  const EXPR = {
    neutre: { o: 1, ir: 1, bi: 0, bo: 0, m: 'plat' }, gene: { o: 1.05, ir: .9, bi: -8, bo: 2, m: 'gene' },
    content: { o: 1, ir: 1.08, bi: -5, bo: -3, m: 'sourire' }, rire: { o: 0, arc: 1, bi: -6, bo: -4, m: 'grand' }, ravi: { o: 1.15, ir: 1.1, bi: -8, bo: -6, m: 'grand' },
    choc: { o: 1.38, ir: .62, bi: -14, bo: -11, m: 'o' }, stupeur: { o: 1.45, ir: .52, bi: -16, bo: -13, m: 'machoire' }, peur: { o: 1.28, ir: .6, bi: -13, bo: 1, m: 'vague' },
    triste: { o: .85, ir: 1.08, bi: -10, bo: 4, m: 'triste' }, vexe: { o: .62, ir: .95, bi: 8, bo: -3, m: 'moue' }, decide: { o: .85, ir: .95, bi: 7, bo: -4, m: 'plat' },
    froid: { o: .55, ir: .8, bi: 7, bo: -7, m: 'plat' }, menace: { o: .68, ir: .62, bi: 12, bo: -9, m: 'dents' }, faux: { o: .6, ir: .85, bi: 3, bo: -8, m: 'rictus' },
    effort: { o: .5, ir: .85, bi: 9, bo: -4, m: 'dents' }, dort: { o: 0, bi: -2, bo: 3, m: 'ronfle' }, cri: { o: 1.2, ir: .62, bi: 9, bo: -8, m: 'cri' }, terreur: { o: 1.45, ir: .45, bi: -16, bo: -4, m: 'cri' },
    doute: { o: 1, ir: .95, bi: 2, bo: 1, asy: 15, m: 'moue' }, inquiet: { o: .95, ir: .85, bi: 6, bo: -3, asy: 13, m: 'plat' },
  };
  function bouche(kind, x, y, op) {
    const M = (a, b) => `${n1(x + a)},${n1(y + b)}`, noir = '#3a0d14';
    switch (kind) {
      case 'sourire': return [`M${M(-18, -4)} Q${M(0, 14)} ${M(18, -5)}`, 'none'];
      case 'grand': return [`M${M(-23, -7)} Q${M(0, -1)} ${M(23, -8)} Q${M(17, 21)} ${M(0, 22)} Q${M(-17, 21)} ${M(-23, -7)}Z`, noir, `M${M(-20, -5)} Q${M(0, 1)} ${M(20, -6)} L${M(17, 3)} Q${M(0, 7)} ${M(-17, 3)}Z`, `M${M(-10, 17)} Q${M(0, 8)} ${M(10, 17)} Q${M(0, 22)} ${M(-10, 17)}Z`];
      case 'gene': return [`M${M(-21, -2)} Q${M(-2, 3)} ${M(22, -9)} L${M(18, 5)} Q${M(0, 14)} ${M(-18, 9)}Z`, '#fbf8f1', '', '', `M${M(-10, 1)} V${n1(y + 10)} M${M(0, 0)} V${n1(y + 11)} M${M(10, -3)} V${n1(y + 8)}`];
      case 'triste': return [`M${M(-14, 7)} Q${M(0, -7)} ${M(14, 7)}`, 'none'];
      case 'o': return [`M${M(-10, 3)} a10,13 0 1,0 20,0 a10,13 0 1,0 -20,0Z`, noir];
      case 'vague': return [`M${M(-19, 3)} q5,-9 9.5,0 t9.5,0 t9.5,0 t9.5,0`, 'none'];
      case 'moue': return [`M${M(-6, 5)} Q${M(5, -5)} ${M(16, 3)}`, 'none'];
      case 'dents': return [`M${M(-20, -5)} Q${M(0, -9)} ${M(20, -7)} L${M(18, 9)} Q${M(0, 5)} ${M(-18, 9)}Z`, '#fbf8f1', '', '', `M${M(-10, -6)} V${n1(y + 7)} M${M(0, -7)} V${n1(y + 6)} M${M(10, -7)} V${n1(y + 7)} M${M(-18, 1)} H${n1(x + 18)}`];
      case 'rictus': return [`M${M(-16, 2)} Q${M(6, 11)} ${M(22, -10)} M${M(18, -13)} Q${M(24, -11)} ${M(25, -5)}`, 'none'];
      case 'machoire': { const h = 12 + op * 34; return [`M${M(-17, -7)} Q${M(0, -11)} ${M(17, -7)} L${M(18, h)} Q${M(0, h + 13)} ${M(-18, h)}Z`, noir, `M${M(-15, -7)} Q${M(0, -10)} ${M(15, -7)} L${M(14, 0)} Q${M(0, -3)} ${M(-14, 0)}Z`, `M${M(-12, h + 3)} Q${M(0, h - 12)} ${M(12, h + 3)} Q${M(0, h + 10)} ${M(-12, h + 3)}Z`]; }
      case 'ronfle': { const r = 7 + op * 7; return [`M${M(-r, 3)} a${n1(r)},${n1(r * 1.1)} 0 1,0 ${n1(2 * r)},0 a${n1(r)},${n1(r * 1.1)} 0 1,0 ${n1(-2 * r)},0Z`, noir]; }
      case 'cri': { const h = 15 + op * 10; return [`M${M(-21, -9)} Q${M(0, -14)} ${M(21, -9)} Q${M(22, h)} ${M(0, h + 4)} Q${M(-22, h)} ${M(-21, -9)}Z`, noir, `M${M(-18, -9)} Q${M(0, -13)} ${M(18, -9)} L${M(16, -2)} Q${M(0, -5)} ${M(-16, -2)}Z`, `M${M(-11, h - 2)} Q${M(0, h - 13)} ${M(11, h - 2)} Q${M(0, h + 4)} ${M(-11, h - 2)}Z`]; }
      case 'parle': { const h = 2 + op * 15; return [`M${M(-15, -3)} Q${M(0, -6)} ${M(15, -4)} Q${M(11, h)} ${M(0, h + 1)} Q${M(-11, h)} ${M(-15, -3)}Z`, noir, op > .3 ? `M${M(-12, -3)} Q${M(0, -5)} ${M(12, -4)} L${M(10, 1)} L${M(-10, 1)}Z` : '']; }
      default: return [`M${M(-13, 0)} Q${M(0, 2)} ${M(13, -1)}`, 'none'];
    }
  }

  // ------------------------------------------------------------------ allures
  const boucles = (g, dos) => {
    const L = [[-50, -14, 17], [-52, -38, 19], [-38, -60, 21], [-14, -72, 22], [14, -73, 22], [38, -60, 21], [51, -36, 18], [-26, -54, 15], [-6, -58, 14], [14, -57, 15], [32, -50, 14], [-66, -52, 11], [30, -86, 11], [62, -60, 9]];
    if (dos) L.push([-36, -26, 24], [0, -34, 28], [36, -26, 24], [-34, 4, 22], [0, 0, 28], [34, 4, 22], [-20, 28, 20], [20, 28, 20], [0, 34, 18]);
    L.forEach(([x, y, r]) => el(g, x, y, r + 4, r + 4, OL, 0));
    L.forEach(([x, y, r]) => el(g, x, y, r, r, '#33231d', 0));
    li(g, L.map(([x, y, r]) => `M${x - r * .45},${y + r * .1} a${n1(r * .5)},${n1(r * .5)} 0 1,1 ${n1(r * .8)},${n1(-r * .1)}`).join(' '), '#6b4c3d', 3.5);
  };
  const LOOKS = {
    yanis: () => ({
      toon: { skin: '#bd8250', skinD: '#935c34', top: 'tee', shirt: '#f47b20', shirtD: '#c85a10', trim: '#ffb066', num: null, legs: 'pants', pants: '#2f66b8', shoe: '#f7f4ec', shoeD: '#cfc8b8', sole: '#8a8378', hair: '#33231d', hairStyle: 'bald', beard: true, build: 1.28, scale: 1.05 },
      iris: '#7a4420', sourcil: 9, gros: 1.14,
      coif: (g, o) => boucles(g, o.dos),
      torse: (g, o) => {
        if (o.dos) { pa(g, 'M-60,-70 L60,-70 L74,8 L-74,8Z', '#2f66b8', 6); li(g, 'M-46,-70 L46,-176 M46,-70 L-46,-176', OL, 26); li(g, 'M-46,-70 L46,-176 M46,-70 L-46,-176', '#2f66b8', 15); return; }
        li(g, 'M-46,-112 L-58,-176 M46,-112 L58,-176', OL, 27); li(g, 'M-46,-112 L-58,-176 M46,-112 L58,-176', '#2f66b8', 16);
        pa(g, 'M-56,-122 L56,-122 Q58,-60 78,-40 L76,10 L-76,10 L-78,-40 Q-58,-60 -56,-122Z', '#2f66b8', 6);
        pa(g, 'M-30,-92 H30 V-52 Q0,-38 -30,-52Z', '#3b78d0', 5); li(g, 'M-24,-84 H24', '#9cc3f5', 3, { 'stroke-dasharray': '6 6' });
        el(g, -45, -110, 8, 8, '#ffd23f', 4); el(g, 45, -110, 8, 8, '#ffd23f', 4);
      },
      hanche: g => { pa(g, 'M-14,0 L-18,34 Q-24,40 -20,56 L-12,74 L-4,58 L0,78 L8,60 L14,72 L18,40 L14,0Z', '#a5682f', 5); li(g, 'M-15,14 H15', '#6d3f17', 5); }, orteil: true,
    }),
    anselme: o => ({
      toon: { skin: o.jeune ? '#ecc3a0' : '#f1d0b5', skinD: '#c99a7c', top: 'shirt', shirt: o.jeune ? '#e9e2d0' : '#98a1ad', shirtD: o.jeune ? '#c9bfa8' : '#767f8c', num: null, legs: 'pants', pants: '#4c5362', shoe: '#5b4030', shoeD: '#3e2a1f', sole: '#2a2230', hairStyle: 'bald', build: .92, scale: .86 },
      iris: '#4b86a8', sourcil: 7, coulSourcil: o.jeune ? '#4a2e1c' : '#cfd0d6', gros: 1, jupe: o.jeune ? null : ['#98a1ad', .82], echarpe: true, lunettes: true,
      moust: o.jeune ? '#5a3822' : '#fbfaf6', rides: !o.jeune,
      coif: (g, o2) => {
        const c = o.jeune ? '#5a3822' : '#fbfaf6';
        for (const s of [-1, 1]) pa(g, `M${s * 44},-30 q${s * 20},-16 ${s * 22},2 q${s * 18},2 ${s * 8},16 q${s * 12},12 ${s * -4},20 q${s * -4},14 ${s * -20},4 Z`, c, 5);
        if (o2.dos) pa(g, 'M-50,-2 Q-48,30 -30,40 Q0,52 30,40 Q48,30 50,-2 Q30,16 0,16 Q-30,16 -50,-2Z', c, 5);
        else if (o.jeune) pa(g, 'M-50,-16 Q-46,-66 0,-66 Q48,-66 50,-18 Q30,-44 0,-42 Q-30,-44 -50,-16Z', c, 5);
      },
      torse: (g, o2) => { if (o2.dos) { li(g, 'M0,-150 V6', '#767f8c', 5); return; } if (o.jeune) { pa(g, 'M-40,-130 L40,-130 L58,10 L-58,10Z', '#8a5527', 6); return; } li(g, 'M0,-150 V6', '#5f6774', 4); for (const y of [-120, -80, -40]) el(g, 9, y, 5, 5, '#4a515e', 0); pa(g, 'M22,-120 h26 v26 h-26Z', '#a9b2bd', 4); },
      hanche: o.jeune ? null : g => { pa(g, 'M-26,6 H24 V48 Q0,58 -26,48Z', '#a9b2bd', 5); },
    }),
    corvane: o => ({
      toon: { skin: '#f0dcc2', skinD: '#cdb091', top: 'suit', shirt: '#56307c', shirtD: '#3c1f5a', tie: '#17111b', num: null, legs: 'pants', pants: '#472668', shoe: '#231a2b', shoeD: '#120c17', sole: '#0b070e', sock: '#17111b', hairStyle: 'bald', build: .86, scale: 1.2 },
      iris: '#8fae9a', sourcil: 11, pointu: true, anguleux: true, gros: .92, jupe: ['#56307c', .34], bague: true,
      coif: (g, o2) => {
        const c = o.jeune ? '#241b26' : '#a9abb6', d = o.jeune ? '#4b3c4e' : '#7d7f8c';
        if (o2.dos) { pa(g, 'M-51,20 C-56,-70 56,-70 51,20 Q46,50 0,48 Q-46,50 -51,20Z', c, 6); li(g, 'M-30,-44 Q-34,0 -26,40 M-10,-52 Q-12,0 -8,42 M10,-52 Q12,0 8,42 M30,-44 Q34,0 26,40', d, 4); return; }
        pa(g, 'M-49,2 C-66,-78 40,-92 50,-26 Q40,-46 20,-46 L8,-32 L-6,-46 Q-30,-44 -38,-22 L-40,4Z', c, 6); li(g, 'M-42,-24 Q-34,-58 4,-62 M-28,-34 Q-14,-54 26,-58 M-50,-20 Q-48,-50 -26,-64', d, 4);
      },
      torse: (g, o2) => { if (o2.dos) { li(g, 'M0,-150 V4', '#3c1f5a', 5); return; } pa(g, 'M-24,-184 L-46,-150 L-34,-138 L-6,-62 L-2,-80 Z', '#6a3f96', 5); pa(g, 'M24,-184 L46,-150 L34,-138 L6,-62 L2,-80 Z', '#6a3f96', 5); el(g, 4, -40, 6, 6, '#17111b', 0); },
    }),
    priseur: (o, svg) => {
      const id = 'car' + (++uid), p = E('pattern', { id, width: 34, height: 34, patternUnits: 'userSpaceOnUse' }, svg.defs);
      re(p, 0, 0, 34, 34, '#dcc293', 0); re(p, 0, 0, 34, 8, '#a97f45', 0, 0, { opacity: .65 }); re(p, 0, 0, 8, 34, '#a97f45', 0, 0, { opacity: .65 });
      return {
        toon: { skin: '#f3bd98', skinD: '#d48f6c', top: 'suit', shirt: `url(#${id})`, shirtD: '#a97f45', num: null, legs: 'pants', pants: '#6d4a2c', shoe: '#4a2e1c', shoeD: '#2f1c10', sole: '#1c100a', hairStyle: 'bald', build: 1.32, scale: .95 },
        iris: '#4b7a3a', sourcil: 8, coulSourcil: '#6d4a2c', gros: 1.02, joues: '#ef5a4c', rond: true,
        coif: g => { pa(g, 'M-50,0 Q-66,-30 -46,-44 Q-44,-20 -40,2Z', '#7d5532', 5); pa(g, 'M50,0 Q64,-30 46,-44 Q44,-20 42,2Z', '#7d5532', 5); li(g, 'M-42,-38 Q0,-70 40,-40 M-44,-30 Q0,-58 36,-46', OL, 9); li(g, 'M-42,-38 Q0,-70 40,-40 M-44,-30 Q0,-58 36,-46', '#7d5532', 4.5); },
        torse: g => { el(g, 0, -66, 104, 86, `url(#${id})`, 6); pa(g, 'M-26,-176 L0,-60 L26,-176Z', '#fbf3e4', 5); li(g, 'M0,-60 V14', OL, 5); el(g, 10, -40, 7, 7, '#6d4a2c', 3); el(g, 10, -8, 7, 7, '#6d4a2c', 3); },
        noeud: true,
      };
    },
    fouilleur: () => ({
      toon: { skin: '#3d3550', skinD: '#2c2540', top: 'shirt', shirt: '#241f30', shirtD: '#15111d', num: null, legs: 'pants', pants: '#1d1827', shoe: '#15111d', shoeD: '#0b0910', sole: '#0b0910', hairStyle: 'bald', build: 1.12 },
      iris: '#17111b', sourcil: 0, gros: .95, jupe: ['#241f30', .95], ombre: true,
      coif: g => { pa(g, 'M-55,-10 C-60,-84 60,-84 55,-10 Q0,-26 -55,-10Z', '#2e2840', 6); pa(g, 'M-58,-24 Q0,-42 58,-24 L58,-2 Q0,-20 -58,-2Z', '#453c5e', 6); li(g, 'M-36,-28 v18 M-14,-33 v18 M10,-33 v18 M34,-28 v18', '#2e2840', 4); },
      torse: g => { pa(g, 'M-34,-190 Q0,-158 34,-190 L46,-150 Q0,-126 -46,-150Z', '#352e48', 5); li(g, 'M0,-140 V6', '#4a4262', 4); },
    }),
    badaud: o => ({
      toon: { skin: o.peau || '#e3b48c', skinD: o.peauD || '#b98560', top: 'tee', shirt: o.haut || '#3a8a7a', shirtD: o.hautD || '#2a6a5c', trim: '#fff', num: null, legs: 'pants', pants: '#3b3448', hairStyle: 'bald', build: o.large || 1 },
      iris: '#4a3020', sourcil: 7, gros: 1,
      coif: g => {
        const c = o.cheveux || '#5a3822';
        if (o.coupe === 'long') { pa(g, 'M-46,-20 C-66,-90 66,-90 48,-20 Q62,30 52,54 Q40,40 44,-14 Q20,-44 -10,-44 Q-40,-40 -42,-10 Q-40,40 -52,54 Q-64,30 -46,-20Z', c, 6); }
        else if (o.coupe === 'chignon') { el(g, 0, -76, 24, 22, c, 6); pa(g, 'M-51,-4 C-58,-76 58,-76 51,-4 Q40,-42 0,-42 Q-40,-42 -51,-4Z', c, 6); }
        else if (o.coupe === 'chapeau') { pa(g, 'M-40,-38 Q-38,-96 0,-90 Q38,-96 40,-38Z', c, 6); pa(g, 'M-76,-34 Q0,-56 76,-34 Q0,-18 -76,-34Z', c, 6); li(g, 'M-38,-46 Q0,-58 38,-46', '#e8343d', 9); }
        else pa(g, 'M-51,-4 C-62,-78 60,-82 51,-6 Q42,-36 14,-38 Q-20,-36 -34,-44 Q-46,-26 -51,-4Z', c, 6);
      }, torse: () => {},
    }),
    // --- partie 2
    yanisFin: () => { const L = LOOKS.yanis({}); return Object.assign({}, L, {
      toon: Object.assign({}, L.toon, { top: 'shirt', shirt: '#22306b', shirtD: '#151e48', pants: '#4a5570', shoe: '#ffffff', shoeD: '#ffb066', sole: '#e8343d' }), veste: true, orteil: false, hanche: null,
      torse: (g, o) => { if (o.dos) { li(g, 'M0,-150 V6', '#151e48', 5); return; } pa(g, 'M-34,-186 Q0,-150 34,-186 L40,10 L-40,10Z', '#f47b20', 5); li(g, 'M-28,-182 Q0,-148 28,-182', '#ffb066', 6); for (const s of [-1, 1]) pa(g, `M${s * 34},-190 L${s * 66},-150 L${s * 50},-136 L${s * 58},-122 L${s * 36},-50 L${s * 30},-120Z`, '#33458f', 5); },
    }); },
    avocate: () => ({
      toon: { skin: '#7d4c31', skinD: '#5a3220', top: 'shirt', shirt: '#332b42', shirtD: '#1f1929', num: null, legs: 'pants', pants: '#1f1929', shoe: '#3a2f4a', shoeD: '#1f1929', sole: '#0b0810', hairStyle: 'bald', build: .92, scale: .98 },
      iris: '#3a2012', sourcil: 7, gros: 1.1, jupe: ['#332b42', .92], veste: true,
      coif: g => { el(g, 0, -82, 34, 29, '#241820', 6); li(g, 'M-24,-90 q12,12 24,0 t24,0 M-26,-76 q13,12 26,0 t26,0 M-14,-102 q8,8 14,0 t14,0', '#6b4a52', 4); pa(g, 'M-52,2 C-60,-78 60,-78 52,2 Q44,-34 18,-44 Q-6,-34 -30,-40 Q-46,-26 -52,2Z', '#241820', 6); li(g, 'M-40,-30 Q-26,-54 -8,-60 M-22,-40 Q-8,-54 2,-60 M4,-42 Q8,-54 8,-62 M26,-42 Q22,-54 16,-60 M42,-26 Q36,-48 24,-56', '#6b4a52', 4); el(g, -49, 22, 6, 6, '#ffc83a', 3); },
      torse: g => { li(g, 'M-34,-150 L-30,6 M34,-150 L30,6', '#1f1929', 5); pa(g, 'M-15,-180 H15 L24,-92 L8,-98 L0,-86 L-8,-98 L-24,-92Z', '#fbf8f1', 5); li(g, 'M-6,-168 L-9,-106 M6,-168 L9,-106', '#cfc8d8', 4); },
    }),
    juge: () => ({
      toon: { skin: '#f2cfb2', skinD: '#cf9f80', top: 'shirt', shirt: '#2f2838', shirtD: '#1c1724', num: null, legs: 'pants', pants: '#1c1724', shoe: '#3a2f4a', shoeD: '#1c1724', sole: '#0b0810', hairStyle: 'bald', build: 1.12, scale: 1 },
      iris: '#4a7a8a', sourcil: 7, coulSourcil: '#9a9ca8', gros: .84, jupe: ['#2f2838', .95], lunettes: '#e8242e', rides: true, veste: true,
      coif: g => { pa(g, 'M-50,14 Q-70,-8 -56,-32 Q-54,-66 -24,-70 Q-4,-86 22,-72 Q54,-68 56,-34 Q68,-10 50,14 Q52,-20 34,-34 Q12,-26 -8,-40 Q-26,-24 -42,-22 Q-50,-8 -50,14Z', '#c3c6d0', 6); li(g, 'M-44,-34 Q-34,-58 -10,-58 M-6,-66 Q18,-66 34,-46 M-56,-8 q-2,-10 4,-16', '#8f92a0', 4); },
      torse: g => { pa(g, 'M-54,-172 L-22,-188 L-14,8 L-48,8Z M54,-172 L22,-188 L14,8 L48,8Z', '#d42a34', 5); pa(g, 'M-14,-180 H14 L22,-104 H-22Z', '#fbf8f1', 5); li(g, 'M-5,-168 V-114 M6,-168 V-114', '#cfc8d8', 4); },
    }),
    rose: () => ({
      toon: { skin: '#f8d6bd', skinD: '#dba384', top: 'shirt', shirt: '#2f9d5c', shirtD: '#1f7441', num: null, legs: 'pants', pants: '#8a5a3c', shoe: '#7a2f24', shoeD: '#561c14', sole: '#3a120c', hairStyle: 'bald', build: .92, scale: .94 },
      iris: '#3f8a4a', sourcil: 6, coulSourcil: '#a8431f', gros: 1.12, joues: '#f59a86', jupe: ['#2f9d5c', .8], veste: true,
      coif: g => { el(g, -6, -84, 32, 28, '#d3592a', 6); li(g, 'M-26,-86 q18,-20 36,-2 q-6,18 -20,8', '#8f3214', 4); pa(g, 'M-52,14 C-64,-78 62,-82 52,6 Q46,-30 16,-46 Q-8,-22 -40,-18 Q-46,0 -52,14Z', '#d3592a', 6); li(g, 'M-42,-24 Q-26,-54 8,-60 M-24,-30 Q-4,-44 12,-58 M44,-22 Q38,-46 22,-56', '#8f3214', 4); },
      torse: g => { pa(g, 'M-30,-186 Q0,-140 30,-186 L42,-168 Q0,-118 -42,-168Z', '#fbf3e4', 5); li(g, 'M-28,-172 Q-14,-110 0,-96 Q14,-110 28,-172', '#5a3822', 4); re(g, -15, -98, 30, 34, '#2a2333', 5, 5); el(g, 0, -62, 19, 8, '#bfe6f5', 5); li(g, 'M-44,-8 H48', '#1f7441', 9); },
    }),
    avocat: () => ({
      toon: { skin: '#f0cfae', skinD: '#c79a78', top: 'shirt', shirt: '#2b2536', shirtD: '#191420', num: null, legs: 'pants', pants: '#191420', shoe: '#f0a02a', shoeD: '#c97a14', sole: '#7a4a0a', hairStyle: 'bald', build: 1.18, scale: .9 },
      iris: '#3a3040', sourcil: 8, gros: .88, jupe: ['#2b2536', .8], veste: true,
      coif: g => { pa(g, 'M-51,6 C-62,-76 58,-84 51,2 Q46,-26 30,-34 Q0,-20 -20,-44 Q-40,-34 -51,6Z', '#1f1826', 6); li(g, 'M-34,-46 Q-6,-66 26,-54 M-40,-30 Q-30,-46 -18,-50', '#564862', 4); },
      torse: g => { el(g, 2, -52, 62, 74, '#fbf8f1', 6); pa(g, 'M-13,-180 H13 L22,-100 H-22Z', '#fbf8f1', 5); li(g, 'M-4,-168 V-112 M6,-168 V-112', '#cfc8d8', 4); },
    }),
  };

  // position debout neutre et poses en plus de Toon.P
  const ST = { tor: 3, hd: 0, nua: 8, nfa: 12, fua: -8, ffa: 16, nth: 3, nsh: -3, fth: -3, fsh: -5, nft: 0, fft: 0, turn: .35, lift: 0, look: 0, looky: 0, blink: 0, sq: 1, open: .5, parle: 0, teint: 0, rouge: 0, jaw: 0, vib: 0 };

  class Perso {
    constructor(parent, type, o = {}) {
      const svg = parent.ownerSVGElement || parent;
      const L = this.L = LOOKS[type](o, svg); this.o = o; this.ph = o.ph ?? type.length * .73 + (o.graine || 0);
      const m = this.m = new Toon(parent, Object.assign({}, L.toon, { back: false }, o.toon));
      const h = m.head;
      for (const e of h.eyes) for (const q of ['w', 'p', 's', 'lid']) e[q].remove();
      [...h.brows, h.nose, h.mouth, h.teeth, h.tongue, ...h.tears, ...h.drops].forEach(e => e.remove());
      if (L.anguleux || o.dos || L.ombre) h.cheek.remove();
      if (o.dos && h.beard) { h.beard.remove(); h.stache.remove(); }
      if (L.veste && m.tor.collar) m.tor.collar.remove();
      if (L.noeud) { m.tor.tie.remove(); m.tor.collar.remove(); }
      if (o.dos) { if (m.tor.tie) m.tor.tie.remove(); if (m.tor.collar) m.tor.collar.remove(); h.earIn.remove(); }
      // habits ajoutés
      this.gT = G(null); m.body.insertBefore(this.gT, m.nLeg.g); L.torse(this.gT, o);
      this.gJ = G(null); m.body.insertBefore(this.gJ, h.g);
      if (L.jupe) { this.j0 = pa(this.gJ, '', OL, 12); this.j1 = pa(this.gJ, '', (o.toon && o.toon.shirt) || L.jupe[0], 0); this.j2 = li(this.gJ, '', OL, 5); }
      // bras dessinés dans un autre groupe (devant un volant, une table…)
      if (o.brasSur) { this.b0 = G(o.brasSur); this.b1 = G(this.b0); }
      this.gH = G(null); m.body.insertBefore(this.gH, h.g); if (L.hanche && !o.sansGants && !(o.dos && L.jupe)) L.hanche(this.gH);
      this.gE = G(null); m.body.insertBefore(this.gE, m.nArm.g);
      if (L.echarpe && !o.sansEcharpe) { this.pan = G(this.gE); pa(this.pan, 'M-15,0 L15,0 L18,104 L-14,104Z', '#dd2c36', 5); li(this.pan, 'M-13,24 H15 M-13,52 H16 M-13,80 H16', '#a81722', 6); li(this.pan, 'M-10,106 v13 M-1,106 v13 M8,106 v13 M16,106 v13', '#dd2c36', 6); pa(this.gE, 'M-46,-10 Q0,20 46,-10 L50,16 Q0,48 -50,16Z', '#dd2c36', 6); li(this.gE, 'M-26,4 l-4,20 M0,10 v20 M26,4 l4,20', '#a81722', 6); }
      if (L.noeud) { pa(this.gE, 'M0,0 L-40,-22 Q-46,0 -40,22Z M0,0 L40,-22 Q46,0 40,22Z', '#2fa84f', 6); el(this.gE, 0, 0, 11, 13, '#1f7a38', 5); }
      if (L.orteil) this.ort = [m.fLeg, m.nLeg].map(l => { const g = G(l.g); el(g, 0, 0, 15, 12, '#17111b', 0); const d = G(g); el(d, 4, 0, 13, 9, '#bd8250', 4); el(d, 10, -2, 4, 4, '#f3cfae', 0); return [g, d]; });
      if (type === 'badaud' || type === 'juge') { this.idx = G(m.nArm.g); li(this.idx, '', OL, 25); li(this.idx, '', m.o.skin, 14); }
      if (L.bague) { this.bag = G(m.nArm.g); el(this.bag, 0, 0, 7, 12, '#ffc83a', 4); }
      this.gV = G(h.g); if (!o.dos) this.visage();
      this.gC = G(h.g); L.coif(this.gC, o);
      if (h.beard && !o.dos) h.beard.setAttribute('fill', '#33231d');
      if (o.brasDevant) m.body.insertBefore(m.fArm.g, m.nArm.g.nextSibling);
      if (this.b1) this.b1.append(m.fArm.g, m.nArm.g);
    }
    visage() {
      const g = this.gV, L = this.L, k = L.gros;
      if (L.joues) this.jou = [el(g, 0, 0, 14, 10, L.joues, 0, { opacity: .75 }), el(g, 0, 0, 14, 10, L.joues, 0, { opacity: .75 })];
      this.rg = [el(g, 0, 0, 14, 9, '#f0483c', 0), el(g, 0, 0, 14, 9, '#f0483c', 0)];
      if (L.rides) this.rid = li(g, 'M-24,-38 Q0,-43 24,-38 M-18,-46 Q0,-50 18,-46 M-39,6 l-7,5 M-39,11 l-6,8 M39,6 l7,5 M39,11 l6,8 M-25,20 Q-31,30 -27,40 M25,20 Q31,30 27,40', '#c08f70', 3);
      if (L.anguleux) this.rid = li(g, 'M-34,16 L-20,34 M35,16 L23,34 M-13,18 q-5,3 -8,2 M15,18 q5,3 8,2', '#5a3a4a', 3.5, { opacity: .38 });
      this.yx = [0, 1].map(() => ({ w: el(g, 0, 0, 1, 1, L.ombre ? '#fff6c8' : '#fdfbf5', 4), i: el(g, 0, 0, 1, 1, L.iris, 0), p: el(g, 0, 0, 1, 1, OL, 0), s: el(g, 0, 0, 3 * k, 3 * k, '#fff', 0), l: li(g, '', OL, 5.5) }));
      if (L.lunettes) this.lun = li(g, '', L.lunettes === true ? '#3a2c22' : L.lunettes, L.lunettes === true ? 4.5 : 7);
      this.so = [0, 1].map(() => L.pointu ? pa(g, '', '#17111b', 3) : li(g, '', L.coulSourcil ? OL : '#17111b', L.sourcil + (L.coulSourcil ? 6 : 0)));
      if (L.coulSourcil) this.so2 = [0, 1].map(() => li(g, '', L.coulSourcil, L.sourcil));
      if (L.ombre) this.so.forEach(e => vis(e, false));
      this.nz = L.ombre ? li(g, '', OL, 0) : L.rond ? el(g, 0, 0, 12, 10, '#ef8a70', 5) : L.anguleux ? li(g, '', '#5a3a4a', 5, { opacity: .6 }) : li(g, '', this.m.o.skinD, 6);
      this.bo = pa(g, '', 'none', 5); this.de = pa(g, '', '#fdfbf5', 0); this.la = pa(g, '', '#e0606a', 0); this.tr = li(g, '', OL, 2.5);
      if (L.ombre) [this.bo, this.de, this.la, this.tr].forEach(e => vis(e, false));
      if (L.moust) { this.mo = pa(g, 'M-30,8 Q-28,-10 -8,-9 Q0,-4 8,-9 Q28,-10 30,8 L23,5 L17,10 L10,5 L4,10 L-4,10 L-10,5 L-17,10 L-23,5Z', L.moust, 4.5); }
      this.ex = G(g);                       // mousse, miettes, sueur…
    }
    // o : tete:[x,y] ou hanche:[x,y] pour ancrer le corps ; n / f : [x,y,sens] main proche / lointaine vers un point
    set(p, x, y, dir = 1, s = 1, t = 0, o = {}) {
      const m = this.m, ph = this.ph; p = Object.assign({}, ST, p);
      if (p.turn > .5) p.turn = p.turn > .6 ? 1 : .5;          // entre les deux, les membres proches s'écrasent
      if (!p.fige) { p.tor += sin(t * 2.2 + ph) * .9; p.hd += sin(t * 1.7 + ph * 2) * 1.3; if ((t + ph * 1.7) % 3.3 < .11) p.blink = 1; }
      if (p.vib) { p.hd += sin(t * 61) * p.vib; p.tor += sin(t * 53) * p.vib * .5; }
      m.set(p, x, y, dir, s);
      const q = o.tete || o.hanche;
      if (q) { const a = m.at(o.tete ? 'head' : 'hip'); x += q[0] - a[0]; y += q[1] - a[1]; m.set(p, x, y, dir, s); }
      if (o.n || o.f) { if (o.n) this.ik(p, 'n', ...o.n); if (o.f) this.ik(p, 'f', ...o.f); m.set(p, x, y, dir, s); }
      this.habits(p, t); if (!this.o.dos) this.face(p, t);
      if (this.b1) { this.b0.setAttribute('transform', m.root.getAttribute('transform')); this.b1.setAttribute('transform', m.body.getAttribute('transform')); }
      return this;
    }
    at(n) { return this.m.at(n); }
    ik(p, w, X, Y, flip) {
      const m = this.m, q = m.pts, sh = w === 'n' ? q.shoulder : q.fshoulder, tn = clamp(p.turn);
      const mm = w === 'n' && tn > .75 ? -1 : 1;
      const dx = ((X - m.x) / (m.dir * m.s) - sh[0]) * mm; flip = flip || (tn > .75 && (dx < 15 || (Y - m.y) / m.s - m.yo - sh[1] > 60) ? -1 : 1); const dy = (Y - m.y) / m.s - m.yo - sh[1];
      const a = m.L.ua, b = m.L.fa + m.L.hand * .7, d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 12, a + b - .5), B = Math.atan2(dx, dy) / R;
      const al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)) / R, be = Math.acos(clamp((b * b + d * d - a * a) / (2 * b * d), -1, 1)) / R;
      p[w + 'ua'] = B - flip * al + p.tor; p[w + 'fa'] = flip * (al + be);
    }
    habits(p, t) {
      const m = this.m, L = this.L, q = m.pts, tn = clamp(p.turn), bd = m.o.build, kx = lerp(.72, 1, tn) , fw = lerp(12, 0, tn);
      this.gT.setAttribute('transform', `rotate(${n1(p.tor)}) translate(${n1(fw * .7)},0) scale(${n1(kx * 100) / 100 * (L.toon.build > 1.2 ? 1 : .92)},1)`);
      if (L.jupe) { const w = L.jupe[1], h2 = [lerp(3, 24 * bd, tn), 0], h1 = [lerp(0, -24 * bd, tn), 0], hw = lerp(38, 56, tn) * bd, fr = lerp(12, 0, tn) * .3;
        const pan = (h, k) => { const L0 = Math.hypot(k[0] - h[0], k[1]) || 1, ux = (k[0] - h[0]) / L0, uy = k[1] / L0, r0 = 36 * bd, r1 = 47 * bd, l = L0 * w; const A = (d, r) => `${n1(h[0] + ux * d + uy * r)},${n1(uy * d - ux * r)}`; return `M${A(-6, r0)} L${A(l, r1)} Q${A(l + 9, 0)} ${A(l, -r1)} L${A(-6, -r0)}Z`; };
        const d = `M${n1(-hw)},-36 L${n1(hw + fr)},-36 L${n1(hw + fr + 4)},22 L${n1(-hw - 4)},22Z ` + pan(h2, this.kf(p, h2)) + ' ' + pan(h1, q.knee); this.j0.setAttribute('d', d); this.j1.setAttribute('d', d);
        const mx = (q.knee[0] + this.kf(p, h2)[0]) / 2 * w; this.j2.setAttribute('d', this.o.dos ? '' : `M${n1(fr + 3)},-10 Q${n1(fr + 4)},${n1(q.knee[1] * w * .5)} ${n1(mx + 4)},${n1(q.knee[1] * w * .9)}`); }
      this.gH.setAttribute('transform', `rotate(${n1(p.tor * .4)}) translate(${n1(lerp(-22, -66, tn) * bd * .9)},2)`);
      if (L.jupe) vis(this.gH, p.nth < 50);                    // assis : la poche de côté passe sous la blouse
      if (this.idx) { vis(this.idx, !!p.index); const e = q.elbow, h = q.hand, l = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, d = `M${n1(h[0])},${n1(h[1])} l${n1((h[0] - e[0]) / l * 40)},${n1((h[1] - e[1]) / l * 40)}`; this.idx.childNodes.forEach(c => c.setAttribute('d', d)); }
      const nk = q.neck; this.gE.setAttribute('transform', `translate(${n1(nk[0])},${n1(nk[1])}) rotate(${n1(p.tor)}) ` + (L.noeud ? 'translate(4,22)' : ''));
      if (this.pan) this.pan.setAttribute('transform', `translate(${this.o.dos ? -20 : 20},22) rotate(${n1(-p.tor + sin(t * 2.6) * 6 + (p.vent || 0))})`);
      if (this.ort) [['ffoot', p.fth + p.fsh + 90 + p.fft, 1], ['foot', p.nth + p.nsh + 90 + p.nft, tn > .75 ? -1 : 1]].forEach(([j, a, mm], i) => {
        const f = [sin(a * R) * mm, cos(a * R)], d = [-cos(a * R) * mm, sin(a * R)], c = q[j], X = c[0] + f[0] * 47 + d[0] * 4, Y = c[1] + f[1] * 47 + d[1] * 4;
        this.ort[i][0].setAttribute('transform', `translate(${n1(X)},${n1(Y)}) rotate(${n1(Math.atan2(f[1], f[0]) / R)})`); this.ort[i][1].setAttribute('transform', `rotate(${n1(sin(t * 6 + i) * 9)})`);
      });
      if (this.bag) { const e = q.elbow, h = q.hand, a = Math.atan2(h[1] - e[1], h[0] - e[0]); this.bag.setAttribute('transform', `translate(${n1(h[0] + cos(a) * 9)},${n1(h[1] + sin(a) * 9)}) rotate(${n1(a / R)})`); }
    }
    kf(p, h) { const a = p.fth * R; return [h[0] + sin(a) * this.m.L.th, cos(a) * this.m.L.th]; }
    face(p, t) {
      const L = this.L, F = EXPR[p.face] || EXPR.neutre, tn = clamp(p.turn), fs = lerp(14, 0, tn), k = L.gros, h = this.m.head, st = (e, a) => { for (const q in a) e.setAttribute(q, typeof a[q] === 'number' ? n1(a[q]) : a[q]); };
      const j = p.jaw * 30, rx = 51.5, c = fs * .6;
      h.base.setAttribute('d', L.anguleux ? `M-47,-10 C-49,-64 51,-64 49,-10 L48,14 L${n1(c + 19)},${n1(68 + j)} Q${n1(c + 2)},${n1(73 + j)} ${n1(c - 15)},${n1(68 + j)} L-45,18Z`
        : L.rond ? `M-55,0 C-54,-64 54,-64 55,0 C60,48 30,${68 + j} ${n1(c)},${68 + j} C-30,${68 + j} -60,48 -55,0Z`
          : `M${-rx},-6 C${-rx},-62 ${rx},-62 ${rx},-6 C${rx + 2},${27 + j * .5} ${n1(fs + 28)},${64 + j} ${n1(c)},${64 + j} C-28,${60 + j} ${-rx},${30 + j * .5} ${-rx},-6Z`);
      const peau = p.teint ? hexmix(this.m.o.skin, L.anguleux ? '#a9b3a6' : '#f7f6f4', p.teint) : p.rouge ? hexmix(this.m.o.skin, '#e0452c', p.rouge * .55) : this.m.o.skin;
      h.base.setAttribute('fill', peau); h.ear.setAttribute('fill', peau); h.ear2.setAttribute('fill', peau);
      const ex = [fs - lerp(17, 22, tn), fs + lerp(21, 22, tn)], ey = -3, w2 = [1, lerp(.84, 1, tn)];
      if (this.jou) this.jou.forEach((e, i) => st(e, { cx: ex[i] + (i ? 11 : -11), cy: 20 }));
      this.rg.forEach((e, i) => { st(e, { cx: ex[i] + (i ? 8 : -8), cy: 17 }); e.style.opacity = p.rouge * .7; });
      if (this.rid) this.rid.setAttribute('transform', `translate(${n1(fs * .6)},0)`);
      const bl = clamp(p.blink), o = F.o * (1 - bl), ferme = o < .12;
      this.yx.forEach((e, i) => {
        const X = ex[i], W = 14.5 * k * w2[i] * (F.o > 1.2 ? 1.1 : 1), H = 15.5 * k * o;
        [e.w, e.i, e.p, e.s].forEach(q => vis(q, !ferme));
        if (ferme) { e.l.setAttribute('d', F.arc ? `M${n1(X - W)},${ey + 4} Q${n1(X)},${ey - 14} ${n1(X + W)},${ey + 4}` : `M${n1(X - W)},${ey + 1} Q${n1(X)},${ey + 10} ${n1(X + W)},${ey + 1}`); return; }
        const ir = 8.6 * k * F.ir, px = X + 2 * (1 - tn) + p.look * 5.5, py = ey + p.looky * 5;
        st(e.w, { cx: X, cy: ey, rx: W, ry: H }); st(e.i, { cx: px, cy: py, rx: ir * w2[i], ry: Math.min(ir, H * .93) }); st(e.p, { cx: px, cy: py, rx: ir * .55 * w2[i], ry: Math.min(ir * .55, H * .8) }); st(e.s, { cx: px + 3, cy: py - Math.min(4, H * .4) });
        e.l.setAttribute('d', F.o < .95 ? `M${n1(X - W - 1)},${n1(ey - H * .55)} Q${n1(X)},${n1(ey - H * 1.25)} ${n1(X + W + 1)},${n1(ey - H * .55)}` : '');
      });
      if (this.lun) { vis(this.lun, !p.sansLun); const r = 21; this.lun.setAttribute('d', ex.map((X, i) => `M${n1(X - r * w2[i])},${ey} a${n1(r * w2[i])},${r} 0 1,0 ${n1(2 * r * w2[i])},0 a${n1(r * w2[i])},${r} 0 1,0 ${n1(-2 * r * w2[i])},0`).join(' ') + ` M${n1(ex[0] - r)},${ey} L-48,-6`); }
      this.so.forEach((b, i) => {
        const X = ex[i], y = ey - 17 * k - Math.max(0, F.o - 1) * 9 - (i ? (F.asy || 0) : 0), w = 13 * k * w2[i], q = i ? -1 : 1, yo = n1(y + F.bo), yi = n1(y + F.bi);
        const d = L.pointu ? `M${n1(X + w * q)},${yi + 4} L${n1(X - w * q * .5)},${yo - 9} L${n1(X - w * q * 1.5)},${yo + 3} L${n1(X - w * q * .4)},${yo} Z` : `M${n1(X - w * q)},${yo} Q${n1(X)},${n1((yo + yi) / 2 - 4)} ${n1(X + w * q)},${yi}`;
        b.setAttribute('d', d); if (this.so2) this.so2[i].setAttribute('d', d);
      });
      const nx = fs + lerp(12, 0, tn);
      if (L.rond) st(this.nz, { cx: nx, cy: 15 }); else if (!L.ombre) this.nz.setAttribute('d', tn < .75 ? `M${n1(nx - 4)},0 Q${n1(nx + (L.anguleux ? 20 : 15))},${L.anguleux ? 19 : 15} ${n1(nx - 4)},17` : `M-9,14 Q0,23 9,14`);
      const kind = p.parle ? 'parle' : p.bouche || F.m, op = p.parle ? p.parle * Math.abs(sin(t * 12.5) * .7 + sin(t * 7.3) * .3) : F.m === 'ronfle' ? .5 + .5 * sin(t * 3) : p.open;
      const [d, f, de = '', la = '', tr = ''] = bouche(kind, fs + lerp(5, 0, tn), L.moust ? 42 : L.anguleux ? 38 : 35, op);
      this.bo.setAttribute('d', d); this.bo.setAttribute('fill', f); this.de.setAttribute('d', de); this.la.setAttribute('d', la); this.tr.setAttribute('d', tr);
      if (this.mo) this.mo.setAttribute('transform', `translate(${n1(fs + lerp(5, 0, tn))},${n1(27 + sin(t * 5) * .6)})`);
      this.ex.setAttribute('transform', `translate(${n1(fs + lerp(5, 0, tn))},35)`);
    }
  }

  // ------------------------------------------------------------------ animaux
  // pigeon dodu tourné vers la droite, posé en (x, y)
  function pigeon(g) {
    const r = G(g), queue = G(r), pat = [G(r), G(r)], corps = G(r), aile = G(r), tete = G(r);
    pa(queue, 'M0,0 L-78,-14 L-84,6 L-74,12 L-78,26 L0,26Z', '#6f7d99', 6); li(queue, 'M-66,-6 L-20,6 M-66,16 L-20,14', '#4c5872', 4);
    pat.forEach(q => { li(q, 'M0,0 V34 M0,34 l20,5 M0,34 l14,-7 M0,34 l-12,5', OL, 13); li(q, 'M0,0 V34 M0,34 l20,5 M0,34 l14,-7 M0,34 l-12,5', '#f0705a', 6); });
    pa(corps, 'M-70,-62 Q-60,-122 10,-124 Q74,-122 72,-70 Q64,-28 0,-28 Q-54,-30 -70,-62Z', '#9fb0cc', 6); pa(corps, 'M10,-34 Q62,-38 67,-74 Q56,-54 10,-34Z', '#c8d4e8', 0);
    pa(aile, 'M22,-14 Q0,-34 -40,-22 Q-78,-8 -96,16 Q-40,34 0,20 Q24,8 22,-14Z', '#7f90b0', 6); li(aile, 'M-70,12 Q-40,14 -14,2 M-54,20 Q-24,22 2,10', '#4c5872', 5);
    pa(tete, 'M-30,44 Q-36,-2 -26,-24 Q-8,-52 20,-34 Q36,-20 30,2 Q26,24 38,46 Q0,64 -30,44Z', '#7f90b0', 6); pa(tete, 'M-31,30 Q0,46 34,30 L38,44 Q0,62 -31,44Z', '#5fb28c', 0); li(tete, 'M-30,33 Q0,47 34,32', '#a46fc0', 6);
    const bas = pa(tete, 'M30,-10 L56,-4 L30,2Z', '#e0a13a', 4.5), haut = pa(tete, 'M28,-20 L60,-8 L29,-4Z', '#f5c04d', 4.5); el(tete, 32, -19, 6, 5, '#fff', 3);
    const oeil = el(tete, 8, -18, 12, 12, '#ffb347', 4.5), pu = el(tete, 10, -18, 5, 5, OL, 0), re0 = el(tete, 12, -21, 2, 2, '#fff', 0), pau = li(tete, '', OL, 5), sour = li(tete, '', OL, 5);
    return { g: r, set(x, y, s, dir, t, p = {}) {
      tf(r, x, y, s * dir, s); const f = p.face || 'calme', bob = Math.max(0, sin(t * 5)) ** 4;
      tf(tete, 52 + bob * 8 + (p.av || 0), -138 + sin(t * 2.3) * 2 + (p.bas || 0), 1, 1, (p.hd || 0) + sin(t * 1.9) * 4);
      tf(queue, -58, -78, 1, 1, sin(t * 3.4) * 7); tf(aile, 4, -78, 1, 1, sin(t * 2.1) * 2 - (p.aile || 0) * (30 + 40 * sin(t * 30)));
      pat.forEach((q, i) => tf(q, i ? 18 : -12, -36 + (p.pas ? Math.max(0, sin(t * 10 + i * 3.14)) * -10 : 0)));
      const cl = f === 'joie' || (t + .4) % 2.7 < .1; [oeil, pu, re0].forEach(e => vis(e, !cl)); pau.setAttribute('d', cl ? 'M-2,-15 Q8,-28 19,-15' : '');
      const gr = f === 'surpris' ? 1.35 : f === 'envie' ? 1.15 : 1; oeil.setAttribute('r', 12); oeil.setAttribute('rx', 12 * gr); oeil.setAttribute('ry', 12 * gr); pu.setAttribute('rx', f === 'surpris' ? 3.5 : f === 'envie' ? 7.5 : 5); pu.setAttribute('ry', f === 'surpris' ? 3.5 : f === 'envie' ? 7.5 : 5);
      sour.setAttribute('d', f === 'surpris' ? 'M-4,-42 Q8,-50 20,-42' : f === 'envie' ? 'M-4,-34 L16,-40' : '');
      const ob = p.bec ?? Math.max(0, sin(t * 7)) * .3; bas.setAttribute('transform', `rotate(${n1(ob * 32)} 28 -6)`); haut.setAttribute('transform', `rotate(${n1(-ob * 12)} 28 -12)`);
    } };
  }
  function mouche(g) {
    const r = G(g), a = [el(r, -6, -14, 9, 17, '#dff3ff', 4), el(r, 8, -14, 9, 17, '#dff3ff', 4)]; el(r, 0, 4, 17, 13, '#3b3448', 5); el(r, 16, 0, 10, 10, '#e8343d', 4); li(r, 'M-8,14 l-4,9 M2,16 v9 M10,14 l5,8', OL, 4);
    return (x, y, s, t) => { tf(r, x, y, s, s, sin(t * 5) * 14); a.forEach((e, i) => e.setAttribute('transform', `rotate(${n1(sin(t * 70 + i) * 34 + (i ? 28 : -28))} 0 -2)`)); };
  }
  function araignee(g) {
    const r = G(g), pt = li(r, '', OL, 7); el(r, 0, 0, 30, 26, '#4a3a5a', 6); el(r, 0, -20, 17, 14, '#4a3a5a', 5); const y = [el(r, -11, -26, 11, 12, '#fff', 4), el(r, 11, -26, 11, 12, '#fff', 4)]; const p = [el(r, -10, -25, 4, 5, OL, 0), el(r, 12, -25, 4, 5, OL, 0)]; li(r, 'M-7,-10 Q0,-4 7,-10', OL, 4);
    return (x, yy, s, rot, t) => { tf(r, x, yy, s, s, rot); let d = ''; for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { const w = sin(t * 16 + i * 1.7 + q) * 8; d += `M${q * 20},${-10 + i * 8} L${q * (44 + i * 2)},${n1(-34 + i * 14 + w)} L${q * (60 + i * 2)},${n1(2 + i * 13 + w)} `; } pt.setAttribute('d', d); const cl = (t + 1) % 2 < .1; [...y, ...p].forEach(e => e.style.opacity = cl ? .15 : 1); };
  }

  // ------------------------------------------------------------------ accessoires
  // coffre : cube de 300, origine en bas au milieu ; o.open 0..1, o.roue degrés, o.nu montre l'acier gravé
  function coffre(g) {
    const r = G(g), corps = G(r);
    re(corps, -130, -16, 54, 16, '#4a2a1a', 6); re(corps, 76, -16, 54, 16, '#4a2a1a', 6);
    pa(corps, 'M-120,-300 L-88,-332 L176,-332 L150,-300Z', '#e08a3c', 7); pa(corps, 'M150,-300 L176,-332 L176,-40 L150,-12Z', '#8f3f1a', 7);
    pa(corps, 'M-150,-12 V-250 L-128,-262 L-134,-284 L-110,-300 H150 V-12Z', '#c8642a', 8);
    li(corps, 'M-150,-250 L-118,-238 L-104,-270 L-110,-300 M-118,-238 L-124,-214', '#6d2c10', 6);
    const T1 = (h, seed, n, x0, y0, w, hh) => { const q = FX.rnd(seed); for (let i = 0; i < n; i++) { const X = x0 + q() * w, Y = y0 + q() * hh, a = 9 + q() * 18; pa(h, `M${n1(X - a)},${n1(Y)} q${n1(a * .3)},${n1(-a)} ${n1(a)},${n1(-a * .7)} q${n1(a)},0 ${n1(a * .8)},${n1(a * .7)} q${n1(-a * .3)},${n1(a * .8)} ${n1(-a)},${n1(a * .6)} q${n1(-a * .8)},0 ${n1(-a * .8)},${n1(-a * .6)}Z`, ['#e8944a', '#8f3f1a', '#f0a75c', '#7d8794'][i % 4], 0); } };
    T1(corps, 5, 12, -136, -230, 34, 200); T1(corps, 8, 7, -90, -290, 220, 8);
    re(corps, -98, -276, 234, 248, '#6d2c10', 6, 8);
    const dedans = G(r); re(dedans, -90, -268, 218, 232, '#120c18', 5, 4); pa(dedans, 'M-90,-268 L-58,-240 V-62 L-90,-36Z', '#2b2130', 0); pa(dedans, 'M128,-268 L98,-240 V-62 L128,-36Z', '#241a2a', 0); pa(dedans, 'M-90,-36 L-58,-62 H98 L128,-36Z', '#3b2d3c', 0); re(dedans, -58, -160, 156, 8, '#4a3a4c', 3); li(dedans, 'M-90,-268 L-40,-250 M-90,-240 Q-66,-250 -60,-268 M-90,-218 Q-50,-236 -40,-268', '#cfc6d6', 2.5);
    const porte = G(r), av = G(porte), ar = G(porte);
    re(av, -232, -276, 232, 248, '#cf6d2e', 7, 8); T1(av, 21, 22, -214, -258, 190, 208); re(av, -216, -260, 200, 216, 'none', 4, 6, { opacity: .5 });
    const nu = G(av); pa(nu, 'M-206,-84 L-190,-98 L-120,-92 L-60,-100 L-24,-86 L-30,-48 L-90,-42 L-150,-46 L-204,-50Z', '#aeb9c6', 5); li(nu, 'M-186,-76 h20 m8,0 h26 m8,0 h18 m10,0 h30 M-180,-60 h32 m8,0 h22 m8,0 h38', '#4b5562', 5);
    const roue = G(av, {}); const vol = G(roue); el(vol, 0, 0, 54, 54, '#8a5f14', 6); el(vol, 0, 0, 44, 44, '#e2ae3a', 4); li(vol, [0, 72, 144, 216, 288].map(a => `M0,0 L${n1(cos(a * R) * 60)},${n1(sin(a * R) * 60)}`).join(' '), OL, 15); li(vol, [0, 72, 144, 216, 288].map(a => `M0,0 L${n1(cos(a * R) * 60)},${n1(sin(a * R) * 60)}`).join(' '), '#ffd667', 7); el(vol, 0, 0, 15, 15, '#ffe9a8', 5); roue.setAttribute('transform', 'translate(-116,-172)');
    re(av, -12, -250, 18, 44, '#7d8794', 5, 4); re(av, -12, -98, 18, 44, '#7d8794', 5, 4);
    re(ar, -232, -276, 232, 248, '#8b5a48', 7, 8); re(ar, -210, -254, 188, 204, '#6e4538', 5, 6); re(ar, -238, -220, 18, 30, '#c9ccd2', 5); re(ar, -238, -120, 18, 30, '#c9ccd2', 5);
    return { g: r, set(x, y, s = 1, o = {}) {
      tf(r, x, y, s, s, o.rot || 0); const op = clamp(o.open || 0), sx = cos(op * 135 * R);
      vis(dedans, op > .01); vis(av, sx > 0); vis(ar, sx <= 0); vis(nu, !!o.nu);
      porte.setAttribute('transform', `translate(136,0) skewY(${n1(op * -9 * sin(op * 3))}) scale(${n1(sx * 1000) / 1000},1)`); vol.setAttribute('transform', `rotate(${n1(o.roue || 0)})`);
    } };
  }
  function billet(g, v = 10, w = 200) {
    const r = G(g), h = w * .52, c = v === 10 ? ['#ee7f6d', '#c94f45', '#fbd0c2'] : v === 20 ? ['#6ea3e6', '#3a6db5', '#d3e6ff'] : ['#7cc98a', '#3f8f55', '#d9f5dc'];
    re(r, -w / 2, -h / 2, w, h, c[0], 6, 5); re(r, -w * .45, -h * .4, w * .9, h * .8, 'none', 0, 3, { stroke: c[2], 'stroke-width': w * .015 });
    pa(r, `M${-w * .02},${h * .32} V${-h * .06} a${w * .09},${w * .09} 0 0,1 ${w * .18},0 V${h * .32}Z M${w * .2},${h * .32} V${-h * .06} a${w * .09},${w * .09} 0 0,1 ${w * .18},0 V${h * .32}Z`, c[1], 0);
    tx(r, String(v), -w * .25, h * .2, w * .28, '#fff', { 'font-family': 'Anton', stroke: c[1], 'stroke-width': w * .03 }); tx(r, '€', w * .4, -h * .16, w * .12, '#fff', { 'font-family': 'Anton', stroke: c[1], 'stroke-width': w * .02 });
    return r;
  }
  // mallette à plat (ouverture 0..1) ou portée (debout) ; origine en bas au milieu, 280 de large
  function mallette(g, debout) {
    const r = G(g);
    if (debout) { li(r, 'M-34,-176 V-204 H34 V-176', OL, 20); li(r, 'M-34,-176 V-204 H34 V-176', '#4a4055', 9); re(r, -130, -178, 260, 178, '#2a2333', 7, 14); re(r, -118, -166, 236, 154, 'none', 0, 8, { stroke: '#51475f', 'stroke-width': 4 }); re(r, -84, -184, 30, 26, '#ffc83a', 5, 4); re(r, 54, -184, 30, 26, '#ffc83a', 5, 4); return { g: r, set: (x, y, s = 1, rot = 0) => tf(r, x, y, s, s, rot) }; }
    const couv = G(r); re(couv, -140, -170, 280, 170, '#2a2333', 7, 14); re(couv, -122, -154, 244, 148, '#8c2440', 5, 8); li(couv, 'M-100,-130 L100,-30 M100,-130 L-100,-30', '#6d1830', 4);
    const arg = G(r); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const x = -124 + i * 63 + j * 4, y = -104 + j * 24; re(arg, x, y, 58, 46, '#7cc98a', 5, 4); re(arg, x + 20, y, 18, 46, '#fbf3e4', 3); li(arg, `M${x + 4},${y + 14} h12 M${x + 42},${y + 14} h12`, '#3f8f55', 4); }
    re(r, -140, -62, 280, 62, '#2a2333', 7, 12); li(r, 'M-126,-50 H126', '#51475f', 4); li(r, 'M-30,-30 h60', OL, 18); li(r, 'M-30,-30 h60', '#51475f', 8); re(r, -96, -66, 30, 28, '#ffc83a', 5, 4); re(r, 66, -66, 30, 28, '#ffc83a', 5, 4);
    return { g: r, set(x, y, s = 1, rot = 0, op = 1) { tf(r, x, y, s, s, rot); vis(arg, op > .12); vis(couv, op > .06); arg.setAttribute('transform', `translate(0,${n1((1 - op) * 40)})`); couv.setAttribute('transform', `translate(0,-58) scale(1,${Math.max(.08, op).toFixed(3)})`); } };
  }
  function balai(g, part = 0) {
    const r = G(g);
    if (part !== 2) { li(r, `M0,-260 L0,${part ? 0 : 130}`, OL, 24); li(r, `M0,-260 L0,${part ? 0 : 130}`, '#c08a4a', 13); if (part) pa(r, 'M-11,-4 L-7,18 L-1,4 L4,24 L11,-4Z', '#ecc78c', 4); }
    if (part === 2) { li(r, 'M0,0 L0,130', OL, 24); li(r, 'M0,0 L0,130', '#c08a4a', 13); pa(r, 'M-11,4 L-6,-20 L0,-4 L6,-16 L11,4Z', '#ecc78c', 4); }
    if (part !== 1) { pa(r, 'M-26,122 H26 L52,214 Q0,230 -52,214Z', '#e8bd4c', 6); li(r, 'M-14,146 L-26,212 M0,146 V218 M14,146 L26,212', '#a87a1c', 5); re(r, -30, 116, 60, 26, '#b03a30', 6, 5); }
    return r;
  }
  function sandwich(g, k = 1) { // k : longueur
    const r = G(g), w = 120 * k; pa(r, `M${-w / 2},6 Q${-w / 2 - 6},34 ${-w / 2 + 20},34 H${w / 2 - 16} Q${w / 2 + 4},32 ${w / 2},6Z`, '#d99545', 6); pa(r, `M${-w / 2 - 5},6 q${w * .12},16 ${w * .25},2 t${w * .25},0 t${w * .25},0 t${w * .25 + 8},0 L${w / 2 + 2},-6 H${-w / 2 - 2}Z`, '#59b84e', 5); re(r, -w / 2 + 2, -11, w - 4, 11, '#ef6a5a', 4, 4); pa(r, `M${-w / 2},-10 Q${-w / 2 - 2},-44 ${-w / 2 + 28},-46 H${w / 2 - 24} Q${w / 2 + 4},-42 ${w / 2},-10Z`, '#eab05f', 6); li(r, `M${-w / 2 + 24},-32 l14,8 M${-w / 2 + 58},-34 l14,8`, '#b87430', 5); return r;
  }
  // diable : roue au sol en (0,0), le coffre posé dessus vers la droite
  function diable(g) {
    const r = G(g), roue = G(r); const bar = 'M-4,-24 L-4,-400 Q-4,-428 -40,-428'; li(r, bar, OL, 26); li(r, bar, '#e8343d', 14); re(r, 0, -18, 200, 16, '#7d8794', 6); const cof = coffre(r);
    r.appendChild(roue); el(roue, 0, 0, 40, 40, '#2a2333', 6); el(roue, 0, 0, 18, 18, '#c9ccd2', 5); li(roue, 'M-16,0 H16 M0,-16 V16', OL, 4);
    return { g: r, cof, set(x, y, s, rot, tour = 0, o = {}) { tf(r, x, y - 40 * s, s, s, rot); cof.set(168, -18, .96, o); roue.setAttribute('transform', `translate(-6,0) rotate(${n1(tour)})`); this.poignee = [x + s * (cos(rot * R) * -40 + sin(rot * R) * 428), y - 40 * s + s * (sin(rot * R) * -40 - cos(rot * R) * 428)]; } };
  }
  const JAUNE = '#e9c65a', JAUNE2 = '#c9a23c';
  // camion vu de côté, tourné vers la droite, 900 de long ; origine au sol au milieu
  function camion(g, svg, o = {}) {
    const r = G(g), c = G(r);
    re(c, -450, -86, 880, 34, '#4a4055', 7);
    re(c, -460, -470, 600, 392, JAUNE, 9, 10); for (let x = -400; x < 120; x += 60) li(c, `M${x},-456 V-92`, JAUNE2, 6); pa(c, 'M-456,-120 H136 V-82 H-456Z', JAUNE2, 0); li(c, 'M-300,-300 q30,20 60,6 M-90,-380 l40,12 M-180,-160 q30,-16 60,0', '#a8842c', 6);
    pa(c, 'M140,-78 V-372 H318 Q344,-370 360,-336 L404,-226 Q444,-218 446,-180 V-78Z', JAUNE, 9);
    const F = 'M176,-344 H308 Q324,-342 334,-320 L368,-226 H176Z'; pa(c, F, o.vitre || '#274060', 7);
    const fen = G(c, { 'clip-path': clip(svg, F) }); const refl = li(c, 'M200,-240 L250,-330 M226,-240 L272,-326', '#fff', 8, { opacity: .22 }); pa(c, F, 'none', 7);
    li(c, 'M160,-200 V-92 M160,-200 H372', JAUNE2, 5); li(c, 'M186,-176 h34', OL, 11); pa(c, 'M424,-96 H468 V-70 H424Z', '#7d8794', 6);
    const phare = G(c); el(phare, 0, 0, 18, 25, o.allume ? '#fff6c8' : '#f4e9b8', 6); li(phare, 'M-6,-12 L6,10', '#b9ac78', 4); phare.setAttribute('transform', 'translate(438,-142) rotate(28)');
    const ro = [-300, 300].map(x => { const q = G(r, {}); el(r, x, -78, 78, 70, '#241d2c', 0); r.appendChild(q); el(q, 0, 0, 62, 62, '#2a2333', 8); el(q, 0, 0, 30, 30, '#c9ccd2', 6); li(q, 'M-24,0 H24 M0,-24 V24', OL, 5); return [q, x]; });
    return { g: r, fen, refl, set(x, y, s = 1, dir = 1, tour = 0, t = 0) { tf(r, x, y, s * dir, s); ro.forEach(([q, X]) => q.setAttribute('transform', `translate(${X},-62) rotate(${n1(tour)})`)); c.setAttribute('transform', `translate(0,${n1(sin(t * 24) * (tour ? 2 : 0))})`); } };
  }
  // interminable voiture noire, avant à droite en (0,0)
  function voiture(g) {
    const r = G(g), c = G(r); pa(c, 'M0,-70 Q8,-140 -60,-150 L-330,-172 Q-400,-262 -500,-266 H-1330 Q-1430,-262 -1470,-170 L-1640,-150 V-50 H-6Z', '#1f1928', 9); pa(c, 'M-350,-176 Q-410,-244 -500,-246 H-640 V-176Z M-664,-246 H-920 V-176 H-664Z M-944,-246 H-1200 V-176 H-944Z M-1224,-246 H-1330 Q-1400,-244 -1436,-176 H-1224Z', '#4d5a78', 6); li(c, 'M-420,-190 l40,-34 M-820,-190 l50,-44 M-1100,-190 l50,-44', '#93a3c6', 7);
    li(c, 'M-20,-112 H-1620', '#c9ccd2', 7); li(c, 'M-652,-168 V-62 M-932,-168 V-62 M-1212,-168 V-62', '#0b0810', 5); el(c, -26, -118, 18, 16, '#fff2b0', 6); re(c, -14, -84, 34, 26, '#c9ccd2', 6, 6);
    const ro = [-230, -1350].map(x => { el(r, x, -58, 76, 66, '#0b0810', 0); const q = G(r); el(q, 0, 0, 58, 58, '#15111d', 7); el(q, 0, 0, 34, 34, '#c9ccd2', 5); li(q, 'M-30,0 H30 M0,-30 V30 M-21,-21 L21,21 M21,-21 L-21,21', '#4a4055', 5); return [q, x]; });
    return { g: r, set(x, y, s, tour = 0, plonge = 0) { tf(r, x, y, s); c.setAttribute('transform', `rotate(${n1(plonge)} -230 0)`); ro.forEach(([q, X]) => q.setAttribute('transform', `translate(${X},-58) rotate(${n1(tour)})`)); } };
  }
  // grande main pour les gros plans, doigts vers la droite, poignet en (0,0)
  function main(g, o = {}) {
    const r = G(g), pe = o.peau || '#f0dcc2', om = o.peauD || '#c9a888', ferme = o.ferme;
    if (o.nu) pa(r, 'M-1200,-64 H20 V64 H-1200Z', pe, 14); else pa(r, 'M-900,-92 H-40 V92 H-900Z', o.manche || '#56307c', 9); if (o.poignet) re(r, -62, -84, 50, 168, o.poignet, 8, 10);
    const D = ferme ? [[96, -58, 150, -52], [104, -18, 160, -14], [104, 22, 156, 24], [96, 60, 142, 58]] : [[100, -62, 250, -78], [112, -22, 290, -26], [110, 20, 276, 28], [96, 60, 224, 80]];
    const d = D.map(([a, b, x, y]) => `M${a},${b} L${x},${y}`).join(' '), P = 'M-14,-66 Q40,-92 104,-80 Q126,0 104,80 Q40,92 -14,66Z';
    li(r, d, OL, 56); pa(r, P, OL, 14); li(r, 'M30,-70 Q80,-130 150,-118', OL, 56); li(r, d, pe, 40); pa(r, P, pe, 0); if (o.nu) re(r, -60, -57, 90, 114, pe, 0); li(r, 'M30,-66 Q80,-128 150,-118', pe, 40);
    li(r, D.slice(0, 3).map(([a, b]) => `M${a - 8},${b + 20} h34`).join(' '), om, 5); if (o.rides) li(r, 'M10,-30 q20,8 40,0 M6,0 q24,8 46,0 M12,28 q20,8 38,0 M170,-32 v18 M180,-32 v18 M170,16 v16 M180,16 v16', om, 5);
    if (o.bague) { const x = ferme ? 122 : 176; pa(r, `M${x},-48 h26 v44 h-26Z`, '#ffc83a', 7); el(r, x + 13, -26, 20, 20, '#ffde7a', 6); el(r, x + 13, -26, 9, 9, '#7a1f3d', 4); }
    return r;
  }

  // ------------------------------------------------------------------ décors
  function salle(g, svg, o = {}) {
    const n = o.nuit, y = o.y || 1060, c = n ? ['#1a1a33', '#2c2a4a', '#20203c'] : ['#7a4a2c', '#b9793f', '#8a5530'];
    re(g, -500, -300, 2100, y + 300, lin(svg, ...c), 0);
    for (let x = -480; x < 1600; x += 92) li(g, `M${x},-300 V${y}`, n ? '#141428' : '#6b3f22', 5, { opacity: .55 });
    re(g, -500, y - 190, 2100, 190, n ? '#23223f' : '#7d4a28', 7); for (let x = -470; x < 1600; x += 160) re(g, x, y - 160, 124, 130, 'none', 0, 4, { stroke: n ? '#141428' : '#5a3218', 'stroke-width': 6 });
    if (o.fenetres !== 0) for (const x of [90, 760]) { pa(g, `M${x},${y - 270} V${y - 610} a115,115 0 0,1 230,0 V${y - 270}Z`, n ? '#3c5288' : '#ffe2a0', 9); li(g, `M${x + 115},${y - 720} V${y - 270} M${x},${y - 440} h230 M${x},${y - 600} h230`, OL, 8); }
    re(g, -500, y, 2100, 1100, lin(svg, ...(n ? ['#2d2a48', '#12101f'] : ['#a9703c', '#5d3519'])), 0); li(g, `M-500,${y} H1600`, OL, 8);
    let d = ''; for (let i = -14; i <= 14; i++) d += `M${540 + i * 70},${y} L${540 + i * 300},${y + 1000} `; li(g, d, n ? '#17152a' : '#6b3f22', 5, { opacity: .6 });
  }
  function poussiere(c, g, n = 26, col = '#ffe9b8', seed = 3, box = [60, 330, 960, 900]) {
    const q = FX.rnd(seed), L = [...Array(n)].map(() => [box[0] + q() * box[2], box[1] + q() * box[3], 3 + q() * 6, q() * 6, q()]), e = L.map(v => el(g, 0, 0, v[2], v[2], col, 0, { opacity: .3 + v[4] * .4 }));
    c.on(t => L.forEach((v, i) => tf(e[i], v[0] + sin(t * .7 + v[3]) * 30, v[1] + sin(t * .5 + v[3] * 2) * 26 - (t * 14 * v[4]) % 40)));
  }
  function lustre(g) { const r = G(g); li(r, 'M0,-600 V-10', OL, 12); li(r, 'M0,-600 V-10', '#a8842c', 5); pa(r, 'M-130,0 Q-120,60 0,64 Q120,60 130,0 L110,0 Q90,36 0,38 Q-90,36 -110,0Z', '#e2ae3a', 6); el(r, 0, 10, 24, 34, '#e2ae3a', 6); for (const x of [-120, -62, 62, 120]) { const y = Math.abs(x) > 100 ? 0 : 38; re(r, x - 9, y - 46, 18, 42, '#fbf3e4', 5); pa(r, `M${x},${y - 78} q14,18 0,32 q-14,-14 0,-32Z`, '#ffd23f', 4); } for (const x of [-90, -30, 30, 90]) pa(r, `M${x},62 l8,18 l-8,14 l-8,-14Z`, '#cfeaff', 4); return r; }
  function chaise(g, x, y, s = 1, rot = 0, col = '#8c2f36') { const r = G(g); li(r, 'M-44,0 V-96 M44,0 V-96 M-36,-20 V-96 M36,-20 V-96', OL, 13); re(r, -54, -112, 108, 24, col, 6, 8); re(r, -50, -230, 100, 104, col, 6, 14); li(r, 'M-40,-126 V-112 M40,-126 V-112', OL, 11); tf(r, x, y, s, s, rot); return r; }
  function rue(g, svg, o) {
    const y = o.y || 1080, q = FX.rnd(o.graine || 3); re(g, -900, -500, 2900, y + 500, lin(svg, ...o.ciel), 0);
    if (o.astre) { el(g, ...o.astre, 0); }
    if (o.etoiles) FX.stars(g, 60, 1080, 700, 4, .8);
    let x = -820, i = 0; while (x < 1900) {
      const w = 220 + q() * 90, h = (o.haut || 640) + q() * 220, c = o.murs[i++ % o.murs.length]; re(g, n1(x), n1(y - h), n1(w), n1(h + 4), c, 7); pa(g, `M${n1(x - 14)},${n1(y - h)} L${n1(x + 24)},${n1(y - h - 70)} H${n1(x + w - 24)} L${n1(x + w + 14)},${n1(y - h)}Z`, o.toit, 7); re(g, n1(x + w * .65), n1(y - h - 120), 34, 60, o.toit, 6);
      for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) { const X = n1(x + 34 + k * (w / 2 - 8)), Y = n1(y - h + 40 + r * 155), on = q() < (o.lum ?? .2); if (Y > y - 210) continue; re(g, X, Y, 56, 86, on ? '#ffdc7a' : o.vitre, 6); re(g, X - 18, Y - 2, 18, 90, o.volet, 5); re(g, X + 56, Y - 2, 18, 90, o.volet, 5); li(g, `M${X + 28},${Y} v86`, OL, 4); }
      re(g, n1(x + w * .36), y - 150, 72, 150, o.volet, 7, 6); el(g, n1(x + w * .36 + 58), y - 74, 5, 5, '#ffd23f', 3); x += w + 4;
    }
    re(g, -900, y, 2900, 70, o.trottoir, 7); let d = ''; for (let X = -880; X < 2000; X += 110) d += `M${X},${y} l-30,70 `; li(g, d, OL, 4, { opacity: .35 });
    re(g, -900, y + 70, 2900, 1200, lin(svg, o.route, o.route2 || '#1b1826'), 0); li(g, `M-900,${y + 330} H2000`, '#fff', 14, { 'stroke-dasharray': '130 90', opacity: .3 });
  }
  const RUES = {
    matin: { ciel: ['#6fc0ea', '#bfe6f2', '#ffe9c2'], murs: ['#f2c891', '#e9a48a', '#f5e0b0', '#a9cdb6'], toit: '#8a4a4a', vitre: '#6d93ad', volet: '#4c8a86', trottoir: '#d9cfc0', route: '#7b7a88', route2: '#4b4a5a', lum: 0 },
    nuit: { ciel: ['#0b1030', '#1b2455', '#33407c'], murs: ['#2b3260', '#363a6c', '#252c55', '#3d3f72'], toit: '#181a38', vitre: '#1a2148', volet: '#1b2146', trottoir: '#4a4f7a', route: '#2c305a', route2: '#10122a', lum: .22, etoiles: 1 },
    aube: { ciel: ['#6a4fa0', '#f58aa8', '#ffd39a'], murs: ['#c9708e', '#e08f86', '#a9629a', '#eaa892'], toit: '#5a3468', vitre: '#ffd9a8', volet: '#7a3f7c', trottoir: '#e8b0a8', route: '#a06a8c', route2: '#54325e', lum: .15 },
    soir: { ciel: ['#5a2a5e', '#e8663c', '#ffc25a'], murs: ['#a8502e', '#8a3f34', '#bf6a34'], toit: '#4a2030', vitre: '#ffcf6a', volet: '#5a2a34', trottoir: '#c98048', route: '#8a4a34', route2: '#3a1c24', lum: .5 },
    orage: { ciel: ['#3c4460', '#6d7690', '#a3a08c'], murs: ['#7d7484', '#8a7a74', '#6d7484'], toit: '#3a3448', vitre: '#4a5470', volet: '#4a4a62', trottoir: '#8d8a92', route: '#55536a', route2: '#26243a', lum: .1 },
  };
  // cabine vue à travers le pare-brise. Conducteur à droite de l'image, passager à gauche. Rend les couches.
  function cabine(g, svg, o = {}) {
    const n = o.nuit !== false, r = G(g); re(r, -300, -200, 1700, 2300, n ? lin(svg, '#1c2350', '#2b3270', '#171a3c') : lin(svg, '#e8d4a0', '#c9a873', '#8a6a48'), 0);
    re(r, 330, 400, 420, 190, n ? '#0e1233' : '#9fd0e6', 9, 24); const vitre = G(r);
    for (const x of [130, 560]) { re(r, x, 600, 390, 760, n ? '#4a3a6a' : '#a0614a', 9, 60); li(r, `M${x + 90},690 V1200 M${x + 195},680 V1200 M${x + 300},690 V1200`, n ? '#382b54' : '#7d4636', 8); re(r, x + 105, 500, 180, 120, n ? '#4a3a6a' : '#a0614a', 9, 34); }
    const pl = G(r), dev = G(r);
    pa(r, 'M-300,-200 H60 V420 Q50,900 40,1300 H-300Z', n ? '#8d7a3e' : JAUNE, 9); pa(r, 'M1400,-200 H1020 V420 Q1030,900 1040,1300 H1400Z', n ? '#8d7a3e' : JAUNE, 9); pa(r, 'M-300,-200 H1400 V300 Q540,250 -300,300Z', n ? '#8d7a3e' : JAUNE, 9);
    const bord = G(r); r.appendChild(dev); pa(bord, 'M-300,1230 Q540,1160 1400,1230 V2200 H-300Z', n ? '#2a2448' : '#6b4a3a', 9); re(bord, 170, 1262, 260, 60, n ? '#1b1734' : '#4a3228', 6, 14); li(bord, 'M-300,1700 Q540,1630 1400,1700', OL, 8); pa(bord, 'M-300,1720 Q540,1650 1400,1720 V2300 H-300Z', n ? '#7d6c38' : JAUNE, 9);
    return { r, vitre, pl, dev, bord };
  }
  function volant(g) { const r = G(g); el(r, 0, 0, 158, 66, 'none', 0, { stroke: OL, 'stroke-width': 42 }); el(r, 0, 0, 158, 66, 'none', 0, { stroke: '#5b5070', 'stroke-width': 26 }); pa(r, 'M-150,4 Q0,-20 150,4 L40,30 H-40Z', '#5b5070', 6); el(r, 0, 6, 46, 28, '#e8343d', 7); return r; }
  // étincelles / éclats qui partent d'un point
  function eclats(c, g, x, y, at, cols, n = 14, v = 500, seed = 2, dur = .7, grav = 900) {
    const q = FX.rnd(seed), L = [...Array(n)].map(() => [q() * 6.28, .4 + q() * .8, 8 + q() * 14, q() * 400]), e = L.map((l, i) => pa(g, `M${-l[2]},0 L0,${-l[2] * .5} L${l[2]},0 L0,${l[2] * .5}Z`, cols[i % cols.length], 4)), A = T(at);
    c.on(t => { const d = t - A, on = d >= 0 && d < dur; e.forEach((p, i) => { vis(p, on); if (on) { const l = L[i]; tf(p, x + cos(l[0]) * v * l[1] * d, y + sin(l[0]) * v * l[1] * d + grav * d * d * .5, 1 - d / dur * .7, undefined, l[3] + d * 500); } }); });
  }
  // nuage de poussière cartoon
  function nuage(c, g, x, y, at, col = '#e3c79a', s = 1, dur = .8, seed = 4) {
    const q = FX.rnd(seed), L = [...Array(9)].map(() => [(q() - .5) * 2, -q(), 26 + q() * 34]), A = T(at), e = L.map(l => el(g, 0, 0, l[2], l[2], col, 5));
    c.on(t => { const k = (t - A) / dur, on = k >= 0 && k < 1; e.forEach((p, i) => { vis(p, on); if (on) { const l = L[i], z = eout(k); tf(p, x + l[0] * 170 * s * z, y + l[1] * 120 * s * z, s * (.4 + z) * (1 - k * .5)); p.style.opacity = 1 - k * k; } }); });
  }
  // ------------------------------------------------------------------ partie 2 : décors et accessoires
  const ATEL = {
    vieux: { mur: ['#35424e', '#5b6b70', '#414a50'], br: '#2c3740', sol: ['#5f4d42', '#2a201f'], bois: '#7a5230', boisD: '#54361f', vit: '#9cc0c8', out: '#8c98a5' },
    nuit: { mur: ['#1c2340', '#323a5e', '#262b48'], br: '#171c35', sol: ['#3a3040', '#17121f'], bois: '#6a452c', boisD: '#432a1c', vit: '#46609c', out: '#66708a' },
    sepia: { mur: ['#d9ac6c', '#f3d9a2', '#cf9c5a'], br: '#b98a4c', sol: ['#b07a40', '#6a421e'], bois: '#9a6530', boisD: '#6d431c', vit: '#fff3cc', out: '#7a6a58' },
    neuf: { mur: ['#ffd98c', '#ffe9b8', '#ffc873'], br: '#efb868', sol: ['#c9844a', '#7d4a28'], bois: '#b8743a', boisD: '#855024', vit: '#a5e0f5', out: '#5c7a94' },
  };
  // atelier : murs de brique, fenêtre (rendue pour y mettre un ciel), outils au mur
  function atelier(g, svg, mode = 'vieux', o = {}) {
    const p = ATEL[mode], y = o.y || 1080, q = FX.rnd(8); re(g, -600, -400, 2300, y + 400, lin(svg, ...p.mur), 0);
    let d = ''; for (let i = 0; i < 90; i++) { const X = -500 + Math.floor(q() * 20) * 100, Y = -100 + Math.floor(q() * 28) * 42; if (Y < y - 50) d += `M${X},${Y} h84 v34 h-84Z `; } li(g, d, p.br, 5, { opacity: .7 });
    let fen = null; if (o.fenetre !== 0) { const [fx, fy, fw, fh] = o.fenetre || [360, 380, 360, 330]; const D = `M${fx},${fy} h${fw} v${fh} h${-fw}Z`; pa(g, D, p.vit, 0); fen = G(g, { 'clip-path': clip(svg, D) }); pa(g, D, 'none', 14); li(g, `M${fx + fw / 2},${fy} v${fh} M${fx},${fy + fh / 2} h${fw}`, OL, 9); re(g, fx - 24, fy + fh, fw + 48, 24, p.bois, 7, 4); if (mode === 'vieux' || mode === 'nuit') li(g, `M${fx},${fy + 90} l70,30 l-20,60 M${fx + 70},${fy + 120} l60,-40`, '#e8f4f5', 4, { opacity: .7 }); }
    for (const [X, Y] of o.etageres || [[-60, 520], [800, 500]]) {
      re(g, X, Y, 340, 22, p.bois, 7, 4); re(g, X, Y + 190, 340, 22, p.bois, 7, 4);
      for (let i = 0; i < 5; i++) { const x = X + 34 + i * 62, h = 40 + q() * 60; if (i % 2) re(g, x, n1(Y - h), 40, n1(h), [p.out, p.boisD, '#b8863a'][Math.floor(q() * 3)], 5, 5); else { el(g, x + 20, Y - 27, 26, 26, '#c9973a', 5); el(g, x + 20, Y - 27, 9, 9, p.boisD, 4); } }
      const ou = `M${X + 40},${Y + 34} v90 m-18,0 h36 M${X + 120},${Y + 34} v110 M${X + 200},${Y + 34} v70 m-20,0 q20,40 40,0 M${X + 280},${Y + 34} v100`; li(g, ou, OL, 17); li(g, ou, p.out, 8);
    }
    re(g, -600, y, 2300, 1200, lin(svg, ...p.sol), 0); li(g, `M-600,${y} H1700`, OL, 8); let e = ''; for (let i = -10; i <= 10; i++) e += `M${540 + i * 90},${y} L${540 + i * 330},${y + 900} `; li(g, e, p.boisD, 5, { opacity: .5 });
    return { fen, p };
  }
  function etabli(g, x, y, w, h, col = '#7a5230', colD = '#54361f') { const r = G(g); for (const X of [x + 24, x + w - 74]) re(r, X, y + 30, 50, h - 30, colD, 8); re(r, x - 20, y, w + 40, 52, col, 8, 6); li(r, `M${x + 30},${y + 18} h${n1(w * .4)} M${x + w * .55},${y + 32} h${n1(w * .3)}`, colD, 5); return r; }
  function tribunal(g, svg, o = {}) {
    const y = o.y || 1060; re(g, -700, -400, 2500, y + 400, lin(svg, '#4a2230', '#96503a', '#743828'), 0);
    for (let x = -650; x < 1750; x += 200) { re(g, x, 340, 168, y - 560, 'none', 0, 6, { stroke: '#5a2824', 'stroke-width': 8 }); re(g, x, y - 180, 168, 150, 'none', 0, 6, { stroke: '#5a2824', 'stroke-width': 8 }); }
    for (const x of [-320, 0, 960, 1280]) { re(g, x, 200, 110, y - 200, lin(svg, '#f3dcb4', '#d9b27e'), 8); li(g, `M${x + 32},260 V${y - 60} M${x + 62},260 V${y - 60}`, '#b98a58', 6); re(g, x - 20, y - 50, 150, 50, '#e8c796', 8); }
    if (o.balance !== 0) { const b = G(g, { transform: `translate(540,${o.by || 470})` }), D = 'M0,-90 V140 M-110,-50 H110 M-110,-50 l-40,100 M-110,-50 l40,100 M110,-50 l-40,100 M110,-50 l40,100 M-50,140 H50'; el(b, 0, 40, 180, 180, '#7a3a2c', 8); li(b, D, OL, 20); li(b, D, '#ffc83a', 10); for (const s of [-1, 1]) pa(b, `M${s * 110 - 48},50 h96 q-10,44 -48,44 q-38,0 -48,-44Z`, '#ffc83a', 6); }
    re(g, -700, y, 2500, 1100, lin(svg, '#d9a76a', '#8a5530'), 0); li(g, `M-700,${y} H1800`, OL, 8); let d = ''; for (let i = -9; i < 10; i += 2) d += `M${540 + i * 100},${y} L${640 + i * 100},${y} L${540 + (i + 1) * 340},${y + 800} L${540 + i * 340},${y + 800}Z `; pa(g, d, '#b57a44', 0, { opacity: .55 });
  }
  // haut pupitre de la juge ; (x, y) = bas au milieu
  function pupitre(g, x, y, w = 560, h = 330) { const r = G(g, { transform: `translate(${x},${y})` }); re(r, -w / 2, -h, w, h, '#7a3a24', 9); for (let i = 0; i < 3; i++) re(r, n1(-w / 2 + 26 + i * (w - 26) / 3), -h + 74, n1((w - 26) / 3 - 26), h - 110, '#8f4a2e', 6, 6); re(r, -w / 2 - 26, -h - 14, w + 52, 50, '#a8603a', 9, 8); return r; }
  // public : têtes simples en [x, y, taille] ; mode(t) = calme | oh | pleure
  function gens(c, g, L, mode = () => 'calme') {
    const q = FX.rnd(17), P1 = ['#f0c8a0', '#8a5a3c', '#d9a074', '#5e3a26', '#f5d6b8'], H = ['#3a2416', '#8a4a22', '#1f1826', '#c9a24a', '#9a9ca8'], V = ['#3a8a7a', '#c9553a', '#4a62a8', '#d9a23a', '#7a4a8a', '#5a9a4a'];
    const A = L.map(([x, y, s = 1], n) => {
      const r = G(g), i = (n * 3 + 1) % 5, h = (n * 2 + Math.floor(q() * 2)) % 5; pa(r, 'M-72,190 V74 Q-66,34 0,32 Q66,34 72,74 V190Z', V[(n * 5 + Math.floor(n / 6)) % 6], 6); el(r, 0, 0, 44, 48, P1[i], 6); pa(r, q() < .5 ? 'M-46,2 C-56,-70 56,-70 46,2 Q30,-30 0,-28 Q-30,-28 -46,2Z' : 'M-46,40 C-70,-80 70,-80 46,40 Q50,-26 6,-30 Q-40,-28 -46,40Z', H[h], 5);
      const y1 = [el(r, -15, 0, 6, 7, OL, 0), el(r, 17, 0, 6, 7, OL, 0)], oh = G(r), ca = li(r, 'M-10,24 Q1,28 12,24', OL, 5), pl = G(r); for (const X of [-15, 17]) { el(oh, X, -2, 12, 14, '#fff', 4); el(oh, X, -2, 4, 4, OL, 0); } el(oh, 1, 27, 10, 14, '#3a0d14', 4);
      li(pl, 'M-22,0 q7,7 14,0 M10,0 q7,7 14,0 M-10,28 Q1,18 12,28', OL, 5); const la = li(pl, 'M-16,10 V30 M18,10 V30', '#8fd3ff', 7, { 'stroke-dasharray': '12 9' });
      return { r, x, y, s, f: q() * 6, y1, oh, ca, pl, la };
    });
    c.on(t => A.forEach(a => { const m = mode(t), up = m === 'oh' ? 26 + 20 * Math.abs(sin(t * 9 + a.f)) : m === 'pleure' ? 4 * sin(t * 12 + a.f) : 5 * sin(t * 2.4 + a.f); tf(a.r, a.x, a.y - up * a.s, a.s, a.s, sin(t * 1.6 + a.f) * 3); vis(a.oh, m === 'oh'); vis(a.ca, m === 'calme'); vis(a.pl, m === 'pleure'); a.y1.forEach(e => { vis(e, m === 'calme'); e.setAttribute('ry', (t + a.f) % 3 < .1 ? 1 : 7); }); a.la.setAttribute('stroke-dashoffset', n1(-t * 60)); }));
  }
  function bougie(g) {
    const r = G(g), ha = el(r, 0, -120, 150, 150, '#ffb347', 0, { opacity: .22 }); re(r, -20, -74, 40, 78, '#fbf3e4', 6, 6); pa(r, 'M-40,0 H40 L30,18 H-30Z', '#c9973a', 6); li(r, 'M0,-76 v-12', OL, 5);
    const f = G(r); pa(f, 'M0,-62 Q30,-22 0,0 Q-30,-22 0,-62Z', '#ff9a1f', 5); pa(f, 'M0,-36 Q14,-14 0,-2 Q-14,-14 0,-36Z', '#ffe98a', 0); const fu = li(r, '', '#c9ccd2', 7, { opacity: .8 });
    return { g: r, set(x, y, s, t, on = 1) { tf(r, x, y, s, s); vis(f, on > .05); ha.setAttribute('opacity', ((.2 + .04 * sin(t * 13)) * on).toFixed(3)); f.setAttribute('transform', `translate(0,-86) rotate(${n1(sin(t * 9) * 7)}) scale(${((.9 + .12 * sin(t * 17)) * on).toFixed(3)})`); fu.setAttribute('d', on > .05 ? '' : `M0,-92 q${n1(18 * sin(t * 4))},-26 0,-50 t0,-50 t0,-50`); } };
  }
  // roue dentée centrée en (0, 0)
  function engrenage(g, r0, n, col = '#e2ae3a', colD = '#8a5f14') {
    const r = G(g), w = Math.PI / n; let d = ''; for (let i = 0; i < n; i++) for (const [k, m] of [[-.55, .84], [-.36, 1.06], [.36, 1.06], [.55, .84]]) { const a = i / n * Math.PI * 2 + k * w; d += (d ? 'L' : 'M') + n1(cos(a) * r0 * m) + ',' + n1(sin(a) * r0 * m); }
    const e = Math.min(7, r0 * .11 + 2); pa(r, d + 'Z', col, e); el(r, 0, 0, r0 * .58, r0 * .58, colD, e * .7); el(r, 0, 0, r0 * .42, r0 * .42, col, 0); el(r, 0, 0, r0 * .16, r0 * .16, '#2a2333', e * .7); li(r, `M${n1(r0 * .28)},0 h${n1(r0 * .2)}`, colD, e); return r;
  }
  // la fameuse serrure de laiton, 200 de large, centrée
  function serrure(g) {
    const r = G(g), an = 'M-54,-70 V-110 A54,54 0 0,1 54,-110 V-70'; li(r, an, OL, 38); li(r, an, '#dfe5ec', 22); re(r, -100, -74, 200, 164, '#e2ae3a', 8, 22); re(r, -84, -58, 168, 132, '#c48f22', 5, 14); const a = G(r), b = G(r); engrenage(a, 40, 9, '#ffd667'); engrenage(b, 27, 7, '#f0bd4a'); pa(r, 'M-14,58 L-8,40 a13,13 0 1,1 16,0 L14,58Z', '#2a2333', 5); li(r, 'M-90,-40 V-56 Q-88,-64 -76,-64', '#fff3c4', 6);
    return { g: r, set(x, y, s, t, rot = 0) { tf(r, x, y, s, s, rot); a.setAttribute('transform', `translate(-34,-12) rotate(${n1(t * 70)})`); b.setAttribute('transform', `translate(33,-26) rotate(${n1(-t * 90 + 20)})`); } };
  }
  // plan bleu de la serrure, centré, signé en bas
  function planBleu(g, w = 640, h = 480) {
    const r = G(g), k = w / 640; pa(r, `M${-w / 2},${-h / 2} q${w / 4},-14 ${w / 2},0 t${w / 2},0 L${w / 2 + 6},${h / 2} q${-w / 4},16 ${-w / 2},2 t${-w / 2 - 10},0Z`, '#2f6fae', 8);
    let d = ''; for (let x = -w / 2 + 40; x < w / 2; x += 40) d += `M${x},${-h / 2 + 12} V${h / 2 - 12} `; for (let y = -h / 2 + 40; y < h / 2; y += 40) d += `M${-w / 2 + 10},${y} H${w / 2 - 10} `; li(r, d, '#5b94cc', 2.5);
    pa(r, `M${-w / 2 + 4},${h / 2 - 6} l0,-70 q40,30 90,72Z M${w / 2},${-h / 2 + 4} l-80,0 q50,30 82,80Z`, '#d9b878', 0, { opacity: .75 });
    const z = G(r, { transform: `translate(${-w * .19},${-h * .06}) scale(${1.25 * k})` }); li(z, 'M-54,-60 V-86 A54,54 0 0,1 54,-86 V-60 M-34,-60 V-84 A34,34 0 0,1 34,-84 V-60 M-90,-60 H90 V84 H-90Z M-62,10 a34,34 0 1,0 68,0 a34,34 0 1,0 -68,0 M20,-10 a22,22 0 1,0 44,0 a22,22 0 1,0 -44,0', '#f2f8ff', 6);
    li(r, `M${w * .2},${-h * .28} h${w * .2} M${w * .2},${-h * .2} h${w * .15} M${w * .2},${-h * .12} h${w * .22}`, '#f2f8ff', 6);
    tx(r, '12 mai 1996', w * .27, h * .08, 42 * k, '#ffe08a'); tx(r, 'Anselme Tavernel', w * .13, h * .36, 70 * k, '#fff'); li(r, `M${-w * .16},${h * .42} q${w * .14},-14 ${w * .28},0 t${w * .28},-6`, '#ffe08a', 7); return r;
  }
  // atelier vu de dehors, (x, y) = bas au milieu, toit entre y-590 et y-420 ; neuf = repeint et fleuri
  function facade(g, svg, x, y, neuf) {
    const r = G(g, { transform: `translate(${x},${y})` }), c = neuf ? '#f08a5a' : '#8f4a3a', d = neuf ? '#d96f42' : '#6d342a'; re(r, -400, -430, 800, 430, c, 9); const q = FX.rnd(4); let b = ''; for (let i = 0; i < 34; i++) b += `M${-380 + Math.floor(q() * 11) * 66},${-400 + Math.floor(q() * 12) * 30} h50 v22 h-50Z `; li(r, b, d, 5);
    pa(r, 'M-450,-420 L-330,-590 H330 L450,-420Z', neuf ? '#3f8fb0' : '#4a4055', 9); li(r, 'M-390,-470 H390 M-350,-530 H350', neuf ? '#2f7290' : '#352d40', 6);
    for (const X of [-330, 170]) {
      re(r, X, -330, 160, 170, neuf ? '#c5f0ff' : '#e8b45a', 9); li(r, `M${X + 80},-330 v170 M${X},-245 h160`, OL, 7);
      if (!neuf) li(r, `M${X + 10},-320 L${X + 150},-190 M${X + 4},-190 L${X + 154},-290`, '#6a4a30', 18);
      else { re(r, X - 14, -160, 188, 34, '#7a4a2c', 7); for (let i = 0; i < 5; i++) { el(r, X + 10 + i * 35, -176, 17, 17, ['#ff5a7a', '#ffd23f', '#ff8fd0'][i % 3], 5); el(r, X + 10 + i * 35, -176, 5, 5, '#fff', 0); } }
    }
    re(r, -110, -300, 220, 300, neuf ? '#2fa88a' : '#5a3a2a', 9); li(r, 'M0,-300 V0', OL, 7); el(r, 22, -140, 9, 9, '#ffc83a', 4); return r;
  }
  // façade à colonnes et marches ; première marche en y
  function marches(g, svg, y, ciel, pierre = ['#f3e3c4', '#d9bf94', '#b8986c']) {
    re(g, -600, -400, 2300, 2700, lin(svg, ...ciel), 0); const t = G(g); pa(t, 'M-120,470 L540,250 L1200,470Z', pierre[0], 9); re(t, -120, 470, 1320, 60, pierre[1], 9); re(t, -80, 530, 1240, y - 530, pierre[2], 0);
    re(t, 415, 680, 250, y - 680, '#5a3324', 9); li(t, `M540,680 V${y}`, OL, 7); for (const x of [-60, 180, 790, 1030]) { re(t, x, 530, 110, y - 530, lin(svg, pierre[0], pierre[1]), 8); li(t, `M${x + 34},560 V${y - 30} M${x + 70},560 V${y - 30}`, pierre[2], 6); }
    for (let i = 0; i < 12; i++) re(g, -200 - i * 60, y + i * 74, 1480 + i * 120, 82, i % 2 ? pierre[1] : pierre[0], 8); return t;
  }
  const W = Toon.P;
  return { E, G, pa, li, el, re, tx, tf, vis, clip, lin, hexmix, lerp, n1, OL, p01, so, si, chute, mel, plan, mot, Perso, pigeon, mouche, araignee, coffre, billet, mallette, balai, sandwich, diable, camion, voiture, main, salle, poussiere, lustre, chaise, rue, RUES, cabine, volant, eclats, nuage, atelier, etabli, tribunal, pupitre, gens, bougie, engrenage, serrure, planBleu, facade, marches, JAUNE, JAUNE2, ST, P: W };
};

// LE CANARD de « Le canard a tout vu » : témoin et narrateur de toutes les histoires. Dessin original et fixe : ne jamais le redessiner ailleurs.
//   const c = new Canard(groupe);   c.set({x, y, s, dir, t, face, parle, bras, penche, saut, regard, carnet, sq});
// x, y = le bas des pattes. s = 1 : environ 520 px de haut, 330 de large. dir 1 regarde à droite, -1 à gauche. t = le temps (respiration, clignements).
// face : neutre, malin, choc, rire, jaloux, peur, triste, fier.   parle : 0..1 (ouverture du bec) ; Canard.voix(S, t) la donne tout seul, en rythme avec la voix.
// bras : [gauche, droite] en degrés, 0 = le long du corps, 90 = à l'horizontale, 170 = en l'air.   carnet : true = il prend des notes.   regard : [-1..1, -1..1].
(() => {
  const OL = '#17111b', PLUME = '#19b5b0', OMBRE = '#0f8a8c', VENTRE = '#c9f4ea', BEC = '#ff9d1e', BECD = '#d97706', ROUGE = '#e8343d', ROUGED = '#b5222b';
  const n = (x) => Math.round(x * 10) / 10, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const P = (d, f, sw = 8, x = '') => `<path d="${d}" fill="${f}" ${sw ? `stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${x}/>`;
  const C = (x, y, rx, ry, f, sw = 8, a = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(Math.max(0, rx))}" ry="${n(Math.max(0, ry))}" fill="${f}" ${sw ? `stroke="${OL}" stroke-width="${sw}"` : ''} ${a}/>`;
  const G = (s, x = 0, y = 0, r = 0, k = '1') => `<g transform="translate(${n(x)},${n(y)}) rotate(${n(r)}) scale(${k})">${s}</g>`;
  // sourcils [hauteur, pente], paupière du haut et du bas (0..1), taille de la pupille, bec : ouverture au repos et coin (+ = sourire)
  const F = {
    neutre: { b: [0, 0], h: .12, l: 0, p: 1, o: 0, c: 4 }, malin: { b: [2, 14], h: .4, l: .12, p: 1, o: .06, c: 16 }, choc: { b: [-26, -6], h: 0, l: 0, p: .5, o: 1, c: -4 },
    rire: { b: [-14, -6], h: 0, l: 0, p: 1, o: .8, c: 18, ferme: 1 }, jaloux: { b: [8, 20], h: .46, l: .18, p: .85, o: 0, c: -14 }, peur: { b: [-20, -20], h: 0, l: 0, p: .45, o: .35, c: -14 },
    triste: { b: [-8, -22], h: .3, l: 0, p: 1.1, o: 0, c: -16 }, fier: { b: [-8, 4], h: .34, l: 0, p: 1, o: .1, c: 18 },
  };
  class Canard {
    constructor(parent) { this.root = document.createElementNS('http://www.w3.org/2000/svg', 'g'); this.root.setAttribute('class', 'canard'); parent.appendChild(this.root); }
    static voix(S, t) { for (let i = 0; i < (window.NB || 0); i++) { const a = S.T('L' + i), b = S.T('L' + i + 'e'); if (t >= a && t < b) return .25 + .6 * Math.abs(Math.sin((t - a) * 13.5)) * (.7 + .3 * Math.sin((t - a) * 5.3)); } return 0; }
    set(o = {}) {
      const { x = 540, y = 1250, s = 1, dir = 1, t = 0, face = 'neutre', parle = 0, bras = [12, 12], penche = 0, saut = 0, regard = [0, 0], carnet = false, sq = 1 } = o, f = F[face] || F.neutre;
      const res = Math.sin(t * 2.6), clin = f.ferme || ((t + .9) % 3.3) < .11 ? 1 : 0, bec = cl(Math.max(f.o, parle)), ky = sq * (1 + .012 * res), kx = 1 / Math.sqrt(ky);
      const aile = (cote) => { const a = bras[cote < 0 ? 0 : 1] || 0; return G(P('M-20,-14 C-46,20 -44,96 -10,142 C-4,152 8,152 12,142 L18,124 L28,134 C36,138 42,130 40,120 C48,72 44,14 20,-14 C8,-26 -8,-26 -20,-14 Z', PLUME) + P('M-14,60 C-14,96 -4,118 6,132', 'none', 6, `style="stroke:${OMBRE}"`), cote * 104, -206, -cote * a, `${cote},1`); };
      const patte = (px) => P(`M${px},-34 L${px},-12`, 'none', 26) + `<path d="M${px},-34 L${px},-12" stroke="${BEC}" stroke-width="12" stroke-linecap="round"/>` + P(`M${px - 12},-16 C${px - 44},-10 ${px - 44},4 ${px - 26},2 L${px - 8},-3 L${px + 10},4 L${px + 26},-3 L${px + 50},2 C${px + 62},0 ${px + 48},-14 ${px + 14},-18 Z`, BEC, 7);
      const queue = G(P('M0,0 C-40,-14 -66,-44 -74,-78 C-52,-70 -44,-66 -36,-58 C-38,-74 -36,-86 -30,-98 C-8,-74 10,-44 14,-14 Z', PLUME), -100, -86, 7 * Math.sin(t * 5));
      const corps = P('M-124,-150 C-132,-250 -70,-286 0,-286 C70,-286 132,-250 124,-150 C120,-60 74,-26 0,-26 C-74,-26 -120,-60 -124,-150 Z', PLUME) + P('M-74,-140 C-76,-214 -40,-234 6,-234 C56,-234 88,-206 84,-136 C80,-72 50,-44 4,-44 C-44,-44 -72,-74 -74,-140 Z', VENTRE, 0) + P('M-104,-196 C-116,-120 -92,-66 -50,-46 C-96,-54 -122,-96 -118,-150 Z', OMBRE, 0, 'opacity=".55"');
      const echarpe = G(P('M0,0 C10,34 -8,64 8,104 L46,96 C38,60 52,34 40,-4 Z', ROUGE, 7) + P('M8,82 L42,75', 'none', 6, 'style="stroke:#ffd23f"'), 52, -236, 8 * Math.sin(t * 3.1) - 6) + P('M-98,-262 C-60,-222 60,-222 100,-262 C112,-240 108,-216 94,-206 C50,-178 -50,-178 -94,-206 C-108,-216 -112,-240 -98,-262 Z', ROUGE) + P('M-84,-214 C-46,-192 46,-192 84,-214', 'none', 6, `style="stroke:${ROUGED}"`);
      const houppe = G(P('M-26,8 C-48,-26 -44,-58 -22,-72 C-22,-52 -16,-44 -8,-36 C-10,-66 4,-92 30,-98 C22,-78 24,-62 28,-46 C36,-60 50,-66 66,-62 C52,-46 46,-20 30,8 Z', PLUME), 0, -452, 5 * Math.sin(t * 4.2));
      const tete = P('M-122,-356 C-126,-430 -70,-470 4,-470 C80,-470 130,-428 126,-354 C122,-280 74,-244 2,-244 C-70,-244 -118,-284 -122,-356 Z', PLUME) + P('M-110,-388 C-122,-322 -92,-268 -40,-252 C-88,-256 -122,-300 -120,-356 Z', OMBRE, 0, 'opacity=".5"') + C(-84, -300, 20, 13, '#ff8fa0', 0, 'opacity=".7"') + C(106, -300, 14, 12, '#ff8fa0', 0, 'opacity=".7"');
      const ouv = 58 * bec, coin = f.c;
      const becs = (bec > .03 ? P(`M-26,-292 C-22,${n(-262 + ouv * .9)} 20,${n(-248 + ouv)} 50,${n(-250 + ouv)} C84,${n(-252 + ouv)} 104,${n(-268 + ouv * .8)} 108,-292 Z`, BECD) + P(`M2,-282 C10,${n(-268 + ouv * .7)} 72,${n(-268 + ouv * .7)} 84,-282 Z`, '#7a1420', 0) + (bec > .3 ? C(44, -268 + ouv * .52, 24, 9 + 8 * bec, '#ff6f7d', 0) : '') : '') + P(`M-44,${n(-292 - coin)} C-20,-326 6,-336 40,-336 C76,-336 108,-324 128,${n(-292 - coin)} C132,-282 124,-272 112,-274 C70,-264 14,-264 -28,-274 C-42,-272 -50,-282 -44,${n(-292 - coin)} Z`, BEC) + C(24, -314, 5, 3.5, OL, 0) + C(62, -314, 5, 3.5, OL, 0);
      const volet = (cx, r, h, haut) => { if (!h || clin) return ''; const y = n(-374 - haut * (r - 2 * r * h)), w = n(Math.sqrt(Math.max(0, r * r - (r - 2 * r * h) ** 2))); return P(`M${cx - w},${y} A${r},${r} 0 ${h > .5 ? 1 : 0} ${haut > 0 ? 1 : 0} ${cx + w},${y} Z`, PLUME, 7); };   // paupière
      const oeil = (cx, r, i) => { const px = cx + 20 * cl(regard[0], -1, 1) + 6, py = -374 + 18 * cl(regard[1], -1, 1);
        const dedans = clin ? P(`M${cx - r * .5},-368 Q${cx},${f.ferme ? -398 : -352} ${cx + r * .5},-368`, 'none', 9) : C(px, py, 19 * f.p, 22 * f.p, OL, 0) + C(px + 7, py - 9, 6.5 * Math.max(.7, f.p), 7 * Math.max(.7, f.p), '#fff', 0)
          + volet(cx, r, f.h, 1) + volet(cx, r, f.l, -1);
        return C(cx, -374, r, r, '#fff', 0) + dedans + `<circle cx="${cx}" cy="-374" r="${r}" fill="none" stroke="${OL}" stroke-width="13"/><circle cx="${cx}" cy="-374" r="${r}" fill="none" stroke="#ffd23f" stroke-width="4"/>` + P(`M${cx - r * .62},-396 Q${cx - r * .5},-412 ${cx - r * .28},-418`, 'none', 5, 'style="stroke:#fff" opacity=".9"')
          + G(P('M-30,0 Q0,-12 30,0', 'none', 11), cx, -374 - r - 18 + f.b[0], i ? -f.b[1] : f.b[1]); };
      const yeux = oeil(-46, 55, 0) + oeil(76, 55, 1) + P('M9,-380 Q15,-390 21,-380', 'none', 10);
      const main = carnet ? G(P('M-40,-54 L40,-54 L40,54 L-40,54 Z', '#ffd23f') + P('M-26,-26 L26,-26 M-26,-4 L26,-4 M-26,18 L10,18', 'none', 5) + P('M-28,-62 L-28,-46 M0,-62 L0,-46 M28,-62 L28,-46', 'none', 7), 118, -120, -8) + G(P('M-6,40 L-6,-34 L0,-50 L6,-34 L6,40 Z', '#fff', 5) + P('M-6,40 L6,40', 'none', 9, `style="stroke:${ROUGE}"`), 150 + 5 * Math.sin(t * 17), -150 + 4 * Math.cos(t * 13), 28) : '';
      this.root.setAttribute('transform', `translate(${n(x)},${n(y - saut)}) scale(${(s * dir * kx).toFixed(4)},${(s * ky).toFixed(4)})`);
      this.root.innerHTML = `<g transform="rotate(${n(penche)})">${queue}${patte(-52)}${patte(44)}${aile(-1)}${corps}${houppe}<g transform="rotate(${n(1.6 * Math.sin(t * 1.9) + (parle ? 2.2 * Math.sin(t * 9) : 0))} 0 -250)">${tete}${becs}${yeux}</g>${echarpe}${aile(1)}${main}</g>`;
      return this;
    }
  }
  window.Canard = Canard;
})();

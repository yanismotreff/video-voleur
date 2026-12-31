// Couverture : le frigo rose entrouvert, qui tremble ; deux yeux ronds brillent dedans.
window.COULEURS = ['#7fe3ff', '#2a2a86', '#ffffff'];
window.POSE = { face: 'choc', bras: [60, 130], regard: [1, -.4] };
window.illustration = (g) => {
  const { G, O, P, L, glace, billet, halo, etincelle } = C, fond = C.E('g', {}, g), corps = C.E('g', {}, g), devant = C.E('g', {}, g);
  fond.innerHTML = halo(720, 1130, 400, '#e8fbff', .95) + L('M462,900 q-26,40 0,80 M436,880 q-40,60 0,120 M976,880 q18,40 0,80', C.OL, 11);
  const yeux = O(-54, -218, 44, 48, '#fff', 8) + O(42, -218, 44, 48, '#fff', 8) + O(-47, -214, 17, 19, C.OL, 0) + O(35, -214, 17, 19, C.OL, 0) + O(-41, -222, 6, 6, '#fff', 0) + O(41, -222, 6, 6, '#fff', 0);
  const f = new C.Frigo(corps); f.set({ x: 772, y: 1385, s: 1.02, rot: 3, ouvert: 122, face: 'serre', lum: 'noir', t: .5, cordon: false, dedans: halo(30, -215, 170, '#4f8cff', .75) + yeux });
  devant.innerHTML = P('M650,1330 C700,1275 750,1310 790,1275 C830,1245 890,1290 920,1330 C940,1370 900,1392 840,1388 H690 C640,1390 620,1360 650,1330 Z', '#e8fbff', 8)
    + glace(930, 1235, .78, 22, 0, true) + glace(700, 1275, .7, -24, 1, true) + glace(835, 1290, .7, 10, 2, true) + billet(938, 1090, .72, -24) + billet(925, 1345, .8, 16) + billet(590, 1345, .8, -14) + etincelle(655, 1120, 24) + etincelle(500, 1080, 24);
};

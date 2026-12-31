// Couverture : la toque géante et la cuillère jaillissent du frigo dans les éclats de glace. Le pingouin n'est jamais montré.
// Place vraiment libre : x 480 à 990 sous le titre (y 1065 à 1390), et la colonne x 815 à 990 dès y 800.
window.COULEURS = ['#8fe6ff', '#1f6fd6', '#c9f4ff'];
window.POSE = { face: 'choc', bras: [20, 150], regard: [1, -.2] };
window.illustration = (g, S) => {
  const { G, E, eclat, glace, cuillere, toque, P, halo } = C, couche = s => { E('g', {}, g).innerHTML = s; };
  couche(halo(720, 1190, 300, '#ffffff', .95));
  new C.Frigo(E('g', {}, g)).set({ x: 640, y: 1385, s: .98, ouvert: 100, face: 'choc', regard: [.8, .6], t: 1, cordon: false, dedans: halo(0, -190, 220, '#ffffff', 1) });
  couche(cuillere(850, 1130, 1.25, 186, 0) + glace(905, 1225, 1.35, 10, 2) + toque(700, 1335, 1.0, 14)
    + P('M520,1345 Q550,1296 592,1324 Q630,1286 676,1320 Q724,1288 752,1326 Q790,1316 796,1356 Q660,1392 520,1345 Z', '#e9fbff', 8)
    + [[500, 1110, .8, 20], [775, 1090, .7, 140], [505, 1275, .7, 80], [820, 1365, .7, 200], [965, 1085, .6, 40]].map(a => eclat(...a)).join(''));
};

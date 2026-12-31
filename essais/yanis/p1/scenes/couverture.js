// Couverture : Yanis, assis par terre, serre contre lui son unique billet de 20 euros.
window.COULEURS = ['#ff7eb0', '#c92f73', '#ff9cc4'];
window.POSE = { face: 'choc', bras: [30, 30], regard: [.9, -.2] };
window.illustration = (g, S) => {
  const s = 1.27, x = 695, tete = 1014, y = new C.Yanis(C.E('g', {}, g)).assis(), bassin = tete + 244 * s;
  y.set({ turn: 1, tor: 0, v: 'choc', look: [-.1, .3], hd: 4, sueur: 1, blink: 0, main: [x - 112 * s, bassin - 52 * s], fmain: [x + 112 * s, bassin - 52 * s], devant: true, objet: C.tailleur() + C.billet20(0, -72, 1.75, -4) }, x, tete + y.H * s, 1, s, .3);
};

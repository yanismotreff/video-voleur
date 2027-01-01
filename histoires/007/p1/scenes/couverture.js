// Couverture : Hector, rouge et en sueur, brandit son parapluie sous un soleil géant.
window.COULEURS = ['#ffc65c', '#f58a1f', '#ffdc8a'];
window.POSE = { face: 'jaloux', bras: [12, 12], regard: [1, -.7], parle: 0 };
window.illustration = (g, S) => {
  const { E, P } = C, t = .35, calque = p => E('g', {}, p), a = calque(g);
  a.innerHTML = C.soleil(512, 900, 82, t);
  E('rect', { x: 380, y: 760, width: 640, height: 562 }, E('clipPath', { id: 'couvclip' }, g));
  const b = E('g', { 'clip-path': 'url(#couvclip)' }, g), dos = calque(b), H = new C.Hector(b, true, true), d = calque(g), m = [898, 1248];
  dos.innerHTML = C.parapluie(m[0], m[1], 1.02, -21);
  H.set({ turn: 1, v: 'gene', sueur: 1, look: [.2, -.6], main: [560, 1400, 1], fmain: [m[0], m[1], 1] }, 690, 1150 + H.H * 1.12, 1, 1.12, t);
  d.innerHTML = C.poing(m[0], m[1], 1.1, 0, C.PEAUR) + '<linearGradient id="sable" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#f39a3f"/><stop offset="1" stop-color="#f39a3f" stop-opacity="0"/></linearGradient>'
    + P('M404,1352 Q470,1326 560,1322 Q700,1300 830,1324 Q930,1330 986,1352 Q860,1390 700,1390 Q520,1390 404,1352 Z', 'url(#sable)', 0) + P('M404,1352 Q470,1326 560,1322 Q700,1300 830,1324 Q930,1330 986,1352', 'none', 8);   // le sable se fond dans le décor : il ne flotte pas
};

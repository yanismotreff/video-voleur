window.buildEpisode = (world, S) => {
  const { E, scene, ov, live, T } = S, K = '#17111b', bord = { stroke: K, 'stroke-width': 9, 'stroke-linejoin': 'round' };
  { const sc = scene(world, 's1', 'cut'), W = sc.cam; sc.svg.defs = sc.defs; FX.rect(W, 0, 0, 1080, 1920, FX.lin(sc.svg, [[0, '#4fb3ff'], [1, '#ffe08a']])); FX.skyline(W, -40, 1120, 1150, '#f08a4b', 5, 260, 560, '#fff3c4'); FX.rect(W, 0, 1150, 1080, 800, '#5b5470');
    live(sc, (g, t) => { for (let i = 0; i < 6; i++) FX.rect(g, ((i * 260 - t * 700) % 1560 + 1560) % 1560 - 240, 1290, 150, 18, '#ffd23f'); const c = E('g', { transform: `translate(${430 + 20 * Math.sin(t * 2)} ${1150 + 8 * Math.sin(t * 18)}) scale(1.35)` }, g); Chat.dessine(E, c, t, { faim: t > T('L1'), regard: t > T('L1') ? 1 : 0 }); });
    live(sc, (g, t) => { const c = E('g', { transform: `translate(790 ${1010 + 8 * Math.sin(t * 18 + 1)})` }, g); E('path', { d: 'M-150 -20 L150 -20 L130 60 L-130 60 Z', fill: '#f4efe6', ...bord }, c); E('ellipse', { cx: 0, cy: -34, rx: 140, ry: 34, fill: '#ffb81c', ...bord }, c); for (const x of [-70, 0, 70]) E('ellipse', { cx: x, cy: -38, rx: 20, ry: 9, fill: '#e8343d' }, c); });
    ov(sc, 'MIAM !', 'left:0;right:0;top:300px;text-align:center', 'smash@L1%50', 'L1%50..s1e', 'boom'); S.camera(sc, 's1', 's1e', 1, 1.08, 540, 900); }
  { const sc = scene(world, 's2', 'zoom'), W = sc.cam; sc.svg.defs = sc.defs; FX.rect(W, 0, 0, 1080, 1920, '#7a3fb0'); FX.rays(FX.g(W), 540, 850, 18, '#ffd23f', .25, 8); FX.rect(W, 0, 1200, 1080, 800, '#3b2160');
    live(sc, (g, t) => { const f = t > T('L4') ? (t - T('L4')) * 260 : 0; Chat.dessine(E, E('g', { transform: `translate(${470 + f} 1220) scale(1.4)` }, g), t, { regard: Math.sin(t * 5) }); });
    S.impact('L2%60'); S.shake('L2%60', .4, 22); }
};

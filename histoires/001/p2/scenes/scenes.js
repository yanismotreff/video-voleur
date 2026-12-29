// Le coffre à dix euros, partie 2. Un plan par phrase ; tout est calé sur L0, L1… et dépend seulement du temps.
window.buildEpisode = (world, S) => {
  const C = window.Commun, {OL, G, path, line, rect, ell, tf, show, clip, clamp, lerp, n, Perso, Coffre, Serrure, Main, MAINS, Tete, LOOKS} = C;
  const {T, during, eout, eio} = S, P = Toon.P, sin = Math.sin, abs = Math.abs, PI = Math.PI;
  const po = (...a) => Object.assign({}, ...a);
  const seg = (k, a, b, e = eio) => e(clamp((k - a) / (b - a)));

  // ------------------------------------------------------------------ outils de mise en scène
  const scn = {}, lines = S.TL.lines, FIN = lines.length;
  const deb = i => i === 0 || lines[i - 1].scene !== lines[i].scene ? T(lines[i].scene) : lines[i].t - .12;
  const fin = i => i + 1 < FIN && lines[i + 1].scene === lines[i].scene ? deb(i + 1) : T(lines[i].scene + 'e');
  const TR = {s1: 'cut', s2: 'zoom', s3: 'flash', s4: 'cut', s5: 'whip', s6: 'zoom', s7: 'cut', s8: 'flash', s9: 'zoom'};
  // un plan : W suit la caméra (clés en fraction du plan), F reste fixe
  function plan(i, cam) {
    const id = lines[i].scene, sc = scn[id] || (scn[id] = S.scene(world, id, TR[id])), a = deb(i), b = fin(i), g = G(sc.svg), W = G(g), F = G(g);
    S.ups.push(t => show(g, t >= a && t < b));
    FX.cam(W, cam.map(([k, ...r]) => [a + (b - a) * k, ...r]));
    const q = p => T(`L${i}%${p}`);
    return {svg: sc.svg, g, W, F, a, b, q, i, anime: fn => during(a, b, (t, k) => fn(t, k, clamp((t - lines[i].t) / lines[i].d, 0, 1.6), t - a))};
  }
  const montre = (el, a, b) => { S.ups.push(t => show(el, t >= a && t < b)); return el; };
  function mot(L, txt, x, y, rot, at, until, fill = '#ffd23f', size = 130) {
    const o = montre(G(L.F), at, until), g = G(o), w = .215 * size * txt.length + size * .5;
    x = clamp(x, 50 + w, 975 - w); g.dataset.base = `translate(${x},${y}) rotate(${rot})`;
    const b = G(g, {transform: `scale(${n(w / size / .95 * 100) / 100},1)`});
    FX.burst(b, 0, 0, size * .78, size * 1.1, 13, fill, OL, 7, Math.round(x + y));
    const tx = S.E('text', {x: 0, y: size * .36, 'text-anchor': 'middle', 'font-family': 'Bangers, Anton, sans-serif', 'font-size': size, fill: '#fff', stroke: OL, 'stroke-width': size * .11, 'paint-order': 'stroke fill', 'stroke-linejoin': 'round'}, g); tx.textContent = txt;
    FX.popIn(g, at, .3);
    return g;
  }
  // place un personnage pour que sa tête soit en (hx, hy), à l'échelle réelle s
  function gros(p, pose, ex, hx, hy, dir, s, t) {
    const e = s / p.tn.o.scale, y = hy + sin(t * 2.1 + p.ph) * 2.5 * s;
    p.set(pose, ex, 0, 0, dir, e, t); const h = p.at('head'); p.set(pose, ex, hx - h[0], y - h[1], dir, e, t); return p;
  }
  const tient = (el, p, j, s, rot, dx = 0, dy = 0) => { const h = p.at(j); tf(el, h[0] + dx, h[1] + dy, s, rot); };
  const voile = (L, c, op, mode = 'multiply') => rect(L.F, -10, -10, 1100, 1940, c, 0, {opacity: op, style: `mix-blend-mode:${mode}`});
  const bord = (L, c, op = 1) => rect(L.F, 0, 0, 1080, 1920, FX.rad(L.svg, [[0, c, 0], [.62, c, 0], [1, c, op]], .5, .46, .72), 0);
  const porteC = (p, x = 96, y = 10, s = .72) => { let c; p.porte(g => { c = new Coffre(g, {trait: 1.2}); }); c.set(x, y, s, 0, {plaque: 1}); return c; };
  const BRAS = {nua: 26, nfa: 56, fua: 34, ffa: 58, hand: 'open', fhand: 'open'}, VIEUX = {tor: 15, hd: -8, nth: 8, nsh: -14, fth: 2, fsh: -12};
  const OUV = [[-16, 5], [-6, 5], [5, 5], [15, 5]], GRIFFE = [[-6, 30], [0, 32], [8, 32], [16, 30]], POING = [[24, 82], [24, 84], [24, 84], [24, 82]];
  const mainMix = (a, b, k) => a.map((x, j) => [lerp(x[0], b[j][0], k), lerp(x[1], b[j][1], k)]);
  const fondGros = (L, c1, c2, dots, rayC) => { C.fond(L.W, L.svg, [[0, c1], [1, c2]]); if (rayC) FX.rays(L.W, 540, 760, 16, rayC, .3, 5); rect(L.W, -500, -500, 2080, 2920, FX.dots(L.svg, dots, 34, 8, .22), 0); };
  const piece = (g, x, y, r) => { const p = G(g); ell(p, 0, 0, r, r * .92, '#ffcf3a', 5); ell(p, 0, 0, r * .62, r * .56, '#ffe58a', 3); tf(p, x, y); return p; };

  // ================================================================== s1
  { // L0 : le regard et le coffre
    const L = plan(0, [[0, 540, 840, 1.02], [1, 540, 820, 1.09]]), {W, svg, q} = L;
    const h = G(W, {'clip-path': clip(svg, 'M-300,-300 H1400 V770 L-300,930 Z')}), b = G(W, {'clip-path': clip(svg, 'M-300,930 L1400,770 V2300 H-300 Z')});
    rect(h, -300, -300, 1700, 1300, FX.lin(svg, [[0, '#4a0f3a'], [1, '#e0303a']]), 0); FX.rays(h, 540, 600, 18, '#ff8a3d', .35, 8);
    const co = new Perso(h, 'costume', .55);
    rect(b, -300, 700, 1700, 1500, FX.lin(svg, [[0, '#ffcf4a'], [1, '#c9702a']]), 0); FX.rays(b, 540, 1100, 16, '#fff0a8', .45, -6); ell(b, 540, 1300, 330, 40, OL, 0, {opacity: .35});
    const cf = new Coffre(b), br = C.etincelles(b, [[560, 915, 1.6], [430, 940, 1], [700, 930, 1.2]]), m = new Main(b, MAINS.costume);
    line(W, 'M-300,930 L1400,770', OL, 34); line(W, 'M-300,930 L1400,770', '#fff', 16);
    const ec = path(L.F, 'M700,300 L560,560 L650,570 L470,860 L590,850 L420,1180 L790,770 L670,780 L800,560 L700,560 L820,300 Z', '#fff6a8', 10); montre(ec, .22, .5);
    mot(L, 'BRAOUM !', 330, 1000, -8, .3, q(48), '#ffd23f', 120);
    L.anime((t, k, u) => {
      gros(co, {tor: 4, hd: 6}, ['colere', {rouge: seg(u, .4, .8) * .6, px: sin(t * 1.4) * .3, py: 1.5}], 540 + (u > .5 ? sin(t * 50) * 3 : 0), 600, 1, 2.45, t);
      cf.set(500, 1290, 1.38, 0, {plaque: 1, roue: sin(t * 2) * 20}); br(t);
      const x = lerp(1500, 890, seg(u, .48, .85)); m.set(x, 1120 + sin(t * 9) * 5, .8, 184, mainMix(OUV, GRIFFE, .5 + .5 * sin(t * 6)), [-60, 20], -1);
    });
    S.shake(.3, .5, 26); S.flashAt(.42, .6, .3);
  }
  { // L1 : la chambre vide
    const L = plan(1, [[0, 540, 860, 1], [.45, 520, 900, 1.08], [1, 470, 830, 1.42]]), {W, svg, q} = L;
    C.fond(W, svg, [[0, '#6f8f86'], [1, '#a9b99a']]); for (let x = -80; x < 1200; x += 120) line(W, `M${x},300 V1080`, '#5f7f76', 5);
    rect(W, -500, 1080, 2080, 1300, '#a8794e', 8); line(W, 'M-500,1160 H1580 M-500,1260 H1580 M-500,1400 H1580', '#7d5533', 6);
    rect(W, 690, 480, 270, 602, '#bfe3f2', 14); path(W, 'M697,900 Q800,840 953,890 V1075 H697 Z', '#8fbf8a', 5); const po1 = G(W); path(po1, 'M0,0 H230 V260 L190,300 L228,340 V560 H0 V330 L40,280 L0,240 Z', '#8a5a3c', 8); ell(po1, 200, 420, 12, 12, '#ffc93a', 5);
    rect(W, 90, 420, 230, 170, '#e9dfc8', 9, {transform: 'rotate(-14 200 500)'}); path(W, 'M110,560 l70,-70 l50,40 l40,-50 l40,60 Z', '#7fa66a', 4, {transform: 'rotate(-14 200 500)'});
    C.matelas(W, svg, -120, 990, 420); const ch = G(W, {transform: 'translate(800,1240) rotate(98)'}); rect(ch, -60, -20, 120, 24, '#c9853f', 6); rect(ch, -60, -160, 20, 260, '#c9853f', 6); rect(ch, 40, 0, 20, 100, '#c9853f', 6);
    const y = new Perso(W, 'yanis'), ba = C.balai(W), fe = [0, 1, 2, 3, 4].map(() => rect(W, -26, -34, 52, 68, '#fff8e4', 5));
    mot(L, 'FIOUU…', 780, 440, 6, q(8), q(50), '#bfe9ff', 100);
    L.anime((t, k, u) => {
      po1.setAttribute('transform', `translate(700,520) rotate(${n(12 + sin(t * 3.1) * 5)}) scale(.8,1)`);
      const r = seg(u, .22, .5); y.set(Toon.mix(po(P.kneel, {tor: 30, hd: 14, nua: 34, nfa: 6, fua: 10}), po(P.kneel, {tor: 6, hd: 16, nua: 52, nfa: 66, fua: 34, ffa: 60}), r), u < .3 ? 'choc' : ['triste', {larmes: seg(u, .45, .6), py: 2.5, px: .8}], 400, 1290, 1, 1.5, t);
      const h = y.at('hand'); tf(ba, lerp(h[0] + 60, h[0], r), lerp(1262, h[1] + 20, r), 1.05, lerp(82, 9, r));
      fe.forEach((e, i) => { const z = (t * .35 + i * .21) % 1; tf(e, 1000 - z * 1100, 640 + i * 100 + sin(t * 3 + i * 2) * 60, 1, t * 130 + i * 70); });
    });
  }
  { // L2 : la voiture noire rôde
    const L = plan(2, [[0, 540, 860, 1], [1, 540, 900, 1.12]]), {W, svg, q} = L;
    C.fond(W, svg, [[0, '#3a4a66'], [1, '#26304a']]); rect(W, -500, 1290, 2080, 1000, '#5a4436', 8);
    const o = G(W, {'clip-path': clip(svg, 'M110,340 H970 V850 H110 Z')}); rect(o, 100, 330, 900, 540, FX.lin(svg, [[0, '#5a3f8a'], [1, '#ff9a6a']]), 0);
    FX.skyline(o, 60, 1040, 720, '#7a4a78', 21, 140, 320); rect(o, 60, 716, 960, 200, '#4a4458', 6); line(o, 'M100,800 H1000', '#ffe58a', 8, {'stroke-dasharray': '60 40'}); FX.streetlight(o, 860, 730, 330, '#ffd27a', svg);
    const v = new C.Voiture(o), fa = path(o, 'M250,-95 L760,-170 V60 L250,-60 Z', '#fff3a8', 0, {opacity: .4});
    line(W, 'M110,340 H970 V850 H110 Z', OL, 44); line(W, 'M110,340 H970 V850 H110 Z', '#e9dfc8', 28); line(W, 'M540,340 V850', OL, 26); line(W, 'M540,340 V850', '#e9dfc8', 13);
    for (const [x, d] of [[70, 1], [1010, -1]]) path(W, `M${x},300 h${150 * d} q${-20 * d},300 ${-90 * d},560 h${-60 * d} Z`, '#c9574a', 7); rect(W, 60, 850, 960, 44, '#e9dfc8', 8);
    const fx = path(W, '', '#fff3a8', 0, {opacity: .16}), y = new Perso(W, 'yanis', .85); porteC(y, 92, 42, .8);
    const coeur = G(W); path(coeur, 'M0,46 C-90,-20 -46,-80 0,-34 C46,-80 90,-20 0,46 Z', '#e8343d', 8);
    mot(L, 'BOUM BOUM', 740, 1210, -5, q(45), L.b, '#ff8a7a', 84);
    L.anime((t, k, u) => {
      const x = lerp(170, 860, k); v.set(x, 830, .6, 0, t, 1.5); tf(fa, x + 42, 830, .8);
      const b = seg(u, .18, .34); gros(y, po(P.kneel, BRAS, {tor: 8 + b * 12, hd: 4 + b * 10}), ['peur', {sueur: 1, px: sin(t * 2.2), py: -3 * (1 - b)}], 380, lerp(870, 1060, b), 1, 1.45, t);
      fx.setAttribute('d', `M${n(x - 100)},880 L${n(x + 180)},880 L${n(x + 420)},1500 L${n(x - 300)},1500 Z`);
      const bt = Math.pow(abs(sin(t * 5)), 6); tf(coeur, 730, 1010, 1 + bt * .35);
    });
  }
  // ================================================================== s2
  { // L3 : l'idée
    const L = plan(3, [[0, 540, 860, 1.12], [.35, 540, 860, 1], [1, 540, 850, 1.05]]), {W, svg, q} = L; fondGros(L, '#2fa8a0', '#bdeec8', '#0f6a66', '#fff');
    const bg = G(W); for (const [x, y, r] of [[420, 880, 20], [470, 815, 32]]) ell(bg, x, y, r, r, '#fff', 7); C.nuage(bg, 570, 560, 370, 210);
    const m = G(bg, {'clip-path': clip(svg, 'M245,560 a325,170 0 1,0 650,0 a325,170 0 1,0 -650,0 Z')}); rect(m, 200, 350, 740, 420, '#ffe0b0', 0); path(m, 'M200,350 H940 V740 H860 V600 A290,200 0 0,0 280,600 V740 H200 Z', '#b3a493', 6); rect(m, 280, 660, 580, 60, '#86bccb', 0); rect(m, 200, 700, 740, 90, '#c2ae8e', 6); C.caisse(m, 570, 745, 320, 60);
    const a = new Perso(m, 'yanis'), b = new Perso(m, 'balayeur'), p1 = C.pain(m), p2 = C.pain(m);
    const y = new Perso(W, 'yanis', .6); FX.popIn(bg, q(28), .4, 420, 880); mot(L, 'DING !', 800, 1090, 8, q(30), q(75), '#ffd23f', 110);
    L.anime((t, k, u) => {
      const d = seg(u, .1, .3); gros(y, {tor: 3, hd: -6 * d, nua: 10, nfa: 40, fua: lerp(20, 118, d), ffa: lerp(40, 56, d), turn: .5}, u < .15 ? ['curieux', {px: sin(t * 5)}] : ['ravi', {px: .6, py: -3}], 330, 1080, 1, 1.95, t);
      const h = y.at('fhand'); tf(doigt, h[0] + 4, h[1] - 28, 1.7, 8);
      const e = .5 + .5 * sin(t * 6); a.set(po(P.sit, {nua: 40 + e * 20, nfa: 90}), ['rire', {}], 480, 768, 1, .48, t); b.set(po(P.sit, {tor: 10, nua: 40 + (1 - e) * 20, nfa: 90}), 'joie', 665, 768, -1, .52, t); tient(p1, a, 'hand', .36, -20); tient(p2, b, 'hand', .36, 20);
    });
    var doigt = G(W); line(doigt, 'M0,8 V-20', OL, 23); line(doigt, 'M0,8 V-20', '#cf9563', 15);
  }
  { // L4 : la course à l'aube
    const L = plan(4, [[0, 560, 900, 1], [1, 520, 890, 1.08]]), {W, svg, q} = L; C.fond(W, svg, [[0, '#7a4a9a'], [.42, '#ff8a6a'], [.62, '#ffd98a'], [1, '#ffd98a']]);
    ell(W, 330, 760, 210, 210, '#ffe9a0', 0, {opacity: .45}); ell(W, 330, 760, 130, 130, '#fff6c8', 0); C.nuages(W, '#ffb59a', 420, .7); FX.skyline(W, -200, 1300, 900, '#a85a80', 31, 60, 200);
    rect(W, -500, 895, 2080, 260, '#e08a8a', 6); const v = line(W, 'M100,950 h120 M300,1000 h180 M250,1050 h130 M620,980 h100 M800,1060 h160', '#fff3c8', 9, {opacity: .8});
    path(W, 'M500,1100 V760 Q850,660 1300,700 V1100 H1180 V960 A110,120 0 0,0 960,960 V1100 H880 V950 A120,130 0 0,0 640,950 V1100 Z', '#6a4a78', 9); line(W, 'M500,790 Q850,690 1300,730', '#8a6a98', 10);
    rect(W, -500, 1130, 2080, 1300, '#4a3560', 9); line(W, 'M-500,1180 H1580', '#6a5080', 8); const bo = G(W); for (let i = 0; i < 9; i++) { rect(bo, i * 300 - 300, 1050, 40, 90, '#33244a', 7, {rx: 10}); }
    const r = [0, 1, 2, 3].map(() => ell(W, 0, 0, 30, 20, '#e8c8c0', 5)), y = new Perso(W, 'yanis'); porteC(y); y.root.style.filter = 'brightness(.42) saturate(.8)';
    FX.streaks(W, -100, 1180, 650, 1100, 9, 'rgba(255,255,255,.55)', L.a, L.b, 1900); mot(L, 'TAP TAP TAP', 700, 400, -4, q(20), q(95), '#ffb18a', 80);
    L.anime((t, k) => {
      const x = lerp(230, 680, k); y.set(po(Toon.cycle(t * 13, 1), BRAS, {tor: 14}), ['effort', {sueur: 1}], x, 1270, 1, 1.25, t); tf(bo, -((t * 420) % 300), 0); v.setAttribute('transform', `translate(${n(sin(t * 2) * 30)},0)`);
      r.forEach((e, i) => { const z = (t * 2 + i / 4) % 1; tf(e, x - 70 - z * 170, 1262 - z * 50, .5 + z); e.setAttribute('opacity', n((1 - z) * 10) / 10); });
    });
  }
  { // L5 : caché derrière les caisses
    const L = plan(5, [[0, 540, 860, 1], [.3, 540, 870, 1.05], [.7, 560, 790, 1.55], [1, 560, 790, 1.62]]), {W, svg, q} = L; C.sousPont(W, svg, 'matin');
    const om = G(W, {opacity: .38}), y = new Perso(om, 'yanis'); porteC(y); om.style.filter = 'brightness(0)';
    const v = new Perso(G(W, {'clip-path': clip(svg, 'M-500,-500 H1580 V1200 H-500 Z')}), 'balayeur'), cs = G(W); for (const l of [v.tn.nLeg, v.tn.fLeg, v.tn.nArm, v.tn.fArm]) l.g.style.display = 'none'; C.caisse(cs, 420, 1290, 260, 220); C.caisse(cs, 690, 1290, 270, 220, '#b9824a'); C.caisse(cs, 560, 1070, 300, 210, '#d3a066'); const ba = C.balai(W); tf(ba, 880, 1090, .8, 12);
    mot(L, 'CLAC CLAC', 420, 1160, -6, q(48), q(92), '#bfe9ff', 100);
    L.anime((t, k, u) => {
      const c = seg(u, .1, .25) - seg(u, .42, .5) + seg(u, .62, .72); const tr = sin(t * 46) * 4; cs.setAttribute('transform', `translate(${n(sin(t * 46) * 1.5)},0)`);
      gros(v, VIEUX, ['peur', {px: u < .42 ? sin(t * 3) * 1.4 : 1.5, sueur: 1, capY: 4 + abs(sin(t * 23)) * 5}], 565 + tr, lerp(960, 812, c), -1, 1.35, t);
      y.set(po(P.stand, BRAS), 'neutre', lerp(-420, 170, seg(u, .3, .62)), 1290, 1, 1.75, t);
    });
  }
  { // L6 : souvenir, la porte cassée
    const L = plan(6, [[0, 540, 860, 1.02], [.5, 540, 880, 1.03], [.62, 580, 880, 1.07], [1, 580, 870, 1.03]]), {W, svg, q} = L, h = q(55);
    C.fond(W, svg, [[0, '#9fc3dc'], [1, '#c9dceb']]); rect(W, -500, 1220, 2080, 1200, '#8aa3bd', 8); line(W, 'M-500,1300 H1580 M-500,1420 H1580', '#6a86a4', 6);
    rect(W, 110, 540, 290, 680, '#2a3a5e', 12); rect(W, 660, 560, 310, 360, '#31508a', 14); C.lune(W, 880, 640, 34);
    const co = new Perso(W, 'costume'), d = G(W); const pl = [0, 1, 2, 3].map(i => { const p = G(W); rect(p, -34, -170, 68, 340, i % 2 ? '#8f6a4e' : '#a57c5c', 7); if (i === 3) ell(p, 0, 20, 13, 13, '#ffc93a', 5); return p; });
    line(W, 'M660,740 H970', OL, 10); C.caisse(W, 780, 1222, 240, 120, '#b9a08a'); const v = new Perso(W, 'balayeur'); rect(W, 640, 918, 350, 28, '#e4edf5', 8);
    const dv = new Perso(G(W, {'clip-path': clip(svg, 'M-500,-500 H1580 V919 H-500 Z')}), 'balayeur');
    voile(L, '#3f78d8', .5); bord(L, '#eaf4ff', .95); mot(L, 'CRAC !', 720, 1120, -9, h, L.b, '#8fd0ff', 140);
    L.anime((t, k, u) => {
      const b = clamp(t - h, 0, 2), cg = sin(clamp((u - .2) / .1) * PI) * 12;
      pl.forEach((p, i) => { const x0 = 150 + i * 70 + (t < h ? cg : 0); if (t < h) tf(p, x0, 880, 1); else tf(p, x0 + b * (240 + i * 190), 880 - b * (500 - i * 90) + 900 * b * b, 1, b * (190 + i * 120) * (i % 2 ? -1 : 1)); });
      show(co.root, t >= h - .05); const e = seg(b, 0, .35, eout); co.set({tor: 24 - e * 10, hd: -6, nua: 74, nfa: 70, fua: -30, ffa: 40, nth: 40, nsh: -40, fth: -26, fsh: -14}, ['crie', {rouge: .3}], lerp(170, 380, e), 1270, 1, 1.15, t);
      const j = clamp((u - .32) / .42), m = u < .32 ? 0 : 1, x = lerp(540, 725, eio(j)), y = lerp(1280, 1060, j) - sin(j * PI) * 330, pj = m ? po(P.leap, {tor: 40, nua: 130, fua: 120, nth: 50, nsh: -60, lift: 0}) : po(VIEUX, {nua: 60 + sin(t * 20) * 20, nfa: 60, fua: 50, ffa: 70});
      for (const p of [v, dv]) p.set(pj, ['peur', {sueur: 1, capY: j * 14}], x, y, 1, lerp(1.35, 1, j), t); show(v.root, j < .55); show(dv.root, j >= .55 && j < 1);
      dv.root.setAttribute('opacity', 1);
    });
    S.shake('L6%22', .25, 14); S.shake('L6%55', .45, 12);
  }
  // ================================================================== s3
  { // L7 : la main sur la plaque
    const L = plan(7, [[0, 540, 860, 1], [1, 520, 800, 1.16]]), {W, svg, q} = L; fondGros(L, '#ffb98a', '#8a6a7a', '#a04a3a', '#fff0c0');
    const v = new Perso(W, 'balayeur', .6); let cf; v.porte(g => { cf = new Coffre(g, {trait: .8}); }); const l = path(W, '', '#9fdcff', 5, {stroke: '#3a7fb8'}), br = C.etincelles(W, [[640, 960, 1.3], [820, 930, 1], [730, 990, .9]]);
    L.anime((t, k, u) => {
      const m = seg(u, .05, .35); cf.set(118, 62, .92, 0, {plaque: 1});
      gros(v, {tor: 10, hd: 12, nua: lerp(10, 62, m), nfa: lerp(70, 50, m) + sin(t * 4) * 3, fua: 20, ffa: 40, hand: 'open'}, u < .3 ? ['choc', {py: 3, px: 1}] : ['emu', {larmes: 1, py: 3, px: 1, m: 'triste'}], 400, 690, 1, 2.35, t);
      br(t, m);
    });
    l.remove();
  }
  { // L8 : l'inventeur
    const L = plan(8, [[0, 540, 940, 1.12], [.45, 540, 860, 1], [1, 540, 800, 1.1]]), {W, svg, q} = L; C.fond(W, svg, [[0, '#ffd977'], [1, '#e09a3a']]); const ry = G(W); FX.rays(ry, 690, 560, 18, '#fff6c0', .6, 12);
    rect(W, 60, 520, 330, 26, '#8a5a2c', 6); for (const [x, h, c] of [[90, 90, '#c9574a'], [170, 60, '#4fa3a0'], [250, 110, '#e8c35a'], [320, 70, '#7a5aa0']]) rect(W, x, 520 - h, 54, h, c, 6, {rx: 8});
    for (const [x, r] of [[850, 20], [930, -14]]) { const o = G(W, {transform: `translate(${x},760) rotate(${r})`}); rect(o, -9, 0, 18, 130, '#a5673a', 5); rect(o, -40, -34, 80, 40, '#8f98a8', 6, {rx: 8}); }
    rect(W, -500, 1200, 2080, 1200, '#a5673a', 8); const v = new Perso(W, 'jeune'), s = new Serrure(W, .8); rect(W, 60, 1130, 900, 50, '#c9853f', 8); rect(W, 110, 1180, 50, 300, '#a5673a', 7); rect(W, 860, 1180, 50, 300, '#a5673a', 7);
    const re = G(W); line(re, 'M0,0 q30,-40 60,0 t60,0', '#8f98a8', 12); tf(re, 200, 1115); rect(W, 700, 1090, 130, 40, '#8f98a8', 6, {rx: 6}); const br = C.etincelles(W, [[570, 430, 1.6], [800, 480, 1.4], [820, 640, 1.2], [560, 640, 1]]);
    voile(L, '#ffbe4a', .3); bord(L, '#fff3c8', .95); mot(L, 'CLIC !', 800, 1000, -8, q(55), q(100), '#fff0a0', 120);
    L.anime((t, k, u) => { const m = seg(u, .12, .42); v.set({tor: 3, hd: -8 * m, nua: lerp(40, -40, m), nfa: lerp(80, 100, m), fua: lerp(40, 140, m), ffa: lerp(80, 12, m), turn: .5}, m < .5 ? 'curieux' : ['ravi', {etoile: 1, px: .6, py: -3}], 470, 1400, 1, 1.85, t); const h = v.at('fhand'); s.set(h[0] + 24, h[1] - 50, 1.15, sin(t * 2) * 5, {pene: seg(t, q(53), q(57)), eclat: m * (.7 + .3 * sin(t * 6))}); br(t, m); });
  }
  { // L9 : le vol
    const L = plan(9, [[0, 560, 860, 1.04], [.55, 470, 950, 1.22], [1, 520, 880, 1.04]]), {W, svg, q} = L; C.fond(W, svg, [[0, '#3f2a5e'], [1, '#8a4a6a']]); rect(W, 520, 370, 470, 380, '#2f6a58', 14, {stroke: '#a5673a'}); line(W, 'M580,440 h140 v170 h-140 Z M650,500 v60 M760,450 h160 M760,500 h120 M760,550 h150', '#dff5e4', 7);
    const omb = new Perso(G(W, {opacity: .35}), 'costume'); omb.root.style.filter = 'brightness(0)'; const v = new Perso(W, 'jeune');
    rect(W, -500, 1090, 2080, 60, '#c9853f', 9); rect(W, -500, 1150, 2080, 1300, '#8a5230', 8); line(W, 'M-500,1230 H1580 M-500,1330 H1580', '#6a3c20', 6); const s = new Serrure(W, .9), m = new Main(W, MAINS.costume); bord(L, '#1a0f2a', .85);
    const vide = line(W, 'M400,1000 l-30,-30 M470,960 V920 M540,1000 l30,-30', '#fff3a8', 10); const sif = L.F; const no = G(W); line(no, 'M0,0 V-60 l34,-10 V-10', '#fff', 8); ell(no, -10, 2, 13, 10, '#fff', 0); ell(no, 24, -8, 13, 10, '#fff', 0);
    L.anime((t, k, u) => {
      omb.set({tor: 12, nua: 60, nfa: 20}, 'ruse', lerp(-200, 170, seg(u, 0, .5)), 1400, 1, 1.6, t); v.set({tor: 3, hd: -4, nua: 96 + sin(t * 8) * 9, nfa: 30, fua: 10, ffa: 60, turn: 0}, ['joie', {px: 1.2}], 650, 1370, 1, 1.45, t);
      const a = seg(u, .22, .56), r = seg(u, .62, .95), x = lerp(lerp(-330, 268, a), -520, r), g = seg(u, .54, .62); m.set(x, 985 - sin(r * PI) * 40, .95, -2 + sin(t * 5), mainMix(OUV, GRIFFE, g), [lerp(-66, -40, g), lerp(10, 60, g)]);
      s.set(470 + (x - 268) * (r > 0 ? 1 : 0), 1010 - sin(r * PI) * 40, 1, r * -10, {pene: 1, eclat: u < .55 ? .5 + .5 * sin(t * 5) : 0}); m.g.parentNode.insertBefore(s.g, m.g); show(vide, u > .86 && u < 1.15); tf(no, 860, 700 - ((t * 60) % 80), .9, sin(t * 5) * 10);
    });
  }
  { // L10 : la montagne de pièces
    const L = plan(10, [[0, 540, 1130, 1.25], [.4, 540, 860, 1], [1, 540, 780, 1.16]]), {W, svg, q} = L; C.fond(W, svg, [[0, '#1f8a5a'], [1, '#bfe07a']]); FX.rays(W, 540, 700, 20, '#fff6a0', .35, 9);
    const pg = G(W), pl = [...Array(26)].map((_, i) => piece(pg, 0, 0, 22 + (i % 3) * 5)); path(W, 'M-400,1900 Q-60,1500 160,1260 Q330,1010 440,1000 H650 Q760,1010 900,1240 Q1100,1500 1500,1900 Z', '#e8a52a', 10);
    const R = FX.rnd(12); for (let j = 0; j < 15; j++) { const y = 1030 + j * 40, w = 120 + j * 42; for (let x = -w; x <= w; x += 74) piece(W, 545 + x + R() * 26, y + R() * 16, 34); }
    const co = new Perso(W, 'costume'), s1 = new Serrure(W), s2 = new Serrure(W), br = C.etincelles(W, [[250, 1200, 1.4], [820, 1230, 1.6], [560, 1150, 1.2], [400, 1290, 1]]); voile(L, '#ffd070', .22); bord(L, '#fff3c8', .8);
    L.anime((t, k, u) => {
      const r = u > .55; co.set(po(P.sit, {tor: -4, hd: r ? -10 : 0, nua: -132 + sin(t * 5) * 8, nfa: -24, fua: 122 - sin(t * 5) * 10, ffa: 30, nth: 78, fth: 70, nsh: -70, fsh: -78, turn: .55}), r ? ['rire', {}] : ['ravi', {etoile: 1}], 500, 1190, 1, 1.22, t);
      const a = co.at('hand'), b = co.at('fhand'); s1.set(a[0], a[1] - 50, .85, -12 + sin(t * 5) * 8); s2.set(b[0] + 10, b[1] - 50, .85, 12 - sin(t * 5) * 8); br(t);
      pl.forEach((p, i) => { const z = (t * (.5 + (i % 5) * .08) + i * .137) % 1; tf(p, 40 + (i * 283) % 1000, 280 + z * 1000, 1, t * 200 + i * 40, Math.max(.2, abs(sin(t * 5 + i)))); });
    });
  }
  { // L11 : tout perdu
    const L = plan(11, [[0, 560, 860, 1], [1, 540, 890, 1.05]]), {W, svg, q} = L; C.fond(W, svg, [[0, '#2f3f5e'], [1, '#6a82a0']]); C.nuages(W, '#4a5a78', 380, .9); FX.skyline(W, 500, 1500, 1120, '#3f5270', 14, 120, 330, '#8fa6c4');
    C.brique(W, -260, 470, 700, 700, '#8a5a5a', '#6a4048'); path(W, 'M-300,480 L90,330 L480,480 Z', '#3a4460', 9); rect(W, 60, 700, 220, 470, '#5a4436', 9); for (const [y, r] of [[790, -12], [930, 10], [1060, -7]]) rect(W, 20, y, 300, 46, '#a5835a', 7, {transform: `rotate(${r} 170 ${y + 20})`});
    rect(W, 40, 560, 270, 92, '#fbf3e4', 8, {rx: 10}); const tx = S.E('text', {x: 175, y: 630, 'text-anchor': 'middle', 'font-family': 'Anton, sans-serif', 'font-size': 66, fill: '#b5382c'}, W); tx.textContent = 'FERMÉ';
    rect(W, -500, 1160, 2080, 1300, '#4a5870', 9); for (const [x, y, w] of [[300, 1310, 200], [760, 1250, 160], [600, 1400, 240]]) ell(W, x, y, w, 18, '#8fb0d0', 0, {opacity: .5});
    const ct = G(W), ti = new Perso(ct, C.passant(3)); ti.root.style.filter = 'brightness(.45)'; path(ct, 'M-190,-130 H140 L250,-170', 'none', 18); path(ct, 'M-190,-150 H140 V-110 H-190 Z', '#a5673a', 8); const cf = new Coffre(ct), ro = C.roue(ct, -30, -66, 66);
    const v = new Perso(W, 'jeune'), pr = G(W); FX.rain(pr, L.a, L.b, 130); voile(L, '#5f86c0', .32); bord(L, '#dfeaf8', .7);
    L.anime((t, k, u) => {
      const e = seg(k, 0, 1, x => x); tf(ct, lerp(600, 700, e), lerp(1260, 1215, e) + abs(sin(t * 9)) * 4, lerp(1.05, .72, e)); ti.set(po(Toon.cycle(t * 7, .8, 'walk'), {nua: -30, nfa: 20}), 'neutre', 330, 0, 1, .95, t); cf.set(-40, -150, .95, sin(t * 9) * 1.5, {plaque: 0}); ro.set(t * 170);
      const g = seg(u, .55, .75); v.set(Toon.mix({tor: 14, hd: -6, nua: 92 + sin(t * 5) * 6, nfa: 6, fua: 60, ffa: 20, hand: 'open'}, po(P.kneel, {tor: 14, hd: 4, nua: 84, nfa: 4, hand: 'open'}), g), ['triste', {larmes: 1, px: 1}], 250, 1290, 1, 1.45, t);
    });
  }
  // ================================================================== s4
  { // L12 : la preuve est dedans
    const L = plan(12, [[0, 540, 860, 1], [.5, 540, 900, 1.06], [1, 540, 930, 1.22]]), {W, svg, q} = L; C.sousPont(W, svg, 'matin'); rect(W, -500, -500, 2080, 2900, '#3a1f5e', 0, {opacity: .3});
    const h = ell(W, 540, 1010, 360, 330, FX.rad(svg, [[0, '#ffe88a', .9], [1, '#ffd23f', 0]]), 0), v = new Perso(W, 'balayeur'), y = new Perso(W, 'yanis'); C.caisse(W, 540, 1300, 300, 170); const cf = new Coffre(W), qm = mot(L, '!', 590, 480, 10, q(48), L.b, '#ffd23f', 120);
    L.anime((t, k, u) => { v.set(po(VIEUX, {tor: 18, nua: 78 + sin(t * 7) * 4, nfa: 6, fua: -10}), ['decide', {px: u < .4 ? 1.4 : .8}], 215, 1300, 1, 1.5, t); const c = seg(u, .42, .55); y.set({tor: 3 - c * 8, hd: -4 * c, nua: lerp(10, 50, c), nfa: lerp(20, 90, c), fua: lerp(0, 40, c), ffa: lerp(20, 90, c), hand: 'open', fhand: 'open'}, c < .5 ? 'curieux' : ['choc', {}], 860, 1300, -1, 1.3, t); cf.set(525, 1132, 1.05, sin(t * 30) * c * 1.2, {plaque: 1}); h.setAttribute('opacity', n((.35 + .3 * sin(t * 4) + c * .35) * 10) / 10); });
  }
  { // L13 : il veut le brûler
    const L = plan(13, [[0, 540, 860, 1], [1, 540, 800, 1.08]]), {W, svg, q} = L; fondGros(L, '#5a3f8a', '#c96a6a', '#2a1446'); const bg = G(W); for (const [x, y, r] of [[500, 960, 22], [520, 905, 30]]) ell(bg, x, y, r, r, '#fff', 7); C.nuage(bg, 535, 610, 430, 255);
    const m = G(bg, {'clip-path': clip(svg, 'M155,610 a380,215 0 1,0 760,0 a380,215 0 1,0 -760,0 Z')}); rect(m, 100, 350, 900, 520, FX.lin(svg, [[0, '#2a0f2a'], [1, '#8a1f2a']]), 0); rect(m, 100, 780, 900, 100, '#3a1a20', 6); const co = new Perso(m, 'costume'), cf = new Coffre(m), fl = G(m); FX.flames(fl, 730, 800, 270, 330, L.a, L.b); m.appendChild(cf.g);
    const v = new Perso(W, 'balayeur', .7), y = new Perso(W, 'yanis', .7); mot(L, 'NIARK !', 790, 395, 7, q(62), L.b, '#c98aff', 84);
    L.anime((t, k, u) => {
      const j = seg(u, .32, .6, x => x), l = u < .32; co.set({tor: l ? -8 : 12, nua: l ? 130 : 80, nfa: l ? 30 : 10, fua: l ? 126 : 70, ffa: 30, hd: u > .6 ? -14 : 0}, u > .6 ? 'rire' : 'ruse', 330, 800, 1, .52, t); const h = co.at('hand');
      cf.set(l ? h[0] + 10 : lerp(h[0], 730, j), l ? h[1] + 10 : lerp(h[1], 740, j) - sin(j * PI) * 110, .42, j * 200, {plaque: 1}); fl.setAttribute('transform', `translate(0,${n(-800 * (.12 * seg(u, .58, .68)))}) scale(1,${n((1 + .12 * seg(u, .58, .68)) * 100) / 100})`);
      gros(v, VIEUX, ['peur', {py: -4, px: .6}], 290, 1140, 1, 1.75, t); gros(y, {hd: -4}, u < .4 ? ['curieux', {py: -4}] : ['choc', {py: -4}], 740, 1120, -1, 1.75, t);
    });
  }
  { // L14 : il a oublié
    const L = plan(14, [[0, 540, 830, 1.12], [1, 520, 860, 1]]), {W, svg, q} = L; fondGros(L, '#6fc3e8', '#e8f6d8', '#2f7aa8'); const v = new Perso(W, 'balayeur', .5);
    const qs = [[200, 470, -14, 12, 200], [880, 560, 12, 38, 230], [170, 900, -8, 62, 170]].map(([x, y, r, p, z]) => { const o = G(W), g = G(o); g.dataset.base = `translate(${x},${y})`; const tx = S.E('text', {'text-anchor': 'middle', 'font-family': 'Bangers, Anton', 'font-size': z, fill: '#ffd23f', stroke: OL, 'stroke-width': 18, 'paint-order': 'stroke fill'}, g); tx.textContent = '?'; FX.popIn(g, q(p), .35); return [o, r]; });
    L.anime((t, k, u) => { const c = sin(t * 13); gros(v, {tor: 8, hd: 4 + sin(t * 2.4) * 5, nua: -140 + c * 4, nfa: -46 + c * 7, fua: 14, ffa: 30, hand: 'open'}, u < .5 ? ['inquiet', {capY: 16 + c * 5, px: -1.2, py: -3, joues: .5}] : ['mefiant', {capY: 16 + c * 5, px: 1.3, py: -3, joues: .8, sueur: 1, m: 'inquiet'}], 530, 800, 1, 2.75, t); qs.forEach(([o, r], i) => o.setAttribute('transform', `translate(0,${n(sin(t * 3 + i * 2) * 14)})`)); });
  }
  { // L15 : la nuit de recherche
    const L = plan(15, [[0, 540, 900, 1.15], [1, 520, 860, 1.02]]), {W, svg, q} = L; C.sousPont(W, svg, 'nuit'); const ho = G(W); for (const x of [-24, 24]) { ell(ho, x, 0, 20, 20, '#ffe45a', 5); ell(ho, x, 0, 8, 10, OL, 0); }
    C.caisse(W, 390, 1300, 280, 150, '#8a6a5a'); const y = new Perso(W, 'yanis'), cf = new Coffre(W), te = new Tete(G(cf.g), LOOKS.yanis), v = new Perso(W, 'balayeur'), fa = path(W, '', '#fff3a8', 0, {opacity: .38}), la = C.lampe(W); cf.g.insertBefore(te.g.parentNode, cf.porte);
    mot(L, 'TOC TOC', 730, 540, 7, q(20), q(58), '#8fb8ff', 104); mot(L, 'RIEN !', 730, 540, -7, q(68), L.b, '#ff8a7a', 116);
    L.anime((t, k, u) => {
      const w = sin(t * 11) * (u < .6 ? 1 : 0), o = seg(u, .6, .72); y.set(po(P.sit, {tor: 2, nua: 118 + w * 8, nfa: 50, fua: 110 - w * 8, ffa: 50, turn: .6}), 'neutre', 360, 1322, 1, 1.35, t); const h = y.at('head'); cf.set(h[0], h[1] + 112, 1.12, w * 3, {ouv: o, plaque: 1, roue: t * 60});
      te.set(['froid', {px: sin(t * 3), sueur: 0}], t, 0, -88, 1.02); show(te.g, o > .05);
      v.set(po(P.kneel, {tor: 2, hd: -16, nua: 104, nfa: 24, fua: 20}), u < .65 ? ['curieux', {py: -3, px: 1}] : ['triste', {py: -2}], 830, 1300, -1, 1.45, t); const p = v.at('hand'); tf(la, p[0] - 30, p[1] - 6, .8, 208 + sin(t * 2) * 6); fa.setAttribute('d', `M${n(p[0] - 70)},${n(p[1] - 60)} L${n(h[0] - 88)},${n(h[1] - 88)} L${n(h[0] - 88)},${n(h[1] + 90)} L${n(p[0] - 90)},${n(p[1] - 6)} Z`);
      tf(ho, 120, 440, 1); show(ho, (t * .9) % 1 > .12);
    });
  }
  // ================================================================== s5
  { // L16 : les marches du tribunal
    const L = plan(16, [[0, 480, 940, 1.1, -5], [1, 560, 860, 1.02, -3]]), {W, svg, q} = L; C.fond(W, svg, [[0, '#3f8ad8'], [.6, '#c9ecff'], [1, '#c9ecff']]); C.nuages(W, '#fff', 380, .9);
    path(W, 'M-80,480 L540,250 L1160,480 Z', '#f3e6c8', 10); path(W, 'M90,456 L540,296 L990,456 Z', '#dcc79a', 6); rect(W, -80, 480, 1240, 96, '#f3e6c8', 9); const tx = S.E('text', {x: 270, y: 552, 'text-anchor': 'middle', 'font-family': 'Anton, sans-serif', 'font-size': 60, 'letter-spacing': 10, fill: '#7a5a34'}, W); tx.textContent = 'TRIBUNAL';
    rect(W, -80, 576, 1240, 900, '#b89a6a', 0); rect(W, 420, 680, 240, 600, '#6a3a28', 9); for (const x of [-40, 180, 720, 940]) { path(W, `M${x},576 h140 l-16,40 v800 h-108 v-800 Z`, '#fbf0d8', 8); line(W, `M${x + 48},630 V1400 M${x + 70},630 V1400 M${x + 92},630 V1400`, '#d8c49a', 6); }
    for (let i = 13; i >= 0; i--) { const x = -260 + i * 130, y = 1440 - i * 62; rect(W, x, y, 1900, 900, i % 2 ? '#e6d6b2' : '#f0e2c2', 7); }
    const v = new Perso(W, 'balayeur'), ba = C.balai(W), y = new Perso(W, 'yanis'); porteC(y); mot(L, 'TOC… TOC…', 270, 1240, -6, q(30), q(95), '#ffd23f', 78); const sol = x => 1446 - Math.floor((x + 260) / 130) * 62, solL = x => { const f = ((x + 260) % 130) / 130; return lerp(sol(x), sol(x + 130), seg(f, .55, 1)); };
    L.anime((t, k, u) => { const x = lerp(530, 750, k), xv = x - 300, c = Toon.cycle(t * 7, 1, 'walk'); y.set(po(c, BRAS, {tor: 8, nth: c.nth + 18, nsh: c.nsh - 16, fth: c.fth + 18, fsh: c.fsh - 16}), 'decide', x, solL(x), 1, 1.02, t); const d = Toon.cycle(t * 7 + 1.4, .9, 'walk'); v.set(po(d, {tor: 22, hd: -12, nua: 62, nfa: 40, fua: 56, ffa: 44}), ['effort', {sueur: 1}], xv, solL(xv), 1, 1.2, t); tient(ba, v, 'hand', .82, 6 + sin(t * 7) * 5, 4, 20); });
  }
  { // L17 : le sourire en coin
    const L = plan(17, [[0, 600, 880, 1.02], [.5, 500, 850, 1.08], [1, 440, 830, 1.2]]), {W, svg, q} = L; C.salle(W, svg, 1120); const pu = C.passant(1), ps = [0, 1, 2, 3].map(i => new Perso(W, C.passant(i + 1))); rect(W, 420, 1010, 1100, 280, '#8a4a2c', 9); const y = new Perso(W, 'yanis'), v = new Perso(W, 'balayeur'); rect(W, 500, 1230, 1000, 700, '#7a3f26', 9); line(W, 'M500,1290 H1500', '#a5673a', 9);
    const co = new Perso(W, 'costume', .6), br = C.etincelles(W, [[430, 800, 1.5]]); rect(W, -500, 1215, 1040, 60, '#c9804e', 9); rect(W, -500, 1275, 1040, 900, '#7a3f26', 9);
    L.anime((t, k, u) => {
      ps.forEach((p, i) => p.set(P.stand, i % 2 ? 'curieux' : 'moue', 470 + i * 150, 1330 + sin(t * 5 + i * 2) * 5, i % 2 ? 1 : -1, .72, t)); y.set(po(P.stand, {hd: 6}), ['inquiet', {px: 1, sueur: 1}], 730, 1560, -1, 1.12, t); v.set(po(VIEUX, {}), ['triste', {px: 1}], 915, 1540, -1, 1.2, t);
      const a = seg(u, .1, .25) - seg(u, .62, .74), s = u > .5; gros(co, {tor: 0, hd: s ? 5 : -4, nua: lerp(16, 10, a), nfa: lerp(60, 138, a) + sin(t * 12) * 5 * a, fua: 4, ffa: 40}, [s ? 'ruse' : 'neutre', s ? {px: 1.5, m: 'sourire', leve: 14} : {px: -.4, f: 13}], 320, 700, 1, 1.95, t); br(t, s ? 1 : 0);
    });
  }
  { // L18 : il est vide
    const L = plan(18, [[0, 540, 860, 1], [.5, 540, 900, 1.12], [1, 540, 820, 1.08]]), {W, svg, q} = L; C.fond(W, svg, [[0, '#24506a'], [1, '#6aa0a8']]); for (let x = -400; x < 1500; x += 220) rect(W, x, 330, 170, 760, '#2f627c', 6); const j = new Perso(W, 'juge', .7); rect(W, -500, 1200, 2080, 60, '#c9804e', 9); rect(W, -500, 1260, 2080, 1200, '#8a4a2c', 8);
    const cf = new Coffre(W), mi = G(W), a1 = ell(mi, -14, 0, 16, 10, '#e9dfc8', 4), a2 = ell(mi, 14, 0, 16, 10, '#e9dfc8', 4); ell(mi, 0, 2, 6, 12, '#8a7a5a', 3); mot(L, 'CRIII…', 230, 620, -8, q(20), q(58), '#bfe9ff', 100);
    L.anime((t, k, u) => { const o = seg(u, .2, .5), r = u > .66; cf.set(560, 1215, 1.7, 0, {ouv: o, plaque: 1, roue: seg(u, 0, .2) * 200}); const p = seg(u, .3, .5); gros(j, {tor: 8 + p * 8, hd: r ? 0 : 12, nua: 30, nfa: 50, fua: 26, ffa: 50, turn: .7}, r ? ['triste', {f: sin(t * 9) * 15, py: 1}] : u > .5 ? ['choc', {py: 4, m: 'plat'}] : ['curieux', {py: 4}], 560, lerp(600, 650, p), 1, 1.85, t); const z = clamp((u - .5) / .8); show(mi, z > 0); tf(mi, 600 + sin(t * 4) * 70 + z * 230, 1060 - z * 620, 1.7, sin(t * 6) * 20); a1.setAttribute('ry', n(4 + abs(sin(t * 26)) * 12)); a2.setAttribute('ry', n(4 + abs(sin(t * 26)) * 12)); });
  }
  { // L19 : tout semble perdu
    const L = plan(19, [[0, 540, 850, 1.14], [1, 540, 880, 1]]), {W, svg, q} = L; fondGros(L, '#33406a', '#8a94b4', '#1a2444'); path(W, 'M260,-300 H760 L1000,2000 H40 Z', '#cfd9f2', 0, {opacity: .22}); const v = new Perso(W, 'balayeur', .6), y = new Perso(W, 'yanis', .6); v.tete.g.appendChild(v.tete.cap); y.tete.base.setAttribute('fill', '#e2c3a6'); y.tete.oreille.setAttribute('fill', '#e2c3a6'); y.tete.barbeTour.setAttribute('fill', '#e2c3a6'); rect(W, -500, 1270, 2080, 50, '#5a6a9a', 9); rect(W, -500, 1320, 2080, 900, '#33406a', 8);
    L.anime((t, k, u) => { const b = seg(u, .1, .4), m = seg(u, .45, .65); gros(v, {tor: 12 + b * 6, hd: 6 + b * 6, nua: 6, nfa: 18, fua: 4, ffa: 20}, ['triste', {larmes: b, px: .2}], 370, lerp(720, 800, b), 1, 2.15, t); v.tete.cap.setAttribute('transform', `translate(0,${n(lerp(-14, 34, b))}) scale(${n(100 + 7 * b) / 100},${n(100 + 38 * b) / 100})`); show(v.tete.lun, b < .75); gros(y, {tor: 6, hd: 6, nua: lerp(12, 58, m), nfa: lerp(20, 4, m), fua: 0, hand: 'open'}, ['triste', {px: 1, py: 2, larmes: seg(u, .7, .9)}], 690, 610, -1, 1.95, t); });
  }
  // ================================================================== s6
  { // L20 : le rire
    const L = plan(20, [[0, 560, 900, 1, 0], [1, 580, 820, 1.14, 4]]), {W, svg, q} = L; C.fond(W, svg, [[0, '#7a1f5a'], [1, '#ff9a3d']]); FX.rays(W, 560, 1300, 18, '#ffd23f', .35, 10); for (const x of [-60, 900]) path(W, `M${x},1500 L${x + 60},100 h90 L${x + 260},1500 Z`, '#5a1a4a', 8, {opacity: .6});
    const co = new Perso(W, 'costume', .7); rect(W, -500, 1280, 2080, 56, '#c9804e', 9); rect(W, -500, 1336, 2080, 1200, '#7a3f26', 8); const cf = new Coffre(W); mot(L, 'HA !', 200, 500, -14, q(8), q(92), '#ffd23f', 120); mot(L, 'HA !', 180, 780, 8, q(22), q(92), '#ff8a7a', 140); mot(L, 'HA !', 880, 450, 12, q(38), q(92), '#c98aff', 110);
    L.anime((t, k, u) => { const r = u < .95, s = r ? sin(t * 17) : 0; gros(co, {tor: -7 + s * 2.5, hd: r ? -20 + s * 4 : 4, nua: 20, nfa: 104 + s * 5, fua: 76, ffa: 40 + s * 8, fhand: 'open'}, r ? ['rire', {larmes: 0}] : ['ruse', {px: 1}], 530 + s * 4, 650 + s * 8, 1, 1.95, t); cf.set(800, 1290, 1.15, s * .8, {plaque: 1}); });
  }
  { // L21 : le coup de poing
    const L = plan(21, [[0, 540, 860, 1], [.5, 540, 960, 1.14], [.56, 540, 900, 1], [1, 540, 940, 1.08]]), {W, svg, q} = L, h = q(55); C.fond(W, svg, [[0, '#2a1446'], [1, '#c9303a']]); FX.speed(W, 540, 980, 420, 1500, 40, 'rgba(255,240,200,.5)', q(40), L.b, 26); const cf = new Coffre(W), m = new Main(W, MAINS.costume), bi = [...Array(26)].map((_, i) => path(W, i % 2 ? 'M-16,-10 L10,-16 L18,8 L-6,16 Z' : 'M-10,-12 L14,-4 L4,14 Z', i % 3 ? '#e08a48' : '#8a3f1a', 5));
    mot(L, 'BONG !', 300, 600, -10, h, L.b, '#ffd23f', 180);
    L.anime((t, k, u) => { const d = t - h, y = d < -.14 ? lerp(540, 400, seg(u, 0, .42)) : d < 0 ? lerp(400, 815, clamp(1 + d / .14)) : 815 - sin(clamp(d / .5) * PI) * 40, tr = d > 0 ? sin(d * 60) * 9 * Math.exp(-d * 4) : 0; m.set(600, y, 1.25, 90, POING, [40, 60]); tf(cf.g, 0, 0); cf.set(530 + tr, 1690, 2.9, tr * .15, {plaque: 1, roue: d > 0 ? d * 200 : 0}); if (d > 0 && d < .16) cf.g.setAttribute('transform', 'translate(530,1690) scale(3.02,2.72)');
      bi.forEach((e, i) => { show(e, d > 0); const a = PI * (1.05 + .9 * i / 26), v = 500 + (i * 137) % 500; tf(e, 560 + Math.cos(a) * v * d + Math.cos(a) * 200, 1010 + sin(a) * v * d * 1.3 + 900 * d * d, 1.5, d * 400 + i * 50); }); });
    S.impact('L21%55'); S.shake('L21%55', .6, 20); S.flashAt('L21%55+0.12', .5, .25);
  }
  { // L22 : le fond secret
    const L = plan(22, [[0, 540, 1060, 1.35], [.35, 540, 900, 1.02], [1, 540, 960, 1.16]]), {W, svg, q} = L; C.fond(W, svg, [[0, '#cc6a30'], [1, '#94451d']]); path(W, 'M0,400 l90,-30 l40,70 l-60,60 Z M930,1240 l120,-60 l30,120 Z M880,350 l110,20 l-30,60 Z', '#8a3f1a', 0); rect(W, 110, 360, 860, 940, '#1a1220', 12);
    path(W, 'M116,366 L280,500 V960 L116,1294 Z', '#4a2a22', 6); path(W, 'M964,366 L800,500 V960 L964,1294 Z', '#5a3226', 6); path(W, 'M280,500 H800 V960 H280 Z', '#38201e', 6); path(W, 'M280,960 H800 L964,1294 H116 Z', '#7a4630', 6); line(W, 'M330,560 h60 M690,880 h70 M160,700 l60,20 M900,800 l-50,30', '#8a4a34', 7);
    const lu = ell(W, 540, 1080, 620, 640, FX.rad(svg, [[0, '#fff3a8', 1], [.5, '#ffd23f', .55], [1, '#ffd23f', 0]]), 0), fs = G(W), ra = path(fs, 'M390,1090 L60,340 H300 L470,1070 Z M480,1070 L400,330 H640 L570,1070 Z M600,1070 L760,340 H1010 L700,1090 Z', '#fff0a0', 0, {opacity: .5}), tr = path(W, 'M370,1010 H710 L780,1210 H300 Z', '#ffdf5a', 8), ro = G(W); path(ro, 'M-130,-28 H130 Q146,0 130,28 H-130 Q-146,0 -130,-28 Z', '#f6e2a8', 8); rect(ro, -24, -30, 48, 60, '#c9302a', 6); const pq = path(W, '', '#a5603c', 9), pq2 = line(W, '', '#d08a5a', 6), br = C.etincelles(W, [[330, 640, 1.8], [740, 700, 1.6], [540, 540, 2], [420, 860, 1.3], [660, 900, 1.4]], '#fffbe0');
    mot(L, 'CLIC !', 540, 480, -6, q(2), q(48), '#fff', 170);
    L.anime((t, k, u) => { const a = (seg(u, .1, .2) * .14 + seg(u, .38, .85) * .86) * 1.45 + sin(t * 30) * .02 * (u < .4 ? 1 : 0), c = Math.cos(a), s = sin(a), y = 1010 + 200 * c - 210 * s, w = 240 + 26 * s, w0 = 170, y0 = 1010; pq.setAttribute('d', `M${540 - w0},${y0} H${540 + w0} L${n(540 + w)},${n(y)} H${n(540 - w)} Z`); pq2.setAttribute('d', `M${n(540 - w * .8)},${n(lerp(y0, y, .8))} H${n(540 + w * .8)}`); const l = seg(u, .12, .8); lu.setAttribute('opacity', n(l * (.8 + .15 * sin(t * 7)) * 10) / 10); fs.setAttribute('opacity', n(l * 10) / 10); fs.setAttribute('transform', `translate(${n(sin(t * 1.7) * 18)},0)`); tf(ro, 540, 1120 - seg(u, .7, 1.1) * 40, 1.05, sin(t * 2) * 2); br(t, l); });
  }
  // ================================================================== s7
  { // L23 : le dessin
    const L = plan(23, [[0, 540, 860, 1], [1, 540, 880, 1.06]]), {W, svg, q} = L; fondGros(L, '#ffcf5a', '#ff8f4a', '#c9601a', '#fff6c0'); const y = new Perso(W, 'yanis', .65), tb = rect(W, -500, 1290, 2080, 900, '#a5673a', 9), f = G(W); C.feuille(f, .9); const ds = [0, 1].map(i => { const g = G(W); for (let j = 0; j < 4; j++) ell(g, (i ? 1 : -1) * (j === 3 ? -4 : 8), j * 30 - 45, 30, 18, '#cf9563', 6); return g; }), br = C.etincelles(W, [[180, 780, 1.6], [900, 760, 1.6], [860, 1240, 1.3], [190, 1230, 1.2]]);
    L.anime((t, k, u) => { const o = .18 + .82 * seg(u, .15, .5, eout), h = 640 * o * .82; gros(y, {tor: 2, hd: 10, turn: .8, nua: 8, nfa: 0, fua: 6, ffa: 0}, u < .45 ? ['curieux', {py: 4}] : ['ravi', {etoile: 1, py: 3}], 540, 590, 1, 1.75, t); f.setAttribute('transform', `translate(540,1050) rotate(${n(sin(t * 3) * 1.5)}) scale(.98,${n(o * 82) / 100})`); ds.forEach((d, i) => tf(d, i ? 796 : 284, 1050 + sin(t * 3) * (i ? 6 : -6), 1.1)); br(t, seg(u, .4, .6)); });
  }
  { // L24 : la signature
    const L = plan(24, [[0, 540, 860, 1], [.5, 540, 860, 1.05], [.51, 540, 820, 1], [1, 540, 800, 1.1]]), {W, svg, q} = L, z = q(55), A = montre(G(W), L.a, z), B = montre(G(W), z, L.b);
    C.fond(A, svg, [[0, '#6a4a34'], [1, '#8a6242']]); line(A, 'M-500,460 H1580 M-500,900 H1580 M-500,1330 H1580', '#5a3c28', 8); const f1 = G(A, {transform: 'translate(440,620) rotate(-4) scale(1.55)'}); C.feuille(f1, .7);
    const lo = G(A), cc = G(lo, {'clip-path': clip(svg, 'M-235,0 a235,235 0 1,0 470,0 a235,235 0 1,0 -470,0 Z')}); rect(cc, -300, -300, 600, 600, '#fff3c4', 0); const f2 = G(cc); C.feuille(f2, .7); path(cc, 'M-190,-90 Q-150,-190 -40,-205 Q-130,-160 -160,-60 Z', '#fff', 0, {opacity: .75}); line(lo, 'M200,200 L330,330', OL, 66); line(lo, 'M204,204 L326,326', '#8a4a26', 44); ell(lo, 0, 0, 240, 240, 'none', 46); ell(lo, 0, 0, 240, 240, 'none', 24, {stroke: '#ffc93a'});
    C.fond(B, svg, [[0, '#2f8a9a'], [1, '#d8f4e0']]); FX.rays(B, 540, 760, 16, '#fff', .35, 10); const j = new Perso(B, 'juge', .55); j.tn.fArm.g.style.display = 'none'; j.tete.sourcils.forEach(e => { e.style.display = 'none'; }); line(B, 'M610,1130 L740,1330 L850,1180', OL, 116); line(B, 'M610,1130 L740,1330 L850,1180', '#3b3548', 96); const l2 = G(B); ell(l2, 0, 0, 170, 170, '#d9a57e', 0); const bl = ell(l2, 0, 0, 120, 130, '#fffdf6', 10), ir = ell(l2, 0, 0, 62, 62, '#4a5f7a', 8), pu = ell(l2, 0, 0, 34, 34, OL, 0), rf = ell(l2, 20, -24, 15, 15, '#fff', 0); line(l2, 'M-120,-150 Q0,-200 120,-140', '#6f727d', 26); line(l2, 'M150,155 L290,330', OL, 60); line(l2, 'M154,160 L286,326', '#8a4a26', 38); ell(l2, 0, 0, 180, 180, 'none', 40); ell(l2, 0, 0, 180, 180, 'none', 20, {stroke: '#ffc93a'}); const po3 = ell(B, 838, 1125, 58, 52, '#d9a57e', 8), br = C.etincelles(B, [[170, 480, 1.8], [900, 520, 1.6], [200, 1080, 1.4]]);
    L.anime((t, k, u) => { const e = seg(u, 0, .32), x = lerp(200, 560, e) + sin(t * 2) * 12, y = lerp(560, 960, e); tf(lo, x, y, 1); f2.setAttribute('transform', `translate(${n(-x + 440 + (440 - x) * .5 + 30)},${n((620 - y) * 1.62)}) rotate(-4) scale(2.5)`);
      const g = seg(u, .55, .78, eout), s = .75 + .4 * g; gros(j, {tor: 4, hd: 2, turn: .8}, ['choc', {f: 0, m: g > .5 ? 'o' : 'plat'}], 470, 800, 1, 2.6, t); tf(l2, 550 + sin(t * 3) * 6, 790, lerp(.75, 1.05, g)); bl.setAttribute('ry', n(100 + 45 * g)); ir.setAttribute('r', 1); for (const [el, r] of [[ir, 50 + 18 * g], [pu, 34 - 10 * g]]) { el.setAttribute('rx', n(r)); el.setAttribute('ry', n(r)); } br(t, g); });
  }
  { // L25 : il ne rit plus
    const L = plan(25, [[0, 540, 840, 1], [.45, 540, 840, 1.02], [.5, 540, 800, 1.18], [1, 540, 800, 1.3]]), {W, svg, q} = L, z = q(48); C.fond(W, svg, [[0, '#c9303a'], [1, '#ffb03d']]); FX.rays(W, 540, 760, 16, '#ffd23f', .35, 9); const fr = montre(G(W), z, L.b); C.fond(fr, svg, [[0, '#2f3f5e'], [1, '#a9c4d8']]); rect(fr, -500, -500, 2080, 2900, FX.dots(svg, '#1a2444', 34, 8, .3), 0);
    const co = new Perso(W, 'costume', .5), go = path(W, 'M0,-34 Q26,10 0,26 Q-26,10 0,-34 Z', '#9fdcff', 6, {stroke: '#3a7fb8'}); mot(L, 'SCRIIITCH !', 480, 1190, -5, z, q(92), '#bfe9ff', 104);
    L.anime((t, k, u) => { const p = seg(t, z, z + .3), s = t < z ? sin(t * 17) : 0; gros(co, {tor: 0, hd: t < z ? -8 + s * 4 : 5}, t < z ? 'rire' : ['choc', {sueur: 1, mo: .8, px: sin(t * 40) * .15}], 540, 740 + s * 8, 1, 2.35, t); const T0 = co.tete, w = '#f7f5f2'; T0.base.setAttribute('fill', p > .5 ? w : LOOKS.costume.skin); T0.oreille.setAttribute('fill', p > .5 ? w : LOOKS.costume.skin); T0.ombre.setAttribute('opacity', p > .5 ? .22 : .5);
      if (p > 0) { const f = 9, d = p * 26 + sin(t * 9) * 2; T0.moustache.setAttribute('d', `M${f + 2},27 Q${f - 18},22 ${f - 34},${n(33 + d)} Q${f - 14},32 ${f + 2},32 Q${f + 18},31 ${f + 36},${n(31 + d)} Q${f + 20},21 ${f + 2},27 Z`); }
      const y = clamp((u - .6) / .45); show(go, y > 0); tf(go, 725, 600 + y * y * 380, 1.25); });
    S.shake('L25%48', .35, 18);
  }
  { // L26 : dix millions
    const L = plan(26, [[0, 540, 760, 1.25], [.22, 540, 860, 1], [1, 540, 880, 1.04]]), {W, svg, q} = L, h = q(10); C.salle(W, svg, 1090); const j = new Perso(W, 'juge'), ma = C.marteau(W); rect(W, 330, 690, 430, 420, '#8a4a2c', 9); rect(W, 300, 650, 490, 50, '#b5683f', 9); rect(W, 380, 740, 330, 320, '#a65a36', 6); line(W, 'M545,870 V1000 M470,900 H620 M470,900 l-30,60 h60 Z M620,900 l-30,60 h60 Z', '#ffc93a', 8);
    const co = new Perso(W, 'costume'), y = new Perso(W, 'yanis'), v = new Perso(W, 'balayeur'), po2 = [0, 1].map(() => path(W, 'M-20,-4 H20 L26,46 Q0,64 -26,46 Z', '#f4f1ea', 5)); rect(W, 560, 1150, 420, 40, '#c9804e', 8); rect(W, 590, 1190, 36, 260, '#8a4a2c', 7); rect(W, 910, 1190, 36, 260, '#8a4a2c', 7); const ta = G(W), li = [...Array(12)].map((_, i) => C.liasse(ta, 625 + (i % 4) * 82, 1150 - Math.floor(i / 4) * 38, 78, 38, i)), pc = [...Array(8)].map(() => piece(W, 0, 0, 20));
    mot(L, 'BAM !', 270, 470, -9, h, q(48), '#ffd23f', 130); FX.confetti(G(L.F), q(62), L.b, ['#ffd23f', '#e8343d', '#4fb3ff', '#3ccf6e'], 90);
    L.anime((t, k, u) => {
      const d = t - h; const f = d < 0 ? clamp(1 + d / .16) : 1 - .25 * sin(clamp(d / .4) * PI); j.set({tor: 6, fua: lerp(140, 82, f), ffa: lerp(30, 12, f), turn: .5, nua: 10, nfa: 60}, ['decide', {py: 2}], 480, 1040, 1, 1.02, t); tient(ma, j, 'fhand', .78, lerp(-5, 84, f), 0, 6);
      const s = sin(t * 8); co.set({tor: 14, hd: 14, nua: 40 + s * 10, nfa: 20, fua: 36 - s * 10, ffa: 26, hand: 'open', fhand: 'open'}, ['triste', {rouge: .45, py: 3, sueur: 1}], 890, 1330, -1, .98, t); const hp = co.at('hip'); po2.forEach((p, i) => tf(p, hp[0] + (i ? 44 : -44), hp[1] + 6, .9, (i ? -24 : 24) + s * 5));
      const H = co.at('hand'); pc.forEach((p, i) => { const z = (t * 1.4 + i / 8) % 1; tf(p, H[0] - 10 + (i % 3) * 14, lerp(H[1] + 20, 1140, z * z), 1, 0, Math.max(.2, abs(sin(t * 9 + i)))); }); li.forEach((e, i) => show(e, u > .15 + i * .06));
      const J = seg(u, .3, .4), b = abs(sin(t * 6)); v.set(Toon.mix(VIEUX, po(P.celebrate, {lift: 0, tor: -4}), J), J > .5 ? ['rire', {capY: b * 14}] : 'choc', 430, 1330 - b * 70 * J, 1, 1.12, t); y.set(Toon.mix(P.stand, po(P.celebrate, {nua: 140}), J), J > .5 ? 'rire' : 'choc', 215, 1320 - abs(sin(t * 6 + 1)) * 40 * J, 1, 1.05, t);
    });
    S.shake('L26%10', .35, 20);
  }
  // ================================================================== s8
  { // L27 : la moitié
    const L = plan(27, [[0, 540, 860, 1], [1, 580, 880, 1.12]]), {W, svg, q} = L; C.sousPont(W, svg, 'soleil'); path(W, 'M-100,-300 H420 L900,1500 H300 Z', '#fff6b8', 0, {opacity: .28}); const v = new Perso(W, 'balayeur'), y = new Perso(W, 'yanis'); C.caisse(W, 540, 1310, 480, 110); const va = new C.Valise(W, svg), br = C.etincelles(W, [[400, 900, 1.4], [640, 860, 1.6], [540, 960, 1.2]]);
    L.anime((t, k, u) => { const p = seg(u, .1, .45), o = seg(u, .5, .72, eout), x = lerp(400, 545, p); v.set(po(VIEUX, {tor: 20, nua: 58 + p * 8, nfa: 22, fua: 52, ffa: 28, hand: 'open'}), ['joie', {px: 1}], 200 + p * 50, 1300, 1, 1.5, t); y.set(o < .2 ? { tor: 0, nua: 20, nfa: 30} : {tor: -2, hd: -4, nua: 60, nfa: 118 + sin(t * 9) * 5, fua: 56, ffa: 118, hand: 'open', fhand: 'open'}, o < .2 ? 'choc' : ['rire', {larmes: 1, joues: .5}], 870, 1300, -1, 1.4, t); va.set(x, 1206, .82, 0, o); br(t, o); });
  }
  { // L28 : la fabrique
    const L = plan(28, [[0, 540, 640, 1.35], [.3, 540, 860, 1], [.62, 540, 960, 1.2], [1, 540, 880, 1.02]]), {W, svg, q} = L, z = q(62); C.fond(W, svg, [[0, '#4fb8f0'], [1, '#d8f4ff']]); C.nuages(W, '#fff', 330, .95); for (const x of [120, 850]) { rect(W, x, 330, 90, 300, '#a8432e', 8); rect(W, x - 10, 320, 110, 34, '#7a2f22', 7); }
    const fm = [...Array(6)].map(() => ell(W, 0, 0, 40, 34, '#fff', 5)); C.brique(W, 60, 520, 960, 720, '#cf5f42', '#a8432e'); path(W, 'M30,530 L300,410 H780 L1050,530 Z', '#5a3f6a', 9); for (const x of [120, 800]) { rect(W, x, 660, 160, 200, '#ffe9a0', 9); line(W, `M${x + 80},660 v200 M${x},760 h160`, OL, 7); } path(W, 'M390,1240 V900 A150,140 0 0,1 690,900 V1240 Z', '#7a4a2c', 10); line(W, 'M540,765 V1240', OL, 8);
    const s = new Serrure(W, .8); rect(W, -500, 1236, 2080, 1200, '#e8d0a0', 9); for (const x of [90, 960]) { rect(W, x - 14, 1020, 28, 260, '#ffc93a', 6); ell(W, x, 1010, 24, 24, '#ffe58a', 6); } const y = new Perso(W, 'yanis'), v = new Perso(W, 'balayeur'), r1 = line(W, '', OL, 40), r1b = line(W, '', '#e8343d', 26), r2 = line(W, '', OL, 40), r2b = line(W, '', '#e8343d', 26), ci = G(W), c1 = G(ci), c2 = G(ci);
    for (const [c, d] of [[c1, 1], [c2, -1]]) { path(c, `M-12,0 L${-6 + 8 * d},-150 L${10 * d + 6},-150 L12,0 Z`, '#dfe5ee', 6); ell(c, 34 * -d, 46, 30, 36, 'none', 12, {stroke: OL}); ell(c, 34 * -d, 46, 30, 36, 'none', 6, {stroke: '#4fb3ff'}); } mot(L, 'CLAC !', 540, 1010, -6, z, q(88), '#ffd23f', 92); FX.confetti(G(L.F), z, L.b, ['#ffd23f', '#e8343d', '#4fb3ff', '#3ccf6e', '#fff'], 120);
    L.anime((t, k, u) => { s.set(540, 650, 1.25 + (u < .3 ? .06 * sin(t * 6) : 0), 0, {pene: 1, eclat: .6 + .4 * sin(t * 4)}); fm.forEach((e, i) => { const w = (t * .4 + i / 6) % 1; tf(e, (i % 2 ? 165 : 895) + w * 60, 310 - w * 160, .6 + w); e.setAttribute('opacity', n((1 - w) * 10) / 10); });
      const f = clamp((t - z) / .5), g = eout(f), J = f > .2 ? abs(sin(t * 7)) : 0; const ye = 1130, m = lerp(540, 330, g), m2 = lerp(540, 750, g), d1 = `M90,1050 Q${n(lerp(320, 170, g))},${n(lerp(1100, 1240, g))} ${n(m)},${n(lerp(ye, 1290, g))}`, d2 = `M960,1050 Q${n(lerp(760, 900, g))},${n(lerp(1100, 1240, g))} ${n(m2)},${n(lerp(ye, 1290, g))}`; for (const e of [r1, r1b]) e.setAttribute('d', d1); for (const e of [r2, r2b]) e.setAttribute('d', d2);
      const o = t < z ? 12 + 14 * abs(sin(t * 4)) : 0; tf(ci, 540, 1215 - g * 60, .95, g * 20); tf(c1, 0, 0, 1, o); tf(c2, 0, 0, 1, -o); show(ci, f < .7);
      y.set(f > .3 ? po(P.celebrate, {turn: .95}) : {tor: 10, hd: 8, nua: 44, nfa: 40, fua: 40, ffa: 40}, f > .3 ? 'rire' : ['joie', {py: 3}], 330, 1310 - J * 40, 1, 1.22, t); v.set(f > .3 ? po(P.celebrate, {turn: .95}) : po(VIEUX, {nua: 46, nfa: 40, fua: 40, ffa: 40}), f > .3 ? ['rire', {capY: J * 14}] : ['joie', {py: 2}], 760, 1310 - (f > .2 ? abs(sin(t * 7 + 1)) * 40 : 0), -1, 1.32, t); });
  }
  { // L29 : la file
    const L = plan(29, [[0, 460, 900, 1.12], [1, 580, 860, 1]]), {W, svg, q} = L; C.fond(W, svg, [[0, '#ffd23f'], [1, '#fff0b8']]); FX.rays(W, 800, 800, 16, '#fff', .4, 8); C.brique(W, 690, 420, 700, 800, '#cf5f42', '#a8432e'); C.store(W, 660, 560, 480, '#3da35a', '#fff3df'); rect(W, 730, 660, 290, 330, '#5a3524', 9); const v = new Perso(G(W, {'clip-path': clip(svg, 'M730,560 H1100 V990 H730 Z')}), 'balayeur'); rect(W, 690, 985, 400, 44, '#c9853f', 8); const so = new Serrure(W, .8); rect(W, -500, 1210, 2080, 1200, '#dcae74', 9);
    const f = [[5, .98], [2, 1.02], [0, 1.04], ['vendeur', 1.08], [3, 1.1]].map(([w, s], i) => ({p: new Perso(W, w === 'vendeur' ? w : C.passant(w)), s, i, l: i % 2 ? null : new Serrure(W, .8), v: w === 'vendeur'})); mot(L, 'CLIC CLIC !', 330, 415, -6, q(5), L.b, '#8fe0a0', 104);
    L.anime((t, k) => { gros(v, po(VIEUX, {nua: 70, nfa: 30}), 'rire', 890, 800, -1, 1.15, t); so.set(770, 930 + sin(t * 9) * 8, .6, sin(t * 9) * 8); f.forEach(({p, s, i, l, v: w}) => { const x = 140 + i * 130 + k * 12, b = w ? 0 : abs(sin(t * 8 + i * 1.3)) * 34; p.set(w ? {nua: -140, nfa: -60, tor: 6, hd: 8} : i % 2 ? {nua: 70, nfa: 60, fua: 60, ffa: 50} : {nua: -158, nfa: -8, fua: 20, ffa: 50}, w ? ['froid', {joues: .9, px: -1, sueur: 1, m: 'inquiet'}] : i % 2 ? 'ravi' : 'rire', x, 1290 + (i % 2) * 34 - b, 1, s, t); if (l) { const h = p.at('hand'); l.set(h[0], h[1] - 34, .55, sin(t * 8 + i) * 12); } }); });
  }
  { // L30 : cinquante millions
    const L = plan(30, [[0, 640, 700, 1.25], [.35, 540, 860, 1], [1, 535, 860, 1.04]]), {W, svg, q} = L; C.fond(W, svg, [[0, '#58c4f0'], [1, '#e4f9ff']]); FX.rays(W, 190, 440, 14, '#fff6a0', .5, 6); ell(W, 190, 440, 80, 80, '#ffe25a', 8); C.nuages(W, '#fff', 420, .9); path(W, 'M-500,1080 Q100,900 540,1040 T1580,980 V1400 H-500 Z', '#8fd07a', 8); rect(W, 790, 420, 70, 190, '#b5593f', 8); const fm = [...Array(5)].map(() => ell(W, 0, 0, 38, 32, '#fff', 5));
    rect(W, 340, 660, 580, 500, '#fff0cf', 9); path(W, 'M290,680 L630,440 L970,680 Z', '#d9574a', 10); line(W, 'M400,640 H860 M470,590 H790 M545,540 H715', '#a83a30', 7); ell(W, 630, 600, 40, 40, '#bfe9ff', 8); for (const x of [380, 760]) { rect(W, x, 780, 120, 140, '#bfe9ff', 8); line(W, `M${x + 60},780 v140 M${x},850 h120`, OL, 6); rect(W, x - 12, 920, 144, 34, '#c9853f', 6); for (let i = 0; i < 4; i++) ell(W, x + 12 + i * 32, 912, 15, 15, ['#ff6a8a', '#ffd23f', '#fff', '#c98aff'][i], 4); } rect(W, 555, 820, 160, 340, '#33406a', 9);
    path(W, 'M-500,1150 H1580 V2400 H-500 Z', '#6fbf62', 8); path(W, 'M560,1156 H710 L640,1500 H160 Z', '#f0dcae', 7); const ca = new C.Camion(W); ca.c.querySelectorAll('path').forEach(p => { if (p.getAttribute('stroke') === '#4f8fb0' || p.getAttribute('fill') === '#c07a48' || p.getAttribute('stroke') === '#8f8b90') p.remove(); }); ca.phare.setAttribute('transform', ''); ca.c.children[0].setAttribute('fill', '#4fc0ff'); ca.c.children[1].setAttribute('fill', '#2f94d8');
    const y = C.veste(new Perso(W, 'yanis')), oi = [0, 1, 2].map(() => line(W, '', OL, 8)), br = C.etincelles(W, [[620, 1010, 1.4], [930, 1060, 1.6], [760, 1190, 1.1]]);
    L.anime((t, k, u) => { ca.set(800, 1290, .72, 0, t); const e = seg(u, .08, .55, x => x), w = e > 0 && e < 1, h = seg(u, .6, .7); y.set(w ? Toon.cycle(t * 7.5, .9, 'walk') : po(P.stand, {nua: lerp(6, -148, h), nfa: lerp(14, -14 + sin(t * 10) * 22, h), hand: h > .3 ? 'open' : 'fist', turn: .45}), e < .9 ? 'sourire' : 'rire', lerp(630, 300, e), lerp(1165, 1310, e), u < .58 ? -1 : 1, lerp(.62, 1.42, e), t); br(t, 1); fm.forEach((c, i) => { const z = (t * .35 + i / 5) % 1; tf(c, 825 + z * 70, 400 - z * 170, .5 + z); c.setAttribute('opacity', n((1 - z) * 10) / 10); }); oi.forEach((o, i) => { const x = ((t * 90 + i * 260) % 1300) - 100, a = sin(t * 12 + i) * 14; o.setAttribute('d', `M${n(x - 34)},${n(380 + i * 46 - a)} Q${n(x - 14)},${n(364 + i * 46)} ${n(x)},${380 + i * 46} Q${n(x + 14)},${n(364 + i * 46)} ${n(x + 34)},${n(380 + i * 46 - a)}`); }); });
  }
  // ================================================================== s9
  const bureau = (W, svg, c1, c2) => { C.fond(W, svg, [[0, c1], [1, c2]]); for (let x = -470; x < 1500; x += 130) line(W, `M${x},300 V1130`, '#fff', 10, {opacity: .22}); rect(W, -500, 1120, 2080, 60, '#fff3df', 7); rect(W, -500, 1180, 2080, 1200, '#b9764a', 8); line(W, 'M-500,1260 H1580 M-500,1380 H1580', '#96582f', 6); };
  const cadre = W => { const g = G(W); line(g, 'M-150,-120 L0,-200 L150,-120', '#8a5a14', 7); ell(g, 0, -200, 11, 11, '#8f98a8', 5); rect(g, -215, -135, 430, 270, '#ffc93a', 10, {rx: 10}); rect(g, -190, -110, 380, 220, '#e09a1f', 5); rect(g, -172, -94, 344, 188, '#fffdf4', 5); C.billet(g, 290, 1); return g; };
  { // L31 : le cadre
    const L = plan(31, [[0, 580, 700, 1.4], [.35, 540, 860, 1], [1, 540, 880, 1.08]]), {W, svg, q} = L; bureau(W, svg, '#5fc4b0', '#c4f0d8'); rect(W, 860, 480, 330, 420, '#bfe9ff', 14); C.nuages(G(W, {'clip-path': clip(svg, 'M867,487 H1180 V893 H867 Z')}), '#fff', 600, 1); path(W, 'M860,480 L300,1700 H1000 L1190,900 Z', '#fffbd0', 0, {opacity: .22}); const ca = cadre(W);
    rect(W, 420, 1120, 440, 180, '#8a5230', 9); rect(W, 450, 1150, 180, 120, '#a5673a', 6); rect(W, 650, 1150, 180, 120, '#a5673a', 6); ell(W, 540, 1210, 9, 9, '#ffc93a', 4); ell(W, 740, 1210, 9, 9, '#ffc93a', 4); const cf = new Coffre(W); cf.set(630, 1125, 1.15, 0, {plaque: 1}); const pl = G(W); rect(pl, -50, -90, 100, 90, '#d9574a', 7); for (const [a, l] of [[-40, 150], [-14, 190], [14, 180], [42, 140]]) path(pl, `M0,-90 Q${a - 30},${-90 - l * .6} ${a * 1.8},${-90 - l} Q${a + 34},${-90 - l * .4} 0,-90 Z`, '#3da35a', 6); const y = C.veste(new Perso(W, 'yanis')), br = C.etincelles(W, [[480, 560, 1.7], [850, 780, 1.4], [820, 540, 1.8]]); mot(L, 'CLIC !', 800, 420, 8, q(46), q(72), '#ffd23f', 96);
    L.anime((t, k, u) => { const r = seg(u, .2, .45), d = seg(u, .55, .7); tf(ca, 640, 690, 1, lerp(11, 0, r) + (u > .45 && u < .6 ? sin(t * 30) * .6 : 0)); tf(pl, 950, 1300, .9, sin(t * 1.5) * 1.5); y.set({tor: lerp(8, -2, d), hd: -8, nua: lerp(116 - r * 6, 28, d), nfa: lerp(12 + r * 10, 100, d), fua: lerp(100, 28, d), ffa: lerp(20, 100, d), hand: 'open', fhand: 'open'}, u < .45 ? ['decide', {px: 1, py: -1, m: 'moue'}] : ['sourire', {px: 1, etoile: u > .6 ? 1 : 0}], lerp(165, 175, d), 1310, 1, 1.45, t); br(t, seg(u, .45, .55)); });
  }
  { // L32 : le pain partagé
    const L = plan(32, [[0, 540, 900, 1.12], [.35, 540, 900, 1.08], [1, 540, 720, 1.42]]), {W, svg, q} = L; bureau(W, svg, '#ffb76a', '#ffe6b0'); const lu = ell(W, 540, 545, 520, 380, FX.rad(svg, [[0, '#fffbd0', .95], [1, '#fff3a8', 0]]), 0), ca = cadre(W); C.caisse(W, 540, 1310, 620, 165); const y = C.veste(new Perso(W, 'yanis')), v = new Perso(W, 'balayeur'), p1 = C.pain(W), p2 = C.pain(W), mi = [...Array(8)].map(() => ell(W, 0, 0, 6, 5, '#dd9a4a', 3)), br = C.etincelles(W, [[340, 420, 1.6], [745, 440, 1.8], [730, 660, 1.3]]); const ba = C.balai(W); tf(ba, 925, 1020, .85, 7);
    mot(L, 'MIAM !', 540, 1205, -4, q(48), q(88), '#ffd23f', 72);
    L.anime((t, k, u) => { tf(ca, 540, 545, .95, 0); lu.setAttribute('opacity', n((.6 + .3 * sin(t * 2)) * 10) / 10); const s = seg(u, .22, .34), m = s * (.5 + .5 * sin(t * 7)), r = u > .4 && u < 1.05; y.set(po(P.sit, {tor: 4 - s * 3, hd: r ? -4 + sin(t * 9) * 3 : 0, nua: lerp(62, 34 + m * 12, s), nfa: lerp(36, 98 + m * 24, s), fua: 40, ffa: 40}), r ? 'rire' : ['joie', {px: 1}], 315, 1325, 1, 1.32, t); v.set(po(P.sit, {tor: 12 - s * 4, hd: r ? sin(t * 9 + 1) * 4 : -4, nua: lerp(62, 36 + (s - m) * 12, s), nfa: lerp(36, 98 + (s - m) * 24, s), fua: 40, ffa: 40}), r ? ['rire', {capY: 4 + sin(t * 9) * 3}] : ['joie', {px: 1}], 770, 1325, -1, 1.45, t); tient(p1, y, 'hand', lerp(.95, .62, s), -14, lerp(16, 0, s), -10); tient(p2, v, 'hand', lerp(.95, .62, s), 14, lerp(-16, 0, s), -10); const d = clamp((u - .25) / .4); mi.forEach((e, i) => { show(e, d > 0 && d < 1); tf(e, 540 + (i - 3.5) * 22 * (1 + d), 930 + (i * 37 % 5) * 13 + d * d * 240 - sin(d * PI) * 60); }); br(t, 1); });
  }
};

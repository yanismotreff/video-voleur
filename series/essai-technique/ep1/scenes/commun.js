// Un chat livreur tout simple : tête, oreilles, yeux, moustaches, queue, casquette
window.Chat = { dessine(E, g, t, o = {}) {
  const K = '#17111b', s = { stroke: K, 'stroke-width': 9, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, q = 26 * Math.sin(t * 6), cl = (t + .4) % 2.6 < .1;
  E('path', { d: `M110 -90 C 230 -80 ${230 + q} -240 ${170 + q} -290`, fill: 'none', ...s, 'stroke-width': 44 }, g); E('path', { d: `M110 -90 C 230 -80 ${230 + q} -240 ${170 + q} -290`, fill: 'none', stroke: '#8793a8', 'stroke-width': 26, 'stroke-linecap': 'round' }, g);
  E('ellipse', { cx: 0, cy: -140, rx: 130, ry: 150, fill: '#8793a8', ...s }, g); E('ellipse', { cx: 0, cy: -120, rx: 78, ry: 100, fill: '#f4efe6' }, g);
  for (const x of [-70, 70]) E('ellipse', { cx: x, cy: -8, rx: 56, ry: 26, fill: '#8793a8', ...s }, g);
  const h = E('g', { transform: `translate(0 ${-370 + 6 * Math.sin(t * 5)}) rotate(${4 * Math.sin(t * 3)})` }, g);
  for (const x of [-1, 1]) E('path', { d: `M${x * 60} -90 L${x * 150} -190 L${x * 155} -30 Z`, fill: '#8793a8', ...s }, h);
  E('ellipse', { cx: 0, cy: 0, rx: 175, ry: 140, fill: '#8793a8', ...s }, h);
  for (const x of [-68, 68]) { E('ellipse', { cx: x, cy: -5, rx: 44, ry: cl ? 5 : 52, fill: '#fff', ...s }, h); if (!cl) E('circle', { cx: x + (o.regard || 0) * 18, cy: 5, r: o.faim ? 28 : 17, fill: K }, h); }
  E('path', { d: 'M-18 48 L18 48 L0 68 Z', fill: '#ff8fa3', ...s, 'stroke-width': 6 }, h); E('path', { d: o.faim ? 'M-50 82 Q0 150 50 82 Z' : 'M-44 84 Q-20 104 0 80 Q20 104 44 84', fill: o.faim ? '#a3233a' : 'none', ...s }, h);
  for (const x of [-1, 1]) for (const y of [48, 70]) E('path', { d: `M${x * 100} ${y} L${x * 215} ${y - 18 + (y - 48) * 2}`, fill: 'none', ...s, 'stroke-width': 5 }, h);
  E('path', { d: 'M-140 -80 Q0 -235 140 -80 Z', fill: '#e8343d', ...s }, h); E('path', { d: 'M20 -88 Q150 -110 225 -70 Q130 -58 20 -68 Z', fill: '#b5222b', ...s }, h);
} };

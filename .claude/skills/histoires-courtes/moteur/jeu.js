// Le jeu d'acteur : des clés dans le temps, plus ce qui vit tout seul (clignements, respiration, cheveux en retard).
const mel = (a, b, k) => Array.isArray(b) ? b.map((v, i) => mel(a[i], v, k)) : typeof b === 'number' ? a + (b - a) * k : b;
const DOUX = { doux: (x) => x * x * (3 - 2 * x), sec: (x) => 1 - (1 - x) ** 3, rebond: (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2 };
const BASE = { lid: .5, lidR: null, look: [0, 0], cross: 0, brow: 0, browR: 0, tilt: 0, mouth: 'moue', ouvre: 1, head: [0, 0, 0], ry: 0, pos: [0, 0, 0], hausse: 0, tremble: 0, armL: [[-.86, -.62, .05], [-.8, -1.02, .2]], armR: [[.86, -.62, .05], [.8, -1.02, .2]] };
// une clé dit : à « t », va vers ces valeurs en « d » secondes
function valeur(cles, nom, t) { let v = BASE[nom], k0 = null, dep = v; const fin = (k, x) => mel(dep ?? k[nom], k[nom], DOUX[k.f || 'doux'](Math.min(1, Math.max(0, (x - k.t) / (k.d ?? .2))))); for (const k of cles) { if (!(nom in k)) continue; if (k.t > t) break; dep = k0 ? fin(k0, k.t) : v; if (!k0 && k.t <= 0) dep = k[nom]; k0 = k; } return k0 ? fin(k0, t) : v; }
const hasard = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
function paupiere(t, off, sauf) { let b = 0; for (let i = 0; i < 60; i++) { const c = i * 2.3 + .9 + hasard(i) * 1.2 + off; if (sauf.some(([a, z]) => c > a && c < z)) continue; const x = (t - c) / .26; if (x > 0 && x < 1) b = Math.max(b, x < .4 ? x / .4 : 1 - (x - .4) / .6); } return b; }
const ETAT = Object.keys(BASE);
export function etat(plan, t, T) {                  // t : temps dans le plan ; T : temps dans la vidéo
  if (plan.fige) return { ...BASE, ...plan.cles[0] };  // image de contrôle, sans aucune vie
  const c = plan.cles || [], e = {}; for (const n of ETAT) e[n] = valeur(c, n, t);
  const yeuxOuverts = plan.sansCligner || [], bl = paupiere(T, 0, yeuxOuverts), br = paupiere(T, .05, yeuxOuverts); if (e.lidR === null) e.lidR = e.lid; e.lid += (1 - e.lid) * bl; e.lidR += (1 - e.lidR) * br;
  e.souffle = Math.sin(T * 1.9) * (1 + e.tremble * 1.5); e.hausse += .008 * Math.sin(T * 1.9 - .4);
  e.look = [e.look[0] + .03 * (hasard(Math.floor(T * 1.6)) - .5), e.look[1] + .02 * (hasard(Math.floor(T * 1.6) + 50) - .5)];
  if (e.tremble) { const f = Math.floor(T * 12); e.head = [e.head[0], e.head[1] + (hasard(f) - .5) * .07 * e.tremble, e.head[2] + (hasard(f + 9) - .5) * .08 * e.tremble]; e.pos = [e.pos[0] + (hasard(f + 5) - .5) * .05 * e.tremble, e.pos[1], e.pos[2]]; }
  for (const [a, z] of plan.parle || []) if (t >= a && t < z) { const f = Math.floor(t * 12), q = hasard(f * 1.3); if (q < .22 && f % 2) e.mouth = 'moue'; else { e.mouth = 'ouverte'; e.ouvre = .45 + .85 * q; } }
  // les cheveux arrivent après la tête
  const or = (x) => { const h = valeur(c, 'head', x), r = valeur(c, 'ry', x), p = valeur(c, 'pos', x); return [h[2] * 1 + p[0], h[1] + r]; }, n = or(t), v = or(Math.max(0, t - .17)); e.vent = [-(n[1] - v[1]) * .55 + (n[0] - v[0]) * .5 + .012 * Math.sin(T * 1.3) + (e.tremble ? (hasard(Math.floor(T * 12) + 3) - .5) * .09 * e.tremble : 0), .01 * Math.sin(T * 1.9)];
  return e;
}

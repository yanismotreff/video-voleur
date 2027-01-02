// Fait bouger Yanis sans toucher à son dessin : tout est construit une fois par yanis.js, puis seules les pièces bougent.
import * as T from "three";
const BOUCHE = 25, BRAS = 3;                       // rang des pièces dans la tête (bouche) et dans le corps (bras), voir yanis.js
const jette = (o) => o.traverse((m) => { if (m.isInstancedMesh) { m.dispose(); m.material.dispose(); } m.geometry?.dispose(); });
const plie = (mat, u) => { mat.onBeforeCompile = (s) => { s.uniforms.uVent = u; s.vertexShader = 'uniform vec2 uVent;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat hc = pow(max(0., .45 - position.y), 1.6); transformed.x += uVent.x * hc; transformed.z += uVent.y * hc;'); }; mat.customProgramCacheKey = () => 'vent'; return mat; };

export async function yanisVivant(options = {}) {
  // un exemplaire du module par bouche : chacun repart de la même graine, donc les cheveux sont toujours les mêmes
  const [A, B, C] = await Promise.all(['moue', 'ouverte', 'cri'].map((b) => import('./yanis.js?bouche=' + b + (options.cle ? '&perso=' + options.cle : ''))));
  const neutre = { lid: .5, look: [0, 0], brow: 0, browR: 0, tilt: 0 }, root = A.makeYanis({ ...options, ...neutre, mouth: 'moue' }), { head, body, arm } = root.userData;
  const moue = head.children.slice(BOUCHE, BOUCHE + 3), bouches = { moue: new T.Group() }; head.add(bouches.moue); moue.forEach((m) => bouches.moue.add(m));
  for (const [k, Mod] of [['ouverte', B], ['cri', C]]) { const y = Mod.makeYanis({ ...options, ...neutre, mouth: k }), g = y.userData.head.children[BOUCHE]; if (!g.isGroup) throw Error('bouche introuvable'); g.removeFromParent(); jette(y); head.add(g); bouches[k] = g; }
  const yeux = [[-1, 5], [1, 15]].map(([s, i]) => { const [ball, , up] = head.children[i].children; if (!up?.isGroup) throw Error('œil introuvable'); return { s, ball, up }; });
  // après le départ des 3 pièces de la moue : bonnet, sourcils, cheveux
  const [, sourcils, cheveux] = head.children.slice(BOUCHE, BOUCHE + 3); if (!sourcils.isMesh || !cheveux.isMesh) throw Error('cheveux introuvables');
  const p0 = sourcils.geometry.attributes.position.array.slice(), vent = { value: new T.Vector2() };
  plie(cheveux.material, vent); cheveux.customDepthMaterial = plie(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }), vent); cheveux.frustumCulled = false;
  let brasActuels = '', pieces = body.children.slice(BRAS, BRAS + 8), sourcilsActuels = '0,0,0';
  const REPOS = { armL: [[-.86, -.62, .05], [-.8, -1.02, .2]], armR: [[.86, -.62, .05], [.8, -1.02, .2]] };
  function pose(e) {
    for (const { s, ball, up } of yeux) { const k = s < 0 ? e.lid : e.lidR ?? e.lid; ball.rotation.set(-e.look[1] * .42, e.look[0] * .5 - s * .1 + (e.cross || 0) * -s, 0); up.rotation.x = -(.18 + (1 - k) * 1.02); up.rotation.z = -s * (e.tilt * .5 + .05); }
    const q = [e.brow, e.browR || 0, e.tilt].join(); if (q !== sourcilsActuels) { sourcilsActuels = q; const a = sourcils.geometry.attributes.position, v = a.array; for (let i = 0; i < v.length; i += 3) { const x = p0[i], y = p0[i + 1], u = (Math.abs(x) - .19) / .47, d = e.brow * .09 - (u - .5) * e.tilt * .22 + (x > 0 ? (e.browR || 0) * .07 : 0); v[i + 1] = y + d; v[i + 2] = p0[i + 2] + A.surfZ(x, Math.min(y + d, .6)) - A.surfZ(x, Math.min(y, .6)); } a.needsUpdate = true; }
    for (const [k, g] of Object.entries(bouches)) g.visible = k === (e.mouth || 'moue'); const o = e.ouvre ?? 1; for (const k of ['ouverte', 'cri']) { bouches[k].scale.y = o; }
    const L = e.armL || REPOS.armL, D = e.armR || REPOS.armR, b = JSON.stringify([L, D]); if (b !== brasActuels) { brasActuels = b; for (const m of pieces) { m.removeFromParent(); jette(m); } const n = body.children.length; const g = A.graine(101); arm(-1, L); A.graine(202); arm(1, D); A.graine(g); pieces = body.children.slice(n); }
    head.rotation.set(...(e.head || [0, 0, 0])); head.position.y = e.hausse || 0; const r = e.souffle || 0; body.scale.set(1 + .012 * r, 1 + .006 * r, 1 + .018 * r); root.rotation.y = e.ry || 0; root.position.set(...(e.pos || [0, 0, 0])); vent.value.set(...(e.vent || [0, 0]));
  }
  return { root, pose, cheveux, outils: A, bonnet: head.children[BOUCHE], yeux };
}

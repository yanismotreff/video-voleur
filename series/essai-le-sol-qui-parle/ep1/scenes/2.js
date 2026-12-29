const stage = makeStage(), { scene, camera } = stage; cuisine(scene);
const moi = makeKid(HEROS), frere = makeKid(FRERE); scene.add(moi.root, frere.root); PROPS.chair(scene, -2.6, .5, 20, '#f6b73c'); PROPS.desk(scene, .6, -.6, 0); const A = DUR * .2, B = DUR * .42, C = DUR * .72;
const P = [[-5.5, 0, 1.2], [-2.6, 1.5, .5], [.6, 2.36, -.6]];
function saut(t, a, d, u, v) { const k = clamp((t - a) / d); moi.root.position.set(lerp(u[0], v[0], k), lerp(u[1], v[1], k) + 2 * Math.sin(Math.PI * k), lerp(u[2], v[2], k)); return k; }
function renderAt(t) {
  if (t < A) { const k = saut(t, .3, A - .4, P[0], P[1]); joue(moi, k > 0 && k < 1 ? POSES.hop(k) : POSES.crouch()); moi.root.position.y = lerp(P[0][1], P[1][1], k) + 2 * Math.sin(Math.PI * k); }
  else { const k = saut(t, A + .1, .7, P[1], P[2]), y = lerp(P[1][1], P[2][1], k) + 2 * Math.sin(Math.PI * k); joue(moi, k < 1 ? POSES.hop(k, -1) : t < C ? POSES.balance(t) : POSES.yell(t)); moi.root.position.y = y; }
  const e = smooth(B, C - .2, t); frere.root.position.set(lerp(9, 4.1, e), 0, 2); frere.root.rotation.y = e < 1 ? -1.3 : -.7; joue(frere, e < 1 ? POSES.run(t * 9) : { ...POSES.stand(t), face: 'shock' });
  vise(camera, t < B ? [-.5, 5.5, 15] : t < C ? [2.5, 4.6, 14.5] : [1, 5.6, 11.5], t < B ? [-1.3, 4, 0] : t < C ? [2.4, 3.6, 0] : [.9, 5.6, 0]); stage.render();
}
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time)); renderAt(window.__hfThreeTime || 0);

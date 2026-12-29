const stage = makeStage(), { scene, camera } = stage; cuisine(scene);
const moi = makeKid(HEROS), frere = makeKid(FRERE), toutou = chien(scene); scene.add(moi.root, frere.root); moi.root.position.set(-3.4, 0, -2.2); frere.root.position.set(3.4, 0, -2.2); toutou.g.position.set(0, 0, .4);
const tapis = group(scene, 0, 0, -1.9); add(tapis, block(5.2, .14, 5.4, { r: .06 }), '#d8453c', 0, .07, 2.7); add(tapis, block(4.2, .16, 4.4, { r: .06 }), '#ffd95a', 0, .08, 2.7);
const CO = ['#ff5d3a', '#2aa7a0', '#f6b73c', '#8d55ff', '#ff8fb0', '#4a7fe0', '#59b84a', '#ffffff', '#1f9bd1', '#e84a5f', '#c98a1a'], tas = CO.map((c, i) => chaussure(scene, c, -2.5 + (i % 6) * 1.0, i < 6 ? 0 : .62, 2.6 + (i < 6 ? 0 : -.35) + .2 * Math.sin(i * 3), i * .9)), A = DUR * .18, B = DUR * .55, C = DUR * .74;
function renderAt(t) {
  const k = smooth(.2, A, t); tapis.rotation.x = -1.75 * k; const p = .15 + .85 * smooth(A * .4, A + .3, t); toutou.g.scale.set(1, p, 1); toutou.bouge(t); toutou.g.position.y = t > C ? .5 * Math.abs(Math.sin((t - C) * 6)) : 0; tas.forEach((s, i) => s.scale.setScalar(Math.max(.01, back(clamp((t - A - i * .1) / .35)))));
  joue(moi, t < C ? { ...POSES.shrug(), face: t < B ? 'shock' : 'sideeye' } : POSES.cheer(t)); joue(frere, t < A ? POSES.point(t) : t < C ? POSES.stand(t, 2) : POSES.cheer(t, 1));
  vise(camera, t < B ? [0, 5.6, 15.5 - t * .25] : t < C ? [.4, 3.4, 9.2] : [-.4, 5, 15], t < B ? [0, 3, 0] : t < C ? [0, 2.1, .8] : [0, 3, 0]); stage.render();
}
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time)); renderAt(window.__hfThreeTime || 0);

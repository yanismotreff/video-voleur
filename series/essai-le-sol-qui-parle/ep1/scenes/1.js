const stage = makeStage(), { scene, camera } = stage; cuisine(scene);
const moi = makeKid(HEROS); scene.add(moi.root); const s = chaussure(scene, '#ff5d3a', 0, 0, 0); const A = DUR * .3, B = DUR * .66, C = DUR * .84;
function renderAt(t) {
  pose(moi, t < A ? { ...POSES.stand(t), head: [26, 8 * Math.sin(t * 2), 0], face: t < A * .5 ? 'smile' : 'worry' } : t < B ? mix(POSES.stand(t), POSES.panic(t), smooth(A, A + .4, t)) : t < C ? { ...POSES.cheer(t), face: 'happy' } : POSES.flail(t));
  if (t >= C) moi.root.position.y = 1.2 * Math.abs(Math.sin((t - C) * 5)); else moi.root.position.y = Math.max(0, moi.root.position.y * 0);
  const k = clamp((t - C) / .9); s.visible = t > C - .3; s.position.set(1.6 + 2.2 * k, 3.2 * Math.sin(Math.PI * k) + .02, 2.2 + 1.5 * k); s.rotation.set(7 * k, 5 * k, 0);
  const z = t < A ? lerp(14, 11.5, t / A) : t < B ? 9.2 - .5 * smooth(A, B, t) : 14; vise(camera, [.6 * Math.sin(t * .6), t < B && t > A ? 5 : 4.6, z], [0, t < B && t > A ? 4.4 : 3.2, 0]); stage.render();
}
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time)); renderAt(window.__hfThreeTime || 0);

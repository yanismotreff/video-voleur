// Fiche du canard : ses 8 expressions et ses poses, pour vérifier le dessin.
window.couverture = (world, S) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 1080 1920'); svg.style.cssText = 'position:absolute;inset:0;width:1080px;height:1920px;background:#ffe9b8'; world.appendChild(svg);
  [['neutre', {}], ['malin', { regard: [.7, 0] }], ['choc', { bras: [150, 150], saut: 20 }], ['rire', { penche: -8, bras: [40, 60] }], ['jaloux', { regard: [-.9, .1] }], ['peur', { bras: [100, 100], dir: -1 }], ['triste', { regard: [0, .8] }], ['fier', { carnet: true, bras: [70, 40] }], ['neutre', { parle: .8, bras: [12, 95] }]]
    .forEach(([f, o], i) => { new Canard(svg).set({ x: 190 + (i % 3) * 350, y: 600 + Math.floor(i / 3) * 610, s: .92, t: 2, face: f, ...o }); const e = document.createElementNS('http://www.w3.org/2000/svg', 'text'); e.setAttribute('x', 190 + (i % 3) * 350); e.setAttribute('y', 648 + Math.floor(i / 3) * 610); e.setAttribute('text-anchor', 'middle'); e.setAttribute('font-size', 40); e.textContent = f; svg.appendChild(e); });
};

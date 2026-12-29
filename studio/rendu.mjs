// Fabrique une scène, image par image, puis ajoute la voix.
//   node studio/rendu.mjs episode1 1                    -> episode1/scene1.mp4
//   node studio/rendu.mjs episode1 1 --apercu 0.5,2.9   -> quelques images seulement (dans --sortie DOSSIER)
//   PARALLELE=2 (1 par défaut, le plus sûr ici) : nombre de navigateurs en même temps
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FPS = +(process.env.IPS || 30), SORTIE = 30;   // IPS : images calculées par seconde (15 = deux fois plus rapide) ; la vidéo sort toujours en 30
if (![15, 30].includes(FPS)) { console.error('IPS doit valoir 15 ou 30'); process.exit(1); }
const PW = process.env.PLAYWRIGHT || [path.join(RACINE, 'node_modules/playwright-core'), path.join(os.homedir(), 'claude-animation-skills/kit/node_modules/playwright-core')].find((d) => fs.existsSync(d));
if (!PW) { console.error('playwright-core manque : lance « npm ci » dans le dossier du projet'); process.exit(1); }
const { chromium } = createRequire(import.meta.url)(PW);
const [ep, num, ...opt] = process.argv.slice(2), arg = (n) => opt.includes(n) ? opt[opt.indexOf(n) + 1] : null;
if (!ep || !num) { console.error('usage : node studio/rendu.mjs episode1 1'); process.exit(1); }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  const f = path.join(RACINE, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  const permis = [path.join(RACINE, 'studio'), path.join(RACINE, ep)].some((d) => f.startsWith(d + path.sep));
  if (!permis || !fs.existsSync(f) || !MIME[path.extname(f)]) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] }); fs.createReadStream(f).pipe(r);
});
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${srv.address().port}/studio/page.html?scene=/${ep}/scene${num}.js&q=0.6667&aa=0`;
// Les images finies sont gardées dans .rendu/ : après une coupure, relancer la même commande reprend là où on s'était arrêté.
// Si le code de la scène change, l'empreinte change et on repart d'un dossier neuf.
function dossierReprise() {
  const h = crypto.createHash('sha1').update(String(FPS)); for (const f of ['studio/moteur.js', 'studio/personnages.js', 'studio/decors.js', 'studio/page.html', 'studio/auto.js', `${ep}/histoire.json`, `${ep}/temps.json`, `${ep}/scene${num}.js`, `${ep}/calage.json`, `${ep}/voix.json`]) { const p = path.join(RACINE, f); if (fs.existsSync(p)) h.update(fs.readFileSync(p)); }
  return path.join(RACINE, '.rendu', `${ep}-scene${num}-${h.digest('hex').slice(0, 10)}`);
}
const infos = JSON.parse(fs.readFileSync(path.join(RACINE, ep, 'voix.json')))[num];          // { fichier, debut, fin } en secondes
const duree = Math.round((infos.fin - infos.debut) * SORTIE) / SORTIE, N = Math.ceil(duree * FPS - 1e-6), apercu = arg('--apercu');
const D = apercu ? path.resolve(arg('--sortie') || '.') : dossierReprise(); fs.mkdirSync(D, { recursive: true });
const file = apercu ? apercu.split(',').map((t) => ({ t: +t, f: `s${num}-${(+t).toFixed(2)}.jpg` })) : [...Array(N)].map((_, i) => ({ t: infos.debut + i / FPS, f: String(i).padStart(5, '0') + '.jpg' }));
if (!apercu) { const n = file.length; for (let i = file.length - 1; i >= 0; i--) if (fs.existsSync(path.join(D, file[i].f))) file.splice(i, 1); if (file.length < n) console.log(`reprise : ${n - file.length} images déjà faites`); }
const total = file.length, t0 = Date.now(); let fait = 0;
const ouvrier = async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); let err = null;
    p.on('pageerror', (e) => { err = e; console.error('ERREUR', e.message); }); p.on('console', (m) => { if (m.type() === 'error') console.error(m.text()); });
    await p.goto(url); const fin = Date.now() + 90000;
    while (!(await p.evaluate(() => window.pret === true))) { if (err || Date.now() > fin) throw err || new Error('la page ne démarre pas'); await new Promise((r) => setTimeout(r, 100)); }
    for (let x; (x = file.shift());) {
      await p.evaluate((t) => window.image(t), x.t); const img = await p.screenshot({ type: 'jpeg', quality: 95, timeout: 600000 }); fs.writeFileSync(path.join(D, x.f + '.tmp'), img); fs.renameSync(path.join(D, x.f + '.tmp'), path.join(D, x.f)); console.log(x.f, ((Date.now() - t0) / 1000).toFixed(1) + ' s');
      if (err) throw err; if (++fait % 30 === 0) console.log(`${fait}/${total} images, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
  } finally { await b.close(); }
};
try { await Promise.all([...Array(Math.min(total, +(process.env.PARALLELE || 1)))].map(ouvrier)); } catch (e) { console.error(e.message); process.exit(1); }
srv.close();
console.log(`${total} images en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
if (!apercu) {
  const out = path.join(RACINE, ep, `scene${num}.mp4`), d = duree;
  execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-framerate', FPS, '-i', path.join(D, '%05d.jpg'), ...(infos.fichier ? ['-ss', infos.debut, '-t', d, '-i', path.join(RACINE, infos.fichier)] : ['-f', 'lavfi', '-t', d, '-i', 'anullsrc=r=48000:cl=stereo']),
    '-c:v', 'libx264', '-vf', `fps=${SORTIE},tpad=stop_mode=clone:stop_duration=1`, '-frames:v', Math.round(duree * SORTIE), '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-af', `apad,atrim=0:${d}`, '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], { stdio: 'inherit' });
  fs.rmSync(D, { recursive: true }); console.log(out);
}

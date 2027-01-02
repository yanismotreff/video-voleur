// node film.mjs <film.json> images <dossier> 0.5 2 ...      quelques images
// node film.mjs <film.json> morceau <dossier> <k> <n>       le morceau k sur n, à 24 images par seconde (ou film.fps)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
let pw; for (const p of (process.env.NODE_PATH || '').split(':')) try { pw = createRequire(p + '/x.js')('playwright'); break; } catch {}
const ICI = path.dirname(new URL(import.meta.url).pathname), TY = { '.html': 'text/html', '.js': 'text/javascript' }, [fichier, quoi, out, ...a] = process.argv.slice(2), film = JSON.parse(fs.readFileSync(fichier));
const s = http.createServer((q, r) => { const f = path.join(ICI, path.posix.normalize('/' + q.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TY[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1'); await new Promise((k) => s.on('listening', k));
const FPS = +process.env.FPS || film.fps || 24; const ARGS = [...(process.env.RENDU || '--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist').split(' '), '--disable-gpu-watchdog'];
let b, p, duree, erreurs = [];
async function ouvre() {
  b = await pw.chromium.launch({ args: ARGS, headless: !(process.env.RENDU && process.env.DISPLAY) }); p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.setDefaultTimeout(300000); erreurs = [];
  p.on('pageerror', (e) => erreurs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) erreurs.push(m.text().slice(0, 400)); });
  await p.goto(`http://127.0.0.1:${s.address().port}/film.html${process.env.PETIT ? '?petit' : ''}`); await p.waitForFunction('window.__pret', null, { timeout: 60000 }); const d = Date.now();
  duree = await p.evaluate((f) => window.charge(f), film); console.log('construction', Date.now() - d, 'ms, durée', duree, 's'); if (erreurs.length) throw Error(erreurs.join(' ; '));
}
// le navigateur peut planter au milieu : on le rouvre et on refait l'image, jamais d'image noire dans la vidéo
async function prend(t, nom) { for (let essai = 1; ; essai++) try { if (!b) await ouvre(); const d = Date.now(), u = await p.evaluate((t) => window.image(t), t), j = Buffer.from(u.split(',')[1], 'base64'); if (erreurs.length) throw Error(erreurs.join(' ; ')); if (j.length < (process.env.PETIT ? 8000 : 120000)) throw Error(`image vide (${j.length} octets)`); fs.writeFileSync(path.join(out, nom), j); return console.log(nom, Date.now() - d, 'ms'); } catch (e) { console.log(`${nom}, essai ${essai} : ${String(e.message).slice(0, 300)}`); await b?.close().catch(() => {}); b = null; if (essai === 4) process.exit(1); } }
fs.mkdirSync(out, { recursive: true });
if (quoi === 'images') for (const t of a) await prend(+t, `t${(+t).toFixed(2).padStart(6, '0')}.jpg`); else { const N = Math.round(film.plans.reduce((x, q) => x + q.dur, 0) * FPS), [k, n] = a.map(Number); for (let i = Math.floor(N * k / n); i < Math.floor(N * (k + 1) / n); i++) if (!(process.env.PETIT && fs.existsSync(path.join(out, `i${String(i).padStart(5, '0')}.jpg`)))) await prend(i / FPS, `i${String(i).padStart(5, '0')}.jpg`); }
await b.close(); s.close(); process.exit(0);

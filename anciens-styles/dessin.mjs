// Ouvre une scène dans un navigateur et sait dessiner n'importe quel instant, quel que soit le style.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright-core'; import { R, STYLES } from './styles.mjs';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
export async function ouvre(style, dossier, k, duree, work) {
  const st = STYLES[style]; if (!st) throw new Error(`style inconnu : ${style}`);
  execFileSync('python3', [path.join(R, 'usine/prepare.py'), st.mode, st.doc, dossier, String(k), String(duree), work], { stdio: ['ignore', 'inherit', 'pipe'], encoding: 'utf8' });
  const base = path.resolve(work), srv = http.createServer((q, r) => {
    const f = path.resolve(base, '.' + path.posix.normalize('/' + decodeURIComponent(q.url.split('?')[0]))), m = MIME[path.extname(f)];
    if (!f.startsWith(base + path.sep) || !m || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': m }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const origine = `http://127.0.0.1:${srv.address().port}`;
  const zach = st.mode === 'zach', baton = st.mode === 'baton', erreurs = [];
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(zach ? { viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1.5 } : { viewport: { width: 1080, height: 1920 } }); p.setDefaultTimeout(240000);
  await p.route('**/*', (r) => r.request().url().startsWith(origine) || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort());       // rien ne sort sur internet
  p.on('pageerror', (e) => erreurs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) erreurs.push(m.text()); });
  const ferme = async () => { await b.close(); srv.close(); };
  try {
    await p.goto(`${origine}/index.html${zach ? '?render=1' : ''}`, { waitUntil: 'load', timeout: 240000 }); await p.evaluate(() => document.fonts.ready.then(() => true));
    if (baton) await p.evaluate(() => Promise.all([document.fonts.load('700 40px Poppins'), document.fonts.load('700 40px Lora')]).then(() => true));
    const fin = Date.now() + 240000, pret = () => p.evaluate(([z, s]) => z ? !!window.renderAt : s ? !!window.renderFrame : !('__built' in window) || window.__built === true, [zach, baton]);
    while (!(await pret())) { if (erreurs.length || Date.now() > fin) throw new Error(erreurs[0] || 'la scène ne démarre pas'); await new Promise((r) => setTimeout(r, 200)); }
  } catch (e) { await ferme(); throw new Error([...new Set([e.message, ...erreurs])].join('\n')); }
  const image = async (t) => {
    await p.evaluate(([t, z, s]) => {
      if (z) return void window.renderAt(t); if (s) return void window.renderFrame(Math.round(t * 30));
      window.__hfThreeTime = t; for (const l of Object.values(window.__timelines || {})) l.totalTime(t, false);
      window.dispatchEvent(new CustomEvent('hf-seek', { detail: { time: t } }));
    }, [t, zach, baton]);
    return p.screenshot({ type: 'jpeg', quality: 95, timeout: 240000 });
  };
  return { image, erreurs, ferme };
}

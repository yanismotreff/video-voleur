// Dessine une scène, ajoute la voix et les sous-titres.
//   node usine/rendu.mjs <dossier de l'épisode> 2            -> scene2.mp4
//   node usine/rendu.mjs <dossier de l'épisode> 2 --apercu   -> apercu2.jpg (9 images) ; erreur si la scène ne marche pas
//   node usine/rendu.mjs --demo roblox                       -> demo-roblox.jpg
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { ouvre } from './dessin.mjs'; import { STYLES } from './styles.mjs'; import { sousTitres } from './textes.mjs';
const A = process.argv.slice(2), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'scene-')), ff = (...a) => execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });
const uni = (f) => { const r = spawnSync('ffmpeg', ['-nostdin', '-i', f, '-vf', 'signalstats,metadata=print:file=-', '-f', 'null', '-'], { encoding: 'utf8' }).stdout, v = (k) => +(r.match(new RegExp(`${k}=([\\d.]+)`)) || [])[1]; return v('YMAX') - v('YMIN') < 12; };
async function planche(style, dossier, k, duree, temps, sortie, ass) {
  const s = await ouvre(style, dossier, k, duree, path.join(tmp, 'page')), t0 = Date.now(); let vides = 0;
  try { for (const [i, t] of temps.entries()) { const f = path.join(tmp, `a${i}.jpg`); fs.writeFileSync(f, await s.image(t)); if (uni(f)) { vides++; console.log(`image vide à ${t.toFixed(2)} s`); } } } finally { await s.ferme(); }
  console.log(`${style} ${k} : ${((Date.now() - t0) / temps.length / 1000).toFixed(2)} s par image`);
  for (const [i, t] of temps.entries()) ff('-i', path.join(tmp, `a${i}.jpg`), '-vf', `${ass ? `setpts=PTS+${t}/TB,ass=${ass},` : ''}scale=360:640`, '-frames:v', '1', path.join(tmp, `b${i}.jpg`));
  ff('-framerate', '1', '-i', path.join(tmp, 'b%d.jpg'), '-vf', `tile=${temps.length > 6 ? 5 : temps.length}x${Math.ceil(temps.length / 5)}`, '-frames:v', '1', sortie);
  const e = [...new Set(s.erreurs)]; if (e.length || vides > temps.length / 3) { console.error('ERREURS\n' + e.join('\n') + (vides ? `\n${vides} images vides sur ${temps.length}` : '')); process.exitCode = 1; } else console.log('Planche :', sortie, 'aux instants', temps.map((x) => x.toFixed(1)).join(' '));
}
try {
  if (A[0] === '--demo') { const n = A[1], d = { 'stick-figure': 30, 'zach-3d-films': 26 }[n] || 4; await planche(n, tmp, 'demo', d, [.05, .3, .5, .7, .95].map((x) => x * d), `demo-${n}.jpg`); }
  else {
    const D = path.resolve(A[0]), k = A[1], H = JSON.parse(fs.readFileSync(path.join(D, 'histoire.json'))), T = JSON.parse(fs.readFileSync(path.join(D, 'temps.json')))[k], S = path.join(D, 'scenes'), ass = path.join(tmp, 's.ass'), N = Math.max(1, Math.round(T.fin * 30)), duree = N / 30;
    sousTitres(ass, T, +k === H.scenes.length ? H.vote : null);
    if (A[2] === '--apercu') await planche(H.style, S, k, duree, [...Array(10)].map((_, i) => (i + .3) / 10 * duree), path.join(D, `apercu${k}.jpg`), ass);
    else {
      const ips = +(process.env.IPS || STYLES[H.style].ips), n = Math.ceil(duree * ips - 1e-6), file = [...Array(n).keys()], nb = Math.min(+(process.env.PARALLELE || 2), n), t0 = Date.now(); let fait = 0;
      await Promise.all([...Array(nb)].map(async (_, w) => { const s = await ouvre(H.style, S, k, duree, path.join(tmp, `page${w}`)); try { for (let i; (i = file.shift()) !== undefined;) { fs.writeFileSync(path.join(tmp, String(i).padStart(5, '0') + '.jpg'), await s.image(i / ips)); if (++fait % 60 === 0) console.log(`${fait}/${n} images, ${((Date.now() - t0) / 1000).toFixed(0)} s`); } if (s.erreurs.length) throw new Error(s.erreurs[0]); } finally { await s.ferme(); } }));
      console.log(`${n} images en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
      ff('-framerate', String(ips), '-i', path.join(tmp, '%05d.jpg'), '-i', path.join(D, `voix${k}.mp3`), '-vf', `scale=1080:1920,fps=30,tpad=stop_mode=clone:stop_duration=1,ass=${ass}`, '-frames:v', String(N), '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-video_track_timescale', '15360', '-af', `apad,atrim=0:${duree}`, '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', path.join(D, `scene${k}.mp4`));
    }
  }
} catch (e) { console.error('ERREURS\n' + (e.stderr || e.message)); process.exitCode = 1; } finally { fs.rmSync(tmp, { recursive: true, force: true }); }

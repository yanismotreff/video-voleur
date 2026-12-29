// Colle les six scènes d'un épisode, avec la voix d'origine sans blanc entre les scènes.
//   node studio/assemble.mjs episode1   -> episode1/episode1.mp4
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ep = process.argv[2], D = path.join(R, ep), FPS = 30;
const V = JSON.parse(fs.readFileSync(path.join(D, 'voix.json'))), n = Object.keys(V).sort((a, b) => a - b), out = path.join(D, `${ep}.mp4`);
for (const k of n) if (!fs.existsSync(path.join(D, `scene${k}.mp4`))) { console.error(`il manque scene${k}.mp4`); process.exit(1); }
const liste = path.join(D, '.liste.txt'); fs.writeFileSync(liste, n.map((k) => `file 'scene${k}.mp4'`).join('\n'));
const son = n.map((k, i) => { const d = Math.round((V[k].fin - V[k].debut) * FPS) / FPS; return `[${i + 1}:a]aresample=48000,atrim=${V[k].debut}:${V[k].debut + d},asetpts=PTS-STARTPTS,apad,atrim=0:${d}[a${i}]`; }).join(';');
execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', liste, ...n.flatMap((k) => ['-i', path.join(R, V[k].fichier)]), '-filter_complex', `${son};${n.map((_, i) => `[a${i}]`).join('')}concat=n=${n.length}:v=0:a=1,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]`, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], { stdio: 'inherit' });
fs.rmSync(liste); console.log(out);

// Vérifie qu'un épisode peut être fabriqué, et cale les scènes sur les sons.   node studio/prepare.mjs episode2 [vote]
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ep = process.argv[2] || '', vote = process.argv[3] || '1', S = [1, 2, 3, 4, 5, 6];
const stop = (m) => { console.error(`\nIMPOSSIBLE DE FABRIQUER L'ÉPISODE : ${m}\n`); if (process.env.GITHUB_ACTIONS) console.log(`::error::${m}`); process.exit(1); }, la = (...p) => fs.existsSync(path.join(R, ...p));
if (!/^episode([1-9]|[1-9]\d)$/.test(ep)) stop(`« ${ep} » n'est pas un numéro d'épisode.`); if (!['1', '2'].includes(vote)) stop('le vote doit être 1 ou 2.');
const sans = S.filter((n) => !la(ep, `scene${n}.js`)); if (sans.length) stop(`les images de ${ep} ne sont pas encore programmées (scènes ${sans.join(', ')}).`);
if (!la(ep, 'temps.json') && S.every((n) => la('voix', ep, `${n}.mp3`))) execFileSync('node', [path.join(R, 'studio/calage.mjs'), ep, vote], { stdio: 'inherit' });     // six sons séparés : calage automatique
const V = la(ep, 'voix.json') ? JSON.parse(fs.readFileSync(path.join(R, ep, 'voix.json'))) : {}, muet = S.filter((n) => !V[n]?.fichier || !la(V[n].fichier));
if (muet.length) stop(`il manque la voix calée des scènes ${muet.join(', ')}. Mets six sons dans voix/${ep}/ (1.mp3 à 6.mp3), ou lance d'abord « Écouter une voix » si tu as un seul son.`);
for (const n of S) console.log(`scène ${n} : ${(V[n].fin - V[n].debut).toFixed(1)} s, ${V[n].fichier}`);

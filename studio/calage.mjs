// Cale les textes d'un épisode sur ses sons, tout seul.   node studio/calage.mjs episode2 [vote]
// Lit textes/episodes.json et voix/episode2/1.mp3 ... ; sans son, il estime la durée. Écrit episode2/calage.json et episode2/voix.json
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const poids = (s) => s.replace(/[^\p{L}\p{N}]/gu, '').length;
export function decoupe(texte) { const P = []; let d = 0; const re = /(?:[.!?]+(?:\s»)?|\s:|,)(?=\s|$)/g; for (let m; (m = re.exec(texte));) { const f = m.index + m[0].length; P.push({ a: d, b: f, fort: !m[0].startsWith(',') }); d = f; while (texte[d] === ' ') d++; } if (d < texte.length) P.push({ a: d, b: texte.length, fort: true });
  return P.reduce((L, p) => { const q = L.at(-1); if (q && !q.fort) { q.b = p.b; q.fort = p.fort; } else L.push({ ...p }); return L; }, []); }      // les virgules ne coupent pas
export function niveaux(f) { const raw = execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], { maxBuffer: 1 << 28 }), s = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1), w = 160, L = []; for (let i = 0; i + w <= s.length; i += w) { let e = 0; for (let j = i; j < i + w; j++) e += s[j] * s[j]; L.push(20 * Math.log10((Math.sqrt(e / w) + 1) / 32768)); } return L; }   // un point toutes les 10 ms
export function cale(texte, L) {
  const P = decoupe(texte); if (!L) { let t = 0.05; for (const p of P) { p.t0 = t; t += poids(texte.slice(p.a, p.b)) / 14.2; p.t1 = t; t += .24; } return { P, debut: 0, fin: t - .16 }; }
  const seuil = -38; let i0 = 0, i1 = L.length - 1; while (L[i0] < seuil) i0++; while (L[i1] < seuil) i1--;
  const S = []; for (let i = i0; i <= i1; i++) if (L[i] < seuil) { let j = i; while (L[j] < seuil) j++; if (j - i >= 9) S.push([i / 100, j / 100]); i = j; }
  const A = i0 / 100, Z = (i1 + 1) / 100, W = P.map((p) => poids(texte.slice(p.a, p.b)) + 1.5), n = P.length; if (S.length < n - 1) throw new Error(`seulement ${S.length} pauses pour ${n} phrases`);
  const k = (Z - A - .25 * (n - 1)) / W.reduce((a, b) => a + b); // programmation dynamique : quelles pauses séparent les phrases
  const C = Array.from({ length: n }, () => Array(S.length + 1).fill(Infinity)), Q = C.map((c) => c.map(() => -1)), cout = (d, w) => ((d - w * k) / (.25 + w * k * .35)) ** 2, prime = (s) => 5 * Math.max(0, .3 - (s[1] - s[0])) ** 1 * 2;
  for (let s = 0; s < S.length; s++) if (n > 1) C[0][s] = cout(S[s][0] - A, W[0]) + prime(S[s]);
  for (let p = 1; p < n - 1; p++) for (let s = p; s < S.length; s++) for (let r = p - 1; r < s; r++) { const c = C[p - 1][r] + cout(S[s][0] - S[r][1], W[p]) + prime(S[s]); if (c < C[p][s]) { C[p][s] = c; Q[p][s] = r; } }
  const B = Array(n - 1); if (n > 1) { let m = Infinity; for (let r = n - 2; r < S.length; r++) { const c = C[n - 2][r] + cout(Z - S[r][1], W[n - 1]); if (c < m) { m = c; B[n - 2] = r; } } for (let p = n - 2; p > 0; p--) B[p - 1] = Q[p][B[p]]; }
  P.forEach((p, i) => { p.t0 = i ? S[B[i - 1]][1] : A; p.t1 = i < n - 1 ? S[B[i]][0] : Z; }); return { P, debut: Math.max(0, A - .03), fin: Math.min(L.length / 100, Z + .08) };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ep = process.argv[2], vote = +(process.argv[3] || 1), n = +ep.replace(/\D/g, ''), E = JSON.parse(fs.readFileSync(path.join(R, 'textes/episodes.json'))).find((e) => e.n === n), out = {}, voix = {}; fs.mkdirSync(path.join(R, ep), { recursive: true });
  for (const s of E.scenes) { if (s.vote && s.vote !== vote) continue; const f = `voix/${ep}/${s.scene}.mp3`, son = fs.existsSync(path.join(R, f)), c = cale(s.texte, son ? niveaux(path.join(R, f)) : null); out[s.scene] = { texte: s.texte, vote: s.vote, phrases: c.P.map(({ a, b, t0, t1 }) => ({ a, b, t0: +t0.toFixed(3), t1: +t1.toFixed(3) })) }; voix[s.scene] = { fichier: son ? f : null, debut: +c.debut.toFixed(3), fin: +c.fin.toFixed(3) }; console.log(`scène ${s.scene} : ${(c.fin - c.debut).toFixed(1)} s ${son ? '(calée sur la voix)' : '(durée estimée, pas encore de voix)'}`); }
  fs.writeFileSync(path.join(R, ep, 'calage.json'), JSON.stringify(out, null, 1)); fs.writeFileSync(path.join(R, ep, 'voix.json'), JSON.stringify(voix, null, 1));
}

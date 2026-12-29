// Accroche les images et les sous-titres aux mots du texte : q('La patte a tourné') donne l'instant où la voix le dit.
import { sousTitres } from './decors.js';
export async function repere(ep, num) {
  const C = (await (await fetch(`/${ep}/calage.json`)).json())[num], T = C.texte, F = C.phrases;
  const instant = (i) => { const p = F.find((p) => i < p.b) || F.at(-1); return p.t0 + (p.t1 - p.t0) * Math.max(0, Math.min(1, (i - p.a) / (p.b - p.a))); };
  const q = (mot, apres = 0) => { const i = T.indexOf(mot); if (i < 0) throw new Error(`« ${mot} » n'est pas dans le texte de la scène ${num}`); return instant(i) + apres; };
  const finDe = (mot) => { const i = T.indexOf(mot); if (i < 0) throw new Error(`« ${mot} » absent`); return instant(i + mot.length - .01); };
  // sous-titres : morceaux de 16 lettres environ, sans couper « ni les deux-points tout seuls ; forts : mots à mettre en jaune
  const titres = (forts = []) => { const L = []; for (const p of F) { const mots = [...T.slice(p.a, p.b).matchAll(/(?:« )?\S+(?: [»:!?;])*/g)]; let g = null; for (const m of mots) { if (g && (g.t + ' ' + m[0]).length <= 17) g.t += ' ' + m[0]; else { g = { t: m[0], i: p.a + m.index }; L.push(g); } } }
    return sousTitres(L.map((g) => { const f = forts.find((x) => g.t.includes(x)); return [instant(g.i), f ? g.t.replace(f, f.toUpperCase()) : g.t, { size: Math.min(f ? 112 : 98, Math.round(1450 / Math.max(g.t.length, 1))), ...(f ? { fill: '#ffd83d' } : {}) }]; })); };
  return { q, finDe, titres, vote: C.vote, fin: F.at(-1).t1 };
}

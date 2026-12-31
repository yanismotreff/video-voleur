// L'auteur : quelqu'un parti de zéro devient riche. Une histoire courte par jour, en une seule partie, sans voix.
//   ecrire            -> invente et range histoires/NNN/ (IDEE : une idée déjà acceptée, facultatif)
//   decision oui|non  -> accepte ou refuse l'histoire en attente       creneau 1|2 [essai] -> ce que l'horaire doit faire
//   etat              -> la prochaine partie à fabriquer               fini <id> <partie>
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), HI = path.join(R, 'histoires'), LISTE = path.join(HI, 'liste.json'), J = (f) => JSON.parse(fs.readFileSync(f)), W = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 1) + '\n'); };
const dit = (t) => { console.log(t); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, t + '\n'); }, sort = (o) => { for (const [k, v] of Object.entries(o)) if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); }, non = (m) => { dit(`## Ça n'a pas marché\n\n${m}`); console.log(`::error::${m}`); process.exit(1); };
const L = J(LISTE), attente = () => L.find((h) => h.statut === 'proposée'), mots = (t) => t.split(/\s+/).filter((m) => /[\p{L}\p{N}]/u.test(m)).length, euros = (n) => `${n.toLocaleString('fr-FR').replace(/\s/g, ' ')} €`;
const T = (d) => ({ type: 'string', description: d }), O = (properties, required = Object.keys(properties)) => ({ type: 'object', additionalProperties: false, required, properties }), A = (items) => ({ type: 'array', items });
const un = (t) => t.replace(/\s+/g, ' ').trim();
const SCHEMA = O({ titres: A(O({ lignes: A(T('une ligne du titre, 14 signes au plus')) })), titre_prefere: { type: 'integer', description: 'numéro de ton titre préféré, 1 à 3' }, premieres: A(O({ dit: T('une première phrase possible'), cap: T('les mêmes mots, avec *étoiles* autour des mots forts') })), premiere_preferee: { type: 'integer', description: 'numéro de ta première phrase préférée, 1 à 3' }, pourquoi: T('en une phrase simple, pourquoi tu préfères ce titre et cette phrase'),
  heros: T('prénom de celui qui devient riche'), resume: T("l'histoire en une phrase simple, avec la fin"), ressort: T("en une phrase : d'où vient la richesse et quelle est la blague de fin (sert à ne jamais refaire la même)"), personnages: T('description physique précise et constante de chaque personnage et objet important : corps, couleurs, vêtements, accessoires, puis les décors, très simples'), argent_depart: { type: 'integer', description: "argent du héros, en euros, à la première image" },
  parties: A(O({ couverture: T("ce qu'on voit sur la couverture : un seul sujet énorme et drôle, sans donner la fin"), scenes: A(O({ plans: A(O({ dit: T('la phrase, nombres en lettres'), cap: T('la même phrase en sous-titre, nombres en chiffres, avec *étoiles* autour des mots forts'), image: T("ce qu'on voit : une image très simple, un seul sujet, un seul gag"), argent: { type: 'integer', description: "argent que le héros possède vraiment, en euros, à la fin de cette phrase" } })) })), legende: T('légende de la vidéo, sans dévoiler la fin'), hashtags: T('4 à 6 hashtags'), epingle: T('commentaire à épingler, une question') })) });
const duree = (t) => { const s = (t.toLowerCase().replace(/([a-zà-ÿ]{2,})es?(?=[^a-zà-ÿ]|$)/g, '$1').match(/[aeiouyàâéèêëîïôöùûüœ]+/g) || []).length; return Math.round(100 * Math.max(.8, .2 * s + .14 + .12 * (t.match(/[,:](?= )/g) || []).length)) / 100; };   // le temps de dire la phrase tranquillement
const sansNombre = (t) => un(t.toLowerCase().replace(/\*/g, '').replace(/(?<![a-zà-ÿ])(zéro|une?|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingts?|trente|quarante|cinquante|soixante|cents?|mille|et|euros?|€|\d+)(?![a-zà-ÿ])/g, ' ').replace(/[\s-]+/g, ' '));
function controle(H) {
  const p = []; if (H.parties.length !== 1) return [`il faut une seule partie, pas ${H.parties.length}`]; if (H.argent_depart < 0 || H.argent_depart > 100) p.push('le héros commence avec 0 à 100 euros');
  if (H.titres.length !== 3) p.push('il faut exactement 3 titres'); H.titres.forEach((t, i) => { const m = mots(t.lignes.join(' ')); if (t.lignes.length !== 2 || t.lignes.some((l) => l.length > 14 || !/^[\p{L}\p{N} '’!?-]+$/u.test(l)) || m < 3 || m > 6) p.push(`titre ${i + 1} : 3 à 6 mots, sur 2 lignes de 14 signes au plus`); });
  if (H.premieres.length !== 3) p.push('il faut exactement 3 premières phrases'); for (const k of ['titre_prefere', 'premiere_preferee']) if (!(H[k] >= 1 && H[k] <= 3)) p.push(`${k} : 1, 2 ou 3`);
  const verif = (y) => { const c = `« ${y.dit.slice(0, 60)} »`; if (mots(y.dit) < 2 || mots(y.dit) > 10 || /[\[\]*_#{}<>|\\]|https?:/.test(y.dit)) p.push(`phrase à revoir (2 à 10 mots, aucun signe spécial) ${c}`); if (/\d/.test(y.dit)) p.push(`« dit » : écris les nombres en lettres ${c}`); if (sansNombre(y.cap) !== sansNombre(y.dit) || (y.cap.match(/\*/g) || []).length % 2) p.push(`« cap » doit avoir les mêmes mots que « dit » ${c}`); };
  H.premieres.forEach(verif); const P = H.parties[0], X = P.scenes.flatMap((s) => s.plans); if (!X.length) return ['il manque les phrases']; X.forEach(verif); const x = H.premieres[(H.premiere_preferee || 1) - 1] || X[0], Y = [x, ...X.slice(1)], m = Y.reduce((s, y) => s + mots(y.dit), 0), d = Y.reduce((s, y) => s + duree(y.dit), 0) + (Y.length - 1) * .3 + 1.25;
  if (m < 60 || m > 88) p.push(`il faut 65 à 85 mots en tout, pas ${m}`); if (X.length < 12 || X.length > 20) p.push(`13 à 19 phrases, pas ${X.length}`); if (d < 26 || d > 39) p.push(`l'histoire dure ${d.toFixed(0)} secondes, il en faut 28 à 37 : ${d > 39 ? 'raccourcis' : 'allonge'}`); if (P.scenes.length < 5 || P.scenes.length > 9) p.push(`5 à 9 scènes, pas ${P.scenes.length}`);
  P.scenes.forEach((s, k) => { if (!s.plans.length || s.plans.length > 5) p.push(`scène ${k + 1} : 1 à 5 phrases`); }); if (X.some((y) => !(y.argent >= 0 && y.argent <= 1e10))) p.push('argent impossible'); if (new Set(X.map((y) => y.argent)).size > 5) p.push('le compteur change 4 fois au plus');
  if (!(X.at(-1).argent >= 500000)) p.push('à la fin, le compteur montre au moins 500 000 euros'); if (!/\?\s*$/.test(X.at(-1).dit)) p.push('la toute dernière phrase est une question simple aux spectateurs'); return p;
}
const titreDe = (H, i) => { const t = un(H.titres[i - 1].lignes.join(' ')); return t[0].toUpperCase() + t.slice(1).toLowerCase().replace(new RegExp(`\\b${H.heros.toLowerCase()}\\b`, 'g'), H.heros); };
function raconte(h, H) { const e = (i, k) => (i + 1 === H[k] ? ' ⬅️ **mon choix**' : ''), X = H.parties[0].scenes.flatMap((s) => s.plans); return `## Histoire ${h.id} : ${H.titre}\n\n${X.map((x) => x.dit).join('  \n')}\n\n**Compteur :** ${[H.argent_depart, ...X.map((x) => x.argent)].filter((v, i, l) => !i || v !== l[i - 1]).map(euros).join(', puis ')}\n\n**3 titres de couverture**\n${H.titres.map((t, i) => `${i + 1}. ${t.lignes.join(' ').toUpperCase()}${e(i, 'titre_prefere')}`).join('\n')}\n\n**3 premières phrases**\n${H.premieres.map((x, i) => `${i + 1}. « ${x.dit} »${e(i, 'premiere_preferee')}`).join('\n')}\n\n${H.pourquoi}`; }
function range(id, H) {                                                           // applique le titre et la première phrase choisis, puis écrit l'histoire
  for (const y of H.parties[0].scenes.flatMap((q) => q.plans)) y.duree = duree(y.dit);
  const D = path.join(HI, id), x = H.premieres[H.premiere_preferee - 1]; H.titre = titreDe(H, H.titre_prefere); Object.assign(H.parties[0].scenes[0].plans[0], { dit: x.dit, cap: x.cap, duree: duree(x.dit) }); W(path.join(D, 'histoire.json'), H); let a = H.argent_depart;
  H.parties.forEach(({ couverture, ...P }, k) => { W(path.join(D, `p${k + 1}`, 'histoire.json'), { format: 'canard', muet: true, titre: H.titre, partie: k + 1, sur: H.parties.length, personnages: `${H.personnages}\nLE CANARD : déjà dessiné, voir canard.js. C'est la mascotte du compte.`, argent_depart: a, couverture: { titre: H.titre, lignes: H.titres[H.titre_prefere - 1].lignes, image: couverture }, ...P }); a = P.scenes.at(-1).plans.at(-1).argent; });
}
function ecrire() {
  if (attente()) { dit(`L'histoire ${attente().id} attend déjà une réponse : je n'en écris pas d'autre.`); return sort({ nouvelle: 'false' }); }
  const prete = L.find((h) => h.statut === 'acceptée' && !h.faites); if (prete && !(process.env.IDEE || '').trim()) { dit(`L'histoire ${prete.id} est acceptée et pas encore fabriquée : je n'en écris pas d'autre.`); return sort({ nouvelle: 'false' }); }
  const id = String(L.reduce((m, h) => Math.max(m, +h.id), 0) + 1).padStart(3, '0'), idee = (process.env.IDEE || '').trim().slice(0, 4000);
  const modele = J(path.join(R, 'essais/yanis/p1/histoire.json')).scenes.map((s) => s.plans.map((x) => x.dit).join('\n')).join('\n');
  const base = `Tu écris des vidéos TikTok verticales en français pour le compte « Le canard a tout vu ». L'idée est toujours la même : quelqu'un parti de zéro devient riche, d'une façon absurde. Tu fais le texte et la description des images, un dessinateur animera ensuite. Il n'y a pas de voix dans la vidéo : le patron ajoute la sienne après.

Écris une histoire complète, en une seule partie d'environ 30 secondes.
${idee ? `\nLe patron a déjà accepté cette idée, suis-la fidèlement :\n<idee>\n${idee}\n</idee>\n` : `\nHistoires déjà faites ou refusées. La tienne doit être complètement différente : autre héros, autre prénom, autre idée, autre source de richesse, autre blague.\n<deja_fait>\n${L.map((h) => `- ${h.titre} (${h.heros}) : ${h.ressort}`).join('\n') || 'aucune'}\n</deja_fait>\n`}
Voici une histoire réussie, écrite par le patron. Prends exactement ce ton et ce rythme, mais aucune de ses idées, blagues ou tournures :
<modele>
${modele}
</modele>

Règles :
- 65 à 85 mots en tout, 13 à 19 phrases, 5 à 9 scènes. 10 mots au plus par phrase. Beaucoup de phrases de 2 à 5 mots.
- Toujours le même schéma : il n'a rien, il tente un truc, ça explose, il est riche, une blague pour finir.
- Un seul héros et une seule idée, qu'un enfant de 8 ans comprend tout de suite. Mots de tous les jours.
- Pas d'explication, pas de calcul, pas de personnage inutile. Deux autres personnages au plus, et seulement pour une blague.
- La première phrase accroche tout de suite : le héros, son prénom, et son problème énorme ou absurde. Pas d'introduction, pas de « il était une fois ».
- La blague de fin est une vraie chute, liée au début de l'histoire. Puis la toute dernière phrase est une question simple aux spectateurs, à laquelle on a envie de répondre en commentaire.
- Absurde et drôle, jamais effrayant, jamais méchant. Un dialogue ou deux au plus, très courts, en disant avant qui parle.
- Le canard du compte a un petit rôle visible dans l'histoire : objet, animal, collègue, mascotte, témoin. Sur la dernière image, c'est lui qui regarde le spectateur.
- Le héros devient riche honnêtement. Pas de conseil d'argent, pas de promesse de gain facile. Personnages inventés : ni personne réelle, ni marque. Visible par tous.
- Compteur : « argent » est l'argent du héros à la fin de la phrase, en euros. Il change 1 à 4 fois seulement : presque rien, puis zéro si possible, puis très riche.
- Images : une image très simple par phrase, un seul sujet, un seul gag, un fond uni. Dessin animé 2D façon bande dessinée, gestes exagérés.
- « dit » : nombres en lettres, aucun signe spécial. « cap » : la même phrase, avec les nombres en chiffres (« 1 000 joueurs ») et un passage fort entre *étoiles*.
- 3 titres de couverture vraiment différents : 3 à 6 mots, sur 2 lignes de 14 signes au plus, qui intriguent sans donner la fin.
- 3 premières phrases vraiment différentes : chacune va avec la même première image et avec la phrase 2. La première phrase de l'histoire est ta préférée.`;
  let suite = ''; for (let i = 1; i <= 3; i++) {
    const r = spawnSync('claude', ['-p', '--output-format', 'json', '--json-schema', JSON.stringify(SCHEMA), '--tools', '', '--strict-mcp-config', '--model', process.env.MODELE_HISTOIRE || 'opus'], { input: base + suite, encoding: 'utf8', maxBuffer: 1 << 26, timeout: 20 * 60000, cwd: fs.mkdtempSync(path.join(os.tmpdir(), 'auteur-')) });
    let H = null, m = ''; try { const o = JSON.parse(r.stdout); H = o.structured_output; if (!H) m = o.result || ''; } catch { m = r.stderr || String(r.error || ''); }
    if (!H) { console.log(`essai ${i} : ${m.slice(0, 300)}`); if (/limit|quota|auth|token|login/i.test(m)) non(`Claude n'a pas pu écrire : ${m.replace(/\s+/g, ' ').slice(0, 200)}`); continue; }
    const p = controle(H); if (p.length) { console.log(`essai ${i} : ${p.join(' ; ')}`); suite = `\n\nTa version précédente avait ces défauts, corrige-les et rends l'histoire entière :\n- ${p.join('\n- ')}\n\nVersion précédente :\n${JSON.stringify(H)}`; continue; }
    range(id, H);
    const h = { id, titre: H.titre, heros: H.heros, ressort: H.ressort, parties: H.parties.length, faites: 0, statut: idee ? 'acceptée' : 'proposée' }; L.push(h); W(LISTE, L); const t = raconte(h, H); dit(t); fs.writeFileSync(path.join(os.tmpdir(), 'histoire.md'), t); return sort({ nouvelle: 'true', id });
  }
  non("Claude n'a pas réussi à écrire l'histoire après trois essais.");
}
function decision(r) {                                                           // TITRE et PHRASE : 1, 2 ou 3 pour changer le choix de l'usine
  const h = attente(); if (!h) non("Aucune histoire n'attend de réponse."); h.statut = r === 'non' ? 'refusée' : 'acceptée'; const f = path.join(HI, h.id, 'histoire.json'), H = J(f);
  if (r !== 'non' && H.titres) { const t = +process.env.TITRE, p = +process.env.PHRASE; if (t >= 1 && t <= 3) H.titre_prefere = t; if (p >= 1 && p <= 3) H.premiere_preferee = p; range(h.id, H); h.titre = H.titre; }
  W(LISTE, L); sort({ id: h.id }); dit(r === 'non' ? `## « ${h.titre} » est refusée\n\nJ'en écris une autre tout de suite.` : `## « ${h.titre} » est acceptée\n\nLa vidéo sera prête vers 10 h.`);
}
function etat() {
  const max = +(process.env.CRENEAU || 2), h = L.find((x) => x.statut === 'acceptée' && x.faites < max); if (!h) { dit('Rien à fabriquer.'); return sort({ go: 'false' }); } const k = h.faites + 1, d = `histoires/${h.id}/p${k}`, o = { go: 'true', id: h.id, partie: k, dossier: d, dessine: fs.existsSync(path.join(R, d, 'scenes/scenes.js')), titre: h.parties > 1 ? `${h.titre} (partie ${k} sur ${h.parties})` : h.titre }; sort(o); console.log(o);
}
function fini(id, k) { const h = L.find((x) => x.id === id); if (!h || h.faites >= k) return; h.faites = k; if (k >= h.parties) h.statut = 'finie'; W(LISTE, L); dit(`« ${h.titre} » est terminée.`); }
const [quoi, a, b] = process.argv.slice(2); ({ ecrire, decision: () => decision(a === 'non' ? 'non' : 'oui'), etat, fini: () => fini(a, +b) }[quoi] || (() => non(`commande inconnue : ${quoi}`)))();

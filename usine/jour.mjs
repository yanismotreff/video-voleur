// L'auteur : un homme parti de zéro devient riche. Une histoire complète par jour, en 2 parties.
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
  heros: T('prénom de celui qui devient riche'), resume: T("toute l'histoire en 5 à 8 phrases simples, avec la fin, pour que le patron l'accepte ou la refuse"), ressort: T("en une phrase : d'où vient la richesse et quelle est la révélation (sert à ne jamais refaire la même)"), personnages: T('description physique précise et constante de chaque personnage et objet important : corps, couleurs, vêtements, accessoires, puis les décors. Dis lesquels ne doivent pas être montrés en partie 1'), argent_depart: { type: 'integer', description: "argent du héros, en euros, à la première image" },
  parties: A(O({ couverture: T("ce qu'on voit sur la couverture : un seul sujet énorme et drôle, sans donner la révélation"), scenes: A(O({ plans: A(O({ dit: T('une phrase dite par le canard'), cap: T('exactement les mêmes mots en sous-titre, avec *étoiles* autour des mots forts'), image: T("ce qu'on voit : lieu, personnages, action, gag, cadrage, et ce que fait le canard"), argent: { type: 'integer', description: "argent que le héros possède vraiment, en euros, à la fin de cette phrase" } })) })), legende: T('légende de la vidéo, sans dévoiler la fin'), hashtags: T('4 à 6 hashtags'), epingle: T('commentaire à épingler, une question') })) });
function controle(H) {
  const p = [], n = 2; if (H.parties.length !== n) return [`il faut ${n} parties, pas ${H.parties.length}`]; if (H.argent_depart < 0 || H.argent_depart > 200) p.push('le héros commence avec 0 à 200 euros');
  if (H.titres.length !== 3) p.push('il faut exactement 3 titres'); H.titres.forEach((t, i) => { const m = mots(t.lignes.join(' ')); if (t.lignes.length !== 2 || t.lignes.some((l) => l.length > 14 || !/^[\p{L}\p{N} '’!?-]+$/u.test(l)) || m < 3 || m > 6) p.push(`titre ${i + 1} : 3 à 6 mots, sur 2 lignes de 14 signes au plus`); });
  if (H.premieres.length !== 3) p.push('il faut exactement 3 premières phrases'); H.premieres.forEach((x, i) => { if (mots(x.dit) > 9 || mots(x.dit) < 4) p.push(`première phrase ${i + 1} : 4 à 9 mots`); });
  for (const k of ['titre_prefere', 'premiere_preferee']) if (!(H[k] >= 1 && H[k] <= 3)) p.push(`${k} : 1, 2 ou 3`);
  const verif = (y, q) => { if (mots(y.dit) < 3 || mots(y.dit) > 13 || /[\[\]*_#{}<>|\\]|https?:/.test(y.dit)) p.push(`${q} : phrase à revoir (3 à 13 mots, aucun signe spécial) « ${y.dit.slice(0, 60)} »`); if (/\d/.test(y.dit)) p.push(`${q} : écris les nombres en lettres « ${y.dit.slice(0, 60)} »`); if (un(y.cap.replace(/\*/g, '')) !== un(y.dit) || (y.cap.match(/\*/g) || []).length % 2) p.push(`${q} : « cap » doit avoir exactement les mots de « dit » « ${y.dit.slice(0, 60)} »`); };
  H.premieres.forEach((x) => verif(x, 'premières phrases'));
  H.parties.forEach((P, i) => { const X = P.scenes.flatMap((s) => s.plans), m = X.reduce((s, x) => s + mots(x.dit), 0), q = `partie ${i + 1}`; if (m < 158 || m > 198) p.push(`${q} : il faut 165 à 190 mots dits, pas ${m}`); if (X.length < 17 || X.length > 26) p.push(`${q} : 18 à 25 phrases, pas ${X.length}`); if (P.scenes.length < 6 || P.scenes.length > 9) p.push(`${q} : 6 à 9 scènes, pas ${P.scenes.length}`); if (X.length && mots(X[0].dit) > 9) p.push(`${q} : la première phrase a 9 mots au plus`);
    if (!X.slice(1, 3).some((x) => /\b(moi|je|j)\b/i.test(x.dit))) p.push(`${q} : le canard doit lâcher sa remarque drôle à la phrase 2 ou 3, en disant « moi » ou « je »`);
    P.scenes.forEach((s, k) => { if (!s.plans.length || s.plans.length > 6) p.push(`${q}, scène ${k + 1} : 1 à 6 phrases`); }); for (const y of X) { verif(y, q); if (!(y.argent >= 0 && y.argent <= 1e10)) p.push(`${q} : argent impossible`); } });
  const der = H.parties[1].scenes.at(-1)?.plans.at(-1); if (!(der?.argent >= 500000)) p.push(`à la fin, le compteur doit montrer qu'il est riche (500 000 euros au moins), pas ${der?.argent}`); if (!/\?\s*$/.test(der?.dit || '')) p.push('la toute dernière phrase de la partie 2 est une question simple aux spectateurs'); return p;
}
const titreDe = (H, i) => { const t = un(H.titres[i - 1].lignes.join(' ')); return t[0].toUpperCase() + t.slice(1).toLowerCase().replace(new RegExp(`\\b${H.heros.toLowerCase()}\\b`, 'g'), H.heros); };
function raconte(h, H) { const e = (i, k) => (i + 1 === H[k] ? ' ⬅️ **mon choix**' : ''); return `## Histoire ${h.id} : ${H.titre}\n\n${H.resume}\n\n**Compteur :** ${euros(H.argent_depart)} au début, ${euros(H.parties.at(-1).scenes.at(-1).plans.at(-1).argent)} à la fin.\n\n**3 titres de couverture**\n${H.titres.map((t, i) => `${i + 1}. ${t.lignes.join(' ').toUpperCase()}${e(i, 'titre_prefere')}`).join('\n')}\n\n**3 premières phrases**\n${H.premieres.map((x, i) => `${i + 1}. « ${x.dit} »${e(i, 'premiere_preferee')}`).join('\n')}\n\n${H.pourquoi}`; }
function range(id, H) {                                                           // applique le titre et la première phrase choisis, puis écrit l'histoire et ses deux parties
  const D = path.join(HI, id), x = H.premieres[H.premiere_preferee - 1]; H.titre = titreDe(H, H.titre_prefere); Object.assign(H.parties[0].scenes[0].plans[0], { dit: x.dit, cap: x.cap }); W(path.join(D, 'histoire.json'), H); let a = H.argent_depart;
  H.parties.forEach(({ couverture, ...P }, k) => { W(path.join(D, `p${k + 1}`, 'histoire.json'), { format: 'canard', titre: `${H.titre}, partie ${k + 1}`, partie: k + 1, sur: H.parties.length, personnages: `${H.personnages}\nLE CANARD : déjà dessiné, voir canard.js. Témoin et narrateur.`, argent_depart: a, couverture: { titre: H.titre, lignes: H.titres[H.titre_prefere - 1].lignes, image: couverture }, ...P }); a = P.scenes.at(-1).plans.at(-1).argent; });
}
function ecrire() {
  if (attente()) { dit(`L'histoire ${attente().id} attend déjà une réponse : je n'en écris pas d'autre.`); return sort({ nouvelle: 'false' }); }
  const prete = L.find((h) => h.statut === 'acceptée' && !h.faites); if (prete && !(process.env.IDEE || '').trim()) { dit(`L'histoire ${prete.id} est acceptée et pas encore fabriquée : je n'en écris pas d'autre.`); return sort({ nouvelle: 'false' }); }
  const id = String(L.reduce((m, h) => Math.max(m, +h.id), 0) + 1).padStart(3, '0'), idee = (process.env.IDEE || '').trim().slice(0, 4000);
  const modele = [1, 2].map((k) => `Partie ${k} :\n${J(path.join(R, `essais/frigo/p${k}/histoire.json`)).scenes.map((s) => s.plans.map((x) => x.dit).join(' ')).join('\n')}`).join('\n\n');
  const base = `Tu écris des vidéos TikTok verticales en français pour le compte « Le canard a tout vu ». L'idée est toujours la même : quelqu'un parti de zéro devient riche, d'une façon absurde. Le narrateur est toujours LE CANARD, témoin de toutes les histoires : il dit « je », il est drôle, un peu lâche, un peu jaloux, très sûr de lui. Celui qui devient riche change à chaque histoire. Tu fais le texte et la description des images, un dessinateur animera ensuite.

Écris une histoire complète, coupée en 2 parties de 45 à 60 secondes chacune.
${idee ? `\nLe patron a déjà accepté cette idée, suis-la fidèlement :\n<idee>\n${idee}\n</idee>\n` : `\nHistoires déjà faites ou refusées. La tienne doit être complètement différente : autre métier, autre lieu, autre source de richesse, autre révélation, autre prénom, autre allure du héros.\n<deja_fait>\n${L.map((h) => `- ${h.titre} (${h.heros}) : ${h.ressort}`).join('\n') || 'aucune'}\n- un sans-abri et un ticket de loto\n- un livreur de pizza qui sauve un milliardaire\n- un enfant moqué qui rachète l'entreprise de ceux qui se moquaient\n</deja_fait>\n`}
Voici une histoire réussie, pour le ton et le rythme. Ne reprends ni ses idées, ni ses blagues, ni ses tournures :
<modele>
${modele}
</modele>

Règles :
- Ton : absurde et drôle, avec du mystère. Jamais effrayant, jamais triste longtemps. Des détails précis et inattendus font rire (« le maire attend, en pyjama »).
- Chaque partie : 165 à 190 mots dits, 6 à 9 scènes, 18 à 25 phrases, une image différente par phrase.
- ACCROCHE : la première phrase de chaque partie (9 mots au plus) dit le moment le plus fou de l'histoire, tout de suite. Pas d'introduction, pas de « il était une fois », pas de « bonjour ». L'image de cette phrase montre ce moment fou, en grand, avec le canard dedans.
- Phrase 2 ou 3 de chaque partie : le canard parle de lui (« moi, le canard… ») et lâche une remarque drôle. Il en refait deux ou trois ensuite.
- RYTHME : un rebondissement toutes les 10 à 15 secondes, donc toutes les 4 à 6 phrases. Phrases courtes, 4 à 11 mots, jamais plus de 13, jamais moins de 3.
- TRÈS SIMPLE : un enfant de 9 ans comprend tout à la première écoute, sans voir l'image. Mots de tous les jours, une idée par phrase, dans l'ordre où les choses arrivent. Un seul objet important, un seul mystère, clairs dès le début.
- FIN DE LA PARTIE 1 : elle coupe juste avant la révélation, au moment où on veut absolument savoir, et la dernière phrase renvoie à la partie deux. La réponse n'est ni dite, ni montrée, ni donnée dans la légende ou la couverture.
- PARTIE 2 : la première phrase donne la réponse. Puis une dégringolade, une idée folle, un triomphe. La toute dernière phrase est une question simple aux spectateurs, à laquelle on a envie de répondre en commentaire.
- Trois personnages au plus en dehors du canard. Seul le héros a un prénom, court et facile à dire. Ne commence jamais une phrase par ce prénom : la voix l'avale. Les autres gardent toujours le même nom simple (« le directeur du zoo »).
- Trois dialogues au plus par partie, très courts, en disant avant qui parle. Nombres en lettres. Aucun signe spécial.
- Le héros devient riche honnêtement, par sa bonté, son courage ou une idée. Pas de conseil d'argent, pas de promesse de gain facile. Personnages inventés : ni personne réelle, ni marque. Visible par tous.
- Compteur : « argent » est l'argent que le héros possède vraiment à la fin de la phrase, en euros. Il commence très bas, bouge plusieurs fois, baisse parfois, et finit très haut. Il reste cohérent avec le texte et d'une partie à l'autre.
- Images : dessin animé 2D façon bande dessinée. Actions simples, gestes exagérés, un gag visuel par phrase, cadrages variés. Dis où est le canard et ce qu'il fait.
- « cap » : exactement les mots et la ponctuation de « dit », avec un ou deux passages forts entre *étoiles*.
- 3 titres de couverture vraiment différents : 3 à 6 mots, sur 2 lignes de 14 signes au plus, lisibles en une demi-seconde, qui intriguent sans donner la réponse.
- 3 premières phrases vraiment différentes pour la partie 1 : chacune doit aller avec la même première image et avec la phrase 2. La première phrase de la partie 1 est ta préférée.`;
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
  W(LISTE, L); sort({ id: h.id }); dit(r === 'non' ? `## « ${h.titre} » est refusée\n\nJ'en écris une autre tout de suite.` : `## « ${h.titre} » est acceptée\n\nPartie 1 prête vers 10 h et partie 2 vers 14 h, au prochain passage des horaires.`);
}
function etat() {
  const max = +(process.env.CRENEAU || 2), h = L.find((x) => x.statut === 'acceptée' && x.faites < max); if (!h) { dit('Rien à fabriquer.'); return sort({ go: 'false' }); } const k = h.faites + 1, d = `histoires/${h.id}/p${k}`, o = { go: 'true', id: h.id, partie: k, dossier: d, dessine: fs.existsSync(path.join(R, d, 'scenes/scenes.js')), titre: `${h.titre} (partie ${k} sur ${h.parties})` }; sort(o); console.log(o);
}
function fini(id, k) { const h = L.find((x) => x.id === id); if (!h || h.faites >= k) return; h.faites = k; if (k >= h.parties) h.statut = 'finie'; W(LISTE, L); dit(`« ${h.titre} » : partie ${k} sur ${h.parties} terminée.`); }
const [quoi, a, b] = process.argv.slice(2); ({ ecrire, decision: () => decision(a === 'non' ? 'non' : 'oui'), etat, fini: () => fini(a, +b) }[quoi] || (() => non(`commande inconnue : ${quoi}`)))();

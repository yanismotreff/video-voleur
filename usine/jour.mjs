// L'auteur : un homme parti de zéro devient riche. Une histoire complète par jour, en 2 parties (parfois 3).
//   ecrire            -> invente et range histoires/NNN/ (IDEE : une idée déjà acceptée, facultatif)
//   decision oui|non  -> accepte ou refuse l'histoire en attente       forcer -> accepte celle qui attend encore
//   etat              -> la prochaine partie à fabriquer               fini <id> <partie>
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), HI = path.join(R, 'histoires'), LISTE = path.join(HI, 'liste.json'), J = (f) => JSON.parse(fs.readFileSync(f)), W = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 1) + '\n'); };
const dit = (t) => { console.log(t); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, t + '\n'); }, sort = (o) => { for (const [k, v] of Object.entries(o)) if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); }, non = (m) => { dit(`## Ça n'a pas marché\n\n${m}`); console.log(`::error::${m}`); process.exit(1); };
const L = J(LISTE), attente = () => L.find((h) => h.statut === 'proposée'), mots = (t) => t.split(/\s+/).filter((m) => /[\p{L}\p{N}]/u.test(m)).length, euros = (n) => `${n.toLocaleString('fr-FR').replace(/\s/g, ' ')} €`;
const T = (d) => ({ type: 'string', description: d }), O = (properties, required = Object.keys(properties)) => ({ type: 'object', additionalProperties: false, required, properties }), A = (items) => ({ type: 'array', items });
const SCHEMA = O({ titre: T('titre court'), heros: T('prénom du héros'), resume: T("toute l'histoire en 6 à 10 phrases simples, avec la fin, pour que le patron l'accepte ou la refuse"), ressort: T("en une phrase : d'où vient la richesse et quel est le retournement (sert à ne jamais refaire la même)"), partie3: { type: 'boolean' }, pourquoi3: T("pourquoi une partie 3, ou pourquoi l'histoire tient en 2"), personnages: T('description physique précise et constante de chaque personnage : corps, couleurs, vêtements, accessoires'), argent_depart: { type: 'integer', description: "argent du héros, en euros, à la première image" },
  parties: A(O({ scenes: A(O({ plans: A(O({ dit: T('une phrase dite par la voix'), cap: T('les mêmes mots en sous-titre, avec *étoiles* autour des mots forts'), image: T("ce qu'on voit : lieu, personnages, action, expression, objet, cadrage"), argent: { type: 'integer', description: "argent que le héros possède vraiment, en euros, à la fin de cette phrase" } })) })), legende: T('légende de la vidéo, sans dévoiler la fin'), hashtags: T('4 à 6 hashtags'), epingle: T('commentaire à épingler') })) });
function controle(H) {
  const p = [], n = H.partie3 ? 3 : 2; if (H.parties.length !== n) p.push(`il faut ${n} parties, pas ${H.parties.length}`); if (H.argent_depart < 0 || H.argent_depart > 200) p.push('le héros commence avec 0 à 200 euros');
  H.parties.forEach((P, i) => { const X = P.scenes.flatMap((s) => s.plans), m = X.reduce((s, x) => s + mots(x.dit), 0), q = `partie ${i + 1}`; if (m < 230 || m > 330) p.push(`${q} : il faut 230 à 330 mots dits, pas ${m}`); if (P.scenes.length < 6 || P.scenes.length > 11) p.push(`${q} : 6 à 11 scènes, pas ${P.scenes.length}`); if (X.length && mots(X[0].dit) > 16) p.push(`${q} : première phrase trop longue (16 mots au plus)`);
    P.scenes.forEach((s, k) => { if (!s.plans.length || s.plans.length > 8) p.push(`${q}, scène ${k + 1} : 1 à 8 phrases`); }); for (const y of X) { if (!mots(y.dit) || mots(y.dit) > 16 || /[\[\]*_#{}<>|\\]|https?:/.test(y.dit)) p.push(`${q} : phrase à revoir « ${y.dit.slice(0, 50)} »`); if (!mots(y.cap) || /[<>{}\\`]/.test(y.cap) || (y.cap.match(/\*/g) || []).length % 2) p.push(`${q} : sous-titre à revoir « ${y.cap.slice(0, 50)} »`); if (!(y.argent >= 0 && y.argent <= 1e10)) p.push(`${q} : argent impossible`); } });
  const f = H.parties.at(-1)?.scenes.at(-1)?.plans.at(-1)?.argent; if (!(f >= 500000)) p.push(`à la fin, le compteur doit montrer qu'il est riche (500 000 euros au moins), pas ${f}`); return p;
}
function raconte(h, H) { return `## Histoire ${h.id} : ${H.titre}\n\n${H.resume}\n\n**Compteur :** ${euros(H.argent_depart)} au début, ${euros(H.parties.at(-1).scenes.at(-1).plans.at(-1).argent)} à la fin.\n\n**Partie 3 :** ${H.partie3 ? 'oui' : 'non'}. ${H.pourquoi3}`; }
function ecrire() {
  if (attente()) { dit(`L'histoire ${attente().id} attend déjà une réponse : je n'en écris pas d'autre.`); return sort({ nouvelle: 'false' }); }
  const id = String(L.reduce((m, h) => Math.max(m, +h.id), 0) + 1).padStart(3, '0'), idee = (process.env.IDEE || '').trim().slice(0, 4000);
  const base = `Tu écris des vidéos verticales en français. L'idée est toujours la même : un homme parti de zéro devient riche. Une seule voix raconte. Tu fais le texte et la description des images, un dessinateur animera ensuite.

Écris une histoire complète, coupée en 2 parties d'environ 2 minutes 15 chacune. Ajoute une partie 3 seulement si l'histoire a vraiment de quoi la remplir avec un nouveau retournement ; sinon, 2 parties.
${idee ? `\nLe patron a déjà accepté cette idée, suis-la fidèlement :\n<idee>\n${idee}\n</idee>\n` : `\nHistoires déjà faites ou refusées. La tienne doit être complètement différente : autre métier, autre lieu, autre source de richesse, autre retournement, autre prénom, autre allure du héros.\n<deja_fait>\n${L.map((h) => `- ${h.titre} (${h.heros}) : ${h.ressort}`).join('\n') || 'aucune'}\n- un sans-abri et un ticket de loto\n- un livreur de pizza qui sauve un milliardaire\n- un enfant moqué qui rachète l'entreprise de ceux qui se moquaient\n</deja_fait>\n`}
Règles :
- Chaque partie : 250 à 310 mots dits, 7 à 10 scènes, 25 à 35 phrases, une image différente par phrase.
- TRÈS SIMPLE, c'est le plus important. Un enfant de 9 ans doit tout comprendre à la première écoute, sans voir l'image. Mots de tous les jours, phrases de 5 à 12 mots (jamais plus de 16), une seule idée par phrase, dans l'ordre où les choses arrivent.
- Trois personnages au plus : le héros, un ami, un méchant. Seul le héros a besoin d'un prénom ; les autres gardent toujours le même nom simple (« le vieux balayeur », « l'homme en costume »).
- Un seul objet important et un seul but, dits clairement au début. À chaque étape, dis pourquoi le héros agit et ce qu'il risque. Ne laisse jamais deviner une information importante.
- Presque pas de dialogues : quatre au plus par partie, très courts, en disant avant qui parle (« L'homme en costume dit : … »). Pas de jeux de mots ni de détails qui ne servent pas à l'histoire. Nombres en lettres dans le texte dit. Aucun signe spécial.
- La toute première phrase (16 mots au plus) donne un retournement incroyable en 3 secondes. Pas de « bonjour ».
- Du suspense tout le long : une question reste toujours ouverte, et quelque chose change toutes les 15 à 20 secondes. Le danger monte.
- Chaque partie sauf la dernière s'arrête au pire moment, sur une révélation ou un danger, et annonce la partie suivante en quelques mots. Les parties suivantes reprennent par une phrase choc qui rappelle l'essentiel, sans long résumé.
- La dernière partie donne une vraie fin, claire et satisfaisante, avec un dernier clin d'œil au début. Pas de suite, pas de vote.
- Le héros devient riche honnêtement, par son courage, sa bonté ou son intelligence, jamais grâce à un crime. Pas de conseil d'argent, pas de promesse de gain facile.
- Personnages inventés : pas de personne réelle, pas de marque. Humour et émotion, visible par tous.
- Compteur : « argent » est l'argent que le héros possède vraiment à la fin de la phrase, en euros. Une offre refusée ou une promesse ne compte pas. Il doit bouger plusieurs fois dans l'histoire, baisser parfois, et rester cohérent avec le texte et d'une partie à l'autre. Il commence très bas et finit très haut.
- Style : dessin animé 2D façon bande dessinée. Images faisables : peu de lieux, un à trois personnages, une action simple, une expression forte. Pense aux bruitages.
- « cap » : exactement les mots de « dit », avec un ou deux passages forts entre *étoiles*.`;
  let suite = ''; for (let i = 1; i <= 3; i++) {
    const r = spawnSync('claude', ['-p', '--output-format', 'json', '--json-schema', JSON.stringify(SCHEMA), '--tools', '', '--strict-mcp-config', '--model', process.env.MODELE_HISTOIRE || 'opus'], { input: base + suite, encoding: 'utf8', maxBuffer: 1 << 26, timeout: 20 * 60000, cwd: fs.mkdtempSync(path.join(os.tmpdir(), 'auteur-')) });
    let H = null, m = ''; try { const o = JSON.parse(r.stdout); H = o.structured_output; if (!H) m = o.result || ''; } catch { m = r.stderr || String(r.error || ''); }
    if (!H) { console.log(`essai ${i} : ${m.slice(0, 300)}`); if (/limit|quota|auth|token|login/i.test(m)) non(`Claude n'a pas pu écrire : ${m.replace(/\s+/g, ' ').slice(0, 200)}`); continue; }
    const p = controle(H); if (p.length) { console.log(`essai ${i} : ${p.join(' ; ')}`); suite = `\n\nTa version précédente avait ces défauts, corrige-les et rends l'histoire entière :\n- ${p.join('\n- ')}\n\nVersion précédente :\n${JSON.stringify(H)}`; continue; }
    const D = path.join(HI, id); W(path.join(D, 'histoire.json'), H); let a = H.argent_depart;
    H.parties.forEach((P, k) => { W(path.join(D, `p${k + 1}`, 'histoire.json'), { titre: `${H.titre}, partie ${k + 1}`, partie: k + 1, sur: H.parties.length, personnages: H.personnages, argent_depart: a, ...P }); a = P.scenes.at(-1).plans.at(-1).argent; });
    const h = { id, titre: H.titre, heros: H.heros, ressort: H.ressort, parties: H.parties.length, faites: 0, statut: idee ? 'acceptée' : 'proposée' }; L.push(h); W(LISTE, L); const t = raconte(h, H); dit(t); fs.writeFileSync(path.join(os.tmpdir(), 'histoire.md'), t); return sort({ nouvelle: 'true', id });
  }
  non("Claude n'a pas réussi à écrire l'histoire après trois essais.");
}
function decision(r) { const h = attente(); if (!h) { if (r === 'forcer') return console.log('Aucune histoire en attente.'); non("Aucune histoire n'attend de réponse."); } h.statut = r === 'non' ? 'refusée' : 'acceptée'; W(LISTE, L); sort({ id: h.id }); dit(r === 'non' ? `## « ${h.titre} » est refusée\n\nJ'en écris une autre tout de suite.` : `## « ${h.titre} » est acceptée\n\nLa partie 1 part en fabrication.`); }
function etat() {
  const h = L.find((x) => x.statut === 'acceptée'); if (!h) { dit('Rien à fabriquer.'); return sort({ go: 'false' }); } const k = h.faites + 1, d = `histoires/${h.id}/p${k}`, o = { go: 'true', id: h.id, partie: k, dossier: d, dessine: fs.existsSync(path.join(R, d, 'scenes/scenes.js')), titre: `${h.titre} (partie ${k} sur ${h.parties})` }; sort(o); console.log(o);
}
function fini(id, k) { const h = L.find((x) => x.id === id); if (!h || h.faites >= k) return; h.faites = k; if (k >= h.parties) h.statut = 'finie'; W(LISTE, L); sort({ encore: String(L.some((x) => x.statut === 'acceptée')) }); dit(`« ${h.titre} » : partie ${k} sur ${h.parties} terminée.`); }
const [quoi, a, b] = process.argv.slice(2); ({ ecrire, decision: () => decision(a === 'non' ? 'non' : 'oui'), forcer: () => decision('forcer'), etat, fini: () => fini(a, +b) }[quoi] || (() => non(`commande inconnue : ${quoi}`)))();

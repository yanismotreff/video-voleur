// L'auteur : une histoire courte par jour, « Dans cette ville… », en 3D avec le skill dans-ma-ville. Une seule partie, sans voix.
//   ecrire            -> invente et range histoires/NNN/ (IDEE : une idée déjà acceptée, facultatif)
//   decision oui|non  -> accepte ou refuse l'histoire en attente       creneau 1|2 [essai] -> ce que l'horaire doit faire
//   etat              -> la prochaine partie à fabriquer               fini <id> <partie>
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), HI = path.join(R, 'histoires'), LISTE = path.join(HI, 'liste.json'), J = (f) => JSON.parse(fs.readFileSync(f)), W = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 1) + '\n'); };
const dit = (t) => { console.log(t); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, t + '\n'); }, sort = (o) => { for (const [k, v] of Object.entries(o)) if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); }, non = (m) => { dit(`## Ça n'a pas marché\n\n${m}`); console.log(`::error::${m}`); process.exit(1); };
const L = J(LISTE), attente = () => L.find((h) => h.statut === 'proposée'), mots = (t) => t.split(/\s+/).filter((m) => /[\p{L}\p{N}]/u.test(m)).length, euros = (n) => `${n.toLocaleString('fr-FR').replace(/\s/g, ' ')} €`;
const T = (d) => ({ type: 'string', description: d }), O = (properties, required = Object.keys(properties)) => ({ type: 'object', additionalProperties: false, required, properties }), A = (items) => ({ type: 'array', items });
const un = (t) => t.replace(/\s+/g, ' ').trim();
const SK = path.join(R, '.claude/skills/dans-ma-ville'), PHR = (H) => H.film.shots.filter((x) => x.say);
const VISAGES = 'calm smile happy grin focus go yell yell2 shock scared wince worry sad sideeye awkward blink dizzy angry'.split(' '), POSES = 'stand run hop leap crouch land cheer yell panic point flail shrug punch guard lie sitdown sip lookup pockets blown'.split(' '), E = (...v) => ({ type: 'string', enum: v }), N = { type: 'number' }, COUL = T('couleur, comme #a8322b');
const PERSO = O({ nom: T('petit nom du perso, en minuscules, sans accent ni espace'), haut: COUL, pantalon: COUL, chaussures: COUL, peau: COUL, cheveux: COUL, coiffure: E('short', 'swoop', 'bob', 'long', 'pony', 'buns', 'curly', 'spiky', 'chauve'), echarpe: COUL, cravate: COUL, tablier: COUL, ruban: COUL, sac: COUL, lunettes: COUL, chapeau: A(T('la sorte (beanie, cap ou band) puis la ou les couleurs')), badge: A(T('bolt, star ou heart, puis la couleur')), taches: { type: 'boolean' }, joues: { type: 'boolean' } }, ['nom', 'haut', 'pantalon', 'chaussures', 'peau', 'cheveux', 'coiffure']);
const GENS = O({ who: T('le nom du perso'), id: T('seulement si le même perso est deux fois dans le plan'), x: N, z: N, yaw: N, pose: E(...POSES), face: E(...VISAGES), then: E(...POSES), thenFace: E(...VISAGES), at: N, to: A(N), head: A(N) }, ['who', 'face']);
const PLAN = O({ beats: N, cam: E('wide', 'group', 'close', 'face', 'low', 'down', 'over'), say: T('la phrase, aussi en sous-titre ; absente pour le plan du drop'), hit: N, drop: { type: 'boolean' }, gap: N, fx: A(E('aura', 'shock', 'debris', 'dark', 'moon', 'whip')), sfx: A(E('whoosh', 'riser', 'steps', 'rumble', 'sparkle')), cast: A(GENS) }, ['beats', 'cam', 'cast']);
const SCHEMA = O({ titres: A(O({ lignes: A(T('une ligne du titre, 14 signes au plus')) })), titre_prefere: { type: 'integer', description: 'numéro de ton titre préféré, 1 à 3' }, premieres: A(T('une première phrase possible')), premiere_preferee: { type: 'integer', description: 'numéro de ta première phrase préférée, 1 à 3' }, pourquoi: T('en une phrase simple, pourquoi tu préfères ce titre et cette phrase'),
  heros: T('prénom du héros'), heros_perso: T('le « nom » du perso du héros'), ressort: T("en une phrase : l'idée de l'histoire et la blague de fin (sert à ne jamais refaire la même)"), legende: T('légende de la vidéo, sans dévoiler la fin'), hashtags: T('4 à 6 hashtags'), epingle: T('commentaire à épingler, une question'), style: E('dusk', 'night', 'morning', 'storm'), persos: A(PERSO), shots: A(PLAN) });
function monte(H) { const { persos, shots, style } = H; H.film = { title: '', style, persos: Object.fromEntries(persos.map(({ nom, ...c }) => [nom, c])), shots }; delete H.persos; delete H.shots; delete H.style; return H; }
function verifie(film) { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'film-')), f = path.join(d, 'film.json'); W(f, film); const r = spawnSync('python3', [path.join(SK, 'scripts/video.py'), f, '--verif'], { encoding: 'utf8' }); return r.status ? [(r.stderr || r.stdout).trim().slice(-1500)] : []; }
function controle(H) {
  const p = [], S = H.film.shots, X = PHR(H);
  if (H.titres.length !== 3) p.push('il faut exactement 3 titres'); H.titres.forEach((t, i) => { const m = mots(t.lignes.join(' ')); if (t.lignes.length !== 2 || t.lignes.some((l) => l.length > 14 || !/^[\p{L}\p{N} '’!?-]+$/u.test(l)) || m < 3 || m > 6) p.push(`titre ${i + 1} : 3 à 6 mots, sur 2 lignes de 14 signes au plus`); });
  if (H.premieres.length !== 3) p.push('il faut exactement 3 premières phrases'); for (const k of ['titre_prefere', 'premiere_preferee']) if (!(H[k] >= 1 && H[k] <= 3)) p.push(`${k} : 1, 2 ou 3`); if (!H.film.persos[H.heros_perso]) p.push('heros_perso doit être le nom d\'un perso');
  for (const [n, c] of Object.entries(H.film.persos)) { if (!/^[a-z]+$/.test(n)) p.push(`nom de perso : minuscules seulement « ${n} »`); for (const v of Object.values(c).flat()) if (typeof v === 'string' && v.startsWith('#') && !/^#[0-9a-f]{6}$/i.test(v)) p.push(`${n} : couleur impossible « ${v} »`); }
  if (X.length < 10 || X.length > 14) p.push(`10 à 14 phrases, pas ${X.length}`); if (!S[0]?.say) { p.push('le premier plan a une phrase'); return p; }
  for (const t of [...H.premieres, ...X.map((x) => x.say)]) { if (mots(t) < 1 || mots(t) > 8 || /[\[\]*_#{}<>|\\]|https?:/.test(t)) p.push(`phrase à revoir (2 à 7 mots, 8 au plus, aucun signe spécial) « ${t} »`); if (/\d/.test(t)) p.push(`nombres en lettres « ${t} »`); }
  const b = S.reduce((a, x) => a + x.beats, 0); if (b < 39 || b > 48) p.push(`42 à 46 beats au total, pas ${b}`); const d = S.map((x, i) => (x.drop ? i : -1)).filter((i) => i >= 0);
  if (d.length !== 1) p.push('un seul plan avec drop'); else { const D = S[d[0]], A = S[d[0] - 1]; if (D.say || D.hit !== 1.25) p.push('le plan du drop : pas de phrase, hit 1.25'); if (!A || A.gap !== .5 || !(A.sfx || []).includes('riser')) p.push('le plan avant le drop : gap 0.5 et sfx riser'); }
  const h = S.filter((x) => x.hit).length; if (h < 3 || h > 5) p.push(`3 ou 4 hit en tout, pas ${h}`); S.forEach((x, i) => { if (i && x.cam === S[i - 1].cam) p.push(`plan ${i + 1} : même caméra que le plan d'avant`); if (['close', 'face', 'low', 'down'].includes(x.cam) && x.cast.length > 1) p.push(`plan ${i + 1} : une seule personne avec la caméra ${x.cam}`); if (x.cam === 'group') { if (x.cast.length !== 2) p.push(`plan ${i + 1} : exactement deux personnes avec la caméra group`); const [a, c] = x.cast; if (c && Math.abs((a.to?.[0] ?? a.x ?? 0) - (c.to?.[0] ?? c.x ?? 0)) < 3.5) p.push(`plan ${i + 1} : au moins 3.5 entre les deux personnes en x`); } for (const c of x.cast) if (Math.abs(c.yaw || 0) > 50 || Math.abs(c.x || 0) > 4 || (c.z ?? 4) < 2 || (c.z ?? 4) > 10) p.push(`plan ${i + 1} : yaw entre -50 et 50, x entre -4 et 4, z entre 2 et 10`); });
  H.premieres.forEach((t, i) => { const F = structuredClone(H.film); F.shots[0].say = t; for (const m of verifie(F)) p.push(`avec la première phrase ${i + 1} : ${m}`); }); return p;
}
const titreDe = (H, i) => { const t = un(H.titres[i - 1].lignes.join(' ')); return t[0].toUpperCase() + t.slice(1).toLowerCase().replace(new RegExp(`\\b${H.heros.toLowerCase()}\\b`, 'g'), H.heros); };
function raconte(h, H) { const e = (i, k) => (i + 1 === H[k] ? ' ⬅️ **mon choix**' : ''); return `## Histoire ${h.id} : ${H.titre}\n\n${PHR(H).map((x) => x.say).join('  \n')}\n\n**3 titres de couverture**\n${H.titres.map((t, i) => `${i + 1}. ${t.lignes.join(' ').toUpperCase()}${e(i, 'titre_prefere')}`).join('\n')}\n\n**3 premières phrases**\n${H.premieres.map((x, i) => `${i + 1}. « ${x} »${e(i, 'premiere_preferee')}`).join('\n')}\n\n${H.pourquoi}`; }
function range(id, H) {                                                           // applique le titre et la première phrase choisis, puis écrit le film
  const D = path.join(HI, id); H.titre = titreDe(H, H.titre_prefere); H.film.title = H.titre; H.film.shots[0].say = H.premieres[H.premiere_preferee - 1]; W(path.join(D, 'histoire.json'), H); W(path.join(D, 'film.json'), H.film);
  W(path.join(D, 'tiktok.json'), { titre: H.titre, lignes: H.titres[H.titre_prefere - 1].lignes, heros: H.heros_perso, legende: H.legende, hashtags: H.hashtags, epingle: H.epingle });
}
function ecrire() {
  if (attente()) { dit(`L'histoire ${attente().id} attend déjà une réponse : je n'en écris pas d'autre.`); return sort({ nouvelle: 'false' }); }
  const prete = L.find((h) => h.statut === 'acceptée' && !h.faites); if (prete && !(process.env.IDEE || '').trim()) { dit(`L'histoire ${prete.id} est acceptée et pas encore fabriquée : je n'en écris pas d'autre.`); return sort({ nouvelle: 'false' }); }
  const id = String(L.reduce((m, h) => Math.max(m, +h.id), 0) + 1).padStart(3, '0'), idee = (process.env.IDEE || '').trim().slice(0, 4000);
  const modele = J(path.join(SK, 'exemples/vingt-euros.json')), regle = fs.readFileSync(path.join(SK, 'references/histoire.md'), 'utf8');
  const base = `Tu écris des vidéos TikTok verticales en français, du genre « Dans cette ville… » : une ville en 3D avec des bonshommes en blocs, une règle bizarre, et quelqu'un qui n'y colle pas. Il n'y a pas de voix dans la vidéo : le patron ajoute la sienne après. Tu écris les phrases et la mise en scène de chaque plan.

Écris une histoire complète, en une seule partie d'environ 30 secondes.
${idee ? `\nLe patron a déjà accepté cette idée, suis-la fidèlement :\n<idee>\n${idee}\n</idee>\n` : `\nHistoires déjà faites ou refusées. La tienne doit être complètement différente : autre règle, autre héros, autre prénom, autre idée, autre blague.\n<deja_fait>\n${L.map((h) => `- ${h.titre} (${h.heros}) : ${h.ressort}`).join('\n')}\n- Dans cette ville, si tu t'assois dessus, c'est à toi (Huguette, Zeno)\n- Dans cette ville, tout le monde est riche, et personne ne sait balayer (Léo)\n</deja_fait>\n`}
Le mode d'emploi du film :
<mode_d_emploi>
${regle}
</mode_d_emploi>

Un film réussi, pour le rythme et la mise en scène. Ne reprends ni ses persos, ni son idée, ni ses phrases :
<modele>
${JSON.stringify(modele)}
</modele>

Règles :
- 10 à 14 phrases, une par plan, de 2 à 7 mots. 42 à 46 beats au total. Ton très sérieux : c'est ce qui fait rire.
- La forme : une règle bizarre, celui qui n'y colle pas, il fait une chose simple, ça grossit, silence, gros coup, tout le monde a besoin de lui, dernière phrase qui surprend.
- Le schéma du patron : il n'a rien, il tente un truc, ça explose, il est riche, une blague pour finir. La chute est liée au début.
- Un héros et une idée qu'un enfant de 8 ans comprend tout de suite. Mots de tous les jours. Pas d'explication, pas de calcul, pas de personnage inutile : 2 à 4 persos.
- La première phrase commence par « Dans cette ville, » et donne la règle bizarre, en 8 mots au plus. Les 3 premières phrases proposées donnent la même règle, dites autrement, et vont avec la phrase 2. La phrase du plan 1 est ta préférée.
- Il n'y a AUCUN objet ni animal à l'image, seulement des gens : choisis une idée qui se comprend avec des visages et des gestes, et raconte l'objet dans la phrase.
- Chaque phrase doit tenir dans son plan : il faut 0,25 seconde + 1 seconde pour 15 signes, et 1 beat dure 0,71 seconde. Compte aussi le « gap ».
- Caméras : jamais deux fois la même à la suite. « close », « face », « low » et « down » : une seule personne. « group » : exactement deux personnes, à 3.5 ou plus l'une de l'autre en x (par exemple -2.1 et 2.1). « wide » : deux à cinq personnes, z entre 6 et 9.
- Un seul plan « drop », vers les deux tiers : sans phrase, hit 1.25, fx debris et shock. Le plan juste avant : gap 0.5 et sfx riser. 3 ou 4 « hit » en tout.
- Le visage change avec l'histoire. Persos originaux, bien différents les uns des autres : couleurs, coiffure, un accessoire.
- Drôle et absurde, jamais effrayant, jamais méchant. Ni personne réelle, ni marque. Visible par tous. Pas de conseil d'argent, pas de promesse de gain facile. Nombres en lettres, aucun signe spécial.
- 3 titres de couverture vraiment différents : 3 à 6 mots, sur 2 lignes de 14 signes au plus, qui intriguent sans donner la fin.`;
  let suite = ''; for (let i = 1; i <= 3; i++) {
    const r = spawnSync('claude', ['-p', '--output-format', 'json', '--json-schema', JSON.stringify(SCHEMA), '--tools', '', '--strict-mcp-config', '--model', process.env.MODELE_HISTOIRE || 'opus'], { input: base + suite, encoding: 'utf8', maxBuffer: 1 << 26, timeout: 20 * 60000, cwd: fs.mkdtempSync(path.join(os.tmpdir(), 'auteur-')) });
    let H = null, m = ''; try { const o = JSON.parse(r.stdout); H = o.structured_output; if (!H) m = o.result || ''; } catch { m = r.stderr || String(r.error || ''); }
    if (!H) { console.log(`essai ${i} : ${m.slice(0, 300)}`); if (/limit|quota|auth|token|login/i.test(m)) non(`Claude n'a pas pu écrire : ${m.replace(/\s+/g, ' ').slice(0, 200)}`); continue; }
    monte(H); const p = controle(H); if (p.length) { console.log(`essai ${i} : ${p.join(' ; ')}`); suite = `\n\nTa version précédente avait ces défauts, corrige-les et rends l'histoire entière :\n- ${p.join('\n- ')}\n\nVersion précédente :\n${JSON.stringify(H)}`; continue; }
    range(id, H);
    const h = { id, titre: H.titre, heros: H.heros, ressort: H.ressort, parties: 1, faites: 0, statut: idee ? 'acceptée' : 'proposée' }; L.push(h); W(LISTE, L); const t = raconte(h, H); dit(t); fs.writeFileSync(path.join(os.tmpdir(), 'histoire.md'), t); return sort({ nouvelle: 'true', id });
  }
  non("Claude n'a pas réussi à écrire l'histoire après trois essais.");
}
function decision(r) {                                                           // TITRE et PHRASE : 1, 2 ou 3 pour changer le choix de l'usine
  const h = attente(); if (!h) non("Aucune histoire n'attend de réponse."); h.statut = r === 'non' ? 'refusée' : 'acceptée'; const f = path.join(HI, h.id, 'histoire.json'), H = J(f);
  if (r !== 'non' && H.film) { const t = +process.env.TITRE, p = +process.env.PHRASE; if (t >= 1 && t <= 3) H.titre_prefere = t; if (p >= 1 && p <= 3) H.premiere_preferee = p; range(h.id, H); h.titre = H.titre; }
  W(LISTE, L); sort({ id: h.id }); dit(r === 'non' ? `## « ${h.titre} » est refusée\n\nJ'en écris une autre tout de suite.` : `## « ${h.titre} » est acceptée\n\nLa vidéo sera prête vers 10 h.`);
}
function etat() {
  const h = L.find((x) => x.statut === 'acceptée' && !x.faites); if (!h) { dit('Rien à fabriquer.'); return sort({ go: 'false' }); } const d = `histoires/${h.id}`; if (!fs.existsSync(path.join(R, d, 'film.json'))) non(`L'histoire ${h.id} n'a pas de film : elle date de l'ancien format.`); const o = { go: 'true', id: h.id, partie: 1, dossier: d, titre: h.titre }; sort(o); console.log(o);
}
function fini(id, k) { const h = L.find((x) => x.id === id); if (!h || h.faites >= k) return; h.faites = k; if (k >= h.parties) h.statut = 'finie'; W(LISTE, L); dit(`« ${h.titre} » est terminée.`); }
const [quoi, a, b] = process.argv.slice(2); ({ ecrire, decision: () => decision(a === 'non' ? 'non' : 'oui'), etat, fini: () => fini(a, +b) }[quoi] || (() => non(`commande inconnue : ${quoi}`)))();

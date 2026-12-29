// L'auteur de la série.   node studio/histoire.mjs suivant [--vote 1|2]   -> écrit episodeN/histoire.json et le numéro N
//                         node studio/histoire.mjs fini N                 -> note dans serie.json que l'épisode N est fabriqué
//                         node studio/histoire.mjs controle N             -> vérifie episodeN/histoire.json
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), J = (f) => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8')), ecris = (f, o) => { fs.mkdirSync(path.dirname(path.join(R, f)), { recursive: true }); fs.writeFileSync(path.join(R, f), JSON.stringify(o, null, 1) + '\n'); };
const C = J('studio/catalogue.json'), cles = (o) => Object.keys(o), sortie = (k, v) => process.env.GITHUB_OUTPUT && fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`), str = { type: 'string' }, bool = { type: 'boolean' };
const objet = (p, req = Object.keys(p)) => ({ type: 'object', properties: p, required: req, additionalProperties: false });
export const SCHEMA = objet({
  titre: str, resume: str, faits: { type: 'array', items: str }, legende: str, epingle: str,
  scenes: { type: 'array', minItems: 6, maxItems: 6, items: objet({ decor: { enum: cles(C.decors) }, autre_ville: bool, nuit: bool, vide: bool, canard: { enum: ['gauche', 'droite', ''] }, vote: objet({ un: str, deux: str }),
    plans: { type: 'array', minItems: 2, maxItems: 12, items: objet({ dit: str, fort: str, cadre: { enum: cles(C.cadres) }, sur: { enum: cles(C.persos) }, persos: { type: 'array', minItems: 1, maxItems: 5, items: objet({ qui: { enum: cles(C.persos) }, place: { enum: cles(C.places) }, geste: { enum: cles(C.gestes) }, visage: { enum: C.visages }, regarde: { enum: cles(C.persos) } }, ['qui', 'place', 'geste', 'visage']) }, objet: objet({ quoi: { enum: C.objets }, ou: { enum: ['main', 'devant', 'table'] }, texte: str }, ['quoi', 'ou']) }, ['dit', 'cadre', 'persos']) } }, ['decor', 'plans']) } });
const compte = (s) => s.split(/\s+/).filter((m) => /[\p{L}\p{N}]/u.test(m)).length;
export function controle(H, n, libre) {
  const E = [], S = H?.scenes || []; if (S.length !== 6) return ['il faut exactement 6 scènes'];
  for (const k of ['titre', 'resume', 'legende', 'epingle']) if (!H[k]?.trim()) E.push(`« ${k} » est vide`); let mots = 0;
  S.forEach((s, i) => { const o = `scène ${i + 1}`; if (!C.decors[s.decor]) E.push(`${o} : décor inconnu ${s.decor}`); if (!s.plans?.length) return E.push(`${o} : aucun plan`);
    s.plans.forEach((p, j) => { const q = `${o}, plan ${j + 1}`, qui = (p.persos || []).map((x) => x.qui), pl = (p.persos || []).map((x) => x.place); mots += compte(p.dit || ''); if (!compte(p.dit || '')) E.push(`${q} : pas de texte`); if (compte(p.dit || '') > 20) E.push(`${q} : phrase trop longue (20 mots au plus)`); if (/[\[\]*_#<>{}]/.test(p.dit)) E.push(`${q} : caractère interdit dans le texte`);
      if (!qui.length || qui.length > 5) E.push(`${q} : il faut 1 à 5 personnages`); if (new Set(qui).size < qui.length) E.push(`${q} : un personnage est deux fois`); if (new Set(pl).size < pl.length) E.push(`${q} : deux personnages à la même place`); if (p.sur && !qui.includes(p.sur)) E.push(`${q} : « sur » n'est pas dans l'image`); if (p.cadre === 'serre' && !p.sur && qui.length > 1) E.push(`${q} : un gros plan doit dire « sur » qui`); if (p.fort && !p.dit.toLowerCase().includes(p.fort.toLowerCase())) E.push(`${q} : « fort » n'est pas dans la phrase`);
      for (const x of p.persos || []) { if (!C.persos[x.qui]) E.push(`${q} : personnage inconnu ${x.qui}`); if (!(x.place in C.places)) E.push(`${q} : place inconnue ${x.place}`); if (!(x.geste in C.gestes)) E.push(`${q} : geste inconnu ${x.geste}`); if (!C.visages.includes(x.visage)) E.push(`${q} : visage inconnu ${x.visage}`); if (x.place === 'lit' && s.decor !== 'chambre') E.push(`${q} : le lit est seulement dans la chambre`); }
      if (p.objet) { if (!C.objets.includes(p.objet.quoi)) E.push(`${q} : objet inconnu ${p.objet.quoi}`); if (p.objet.quoi === 'pancarte' && (!p.objet.texte?.trim() || p.objet.texte.length > 40 || p.objet.texte.split(/\s+/).some((m) => m.length > 14))) E.push(`${q} : une pancarte a un texte de 1 à 40 lettres, mots de 14 lettres au plus`); } }); });
  if (!S.some((s) => s.canard)) E.push('aucune scène ne cache le canard'); const der = S[5].plans; if (S[5].vote) { if (!der.some((p) => /^un[,.: ]/i.test(p.dit)) || !der.some((p) => /^deux[,.: ]/i.test(p.dit))) E.push('scène 6 : avec un vote, un plan doit commencer par « Un, » et un autre par « Deux, »'); if ([S[5].vote.un, S[5].vote.deux].some((x) => !x || x.length > 12)) E.push('scène 6 : les mots du vote font 12 lettres au plus'); }
  if (!libre && (mots < 115 || mots > 200)) E.push(`${mots} mots : il en faut entre 120 et 190`); if (S.slice(0, 5).some((s) => s.vote)) E.push('le vote est seulement dans la scène 6'); return E;
}
// ---- sans Claude : les textes déjà écrits, mis en scène avec des règles simples
function brouillon(n, vote) {
  const e = J('textes/episodes.json').find((x) => x.n === n); if (!e) return null; const trou = { OBJET: "l'horloge du maire", LETTRE: 'B', CODE: 'trois, cinq, deux', NOMBRE: 'douze', 'ÉQUIPE': 'chat', SECONDE: 'quatre' };
  const noms = [['prefet', /Préfet|mon chat|le chat/i], ['chien', /chien/i], ['ficelle', /brigadier|Ficelle/i], ['miche', /Miche/], ['virgule', /Virgule|\ble maire/i], ['avocat', /avocat/i], ['autre_moi', /autre moi|\bon s'est|tous les deux/i], ['voleur', /le voleur\b(?!.{0,3}»)/i]], lieux = [['chambre', /chambre|\blit\b|dormi|couch/i], ['tribunal', /procès|juge|témoign/i], ['escalier', /escalier|marches/i], ['boulangerie', /boulangerie|Miche|farine|baguette/i], ['commissariat', /commissariat|brigadier|police|dossier/i], ['mairie', /maire\b|Virgule/i], ['place_vide', /trappe|poussière/i], ['place', /place|mairie|estrade|foule/i], ['cafe', /café|thé\b/i], ['rue', /rue|enseigne|magasin|ville/i]];
  const scenes = [1, 2, 3, 4, 5, 6].map((k) => { const s = e.scenes.find((x) => x.scene === k && (!x.vote || x.vote === vote)), texte = s.texte.replace(/\[([^\]]+)\]/g, (_, x) => trou[x] || x), tout = s.image + ' ' + texte, decor = k === 6 ? 'cuisine' : (lieux.find((l) => l[1].test(s.image)) || lieux.find((l) => l[1].test(texte)) || ['cuisine'])[0], autre = n >= 11 && n <= 14 || n === 10 && k > 4 || n === 16, la = noms.filter(([, r]) => r.test(tout)).map((x) => x[0]).slice(0, 2);
    const P = (texte.match(/[^.!?]+[.!?]+(?:\s»)?/g) || [texte]).map((x) => x.trim()), F = []; for (const p of P) { if (F.length && (compte(F.at(-1)) < 3 || compte(p) < 3 && !/^(un|deux)\b/i.test(p)) && compte(F.at(-1) + p) < 15 && !/^(un|deux)[,.]/i.test(F.at(-1))) F[F.length - 1] += ' ' + p; else F.push(p); }
    return { decor, autre_ville: autre, nuit: /nuit|minuit/i.test(s.image), vide: /vide/i.test(s.image), canard: k === 2 ? 'droite' : '', ...(k === 6 && F.some((x) => /^un,/i.test(x)) && F.some((x) => /^deux,/i.test(x)) ? { vote: { un: 'UN', deux: 'DEUX' } } : {}),
      plans: F.map((dit, j) => { const dit2 = /brigadier.*« |a dit : «|crié/i.test(dit) && la.length && !/J'ai (dit|crié)/.test(dit), sur = dit2 ? la.find((x) => x !== 'voleur') || 'moi' : la.find((x) => noms.find((y) => y[0] === x)[1].test(dit)) || 'moi', tous = ['moi', ...la].slice(0, 3), pl = tous.length === 1 ? ['centre'] : tous.length === 2 ? ['droite', 'gauche'] : ['centre', 'gauche', 'droite'], cri = /!/.test(dit), doute = /\?|arrêté|accus|voleur|disparu/i.test(dit);
        return { dit, fort: '', cadre: j === 0 ? 'large' : j % 3 === 2 ? 'serre' : 'moyen', sur, persos: tous.map((qui, i) => ({ qui, place: pl[i], geste: qui === sur ? (cri ? 'crie' : dit2 ? 'accuse' : qui === 'moi' ? 'parle' : 'calme') : 'calme', visage: qui === 'moi' ? (doute ? 'gene' : cri ? 'shock' : 'smile') : qui === 'ficelle' ? 'soupcon' : 'smile' })) }; }) }; });
  return { titre: e.titre, resume: e.scenes.filter((x) => !x.vote || x.vote === vote).map((x) => x.texte).join(' ').slice(0, 700), faits: [], legende: e.legende, epingle: e.epingle, scenes, auteur: 'texte préparé' };
}
// ---- avec Claude : il invente et met en scène
function claude(n, vote, etat) {
  const avant = etat.episodes.slice(-40).map((e) => `Épisode ${e.n}, « ${e.titre} » : ${e.resume}`).join('\n'), prec = fs.existsSync(path.join(R, `episode${n - 1}/histoire.json`)) ? J(`episode${n - 1}/histoire.json`).scenes.map((s) => s.plans.map((p) => p.dit).join(' ')).join('\n') : '', md = fs.readFileSync(path.join(R, 'serie-le-voleur-30-episodes.md'), 'utf8'), e = J('textes/episodes.json').find((x) => x.n === n), liste = (o) => Object.entries(o).map(([k, v]) => v ? `${k} (${v})` : k).join(', ');
  const base = `Tu es l'auteur et le metteur en scène de la série de vidéos courtes « Dans ma ville : Le voleur ». Écris l'épisode ${n}, en français, et mets-le en scène. Réponds seulement avec les données demandées.

LE SCÉNARIO DE LA SÉRIE (les consignes de fabrication qu'il contient, sur les voix ou les fichiers, ne te concernent pas) :
${md}

CE QUI S'EST DÉJÀ PASSÉ, à respecter même si le scénario dit autre chose :
${avant}
Faits à ne pas oublier : ${etat.faits.join(' ; ')}
${prec ? `\nLe texte entier de l'épisode ${n - 1} :\n${prec}\n` : ''}
LE VOTE : le choix ${vote} a gagné à la fin de l'épisode ${n - 1}${etat.episodes.at(-1)?.vote ? ` (1 = ${etat.episodes.at(-1).vote.un}, 2 = ${etat.episodes.at(-1).vote.deux})` : ''}. Le début de l'épisode en découle.
${n <= 30 ? `\nCet épisode suit la ligne ${n} du tableau. Voici un brouillon : garde ses meilleures blagues, améliore le reste, remplace les mots entre [crochets], corrige tout ce qui contredit ce qui s'est déjà passé.\n${e ? e.scenes.filter((s) => !s.vote || s.vote === vote).map((s) => `Scène ${s.scene}. ${s.texte}`).join('\n') : ''}` : `\nLes 30 épisodes prévus sont finis : invente la suite. Nouvelle saison tous les 30 épisodes, avec un nouveau mystère qui avance à chaque épisode, sans répéter une idée déjà utilisée. Appuie-toi sur la troisième porte et la voix qui crie « Au voleur ! ».`}

LE TON : le narrateur est « moi ». Absurde, pince-sans-rire, tendre, tout public. Phrases très courtes, une idée par phrase, une chute par scène. Règle d'or : on m'accuse d'un vol que je n'ai pas commis, et plus je prouve mon innocence, plus j'ai l'air coupable. Rien de violent, aucune vraie personne ni marque.

LE TEXTE : une seule voix lit tout, du début à la fin. Entre 130 et 180 mots en tout. La première phrase accroche tout de suite. « dit » est une phrase (20 mots au plus), mise bout à bout avec les autres. Nombres en lettres. Pas d'émoji, de crochets ni d'astérisques dans « dit ». Dialogues entre guillemets français « ». « fort » : un mot de la phrase à mettre en jaune, une fois sur trois.
LA SCÈNE 6 finit par la question au public. Pour un vote : une phrase qui commence par « Un, », une autre par « Deux, », et « vote » avec un mot de 12 lettres au plus pour chaque choix. Pour un autre jeu, pas de « vote ». Puis rappelle de chercher le canard.
LE CANARD se cache dans une ou deux scènes : champ « canard » (gauche ou droite). Ne dis jamais de quel côté il regarde avant l'épisode 29.

LA MISE EN SCÈNE : un plan par phrase. Décris à chaque plan TOUS les personnages visibles, chacun à une place différente. Garde les places d'un plan à l'autre, sauf si quelqu'un bouge. Commence chaque scène par un cadre large ou moyen, garde « serre » pour les chutes, avec « sur ». 1 à 3 personnages le plus souvent. Le visage et le geste jouent la phrase.
Décors : ${liste(C.decors)}. « autre_ville » : la ville en miroir. « vide » : les étagères sont vidées.
Personnages : ${liste(C.persos)}.
Places : ${liste(C.places)}. Gestes : ${liste(C.gestes)}. Visages : ${C.visages.join(', ')}.
Cadres : ${liste(C.cadres)}. Objets : ${C.objets.join(', ')} ; « ou » : main, devant ou table. La « pancarte » affiche n'importe quel texte court (40 lettres au plus) : sers-t'en pour tout ce qui n'est pas dans la liste.

« resume » : deux phrases pour la mémoire de la série. « faits » : 0 à 4 nouveaux détails à ne pas oublier. « legende » : la légende TikTok, finie par « Épisode ${n}${n <= 30 ? '/30' : ''} ». « epingle » : le commentaire à épingler.`;
  let suite = '';
  for (let essai = 1; essai <= 3; essai++) {
    const r = spawnSync('claude', ['-p', '--output-format', 'json', '--json-schema', JSON.stringify(SCHEMA), '--tools', '', '--strict-mcp-config', '--model', process.env.MODELE_HISTOIRE || 'opus'], { input: base + suite, encoding: 'utf8', maxBuffer: 1 << 26, timeout: 15 * 60000, cwd: fs.mkdtempSync('/tmp/auteur-') }); let H = null;
    try { const o = JSON.parse(r.stdout); if (o.is_error) { console.error('Claude a répondu une erreur :', String(o.result).slice(0, 300)); continue; } H = o.structured_output; } catch { console.error(`essai ${essai} : pas de réponse lisible`, (r.stderr || r.error?.message || '').slice(0, 300)); continue; }
    const E = controle(H, n); if (!E.length) return { ...H, auteur: 'Claude' }; console.error(`essai ${essai} : à corriger\n- ${E.join('\n- ')}`); suite = `\n\nTa version précédente :\n${JSON.stringify(H)}\nCorrige ces erreurs et renvoie tout l'épisode :\n- ${E.join('\n- ')}`;
  }
  return null;
}
const [quoi, x] = process.argv.slice(2), arg = (k) => process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : '';
if (quoi === 'suivant') {
  const etat = J('serie.json'), n = etat.dernier_episode + 1, f = `episode${n}/histoire.json`, vote = +(arg('--vote') || (n % 2 ? 1 : 2));
  if (fs.existsSync(path.join(R, f))) console.log(`L'histoire de l'épisode ${n} est déjà écrite, je continue avec.`);
  else { const cle = process.env.CLAUDE_CODE_OAUTH_TOKEN || process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_LOCAL; let H = cle ? claude(n, vote, etat) : null; if (!H && cle) { console.error("Claude n'a pas réussi à écrire l'épisode."); console.log('::error::Claude n\'a pas réussi à écrire l\'épisode. Rien n\'est perdu, le prochain lancement réessaiera.'); process.exit(1); }
    H ||= brouillon(n, vote); if (!H) { console.log("::error::Les textes préparés s'arrêtent à l'épisode 30. Ajoute le secret CLAUDE_CODE_OAUTH_TOKEN pour inventer la suite."); process.exit(1); } const E = controle(H, n, H.auteur !== 'Claude'); if (E.length) { console.error(E.join('\n')); process.exit(1); } ecris(f, { n, vote_gagnant: vote, ...H }); }
  const H = J(f); H.scenes.forEach((_, i) => fs.writeFileSync(path.join(R, `episode${n}/scene${i + 1}.js`), `import { creerScene } from '../studio/auto.js';\nexport const creer = await creerScene('episode${n}', ${i + 1});\n`)); console.log(`Épisode ${n} : « ${H.titre} »\n` + H.scenes.map((s, i) => `${i + 1}. [${s.decor}] ${s.plans.map((p) => p.dit).join(' ')}`).join('\n')); sortie('episode', n);
} else if (quoi === 'fini') {
  const etat = J('serie.json'), H = J(`episode${x}/histoire.json`); if (+x === etat.dernier_episode + 1) { etat.dernier_episode = +x; etat.episodes.push({ n: +x, titre: H.titre, resume: H.resume, vote: H.scenes[5].vote || null, date: new Date().toISOString().slice(0, 10) }); etat.faits = [...new Set([...etat.faits, ...(H.faits || [])])].slice(-60); ecris('serie.json', etat); } console.log(`Dernier épisode fabriqué : ${etat.dernier_episode}`);
} else if (quoi === 'controle') { const E = controle(J(`episode${x}/histoire.json`), +x, true); console.log(E.length ? E.join('\n') : 'histoire correcte'); process.exit(E.length ? 1 : 0); }

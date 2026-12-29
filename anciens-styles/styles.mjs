// La liste des styles : ceux de usine/styles.json, plus chaque skill déposé dans mes-skills/<nom>/SKILL.md
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SKILLS = process.env.SKILLS || '/tmp/skills';
export const STYLES = JSON.parse(fs.readFileSync(path.join(R, 'usine/styles.json')));
for (const [n, s] of Object.entries(STYLES)) s.doc = path.join(SKILLS, 'skills', s.dossier || n);
for (const n of fs.readdirSync(path.join(R, 'mes-skills'))) if (/^[a-z0-9-]+$/.test(n) && fs.existsSync(path.join(R, 'mes-skills', n, 'SKILL.md'))) {
  const d = (fs.readFileSync(path.join(R, 'mes-skills', n, 'SKILL.md'), 'utf8').match(/^description:\s*(.+)$/m) || [])[1] || '';
  STYLES[n] = { mode: 'page', ips: 15, aide: d.slice(0, 200), doc: path.join(R, 'mes-skills', n) };
}

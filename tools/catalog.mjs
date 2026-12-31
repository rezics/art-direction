// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
export const root = fileURLToPath(new URL('../', import.meta.url));
const json = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'));
export const version = json('package.json').version;
export const number = (v) => v.split('.').reduce((a, b) => 1000 * a + Number(b), 0);
export const has = (v) => number(version) >= number(v);
export const catalogue = json('directions.json');
export const packs = catalogue
  .filter((entry) => has(entry.since))
  .map((entry) => {
    const folder = 'rezics-' + entry.slug;
    const base = resolve(root, 'skills', folder);
    const js = resolve(base, 'assets', entry.id + '.js');
    const studies = resolve(base, 'assets/studies.js');
    const transfer = resolve(root, 'benchmarks/wind', entry.id + '.js');
    return { ...entry, folder, base, js, studies, transfer };
  });
export const folderNames = [...packs.map((p) => p.folder), ...(has('0.2.0') ? ['rezics-art-director'] : [])];
export const sourceURL = 'https://github.com/rezics/art-direction';
export function pack(id) {
  const p = packs.find((x) => [x.id, x.slug, x.folder].includes(id));
  if (!p) throw Error('Unknown direction. Choose from ' + packs.map((x) => x.id).join(', '));
  return p;
}

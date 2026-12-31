// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, packs, sourceURL, version } from './catalog.mjs';
const text = (name) => readFileSync(join(root, 'playground', 'lab.' + name), 'utf8').trim();
const html = text('html'),
  css = text('css'),
  js = text('js');
const check = process.argv.includes('--check');
for (const p of packs) {
  const params = {
    ...p,
    css,
    js,
    source: sourceURL + '/tree/v' + version + '/skills/' + p.folder,
    gallery: 'https://rezics.github.io/art-direction/',
  };
  const content = html.replace(/{{(\w+)}}/g, (_, k) => params[k]) + '\n';
  const path = join(p.base, 'playground.html');
  if (check) {
    if (readFileSync(path, 'utf8') !== content) throw Error('Regenerate ' + p.id + ' with npm run playgrounds');
  } else writeFileSync(path, content);
}
console.log(check ? 'Checked' : 'Built', packs.length, 'standalone playgrounds');

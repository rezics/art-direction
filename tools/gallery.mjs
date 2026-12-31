// SPDX-License-Identifier: AGPL-3.0-only
// Render the source of a plate. Store the approved WebP for offline browsing.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from './capture.mjs';
import { study, picture } from './frames.mjs';
import { profiles } from '../skills/rezics-art-director/scripts/profiles.mjs';
import { root, packs, version } from './catalog.mjs';

const dir = join(root, 'gallery/plates');
mkdirSync(dir, { recursive: true });
const browser = await launch();
const index = [];
const cached = new Map();
if (process.argv.includes('--update') && existsSync(join(root, 'gallery/catalogue.js'))) {
  await import('../gallery/catalogue.js');
  for (const entry of globalThis.ArtLibrary.index) cached.set(entry.id, entry);
}
try {
  for (const p of [...packs].sort((a, b) => a.number.localeCompare(b.number))) {
    const poster = join(dir, p.id + '.webp');
    if (cached.has(p.id) && existsSync(poster)) {
      index.push(cached.get(p.id));
      continue;
    }
    const { page, data } = await study(browser, p);
    const clips = data.clips.map(({ id, title, frames, hero, events, note }) => ({
      id,
      title,
      frames,
      hero,
      events,
      note,
    }));
    const entry = { id: p.id, folder: p.folder, number: p.number, name: p.name, blurb: data.blurb, clips };
    const hero = await picture(page, 0, clips[0].hero, 960, 'webp');
    writeFileSync(poster, hero);
    index.push(entry);
    page.clean();
    await page.close();
  }
} finally {
  await browser.close();
}
const source =
  '// Generated from the study sources by tools/gallery.mjs\n' +
  'globalThis.ArtLibrary = ' +
  JSON.stringify({ version, index, profiles: profiles.filter((p) => packs.some((d) => d.id === p.id)) }, null, 2) +
  ';\n';
writeFileSync(join(root, 'gallery/catalogue.js'), source);
console.log('Rendered', index.length, 'directions');
const readme = join(root, 'README.md');
const md = readFileSync(readme, 'utf8');
const rows = index.map(
  (p) =>
    '| ' +
    p.number +
    ' | [' +
    p.name +
    '](skills/' +
    p.folder +
    '/SKILL.md) | [Open lab](https://rezics.github.io/art-direction/skills/' +
    p.folder +
    '/playground.html) · [ZIP](https://github.com/rezics/art-direction/releases/download/v' +
    version +
    '/' +
    p.folder +
    '.zip) |',
);
const section =
  '<!-- directions -->\n\n| No. | Direction | Try it |\n| --- | --- | --- |\n' +
  rows.join('\n') +
  '\n\n<!-- /directions -->';
writeFileSync(readme, md.replace(/<!-- directions -->[\s\S]*?<!-- \/directions -->/, section));

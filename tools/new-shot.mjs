// SPDX-License-Identifier: AGPL-3.0-only
// Fork a working scene without the gallery, a bundler or an installed browser package.
import {
  cpSync,
  copyFileSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { root, pack, version, sourceURL } from './catalog.mjs';

const format = 'rezics-shot-1';
export function project(path) {
  const dir = resolve(path);
  const data = JSON.parse(readFileSync(join(dir, 'shot.json'), 'utf8'));
  if (data.format !== format || data.fps !== 24 || data.width !== 960 || data.height !== 540)
    throw Error('Expected a rezics-shot-1 project on a 960 × 540 stage at 24 fps');
  const brush = pack(data.style);
  return { ...brush, js: join(dir, brush.folder, 'assets', brush.id + '.js'), transfer: join(dir, 'scene.js') };
}

export function createShot(style, path) {
  const p = pack(style);
  const dest = resolve(path);
  const skills = realpathSync(join(root, 'skills'));
  if (lstatSync(dest, { throwIfNoEntry: false })) throw Error('Choose a new folder. Already exists at ' + dest);
  let existing = dirname(dest);
  while (!lstatSync(existing, { throwIfNoEntry: false })) {
    const up = dirname(existing);
    if (up === existing) throw Error('Choose a directory on an existing volume.');
    existing = up;
  }
  const parent = realpathSync(existing);
  if (parent === skills || parent.startsWith(skills + sep))
    throw Error('Keep your project outside the source Skills.');
  mkdirSync(dirname(dest), { recursive: true });
  mkdirSync(dest);
  try {
    cpSync(p.base, join(dest, p.folder), {
      recursive: true,
      filter: (f) => !f.endsWith('__pycache__') && !f.endsWith('.DS_Store'),
    });
    copyFileSync(p.transfer, join(dest, 'scene.js'));
    copyFileSync(join(root, 'LICENSE'), join(dest, 'LICENSE'));
    const spec = { format, style: p.id, version, width: 960, height: 540, fps: 24 };
    writeFileSync(join(dest, 'shot.json'), JSON.stringify(spec, null, 2) + '\n');
    const parts = { ...p, source: sourceURL + '/tree/v' + version, version };
    for (const file of ['index.html', 'README.md']) {
      const input = readFileSync(join(root, 'tools/shot', file), 'utf8');
      writeFileSync(
        join(dest, file),
        input.replace(/{{(\w+)}}/g, (_, k) => parts[k]),
      );
    }
    return dest;
  } catch (error) {
    rmSync(dest, { recursive: true, force: true });
    throw error;
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { style: { type: 'string' }, out: { type: 'string' } } });
  if (!values.style || !values.out) throw Error('Use --style ID --out NEW_DIRECTORY');
  console.log(join(createShot(values.style, values.out), 'index.html'));
}

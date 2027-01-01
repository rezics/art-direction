// SPDX-License-Identifier: AGPL-3.0-only
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
  mkdtempSync,
  rmdirSync,
  readdirSync,
  rmSync,
} from 'node:fs';
import { resolve, join, relative } from 'node:path';
import { folderNames, packs, has, root, version } from './catalog.mjs';
import { createShot } from './new-shot.mjs';

const out = resolve(root, 'out', 'v' + version);
mkdirSync(out, { recursive: true });
const checks = [];
const exclude = new Set(['__pycache__', 'node_modules', '.git', '.temp', '.DS_Store']);
const extensions = /\.(md|txt|csv|html|svg|js|mjs|css|json|png|webp|ya?ml|py|ts|woff2|webm|mp4)$/i;
function files(base) {
  return readdirSync(base, { withFileTypes: true }).flatMap((d) => {
    if (exclude.has(d.name)) return [];
    const p = join(base, d.name);
    if (d.isDirectory()) return files(p);
    if (!d.isFile() || (!extensions.test(d.name) && d.name !== 'LICENSE')) throw Error('Unexpected file ' + p);
    return [p];
  });
}
function zip(name, cwd, list) {
  const paths = list.map((f) => relative(cwd, f)).sort();
  if (!paths.length || paths.some((p) => p.startsWith('..') || /[\r\n]/.test(p)))
    throw Error('Invalid paths in ' + name);
  const temp = mkdtempSync(join(out, '.zip-'));
  const dest = join(out, name + '.zip'),
    tmp = join(temp, name + '.zip');
  execFileSync('zip', ['-X', '-q', tmp, '-@'], { cwd, input: paths.join('\n') + '\n' });
  execFileSync('unzip', ['-tqq', tmp]);
  renameSync(tmp, dest);
  rmdirSync(temp);
  checks.push(createHash('sha256').update(readFileSync(dest)).digest('hex') + '  ' + name + '.zip');
  console.log(name, paths.length + ' files');
}
const all = [];
for (const folder of folderNames) {
  const list = files(join(root, 'skills', folder));
  zip(folder, join(root, 'skills'), list);
  all.push(...list);
}
for (const part of ['studio', 'gallery', 'playground', 'docs', 'tools']) {
  all.push(...files(join(root, part)));
}
for (const file of [
  'index.html',
  'README.md',
  'LICENSE',
  'directions.json',
  'package.json',
  'package-lock.json',
  'CHANGELOG.md',
]) {
  all.push(join(root, file));
}
for (const p of packs) all.push(p.transfer);
all.push(join(root, 'benchmarks/README.md'));
if (has('0.7.0')) all.push(...files(join(root, 'packages/blender')));
if (has('0.9.0')) all.push(...files(join(root, 'packages/browser')));
zip('art-direction-' + version + '-offline', root, all);

// Each starter is a complete, movable project. The directory names double as a printed index.
const projects = mkdtempSync(join(out, '.projects-'));
try {
  for (const p of packs) createShot(p.id, join(projects, p.number + '-' + p.slug));
  zip('editable-shots', projects, files(projects));
} finally {
  rmSync(projects, { recursive: true, force: true });
}
writeFileSync(join(out, 'SHA256SUMS'), checks.join('\n') + '\n');

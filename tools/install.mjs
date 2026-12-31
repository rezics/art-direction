// SPDX-License-Identifier: AGPL-3.0-only
// Install named folders from this checked-out or unpacked edition, offline.
import { cpSync, existsSync, mkdirSync, lstatSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { resolve, join, sep } from 'node:path';
import { folderNames, pack, root } from './catalog.mjs';

const { values, positionals } = parseArgs({
  options: { dest: { type: 'string' }, list: { type: 'boolean' }, all: { type: 'boolean' } },
  allowPositionals: true,
});
if (values.list) {
  console.log(folderNames.join('\n'));
} else {
  if (!values.dest || (!values.all && !positionals.length) || (values.all && positionals.length)) {
    throw Error('Use --list, --dest DIRECTORY --all, or --dest DIRECTORY NAME [NAME ...]');
  }
  const selected = values.all
    ? folderNames
    : [...new Set(positionals.map((s) => (folderNames.includes(s) ? s : pack(s).folder)))];
  const destination = resolve(values.dest);
  const home = join(root, 'skills');
  if (destination === home || destination.startsWith(home + sep))
    throw Error('Use a destination outside the source collection');
  const paths = selected.map((name) => [join(root, 'skills', name), join(destination, name)]);
  // Do the entire preflight before copying the first pack. Leave existing personal
  // installations alone, including links whose target no longer exists.
  for (const [src, dst] of paths) {
    if (!existsSync(join(src, 'SKILL.md'))) throw Error('Incomplete source ' + src);
    if (lstatSync(dst, { throwIfNoEntry: false }))
      throw Error('Already exists. Choose a fresh directory for ' + dst);
  }
  mkdirSync(destination, { recursive: true });
  for (const [src, dst] of paths) {
    cpSync(src, dst, {
      recursive: true,
      force: false,
      errorOnExist: true,
      filter: (f) => !f.endsWith('__pycache__') && !f.endsWith('.DS_Store'),
    });
    console.log(dst);
  }
}

// SPDX-License-Identifier: AGPL-3.0-only
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { catalogue, number, root, sourceURL, version } from '../../tools/catalog.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const license = 'AGPL-3.0-only';
const header = '// SPDX-License-Identifier: ' + license + '\n';
const read = (path) => readFileSync(path, 'utf8');

export function assets({ id, slug }) {
  const folder = join(root, 'skills', 'rezics-' + slug, 'assets');
  return {
    brush: join(folder, id + '.js'),
    studies: join(folder, 'studies.js'),
    wind: join(root, 'benchmarks', 'wind', id + '.js'),
  };
}

// Each classic script sees a private binding for its original export. Some
// studies read the brush by name, others through globalThis. Support both
// without installing or temporarily replacing anything on the host page.
function asModule(path, name, brush) {
  const source = read(path);
  if (!source.includes('globalThis.' + name)) throw Error('Missing ' + name + ' in ' + path);
  return (
    header +
    (brush ? `import ${brush} from './brush.js';\n` : '') +
    `const globalThis = {${brush || ''}};\n` +
    source +
    `\nexport default Object.freeze(globalThis.${name});\n`
  );
}

export function build(out = join(root, 'out/toolkit'), entries = catalogue) {
  const selection = entries.filter((d) => number(d.since) <= number(version));
  if (!selection.length) throw Error('No directions to package');
  mkdirSync(out, { recursive: true });
  const staging = mkdtempSync(resolve(out, '.pack-'));
  const pkg = join(staging, 'package');
  mkdirSync(pkg);
  try {
    const ids = new Set();
    const loaders = [];
    for (const entry of selection) {
      const { id, slug, global } = entry;
      if (
        !/^[a-z][a-z0-9-]*$/.test(id) ||
        !/^[a-z0-9-]+$/.test(slug) ||
        !/^Rezics[A-Za-z0-9]+$/.test(global) ||
        ids.has(id)
      ) {
        throw Error('Invalid or duplicate direction ' + id);
      }
      ids.add(id);
      const paths = assets(entry);
      const dir = join(pkg, id);
      mkdirSync(dir);
      writeFileSync(join(dir, 'brush.js'), asModule(paths.brush, global));
      writeFileSync(join(dir, 'studies.js'), asModule(paths.studies, 'RezicsStudy', global));
      writeFileSync(join(dir, 'wind.js'), asModule(paths.wind, 'RezicsTransfer', global));
      // Literal import specifiers let bundlers discover the same lazy chunks.
      const imports = Object.keys(paths).map((key) => `${key}: () => import('./${id}/${key}.js')`);
      loaders.push(`  ['${id}', {${imports.join(', ')}}]`);
    }
    const data = selection.map(({ id, number, slug, name, since }) => ({ id, number, slug, name, since }));
    writeFileSync(
      join(pkg, 'catalogue.js'),
      header +
        `export const catalogue = ${JSON.stringify(data, null, 2)};\n` +
        `export const loaders = new Map([\n${loaders.join(',\n')}\n]);\n`,
    );
    writeFileSync(
      join(pkg, 'catalogue.d.ts'),
      header + `export type DirectionId = ${[...ids].map((id) => JSON.stringify(id)).join(' | ')};\n`,
    );
    for (const file of ['index.js', 'index.d.ts', 'brushes.d.ts', 'README.md', 'strip.html']) {
      copyFileSync(join(here, file), join(pkg, file));
    }
    copyFileSync(join(root, 'LICENSE'), join(pkg, 'LICENSE'));
    writeFileSync(
      join(pkg, 'package.json'),
      JSON.stringify(
        {
          name: '@rezics/art-direction',
          version,
          license,
          type: 'module',
          description: 'Lazy Canvas brushes, animation studies and the wind benchmark',
          homepage: sourceURL + '/tree/v' + version + '/packages/browser',
          repository: { type: 'git', url: 'git+' + sourceURL + '.git', directory: 'packages/browser' },
          types: './index.d.ts',
          exports: { '.': { types: './index.d.ts', import: './index.js' } },
        },
        null,
        2,
      ) + '\n',
    );

    const [result] = JSON.parse(
      execFileSync('npm', ['pack', '--ignore-scripts', '--offline', '--json', '--pack-destination', staging], {
        cwd: pkg,
        encoding: 'utf8',
      }),
    );
    const tarball = resolve(out, result.filename);
    renameSync(join(staging, result.filename), tarball);
    return tarball;
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(build());
}

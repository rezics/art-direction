// SPDX-License-Identifier: AGPL-3.0-only
// Make a local plate with each corrected study next to its counterexample.
import { mkdir, writeFile, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { root, launch } from './capture.mjs';
const slug = process.argv[2]?.replace(/^rezics-/, '');
if (!slug || !/^[a-z][a-z0-9-]*$/.test(slug)) throw Error('Supply a skill slug');
const base = resolve(root, 'skills', 'rezics-' + slug, 'assets');
const out = resolve(root, '.temp', slug);
await mkdir(out, { recursive: true });
const browser = await launch();
try {
  const page = await browser.newPage({ offline: true });
  const issues = [];
  page.on('pageerror', (e) => {
    issues.push(e);
    console.error(e);
  });
  const scripts = await readdir(base);
  for (const file of [
    ...scripts.filter((f) => f.endsWith('.js') && !['studies.js', 'verify.js'].includes(f)),
    'studies.js',
  ]) {
    await page.addScriptTag({ path: join(base, file) });
  }
  if (issues.length) throw issues[0];
  const clips = await page.evaluate(() => RezicsStudy.clips.map(({ id, hero, frames }) => ({ id, hero, frames })));
  const proofs = [];
  for (const [i, clip] of clips.entries()) {
    for (const bad of [false, true]) {
      const image = await page.evaluate(
        ({ i, bad }) => {
          const canvas = document.createElement('canvas');
          canvas.width = 960;
          canvas.height = 540;
          const ctx = canvas.getContext('2d');
          const { clips, controls } = RezicsStudy,
            clip = clips[i];
          ctx.save();
          clip.paint(ctx, clip.hero, Object.fromEntries(controls.map((c) => [c.id, c.value])), bad);
          ctx.restore();
          return canvas.toDataURL().split(',')[1];
        },
        { i, bad },
      );
      const file = join(out, i + '-' + (bad ? 'fault' : 'proof') + '.png');
      proofs.push(file);
      await writeFile(file, Buffer.from(image, 'base64'));
    }
    console.log(clip.id, clip.hero, clip.frames);
  }
  const collage = join(out, 'proof.jpg');
  execFileSync('magick', [
    'montage',
    ...proofs,
    '-tile',
    '2x3',
    '-geometry',
    '480x+2+2',
    '-background',
    '#fff7ef',
    collage,
  ]);
  console.log(collage);
  if (scripts.includes('verify.js')) {
    await page.addScriptTag({ path: join(base, 'verify.js') });
    await page.evaluate(() => verifyBrush());
    console.log('Brush checks passed');
  }
  if (issues.length) throw issues[0];
} finally {
  await browser.close();
}

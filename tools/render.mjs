// SPDX-License-Identifier: AGPL-3.0-only
import { parseArgs } from 'node:util';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, stage, init, proof, encoder, brushes, motions } from './capture.mjs';
const {
  values: { style, scene, width, output, stills, clean },
} = parseArgs({
  options: {
    style: { type: 'string', default: 'all' },
    scene: { type: 'string', default: 'all' },
    width: { type: 'string', default: '1920' },
    output: { type: 'string', default: 'out' },
    stills: { type: 'boolean' },
    clean: { type: 'boolean' },
  },
});
const keys = scene === 'all' ? motions : [scene];
if (!keys.every((k) => motions.includes(k))) throw Error('Choose a scene from ' + motions.join(', ') + ' or all');
if (style !== 'all' && !Object.hasOwn(brushes, style))
  throw Error('Choose a style from ' + Object.keys(brushes).join(', ') + ' or all');
const w = Number(width);
if (!Number.isInteger(w) || w < 320 || w > 3840 || w % 32) throw Error('Use a multiple of 32 from 320 to 3840');
mkdirSync(output, { recursive: true });
const browser = await launch();
let stream;
try {
  const page = await stage(browser, keys);
  const { fps, scenes } = await init(page, w, style, !clean);
  const name = resolve(output, scene + '-' + style);
  if (!stills) stream = encoder(name + '.mp4', fps);
  for (const key of keys) {
    const m = scenes[key];
    writeFileSync(resolve(output, key + '-' + style + '.webp'), await proof(page, key, m.hero, 'webp'));
    if (stream) for (let i = 0; i < m.frames; i++) await stream.push(await proof(page, key, i));
    console.log(key, style, stills ? 'still' : m.frames + ' frames');
  }
  if (stream) await stream.finish();
} catch (e) {
  stream?.cancel();
  throw e;
} finally {
  await browser.close();
}

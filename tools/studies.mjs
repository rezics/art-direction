// SPDX-License-Identifier: AGPL-3.0-only
import { parseArgs } from 'node:util';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { launch, encoder } from './capture.mjs';
import { pack, packs } from './catalog.mjs';
import { project } from './new-shot.mjs';
import { study, picture } from './frames.mjs';

const { values: o } = parseArgs({
  options: {
    style: { type: 'string' },
    project: { type: 'string' },
    clip: { type: 'string' },
    width: { type: 'string', default: '1920' },
    output: { type: 'string', default: 'out/studies' },
    fault: { type: 'boolean' },
    stills: { type: 'boolean' },
    frame: { type: 'string' },
    settings: { type: 'string' },
  },
});
if (
  o.project !== undefined &&
  (!o.project || o.style !== undefined || o.clip !== undefined || o.fault || o.settings !== undefined)
) {
  throw Error('Use --project DIRECTORY with --width, --frame, --output or --stills');
}
const preset = o.settings ? JSON.parse(readFileSync(o.settings, 'utf8')) : {};
const style = o.style ?? preset.style,
  clip = o.project ? 'shot' : (o.clip ?? preset.clip),
  frame = o.frame ?? preset.frame;
const entries = o.project ? [project(o.project)] : style === 'all' ? packs : [pack(style)];
const w = Number(o.width),
  params = preset.params ?? {};
if (!Number.isInteger(w) || w < 320 || w > 3840 || w % 32) throw Error('Use a multiple of 32 from 320 to 3840');
if (frame != null && (!clip || !Number.isInteger(Number(frame))))
  throw Error('Choose a single clip and integer frame');
if (clip === 'wind' && o.fault) throw Error('Independent studies have no counterexample');
const browser = await launch();
let stream;
try {
  for (const entry of entries) {
    const { page, data } = await study(browser, entry, { wind: clip === 'wind', shot: Boolean(o.project) });
    for (const [key, value] of Object.entries(params)) {
      const c = data.controls.find((c) => c.id === key);
      if (!c || !Number.isFinite(value) || value < c.min || value > c.max) throw Error('Invalid control ' + key);
    }
    const indices = data.clips.map((_, i) => i).filter((i) => !clip || data.clips[i].id === clip);
    if (!indices.length) throw Error('Choose a clip from ' + data.clips.map((c) => c.id).join(', ') + ' or wind');
    const base = entry.id + (clip ? '-' + clip : '') + (o.fault ? '-fault' : '');
    const out = resolve(o.output);
    mkdirSync(out, { recursive: true });
    if (!o.stills && frame == null) stream = encoder(join(out, base + '.mp4'), 24);
    for (const i of indices) {
      const scene = data.clips[i],
        key = entry.id + '-' + scene.id + (o.fault ? '-fault' : '');
      if (frame != null) {
        const n = Number(frame);
        if (n < 0 || n >= scene.frames) throw Error('Frame must be between 0 and ' + (scene.frames - 1));
        writeFileSync(join(out, key + '-' + n + '.png'), await picture(page, i, n, w, 'png', o.fault, params));
        console.log(key, n);
        continue;
      }
      writeFileSync(join(out, key + '.webp'), await picture(page, i, scene.hero, w, 'webp', o.fault, params));
      if (stream)
        for (let n = 0; n < scene.frames; n++)
          await stream.push(await picture(page, i, n, w, 'png', o.fault, params));
      console.log(key, scene.title, stream ? scene.frames + ' frames' : 'still');
    }
    if (stream) {
      await stream.finish();
      stream = undefined;
    }
    page.clean();
    await page.close();
  }
} catch (e) {
  stream?.cancel();
  throw e;
} finally {
  await browser.close();
}

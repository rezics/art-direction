// SPDX-License-Identifier: AGPL-3.0-only
// Prepare the gallery's Cycles previews from final PNG sequences. No Blender installation needed here.
import { parseArgs } from 'node:util';
import { mkdirSync, existsSync, mkdtempSync, rmSync, renameSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { root } from './catalog.mjs';
import '../gallery/model-shots.js';

const { values } = parseArgs({
  options: { input: { type: 'string' }, output: { type: 'string' }, scene: { type: 'string' } },
});
const scenes = globalThis.MaterialStudies.filter((d) => !values.scene || [d.slug, d.id].includes(values.scene));
if (!values.input || !scenes.length)
  throw Error(
    'Specify --input DIR containing a shot-####.png sequence under each scene slug. Use --scene to choose a single slug.',
  );
const out = resolve(values.output || join(root, 'gallery/materials'));
mkdirSync(out, { recursive: true });
const run = (args) =>
  execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', [
    '-hide_banner',
    '-nostdin',
    '-v',
    'error',
    '-xerror',
    '-threads',
    '3',
    ...args,
  ]);
for (const s of scenes) {
  const dir = resolve(values.input, s.slug);
  const frame = (n) => join(dir, 'shot-' + String(n).padStart(4, '0') + '.png');
  for (let i = 1; i <= 120; i++) if (!existsSync(frame(i))) throw Error('Missing ' + frame(i));
  const temp = mkdtempSync(join(out, '.scene-'));
  try {
    const film = join(temp, s.id + '.mp4'),
      poster = join(temp, s.id + '.webp');
    run([
      '-i',
      frame(s.hero),
      '-filter_threads',
      '2',
      '-vf',
      'scale=1280:720:flags=lanczos',
      '-frames:v',
      '1',
      '-c:v',
      'libwebp',
      '-quality',
      '92',
      poster,
    ]);
    run([
      '-framerate',
      '24',
      '-start_number',
      '1',
      '-i',
      join(dir, 'shot-%04d.png'),
      '-frames:v',
      '120',
      '-an',
      '-filter_threads',
      '2',
      '-vf',
      'scale=1280:720:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-c:v',
      'libx264',
      '-crf',
      '19',
      '-g',
      '24',
      '-preset',
      'slow',
      '-threads',
      '4',
      '-color_primaries',
      'bt709',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-movflags',
      'faststart',
      film,
    ]);
    for (const ext of ['mp4', 'webp']) renameSync(join(temp, s.id + '.' + ext), join(out, s.id + '.' + ext));
    console.log('Built', s.slug, 'from 120 frames');
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

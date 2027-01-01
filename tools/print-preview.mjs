// SPDX-License-Identifier: AGPL-3.0-only
// Use one stream for the wipe. Both sides always sample the same camera exposure.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, mkdtempSync, renameSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { root } from './catalog.mjs';

const { values } = parseArgs({
  options: { input: { type: 'string' }, shot: { type: 'string' }, output: { type: 'string' } },
});
if (!values.input || !['crane', 'finch'].includes(values.shot))
  throw Error('Specify --input PRINT_DIR and --shot crane or finch');
const src = resolve(values.input),
  dest = resolve(values.output || join(root, 'gallery/prints'));
const meta = JSON.parse(readFileSync(join(src, 'manifest.json'), 'utf8'));
const { size, fps } = meta.source;
const count = meta.frames.length;
const first = meta.frames[0].frame;
const moving = values.shot === 'crane';
if (
  meta.format !== 'rezics-print-1' ||
  size[0] * 9 !== size[1] * 16 ||
  fps !== 24 ||
  count !== (moving ? 48 : 1) ||
  !meta.frames.every(({ frame }, n) => frame === first + n)
)
  throw Error('Use the 48-frame crane shot or a single finch still in 16:9 at 24 fps.');
const plates = [
  'beauty',
  'cel',
  'ink',
  'graphite',
  'woodblock',
  'silhouette',
  'depth',
  'normal',
  'objects',
  'direction',
  'light',
  'occlusion',
];
const w = 960,
  h = 540;
const inputs = plates.flatMap((k) => [
  '-threads',
  '1',
  '-framerate',
  '24',
  '-start_number',
  String(first),
  '-i',
  join(src, '%04d', k + '.png'),
]);
const crops = plates.map(
  (_, i) =>
    '[' +
    i +
    ':v]scale=' +
    w +
    ':' +
    h +
    ':flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p[t' +
    i +
    ']',
);
const layout = plates.map((_, i) => (i % 4) * w + '_' + Math.floor(i / 4) * h).join('|');
const stack =
  plates.map((_, i) => '[t' + i + ']').join('') + 'xstack=inputs=12:layout=' + layout + ':shortest=1[result]';
const filters = [...crops, stack].join(';');
mkdirSync(dest, { recursive: true });
const dir = mkdtempSync(join(dest, '.plate-'));
try {
  const render = (args) =>
    execFileSync(
      process.env.FFMPEG_PATH || 'ffmpeg',
      [
        '-nostdin',
        '-hide_banner',
        '-loglevel',
        'error',
        '-xerror',
        ...inputs,
        '-filter_complex_threads',
        '3',
        '-filter_complex',
        filters,
        '-map',
        '[result]',
        '-an',
        '-threads',
        '4',
        ...args,
      ],
      { stdio: 'inherit' },
    );
  const poster = values.shot + '.webp';
  render(['-frames:v', '1', '-c:v', 'libwebp', '-quality', '93', join(dir, poster)]);
  if (moving) {
    const film = values.shot + '.mp4';
    render([
      '-frames:v',
      String(count),
      '-c:v',
      'libx264',
      '-crf',
      '19',
      '-g',
      '12',
      '-preset',
      'slow',
      '-color_primaries',
      'bt709',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-movflags',
      'faststart',
      join(dir, film),
    ]);
    const probe = JSON.parse(
      execFileSync(
        process.env.FFPROBE_PATH || 'ffprobe',
        ['-v', 'error', '-of', 'json', '-show_streams', join(dir, film)],
        { encoding: 'utf8' },
      ),
    );
    if (Number(probe.streams[0].nb_frames) !== count) throw Error('Missing one or more prints.');
    renameSync(join(dir, film), join(dest, film));
  }
  renameSync(join(dir, poster), join(dest, poster));
  console.log(values.shot, count, 'frames', w + ' × ' + h + ' per view');
} finally {
  rmSync(dir, { recursive: true, force: true });
}

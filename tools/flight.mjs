// SPDX-License-Identifier: AGPL-3.0-only
// Follow the crane through one wingbeat per material. Two plates meet at the same exposure.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: { input: { type: 'string' }, output: { type: 'string', default: 'out/reed-gate.mp4' } },
});
if (!values.input) throw Error('Specify --input with all 48 frames of The Reed Gate');
const src = resolve(values.input);
const meta = JSON.parse(readFileSync(join(src, 'manifest.json'), 'utf8'));
const { fps, size } = meta.source;
const beat = 48;
const wipe = 16;
const plates = ['beauty', 'cel', 'ink', 'graphite', 'woodblock', 'silhouette', 'beauty'];
const length = beat * (plates.length - 1);
if (
  meta.format !== 'rezics-print-1' ||
  fps !== 24 ||
  meta.frames.length !== beat ||
  !meta.frames.every((r, n) => r.frame === n + 1 && plates.every((id) => r.files[id + '.png']))
) {
  throw Error('Use frames 1 through 48 with all five print styles at 24 fps.');
}
const inputs = [],
  graph = [];
for (const [i, name] of plates.entries()) {
  inputs.push(
    '-threads',
    '1',
    '-framerate',
    String(fps),
    '-stream_loop',
    String(i ? 1 : 0),
    '-start_number',
    '1',
    '-i',
    join(src, '%04d', name + '.png'),
  );
  // Begin incoming plates on exposure 33. The closing wipe lands on 48 before the movie loops to 1.
  graph.push(
    '[' +
      i +
      ':v]trim=start_frame=' +
      (i ? beat - wipe : 0) +
      ',setpts=PTS-STARTPTS,scale=out_color_matrix=bt709:out_range=tv,format=yuv444p[' +
      (i ? 'p' + i : 'a0') +
      ']',
  );
  if (i)
    graph.push(
      '[a' +
        (i - 1) +
        '][p' +
        i +
        ']xfade=transition=wiperight:duration=' +
        (wipe - 1) / fps +
        ':offset=' +
        (i * beat - wipe) / fps +
        '[a' +
        i +
        ']',
    );
}
graph.push('[a' + (plates.length - 1) + ']trim=end_frame=' + length + ',format=yuv420p[result]');
const dest = resolve(values.output);
mkdirSync(dirname(dest), { recursive: true });
const dir = mkdtempSync(join(dirname(dest), '.flight-'));
const path = join(dir, 'flight.mp4');
try {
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
      '2',
      '-filter_complex',
      graph.join(';'),
      '-map',
      '[result]',
      '-an',
      '-threads',
      '4',
      '-c:v',
      'libx264',
      '-preset',
      'slow',
      '-crf',
      '15',
      '-color_primaries',
      'bt709',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-movflags',
      'faststart',
      path,
    ],
    { stdio: 'inherit' },
  );
  const [video] = JSON.parse(
    execFileSync(process.env.FFPROBE_PATH || 'ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', path], {
      encoding: 'utf8',
    }),
  ).streams;
  if (
    Number(video.nb_frames) !== length ||
    video.avg_frame_rate !== '24/1' ||
    video.width !== size[0] ||
    video.height !== size[1]
  )
    throw Error('Unexpected film dimensions or timing');
  renameSync(path, dest);
  console.log(dest, length, 'frames', video.width + ' × ' + video.height);
} finally {
  rmSync(dir, { force: true, recursive: true });
}

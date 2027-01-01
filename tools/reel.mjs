// SPDX-License-Identifier: AGPL-3.0-only
// Each chapter starts at zero and shows three interpretations of the entire six-second brief.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { pack, packs } from './catalog.mjs';
import { launch } from './capture.mjs';
import { offline } from './frames.mjs';
import assert from 'node:assert/strict';

const chapters = [
  ['The instant of reversal', 'Watch the beat between the pull and the snap.', 'cel', 'dryink', 'manga'],
  ['A line against the weather', 'Follow the edge of the coat through the gust.', 'gouache', 'ink', 'graphite'],
  ['On the printing press', 'Look for the white cuts that let the rain through.', 'woodblock', 'riso', 'linocut'],
  ['Folds and hinges', 'Find the joint that stays fixed when the paper moves.', 'paper', 'silhouette', 'ephemera'],
  ['An illustrated page', 'A shaft, a line of type and a simple mechanism.', 'editorial', 'blueprint', 'swiss'],
  [
    'A point of light',
    'Look for the red shape against the distant shore.',
    'pixel',
    'constellations',
    'lithograph',
  ],
  [
    'Three small worlds',
    'The same grip in painted wood, thread and a harbour miniature.',
    'axonometric',
    'wood',
    'embroidery',
  ],
];
const ids = chapters.flatMap((c) => c.slice(2));
assert.equal(ids.length, new Set(ids).size);
assert.deepEqual(ids.slice().sort(), packs.map((p) => p.id).sort());
const { values } = parseArgs({
  options: {
    input: { type: 'string', default: 'out/wind' },
    output: { type: 'string', default: 'out/one-gust.mp4' },
  },
});
const input = resolve(values.input),
  output = resolve(values.output);
const movie = (id) => join(input, id + '-wind.mp4');
function probe(path, frames) {
  const data = JSON.parse(
    execFileSync(
      process.env.FFPROBE_PATH || 'ffprobe',
      ['-loglevel', 'error', '-select_streams', 'v:0', '-show_streams', '-of', 'json', path],
      { encoding: 'utf8' },
    ),
  );
  const s = data.streams[0];
  if (!s || s.r_frame_rate !== '24/1' || Number(s.nb_frames) !== frames || s.width * 9 !== s.height * 16)
    throw Error('Expected a 16:9, 24 fps movie of ' + frames + ' frames at ' + path);
}
for (const id of ids) probe(movie(id), 144);
mkdirSync(dirname(output), { recursive: true });
const temp = mkdtempSync(join(dirname(output), '.gust-'));
const ffmpeg = (args) =>
  execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-nostdin', '-v', 'error', '-xerror', '-y', ...args], {
    cwd: temp,
    stdio: 'inherit',
  });
const palette = { paper: '#f4f1e8', ink: '#162429', red: '#b83923', muted: '#455155' };
const pad = (n) => String(n).padStart(2, '0');
function mat({ page, count, labels, note, palette: c }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = c.paper;
  ctx.fillRect(0, 0, 1920, 1080);
  const roman = 'Georgia,"Times New Roman","Liberation Serif",serif';
  const sans = 'Arial,"Liberation Sans",sans-serif';
  const mono = '"Liberation Mono",Consolas,monospace';
  function line(x, y, w, h, color = c.ink) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function type(text, x, y, font, color = c.ink, align = 'left', space = 0, max = 1760) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.letterSpacing = space + 'px';
    if (ctx.measureText(text).width > max) throw Error('Long line in the reel: ' + text);
    ctx.fillText(text, x, y);
  }
  type('REZICS', 60, 56, '900 33px ' + sans, c.ink, 'left', -1.9);
  type('ART DIRECTION', 216, 54, 'bold 23px ' + mono, c.red, 'left', 2);
  type('One gust, 21 directions', 58, 145, 'bold 79px ' + roman, c.ink, 'left', -2.9);
  type('STUDY', 1853, 54, 'bold 22px ' + mono, c.muted, 'right', 1.8);
  type(page + ' / ' + count, 1853, 131, 'bold 52px ' + mono, c.ink, 'right');
  for (let n = 0; n < Number(count); n++)
    line(1622 + n * 34, 155, 26, 5, n === Number(page) - 1 ? c.red : '#bec3b9');
  const label = (j, x, y, large) => {
    const { name, number } = labels[j];
    type(number, x, y - (large ? 6 : 2), 'bold ' + (large ? 31 : 25) + 'px ' + mono, c.red);
    type(
      name,
      x + (large ? 68 : 58),
      y,
      'bold ' + (large ? 54 : 35) + 'px ' + roman,
      c.ink,
      'left',
      large ? -1.5 : -0.7,
      large ? 1100 : 515,
    );
  };
  label(0, 60, 949, true);
  label(1, 1276, 934, false);
  label(2, 1276, 1005, false);
  type(note, 62, 1008, '31px ' + sans, c.muted, 'left', 0, 1180);
  line(1276, 962, 576, 1, '#bdc0b7');
  return canvas.toDataURL().split(',')[1];
}
try {
  const browser = await launch();
  try {
    const page = await offline(browser);
    for (const [n, [, note, ...keys]] of chapters.entries()) {
      const labels = keys.map((id) => {
        const { name, number } = pack(id);
        return { name, number };
      });
      const data = await page.evaluate(mat, {
        page: pad(n + 1),
        count: pad(chapters.length),
        labels,
        note,
        palette,
      });
      writeFileSync(join(temp, 'card-' + n + '.png'), Buffer.from(data, 'base64'));
    }
    page.clean();
  } finally {
    await browser.close();
  }
  const metadata = [';FFMETADATA1', 'title=One gust, 21 directions', 'artist=REZICS Art Direction'];
  const list = [];
  for (const [n, [title, , ...keys]] of chapters.entries()) {
    const layers = ['[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[stock]'];
    const regions = [
      [1184, 666, 60, 196],
      [576, 324, 1276, 196],
      [576, 324, 1276, 538],
    ];
    for (const [i, [w, h, x, y]] of regions.entries()) {
      const flags = keys[i] === 'pixel' ? 'neighbor' : 'lanczos';
      layers.push(
        '[' + (i + 1) + ':v]setpts=PTS-STARTPTS,scale=' + w + ':' + h + ':flags=' + flags + '[s' + i + ']',
      );
      layers.push(
        '[' + (i ? 'p' + (i - 1) : 'stock') + '][s' + i + ']overlay=' + x + ':' + y + ':shortest=1[p' + i + ']',
      );
    }
    const segment = 'part-' + n + '.mp4';
    ffmpeg([
      '-loop',
      '1',
      '-framerate',
      '24',
      '-i',
      'card-' + n + '.png',
      ...keys.flatMap((k) => ['-threads', '2', '-i', movie(k)]),
      '-filter_complex_threads',
      '3',
      '-filter_complex',
      layers.join(';'),
      '-map',
      '[p2]',
      '-frames:v',
      '144',
      '-an',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      '15',
      '-preset',
      'fast',
      '-threads',
      '4',
      '-color_primaries',
      'bt709',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      segment,
    ]);
    probe(join(temp, segment), 144);
    metadata.push('[CHAPTER]', 'TIMEBASE=1/24', 'START=' + 144 * n, 'END=' + 144 * (n + 1), 'title=' + title);
    list.push("file '" + segment + "'");
    console.log(pad(n + 1), title);
  }
  writeFileSync(join(temp, 'sections.txt'), metadata.join('\n') + '\n');
  writeFileSync(join(temp, 'films.txt'), list.join('\n') + '\n');
  ffmpeg([
    '-f',
    'concat',
    '-safe',
    '1',
    '-i',
    'films.txt',
    '-i',
    'sections.txt',
    '-map',
    '0:v',
    '-map_metadata',
    '1',
    '-map_chapters',
    '1',
    '-c',
    'copy',
    '-movflags',
    '+faststart',
    'reel.mp4',
  ]);
  probe(join(temp, 'reel.mp4'), chapters.length * 144);
  renameSync(join(temp, 'reel.mp4'), output);
  console.log(output);
} finally {
  rmSync(temp, { force: true, recursive: true });
}

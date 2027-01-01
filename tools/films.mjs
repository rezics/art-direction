// SPDX-License-Identifier: AGPL-3.0-only
// Collect already rendered pictures for editors. Keep a frame index beside the original encodes.
import { execFileSync } from 'node:child_process';
import { constants, copyFileSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { root, version, packs, sourceURL } from './catalog.mjs';
import { launch } from './capture.mjs';
import { study } from './frames.mjs';
import '../gallery/catalogue.js';

const { values } = parseArgs({
  options: { set: { type: 'string' }, input: { type: 'string' }, output: { type: 'string' } },
});
if (!['wind', 'studies'].includes(values.set)) throw Error('Select --set wind or --set studies');
const wind = values.set === 'wind';
const src = resolve(values.input || join(root, 'out', values.set));
const dest = resolve(values.output || join(root, 'out', 'films'));
if (globalThis.ArtLibrary.version !== version) throw Error('Rebuild the catalogue for this release.');
const edition = globalThis.ArtLibrary.index;
if (edition.length !== packs.length || new Set(edition.map((p) => p.id)).size !== packs.length)
  throw Error('Incomplete film catalogue.');
const title = wind ? 'Wind studies' : 'Motion studies';
const name = values.set + '-' + (wind ? edition.length : edition.reduce((n, p) => n + p.clips.length, 0));
const suffix = wind ? '-wind.mp4' : '.mp4';
const guide = [
  '# ' + title + ' · REZICS Art Direction v' + version,
  '',
  'Each film is a silent 1920 × 1080 H.264 movie at 24 fps. Frame numbers start at zero. The index gives the first frame, duration and selected still for each chapter. Use the named medium and clip IDs with the study exporter. The films can be viewed independently.',
  '',
  '[Editable sources](' + sourceURL + '/tree/v' + version + ') · [AGPL-3.0-only](LICENSE)',
  '',
  '| Film | Chapter | Start frame | Length | Still frame |',
  '| --- | --- | ---: | ---: | ---: |',
];
const index = [];
let browser;
mkdirSync(dest, { recursive: true });
const scratch = mkdtempSync(join(dest, '.collection-'));
try {
  const dir = join(scratch, name);
  mkdirSync(dir);
  for (const p of edition) {
    if (!packs.some((pack) => p.id === pack.id && p.number === pack.number))
      throw Error('Unknown direction ' + p.id);
    const file = p.id + suffix;
    let first = 0;
    let clips = p.clips;
    if (wind) {
      // A single study is a standalone browser script. Read its metadata from the same isolated page as the renderer.
      clips = await transfer(p.id);
    }
    const chapters = clips.map(({ id, title, frames, hero, events }) => {
      const data = { id, title, first, frames, still: first + hero, cues: events.map((n) => n + first) };
      guide.push(
        '| [' +
          p.number +
          ' ' +
          p.name +
          '](' +
          file +
          ') | ' +
          title.replaceAll('|', '\\|') +
          ' | ' +
          first +
          ' | ' +
          frames +
          ' | ' +
          data.still +
          ' |',
      );
      first += frames;
      return data;
    });
    const input = join(src, file);
    const { streams } = JSON.parse(
      execFileSync(process.env.FFPROBE_PATH || 'ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', input], {
        encoding: 'utf8',
      }),
    );
    const [video] = streams;
    if (
      streams.length !== 1 ||
      video.codec_name !== 'h264' ||
      video.width !== 1920 ||
      video.height !== 1080 ||
      video.avg_frame_rate !== '24/1' ||
      Number(video.nb_frames) !== first
    )
      throw Error('Expected a silent H.264 film with ' + first + ' frames at 1080p24 in ' + file);
    copyFileSync(input, join(dir, file), constants.COPYFILE_FICLONE);
    index.push({ id: p.id, file, direction: p.name, frames: first, chapters });
  }
  copyFileSync(join(root, 'LICENSE'), join(dir, 'LICENSE'));
  writeFileSync(join(dir, 'README.md'), guide.join('\n') + '\n');
  writeFileSync(join(dir, 'index.json'), JSON.stringify({ version, fps: 24, films: index }, null, 2) + '\n');
  const archive = name + '.zip';
  execFileSync('zip', ['-X', '-q', '-0', '-r', archive, name], { cwd: scratch });
  execFileSync('unzip', ['-tqq', archive], { cwd: scratch });
  renameSync(join(scratch, archive), join(dest, archive));
  console.log(
    join(dest, archive),
    index.length,
    'films',
    index.reduce((n, k) => n + k.frames, 0),
    'frames',
  );
} finally {
  await browser?.close();
  rmSync(scratch, { recursive: true, force: true });
}
async function transfer(id) {
  browser ??= await launch();
  const { page, data } = await study(
    browser,
    packs.find((p) => p.id === id),
    { wind: true },
  );
  page.clean();
  await page.close();
  return data.clips;
}

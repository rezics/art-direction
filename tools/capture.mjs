// SPDX-License-Identifier: AGPL-3.0-only
import { chromium } from 'playwright-core';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { root } from './catalog.mjs';

export { root };
export const brushes = {
  pixel: 'rezics-pixel-art',
  paper: 'rezics-cut-paper',
  cel: 'rezics-cel-animation',
  riso: 'rezics-risograph',
};
export const motions = ['kitten', 'pinball', 'coast'];
export function launch() {
  const executablePath =
    process.env.CHROME_PATH ||
    [
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ].find((p) => existsSync(p));
  return chromium.launch({ executablePath });
}
export async function stage(browser, keys = motions) {
  const page = await browser.newPage({ offline: true });
  for (const [id, folder] of Object.entries(brushes)) {
    await page.addScriptTag({ path: resolve(root, 'skills', folder, 'assets', id + '.js') });
  }
  for (const id of ['drawing', ...keys]) await page.addScriptTag({ path: resolve(root, 'studio', id + '.js') });
  return page;
}
export function encoder(file, fps, quality = 14) {
  const child = spawn(
    process.env.FFMPEG_PATH || 'ffmpeg',
    [
      '-hide_banner',
      '-v',
      'error',
      '-y',
      '-framerate',
      String(fps),
      '-f',
      'image2pipe',
      '-vcodec',
      'png',
      '-i',
      'pipe:0',
      '-an',
      '-vf',
      'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-threads',
      '4',
      '-c:v',
      'libx264',
      '-crf',
      String(quality),
      '-preset',
      'fast',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-color_primaries',
      'bt709',
      '-movflags',
      '+faststart',
      file,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  );
  let failed;
  child.stdin.on('error', (e) => {
    failed ??= e;
  });
  const closed = once(child, 'close').catch((error) => {
    failed = error;
    return [-1];
  });
  return {
    async push(png) {
      if (failed) throw failed;
      if (!child.stdin.writable) throw Error('FFmpeg stopped before the last frame of ' + file);
      await new Promise((accept, reject) =>
        child.stdin.write(png, (error) => (error ? reject(failed || error) : accept())),
      );
    },
    async finish() {
      child.stdin.end();
      const [code] = await closed;
      if (failed || code !== 0) throw failed || Error('FFmpeg failed on ' + file);
    },
    cancel() {
      child.stdin.destroy();
      child.kill();
    },
  };
}
export async function init(page, width, style = 'all', titles = true) {
  return page.evaluate(
    ({ w, key, titles }) => {
      const h = (w * 9) / 16;
      const { create, styles, scenes, fps } = window.RezicsStage;
      const main = document.createElement('canvas');
      main.width = w;
      main.height = h;
      const g = main.getContext('2d');
      const selected = key === 'all' ? Object.keys(styles) : [key];
      const mult = selected.length > 1;
      const targets = selected.map((id) => {
        let film = main;
        if (mult) {
          film = document.createElement('canvas');
          film.width = w / 2;
          film.height = h / 2;
        }
        return create(film, id);
      });
      function render(scene, frame) {
        for (const [i, d] of targets.entries()) {
          d.paint(scene, frame);
          if (!mult) continue;
          const x = ((i % 2) * w) / 2,
            y = (Math.floor(i / 2) * h) / 2;
          g.drawImage(d.canvas, x, y);
          if (titles) {
            g.save();
            g.translate(x, y);
            g.scale(w / 1920, w / 1920);
            const label = styles[d.style];
            g.font = 'bold 21px Arial,sans-serif';
            g.textBaseline = 'middle';
            const width = g.measureText(label.name).width + 90;
            g.fillStyle = '#fff7e5';
            g.fillRect(16, 16, width, 38);
            g.fillStyle = '#b23527';
            g.fillText(label.id, 28, 36);
            g.fillStyle = '#192936';
            g.fillText(label.name, 69, 36);
            g.restore();
          }
        }
        if (mult) {
          g.fillStyle = '#fff7e5';
          g.fillRect(w / 2 - 1, 0, 2, h);
          g.fillRect(0, h / 2 - 1, w, 2);
        }
      }
      window.proof = (scene, frame, type = 'png') => {
        render(scene, frame);
        return main.toDataURL('image/' + type, 0.94).split(',')[1];
      };
      return {
        fps,
        scenes: Object.fromEntries(
          Object.entries(scenes).map(([k, s]) => [
            k,
            { name: s.name, frames: s.frames, events: s.events, hero: s.hero },
          ]),
        ),
      };
    },
    { w: width, key: style, titles },
  );
}
export async function proof(page, key, frame, type = 'png') {
  const b64 = await page.evaluate((args) => window.proof(...args), [key, frame, type]);
  return Buffer.from(b64, 'base64');
}

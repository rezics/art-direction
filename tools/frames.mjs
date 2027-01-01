// SPDX-License-Identifier: AGPL-3.0-only
import { join } from 'node:path';
import { strict as assert } from 'node:assert';

export async function offline(browser, options = {}) {
  const page = await browser.newPage({ offline: true, reducedMotion: 'reduce', ...options });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.stack || err.message));
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push('Unexpected network request ' + r.url());
  });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.clean = () => assert.deepEqual(errors, [], 'Browser errors\n' + errors.join('\n'));
  return page;
}

export async function study(browser, entry, { test = false, wind = false, shot = false } = {}) {
  const page = await offline(browser);
  await page.addScriptTag({ path: entry.js });
  if (test) {
    await page.addScriptTag({ path: join(entry.base, 'assets', 'verify.js') });
    await page.evaluate(() => window.verifyBrush());
  }
  // The transfer is built without access to other shots.
  await page.addScriptTag({ path: wind || shot ? entry.transfer : entry.studies });
  page.clean();
  const data = await page.evaluate(
    ({ id, name, number, api, wind, shot }) => {
      if (shot) {
        const scene = window.RezicsTransfer;
        const valid = (n) => Number.isSafeInteger(n) && n >= 0 && n < scene.frames;
        if (
          typeof scene?.title !== 'string' ||
          !scene.title.trim() ||
          typeof scene.paint !== 'function' ||
          !Number.isSafeInteger(scene.frames) ||
          !valid(scene.hero) ||
          (scene.events !== undefined && (!Array.isArray(scene.events) || !scene.events.every(valid)))
        )
          throw Error('Check the title, paint function, frames, hero and cues in scene.js');
      }
      const study =
        wind || shot
          ? { id, name, number, controls: [], clips: [{ ...window.RezicsTransfer, id: shot ? 'shot' : 'wind' }] }
          : window.RezicsStudy;
      if (!window[api]) throw Error('No browser export ' + api);
      const defaults = Object.fromEntries(study.controls.map((c) => [c.id, c.value]));
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      window.drawStudy = (i, n, w, bad = false, params = {}) => {
        const clip = study.clips[i];
        if (canvas.width !== w) {
          canvas.width = w;
          canvas.height = (w * 9) / 16;
        }
        ctx.save();
        try {
          ctx.setTransform(w / 960, 0, 0, w / 960, 0, 0);
          ctx.clearRect(0, 0, 960, 540);
          ctx.beginPath();
          clip.paint(ctx, n, { ...defaults, ...params }, bad);
        } finally {
          ctx.restore();
        }
        return canvas;
      };
      return { ...study, clips: study.clips.map(({ paint: _paint, ...clip }) => clip) };
    },
    { id: entry.id, name: entry.name, number: entry.number, api: entry.global, wind, shot },
  );
  return { page, data };
}
export async function picture(page, i, n, w, ext = 'png', bad = false, params = {}) {
  const encoded = await page.evaluate(
    ({ i, n, w, ext, bad, params }) =>
      window
        .drawStudy(i, n, w, bad, params)
        .toDataURL('image/' + ext, 0.93)
        .split(',')[1],
    { i, n, w, ext, bad, params },
  );
  return Buffer.from(encoded, 'base64');
}

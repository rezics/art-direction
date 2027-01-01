// SPDX-License-Identifier: AGPL-3.0-only
// Exercise a project after the author has changed both the drawing and the brush.
import { strict as assert } from 'node:assert';
import { appendFileSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { root } from './catalog.mjs';
import { createShot, project } from './new-shot.mjs';
import { offline, picture, study } from './frames.mjs';

export async function shotCheck(browser) {
  const temp = join(root, '.temp');
  mkdirSync(temp, { recursive: true });
  const work = mkdtempSync(join(temp, 'take-'));
  try {
    const dir = createShot('pixel', join(work, 'A new subject'));
    const files = project(dir);
    const scene = readFileSync(files.transfer, 'utf8');
    assert.throws(() => createShot('cel', dir), /Already exists/);
    assert.equal(readFileSync(files.transfer, 'utf8'), scene);
    const page = await offline(browser, { viewport: { width: 320, height: 640 } });
    const open = () => page.goto(pathToFileURL(join(dir, 'index.html')).href);
    await open();
    assert.equal(await page.locator('#seek').getAttribute('max'), '143');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    page.clean();
    appendFileSync(files.js, "\nglobalThis.localInk = '#1a2630';\n");
    writeFileSync(
      files.transfer,
      `globalThis.RezicsTransfer = {
      title: 'Five dots', frames: 24, hero: 0, events: [0, 12],
      paint(ctx, n) {
        const dots = RezicsPixel.create(160,90);
        dots.rect(0,0,160,90,'#f4f1e8');
        for (let i=0;i<5;i++) dots.oval(17+n+i*24,48,6,6,globalThis.localInk);
        dots.present(ctx,0,0,960,540);
      }
    };`,
    );
    await page.reload();
    assert.equal(await page.locator('#title').textContent(), 'Five dots');
    await page.click('#prev');
    assert.equal(await page.locator('#seek').inputValue(), '23');
    await page.click('#events button:last-child');
    assert.equal(await page.locator('#seek').inputValue(), '12');
    const proof = await page.evaluate(() => document.querySelector('canvas').toDataURL().split(',')[1]);
    const result = await study(browser, project(dir), { shot: true });
    assert.equal(result.data.clips[0].frames, 24);
    const exported = await picture(result.page, 0, 12, 1920);
    assert.ok(exported.equals(Buffer.from(proof, 'base64')), 'The preview and exported frame differ');
    assert.ok(!exported.equals(await picture(result.page, 0, 11, 1920)), 'The edit failed to move');
    result.page.clean();
    await result.page.close();
    page.clean();
    await page.close();
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

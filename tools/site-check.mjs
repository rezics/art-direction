// SPDX-License-Identifier: AGPL-3.0-only
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { root, packs, version } from './catalog.mjs';
import { offline } from './frames.mjs';

export async function siteCheck(browser) {
  const page = await offline(browser, { reducedMotion: 'no-preference' });
  const entry = pathToFileURL(join(root, 'index.html')).href;
  await page.goto(entry);
  await page.waitForFunction(
    () => document.images.length && Array.from(document.images).every((i) => i.complete && i.naturalWidth),
  );
  assert.equal(await page.locator('#plates article').count(), packs.length);
  assert.equal(await page.locator('#edition').textContent(), 'v' + version);
  assert.ok(
    (await page.locator('#starters').getAttribute('href')).endsWith('/v' + version + '/editable-shots.zip'),
  );
  assert.ok(
    (await page.locator('#toolkit').getAttribute('href')).endsWith('rezics-art-direction-' + version + '.tgz'),
  );
  for (const width of [320, 426, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(await page.locator('a[href="#install"]:visible').count(), 1);
  }
  const poster = page.locator('a.work').first();
  await poster.hover();
  await page.locator('.image canvas').waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.image canvas').count(), 0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('link', { name: 'Choose', exact: true }).click();
  await page.selectOption('[name=motion]', 'action');
  const pair = await page.locator('#pair').getAttribute('href');
  assert.match(pair, /^compare\.html#wind\?pair=[a-z]+,[a-z]+&frame=60$/);
  for (const width of [320, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
  await page.locator('#pair').click();
  const boards = page.locator('#stage canvas');
  await boards.nth(1).waitFor();
  assert.equal(await boards.count(), 2);
  assert.equal(await page.locator('#seek').inputValue(), '60');
  await page.locator('#right').selectOption({ index: packs.length - 1 });
  await page.waitForFunction(
    () =>
      document.querySelectorAll('#stage canvas').length === 2 &&
      document.getElementById('stage').getAttribute('aria-busy') !== 'true',
  );
  await page.locator('#next').click();
  assert.equal(await page.locator('#seek').inputValue(), '61');
  await page.goto(entry);
  await page.getByRole('link', { name: 'Models', exact: true }).click();
  for (const name of ['Painted wood', 'Embroidered patch', 'Axonometric miniature']) {
    const card = page.getByRole('button', { name, exact: true });
    await card.click();
    await page.locator('#models [aria-pressed="true"][aria-label="' + name + '"]').waitFor();
    await page.waitForFunction(() => {
      const v = document.querySelector('video');
      return !v.error && v.readyState >= 2 && v.videoWidth === 1280 && v.duration === 5;
    });
    const cue = page.locator('#cues button').nth(2);
    const frame = Number(await cue.getAttribute('value'));
    await cue.click();
    await page.waitForFunction((n) => {
      const v = document.querySelector('video');
      return !v.seeking && Math.floor(v.currentTime * 24) + 1 === n;
    }, frame);
    await page.click('#back');
    assert.equal(await page.locator('#frame').inputValue(), String(frame - 1));
    await page.click('#play');
    await page.waitForFunction((n) => Number(document.querySelector('#frame').value) > n + 2, frame);
    await page.click('#play');
    assert.match(await page.locator('#project').getAttribute('href'), /-scene\.zip$/);
    for (const width of [320, 1366]) {
      await page.setViewportSize({ width, height: 800 });
      assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    }
  }
  await page.getByRole('link', { name: 'Prints', exact: true }).click();
  assert.equal(await page.locator('#right option').count(), 12);
  await page.click('#play');
  await page.waitForFunction(() => Number(document.getElementById('seek').value) > 3);
  await page.click('#play');
  await page.click('#swap');
  await page.getByRole('button', { name: 'Show Normals on the right' }).click();
  assert.equal(await page.locator('#right').inputValue(), '7');
  await page.locator('#split').focus();
  await page.keyboard.press('Home');
  assert.equal(await page.locator('#split').inputValue(), '0');
  for (const width of [320, 560, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
  await page.click('#finch');
  await page.locator('#timeline').waitFor({ state: 'hidden' });
  assert.match(await page.locator('#archive').getAttribute('href'), /finch-prints\.zip$/);
  await page.click('#crane');
  await page.locator('#seek').waitFor();
  // A seek before pressing Play must load the right frame, including after changing shots.
  await page.locator('#seek').evaluate((el) => {
    el.value = '25';
    el.dispatchEvent(new Event('input'));
  });
  await page.waitForFunction(() => {
    const v = document.querySelector('video');
    return v.readyState >= 2 && !v.seeking && Math.floor(v.currentTime * 24) === 24;
  });
  assert.ok(await page.locator('#problem').isHidden());
  page.clean();
  await page.close();
}

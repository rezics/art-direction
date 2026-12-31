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
  page.clean();
  await page.close();
}

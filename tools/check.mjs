// SPDX-License-Identifier: AGPL-3.0-only
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { siteCheck } from './site-check.mjs';
import { shotCheck } from './shot-check.mjs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { launch, stage, init, proof } from './capture.mjs';
import { offline, study } from './frames.mjs';
import { pack, packs, root, folderNames, has, catalogue } from './catalog.mjs';

const { values: args } = parseArgs({
  options: { only: { type: 'string' }, deep: { type: 'boolean' }, author: { type: 'boolean' } },
});
const selection = args.only ? [pack(args.only)] : packs;
const content = (path) => readFileSync(path, 'utf8');
function fileChecks(folder) {
  const base = join(root, 'skills', folder);
  assert.equal(content(join(base, 'LICENSE')), content(join(root, 'LICENSE')), folder + ' license');
  const source = content(join(base, 'SKILL.md'));
  assert.ok(
    source.startsWith('---\n') &&
      source.includes('\nname: ' + folder + '\n') &&
      source.includes('\ndescription: '),
    folder + ' front matter',
  );
  assert.ok(!source.includes('[TODO:'), folder + ' draft');
  assert.ok(content(join(base, 'agents/openai.yaml')).includes('$' + folder), folder + ' invocation');
  for (const [, url] of source.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^https?:|^#/.test(url)) continue;
    const path = decodeURIComponent(url.split('#')[0]);
    assert.ok(existsSync(join(base, path)), folder + ' has a broken reference to ' + path);
  }
}
function checkData(p, data, wind) {
  assert.equal(data.id, p.id);
  assert.equal(data.number, p.number);
  assert.ok(wind || data.blurb?.trim());
  assert.equal(data.clips.length, wind ? 1 : 3);
  assert.ok(wind || data.controls.length >= 3, 'Give the artist at least three things to try.');
  assert.equal(new Set(data.controls.map((c) => c.id)).size, data.controls.length);
  assert.equal(new Set(data.clips.map((c) => c.id)).size, data.clips.length);
  for (const c of data.controls) {
    assert.ok(
      c.label &&
        c.id &&
        [c.min, c.max, c.step, c.value].every(Number.isFinite) &&
        c.min <= c.value &&
        c.value <= c.max &&
        c.max > c.min &&
        c.step > 0,
      'Invalid control ' + c.id,
    );
  }
  for (const c of data.clips) {
    assert.match(c.id, /^[a-z0-9-]+$/);
    assert.ok(c.title && c.events?.length);
    assert.ok(wind ? c.frames === 144 : c.frames >= 72 && c.frames <= 192);
    assert.ok(
      [c.hero, ...c.events].every((f) => Number.isInteger(f) && f >= 0 && f < c.frames),
      'Invalid frame in ' + c.id,
    );
    if (!wind) assert.ok(c.note && c.fault && c.fix && c.fault !== c.fix, 'Missing direction for ' + c.id);
  }
}
// Compare decoded pixels. A valid seek must survive painting another frame
// and a resolution change. Every counterexample must visibly change the hero.
function inspect({ i, data, deep, wind }) {
  const clip = data.clips[i];
  const pixels = (n, w = 480, bad = false, params = {}) => {
    const c = window.drawStudy(i, n, w, bad, params);
    return c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  };
  const difference = (a, b) => {
    let total = 0;
    for (let j = 0; j < a.length; j++) if (a[j] !== b[j]) total++;
    return total;
  };
  const hero = pixels(clip.hero);
  let transparent = 0;
  for (let j = 3; j < hero.length; j += 4) if (hero[j] !== 255) transparent++;
  if (transparent > hero.length * 0.001) throw Error(clip.id + ' contains ' + transparent + ' unpainted pixels');
  const frames = deep ? Array.from({ length: clip.frames }, (_, n) => n) : [0, ...clip.events, clip.frames - 1];
  let changed = 0;
  for (const n of frames) {
    const drawn = pixels(n);
    changed = Math.max(changed, difference(drawn, hero));
    if (deep && !wind) pixels(n, 480, true);
  }
  if (changed < 200) throw Error(clip.id + ' appears static');
  const counter = wind ? null : difference(hero, pixels(clip.hero, 480, true));
  if (counter != null && counter < 30) throw Error(clip.id + ' has no visible counterexample at its hero');
  if (deep) {
    pixels(clip.hero, 1920);
    for (const limit of ['min', 'max']) {
      const params = Object.fromEntries(data.controls.map((c) => [c.id, c[limit]]));
      for (const n of [0, ...clip.events, clip.hero, clip.frames - 1]) pixels(n, 960, false, params);
    }
  }
  pixels(clip.frames - 1, 960);
  const mismatch = difference(hero, pixels(clip.hero));
  if (mismatch) throw Error(clip.id + ' changed on seek by ' + mismatch + ' channels');
  return { samples: frames.length, changed, counter };
}
async function labChecks(browser, p) {
  const page = await offline(browser, { viewport: { width: 1366, height: 768 } });
  await page.goto(pathToFileURL(join(p.base, 'playground.html')).href);
  page.clean();
  assert.equal(await page.locator('#clips button').count(), 3);
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [320, 670],
  ]) {
    await page.setViewportSize({ width, height });
    assert.equal(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      true,
      p.id + ' overflows at ' + width,
    );
  }
  await page.keyboard.press('ArrowRight');
  assert.equal(
    await page.evaluate(() => document.getElementById('seek').valueAsNumber),
    await page.evaluate(() => (window.RezicsStudy.clips[0].hero + 1) % window.RezicsStudy.clips[0].frames),
  );
  await page.locator('#clips button').nth(2).click();
  await page.locator('#compare').click();
  assert.ok(await page.locator('#mistake').isVisible());
  await page.locator('#wipe').focus();
  await page.keyboard.press('End');
  assert.equal(await page.locator('#wipe').inputValue(), '100');
  const knob = page.locator('#controls input').first();
  const value = await knob.inputValue();
  await knob.focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('End');
  await page.locator('#reset').click();
  assert.equal(await knob.inputValue(), value);
  await page.locator('#compare').click();
  await page.locator('#play').click();
  await page.waitForFunction(
    () => document.getElementById('seek').valueAsNumber !== window.RezicsStudy.clips[2].hero,
  );
  await page.locator('#play').click();
  page.clean();
  await page.close();
}
async function commonChecks(browser) {
  const page = await stage(browser);
  const { scenes } = await init(page, 960);
  for (const [key, scene] of Object.entries(scenes)) {
    const hero = await proof(page, key, scene.hero);
    const zero = await proof(page, key, 0);
    assert.ok(!hero.equals(zero), key + ' never moves');
    assert.ok(hero.equals(await proof(page, key, scene.hero + scene.frames)), key + ' changes on a loop');
    assert.ok(zero.equals(await proof(page, key, -scene.frames)), key + ' changes on rewind');
  }
  await page.close();
}
if (!args.only && has('0.2.0')) {
  const { profiles } = await import('../skills/rezics-art-director/scripts/profiles.mjs');
  assert.deepEqual(
    profiles.map((p) => p.id + '/' + p.slug).sort(),
    catalogue.map((p) => p.id + '/' + p.slug).sort(),
  );
}
for (const folder of args.only ? selection.map((p) => p.folder) : folderNames) fileChecks(folder);
const browser = await launch();
let inspected = 0;
try {
  if (!args.only) {
    await commonChecks(browser);
    await siteCheck(browser);
    await shotCheck(browser);
  }
  for (const entry of selection) {
    for (const wind of args.author ? [false] : [false, true]) {
      const { page, data } = await study(browser, entry, { test: !wind, wind });
      checkData(entry, data, wind);
      for (const [i, c] of data.clips.entries()) {
        const result = await page.evaluate(inspect, { i, data, wind, deep: args.deep });
        inspected += result.samples;
        console.log(entry.id, c.id, result.samples + ' seeks');
      }
      page.clean();
      await page.close();
    }
    await labChecks(browser, entry);
  }
  console.log('Checked', selection.length, 'directions and', inspected, 'frame samples');
} finally {
  await browser.close();
}

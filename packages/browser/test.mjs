// SPDX-License-Identifier: AGPL-3.0-only
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { catalogue, number, root, version } from '../../tools/catalog.mjs';
import { launch } from '../../tools/capture.mjs';
import { build } from './build.mjs';

const read = (path) => readFileSync(path, 'utf8');
const prefix = '/nested/library/';
const script = new URL('./test.ts', import.meta.url);

function checkTypes(cwd, path, exports) {
  const keys = Object.fromEntries(
    Object.entries(exports).map(([id, names]) => [id, Object.fromEntries(names.map((name) => [name, true]))]),
  );
  writeFileSync(
    join(cwd, 'test.ts'),
    read(script) +
      `\nconst methods = ${JSON.stringify(keys, null, 2)} satisfies { [K in DirectionId]: Record<keyof Brush<K>, true> };\n`,
  );
  execFileSync(
    process.execPath,
    [
      resolve(path),
      '--strict',
      '--noEmit',
      '--target',
      'ES2022',
      '--lib',
      'ES2022,DOM',
      '--module',
      'NodeNext',
      'test.ts',
    ],
    { cwd, stdio: 'inherit' },
  );
}

async function checkPage(page, base, entries) {
  const errors = [],
    requests = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => requests.push(request.url().slice(base.length)));
  await page.route('**/*', (route) => {
    if (route.request().url().startsWith(base)) return route.continue();
    errors.push(route.request().url());
    return route.abort();
  });
  await page.goto(base);
  const names = [...entries.map((e) => e.global), 'RezicsStudy', 'RezicsTransfer'];
  const ids = await page.evaluate(async (names) => {
    for (const name of names) Object.defineProperty(window, name, { value: 'reserved' });
    window.sdk = await import('./nested/library/index.js');
    return window.sdk.directions.map((d) => d.id);
  }, names);
  assert.deepEqual(
    ids,
    entries.map((e) => e.id),
  );
  assert.deepEqual(
    requests.filter((p) => p.endsWith('.js')),
    [prefix + 'index.js', prefix + 'catalogue.js'],
  );

  // An invalid lookup may never become a request, including an object key.
  const result = await page.evaluate(async () => {
    const bad = await Promise.allSettled([
      window.sdk.loadBrush('constructor'),
      window.sdk.loadStudies(''),
      window.sdk.loadWind('../paper'),
    ]);
    const [pixel, other] = await Promise.all([window.sdk.loadBrush('pixel'), window.sdk.loadBrush('pixel')]);
    const grid = pixel.create(8, 4);
    grid.stamp(pixel.sprite(['##']), 1, 1, { '#': '#ae2711' });
    const canvas = document.createElement('canvas');
    canvas.width = 80;
    canvas.height = 40;
    const ctx = canvas.getContext('2d');
    grid.present(ctx);
    return [
      bad.every((x) => x.reason instanceof RangeError),
      pixel === other,
      ...ctx.getImageData(15, 15, 1, 1).data,
    ];
  });
  assert.deepEqual(result, [true, true, 174, 39, 17, 255]);
  assert.deepEqual(requests.filter((p) => p.endsWith('.js')).slice(2), [prefix + 'pixel/brush.js']);

  const observed = await page.evaluate(async () => {
    const wind = await window.sdk.loadWind('paper');
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 270;
    return [wind.id, wind.render(canvas, -1), wind.frames];
  });
  assert.deepEqual(observed, ['wind', 143, 144]);
  assert.deepEqual(requests.filter((p) => p.endsWith('.js')).slice(3), [
    prefix + 'paper/wind.js',
    prefix + 'paper/brush.js',
  ]);

  const methods = {};
  for (const id of ids) {
    methods[id] = await page.evaluate(async (id) => {
      const [brush, study, wind] = await Promise.all([
        window.sdk.loadBrush(id),
        window.sdk.loadStudies(id),
        window.sdk.loadWind(id),
      ]);
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 270;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (study.id !== id || study.clips.length !== 3 || !study.controls.length || !wind.title) {
        throw Error('Invalid film metadata for ' + id);
      }
      for (const clip of [...study.clips, wind]) {
        const title = id + '/' + clip.id;
        if (clip.render(canvas) !== clip.hero) throw Error('Wrong hero for ' + title);
        const hero = canvas.toDataURL();
        const pixels = new Uint32Array(ctx.getImageData(0, 0, canvas.width, canvas.height).data.buffer);
        if (!pixels.some((p) => p !== pixels[0])) throw Error('Empty frame in ' + title);
        if (clip !== wind) {
          clip.render(canvas, clip.hero, { fault: true });
          if (canvas.toDataURL() === hero) throw Error('Missing fault for ' + title);
        }
        ctx.globalAlpha = 0;
        ctx.clip(new Path2D());
        clip.render(canvas, clip.hero - clip.frames);
        if (canvas.toDataURL() !== hero) throw Error('Seeking changed ' + title);
      }
      return Object.keys(brush);
    }, id);
  }

  const validation = await page.evaluate(async () => {
    const {
      clips: [clip],
    } = await window.sdk.loadStudies('pixel');
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 270;
    clip.render(canvas);
    const before = canvas.toDataURL();
    clip.render(canvas, clip.hero, { params: { light: 0 } });
    const after = canvas.toDataURL();
    const invalid = [
      () => clip.render(canvas, 0.25),
      () => clip.render(canvas, 0, { params: { light: 101 } }),
      () => clip.render(canvas, 0, { params: { unknown: 0 } }),
      () => clip.render(canvas, 0, { fault: 1 }),
      () => clip.render(document.createElement('canvas')),
    ];
    const failures = invalid.map((call) => {
      try {
        call();
      } catch (error) {
        return error.name;
      }
    });
    return [before !== after, canvas.toDataURL() === after, ...failures];
  });
  assert.deepEqual(validation, [true, true, 'RangeError', 'RangeError', 'RangeError', 'TypeError', 'RangeError']);
  assert.equal(requests.filter((p) => p.endsWith('.js')).length, 2 + ids.length * 3);
  assert.deepEqual(errors, []);
  return methods;
}

export async function check(entries = catalogue, tsc) {
  const scratch = join(root, '.temp/sdk');
  mkdirSync(scratch, { recursive: true });
  const cwd = mkdtempSync(join(scratch, 'test-'));
  let browser, server;
  try {
    const tarball = build(cwd, entries);
    writeFileSync(join(cwd, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
    execFileSync('npm', ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', tarball], { cwd });
    const installed = join(cwd, 'node_modules/@rezics/art-direction');
    const manifest = JSON.parse(read(join(installed, 'package.json')));
    assert.equal(manifest.version, version);
    assert.equal(manifest.license, 'AGPL-3.0-only');
    assert.equal(manifest.dependencies, undefined);
    assert.equal(read(join(installed, 'LICENSE')), read(join(root, 'LICENSE')));
    server = createServer((request, response) => {
      if (request.url === '/') {
        response.writeHead(200, { 'Content-Type': 'text/html' });
        return response.end('<!doctype html><title>Installed caller</title><link rel="icon" href="data:,">');
      }
      const file = request.url.slice(prefix.length);
      if (
        !request.url.startsWith(prefix) ||
        (file !== 'strip.html' && !/^(?:[a-z0-9-]+\/)?[a-z]+\.js$/.test(file))
      ) {
        return response.writeHead(404).end();
      }
      try {
        const content = read(join(installed, file));
        response.writeHead(200, {
          'Content-Type': file === 'strip.html' ? 'text/html; charset=utf-8' : 'text/javascript',
        });
        response.end(content);
      } catch {
        response.writeHead(404).end();
      }
    });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    browser = await launch();
    const selected = entries.filter((d) => number(d.since) <= number(manifest.version));
    const methods = await checkPage(
      await browser.newPage(),
      'http://127.0.0.1:' + server.address().port,
      selected,
    );
    const demo = await browser.newPage({ viewport: { width: 320, height: 720 } });
    await demo.goto('http://127.0.0.1:' + server.address().port + prefix + 'strip.html');
    await demo.locator('#stage').waitFor();
    assert.equal(await demo.locator('canvas').count(), 3);
    assert.ok(await demo.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await demo.locator('#seek').focus();
    await demo.keyboard.press('Home');
    assert.deepEqual(await demo.locator('figcaption span').allTextContents(), ['F140', 'F000', 'F004']);
    const [download] = await Promise.all([demo.waitForEvent('download'), demo.click('#save')]);
    const picture = readFileSync(await download.path());
    assert.equal(picture.readUInt32BE(16), 2912);
    assert.equal(picture.readUInt32BE(20), 612);
    await demo.close();
    if (tsc) checkTypes(cwd, tsc, methods);
    console.log(
      'Installed tarball verified in Chrome,',
      selected.length,
      'brushes,',
      selected.length * 4,
      'films' + (tsc ? ', strict TypeScript caller verified' : ''),
    );
  } finally {
    await browser?.close();
    server?.close();
    rmSync(cwd, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { tsc: { type: 'string' } } });
  await check(catalogue, values.tsc);
}

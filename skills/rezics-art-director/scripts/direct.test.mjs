// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { profiles } from './profiles.mjs';

const source = fileURLToPath(new URL('../', import.meta.url));
const read = (name) => JSON.parse(readFileSync(resolve(source, 'assets', name + '.json'), 'utf8'));
const brief = read('brief');
const decision = read('decision');
const shot = read('shot');

function setup(t) {
  const scratch = resolve('.temp/director');
  mkdirSync(scratch, { recursive: true });
  const dir = mkdtempSync(resolve(scratch, 'test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const scripts = resolve(dir, 'packs/rezics-art-director/scripts');
  mkdirSync(scripts, { recursive: true });
  for (const file of ['direct.mjs', 'profiles.mjs', 'rank.js'])
    copyFileSync(resolve(source, 'scripts', file), resolve(scripts, file));
  copyFileSync(resolve(source, 'assets/mitten.png'), resolve(dir, 'mitten.png'));
  function install(id, root = 'packs') {
    const p = profiles.find((p) => p.id === id);
    const pack = resolve(dir, root, 'rezics-' + p.slug);
    mkdirSync(resolve(pack, 'assets'), { recursive: true });
    writeFileSync(resolve(pack, 'SKILL.md'), '---\nname: rezics-' + p.slug + '\ndescription: Trial\n---\n');
    // Discovery must never execute a brush.
    writeFileSync(resolve(pack, 'assets', id + '.js'), 'throw Error("Executed a brush during discovery")');
    return pack;
  }
  function run(command, inputs, flags = [], status = 0) {
    const files = inputs.map((value, index) => {
      const name = resolve(dir, index + '.json');
      writeFileSync(name, JSON.stringify(value));
      return name;
    });
    const result = spawnSync(process.execPath, [resolve(scripts, 'direct.mjs'), command, ...files, ...flags], {
      encoding: 'utf8',
      cwd: dir,
    });
    assert.equal(result.status, status, result.stderr || result.stdout);
    if (status && command !== 'check') {
      assert.equal(result.stdout, '');
      return result.stderr;
    }
    return command === 'review' ? result.stdout : JSON.parse(result.stdout);
  }
  return { install, run };
}

test('detached packs are found explicitly, with no fallback to siblings or incomplete packs', (t) => {
  const { install, run } = setup(t);
  const paper = install('paper', 'first location');
  const cel = install('cel', 'other location');
  const incomplete = install('riso', 'other location');
  rmSync(resolve(incomplete, 'assets/riso.js'));
  const flags = ['--skills', paper, '--skills', 'other location'];
  const pair = { ...brief, compare: ['cel', 'paper'] };
  run('plan', [pair], [], 1);
  const result = run('plan', [pair], flags);
  assert.deepEqual(
    result.trials.map((item) => item.dir),
    [cel, paper],
  );
  install('riso');
  run('plan', [brief], flags, 1);
  run('plan', [{ ...pair, compare: ['cel', 'cel'] }], flags, 1);
  writeFileSync(resolve(cel, 'SKILL.md'), '---\nname: rezics-other\n---');
  run('plan', [pair], flags, 1);
});

test('the same four packs respond to motion, mood and effort without changing the brief', (t) => {
  const { install, run } = setup(t);
  for (const id of ['pixel', 'paper', 'cel', 'riso']) install(id);
  const auto = { ...brief, compare: undefined };
  const still = run('plan', [auto]);
  assert.equal(still.trials[0].id, 'paper');
  assert.deepEqual(run('plan', [auto]), still);
  assert.equal(run('plan', [{ ...auto, motion: 'action' }]).trials[0].id, 'cel');
  assert.equal(run('plan', [{ ...auto, motion: 'action', budget: 'low' }]).trials[0].id, 'pixel');
  assert.equal(run('plan', [{ ...auto, mood: ['bold', 'retro'] }]).trials[0].id, 'riso');
});

test('long copy needs a separate layer until suitable reading directions are installed', (t) => {
  const { install, run } = setup(t);
  for (const id of ['pixel', 'paper', 'cel', 'riso']) install(id);
  const prose = { ...brief, compare: undefined, copy: 'Three\nshort\nlines', content: 'type', mood: ['formal'] };
  const initial = run('plan', [prose]);
  assert.equal(initial.copy.density, 'long');
  assert.ok(initial.trials.every((p) => !p.fit.copy));
  for (const p of profiles.slice(4)) install(p.id);
  const result = run('plan', [prose]);
  assert.deepEqual(
    result.trials.map((p) => p.id),
    ['editorial', 'swiss'],
  );
  const exact = run('plan', [{ ...brief, compare: ['wood', 'embroidery', 'axonometric'] }]);
  assert.ok(exact.trials.every((p) => !p.fit.withinBudget));
});

test('review accepts different views of one real sheet and rejects reused or missing evidence and untried roles', (t) => {
  const { install, run } = setup(t);
  for (const id of ['pixel', ...brief.compare]) install(id);
  const plan = run('plan', [brief]);
  const bible = run('review', [plan, decision]);
  assert.ok(bible.includes(decision.because));
  assert.ok(bible.includes(decision.support.cel.limit));
  const evidence = decision.evidence;
  for (const change of [
    { lead: 'pixel' },
    { lead: 'cel' },
    { subject: 'A different shot' },
    { support: { pixel: decision.support.cel } },
    { evidence: { ...evidence, cel: evidence.paper } },
    { evidence: { ...evidence, cel: { ...evidence.cel, file: 'missing.png' } } },
  ])
    run('review', [plan, { ...decision, ...change }], [], 1);
});

test('shot comparison checks boundaries, role assignment, palette and unreported measurements', (t) => {
  const { run } = setup(t);
  for (const width of [2, 3]) {
    const inside = {
      ...shot,
      palette: { stock: '#FFF3CF' },
      measurements: { ...shot.measurements, mittenContourPxAt960: width },
    };
    assert.deepEqual(run('check', [decision, inside]).issues, []);
  }
  const drift = {
    lead: 'cel',
    support: { cel: 'full outline' },
    palette: { stock: '#ff0000' },
    measurements: { foreheadStripes: 4 },
  };
  assert.equal(run('check', [decision, drift], [], 1).issues.length, 5);
});

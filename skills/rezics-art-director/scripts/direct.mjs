// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync, statSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import './rank.js';
import { profiles } from './profiles.mjs';

const help = `node direct.mjs plan BRIEF.json [--skills DIR ...] > plan.json
node direct.mjs review plan.json DECISION.json [--skills DIR ...] > art-bible.md
node direct.mjs check DECISION.json SHOT.json
DIR may be a skills directory or one pack. Repeat --skills for separate installs.
See references/workflow.md for proof files, required fields and examples.`;

function requireThat(condition, message) {
  if (!condition) throw Error(message);
}
const text = (value) => typeof value === 'string' && !!value.trim();
function fields(value, label, keys = []) {
  requireThat(value && typeof value === 'object' && !Array.isArray(value), `Expected a ${label} object`);
  for (const key of keys) requireThat(text(value[key]), `Supply ${label}.${key}`);
  return Object.entries(value);
}
function file(path) {
  const info = statSync(path, { throwIfNoEntry: false });
  return info?.isFile() && info.size > 0;
}

// Probe the supplied folders only. Never run scripts merely to discover a pack.
function discover(roots) {
  const found = new Map();
  for (const p of profiles) {
    const skill = 'rezics-' + p.slug;
    for (const root of roots) {
      const dir = basename(root) === skill ? root : resolve(root, skill);
      const guide = resolve(dir, 'SKILL.md');
      if (!file(guide) || !file(resolve(dir, 'assets', p.id + '.js'))) continue;
      const header = readFileSync(guide, 'utf8').split(/^---\s*$/m)[1];
      if (header?.match(/^name:\s*['"]?([\w-]+)['"]?\s*$/m)?.[1] !== skill) continue;
      found.set(p.id, { ...p, skill, dir });
      break;
    }
  }
  return found;
}

const { costs } = globalThis.RezicsDirector;
function briefInfo(b) {
  fields(b, 'brief', ['subject', 'audience', 'format', 'focus', 'content', 'motion', 'budget']);
  requireThat(
    Array.isArray(b.mood) && b.mood.length && b.mood.every(text),
    'Supply brief.mood as a list of words',
  );
  requireThat(typeof b.copy === 'string', 'Use the actual copy or an empty string for no copy');
  const size = Array.from(b.copy.trim()).length;
  const density = size
    ? (b.density ?? (size > 72 || b.copy.trim().split('\n').length > 2 ? 'long' : 'short'))
    : 'none';
  requireThat(!size || ['short', 'long'].includes(density), 'Use short or long for brief.density');
  const kinds = new Set(profiles.flatMap((p) => p.content));
  requireThat(kinds.has(b.content), 'Choose content from ' + [...kinds].join(', '));
  requireThat(['still', 'loop', 'action', 'reveal'].includes(b.motion), 'Choose still, loop, action or reveal');
  requireThat(costs.includes(b.budget), 'Choose low, medium or high effort for brief.budget');
  return { size, density, mood: [...new Set(b.mood.map((word) => word.trim().toLowerCase()))] };
}

function plan(brief, installed) {
  const info = briefInfo(brief);
  const { ranked, picks } = globalThis.RezicsDirector.shortlist(installed, brief, info);
  const ids = brief.compare ?? picks.map((p) => p.id);
  requireThat(
    Array.isArray(ids) && [2, 3].includes(ids.length) && new Set(ids).size === ids.length,
    'Need two or three distinct directions. Found ' + [...installed.keys()].join(', ') + '. Check --skills.',
  );
  const trials = ids.map((id) => {
    const candidate = ranked.find((p) => p.id === id);
    requireThat(candidate, 'Unavailable direction ' + id + '. Supply its pack with --skills or revise compare.');
    const { score, ...trial } = candidate;
    return trial;
  });
  return { brief, copy: { characters: info.size, density: info.density }, trials };
}

function anchors(d) {
  fields(d, 'decision', ['lead']);
  const palette = fields(d.palette, 'palette');
  requireThat(
    palette.length && palette.every(([, value]) => text(value) && /^#[0-9a-f]{6}$/i.test(value)),
    'Use named #RRGGBB palette anchors',
  );
  const ranges = fields(d.ranges, 'ranges');
  requireThat(
    ranges.length &&
      ranges.every(
        ([, pair]) =>
          Array.isArray(pair) && pair.length === 2 && pair.every(Number.isFinite) && pair[0] <= pair[1],
      ),
    'Supply inclusive numeric [min, max] ranges',
  );
  for (const [id, role] of fields(d.support, 'support')) {
    requireThat(id !== d.lead, 'The lead cannot also be a secondary');
    fields(role, id, ['role', 'limit']);
  }
}

function review(plan, d, base, installed) {
  const { brief, trials } = plan;
  briefInfo(brief);
  anchors(d);
  fields(d, 'decision', ['subject', 'because', 'review']);
  requireThat(d.subject === brief.subject, 'The decision and trial subject differ');
  const art = fields(d.art, 'art', ['composition', 'shape', 'light', 'surface', 'type', 'motion', 'avoid']);
  requireThat(
    art.every(([, value]) => text(value)),
    'Use text for each art rule',
  );
  const observations = fields(d.evidence, 'evidence');
  requireThat(Array.isArray(trials), 'Supply a trial plan from the plan command');
  const ids = trials.map((t) => t.id);
  if (brief.compare)
    requireThat(JSON.stringify(brief.compare) === JSON.stringify(ids), 'The requested comparison changed');
  requireThat(
    [2, 3].includes(ids.length) && new Set(ids).size === ids.length && ids.length === observations.length,
    'Review each of two or three distinct trials once',
  );
  for (const id of [d.lead, ...Object.keys(d.support)]) {
    requireThat(ids.includes(id), 'Untried direction ' + id);
  }
  const seen = new Set();
  const comparisons = ids.map((id) => {
    const pack = installed.get(id);
    requireThat(pack, 'Unavailable trial ' + id + '. Check --skills.');
    const proof = d.evidence[id];
    fields(proof, 'evidence.' + id, ['file', 'view', 'observed']);
    const path = resolve(base, proof.file);
    requireThat(file(path), 'Missing or empty trial file ' + path);
    const key = JSON.stringify([path, proof.view.trim().toLowerCase()]);
    requireThat(!seen.has(key), 'Each trial needs its own view');
    seen.add(key);
    return '- **' + pack.skill + '** (' + proof.view + ', `' + proof.file + '`) — ' + proof.observed;
  });
  const support = Object.entries(d.support).map(
    ([id, s]) => '- **' + installed.get(id).skill + '** · ' + s.role + ' — ' + s.limit,
  );
  return [
    '# Art bible — ' + brief.subject,
    '',
    brief.format + ' · ' + brief.audience + ' · ' + brief.mood.join(', '),
    '',
    '**First read** — ' + brief.focus,
    '',
    '**Production** — ' + brief.content + ', ' + brief.motion + ', ' + brief.budget + ' effort budget.',
    '',
    brief.copy ? '> ' + brief.copy.replaceAll('\n', '\n> ') : 'No copy.',
    '',
    '## Same-subject trials',
    '',
    ...comparisons,
    '',
    '## Direction',
    '',
    '**Lead** — ' + installed.get(d.lead).skill + '. ' + d.because,
    '',
    ...(support.length ? support : ['The lead owns every layer.']),
    '',
    '## Continuity',
    '',
    ...art.map(([key, value]) => '- **' + key + '** — ' + value),
    '',
    ...Object.entries(d.palette).map(([name, value]) => '- ' + name + ' · `' + value + '`'),
    ...Object.entries(d.ranges).map(
      ([name, [low, high]]) => '- ' + name + ' · ' + (low === high ? low : low + ' to ' + high),
    ),
    '',
    '## Visual review',
    '',
    d.review,
  ].join('\n');
}

function check(d, shot) {
  anchors(d);
  fields(shot, 'shot', ['lead']);
  const issues = [];
  if (shot.lead !== d.lead) issues.push('Restore lead ' + d.lead);
  for (const [id, role] of fields(shot.support, 'shot.support')) {
    if (!Object.hasOwn(d.support, id) || d.support[id].role !== role)
      issues.push('Unapproved secondary or role ' + id);
  }
  const palette = fields(shot.palette, 'shot.palette');
  requireThat(palette.length, 'Report the palette anchors used in the shot');
  for (const [name, value] of palette) {
    if (!text(value) || !Object.hasOwn(d.palette, name) || d.palette[name].toLowerCase() !== value.toLowerCase()) {
      issues.push('Check swatch ' + name);
    }
  }
  fields(shot.measurements, 'shot.measurements');
  for (const [name, [low, high]] of Object.entries(d.ranges)) {
    const value = shot.measurements[name];
    if (!Number.isFinite(value) || value < low || value > high)
      issues.push(name + ' must be within [' + low + ', ' + high + ']');
  }
  return { issues, visualReview: d.review };
}

function main() {
  const {
    positionals: [command, a, b, ...rest],
    values,
  } = parseArgs({
    options: { skills: { type: 'string', multiple: true }, help: { type: 'boolean' } },
    allowPositionals: true,
  });
  if (values.help || !command) return console.log(help);
  requireThat(!rest.length && a && (command === 'plan' ? !b : b && ['review', 'check'].includes(command)), help);
  const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
  const print = (value) => console.log(JSON.stringify(value, null, 2));
  if (command === 'check') {
    const report = check(read(a), read(b));
    print(report);
    if (report.issues.length) process.exitCode = 1;
    return;
  }
  const roots = values.skills?.map((path) => resolve(path)) ?? [fileURLToPath(new URL('../../', import.meta.url))];
  const installed = discover(roots);
  if (command === 'plan') print(plan(read(a), installed));
  else console.log(review(read(a), read(b), dirname(resolve(b)), installed));
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

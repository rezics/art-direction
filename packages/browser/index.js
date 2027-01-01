// SPDX-License-Identifier: AGPL-3.0-only
import { catalogue, loaders } from './catalogue.js';

export const directions = Object.freeze(catalogue.map(Object.freeze));
export const fps = 24;

function direction(id) {
  const entry = loaders.get(id);
  if (!entry) throw new RangeError('Unknown direction ' + String(id));
  return entry;
}

export async function loadBrush(id) {
  return (await direction(id).brush()).default;
}

function record(value, name) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError(name + ' must be an object');
  }
}

function clip(source, controls) {
  const { title, frames, events, hero, paint } = source;
  const details = controls
    ? { id: source.id, note: source.note, fault: source.fault, fix: source.fix }
    : { id: 'wind' };
  const defaults = Object.fromEntries((controls || []).map((c) => [c.id, c.value]));
  function render(canvas, frame = hero, options = {}) {
    if (!Number.isSafeInteger(frame)) throw new RangeError('Use a safe integer frame');
    record(options, 'Options');
    for (const key of Object.keys(options)) {
      if (!controls || (key !== 'fault' && key !== 'params')) throw new TypeError('Unknown option ' + key);
    }
    const { params = {}, fault = false } = options;
    record(params, 'Parameters');
    if (typeof fault !== 'boolean') throw new TypeError('Use a boolean fault switch');
    const values = { ...defaults };
    for (const [id, value] of Object.entries(params)) {
      const control = controls?.find((c) => c.id === id);
      if (!control) throw new RangeError('Unknown control ' + id);
      if (!Number.isFinite(value) || value < control.min || value > control.max) {
        throw new RangeError(`Use ${id} between ${control.min} and ${control.max}`);
      }
      values[id] = value;
    }
    const { width, height } = canvas;
    if (!width || width * 9 !== height * 16) throw new RangeError('Use a positive 16:9 canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new TypeError('A 2D canvas is required');
    const n = ((frame % frames) + frames) % frames;
    // A dedicated target makes seeking independent of previous clips, camera
    // transforms, clipping regions and the current path.
    ctx.reset();
    ctx.save();
    try {
      ctx.scale(width / 960, width / 960);
      paint(ctx, n, values, fault);
    } finally {
      ctx.restore();
      ctx.beginPath();
    }
    return n;
  }
  return Object.freeze({ ...details, title, frames, events: Object.freeze([...events]), hero, render });
}

export async function loadStudies(id) {
  const study = (await direction(id).studies()).default;
  const controls = Object.freeze(study.controls.map((c) => Object.freeze({ ...c, unit: c.unit ?? '' })));
  const clips = Object.freeze(study.clips.map((c) => clip(c, controls)));
  return Object.freeze({ id, number: study.number, name: study.name, blurb: study.blurb, controls, clips });
}

export async function loadWind(id) {
  return clip((await direction(id).wind()).default);
}

// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';

  function sequence(seed) {
    let s = seed >>> 0;
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Print a solid or just fence the next passes inside its silhouette.
  function plate(ctx, shape, ink, cuts, rule = 'nonzero') {
    const p = typeof shape === 'string' ? new Path2D(shape) : shape;
    ctx.save();
    try {
      if (ink) {
        ctx.fillStyle = ink;
        ctx.fill(p, rule);
      }
      if (cuts) {
        ctx.clip(p, rule);
        cuts(ctx);
      }
    } finally {
      ctx.restore();
    }
  }

  // Advance the blade along a quadratic. Shoulder chatter follows the cut.
  function addCut(p, [x0, y0], [cx, cy], [x1, y1], width, tool, chatter, random) {
    const count = Math.max(5, Math.min(32, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6)));
    const far = [];
    let start, end;
    for (let i = 0; i <= count; i++) {
      const t = i / count,
        u = 1 - t;
      const x = u * u * x0 + 2 * t * u * cx + t * t * x1;
      const y = u * u * y0 + 2 * t * u * cy + t * t * y1;
      const dx = u * (cx - x0) + t * (x1 - cx),
        dy = u * (cy - y0) + t * (y1 - cy);
      const scale = 1 / (Math.hypot(dx, dy) || 1);
      const nx = -dy * scale,
        ny = dx * scale;
      const pressure =
        tool === 'flat'
          ? 1
          : tool === 'u'
            ? 0.82 + 0.18 * Math.sin(Math.PI * t)
            : t < 0.72
              ? (t / 0.72) ** 0.8
              : 0.28 + (0.72 * (1 - t)) / 0.28;
      const radius = pressure * width * 0.5;
      const a = radius * (1 + (random() - 0.5) * chatter);
      const b = radius * (1 + (random() - 0.5) * chatter);
      if (i === 0) {
        p.moveTo(x + nx * a, y + ny * a);
        start = [x - ny * width * 0.7, y + nx * width * 0.7, x + nx * a, y + ny * a];
      } else p.lineTo(x + nx * a, y + ny * a);
      far.push(x - nx * b, y - ny * b);
      if (i === count) end = [x + ny * radius, y - nx * radius, x - nx * b, y - ny * b];
    }
    if (tool === 'u') p.quadraticCurveTo(...end);
    for (let i = far.length - 2; i >= 0; i -= 2) p.lineTo(far[i], far[i + 1]);
    if (tool === 'u') p.quadraticCurveTo(...start);
    p.closePath();
  }

  function cut(from, control, to, width, { tool = 'v', chatter = 0.45, seed = 1 } = {}) {
    const p = new Path2D();
    addCut(p, from, control, to, width, tool, chatter, sequence(seed));
    return p;
  }

  // Bound the field in local object coordinates so the same cuts travel with it.
  function hatch(
    ctx,
    shape,
    [x, y, w, h],
    paper,
    {
      angle = 0,
      spacing = 9,
      width = 3,
      length = 56,
      bow = 0,
      seed = 1,
      tool = 'v',
      chatter = 0.45,
      gap = 4,
    } = {},
  ) {
    if (!(spacing > 0 && length > 0 && gap >= 0)) throw new RangeError('Invalid hatch intervals');
    if (width <= 0) return;
    const r = sequence(seed),
      marks = new Path2D();
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const rows = (Math.abs(s * w) + Math.abs(c * h)) * 0.5 + Math.abs(bow);
    const across = (Math.abs(c * w) + Math.abs(s * h)) * 0.5;
    function point(u, v) {
      return [x + w * 0.5 + u * c - v * s, y + h * 0.5 + u * s + v * c];
    }
    for (let j = -rows; j <= rows; j += spacing) {
      const row = j + (r() - 0.5) * 0.32 * spacing;
      for (let i = -across - r() * length; i < across;) {
        const span = length * (0.5 + 0.8 * r());
        const level = row + (r() - 0.5) * 0.12 * spacing;
        addCut(
          marks,
          point(i, level),
          point(i + span * 0.5, row + bow),
          point(i + span, row),
          width * (0.68 + r() * 0.52),
          tool,
          chatter,
          r,
        );
        i += span + gap * (0.3 + 1.3 * r());
      }
    }
    plate(ctx, shape, null, () => plate(ctx, marks, paper));
  }

  // Small skips in the ink and loose ink crumbs on the paper. Cache one roller.
  let roller, previousSeed;
  function makeRoller(seed) {
    const tile = document.createElement('canvas');
    tile.width = 960;
    tile.height = 540;
    const g = tile.getContext('2d');
    const r = sequence(seed);
    const image = g.createImageData(tile.width, tile.height);
    const d = image.data;
    for (let i = 0; i < d.length; i += 4) {
      const light = r() > 0.38;
      d[i] = light ? 255 : 20;
      d[i + 1] = light ? 247 : 18;
      d[i + 2] = light ? 216 : 13;
      d[i + 3] = 32 * r() + 210 * r() ** 70;
    }
    g.putImageData(image, 0, 0);
    for (let i = 0; i < 2800; i++) {
      const x = 960 * r(),
        y = 540 * r(),
        s = 0.4 + r() ** 4 * 1.5;
      g.fillStyle = r() > 0.35 ? '#fff6d6c9' : '#1c1815a1';
      g.beginPath();
      g.moveTo(x - s, y);
      g.lineTo(x + s, y - s * 0.71);
      g.lineTo(x + s * 1.6, y + s * r());
      g.lineTo(x, y + s * 0.6);
      g.fill();
    }
    return tile;
  }

  function roll(ctx, box, amount = 0.6, seed = 1) {
    if (amount <= 0) return;
    if (seed !== previousSeed || !roller) {
      roller = makeRoller(seed);
      previousSeed = seed;
    }
    ctx.save();
    ctx.globalAlpha *= Math.min(1, amount);
    ctx.fillStyle = ctx.createPattern(roller, 'repeat');
    ctx.fillRect(...box);
    ctx.restore();
  }

  globalThis.RezicsLinocut = Object.freeze({ plate, cut, hatch, roll, sequence });
})();

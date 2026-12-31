// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const path = (shape) => (typeof shape === 'string' ? new Path2D(shape) : shape);

  // Rewind to the same sequence for every impression of a particular block.
  function sequence(seed) {
    let s = seed >>> 0;
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function bokashi(ctx, [x0, y0, x1, y1], stops) {
    const ink = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [offset, colour] of stops) ink.addColorStop(offset, colour);
    return ink;
  }

  // Register the colour impression against a stationary key block.
  function block(
    ctx,
    shape,
    pigment,
    { register = [0, 0], opacity = 1, overprint = false, key, weight = 1.5, rule = 'nonzero' } = {},
  ) {
    const p = path(shape);
    if (pigment) {
      ctx.save();
      try {
        ctx.translate(...register);
        ctx.globalAlpha *= opacity;
        if (overprint) ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = pigment;
        ctx.fill(p, rule);
      } finally {
        ctx.restore();
      }
    }
    if (key && weight > 0) {
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.lineWidth = weight;
      ctx.strokeStyle = key;
      ctx.stroke(p);
      ctx.restore();
    }
  }

  function mask(ctx, shape, draw, rule = 'nonzero') {
    ctx.save();
    try {
      ctx.clip(path(shape), rule);
      draw(ctx);
    } finally {
      ctx.restore();
    }
  }

  // Offset a smooth centre line by half the local blade width on each side.
  function knife(points) {
    if (points.length < 2) throw new RangeError('A knife line needs at least two stations');
    const last = points.length - 1;
    const left = [],
      right = [];
    for (const [i, [x, y, width]] of points.entries()) {
      const a = points[Math.max(0, i - 1)],
        b = points[Math.min(last, i + 1)];
      const dx = b[0] - a[0],
        dy = b[1] - a[1];
      const half = width / (2 * (Math.hypot(dx, dy) || 1));
      left.push([x - half * dy, y + half * dx]);
      right.push([x + half * dy, y - half * dx]);
    }
    const result = new Path2D();
    function edge(stations) {
      for (let i = 1; i < stations.length; i++) {
        const a = stations[Math.max(0, i - 2)],
          b = stations[i - 1];
        const c = stations[i],
          d = stations[Math.min(last, i + 1)];
        result.bezierCurveTo(
          b[0] + (c[0] - a[0]) / 6,
          b[1] + (c[1] - a[1]) / 6,
          c[0] - (d[0] - b[0]) / 6,
          c[1] - (d[1] - b[1]) / 6,
          ...c,
        );
      }
    }
    result.moveTo(...left[0]);
    edge(left);
    result.lineTo(...right[last]);
    edge(right.reverse());
    result.closePath();
    return result;
  }

  // A single reusable sheet. Narrow fibres catch colour along the plank.
  let paper, paperSeed;
  function makePaper(seed) {
    const tile = document.createElement('canvas');
    tile.width = 960;
    tile.height = 540;
    const g = tile.getContext('2d');
    const r = sequence(seed);
    const pixels = g.createImageData(tile.width, tile.height);
    const d = pixels.data;
    for (let y = 0, i = 0; y < tile.height; y++) {
      let fibre = 0;
      const band = (r() - 0.5) * 26;
      for (let x = 0; x < tile.width; x++, i += 4) {
        fibre = fibre * 0.85 + (r() - 0.5) * 24;
        const n = (r() + r() - 1) * 83 + band + fibre;
        d[i] = n > 0 ? 255 : 48;
        d[i + 1] = n > 0 ? 250 : 42;
        d[i + 2] = n > 0 ? 215 : 28;
        d[i + 3] = Math.abs(n);
      }
    }
    g.putImageData(pixels, 0, 0);
    for (let i = 0; i < 4200; i++) {
      const x = r() * 960,
        y = r() * 540,
        w = 4 + r() ** 3 * 110;
      g.fillStyle = r() > 0.4 ? '#fff5c92d' : '#4834281e';
      g.fill(
        knife([
          [x, y, 0],
          [x + w * 0.4, y + r() - 0.5, r() * 1.9],
          [x + w, y + r() * 3 - 1.5, 0],
        ]),
      );
    }
    return tile;
  }

  function grain(ctx, box, amount = 0.6, seed = 14) {
    if (amount <= 0) return;
    if (seed !== paperSeed || !paper) {
      paper = makePaper(seed);
      paperSeed = seed;
    }
    ctx.save();
    ctx.globalAlpha *= Math.min(1, amount);
    ctx.fillStyle = ctx.createPattern(paper, 'repeat');
    ctx.fillRect(...box);
    ctx.restore();
  }

  globalThis.RezicsWoodblock = Object.freeze({ bokashi, block, mask, knife, grain, sequence });
})();

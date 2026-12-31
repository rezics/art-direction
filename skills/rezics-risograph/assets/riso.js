// SPDX-License-Identifier: AGPL-3.0-only
// REZICS two-ink press. Each drum holds one opaque, white-backed separation.
(() => {
  'use strict';
  const rad = Math.PI / 180;
  const fields = new Map(),
    tiles = new Map();
  const white = '#ffffff';

  function surface(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }

  function remember(cache, key, value, limit) {
    if (cache.size >= limit) cache.delete(cache.keys().next().value);
    cache.set(key, value);
    return value;
  }

  // Rank a periodic, clustered dot by area. As coverage rises, neighboring dots
  // meet at the middle of each edge and close around a shrinking paper diamond.
  // Subsamples with equal ranks share ink so the cell keeps fourfold symmetry.
  function spotField(side) {
    if (fields.has(side)) return fields.get(side);
    const samples = 6,
      n = side * samples,
      bins = 2048;
    const curve = Array.from({ length: n }, (_, i) =>
      Math.round((1 + Math.cos(((i + 0.5) * 2 * Math.PI) / n)) * (bins / 4 - 1)),
    );
    const levels = new Uint16Array(n * n);
    const starts = new Uint32Array(bins + 1);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const rank = curve[x] + curve[y];
        levels[y * n + x] = rank;
        starts[rank + 1]++;
      }
    }
    for (let i = 1; i <= bins; i++) starts[i] += starts[i - 1];
    return remember(fields, side, { levels, starts, samples, n }, 8);
  }

  function tileFor(color, coverage, side) {
    const key = [color, coverage, side].join('|');
    if (tiles.has(key)) return tiles.get(key);
    const tile = surface(side, side),
      g = tile.getContext('2d');
    const { levels, starts, samples, n } = spotField(side);
    const mask = g.createImageData(side, side);
    const amount = new Float32Array(starts.length - 1);
    for (let i = 0; i < amount.length; i++) {
      const count = starts[i + 1] - starts[i];
      if (count) amount[i] = Math.min(1, Math.max(0, (coverage * n * n - starts[i]) / count));
    }
    for (let y = 0; y < n; y += samples) {
      for (let x = 0; x < n; x += samples) {
        let sum = 0;
        for (let j = 0; j < samples; j++) {
          for (let k = (y + j) * n + x, end = k + samples; k < end; k++) {
            sum += amount[levels[k]];
          }
        }
        mask.data[4 * ((y / samples) * side + x / samples) + 3] = (sum * 255) / (samples * samples);
      }
    }
    g.putImageData(mask, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, side, side);
    g.globalCompositeOperation = 'destination-over';
    g.fillStyle = white;
    g.fillRect(0, 0, side, side);
    return remember(tiles, key, tile, 96);
  }

  function screen(
    ctx,
    color,
    coverage,
    { pitch = 6, angle = 15, pixelRatio = 1, anchor = 'sheet', phase = [0, 0] } = {},
  ) {
    if (!Number.isFinite(coverage)) throw RangeError('Use a finite coverage');
    if (coverage <= 0) return white;
    if (coverage >= 1) return color;
    if (![pitch, pixelRatio].every((v) => Number.isFinite(v) && v > 0)) {
      throw RangeError('Use positive screen pitch and pixel ratio');
    }
    if (!Number.isFinite(angle) || ![phase[0], phase[1]].every(Number.isFinite)) {
      throw RangeError('Use a finite angle and screen phase');
    }
    if (anchor !== 'sheet' && anchor !== 'object') throw RangeError('Use a sheet or object anchor');
    const side = Math.max(4, Math.min(96, Math.ceil(pitch * pixelRatio * 1.5)));
    const cell = ctx.createPattern(tileFor(color, coverage, side), 'repeat');
    // Cancel the complete object transform, including unequal scale and shear.
    // The pixels per sheet unit come from the press, never the moving subject.
    const root = anchor === 'sheet' ? ctx.getTransform().inverse().scale(pixelRatio) : new DOMMatrix();
    cell.setTransform(
      root
        .translate(phase[0], phase[1])
        .rotate(angle)
        .scale(pitch / side),
    );
    return cell;
  }

  function registration(ctx, x, y, radius, color) {
    const target = new Path2D();
    target.moveTo(x - radius, y);
    target.lineTo(x + radius, y);
    target.moveTo(x, y - radius);
    target.lineTo(x, y + radius);
    target.moveTo(x + 0.55 * radius, y);
    target.arc(x, y, radius * 0.55, 0, 2 * Math.PI);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, radius * 0.08);
    ctx.stroke(target);
    ctx.restore();
  }

  // A single repeat on the sheet keeps the paper still through a whole run.
  let tooth;
  function paper(ctx, strength, pixelRatio) {
    if (!tooth) {
      const side = 384;
      tooth = surface(side, side);
      const g = tooth.getContext('2d'),
        dots = g.createImageData(side, side);
      let state = 613;
      const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < dots.data.length; i += 4) {
        const fleck = random() - 0.49;
        const value = fleck > 0 ? 255 : 30;
        dots.data[i] = value;
        dots.data[i + 1] = value - 4;
        dots.data[i + 2] = value - 12;
        dots.data[i + 3] = 840 * fleck * fleck;
      }
      g.putImageData(dots, 0, 0);
      for (let i = 0; i < 700; i++) {
        const x = random() * side,
          y = random() * side;
        g.strokeStyle = i % 2 ? '#fff8ebaa' : '#57391766';
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 8 * random() - 4, y + 5 * random() - 2.5);
        g.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = Math.min(1, strength);
    const pattern = ctx.createPattern(tooth, 'repeat');
    pattern.setTransform(new DOMMatrix().scale(pixelRatio));
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }

  function create(
    width,
    height,
    { colors = ['#ff6046', '#2557c5'], stock = '#fff5df', angles = [18, -24], pitch = 6, pixelRatio = 1 } = {},
  ) {
    if (colors.length !== 2 || angles.length !== 2) throw RangeError('Two inks and two angles are required');
    if (![width, height].every((n) => Number.isInteger(n) && n > 0)) throw RangeError('Invalid press dimensions');
    if (![pitch, pixelRatio].every((n) => Number.isFinite(n) && n > 0) || !angles.every(Number.isFinite)) {
      throw RangeError('Check the pitch, pixel ratio and screen angles');
    }
    const plates = colors.map((color, index) => {
      const plate = surface(width, height),
        ctx = plate.getContext('2d');
      function ink(coverage = 1, options) {
        return screen(ctx, color, coverage, { pitch, angle: angles[index], pixelRatio, ...options });
      }
      // A zero actively knocks out the plate. A null preserves earlier ink.
      function fill(path, pair, options) {
        if (pair[index] === null) return;
        ctx.fillStyle = ink(pair[index], options);
        ctx.fill(path);
      }
      function stroke(path, pair, lineWidth, options) {
        if (pair[index] === null) return;
        ctx.strokeStyle = ink(pair[index], options);
        ctx.lineWidth = lineWidth;
        ctx.stroke(path);
      }
      return { ctx, plate, color, index, ink, fill, stroke };
    });

    function run(draw) {
      for (const layer of plates) {
        const { ctx } = layer;
        ctx.save();
        ctx.resetTransform();
        ctx.beginPath();
        ctx.fillStyle = white;
        ctx.fillRect(0, 0, width, height);
        ctx.scale(pixelRatio, pixelRatio);
        try {
          draw(layer);
        } finally {
          ctx.restore();
        }
      }
    }

    // Offsets use destination pixels, independently of the artboard transform.
    // The moving edge clips the whole pass, including its registration marks.
    function print(
      ctx,
      {
        offsets = [
          [0, 0],
          [2, 1],
        ],
        reveal = [1, 1],
        only,
        angle = 0,
        grain = 0,
      } = {},
    ) {
      const w = ctx.canvas.width,
        h = ctx.canvas.height;
      ctx.save();
      try {
        ctx.resetTransform();
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = stock;
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'multiply';
        for (const { index: i, plate } of plates) {
          if ((only != null && i !== only) || reveal[i] <= 0) continue;
          ctx.save();
          try {
            if (reveal[i] < 1) {
              const skew = Math.tan(angle * rad) * h;
              const x = reveal[i] * (w + Math.abs(skew)) - Math.max(0, skew);
              const edge = new Path2D();
              edge.moveTo(-Math.abs(skew), 0);
              edge.lineTo(x, 0);
              edge.lineTo(x + skew, h);
              edge.lineTo(-Math.abs(skew), h);
              edge.closePath();
              ctx.clip(edge);
            }
            ctx.drawImage(plate, offsets[i][0], offsets[i][1], w, h);
          } finally {
            ctx.restore();
          }
        }
        if (grain > 0) paper(ctx, grain, (pixelRatio * w) / width);
      } finally {
        ctx.restore();
      }
    }
    return { plates, run, print };
  }

  globalThis.RezicsRiso = Object.freeze({ create, screen, registration });
})();

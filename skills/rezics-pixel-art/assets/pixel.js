// SPDX-License-Identifier: AGPL-3.0-only
// Each cell is one Canvas pixel until present(). No path antialiasing.
(() => {
  'use strict';

  function cycle(colors, frame, hold = 1) {
    if (!colors.length || !Number.isInteger(hold) || hold < 1)
      throw RangeError('Use a palette and a positive integer hold');
    const i = Math.floor(frame / hold);
    return colors[((i % colors.length) + colors.length) % colors.length];
  }

  // Preserve authored colours exactly, even when neighbours share a 5-bit bucket.
  // Other samples resolve by bucket centre, independent of encounter order.
  function paletteMap(swatches) {
    if (!swatches.length || swatches.length > 256) throw RangeError('Use 1 to 256 colours');
    const table = new Int16Array(32768).fill(-1);
    const exact = new Map();
    const colours = swatches.map((hex, i) => {
      if (!/^#[\da-f]{6}$/i.test(hex)) throw TypeError('Palette entries use six-digit hex');
      const v = parseInt(hex.slice(1), 16);
      exact.set(v, i);
      return [v >>> 16, (v >>> 8) & 255, v & 255];
    });
    function closest(code) {
      const r = (code >>> 10) * 8 + 4,
        g = ((code >>> 5) & 31) * 8 + 4,
        b = (code & 31) * 8 + 4;
      let win = 0,
        best = Infinity;
      for (let i = 0; i < colours.length; i++) {
        const c = colours[i];
        const d = 3 * (r - c[0]) ** 2 + 4 * (g - c[1]) ** 2 + 2 * (b - c[2]) ** 2;
        if (d < best) {
          best = d;
          win = i;
        }
      }
      return (table[code] = win);
    }
    return (data) => {
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) {
          data[i + 3] = 0;
          continue;
        }
        const r = data[i],
          g = data[i + 1],
          b = data[i + 2];
        const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
        const c = colours[exact.get((r << 16) | (g << 8) | b) ?? (table[key] < 0 ? closest(key) : table[key])];
        data[i] = c[0];
        data[i + 1] = c[1];
        data[i + 2] = c[2];
        data[i + 3] = 255;
      }
    };
  }

  // Pack same-colour spans once, then swap their inks at draw time.
  function sprite(rows) {
    if (!Array.isArray(rows) || !rows.length || !rows.every((row) => typeof row === 'string')) {
      throw TypeError('Draw the sprite as an array of text rows');
    }
    const runs = [];
    let width = 0;
    rows.forEach((row, y) => {
      width = Math.max(width, row.length);
      for (let x = 0; x < row.length;) {
        const key = row[x],
          start = x++;
        while (row[x] === key) x++;
        if (key !== '.' && key !== ' ') runs.push([start, y, x - start, key]);
      }
    });
    return { width, height: rows.length, runs };
  }

  function create(width, height, palette) {
    if (![width, height].every((n) => Number.isInteger(n) && n > 0))
      throw RangeError('Use a positive integer grid');
    const board = document.createElement('canvas');
    board.width = width;
    board.height = height;
    const ctx = board.getContext('2d', { willReadFrequently: true });
    const map = palette ? paletteMap(palette) : null;
    const resolved = map ? document.createElement('canvas') : board;
    if (map) {
      resolved.width = width;
      resolved.height = height;
    }
    const round = Math.round;

    function grid(fn) {
      ctx.save();
      ctx.resetTransform();
      try {
        fn();
      } finally {
        ctx.restore();
      }
    }

    function rect(x, y, w, h, ink) {
      grid(() => {
        ctx.fillStyle = ink;
        ctx.fillRect(round(x), round(y), round(w), round(h));
      });
    }

    function stamp(tile, x, y, inks, { flipX = false, flipY = false, scale = 1 } = {}) {
      if (!Number.isInteger(scale) || scale < 1) throw RangeError('Sprite scale must be a positive integer');
      x = round(x);
      y = round(y);
      grid(() => {
        for (const [i, j, len, key] of tile.runs) {
          if (inks[key] == null) throw TypeError('Missing sprite ink for ' + key);
          ctx.fillStyle = inks[key];
          ctx.fillRect(
            x + (flipX ? tile.width - i - len : i) * scale,
            y + (flipY ? tile.height - j - 1 : j) * scale,
            len * scale,
            scale,
          );
        }
      });
    }

    function line(x, y, u, v, ink, size = 1) {
      x = round(x);
      y = round(y);
      u = round(u);
      v = round(v);
      size = round(size);
      if (size < 1) return;
      // Use one tie-break direction so an edge can be retraced without thickening.
      if (u < x || (x === u && v < y)) {
        [x, u] = [u, x];
        [y, v] = [v, y];
      }
      grid(() => {
        ctx.fillStyle = ink;
        const dx = u - x,
          dy = Math.abs(v - y),
          b = y < v ? 1 : -1,
          off = Math.floor(size / 2);
        let d = dx - dy;
        for (let n = 0; n <= dx + dy; n++) {
          ctx.fillRect(x - off, y - off, size, size);
          if (x === u && y === v) break;
          const twice = d * 2;
          if (twice > -dy) {
            d -= dy;
            x++;
          }
          if (twice < dx) {
            d += dx;
            y += b;
          }
        }
      });
    }

    function oval(x, y, rx, ry, ink) {
      x = round(x);
      y = round(y);
      rx = round(rx);
      ry = round(ry);
      if (rx < 0 || ry < 0) return;
      grid(() => {
        ctx.fillStyle = ink;
        for (let j = Math.max(-ry, -y); j <= Math.min(ry, height - y - 1); j++) {
          const half = Math.floor((rx + 0.5) * Math.sqrt(1 - (j / (ry + 0.5)) ** 2));
          ctx.fillRect(x - half, y + j, 2 * half + 1, 1);
        }
      });
    }

    // Even-odd scan conversion through cell centres. Shared edges receive one fill.
    function poly(points, ink) {
      if (points.length < 6 || points.length % 2) throw RangeError('Use at least three x,y pairs');
      const p = points.map(round),
        hits = [];
      let top = height,
        bottom = 0;
      for (let i = 1; i < p.length; i += 2) {
        top = Math.min(top, p[i]);
        bottom = Math.max(bottom, p[i]);
      }
      grid(() => {
        ctx.fillStyle = ink;
        for (let y = Math.max(0, top); y < Math.min(height, bottom); y++) {
          hits.length = 0;
          for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
            if (p[i + 1] > y === p[j + 1] > y) continue;
            const x = p[i] + ((y + 0.5 - p[i + 1]) * (p[j] - p[i])) / (p[j + 1] - p[i + 1]);
            hits.push(Math.ceil(x - 0.5));
          }
          hits.sort((a, b) => a - b);
          for (let i = 0; i < hits.length; i += 2) ctx.fillRect(hits[i], y, hits[i + 1] - hits[i], 1);
        }
      });
    }

    const ranks = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    function dither(x, y, w, h, ink, amount = 0.5, originX = 0, originY = 0) {
      const left = round(x),
        top = round(y);
      const right = Math.min(width, left + round(w)),
        bottom = Math.min(height, top + round(h));
      grid(() => {
        ctx.fillStyle = ink;
        for (let j = Math.max(0, top); j < bottom; j++) {
          for (let i = Math.max(0, left); i < right; i++) {
            if (ranks[((j - originY) & 3) * 4 + ((i - originX) & 3)] < 16 * amount) ctx.fillRect(i, j, 1, 1);
          }
        }
      });
    }

    function glint(x, y, radius, base, core) {
      const n = round(radius);
      if (n < 1) return;
      x = round(x);
      y = round(y);
      grid(() => {
        for (let j = -n; j <= n; j++) {
          const w = Math.floor((n - Math.abs(j)) / (Math.abs(j) + 1));
          ctx.fillStyle = base;
          ctx.fillRect(x - w - 1, y + j, w * 2 + 3, 1);
        }
        ctx.fillStyle = core;
        ctx.fillRect(x - n, y, 2 * n + 1, 1);
        ctx.fillRect(x, y - n, 1, 2 * n + 1);
      });
    }

    function present(out, x = 0, y = 0, w = out.canvas.width, h = out.canvas.height) {
      if (map) {
        const data = ctx.getImageData(0, 0, width, height);
        map(data.data);
        resolved.getContext('2d').putImageData(data, 0, 0);
      }
      out.save();
      out.imageSmoothingEnabled = false;
      out.drawImage(resolved, x, y, w, h);
      out.restore();
    }
    return { ctx, width, height, rect, stamp, line, oval, poly, dither, glint, present };
  }

  // Each row holds the frame and scalar channels of a pose. Snap once
  // after sampling all channels, then attach the prop at that same joint.
  function sample(keys, frame, { loop = true, hold = 1 } = {}) {
    if (
      !Number.isFinite(frame) ||
      !Number.isInteger(hold) ||
      hold < 1 ||
      keys.length < 2 ||
      !keys.every(
        (row, i) =>
          Array.isArray(row) &&
          row.length >= 2 &&
          row.length === keys[0].length &&
          row.every(Number.isFinite) &&
          (!i || row[0] > keys[i - 1][0]),
      )
    ) {
      throw RangeError('Use ordered poses of equal length and a positive integer exposure');
    }
    const first = keys[0][0],
      last = keys.at(-1)[0],
      span = last - first;
    const tick = Math.floor((frame - first) / hold) * hold;
    const n = loop ? first + (((tick % span) + span) % span) : Math.min(last, Math.max(first, first + tick));
    const i = keys.findIndex((row) => row[0] > n);
    if (i < 0) return keys.at(-1).slice();
    const a = keys[i - 1],
      b = keys[i],
      t = (n - a[0]) / (b[0] - a[0]);
    return a.map((value, j) => value + (b[j] - value) * t);
  }
  function grip(x, y, angle) {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const u = Math.round(x),
      v = Math.round(y);
    return (along, across = 0) => [
      u + Math.round(s * along + c * across),
      v + Math.round(-c * along + s * across),
    ];
  }
  globalThis.RezicsPixel = Object.freeze({ create, cycle, paletteMap, sprite, sample, grip });
})();

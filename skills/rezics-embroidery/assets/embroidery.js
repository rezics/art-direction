// SPDX-License-Identifier: AGPL-3.0-only
// Draft a pattern once, then sew or unpick it at any frame.
(() => {
  'use strict';
  const DEG = Math.PI / 180;
  const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  function positive(n) {
    if (!Number.isFinite(n) || n <= 0) throw RangeError('Supply a positive finite stitch size');
    return n;
  }

  // A single absolute SVG contour or a list of pairs in the same sketch space.
  function contour(path, step = 3) {
    if (typeof path !== 'string') {
      if (
        !Array.isArray(path) ||
        !path.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))
      )
        throw TypeError('Expected a contour of [x,y] points');
      return path.slice();
    }
    positive(step);
    const tokens = path.match(/[A-Za-z]|[-+]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?/g) || [];
    const out = [];
    let i = 0,
      op;
    while (i < tokens.length) {
      if (/^[a-z]$/i.test(tokens[i])) op = tokens[i++];
      if (op === 'Z' && out.length && i === tokens.length) {
        if (distance(out[0], out.at(-1))) out.push(out[0]);
        break;
      }
      if (!['M', 'L', 'Q', 'C'].includes(op) || !out.length !== (op === 'M'))
        throw Error('Use a single absolute M, L, Q, C, Z contour');
      const n = op === 'Q' ? 2 : op === 'C' ? 3 : 1;
      const pts = Array.from({ length: n }, () => [+tokens[i++], +tokens[i++]]);
      if (!pts.flat().every(Number.isFinite)) throw Error('Incomplete point in contour');
      if (n === 1) {
        out.push(pts[0]);
        op = 'L';
        continue;
      }
      pts.unshift(out.at(-1));
      const length = pts.slice(1).reduce((d, p, j) => d + distance(p, pts[j]), 0);
      const count = Math.max(3, Math.ceil(length / step));
      for (let k = 1; k <= count; k++) {
        let curve = pts;
        while (curve.length > 1) curve = curve.slice(1).map((p, j) => mix(curve[j], p, k / count));
        out.push(curve[0]);
      }
    }
    return out;
  }

  function ellipse(x, y, rx, ry = rx, tilt = 0) {
    const u = Math.cos(tilt * DEG),
      v = Math.sin(tilt * DEG);
    return Array.from({ length: 72 }, (_, j) => {
      const a = (j * Math.PI) / 36;
      return [x + rx * u * Math.cos(a) - ry * v * Math.sin(a), y + rx * v * Math.cos(a) + ry * u * Math.sin(a)];
    });
  }

  function resample(path, pitch, closed = false) {
    const pts = contour(path);
    if (pts.length < 2) throw Error('A seam needs two or more points');
    if (closed && distance(pts[0], pts.at(-1))) pts.push(pts[0]);
    const d = [0];
    for (let i = 1; i < pts.length; i++) d.push(d.at(-1) + distance(pts[i - 1], pts[i]));
    const len = positive(d.at(-1));
    const n = Math.max(closed ? 3 : 1, Math.round(len / positive(pitch)));
    let j = 0;
    const out = [];
    for (let k = 0; k < n; k++) {
      const s = (k * len) / n;
      while (d[j + 1] <= s) j++;
      out.push(mix(pts[j], pts[j + 1], (s - d[j]) / (d[j + 1] - d[j])));
    }
    if (!closed) out.push(pts.at(-1));
    return out;
  }

  function rows(path, { angle = 0, pitch = 3, span = 36 } = {}) {
    positive(span);
    const u = Math.cos(angle * DEG),
      v = Math.sin(angle * DEG);
    const pts = contour(path).map(([x, y]) => [x * u + y * v, -x * v + y * u]);
    if (pts.length < 3) throw Error('A field needs a closed area');
    const ys = pts.map((p) => p[1]);
    const lo = Math.min(...ys),
      hi = Math.max(...ys);
    const count = Math.max(1, Math.round((hi - lo) / positive(pitch)));
    const lines = [];
    for (let k = 0; k < count; k++) {
      const y = lo + ((hi - lo) * (k + 0.5)) / count;
      const xs = [];
      for (let j = 0; j < pts.length; j++) {
        const [x0, y0] = pts[j],
          [x1, y1] = pts[(j + 1) % pts.length];
        if ((y0 <= y && y < y1) || (y1 <= y && y < y0)) xs.push(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      const row = [];
      for (let j = 0; j < xs.length; j += 2) {
        let a = xs[j],
          end = xs[j + 1];
        let b = (Math.floor(a / span) + ((k * 0.413) % 1)) * span;
        if (b < a + span * 0.25) b += span;
        while (a < end) {
          if (b > end - span * 0.25) b = end;
          if (b - a > pitch * 0.28)
            row.push([
              [a * u - y * v, a * v + y * u],
              [b * u - y * v, b * v + y * u],
            ]);
          a = b;
          b += span;
        }
      }
      lines.push(...(k % 2 ? row.reverse() : row));
    }
    return lines;
  }

  function crossbars(path, { width = 12, pitch = 3, closed = false } = {}) {
    const p = resample(path, pitch, closed);
    const bars = p.map(([x, y], i) => {
      const a = p[i - 1] || (closed ? p.at(-1) : p[0]);
      const b = p[i + 1] || (closed ? p[0] : p.at(-1));
      const w = typeof width === 'function' ? width(i / (p.length - 1)) : width;
      const r = (w * 0.5) / Math.max(0.001, distance(a, b));
      const dx = (a[1] - b[1]) * r,
        dy = (b[0] - a[0]) * r;
      return [
        [x - dx, y - dy],
        [x + dx, y + dy],
      ];
    });
    const fan = [];
    bars.forEach(([a, b], i) => {
      fan.push([a, b]);
      if (!closed && i === bars.length - 1) return;
      const [c, d] = bars[(i + 1) % bars.length];
      const n = Math.ceil(Math.max(distance(a, c), distance(b, d)) / (1.36 * pitch));
      for (let k = 1; k < n; k++) fan.push([mix(a, c, k / n), mix(b, d, k / n)]);
    });
    return fan;
  }

  // Compile each visible prefix into paths. The cache belongs to this pattern only.
  function compile(lines, n) {
    const body = new Path2D(),
      groove = new Path2D(),
      fleck = new Path2D();
    const glints = new Map(),
      shade = new Path2D();
    for (let j = 0; j < n; j++) {
      const [a, b] = lines[j];
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        len = Math.hypot(dx, dy);
      if (len < 0.01) continue;
      const segment = (path, lo, hi) => {
        path.moveTo(a[0] + lo * dx, a[1] + lo * dy);
        path.lineTo(a[0] + hi * dx, a[1] + hi * dy);
      };
      const tuck = Math.min(0.19, 0.95 / len);
      const tilt = (Math.round((8 * Math.atan2(dy, dx)) / Math.PI) + 8) % 8;
      if (!glints.has(tilt)) glints.set(tilt, new Path2D());
      const variation = 0.5 + 0.5 * Math.sin(j * 138.413);
      segment(body, tuck, 1 - tuck);
      segment(groove, 0.02, 0.98);
      if (variation > 0.66) segment(shade, tuck, 1 - tuck);
      segment(glints.get(tilt), tuck + 0.15 * variation, 1 - tuck - 0.1 * variation);
      segment(fleck, 0.24 + 0.33 * variation, 0.42 + 0.32 * variation);
    }
    return { body, groove, glints, fleck, shade };
  }

  class Pattern {
    constructor(pitch = 3) {
      this.pitch = positive(pitch);
      this.layers = [];
    }
    // Project a pattern into a moving panel without invalidating cached stitches.
    paths() {
      return this.layers.map(({ lines, color, when, thread }) => ({
        lines: lines.map(([a, b]) => [[...a], [...b]]),
        color,
        when: [...when],
        thread,
      }));
    }
    lay(lines, color, { when = [0, 0], thread = this.pitch } = {}) {
      if (!when.every(Number.isFinite) || when.length !== 2 || when[1] < when[0])
        throw Error('Use [start, finish] in ascending order');
      this.layers.push({ lines, color, when, thread: positive(thread) });
      return this;
    }
    fill(path, color, opts = {}) {
      return this.lay(rows(path, { pitch: this.pitch, ...opts }), color, opts);
    }
    satin(path, color, opts = {}) {
      return this.lay(crossbars(path, { pitch: this.pitch, ...opts }), color, opts);
    }
    run(path, color, opts = {}) {
      const { length = 14, gap = 0.18, closed = false } = opts;
      const pts = resample(path, length, closed);
      if (closed) pts.push(pts[0]);
      return this.lay(
        pts.slice(1).map((p, i) => [pts[i], mix(pts[i], p, 1 - gap)]),
        color,
        opts,
      );
    }
    paint(ctx, { progress = 1, loft = 1, light = -50, shine = 0.62, cacheScale = 0 } = {}) {
      // Completed work moves with its cloth. Cache static motifs as a whole,
      // or one finished pass at a time during construction.
      const stamp = (holder, layers) => {
        const key = [cacheScale, loft, light, shine, layers.length].join('/');
        if (holder.stamp?.key !== key) {
          let x = Infinity,
            y = Infinity,
            right = -Infinity,
            bottom = -Infinity;
          for (const layer of layers) {
            const bleed = layer.thread * loft + 1;
            for (const line of layer.lines)
              for (const [a, b] of line) {
                x = Math.min(x, a - bleed);
                y = Math.min(y, b - bleed);
                right = Math.max(right, a + bleed);
                bottom = Math.max(bottom, b + bleed);
              }
          }
          if (!Number.isFinite(x)) return;
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil((right - x) * cacheScale);
          canvas.height = Math.ceil((bottom - y) * cacheScale);
          const g = canvas.getContext('2d');
          g.scale(cacheScale, cacheScale);
          g.translate(-x, -y);
          const block = new Pattern(this.pitch);
          block.layers = layers;
          block.paint(g, { progress: Infinity, loft, light, shine });
          holder.stamp = { key, canvas, x, y };
        }
        const { canvas, x, y } = holder.stamp;
        ctx.drawImage(canvas, x, y, canvas.width / cacheScale, canvas.height / cacheScale);
      };
      if (cacheScale > 0 && progress >= 0 && this.layers.every((l) => l.when[1] === 0))
        return stamp(this, this.layers);
      ctx.save();
      const alpha = ctx.globalAlpha;
      ctx.lineCap = 'round';
      const stroke = (path, ink, w, strength = 1) => {
        ctx.globalAlpha = alpha * Math.min(1, Math.max(0, strength));
        ctx.strokeStyle = ink;
        ctx.lineWidth = w;
        ctx.stroke(path);
      };
      for (const layer of this.layers) {
        const {
          lines,
          when: [a, b],
          color,
          thread,
        } = layer;
        const n =
          progress >= b ? lines.length : progress <= a ? 0 : Math.round((lines.length * (progress - a)) / (b - a));
        if (!n) continue;
        if (cacheScale > 0 && n === lines.length && n > 12) {
          ctx.globalAlpha = alpha;
          stamp(layer, [layer]);
          continue;
        }
        if (layer.count !== n) {
          layer.paths = compile(lines, n);
          layer.count = n;
        }
        const { body, groove, glints, fleck, shade } = layer.paths;
        const width = thread * loft;
        stroke(groove, '#100e22', width * 1.22, 0.69);
        stroke(body, color, width * 0.88);
        stroke(shade, '#28172a', width * 0.83, 0.13);
        for (const [tilt, path] of glints) {
          const incidence = Math.sin((tilt * Math.PI) / 8 - light * DEG) ** 2;
          stroke(path, '#fff4dc', width * 0.53, shine * (0.11 + 0.54 * incidence));
        }
        stroke(fleck, '#fff8df', width * 0.32, shine * 0.36);
      }
      ctx.restore();
    }
  }

  function pad(ctx, path, color, { height = 5, edge = '#181529', shadow = 10 } = {}) {
    const plate = new Path2D();
    contour(path).forEach(([x, y], i) => (i ? plate.lineTo(x, y) : plate.moveTo(x, y)));
    plate.closePath();
    const matrix = ctx.getTransform();
    const pixel = Math.hypot(matrix.a, matrix.b);
    ctx.save();
    ctx.translate(0, height);
    ctx.shadowColor = '#0b0719aa';
    ctx.shadowBlur = shadow * pixel;
    ctx.shadowOffsetY = height * pixel;
    ctx.fillStyle = edge;
    ctx.fill(plate);
    ctx.restore();
    ctx.save();
    ctx.fillStyle = color;
    ctx.fill(plate);
    ctx.restore();
  }

  // A small seamless twill tile keeps a moving camera independent of pixel density.
  let twill;
  function cloth(ctx, x, y, w, h, color, grain = 1, texture = 0.46) {
    if (!twill) {
      twill = document.createElement('canvas');
      twill.width = twill.height = 192;
      const g = twill.getContext('2d');
      g.lineCap = 'round';
      for (let i = -1; i <= 32; i++) {
        for (let j = -1; j <= 32; j++) {
          const k = (i + j + 4) % 4;
          const px = 6 * i,
            py = 6 * j;
          g.strokeStyle = k ? '#07132848' : '#08132785';
          g.lineWidth = 5;
          g.beginPath();
          g.moveTo(px, py);
          g.lineTo(px + (k ? 2 : 4), py + (k ? 4 : 1));
          g.stroke();
          g.strokeStyle = k === 1 ? '#ffeccd32' : '#fffeea16';
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(px - 0.6, py);
          g.lineTo(px + (k ? 0.5 : 3), py + (k ? 2.4 : 0));
          g.stroke();
        }
      }
    }
    ctx.save();
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    const pattern = ctx.createPattern(twill, 'repeat');
    pattern.setTransform(new DOMMatrix().scale(positive(grain) * 0.5));
    ctx.globalAlpha *= texture;
    ctx.fillStyle = pattern;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  globalThis.RezicsEmbroidery = Object.freeze({
    contour,
    ellipse,
    resample,
    rows,
    crossbars,
    Pattern,
    cloth,
    pad,
  });
})();

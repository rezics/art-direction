// SPDX-License-Identifier: AGPL-3.0-only
// REZICS • pressure, split hairs and capillary spread on warm paper
(() => {
  'use strict';
  const limit = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
  const TAU = Math.PI * 2;
  function random(seed = 1) {
    let n = seed | 0;
    return () => {
      n = (n + 0x6d2b79f5) | 0;
      let t = Math.imul(n ^ (n >>> 15), 1 | n);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Subdivide on the paper. Neighboring pigment grains share the larger eddies.
  function coast(points, spread, rand) {
    const out = [];
    function divide(a, b, depth, turbulence) {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        d = Math.hypot(dx, dy);
      if (depth > 8 || d < Math.max(1, spread * 0.26)) {
        out.push(a);
        return;
      }
      const shift = ((rand() + rand() - 1) * Math.min(turbulence, d * 0.42)) / d;
      const mid = [(a[0] + b[0]) / 2 - dy * shift, (a[1] + b[1]) / 2 + dx * shift];
      divide(a, mid, depth + 1, turbulence * 0.73);
      divide(mid, b, depth + 1, turbulence * 0.73);
    }
    points.forEach((a, i) => divide(a, points[(i + 1) % points.length], 0, spread));
    return out;
  }
  function spline(a, b, c, d, t) {
    return b + t * 0.5 * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  }
  function sweep(points, fraction, step) {
    const length = [];
    let full = 0;
    for (let i = 1; i < points.length; i++) {
      full += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
      length.push(full);
    }
    let before = 0,
      remaining = full * limit(fraction);
    const strip = [];
    for (let i = 0; i < length.length && remaining > 0; i++) {
      const a = points[Math.max(i - 1, 0)],
        b = points[i],
        c = points[i + 1],
        d = points[Math.min(i + 2, points.length - 1)];
      const span = length[i] - before;
      if (!span) continue;
      const count = Math.max(3, Math.ceil(span / step)),
        end = Math.min(remaining / span, 1);
      for (let j = i && strip.length ? 1 : 0; j <= Math.ceil(end * count); j++) {
        const t = Math.min(end, j / count);
        const x = spline(a[0], b[0], c[0], d[0], t),
          y = spline(a[1], b[1], c[1], d[1], t);
        const r = Math.max(0, spline(a[2] ?? 1, b[2] ?? 1, c[2] ?? 1, d[2] ?? 1, t) / 2);
        strip.push({ x, y, r });
      }
      before = length[i];
      remaining -= span;
    }
    for (let i = 0; i < strip.length; i++) {
      const a = strip[Math.max(i - 1, 0)],
        b = strip[Math.min(i + 1, strip.length - 1)];
      const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      strip[i].nx = (a.y - b.y) / length;
      strip[i].ny = (b.x - a.x) / length;
    }
    return strip;
  }

  let fibers;
  function paperTile() {
    if (fibers) return fibers;
    fibers = document.createElement('canvas');
    fibers.width = fibers.height = 896;
    const c = fibers.getContext('2d'),
      rand = random(743);
    const bits = c.createImageData(896, 896),
      px = bits.data;
    for (let i = 0; i < px.length; i += 4) {
      const v = rand() + rand() + rand() - 1.5;
      px[i] = v > 0 ? 255 : 55;
      px[i + 1] = v > 0 ? 253 : 43;
      px[i + 2] = v > 0 ? 241 : 30;
      px[i + 3] = Math.round(Math.abs(v) * 29);
    }
    c.putImageData(bits, 0, 0);
    c.lineWidth = 0.86;
    for (let i = 0; i < 5200; i++) {
      const x = rand() * 896,
        y = rand() * 896,
        a = TAU * rand(),
        l = 3 + Math.pow(rand(), 3) * 39;
      c.strokeStyle = rand() < 0.5 ? '#ffe9ab35' : '#6e503014';
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(
        x + (Math.cos(a) * l) / 2 + 2,
        y + (Math.sin(a) * l) / 2 - 1,
        x + Math.cos(a) * l,
        y + Math.sin(a) * l,
      );
      c.stroke();
    }
    return fibers;
  }

  function create(ctx, seed = 1) {
    const next = random(seed);
    const stream = () => random(next() * 4294967296);
    function paper({ width = 960, height = 540, color = '#f5f1e6', grain = 0 } = {}) {
      ctx.save();
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      if (grain) tooth(grain, width, height);
    }
    function tooth(strength = 0.65, width = 960, height = 540) {
      if (strength <= 0) return;
      ctx.save();
      const pattern = ctx.createPattern(paperTile(), 'repeat');
      pattern.setTransform(new DOMMatrix().scale(0.56));
      ctx.globalAlpha *= limit(strength);
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
    function shape(points, color, opacity) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.globalAlpha = limit(opacity);
      ctx.fill();
    }
    function wash(points, { color = '#162222', opacity = 0.55, edge = 2, bleed = 1 } = {}) {
      const rand = stream();
      if (points.length < 3 || opacity <= 0) return;
      const alpha = ctx.globalAlpha * limit(opacity);
      const bank = edge > 0 ? coast(points, edge, rand) : points;
      ctx.save();
      if (bleed > 0) {
        ctx.lineJoin = 'round';
        ctx.strokeStyle = color;
        for (const scale of [2.1, 1, 0.52]) {
          shape(coast(bank, bleed * scale, rand), color, alpha * 0.078);
          ctx.lineWidth = bleed * scale;
          ctx.stroke();
        }
      }
      shape(bank, color, alpha * (bleed > 0 ? 0.82 + 0.18 * opacity : 1));
      ctx.restore();
    }
    function bloom(x, y, rx, ry, { angle = 0, edge = Math.min(rx, ry) * 0.23, ...opts } = {}) {
      const points = [];
      for (let j = 0; j < 13; j++) {
        const a = (TAU * j) / 13;
        const u = rx * Math.cos(a),
          v = ry * Math.sin(a);
        points.push([
          x + u * Math.cos(angle) - v * Math.sin(angle),
          y + u * Math.sin(angle) + v * Math.cos(angle),
        ]);
      }
      wash(points, { edge, ...opts });
    }
    function stroke(points, { color = '#14201f', opacity = 0.96, dry = 0.13, bleed = 0.4, progress = 1 } = {}) {
      const rand = stream();
      if (points.length < 2 || opacity <= 0 || progress <= 0) return;
      const width = Math.max(...points.map((p) => p[2] ?? 1));
      if (width <= 0) return;
      const strip = sweep(points, progress, limit(width * 0.14, 1.5, 4));
      if (strip.length < 2) return;
      const alpha = ctx.globalAlpha * limit(opacity);
      const split = limit(dry);
      ctx.save();
      ctx.fillStyle = color;
      function ribbon(left, right, rough, soak, ink, first = 0, last = strip.length - 1) {
        ctx.beginPath();
        function hair(i, side, direction) {
          const { x, y, r, nx, ny } = strip[i];
          const reach =
            side * r + direction * (Math.min(r, 3.6) * rough * (rand() - 0.5) + soak * (0.15 + rand()));
          ctx.lineTo(x + nx * reach, y + ny * reach);
        }
        for (let i = first; i <= last; i++) hair(i, left, -1);
        for (let i = last; i >= first; i--) hair(i, right, 1);
        ctx.closePath();
        ctx.globalAlpha = limit(alpha * ink);
        ctx.fill();
      }
      if (bleed > 0 && width > 1.6) {
        ribbon(-1, 1, 0.36, bleed * 1.7, 0.145 * (1 - split));
        ribbon(-1, 1, 0.3, bleed * 0.63, 0.28 * (1 - split));
      }
      if (width < 3 || split < 0.03) ribbon(-1, 1, 0.15 + split * 0.65, 0, 1 - 0.32 * split);
      else {
        const count = Math.ceil(limit(width * 1.34, 6, 52));
        ribbon(-1 + 0.18 * split, 1 - 0.18 * split, 0.38 + split * 0.9, 0, Math.pow(1 - split, 1.45));
        // A split tuft leaves narrow paper channels. Individual hairs run out of ink.
        for (let i = 0; i < count; i++) {
          const l = -1 + (2 * (i + rand() * 0.4)) / count;
          const w = (2 / count) * (0.74 + rand() * 0.72) * (1 - 0.6 * split);
          const first = Math.floor(strip.length * Math.pow(rand(), 6) * split * 0.75);
          const last = strip.length - 1 - Math.floor(strip.length * Math.pow(rand(), 4) * split * 0.78);
          if (last > first) ribbon(l, l + w, 0.11, 0, 0.22 + rand() * 0.7, first, last);
        }
      }
      ctx.restore();
    }
    return Object.freeze({ paper, tooth, stroke, wash, bloom });
  }

  globalThis.RezicsInk = Object.freeze({ create, random });
})();

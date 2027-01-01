// SPDX-License-Identifier: AGPL-3.0-only
// REZICS Dry Ink · paths and timing use logical drawing units throughout.
(() => {
  'use strict';
  const clamp = (t) => Math.max(0, Math.min(1, t));
  const mix = (a, b, t) => a + (b - a) * t;
  const mod = (t, period) => ((t % period) + period) % period;
  const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

  function random(seed) {
    let n = (seed | 0) ^ 0x731b61a5;
    return () => {
      n = (Math.imul(n, 1664525) + 1013904223) | 0;
      return (n >>> 0) / 4294967296;
    };
  }

  // Interpolate through the knots, then reparameterize by travelled distance.
  // Unequal knot spacing must not change pressure rhythm or the length of a skip.
  function rail(points, { bend = 1, steps = 14 } = {}) {
    if (!points.length) throw Error('Dry ink needs a point on its rail');
    const pts = points.filter((p, i) => !i || distance(p, points[i - 1]) > 1e-6);
    const vertices = [pts[0].slice()],
      lengths = [0];
    let length = 0;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1],
        q = pts[i];
      const start = pts[i - 2] || p,
        end = pts[i + 1] || q;
      const d = distance(p, q);
      const w = (bend * d) / (d + distance(p, start));
      const v = (bend * d) / (d + distance(q, end));
      const count = bend && pts.length > 2 ? Math.max(1, Math.round(steps)) : 1;
      for (let j = 1; j <= count; j++) {
        const t = j / count,
          s = t * t * (3 - 2 * t);
        const xy = [0, 1].map(
          (k) =>
            mix(p[k], q[k], s) +
            w * t * (1 - t) * (1 - t) * (q[k] - start[k]) -
            v * t * t * (1 - t) * (end[k] - p[k]),
        );
        length += distance(vertices[vertices.length - 1], xy);
        vertices.push(xy);
        lengths.push(length);
      }
    }
    function point(t) {
      if (t <= 0 || !length) return vertices[0].slice();
      if (t >= 1) return vertices[vertices.length - 1].slice();
      let a = 0,
        b = lengths.length - 1;
      const u = t * length;
      while (b - a > 1) {
        const m = (a + b) >> 1;
        if (lengths[m] < u) a = m;
        else b = m;
      }
      const v = (u - lengths[a]) / (lengths[b] - lengths[a]);
      return [mix(vertices[a][0], vertices[b][0], v), mix(vertices[a][1], vertices[b][1], v)];
    }
    function angle(t) {
      const radius = Math.min(0.024, 1.2 / (length || 1));
      const p = point(clamp(t) - radius),
        q = point(clamp(t) + radius);
      return Math.atan2(q[1] - p[1], q[0] - p[0]);
    }
    function at(t, offset = 0) {
      const p = point(t);
      if (!offset) return p;
      const a = angle(t);
      return [p[0] - offset * Math.sin(a), p[1] + offset * Math.cos(a)];
    }
    return { length, at, angle };
  }

  const asRail = (line) => (Array.isArray(line) ? rail(line) : line);
  const path = (d) => (typeof d === 'string' ? new Path2D(d) : d);

  // A shadow slab can run past the cut edge. Only the master shape needs to fit.
  function planes(ctx, silhouette, color, layers = []) {
    const shape = path(silhouette);
    ctx.save();
    try {
      ctx.fillStyle = color;
      ctx.fill(shape);
      if (layers.length) {
        ctx.clip(shape);
        for (const [fill, d] of layers) {
          ctx.fillStyle = fill;
          ctx.fill(path(d));
        }
      }
    } finally {
      ctx.restore();
    }
  }

  function value(profile, t) {
    if (typeof profile === 'number') return profile;
    if (typeof profile === 'function') return profile(t);
    const pos = clamp(t) * (profile.length - 1),
      i = Math.floor(pos);
    return mix(profile[i], profile[Math.min(i + 1, profile.length - 1)], pos - i);
  }

  // Keep the two edges independent. Offset is a signed distance, pressure is
  // relative to nib width. Both are evaluated along the entire rail.
  function section(line, from, to, width, pressure, offset, spacing) {
    const count = Math.max(4, Math.ceil(((to - from) * line.length) / spacing));
    const row = [];
    let previous = line.at(from),
      p = previous;
    for (let i = 0; i <= count; i++) {
      const t = mix(from, to, i / count);
      const next = i === count ? p : line.at(mix(from, to, (i + 1) / count));
      const dx = next[0] - previous[0],
        dy = next[1] - previous[1];
      const norm = Math.sqrt(dx * dx + dy * dy) || 1;
      const nx = -dy / norm,
        ny = dx / norm,
        h = value(offset, t);
      const w = Math.max(0, value(pressure, t) * width);
      row[i] = [p[0] + h * nx, p[1] + h * ny, nx, ny, w];
      previous = p;
      p = next;
    }
    return row;
  }

  function band(ctx, line, { color = '#15212b', width = 12, pressure = 1, offset = 0, from = 0, to = 1 } = {}) {
    const track = asRail(line);
    if (to <= from || !track.length || width <= 0) return;
    const row = section(track, clamp(from), clamp(to), width, pressure, offset, 2.6);
    const strip = new Path2D();
    for (const [x, y, nx, ny, w] of row) strip.lineTo(x + nx * w * 0.5, y + ny * w * 0.5);
    for (let i = row.length - 1; i >= 0; i--) {
      const [x, y, nx, ny, w] = row[i];
      strip.lineTo(x - nx * w * 0.5, y - ny * w * 0.5);
    }
    strip.closePath();
    planes(ctx, strip, color);
  }

  // Deposit bundles of bristles and leave actual paper between them. All
  // fibres share the backbone of the mark. Their heads and tails run dry
  // independently. A stable seed anchors those misses to a particular pen.
  function stroke(
    ctx,
    line,
    {
      color = '#15212b',
      width = 4,
      dry = 0.56,
      spans = [[0, 1]],
      pressure = [0.12, 0.94, 1, 0.72, 0.03],
      offset = 0,
      seed = 1,
    } = {},
  ) {
    const track = asRail(line);
    if (width <= 0 || !track.length) return;
    dry = clamp(dry);
    ctx.save();
    ctx.fillStyle = color;
    const mark = new Path2D();
    for (let s = 0; s < spans.length; s++) {
      const [a, b] = spans[s].map(clamp);
      if (b <= a) continue;
      const rand = random(seed + 733 * s),
        grainAt = random(seed + 733 * s + 71387);
      const row = section(track, a, b, width, pressure, offset, 2.85 + Math.min(width, 20) * 0.105);
      const n = row.length - 1;
      const lanes = Math.min(16, Math.max(1, Math.ceil(width * 0.48)));
      const drift = rand() * 6.28;
      for (let i = 0; i <= n; i++) {
        const p = row[i],
          t = i / n;
        const amount =
          dry *
          Math.min(1.65, 0.28 + width * 0.065) *
          (0.57 * Math.sin(drift + 14 * t) + 0.28 * Math.sin(26 * t - drift) + 0.6 * (grainAt() - 0.5));
        p[0] += p[2] * amount;
        p[1] += p[3] * amount;
        p[4] *= 1 + dry * (grainAt() - 0.5) * Math.min(0.16, 2.3 / width);
      }
      const reverse = new Float64Array(2 * (n + 1));
      function streak(start, end, center, fraction, grain, fade) {
        for (let i = start; i <= end; i++) {
          const [x, y, nx, ny, w] = row[i];
          const t = (i - start) / (end - start);
          const tip = 1 - fade * Math.pow(Math.abs(2 * t - 1), 4);
          const r = w * fraction * (0.5 + grain * (grainAt() - 0.5) * 0.31) * tip;
          const h = w * center + grain * Math.min(0.37, w * 0.052) * (grainAt() - 0.5);
          if (i === start) mark.moveTo(x + nx * (h + r), y + ny * (h + r));
          else mark.lineTo(x + nx * (h + r), y + ny * (h + r));
          reverse[2 * i] = x + nx * (h - r);
          reverse[2 * i + 1] = y + ny * (h - r);
        }
        for (let i = end; i >= start; i--) mark.lineTo(reverse[2 * i], reverse[2 * i + 1]);
        mark.closePath();
      }
      if (dry < 0.015) {
        streak(0, n, 0, 1, 0, 0);
        continue;
      }
      // Wet reservoir at the heel, opening to individual filaments at the toe.
      if (dry < 0.88) streak(0, n, 0, 1 - dry * 1.13, dry, Math.min(1, 1.35 * dry));
      for (let k = 0; k < lanes; k++) {
        const center = (k + 0.5) / lanes - 0.5;
        const edge = Math.abs(center) * 2;
        const fade = dry * (0.4 + 0.6 * edge);
        const fraction = (1.29 - dry * (0.25 + rand() * 0.59)) / lanes;
        const head = Math.floor(n * rand() * 0.15 * fade);
        const tail = n - Math.floor(n * rand() * 0.32 * fade);
        if (n > 9 && rand() < fade * 0.89) {
          const split = Math.floor(mix(head, tail, 0.21 + rand() * 0.56));
          const skip = Math.max(1, Math.round(n * fade * rand() * 0.24));
          if (split > head) streak(head, split, center, fraction, dry, 0.82);
          if (tail > split + skip) streak(split + skip, tail, center, fraction, dry, 0.98);
        } else streak(head, tail, center, fraction, dry, Math.min(0.96, fade * 1.63));
      }
      const hairs = Math.round(dry * Math.min(25, 1 + width * 0.94 + n * 0.042));
      for (let k = 0; k < hairs; k++) {
        const side = rand() < 0.5 ? 1 : -1;
        const start = Math.floor(n * 0.96 * rand());
        const end = Math.min(n, start + 1 + Math.floor(n * (0.03 + rand() ** 2 * 0.44)));
        const center = side * (0.5 + dry * (rand() ** 2 * 0.26 + 0.045));
        streak(start, end, center, Math.min(0.22, (0.42 + rand() * 1.1) / width), 1, 0.96);
      }
    }
    ctx.fill(mark);
    ctx.restore();
  }

  // A trajectory carries short companion cuts on either side. Each segment
  // runs tangent to the same route as the moving subject.
  function drag(
    ctx,
    line,
    { color = '#15212b', width = 10, spread = 28, count = 7, dry = 0.75, seed = 1, from = 0, to = 1 } = {},
  ) {
    const track = asRail(line),
      rand = random(seed);
    for (let i = 0; i < count; i++) {
      const side = i ? (i % 2 ? 1 : -1) * ((i + rand()) / count) : 0;
      const a = i ? mix(from, to, rand() * 0.64) : from;
      const b = i ? mix(a, to, 0.32 + rand() * 0.68) : to;
      stroke(ctx, track, {
        color,
        width: width * (i ? 0.08 + rand() * 0.34 : 1),
        dry,
        spans: [[a, b]],
        offset: (t) => side * spread * (1.16 - 0.65 * t),
        pressure: (t) => value([0.02, 0.37, 1, 0.14], (t - a) / (b - a)),
        seed: seed + i * 17,
      });
    }
  }

  // Exposure ranges are inclusive. A held contact takes precedence. Restart
  // cadence at the next frame so a breakdown cannot borrow the previous hold.
  function expose(frame, { step = 2, ones = [], holds = [], loop = 0 } = {}) {
    const f = Math.floor(loop ? mod(frame, loop) : frame);
    let start = 0;
    for (const [a, b] of holds) {
      if (f >= a && f <= b) return a;
      if (b < f) start = Math.max(start, b + 1);
    }
    for (const [a, b] of ones) {
      if (f >= a && f <= b) return f;
      if (b < f) start = Math.max(start, b + 1);
    }
    return f - mod(f - start, Math.max(1, Math.round(step)));
  }

  function key(frame, keys) {
    if (frame <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [a, p, ease = 'smooth'] = keys[i - 1],
        [b, q] = keys[i];
      if (frame >= b) continue;
      const t = (frame - a) / (b - a);
      const u =
        ease === 'hold'
          ? 0
          : ease === 'in'
            ? t * t
            : ease === 'out'
              ? t * (2 - t)
              : ease === 'linear'
                ? t
                : t * t * (3 - 2 * t);
      return Array.isArray(p) ? p.map((v, k) => mix(v, q[k], u)) : mix(p, q, u);
    }
    return keys[keys.length - 1][1];
  }

  // Register local drawing coordinates at a world-space contact. The same
  // transform produces endpoints for ropes, shadows and other dependent work.
  function mount(at, pivot = [0, 0], angle = 0, scale = 1) {
    const [sx, sy] = Array.isArray(scale) ? scale : [scale, scale];
    const a = Math.cos(angle),
      b = Math.sin(angle);
    function point(p) {
      const x = (p[0] - pivot[0]) * sx,
        y = (p[1] - pivot[1]) * sy;
      return [at[0] + x * a - y * b, at[1] + x * b + y * a];
    }
    function draw(ctx, paint) {
      ctx.save();
      try {
        ctx.translate(at[0], at[1]);
        ctx.rotate(angle);
        ctx.scale(sx, sy);
        ctx.translate(-pivot[0], -pivot[1]);
        paint(ctx);
      } finally {
        ctx.restore();
      }
    }
    return { point, draw };
  }
  globalThis.RezicsDryInk = { rail, planes, band, stroke, drag, expose, key, mount };
})();

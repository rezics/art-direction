// SPDX-License-Identifier: AGPL-3.0-only
// Motion manga. Keep drawing coordinates, the paper screen and exposures independent.
(() => {
  'use strict';
  const TAU = 2 * Math.PI;
  const mix = (a, b, t) => a + (b - a) * t;
  const mod = (v, period) => v - period * Math.floor(v / period);
  const box = (x, y, w, h) => [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ];
  function path(d) {
    if (d instanceof Path2D) return d;
    if (typeof d === 'string') return new Path2D(d);
    const p = new Path2D();
    if (!d.length) return p;
    p.moveTo(...d[0]);
    for (let i = 1; i < d.length; i++) p.lineTo(...d[i]);
    p.closePath();
    return p;
  }
  function ellipse(x, y, rx, ry = rx, angle = 0) {
    const d = new Path2D();
    d.ellipse(x, y, rx, ry, angle, 0, TAU);
    return d;
  }
  // Cut a polygon with two parallel half-planes. Distance is measured normal to the seam.
  function split(poly, [ax, ay], [bx, by], gap = 12) {
    const length = Math.hypot(bx - ax, by - ay);
    if (!length || gap < 0) throw RangeError('Give the cut a direction and a nonnegative gutter.');
    const distance = ([x, y]) => ((ay - by) * (x - ax) + (bx - ax) * (y - ay)) / length;
    return [1, -1].map((sign) => {
      const result = [];
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i],
          b = poly[(i + 1) % poly.length];
        const u = sign * distance(a) - gap / 2,
          v = sign * distance(b) - gap / 2;
        if (u >= 0) result.push(a);
        if (u * v < 0) result.push([mix(a[0], b[0], u / (u - v)), mix(a[1], b[1], u / (u - v))]);
      }
      return result.length >= 3 ? result : [];
    });
  }
  // The curve belongs to the destination key. An exposure holds the drawing, independently of camera moves.
  const easing = {
    linear: (t) => t,
    in: (t) => t * t,
    out: (t) => t * (2 - t),
    soft: (t) => t * t * (3 - 2 * t),
    hold: () => 0,
  };
  function key(frame, keys) {
    if (frame <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [f, value, curve = 'soft'] = keys[i];
      if (frame >= f) continue;
      const [start, from] = keys[i - 1];
      return mix(from, value, easing[curve]((frame - start) / (f - start)));
    }
    return keys[keys.length - 1][1];
  }
  function expose(frame, every = 2, start = 0) {
    if (!(every > 0)) throw RangeError('Exposure duration must be positive.');
    return frame - mod(frame - start, every);
  }
  function dice(seed) {
    let value = seed >>> 0;
    return () => (value = (Math.imul(value, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  // A smooth pen centreline with paper tips. Width samples are full diameters.
  function stroke(points, weight = 1) {
    const d = new Path2D(),
      other = [];
    for (let i = 1; i < points.length; i++) {
      const a = points[Math.max(i - 2, 0)],
        b = points[i - 1],
        c = points[i],
        e = points[Math.min(i + 1, points.length - 1)];
      const samples = Math.min(96, 6 + Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 8));
      const x1 = (c[0] - a[0]) / 2,
        y1 = (c[1] - a[1]) / 2,
        x2 = (e[0] - b[0]) / 2,
        y2 = (e[1] - b[1]) / 2;
      for (let j = i === 1 ? 0 : 1; j <= samples; j++) {
        const t = j / samples,
          s = 1 - t,
          h = t * t * (3 - 2 * t);
        const x = mix(b[0], c[0], h) + s * s * t * x1 - s * t * t * x2;
        const y = mix(b[1], c[1], h) + s * s * t * y1 - s * t * t * y2;
        const dx = 6 * s * t * (c[0] - b[0]) + s * (1 - 3 * t) * x1 + t * (3 * t - 2) * x2;
        const dy = 6 * s * t * (c[1] - b[1]) + s * (1 - 3 * t) * y1 + t * (3 * t - 2) * y2;
        const r = (Math.max(0, mix(b[2], c[2], t)) * weight) / (2 * (Math.hypot(dx, dy) || 1));
        if (i === 1 && !j) d.moveTo(x - r * dy, y + r * dx);
        else d.lineTo(x - r * dy, y + r * dx);
        other.push([x + r * dy, y - r * dx]);
      }
    }
    for (let j = other.length - 1; j >= 0; j--) d.lineTo(...other[j]);
    d.closePath();
    return d;
  }

  function page(ctx, { ink = '#121117', paper = '#fffdf5', weight = 1, pitch = 6 } = {}) {
    const sheet = ctx.getTransform();
    const screens = new Map();
    function layer(draw) {
      ctx.save();
      try {
        return draw();
      } finally {
        ctx.restore();
      }
    }
    function fill(d, color = ink) {
      ctx.fillStyle = color;
      ctx.fill(path(d));
    }
    function line(d, width = 2, color = ink) {
      if (!(width * weight > 0)) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = width * weight;
      ctx.lineJoin = ctx.lineCap = 'round';
      ctx.stroke(path(d));
    }
    function pen(points, color = ink) {
      fill(stroke(points, weight), color);
    }
    function clip(d, draw) {
      return layer(() => {
        ctx.clip(path(d));
        return draw();
      });
    }
    function panel(d, draw, { ground = paper, rule = 4, color = ink } = {}) {
      if (Array.isArray(d) && d.length === 0) return;
      const shape = path(d);
      layer(() => {
        if (ground != null) fill(shape, ground);
        clip(shape, draw);
        line(shape, rule, color);
      });
    }
    function camera({ x = 480, y = 270, cx = 480, cy = 270, zoom = 1, angle = 0 }, draw) {
      return layer(() => {
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.scale(zoom, zoom);
        ctx.translate(-x, -y);
        return draw();
      });
    }
    // A single screen in page coordinates. Above half coverage cut holes out of a solid plate.
    function tone(d, coverage, { step = pitch, angle = Math.PI / 4, color = ink } = {}) {
      if (!(step > 0)) throw RangeError('Dot pitch must be positive.');
      if (coverage <= 0) return;
      if (coverage >= 1) return fill(d, color);
      const id = [coverage, step, angle, color].join('|');
      let screen = screens.get(id);
      if (!screen) {
        const size = Math.min(128, Math.max(12, Math.ceil(Math.hypot(sheet.a, sheet.b) * step * 2)));
        const tile = document.createElement('canvas');
        tile.width = tile.height = size;
        const t = tile.getContext('2d');
        t.fillStyle = color;
        if (coverage > 0.5) t.rect(0, 0, size, size);
        const radius = size * Math.sqrt(Math.min(coverage, 1 - coverage) / Math.PI);
        t.moveTo(size / 2 + radius, size / 2);
        t.arc(size / 2, size / 2, radius, 0, TAU);
        t.fill('evenodd');
        screen = ctx.createPattern(tile, 'repeat');
        screen.setTransform(sheet.rotate((angle * 360) / TAU).scale(step / size));
        screens.set(id, screen);
      }
      clip(d, () => {
        ctx.resetTransform();
        ctx.fillStyle = screen;
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      });
    }
    // Scar hatch with comb-like families, sharpened as they lift off the form.
    function hatch(d, [x, y, w, h], { step = 6, width = 2, angle = -1, seed = 1, color = ink } = {}) {
      if (!(step > 0)) throw RangeError('Hatch pitch must be positive.');
      const rand = dice(seed),
        r = Math.hypot(w, h) / 2;
      clip(d, () => {
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(angle);
        const cuts = new Path2D();
        for (let v = -r; v <= r; v += step) {
          const start = -r * (0.74 + rand() * 0.26),
            end = r * (0.32 + rand() * 0.68);
          const y1 = v + step * 0.2 * (rand() - 0.5);
          const thick = width * weight * (0.65 + rand() * 0.6);
          cuts.moveTo(start, y1);
          cuts.lineTo(start + r * 0.57, y1 + thick);
          cuts.lineTo(end, v);
          cuts.closePath();
        }
        fill(cuts, color);
      });
    }
    function rays(
      [x, y],
      { inner = 90, outer = 800, count = 92, from = 0, to = TAU, width = 7, seed = 1, color = ink } = {},
    ) {
      if (!(inner >= 0 && outer > inner)) throw RangeError('The focal radius must fit inside the rays.');
      const rand = dice(seed),
        blades = new Path2D();
      for (let i = 0; i < count; i++) {
        const a = mix(from, to, (i + rand() * 0.92) / count),
          u = Math.cos(a),
          v = Math.sin(a);
        const start = mix(inner, outer, rand() ** 2 * 0.51);
        const w = width * weight * (0.06 + rand() ** 2);
        blades.moveTo(x + start * u, y + start * v);
        blades.lineTo(x + outer * u - w * v, y + outer * v + w * u);
        blades.lineTo(x + outer * u + w * v, y + outer * v - w * u);
        blades.closePath();
      }
      fill(blades, color);
    }
    // Speed strokes in a local strip. Redraw wrapped heads so they cannot pop at the edge.
    function streaks(
      [x, y, w, h],
      { angle = 0, length = w * 0.55, count = 50, width = 4, seed = 1, travel = 0, color = ink } = {},
    ) {
      if (!(w > 0 && h > 0 && Number.isFinite(length)))
        throw RangeError('Give speed lines a positive strip and finite length.');
      const rand = dice(seed);
      layer(() => {
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(angle);
        ctx.translate(-w / 2, -h / 2);
        clip(box(0, 0, w, h), () => {
          const marks = new Path2D();
          for (let i = 0; i < count; i++) {
            const head = mod(rand() * w + travel, w);
            const v = ((i + rand()) * h) / count,
              size = width * weight * (0.1 + rand() ** 3),
              len = length * (0.12 + 0.88 * rand());
            for (let j = head; j - len < w; j += w) {
              marks.moveTo(j - len, v);
              marks.lineTo(j - 0.11 * len, v - size * 0.5);
              marks.lineTo(j, v);
              marks.lineTo(j - 0.22 * len, v + size * 0.5);
              marks.closePath();
            }
          }
          fill(marks, color);
        });
      });
    }
    return { ink, paper, layer, fill, line, pen, clip, panel, camera, tone, hatch, rays, streaks };
  }
  globalThis.RezicsManga = { page, path, box, ellipse, split, key, expose, stroke };
})();

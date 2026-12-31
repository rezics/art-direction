// SPDX-License-Identifier: AGPL-3.0-only
// All drawing coordinates are local. Positive y points down.
(() => {
  'use strict';
  const tau = 2 * Math.PI;
  const clamp = (x) => Math.max(0, Math.min(1, x));

  function stream(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x9e3779b9) >>> 0;
      let value = Math.imul(state ^ (state >>> 16), 0x21f0aaad);
      value = Math.imul(value ^ (value >>> 15), 0x735a2d97);
      return ((value ^ (value >>> 15)) >>> 0) / 4294967296;
    };
  }

  function hold(t, drawings = 12) {
    if (!Number.isFinite(drawings) || drawings <= 0) throw RangeError('Use a positive drawing rate');
    return Math.floor(t * drawings + 1e-9) / drawings;
  }

  // Rows are [frame, channel1, channel2, ...]. Time-weighted monotone tangents
  // stop at reversals and duplicate values, keeping holds and contacts exact.
  function pose(frame, keys) {
    const n = keys[0]?.length;
    if (
      !Number.isFinite(frame) ||
      !n ||
      n < 2 ||
      keys.some((k, i) => k.length !== n || !k.every(Number.isFinite) || (i && k[0] <= keys[i - 1][0]))
    )
      throw RangeError('Supply a finite frame and equal length rows in ascending frame order');
    const j = keys.findIndex((k) => k[0] >= frame);
    if (j <= 0) return keys[j === 0 ? 0 : keys.length - 1].slice(1);
    const a = keys[j - 1],
      b = keys[j],
      dt = b[0] - a[0],
      t = (frame - a[0]) / dt;
    function tangent(i, channel) {
      if (!i || i === keys.length - 1) return 0;
      const p = keys[i - 1],
        q = keys[i],
        r = keys[i + 1];
      const left = q[0] - p[0],
        right = r[0] - q[0];
      const v = (q[channel] - p[channel]) / left;
      const w = (r[channel] - q[channel]) / right;
      if (v * w <= 0) return 0;
      return (3 * (left + right)) / ((left + 2 * right) / v + (2 * left + right) / w);
    }
    const result = [];
    for (let k = 1; k < n; k++) {
      const base = a[k] + (b[k] - a[k]) * t * t * (3 - 2 * t);
      result.push(base + dt * t * (1 - t) * ((1 - t) * tangent(j - 1, k) - t * tangent(j, k)));
    }
    return result;
  }

  // The nib follows the tangent through curves, even when the stroke curls
  // back on itself. Pressure biases the swell towards the start or end.
  function stroke(ctx, points, ink, weight = 2, pressure = 0.54) {
    if (points.length !== 4) throw Error('Supply the four control points of a cubic curve');
    if (weight <= 0) return;
    const [a, b, c, d] = points;
    const distance = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
    const segments = Math.min(96, 10 + Math.ceil((distance(a, b) + distance(b, c) + distance(c, d)) / 6));
    const nib = new Path2D();
    nib.moveTo(...a);
    const bias = clamp(pressure);
    for (const side of [1, -1]) {
      for (let i = 1; i < segments; i++) {
        const t = side === 1 ? i / segments : 1 - i / segments,
          u = 1 - t;
        const x = u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0];
        const y = u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1];
        const dx = u * u * (b[0] - a[0]) + 2 * u * t * (c[0] - b[0]) + t * t * (d[0] - c[0]);
        const dy = u * u * (b[1] - a[1]) + 2 * u * t * (c[1] - b[1]) + t * t * (d[1] - c[1]);
        const swell = 4.35 * weight * u * t * (u * (1 - bias) + t * bias);
        const w = (side * swell) / (Math.hypot(dx, dy) || 1);
        nib.lineTo(x - w * dy, y + w * dx);
      }
      nib.lineTo(...(side === 1 ? d : a));
    }
    nib.closePath();
    ctx.save();
    ctx.fillStyle = ink;
    ctx.fill(nib);
    ctx.restore();
  }

  function paint(
    ctx,
    outline,
    color,
    { ink = '#241f30', line = 2.8, shade, shadeColor = '#863a45', light, lightColor = '#fff3cd', depth = 1 } = {},
  ) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.fill(outline);
    if (shade || light) {
      ctx.save();
      ctx.clip(outline);
      if (shade) {
        const alpha = ctx.globalAlpha;
        ctx.globalAlpha *= clamp(depth);
        ctx.fillStyle = shadeColor;
        ctx.fill(shade);
        ctx.globalAlpha = alpha;
      }
      if (light) {
        ctx.fillStyle = lightColor;
        ctx.fill(light);
      }
      ctx.restore();
    }
    if (line > 0) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = line;
      ctx.lineJoin = 'round';
      ctx.stroke(outline);
    }
    ctx.restore();
  }

  // A moving strip uses u across the object and t backwards through its
  // recent trajectory. Draw both edges through the same pose function.
  function strip(ctx, point, near, far, center, halfWidth, steps) {
    const mark = new Path2D();
    for (const sign of [1, -1]) {
      for (let j = 0; j <= steps; j++) {
        const t = sign > 0 ? j / steps : 1 - j / steps;
        mark.lineTo(...point(clamp(center + sign * halfWidth(t)), near + (far - near) * t));
      }
    }
    mark.closePath();
    ctx.fill(mark);
  }

  function sweep(ctx, point, { ink = '#ffcc54', reach = 1, end = 0.5, steps = 40, taper = 1, alpha = 1 } = {}) {
    if (reach <= 0 || alpha <= 0) return;
    ctx.save();
    try {
      ctx.fillStyle = ink;
      ctx.globalAlpha *= clamp(alpha);
      // Shrinking towards one edge lets a broad smear follow a moving tip.
      const tip = clamp(end);
      strip(
        ctx,
        (u, t) => {
          const w = clamp(taper) * (t / reach) ** 2;
          return point(u * (1 - w) + tip * w, t);
        },
        0,
        reach,
        0.5,
        () => 0.5,
        Math.min(256, Math.max(2, Math.ceil(steps))),
      );
    } finally {
      ctx.restore();
    }
  }

  function wake(ctx, point, width, { ink = '#282032', seed = 1, spacing = 3.4, minimum = 10, reach = 0.9 } = {}) {
    if (width <= 0 || spacing <= 0 || reach <= 0) return;
    const rnd = stream(seed);
    const n = Math.min(640, Math.ceil(width / spacing));
    ctx.save();
    ctx.fillStyle = ink;
    try {
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n;
        const a = point(u, 0),
          b = point(u, 0.5),
          c = point(u, 1);
        const travel = Math.hypot(a[0] - b[0], a[1] - b[1]) + Math.hypot(b[0] - c[0], b[1] - c[1]);
        const size = (0.48 + 0.48 * rnd()) / n;
        const run = reach * (0.47 + 0.29 * Math.sin(0.33 + i * 1.17) + 0.31 * rnd());
        const split = rnd() > 0.45,
          tip = 0.075 + 0.13 * rnd();
        if (travel < minimum) continue;
        const mark = (from, to, thickness) => {
          const steps = Math.min(72, Math.ceil(((to - from) * travel) / 7) + 2);
          strip(
            ctx,
            point,
            from,
            to,
            u,
            (t) => thickness * (1 - t * t) * (0.84 + 0.16 * Math.cos(15 * t + i)),
            steps,
          );
        };
        if (split) {
          mark(0, run * (1 - tip), size);
          mark(run * (1 - tip * 0.75), run, size * 0.51);
        } else mark(0, run, size);
      }
    } finally {
      ctx.restore();
    }
  }
  function arc(ctx, pivot, inner, outer, previous, current, options) {
    wake(
      ctx,
      (u, t) => {
        const a = current + (previous - current) * t;
        const radius = inner + (outer - inner) * u;
        return [pivot[0] + radius * Math.cos(a), pivot[1] + radius * Math.sin(a)];
      },
      outer - inner,
      options,
    );
  }
  function trail(ctx, from, to, width, options) {
    const dx = from[0] - to[0],
      dy = from[1] - to[1],
      d = Math.hypot(dx, dy);
    if (!d) return;
    wake(
      ctx,
      (u, t) => [to[0] + t * dx + (dy * (u - 0.5) * width) / d, to[1] + t * dy - (dx * (u - 0.5) * width) / d],
      width,
      options,
    );
  }
  function impact(
    ctx,
    x,
    y,
    age,
    { seed = 4, count = 10, radius = 80, life = 0.25, ink = '#f05932', turn = 0 } = {},
  ) {
    if (age < 0 || age >= life) return;
    const rnd = stream(seed),
      s = age / life;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = ink;
    for (let i = 0; i < count; i++) {
      const a = turn + (tau * (i + rnd() * 0.6)) / count;
      const reach = radius * (0.46 + rnd() * 0.56);
      const start = reach * (0.22 + s * 0.9),
        end = start + reach * (1 - s) * 0.63;
      const span = 0.13 * (1 - s) * (0.5 + rnd() * 0.7);
      const p = new Path2D();
      for (const [r, t] of [
        [start, a - span],
        [end, a],
        [start, a + span],
      ])
        p.lineTo(r * Math.cos(t), r * Math.sin(t));
      ctx.fill(p);
    }
    ctx.restore();
  }

  // Positions and orientation come from the same ballistic path. Droplets
  // shrink on their last exposure and vanish at the receiving surface.
  function spray(
    ctx,
    x,
    y,
    age,
    {
      seed = 2,
      count = 16,
      angle = -Math.PI / 2,
      spread = 1.9,
      speed = 480,
      gravity = 940,
      life = 1,
      size = 4,
      floor = Infinity,
      ink = '#f8fff6',
      shade,
      edge = '#175c7d',
      line = 0,
    } = {},
  ) {
    if (age < 0 || age >= life || size <= 0) return;
    const rnd = stream(seed);
    for (let i = 0; i < count; i++) {
      const a = angle + spread * (rnd() - 0.5),
        v = speed * (0.56 + rnd() * 0.63);
      const vx = v * Math.cos(a),
        vy = v * Math.sin(a);
      const r = size * (0.37 + rnd() * 0.8) * clamp(((life - age) * 4) / life);
      const px = x + vx * age,
        py = y + (vy + 0.5 * gravity * age) * age;
      const dy = vy + gravity * age;
      if (dy > 0 && py > floor) continue;
      const stretch = 1 + 1.8 * Math.min(1.4, Math.hypot(vx, dy) / (Math.abs(speed) || 1));
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.atan2(dy, vx));
      const drop = new Path2D();
      drop.moveTo(-r * stretch * 1.4, 0);
      drop.bezierCurveTo(-r, -r * 0.95, r, -r * 1.8, r, 0);
      drop.bezierCurveTo(r, r * 1.5, -r * 0.8, r, -r * stretch * 1.4, 0);
      const cut = new Path2D();
      cut.rect(-r * stretch * 1.5, 0.18 * r, 6 * r, 2 * r);
      paint(ctx, drop, ink, { ink: edge, line, shade: shade && cut, shadeColor: shade });
      ctx.restore();
    }
  }
  globalThis.RezicsCel = Object.freeze({ stroke, paint, hold, pose, sweep, wake, arc, trail, impact, spray });
})();

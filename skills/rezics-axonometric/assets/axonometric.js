// SPDX-License-Identifier: AGPL-3.0-only
// Orthographic, z-up model space. Distances and line widths share one unit.
(() => {
  const { sin, cos, PI, hypot, sqrt, atan2, round, min, max } = Math;
  const rad = PI / 180;
  const ring = (x, y, a, b, n = 32) =>
    Array.from({ length: n }, (_, i) => {
      const t = (2 * PI * i) / n;
      return [x + a * cos(t), y + b * sin(t)];
    });
  function rect(x, y, w, d, radius = 0, steps = 5) {
    const r = min(w / 2, d / 2, max(0, radius));
    const a = w / 2 - r,
      b = d / 2 - r;
    const corners = [
      [a, b],
      [-a, b],
      [-a, -b],
      [a, -b],
    ];
    if (!r) return corners.map(([i, j]) => [x + i, y + j]);
    return corners.flatMap(([u, v], i) =>
      Array.from({ length: steps + 1 }, (_, j) => {
        const t = ((i + j / steps) * PI) / 2;
        return [x + u + r * cos(t), y + v + r * sin(t)];
      }),
    );
  }
  function area(points) {
    return (
      points.reduce((sum, [x, y], i) => {
        const [a, b] = points[(i + 1) % points.length];
        return sum + x * b - y * a;
      }, 0) / 2
    );
  }
  function shade(hex, value) {
    const c = parseInt(hex.slice(1), 16);
    return (
      '#' +
      [16, 8, 0]
        .map((shift) => {
          const n = (c >> shift) & 255;
          return min(255, max(0, round(n * value)))
            .toString(16)
            .padStart(2, '0');
        })
        .join('')
    );
  }

  function camera({ heading = 30, tilt = 30, origin = [480, 300], unit = 54 } = {}) {
    if (!(tilt > 0 && tilt < 90 && unit > 0)) throw RangeError('Use 0 < tilt < 90 and unit > 0');
    const a = heading * rad,
      e = tilt * rad,
      c = cos(a),
      s = sin(a);
    const v = sin(e),
      h = cos(e);
    const project = ([x, y, z = 0]) => [
      origin[0] + unit * (c * x + s * y),
      origin[1] + unit * (v * (s * x - c * y) - h * z),
    ];
    function ground([u, w], z = 0) {
      const across = (u - origin[0]) / unit,
        away = ((w - origin[1]) / unit + h * z) / v;
      return [c * across + s * away, s * across - c * away, z];
    }
    const depth = ([x, y, z = 0]) => h * (s * x - c * y) + v * z;
    return { project, ground, depth, unit, tilt, heading };
  }

  // Use every moving extremum once to keep the camera fixed through playback.
  function fit(points, options = {}, bounds = [24, 24, 912, 492]) {
    const { project } = camera({ ...options, unit: 1, origin: [0, 0] });
    const xy = points.map(project);
    const range = (k) => [min(...xy.map((p) => p[k])), max(...xy.map((p) => p[k]))];
    const [[x0, x1], [y0, y1]] = [range(0), range(1)];
    const [u, v, w, h] = bounds;
    const unit = min(w / (x1 - x0), h / (y1 - y0));
    if (!Number.isFinite(unit) || unit <= 0) throw RangeError('Empty frame');
    return { ...options, unit, origin: [u + (w - unit * (x1 + x0)) / 2, v + (h - unit * (y1 + y0)) / 2] };
  }

  function view(ctx, options = {}) {
    const eye = camera(options);
    const unit = eye.unit,
      light = options.light ?? 0.8;
    const compose = (point, yaw, size) => {
      const [x, y, z = 0] = point,
        c = cos(yaw * rad),
        s = sin(yaw * rad);
      return ([u, v, t = 0]) => [x + size * (u * c - v * s), y + size * (u * s + v * c), z + size * t];
    };
    function frame(world, scale) {
      const project = (p) => eye.project(world(p));
      const depth = (p) => eye.depth(world(p));
      function child(point, yaw = 0, factor = 1) {
        const here = compose(point, yaw, factor);
        return frame((p) => world(here(p)), scale * factor);
      }
      function path(points, close) {
        ctx.beginPath();
        for (let i = 0; i < points.length; i++) {
          const [x, y] = points[i];
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        if (close) ctx.closePath();
      }
      function fill(xy, color, rim) {
        path(xy, true);
        ctx.fillStyle = color;
        ctx.fill();
        if (rim) {
          ctx.lineWidth = rim;
          ctx.lineJoin = 'round';
          ctx.strokeStyle = color;
          ctx.stroke();
        }
      }
      function face(points, color, rim = 0.38) {
        fill(points.map(project), color, rim);
      }
      function line(points, width, color, cap = 'round') {
        path(points.map(project), false);
        ctx.lineWidth = unit * scale * width;
        ctx.strokeStyle = color;
        ctx.lineJoin = 'round';
        ctx.lineCap = cap;
        ctx.stroke();
      }
      function floor(plan, z, color, rim) {
        face(
          plan.map(([x, y]) => [x, y, z]),
          color,
          rim,
        );
      }
      // The two simple convex section rings must share their vertex order.
      // Test the actual projected winding so tapered and rotated solids still cull.
      function loft(bottom, top, low, high, color, lid = color) {
        if (bottom.length !== top.length || bottom.length < 3 || low >= high)
          throw RangeError('Supply matching sections and a positive rise');
        if (area(bottom) < 0) {
          bottom = bottom.slice().reverse();
          top = top.slice().reverse();
        }
        const base = bottom.map(([x, y]) => world([x, y, low]));
        const cap = top.map(([x, y]) => world([x, y, high]));
        for (let j = 0; j < base.length; j++) {
          const k = (j + 1) % base.length;
          const xy = [base[j], base[k], cap[k], cap[j]].map(eye.project);
          if (area(xy) >= -1e-7) continue;
          const dx = base[k][0] - base[j][0],
            dy = base[k][1] - base[j][1];
          const gain = 1 - light * (0.35 + (0.19 * dy) / hypot(dx, dy) - (0.13 * dx) / hypot(dx, dy));
          fill(xy, shade(color, gain), 0.52);
        }
        if (lid) fill(cap.map(eye.project), lid, 0.48);
      }
      const prism = (plan, low, high, color, lid) => loft(plan, plan, low, high, color, lid);
      const box = (x, y, z, w, d, h, color, r = 0, lid) => prism(rect(x, y, w, d, r), z, z + h, color, lid);
      // Elevations are centered in their plane. Rotate the whole frame for other normals.
      function panel([x, y, z], w, h, color, r = 0, side = false) {
        face(
          rect(0, 0, w, h, r).map(([u, v]) => (side ? [x, y + u, z + v] : [x + u, y, z + v])),
          color,
        );
      }
      // Project the full ellipsoid, including tilted axes after a child transform.
      function ball([x, y, z], radii, color, gloss = 0.14) {
        const [a, b, d] = typeof radii === 'number' ? [radii, radii, radii] : radii;
        const [u, v] = project([x, y, z]);
        let xx = 0,
          yy = 0,
          xy = 0;
        for (const p of [
          [x + a, y, z],
          [x, y + b, z],
          [x, y, z + d],
        ]) {
          const [i, j] = project(p);
          xx += (i - u) ** 2;
          yy += (j - v) ** 2;
          xy += (i - u) * (j - v);
        }
        const t = 0.5 * atan2(2 * xy, xx - yy),
          delta = hypot(xx - yy, 2 * xy);
        const major = sqrt((xx + yy + delta) / 2),
          minor = sqrt(max(0, (xx + yy - delta) / 2));
        if (!minor) return;
        const g = ctx.createLinearGradient(u - major * 0.38, v - major * 0.68, u + major * 0.4, v + major * 0.72);
        g.addColorStop(0, shade(color, 1 + gloss));
        g.addColorStop(0.45, color);
        g.addColorStop(1, shade(color, 1 - light * 0.47));
        ctx.beginPath();
        ctx.ellipse(u, v, major, minor, t, 0, 2 * PI);
        ctx.fillStyle = g;
        ctx.fill();
      }
      function contact(plan, z, offset = [0.11, 0.08], opacity = 0.23) {
        const [u, v] = offset;
        floor(
          plan.map(([x, y]) => [x + u, y + v]),
          z,
          `rgba(29,41,42,${opacity * light})`,
          0,
        );
      }
      return {
        unit: unit * scale,
        world,
        child,
        project,
        depth,
        face,
        line,
        floor,
        loft,
        prism,
        box,
        panel,
        ball,
        contact,
      };
    }
    return frame((p) => p, 1);
  }

  globalThis.RezicsAxonometric = Object.freeze({ camera, fit, view, rect, ring, shade });
})();

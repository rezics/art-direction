// SPDX-License-Identifier: AGPL-3.0-only
// Orthographic construction and drafting marks in logical canvas units.
(() => {
  const palette = {
    paper: '#09365c',
    dark: '#07294b',
    face: '#114568',
    light: '#205b7a',
    ink: '#e3f6ef',
    detail: '#99d6dc',
    guide: '#5c9ab4',
    measure: '#ffda88',
  };
  const weights = { outline: 2.15, edge: 1.25, fine: 0.85, center: 0.85, hidden: 1, measure: 1.15 };
  const dash = { hidden: [6, 5], center: [18, 4, 3, 4] };
  const add = ([x, y], [a, b], s = 1) => [x + a * s, y + b * s];
  const dot = ([x, y], [a, b]) => x * a + y * b;
  function unit(a, b) {
    const v = add(b, a, -1),
      length = Math.hypot(...v);
    if (!length) throw RangeError('An axis needs two distinct points');
    return [v[0] / length, v[1] / length];
  }
  function upright(angle) {
    return Math.cos(angle) < -1e-6 || (Math.abs(Math.cos(angle)) < 1e-6 && Math.sin(angle) > 0)
      ? angle + Math.PI
      : angle;
  }

  // Return projected witnesses, arrow tips and the actual measured span.
  function span(a, b, offset = 24, axis = 'aligned') {
    const delta = add(b, a, -1);
    const direction =
      axis === 'x' ? [Math.sign(delta[0]) || 1, 0] : axis === 'y' ? [0, Math.sign(delta[1]) || 1] : unit(a, b);
    const length = dot(delta, direction);
    if (!length) throw RangeError('The projection has zero length');
    const normal = [-direction[1], direction[0]];
    const p = add(a, normal, offset),
      q = add(p, direction, length);
    return {
      p,
      q,
      mid: add(p, direction, length / 2),
      direction,
      normal,
      length,
      angle: upright(Math.atan2(direction[1], direction[0])),
    };
  }

  // Project world [x, y, z] to the page. z is up, angles in radians.
  function project({ origin = [0, 0], azimuth = Math.PI / 6, elevation = Math.PI / 6, scale = 1 } = {}) {
    const a = Math.cos(azimuth),
      b = Math.sin(azimuth);
    const c = Math.cos(elevation),
      d = Math.sin(elevation);
    return ([x, y, z = 0]) => [
      origin[0] + (x * a - y * b) * scale,
      origin[1] + ((x * b + y * a) * d - z * c) * scale,
    ];
  }

  function pathData(points, closed = false) {
    return 'M' + points.map((p) => p.join(' ')).join('L') + (closed ? 'Z' : '');
  }

  function plate(ctx, settings = {}) {
    const c = { ...palette, ...settings.colors };
    const pen = settings.pen ?? 1;
    const font = settings.font || '"Liberation Mono", monospace';
    const scale = settings.scale ?? 1;
    if (!(scale > 0 && pen > 0)) throw RangeError('Positive drawing scale and pen width required');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const color = (ink) => c[ink] ?? ink;
    function paper({ width = 960, height = 540, pitch = 24, opacity = 0.18 } = {}) {
      ctx.save();
      const fog = ctx.createRadialGradient(
        0.46 * width,
        0.4 * height,
        0,
        0.46 * width,
        0.4 * height,
        0.71 * width,
      );
      fog.addColorStop(0, c.face);
      fog.addColorStop(0.62, c.paper);
      fog.addColorStop(1, c.dark);
      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, width, height);
      if (pitch > 0) {
        ctx.strokeStyle = c.guide;
        ctx.lineWidth = 0.7;
        for (const major of [false, true]) {
          ctx.globalAlpha = opacity * (major ? 1 : 0.48);
          ctx.beginPath();
          for (let i = 0; i * pitch <= Math.max(width, height); i++) {
            if ((i % 5 === 0) !== major) continue;
            const t = i * pitch;
            ctx.moveTo(t, 0);
            ctx.lineTo(t, height);
            ctx.moveTo(0, t);
            ctx.lineTo(width, t);
          }
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    // Use a single continuous SVG contour per reveal. Pens and floors are
    // independent so an obscured surface can mask the assembly behind it.
    function path(data, options = {}) {
      const { fill, role = 'edge', opacity = 1, reveal = 1 } = options;
      if (reveal <= 0 || opacity <= 0) return;
      const shape = new Path2D(data);
      ctx.save();
      ctx.globalAlpha *= opacity;
      if (fill) {
        ctx.fillStyle = color(fill);
        ctx.fill(shape, 'evenodd');
      }
      if (role) {
        const ink =
          role === 'center'
            ? 'guide'
            : role === 'measure'
              ? 'measure'
              : role === 'fine' || role === 'hidden'
                ? 'detail'
                : 'ink';
        ctx.strokeStyle = color(options.ink ?? ink);
        ctx.lineWidth = (options.width ?? weights[role] ?? 1) * pen;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        if (reveal < 1) {
          svg.setAttribute('d', data);
          const length = svg.getTotalLength();
          ctx.setLineDash([reveal * length, length + 1]);
        } else ctx.setLineDash(options.dash ?? dash[role] ?? []);
        ctx.stroke(shape);
        if (reveal < 1 && options.tip) {
          const tip = svg.getPointAtLength(svg.getTotalLength() * reveal);
          const dot = new Path2D();
          dot.arc(tip.x, tip.y, 3 * pen, 0, Math.PI * 2);
          ctx.fillStyle = color(options.tip);
          ctx.fill(dot);
        }
      }
      ctx.restore();
    }
    const poly = (points, opts = {}) => path(pathData(points, opts.closed), opts);
    const line = (a, b, opts) => poly([a, b], opts);
    function rectData(x, y, w, h, r = 0) {
      r = Math.max(0, Math.min(r, w / 2, h / 2));
      return (
        'M' +
        (x + r) +
        ' ' +
        y +
        'h' +
        (w - 2 * r) +
        'q' +
        r +
        ' 0 ' +
        r +
        ' ' +
        r +
        'v' +
        (h - 2 * r) +
        'q0 ' +
        r +
        ' ' +
        -r +
        ' ' +
        r +
        'h' +
        (2 * r - w) +
        'q' +
        -r +
        ' 0 ' +
        -r +
        ' ' +
        -r +
        'v' +
        (2 * r - h) +
        'q0 ' +
        -r +
        ' ' +
        r +
        ' ' +
        -r +
        'Z'
      );
    }
    const rect = (x, y, w, h, opts = {}) => path(rectData(x, y, w, h, opts.r), opts);
    const ovalData = ([x, y], rx, ry = rx) => {
      const a = 'a' + rx + ' ' + ry + ' 0 1 1 ';
      return 'M' + (x - rx) + ' ' + y + a + rx * 2 + ' 0' + a + -rx * 2 + ' 0Z';
    };
    const oval = (center, rx, ry = rx, opts = {}) => path(ovalData(center, rx, ry), opts);
    const circle = (center, r, opts = {}) => oval(center, r, r, opts);

    function hatch(data, [x, y, w, h], opts = {}) {
      const { pitch = 6, angle = -Math.PI / 4, ink = 'detail', opacity = 0.9, width = 0.78 } = opts;
      if (!(pitch > 0)) throw RangeError('Hatch pitch must be positive');
      ctx.save();
      ctx.clip(new Path2D(data), 'evenodd');
      ctx.strokeStyle = color(ink);
      ctx.lineWidth = pen * width;
      ctx.globalAlpha *= opacity;
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(angle);
      const radius = Math.hypot(w, h) / 2;
      ctx.beginPath();
      for (let i = -Math.floor(radius / pitch); i <= Math.floor(radius / pitch); i++) {
        ctx.moveTo(-radius, i * pitch);
        ctx.lineTo(radius, i * pitch);
      }
      ctx.stroke();
      ctx.restore();
    }
    function axis(a, b, extension = 12, opts = {}) {
      const d = unit(a, b);
      line(add(a, d, -extension), add(b, d, extension), { role: 'center', ...opts });
    }
    function label(at, text, opts = {}) {
      const { size = 14, angle = 0, ink = 'measure', align = 'center', background } = opts;
      ctx.save();
      ctx.translate(...at);
      ctx.rotate(angle);
      ctx.font = size + 'px ' + font;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      const width = ctx.measureText(text).width;
      if (background) {
        ctx.fillStyle = color(background);
        const x = align === 'center' ? -width / 2 : align === 'right' ? -width : 0;
        ctx.fillRect(x - 3, -size * 0.65, width + 6, size * 1.3);
      }
      ctx.fillStyle = color(ink);
      ctx.fillText(text, 0, 0);
      ctx.restore();
      return width;
    }
    function head(tip, direction, opts = {}) {
      const { length = 9, ink = 'measure' } = opts;
      const normal = [-direction[1], direction[0]];
      const base = add(tip, direction, -length);
      poly([tip, add(base, normal, length * 0.24), add(base, normal, -length * 0.24)], {
        fill: ink,
        role: null,
        closed: true,
      });
    }
    // Lines meet the actual projected witnesses. Narrow spans get outside
    // arrows and a short shelf so the value cannot collide with the tips.
    function dimension(a, b, offset = 24, opts = {}) {
      const { ink = 'measure', prefix = '', unit = '', digits = 0, size = 15, axis = 'aligned', gap = 5 } = opts;
      const { p, q, mid, direction: d, normal: n, length, angle } = span(a, b, offset, axis);
      const text = prefix + (length / (opts.scale ?? scale)).toFixed(digits) + unit;
      const stroke = { ink, role: 'measure' };
      ctx.save();
      ctx.font = size + 'px ' + font;
      const labelWidth = ctx.measureText(text).width;
      ctx.restore();
      for (const [start, tip] of [
        [a, p],
        [b, q],
      ]) {
        const off = dot(add(tip, start, -1), n);
        if (Math.abs(off) > gap) {
          const sign = Math.sign(off);
          line(add(start, n, sign * gap), add(tip, n, sign * 5.5), { ...stroke, width: 0.8 });
        }
      }
      if (length > labelWidth + 38) {
        const space = labelWidth / 2 + 6;
        line(p, add(mid, d, -space), stroke);
        line(q, add(mid, d, space), stroke);
        head(p, [-d[0], -d[1]], stroke);
        head(q, d, stroke);
        label(mid, text, { ink, size, angle });
      } else {
        line(add(p, d, -18), add(q, d, 18), stroke);
        head(p, d, stroke);
        head(q, [-d[0], -d[1]], stroke);
        const extra = opts.before ? add(p, d, -(24 + labelWidth / 2)) : add(q, d, 24 + labelWidth / 2);
        label(extra, text, { ink, size, angle });
      }
      return length / (opts.scale ?? scale);
    }

    function leader(at, elbow, text, opts = {}) {
      const { ink = 'measure', size = 14, length = 26 } = opts;
      const right = elbow[0] >= at[0];
      const end = add(elbow, [right ? 1 : -1, 0], length);
      poly([at, elbow, end], { role: 'measure', ink });
      head(at, unit(elbow, at), { ink });
      label(add(end, [right ? 1 : -1, 0], 6), text, { size, ink, align: right ? 'left' : 'right' });
    }
    return {
      paper,
      path,
      poly,
      line,
      rectData,
      rect,
      ovalData,
      oval,
      circle,
      hatch,
      axis,
      label,
      head,
      dimension,
      leader,
      colors: c,
    };
  }

  globalThis.RezicsBlueprint = Object.freeze({ plate, span, project, pathData, palette, weights });
})();

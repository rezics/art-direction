// SPDX-License-Identifier: AGPL-3.0-only
// Directed type. Positions live in the caller's (unscaled) drawing space.
(() => {
  const TAU = Math.PI * 2;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
  const mix = (a, b, t) => a + (b - a) * t;
  const family = 'Georgia, "Liberation Serif", serif';
  const gold = '#ffe298';
  const segmenter =
    typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('en', { granularity: 'grapheme' }) : null;
  const split = (s) => (segmenter ? Array.from(segmenter.segment(s), (v) => v.segment) : Array.from(s));

  function noise(i, seed = 0) {
    let n = Math.imul(i ^ seed, 0x21f0aaad);
    n = Math.imul(n ^ (n >>> 16), 0x735a2d97);
    return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
  }

  // Cumulative distances keep the typographic rhythm independent of curve speed.
  function track(points) {
    const line = [],
      lengths = [];
    let length = 0;
    for (const [x, y] of points) {
      if (!Number.isFinite(x + y)) throw RangeError('Use finite path coordinates');
      const p = line.at(-1);
      if (p && p[0] === x && p[1] === y) continue;
      if (p) length += Math.hypot(x - p[0], y - p[1]);
      line.push([x, y]);
      lengths.push(length);
    }
    if (!length) throw RangeError('A track needs two distinct points');
    function at(distance, wrap = false) {
      let d = wrap ? ((distance % length) + length) % length : Math.max(0, Math.min(distance, length));
      let l = 0,
        h = lengths.length - 1;
      while (h - l > 1) {
        const k = (h + l) >> 1;
        if (lengths[k] <= d) l = k;
        else h = k;
      }
      const a = line[l],
        b = line[h],
        f = (d - lengths[l]) / (lengths[h] - lengths[l]);
      return { x: mix(a[0], b[0], f), y: mix(a[1], b[1], f), angle: Math.atan2(b[1] - a[1], b[0] - a[0]) };
    }
    return { points: line, length, at };
  }

  function curve(fn, steps = 128) {
    return track(Array.from({ length: steps + 1 }, (_, i) => fn(i / steps)));
  }

  // Each command supplies a new endpoint, optionally preceded by one or two controls.
  function route(start, ...segments) {
    const points = [start];
    for (const command of segments) {
      if (command.length === 2) {
        points.push(command);
        continue;
      }
      const [x, y] = points.at(-1),
        [a, b, c, d, e, f] = command;
      if (command.length !== 4 && command.length !== 6) throw Error('Use a line, quadratic or cubic');
      for (let i = 1; i <= 64; i++) {
        const t = i / 64,
          v = 1 - t;
        const axis = (s, u, w, z) =>
          command.length === 4
            ? s * v * v + 2 * u * v * t + w * t * t
            : s * v * v * v + 3 * u * v * v * t + 3 * w * v * t * t + z * t * t * t;
        points.push([axis(x, a, c, e), axis(y, b, d, f)]);
      }
    }
    return track(points);
  }

  function glyph(char, x, y, style = {}) {
    const { size = 14, angle = 0, alpha = 1, color = gold, font = family } = style;
    return { char, x, y, size, angle, alpha, color, font };
  }

  // Measure at a single em. Motion and optical size can then vary continuously.
  function along(ctx, path, text, options = {}) {
    const {
      font = family,
      size = 16,
      tracking = 0.1,
      inset = 0,
      fit = false,
      repeat = false,
      offset = 0,
      lift = 0,
      start = inset,
      end = path.length - inset,
      wrap = false,
    } = options;
    const chars = split(text),
      span = end - start;
    if (!chars.length || !(span > 0) || !(size > 0)) return [];
    ctx.save();
    ctx.font = '100px ' + font;
    const widths = chars.map((c) => ctx.measureText(c).width / 100);
    ctx.restore();
    const advances = widths.map((w) => (w + tracking) * size);
    const period = advances.reduce((sum, w) => sum + w, 0);
    if (advances.some((a) => a <= 0)) throw RangeError('Every glyph needs a positive advance');
    const repeats = repeat ? Math.max(1, Math.round(span / period)) : 1;
    const factor = fit ? span / (period * repeats) : 1;
    const letters = [];
    let d = start + offset;
    for (let i = 0; i < chars.length * repeats; i++) {
      const k = i % chars.length,
        w = advances[k] * factor;
      let center = d + w / 2;
      d += w;
      if (wrap) center = start + ((((center - start) % span) + span) % span);
      if (center < start || center > end || !chars[k].trim()) continue;
      const { x, y, angle } = path.at(center);
      letters.push(
        glyph(chars[k], x + Math.sin(angle) * lift, y - Math.cos(angle) * lift, {
          ...options,
          size: size * factor,
          angle,
        }),
      );
    }
    return letters;
  }

  // Use a separate alpha mask for filled subjects. Local gradients orient the
  // edge letters. A caller-supplied field can steer the interior independently.
  function sample(image, text, options = {}) {
    const { data, width: w, height: h } = image;
    const { step = 12, seed = 11, threshold = 0.18, field, size = step, origin = [0, 0], scale = 1 } = options;
    if (!Number.isFinite(step) || step < 1) throw RangeError('Mask pitch must be at least one pixel');
    const chars = split(text);
    if (!chars.length) return [];
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : data[(y * w + x) * 4 + 3] / 255);
    const out = [],
      r = Math.ceil(step * 0.55);
    for (let row = 0, y = step / 2; y < h; y += step, row++) {
      for (let x = step * (row % 2 ? 1 : 0.5); x < w; x += step) {
        const X = Math.floor(x),
          Y = Math.floor(y),
          a = at(X, Y);
        if (a <= threshold) continue;
        const gx = at(X + r, Y) - at(X - r, Y),
          gy = at(X, Y + r) - at(X, Y - r);
        const angle = gx || gy ? Math.atan2(-gx, gy) : 0;
        const char = chars[Math.floor(noise(Y * w + X, seed) * chars.length)];
        out.push(
          glyph(char, origin[0] + x * scale, origin[1] + y * scale, {
            ...options,
            size: size * scale,
            alpha: (options.alpha ?? 1) * a,
            angle: field ? field(x, y, a, angle) : angle,
          }),
        );
      }
    }
    return out;
  }

  // Pair nearby ranks without losing any endpoints if populations differ.
  function correspond(source, target) {
    if (!source.length || !target.length) throw Error('Both fields need letters');
    const n = Math.max(source.length, target.length);
    const extend = (letters) => {
      let last = -1;
      return Array.from({ length: n }, (_, i) => {
        const k = Math.floor((i * letters.length) / n);
        const g = k === last ? { ...letters[k], alpha: 0 } : letters[k];
        last = k;
        return g;
      });
    };
    const pairs = [];
    function link(a, b, axis) {
      if (a.length === 1) {
        pairs.push([a[0], b[0]]);
        return;
      }
      const compare = (p, q) => p[axis] - q[axis];
      a.sort(compare);
      b.sort(compare);
      const half = a.length >> 1,
        next = axis === 'x' ? 'y' : 'x';
      link(a.slice(0, half), b.slice(0, half), next);
      link(a.slice(half), b.slice(half), next);
    }
    link(extend(source), extend(target), 'x');
    return pairs;
  }

  function transit(pairs, progress, options = {}) {
    const { bow = 45, stagger = 0.27, seed = 1 } = options;
    if (!(stagger >= 0 && stagger < 1)) throw RangeError('Stagger must be in [0, 1)');
    return pairs.map(([a, b], i) => {
      const t = ease((progress - stagger * noise(i, seed)) / (1 - stagger));
      if (t === 0) return a;
      if (t === 1) return b;
      const f = Math.sin(t * Math.PI);
      const angle = Math.atan2(Math.sin(b.angle - a.angle), Math.cos(b.angle - a.angle));
      return {
        ...(t < 0.5 ? a : b),
        x: mix(a.x, b.x, t) + bow * f * (2 * noise(i, seed + 7) - 1),
        y: mix(a.y, b.y, t) - bow * f * (0.5 + noise(i, seed + 11)),
        size: mix(a.size, b.size, t) * (1 - 0.38 * f),
        angle: a.angle + angle * t,
        alpha: mix(a.alpha, b.alpha, t) * (1 - (a.char === b.char ? 0.15 : 0.74) * f * f),
      };
    });
  }

  // Carry the local basis as well as the anchor. A rigid rotation, shear or
  // folded surface then foreshortens the glyph and its advance together.
  function project(letter, warp) {
    const { x, y } = letter;
    const [u, v] = warp(x, y);
    const [a, b] = warp(x + 1, y),
      [c, d] = warp(x, y + 1);
    return { ...letter, x: u, y: v, basis: [a - u, b - v, c - u, d - v] };
  }

  // Combine the local surface, glyph turn and current camera in one matrix.
  // Optional vector stamps keep frequently repeated ornaments inexpensive.
  function draw(ctx, letters, stamps) {
    const m = ctx.getTransform();
    ctx.save();
    const opacity = ctx.globalAlpha;
    const identity = [1, 0, 0, 1];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    let font = '',
      ink = null;
    for (const g of letters) {
      if (!(g.alpha > 0 && g.size > 0)) continue;
      const v = g.basis || identity;
      const k = g.size / 64,
        u = k * Math.cos(g.angle),
        w = k * Math.sin(g.angle);
      const a = v[0] * u + v[2] * w,
        b = v[1] * u + v[3] * w;
      const c = v[2] * u - v[0] * w,
        d = v[3] * u - v[1] * w;
      ctx.setTransform(
        m.a * a + m.c * b,
        m.b * a + m.d * b,
        m.a * c + m.c * d,
        m.b * c + m.d * d,
        m.a * g.x + m.c * g.y + m.e,
        m.b * g.x + m.d * g.y + m.f,
      );
      if (g.color !== ink) {
        ink = g.color;
        ctx.fillStyle = ink;
      }
      ctx.globalAlpha = clamp(g.alpha) * opacity;
      const stamp = stamps?.get(g.char);
      if (stamp) ctx.fill(stamp);
      else {
        const key = '64px ' + g.font;
        if (key !== font) {
          font = key;
          ctx.font = key;
        }
        ctx.fillText(g.char, 0, 21);
      }
    }
    ctx.restore();
  }

  function star(ctx, x, y, r, color = gold, glow = 0) {
    if (!(r > 0)) return;
    ctx.save();
    if (glow > 0) {
      const aura = ctx.createRadialGradient(x, y, 0, x, y, glow);
      aura.addColorStop(0, color);
      aura.addColorStop(1, 'transparent');
      ctx.globalAlpha *= 0.4;
      ctx.fillStyle = aura;
      ctx.fillRect(x - glow, y - glow, 2 * glow, 2 * glow);
      ctx.globalAlpha /= 0.4;
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8,
        k = i % 2 === 0 ? r : r * 0.21;
      ctx.lineTo(x + Math.cos(a) * k * 0.74, y + Math.sin(a) * k);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  globalThis.RezicsConstellations = Object.freeze({
    track,
    curve,
    route,
    glyph,
    along,
    sample,
    correspond,
    transit,
    project,
    draw,
    star,
    noise,
  });
})();

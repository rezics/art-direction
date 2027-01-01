// SPDX-License-Identifier: AGPL-3.0-only
// An opaque flat, a fan of broken marks and a graded light pass.
(() => {
  'use strict';
  const { min, max, floor, round, ceil, sin, cos, sqrt, hypot } = Math;
  const clamp = (v) => min(1, max(0, v));
  const blend = (a, b, t) => round(a + (b - a) * t);
  function mix(a, b, t) {
    const c = parseInt(a.slice(1), 16),
      d = parseInt(b.slice(1), 16);
    t = clamp(t);
    return (
      '#' +
      (
        0x1000000 +
        blend(c >> 16, d >> 16, t) * 65536 +
        blend((c >> 8) & 255, (d >> 8) & 255, t) * 256 +
        blend(c & 255, d & 255, t)
      )
        .toString(16)
        .slice(1)
    );
  }

  function ramp(stops, t) {
    if (typeof stops === 'string') return stops;
    if (stops.length < 2) return stops[0];
    const position = clamp(t) * (stops.length - 1),
      i = min(floor(position), stops.length - 2);
    return mix(stops[i], stops[i + 1], position - i);
  }

  function sequence(seed) {
    let state = seed >>> 0;
    return function random(lo = 0, hi = 1) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return lo + ((hi - lo) * state) / 4294967296;
    };
  }
  function brush(ctx, seed = 1, tooth = 1) {
    // Layout and pigment have their own sequences. Adjusting the bristles
    // cannot move the next landmark or change the choice of color.
    const layout = sequence(seed);
    const pick = (values) => values[floor(layout(0, values.length))];
    const random = sequence(seed ^ 0xa9173b51);
    const hairs = sequence(seed ^ 0x215a89d3);
    const fiberSeed = () => hairs(0, 4294967296);

    // Sweep a split square ferrule. Bow is signed displacement at mid-stroke.
    // A tapered stroke reaches full pressure partway through the pull.
    function pull(x, y, u, v, w, color, opt = {}) {
      const random = sequence(fiberSeed());
      const dx = u - x,
        dy = v - y,
        len = hypot(dx, dy);
      if (len < 0.001 || w <= 0) return;
      const tx = dx / len,
        ty = dy / len,
        nx = -ty,
        ny = tx;
      const dry = min(2, max(0, (opt.dry ?? 0.75) * tooth));
      const tip = opt.tip ?? 0.84,
        heel = opt.heel ?? 0.88;
      const bow = opt.bow ?? 0;
      const j = min(0.145 * w, 0.055 * len) * dry;
      const a = ctx.globalAlpha;
      const wide = w > 2.5;
      const top = w * random(0.41, 0.58);
      const bottom = w - top;
      const tilt = random(-1.8, 1.8) * j;
      const push = random(-1.2, 1.2) * j;
      const midX = x + dx * 0.5,
        midY = y + dy * 0.5;

      function edge(from, to, q, shift, back) {
        if (!wide || dry < 0.03 || len < 7) {
          ctx.quadraticCurveTo(
            midX + nx * q,
            midY + ny * q,
            (back ? x : u) + nx * to + tx * shift,
            (back ? y : v) + ny * to + ty * shift,
          );
          return;
        }
        const n = min(22, ceil(len / 5));
        for (let i = 1; i < n; i++) {
          const t = i / n,
            b = back ? 1 - t : t;
          const offset =
            from * (1 - t) ** 2 + 2 * t * (1 - t) * q + to * t * t + random(-1, 1) * min(w * 0.042, 1.6) * dry;
          ctx.lineTo(x + dx * b + nx * offset, y + dy * b + ny * offset);
        }
        ctx.lineTo((back ? x : u) + nx * to + tx * shift, (back ? y : v) + ny * to + ty * shift);
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - nx * heel * top + tx * tilt, y - ny * heel * top + ty * tilt);
      let side = 2 * bow - top * (1.13 + 0.31 * (2 - tip - heel));
      edge(-heel * top, -tip * top, side, push, false);
      if (wide && tip > 0.08 && j > 0.01) {
        const n = min(14, ceil(w / 3) + 1);
        for (let i = 1; i < n; i++) {
          const z = i / n,
            offset = (z * w - top) * tip;
          const d = push * (1 - 2 * z) + random(-1.5, 0.94) * j * tip;
          ctx.lineTo(u + tx * d + nx * offset, v + ty * d + ny * offset);
        }
      }
      ctx.lineTo(u + nx * tip * bottom - tx * push, v + ny * tip * bottom - ty * push);
      side = 2 * bow + bottom * (1.12 + 0.32 * (2 - tip - heel));
      edge(tip * bottom, heel * bottom, side, -tilt, true);
      if (wide && heel > 0.08 && j > 0.01) {
        const h = random(-0.5, 0.5) * j;
        ctx.lineTo(x + tx * h, y + ty * h);
      }
      ctx.closePath();
      ctx.fill();
      if (!wide || dry < 0.03) return;

      // Staggered filaments carry traces from the preceding load of paint.
      const n = min(16, ceil(w * 0.24 * dry));
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const f = i === 0 ? (random() < 0.5 ? -0.56 : 0.56) : random(-0.49, 0.49);
        const z = f * w;
        const pos = random(-0.6, 0.7) * j;
        const end = random(-0.5, 2.7) * j * max(0.1, tip);
        const thickness = random(0.16, min(w * 0.18, 1.7)) * dry;
        const k = 2 * bow + z * (1.12 + 0.24 * (2 - tip - heel)) + random(-0.3, 0.3) * j;
        ctx.moveTo(x + tx * pos + nx * heel * z, y + ty * pos + ny * heel * z);
        ctx.quadraticCurveTo(
          midX + nx * (k + thickness),
          midY + ny * (k + thickness),
          u + tx * end + nx * tip * z,
          v + ty * end + ny * tip * z,
        );
        ctx.quadraticCurveTo(
          midX + nx * (k - thickness),
          midY + ny * (k - thickness),
          x + tx * pos + nx * heel * z,
          y + ty * pos + ny * heel * z,
        );
      }
      if (w >= 7) {
        // Small streaks of chalk catch at irregular intervals along each hair.
        const catches = min(100, floor(len * w * dry * 0.018));
        for (let i = 0; i < catches; i++) {
          const t = random(),
            f = random(-top, bottom);
          const offset = heel * f * (1 - t) ** 2 + 2 * t * (1 - t) * (2 * bow + f) + tip * f * t * t;
          const cx = x + t * dx + nx * offset,
            cy = y + t * dy + ny * offset;
          const d = min(len * 0.19, random(0.4, 8.3)),
            h = random(0.19, 1.2);
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + nx * h, cy + ny * h);
          ctx.lineTo(cx + tx * d, cy + ty * d);
        }
      }
      ctx.globalAlpha = a * min(0.5, random(0.108, 0.275) * dry);
      ctx.fillStyle = opt.trace || (random() < 0.62 ? '#fff2c7' : '#1d2940');
      ctx.fill();
      ctx.globalAlpha = a;
    }

    function line(points, width, color, endWidth = width, dry = 0.72) {
      const n = points.length - 1;
      for (let i = 0; i < n; i++) {
        const [x, y] = points[i],
          [u, v] = points[i + 1];
        const w = width + ((endWidth - width) * i) / n;
        const h = width + ((endWidth - width) * (i + 1)) / n;
        const overlap = min(0.12, (h * 0.21) / (hypot(u - x, v - y) || 1));
        pull(x, y, u + (u - x) * overlap, v + (v - y) * overlap, max(w, h), color, {
          heel: w / max(w, h),
          tip: h / max(w, h),
          dry,
        });
      }
    }

    // Paint overlapping rows inside a broken contour. Work in rotated brush
    // coordinates so the grain can follow the actual planes of the subject.
    function wash(points, colors, opt = {}) {
      if (points.length < 3) return;
      const angle = opt.angle || 0,
        c = cos(angle),
        s = sin(angle);
      let left = Infinity,
        right = -Infinity,
        top = Infinity,
        base = -Infinity;
      let low = Infinity,
        high = -Infinity;
      const corners = points.map(([x, y]) => {
        const u = x * c + y * s,
          v = y * c - x * s;
        left = min(left, u);
        right = max(right, u);
        top = min(top, v);
        base = max(base, v);
        low = min(low, y);
        high = max(high, y);
        return [u, v];
      });
      const span = base - top,
        rise = high - low;
      if (!span || !rise || left === right) return;
      const size = max(0.5, opt.size || min(42, max(3, sqrt(span * (right - left)) * 0.14)));
      const spacing = opt.edge ?? min(1.3, size * 0.09);
      const edge = spacing * tooth;
      const grain = (opt.grain ?? 0.055) * tooth;
      const dry = opt.dry ?? 0.8;
      const colorAt = (u, v) => ramp(colors, (u * s + v * c - low) / rise);
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(...corners[0]);
      for (let i = 0; i < corners.length; i++) {
        const [x, y] = corners[i],
          [u, v] = corners[(i + 1) % corners.length];
        const d = hypot(u - x, v - y),
          n = spacing > 0 ? ceil(d / max(2, spacing * 2.4)) : 1;
        for (let k = 1; k < n; k++) {
          const f = k / n,
            j = random(-edge, edge) / d;
          ctx.lineTo(x + (u - x) * f + (v - y) * j, y + (v - y) * f - (u - x) * j);
        }
        ctx.lineTo(u, v);
      }
      ctx.closePath();
      ctx.clip();
      // Long charged strokes secure an opaque ground even at steep edges.
      for (let y = top - size; y <= base + size; y += size * 0.72) {
        pull(left - size * 1.6, y, right + size * 1.6, y, size * 1.85, colorAt((left + right) * 0.5, y), {
          dry: 0,
          heel: 1,
          tip: 1,
        });
      }
      for (let y = top - size * 0.4; y < base + size * 0.8; y += size * 0.48) {
        let x = left - size * random(0.9, 3.7);
        while (x < right + size * 0.5) {
          const h = random(0.78, 1.3) * size,
            len = h * random(1.7, 5.8);
          const py = y + h * random(-0.13, 0.13);
          const color = mix(
            colorAt(x + len * 0.5, py),
            random() < 0.5 ? opt.warm || '#ffe7a3' : opt.cool || '#152342',
            random() * grain,
          );
          pull(x, py, x + len, py + random(-0.14, 0.14) * h, h, color, { dry, bow: h * random(-0.09, 0.09) });
          x += len * random(0.5, 0.88);
        }
      }
      if ((opt.grain ?? 0.055) > 0) {
        const a = ctx.globalAlpha;
        const n = min(2000, ceil((((right - left) * span) / (size * size)) * 1.28));
        for (let i = 0; i < n; i++) {
          const x = random(left - size, right),
            y = random(top, base);
          const len = size * random(0.4, 2.7);
          const col = mix(
            colorAt(x + len * 0.5, y),
            random() < 0.53 ? opt.warm || '#ffe7a3' : opt.cool || '#152342',
            random(0.2, 2.2) * grain,
          );
          ctx.globalAlpha = a * random(0.25, 0.67);
          pull(x, y, x + len, y + random(-0.13, 0.13) * len, size * random(0.05, 0.43), col, {
            tip: random(0.05, 0.94),
            heel: random(0.27, 1),
            dry: dry * 1.35,
          });
        }
      }
      ctx.restore();
    }

    // Rake tapered leaf blades or grass through a fan from one heel.
    function fan(x, y, angle, length, width, colors, opt = {}) {
      const n = opt.count ?? 7,
        spread = opt.spread ?? 1.3;
      const sweep = opt.sweep ?? 0.16;
      const jitter = opt.jitter ?? 0.24;
      for (let i = 0; i < n; i++) {
        const f = n === 1 ? 0.5 : i / (n - 1);
        const theta = angle + (f - 0.5 + random(-0.65, 0.65) / n) * spread;
        const radius = length * random(1 - jitter, 1 + jitter);
        const root = radius * random(0, opt.scatter ?? 0.13);
        const vx = cos(theta),
          vy = sin(theta);
        pull(
          x + root * vx,
          y + root * vy,
          x + radius * vx,
          y + radius * vy,
          width * random(0.62, 1.28),
          typeof colors === 'string' ? colors : pick(colors),
          {
            heel: opt.heel ?? 0.3,
            tip: opt.tip ?? 0.02,
            bow: radius * (sweep * (2 * f - 1) + random(-0.04, 0.04)),
            dry: opt.dry,
          },
        );
      }
    }

    // A soft shaft with an independently painted entrance and receiving edge.
    function shaft(x, y, u, v, width, color, strength = 0.3, spread = 1.45) {
      const length = hypot(u - x, v - y);
      if (!length || width <= 0) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(v - y, u - x));
      const a = ctx.globalAlpha;
      const n = 54;
      const gradient = ctx.createLinearGradient(0, 0, length, 0);
      gradient.addColorStop(0, color + '00');
      gradient.addColorStop(0.17, color + 'e1');
      gradient.addColorStop(0.81, color + 'bb');
      gradient.addColorStop(1, color + '00');
      ctx.fillStyle = gradient;
      for (let i = 0; i < n; i++) {
        const z = (i + random(-0.5, 0.5)) / (n - 1) - 0.5,
          w = width * z,
          d = (width / n) * random(3, 11);
        ctx.globalAlpha = a * clamp(strength * (1 - 4 * z * z) * random(0.096, 0.24));
        ctx.beginPath();
        ctx.moveTo(0, w - d * 0.5);
        ctx.lineTo(length, (w - d * 0.65) * spread);
        ctx.lineTo(length, (w + d * 0.65) * spread);
        ctx.lineTo(0, w + d * 0.5);
        ctx.fill();
      }
      ctx.restore();
    }

    return { ctx, random: layout, pick, pull, line, wash, fan, shaft };
  }

  function plate(width, height, scale, draw, seed = 1, tooth = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = round(width * scale);
    canvas.height = round(height * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(canvas.width / width, canvas.height / height);
    draw(brush(ctx, seed, tooth));
    return canvas;
  }

  globalThis.RezicsGouache = Object.freeze({ brush, plate, mix, ramp });
})();

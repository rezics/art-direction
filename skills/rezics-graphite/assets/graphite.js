// SPDX-License-Identifier: AGPL-3.0-only
// REZICS • graphite deposits, hatching, blending and lifting
(() => {
  'use strict';
  const pencil = '#292a2d';
  const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v));
  function random(seed = 1) {
    let n = seed | 0;
    return () => {
      n = (n + 0x6d2b79f5) | 0;
      let t = Math.imul(n ^ (n >>> 15), 1 | n);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function sheet(width = 960, height = 540, scale = 1) {
    const el = document.createElement('canvas');
    el.width = Math.round(width * scale);
    el.height = Math.round(height * scale);
    const ctx = el.getContext('2d');
    ctx.scale(scale, scale);
    return ctx;
  }
  let grain;
  function texture() {
    if (grain) return grain;
    const ctx = sheet(937, 863),
      rand = random(1138);
    const data = ctx.createImageData(937, 863),
      pixels = data.data;
    for (let i = 0; i < pixels.length; i += 4) {
      const t = rand() + rand() - 1;
      pixels[i] = t < 0 ? 65 : 255;
      pixels[i + 1] = t < 0 ? 60 : 253;
      pixels[i + 2] = t < 0 ? 53 : 249;
      pixels[i + 3] = Math.round(Math.pow(Math.abs(t), 1.3) * 76);
    }
    ctx.putImageData(data, 0, 0);
    grain = ctx.canvas;
    return grain;
  }
  function outline(points) {
    const path = new Path2D();
    for (let i = 0; i < points.length; i++) path.lineTo(points[i][0], points[i][1]);
    path.closePath();
    return path;
  }
  function cubic(a, b, c, d, t) {
    return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  }
  function samples(points, progress, step, straight) {
    const spans = [];
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i];
      const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
      total += length;
      spans.push(length);
    }
    let distance = clamp(progress) * total;
    const trace = [];
    for (let i = 0; i < spans.length && distance > 0; i++) {
      const a = points[Math.max(0, i - 1)],
        b = points[i],
        c = points[i + 1],
        d = points[Math.min(points.length - 1, i + 2)];
      if (spans[i] <= 0) continue;
      const n = Math.max(2, Math.ceil(spans[i] / step));
      const amount = Math.min(1, distance / spans[i]);
      const at = (k, t) =>
        straight ? (b[k] ?? 1) * (1 - t) + (c[k] ?? 1) * t : cubic(a[k] ?? 1, b[k] ?? 1, c[k] ?? 1, d[k] ?? 1, t);
      for (let j = trace.length ? 1 : 0; j <= Math.ceil(amount * n); j++) {
        const t = Math.min(j / n, amount);
        trace.push([at(0, t), at(1, t), Math.max(0, at(2, t))]);
      }
      distance -= spans[i];
    }
    return trace;
  }

  function create(ctx, seed = 1) {
    const next = random(seed);
    function paper({ width = 960, height = 540, color = '#f4f1eb', tooth = 0.4 } = {}) {
      ctx.save();
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      grainOver(tooth, width, height);
    }
    function grainOver(alpha = 0.8, width = 960, height = 540) {
      if (alpha <= 0) return;
      ctx.save();
      const pattern = ctx.createPattern(texture(), 'repeat');
      pattern.setTransform(new DOMMatrix().scale(0.61));
      ctx.fillStyle = pattern;
      ctx.globalAlpha *= clamp(alpha);
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    function line(
      points,
      { width = 1, opacity = 0.68, rough = 0.35, progress = 1, color = pencil, straight = false } = {},
    ) {
      const rand = random(next() * 4294967296);
      if (points.length < 2 || width <= 0 || opacity <= 0 || progress <= 0) return;
      const trace = samples(points, progress, 2.1, straight);
      if (trace.length < 2) return;
      const alpha = ctx.globalAlpha * clamp(opacity);
      ctx.save();
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      let jitter = 0,
        drift = 0;
      for (let i = 0; i < trace.length; i++) {
        const a = trace[Math.max(i - 1, 0)],
          b = trace[Math.min(i + 1, trace.length - 1)];
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const t = trace[i];
        jitter = 0.52 * jitter + (rand() - 0.5) * rough;
        drift = 0.89 * drift + (rand() - 0.5) * rough * 0.32;
        t.push((a[1] - b[1]) / d, (b[0] - a[0]) / d, jitter + drift);
      }
      const lanes = clamp(Math.ceil(width * 2.4), 2, 16);
      for (let j = 0; j < lanes; j++) {
        const offset = (j + 0.5) / lanes - 0.5;
        ctx.globalAlpha = clamp(alpha * (0.67 + 0.44 * rand()));
        ctx.beginPath();
        for (let side = -1; side <= 1; side += 2) {
          for (let k = 0; k < trace.length; k++) {
            const [x, y, p, nx, ny, jitter] = trace[side < 0 ? k : trace.length - 1 - k];
            const reach =
              jitter +
              p * width * (offset + (side * (0.3 + 0.65 * rand())) / lanes) +
              (rand() - 0.5) * rough * 0.45;
            ctx.lineTo(x + nx * reach, y + ny * reach);
          }
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    // Project the clipping boundary onto the stroke basis so density is orientation independent.
    function hatch(
      polygon,
      {
        angle = -46,
        spacing = 3,
        width = 0.85,
        opacity = 0.56,
        rough = 0.42,
        bend = 0,
        progress = 1,
        color = pencil,
      } = {},
    ) {
      const rand = random(next() * 4294967296);
      if (polygon.length < 3 || progress <= 0 || spacing <= 0 || opacity <= 0) return;
      const a = (angle * Math.PI) / 180,
        u = Math.cos(a),
        v = Math.sin(a);
      const us = polygon.map(([x, y]) => u * x + v * y),
        vs = polygon.map(([x, y]) => u * y - v * x);
      const lo = Math.min(...us) - 4,
        hi = Math.max(...us) + 4,
        start = Math.min(...vs),
        end = Math.max(...vs);
      const n = Math.ceil((end - start + 2 * Math.abs(bend)) / spacing);
      const portion = n * clamp(progress);
      ctx.save();
      ctx.clip(outline(polygon));
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      const alpha = ctx.globalAlpha * opacity;
      for (let i = 0; i < Math.ceil(portion); i++) {
        const offset = start - Math.abs(bend) + spacing * (i + 0.25 + (rand() - 0.5) * 0.52);
        const max = Math.min(1, portion - i);
        const segments = Math.max(4, Math.ceil((hi - lo) / 5)),
          slope = (rand() - 0.5) * spacing * 0.91;
        ctx.lineWidth = Math.max(0.08, width * (0.66 + rand() * 0.65));
        ctx.globalAlpha = clamp(alpha * (0.54 + rand() * 0.66));
        ctx.beginPath();
        for (let j = 0; j <= Math.ceil(max * segments); j++) {
          const t = Math.min(j / segments, max),
            q = lo + (hi - lo) * t;
          const r = offset + 4 * t * (1 - t) * bend + slope * (t - 0.5) + (rand() - 0.5) * rough;
          ctx.lineTo(q * u - r * v, q * v + r * u);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    function shade(x, y, rx, ry, { opacity = 0.28, color = pencil, angle = 0 } = {}) {
      if (rx <= 0 || ry <= 0 || opacity <= 0) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((angle * Math.PI) / 180);
      ctx.scale(rx, ry);
      const g = ctx.createRadialGradient(0, 0, 0.03, 0, 0, 1);
      g.addColorStop(0, color);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.globalAlpha *= clamp(opacity);
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    // Take a bounded snapshot before dragging the stump so it never reads back its own trail.
    function smudge(points, { width = 16, blur = 3, drag = [5, 0], opacity = 0.7 } = {}) {
      if (points.length < 2 || width <= 0 || opacity <= 0) return;
      const m = ctx.getTransform();
      const s = Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d));
      if (!s) return;
      const dx = m.a * drag[0] + m.c * drag[1],
        dy = m.b * drag[0] + m.d * drag[1];
      const px = points.map(([x, y]) => m.transformPoint({ x, y })),
        xs = px.map((p) => p.x),
        ys = px.map((p) => p.y);
      const pad = Math.ceil(s * (width * 0.5 + 3 * Math.max(0, blur)) + Math.hypot(dx, dy) + 2);
      const x = Math.max(0, Math.floor(Math.min(...xs) - pad)),
        y = Math.max(0, Math.floor(Math.min(...ys) - pad));
      const w = Math.min(ctx.canvas.width, Math.ceil(Math.max(...xs) + pad)) - x;
      const h = Math.min(ctx.canvas.height, Math.ceil(Math.max(...ys) + pad)) - y;
      if (w <= 0 || h <= 0) return;
      const copy = sheet(w, h);
      copy.filter = 'blur(' + Math.max(0, blur) * s + 'px)';
      copy.drawImage(ctx.canvas, x, y, w, h, dx, dy, w, h);
      copy.filter = 'none';
      const mask = sheet(w, h);
      mask.translate(-x, -y);
      mask.lineJoin = 'round';
      mask.lineCap = 'round';
      mask.beginPath();
      px.forEach((p) => mask.lineTo(p.x, p.y));
      for (const r of [1, 0.8, 0.56]) {
        mask.lineWidth = s * width * r;
        mask.globalAlpha = r === 1 ? 0.21 : r === 0.8 ? 0.41 : 0.78;
        mask.stroke();
      }
      copy.globalCompositeOperation = 'destination-in';
      copy.drawImage(mask.canvas, 0, 0);
      ctx.save();
      ctx.resetTransform();
      ctx.globalAlpha *= clamp(opacity);
      ctx.drawImage(copy.canvas, x, y);
      ctx.restore();
    }
    function lift(points, { width = 3, opacity = 0.86, rough = 0.3, progress = 1, straight = false } = {}) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      line(points, { width, opacity, rough, progress, straight });
      ctx.restore();
    }
    return Object.freeze({ paper, grainOver, line, hatch, shade, smudge, lift });
  }
  globalThis.RezicsGraphite = Object.freeze({ create, sheet, random, outline });
})();

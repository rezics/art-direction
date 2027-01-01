// SPDX-License-Identifier: AGPL-3.0-only
// Side elevation tools for painted, jointed wooden miniatures.
(() => {
  'use strict';
  const TAU = 2 * Math.PI;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const path = (value) => (typeof value === 'string' ? new Path2D(value) : value);
  const oval = (x, y, rx, ry = rx, angle = 0) => {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, angle, 0, TAU);
    return p;
  };

  // A spindle section is [height, radius] in local coordinates, top to bottom.
  function spindle(sections) {
    const p = new Path2D();
    if (
      sections.length < 2 ||
      sections.some(([y, r], i) => !Number.isFinite(y + r) || r < 0 || (i && y < sections[i - 1][0]))
    )
      throw new RangeError('Supply increasing heights and nonnegative radii');
    for (const [y, r] of sections) p.lineTo(r, y);
    for (let i = sections.length - 1; i >= 0; i--) p.lineTo(-sections[i][1], sections[i][0]);
    p.closePath();
    return p;
  }

  function hop(frame, start, end, travel, height) {
    if (start >= end || height < 0) throw new RangeError('Use a positive duration and nonnegative lift');
    const t = clamp((frame - start) / (end - start));
    return { x: t * travel, y: -4 * height * t * (1 - t) };
  }

  // A rocker turns about the centre of its arc. Its arc length is the distance rolled.
  function roll(angle, radius) {
    return { dx: angle * radius, contactX: radius * Math.sin(angle), contactY: radius * Math.cos(angle) };
  }

  // Vertical slider above the axle. Use the returned coordinates for pins and rod.
  function crank(angle, radius, length) {
    if (radius <= 0 || length <= radius) throw new RangeError('A crank needs a longer connecting rod');
    const x = radius * Math.cos(angle),
      y = radius * Math.sin(angle);
    return { x, y, slider: y - Math.sqrt(length * length - x * x) };
  }

  function tint(hex, amount) {
    const target = amount < 0 ? [42, 19, 21] : [255, 250, 224];
    const v = parseInt(hex.slice(1), 16);
    return (
      'rgb(' +
      target
        .map((goal, i) => {
          const value = (v >> (16 - 8 * i)) & 255;
          return Math.round(value + (goal - value) * Math.abs(amount));
        })
        .join(',') +
      ')'
    );
  }

  // The repeat supports a full 960-unit board. Every part samples a different cut.
  let fibres;
  function texture() {
    if (fibres) return fibres;
    const grain = document.createElement('canvas');
    grain.width = 2048;
    grain.height = 1248;
    const g = grain.getContext('2d');
    g.scale(2, 2);
    let state = 71;
    const random = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < 580; i++) {
      const y = i * 1.08 - 2,
        bend = 0.7 + 1.6 * random(),
        wobble = 3 * random();
      g.strokeStyle = random() > 0.5 ? 'rgba(255,246,209,0.14)' : 'rgba(83,30,17,0.14)';
      g.lineWidth = 0.3 + random() * 0.85;
      g.beginPath();
      for (let x = 0; x <= 1030; x += 5) {
        const y1 =
          y +
          3 * Math.sin(x / 97 + y / 37) +
          bend * Math.cos(x / 63 + wobble) +
          0.64 * Math.sin(x / 19 + y / 143) +
          random() * 0.45;
        g.lineTo(x, y1);
      }
      g.stroke();
    }
    for (let i = 0; i < 7500; i++) {
      const x = 1024 * random(),
        y = 624 * random();
      g.fillStyle = random() > 0.37 ? 'rgba(69,23,11,0.18)' : 'rgba(255,247,208,0.2)';
      g.beginPath();
      g.ellipse(x, y, random() ** 3 * 6 + 0.42, 0.16 + 0.4 * random(), random() * 0.1 - 0.05, 0, TAU);
      g.fill();
    }
    fibres = grain;
    return fibres;
  }

  function bench(ctx, { grain = 0.65, edge = 1, lamp = -36, flat = false } = {}) {
    const theta = (lamp * Math.PI) / 180;
    // The light stays fixed on the table while the local joint turns below it.
    const light = () => {
      const m = ctx.getTransform();
      const a = theta - Math.atan2(m.b, m.a);
      return [Math.sin(a), -Math.cos(a) * (Math.sign(m.a * m.d - m.b * m.c) || 1)];
    };

    function saved(fn) {
      ctx.save();
      try {
        return fn();
      } finally {
        ctx.restore();
      }
    }

    function pose(x, y, angle, fn, sx = 1, sy = sx) {
      return saved(() => {
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.scale(sx, sy);
        return fn();
      });
    }

    function paint(shape, color) {
      ctx.fillStyle = color;
      ctx.fill(path(shape), 'evenodd');
    }

    function line(shape, color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke(path(shape));
    }

    function spot(x, y, rx, ry, color, angle = 0) {
      paint(oval(x, y, rx, ry, angle), color);
    }

    function shade(x, y, rx, ry, alpha = 0.31) {
      pose(
        x,
        y,
        0,
        () => {
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
          g.addColorStop(0, 'rgba(35,18,16,' + alpha + ')');
          g.addColorStop(0.55, 'rgba(35,17,14,' + alpha * 0.51 + ')');
          g.addColorStop(1, 'rgba(35,17,14,0)');
          spot(0, 0, 1, 1, g);
        },
        rx,
        ry,
      );
    }

    function grainCut(x, y, w, h, angle, seed) {
      if (!grain) return;
      pose(x, y, angle, () => {
        ctx.globalAlpha *= clamp(grain) * 0.86;
        const tile = texture();
        const dx = ((seed * 37) % 180) - 90;
        const dy = ((seed * 53) % 166) - 83;
        const u = Math.abs(Math.cos(angle)),
          v = Math.abs(Math.sin(angle));
        const zoom = Math.max(1, (w * u + h * v) / 838, (w * v + h * u) / 452);
        ctx.scale(zoom, zoom);
        ctx.drawImage(tile, -512 + dx, -312 + dy, 1024, 624);
      });
    }

    // Cut and paint in the part's own space. Marks run inside the same aperture
    // before the grain and final wax pass. Rotating the piece carries its fibres.
    function panel(shape, bounds, chip, options = {}, marks) {
      const {
        depth = 10,
        bevel = 5,
        angle = 0,
        seed = 1,
        dome = 0.25,
        metal = false,
        endgrain = '#bb7748',
        cut = true,
      } = options;
      const [x, y, w, h] = bounds,
        cx = x + w / 2,
        cy = y + h / 2;
      const p = path(shape),
        [lx, ly] = light();
      const r = Math.max(0.01, Math.hypot(w * lx, h * ly) * 0.5);
      const wash = () => ctx.createLinearGradient(cx + r * lx, cy + r * ly, cx - r * lx, cy - r * ly);
      const thickness = flat ? 0 : edge * depth;
      saved(() => {
        if (thickness > 0) {
          const timber = wash();
          const rim = metal ? '#b87b29' : endgrain;
          timber.addColorStop(0, tint(rim, 0.22));
          timber.addColorStop(0.4, rim);
          timber.addColorStop(1, tint(rim, -0.33));
          for (let i = Math.ceil(thickness / 1.4); i > 0; i--) {
            const n = (thickness * i) / Math.ceil(thickness / 1.4);
            pose(-lx * n, -ly * n, 0, () => paint(p, timber));
          }
        }
        if (metal && !flat) {
          const gold = wash();
          ['#8f4314', '#ffcf65', '#fff1ae', '#b96c22', '#f6b63e', '#804324'].forEach((color, i) =>
            gold.addColorStop(i / 5, color),
          );
          paint(p, gold);
        } else {
          paint(p, chip);
        }
        ctx.clip(p, 'evenodd');
        if (marks) saved(marks);
        if (flat) return;
        if (cut && !metal) grainCut(cx, cy, w, h, angle, Math.abs(seed));
        const lightWash = wash();
        lightWash.addColorStop(0, 'rgba(255,249,219,' + (0.08 + 0.26 * dome) + ')');
        lightWash.addColorStop(0.41, 'rgba(255,242,212,0)');
        lightWash.addColorStop(1, 'rgba(38,10,16,' + (0.11 + 0.25 * dome) + ')');
        paint(p, lightWash);
        if (dome > 0.39)
          pose(
            cx,
            cy,
            0,
            () => {
              const bloom = ctx.createRadialGradient(0.48 * lx, 0.5 * ly, 0, 0, 0, 1);
              bloom.addColorStop(0, 'rgba(255,248,220,' + dome * 0.3 + ')');
              bloom.addColorStop(0.4, 'rgba(255,246,218,0)');
              bloom.addColorStop(0.8, 'rgba(55,9,6,0.01)');
              bloom.addColorStop(1, 'rgba(55,15,13,' + 0.26 * dome + ')');
              ctx.fillStyle = bloom;
              ctx.fillRect(-1, -1, 2, 2);
            },
            w / 2,
            h / 2,
          );
        if (bevel > 0 && edge > 0) {
          const gloss = wash();
          gloss.addColorStop(0, 'rgba(255,253,222,0.78)');
          gloss.addColorStop(0.49, 'rgba(255,228,173,0.12)');
          gloss.addColorStop(0.54, 'rgba(65,27,19,0.09)');
          gloss.addColorStop(1, 'rgba(51,22,13,0.40)');
          line(p, gloss, bevel * 2 * edge);
          line(p, gloss, bevel * 0.52 * edge);
        }
      });
    }

    function bead(x, y, rx, ry, chip, options = {}, marks) {
      panel(
        oval(x, y, rx, ry),
        [x - rx, y - ry, 2 * rx, 2 * ry],
        chip,
        { dome: 1, bevel: Math.min(4, ry / 5), depth: Math.min(5, ry / 4), ...options },
        marks,
      );
    }

    function rivet(x, y, r, slot = 0) {
      bead(x, y, r * 1.21, r * 1.21, '#86421e', { depth: 2, bevel: r * 0.18, cut: false });
      bead(x, y, r, r, '#edad45', { depth: 0, bevel: r * 0.18, metal: true });
      if (slot !== null)
        pose(x, y, slot, () => {
          const cut = new Path2D();
          cut.moveTo(-r * 0.58, 0);
          cut.lineTo(r * 0.58, 0);
          line(cut, '#7e4629', r * 0.2);
        });
    }

    function studio(top, floor, horizon = 0.7) {
      const w = 960,
        h = 540;
      const sweep = ctx.createLinearGradient(0, 0, 0, h);
      sweep.addColorStop(0, top);
      sweep.addColorStop(horizon, floor);
      sweep.addColorStop(1, tint(floor, -0.08));
      ctx.fillStyle = sweep;
      ctx.fillRect(0, 0, w, h);
      const bloom = ctx.createRadialGradient(480 + Math.sin(theta) * 184, 190, 0, 480, 225, 545);
      bloom.addColorStop(0, 'rgba(255,249,214,0.21)');
      bloom.addColorStop(1, 'rgba(255,249,214,0)');
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, w, h);
    }

    return { pose, paint, line, spot, shade, panel, bead, rivet, studio };
  }

  globalThis.RezicsWood = Object.freeze({ bench, oval, spindle, hop, roll, crank });
})();

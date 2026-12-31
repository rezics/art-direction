// SPDX-License-Identifier: AGPL-3.0-only
// REZICS shadow theatre. Distances are in drawing units, angles in radians.
(() => {
  'use strict';
  const path = (d) => (typeof d === 'string' ? new Path2D(d) : d);

  // Keep the armature separate from its plates. The child pivot is always
  // expressed in the parent's coordinates, even on a reflected figure.
  function hinge(g, x, y, angle, draw, sx = 1, sy = sx) {
    g.save();
    try {
      g.translate(x, y);
      g.rotate(angle);
      g.scale(sx, sy);
      draw(g);
    } finally {
      g.restore();
    }
  }

  function mask(g, outline, draw) {
    g.save();
    try {
      g.clip(path(outline));
      draw(g);
    } finally {
      g.restore();
    }
  }

  // Bevel a slit with two opposing quadratic arcs. Its ends are actual
  // points on the contour. 'camber' bends its spine towards the left normal.
  function slit(x, y, u, v, width, camber = 0) {
    const d = Math.hypot(v - y, u - x) || 1;
    const nx = (y - v) / d,
      ny = (u - x) / d;
    const mx = (x + u) * 0.5 + nx * camber * 2;
    const my = (y + v) * 0.5 + ny * camber * 2;
    const p = new Path2D();
    p.moveTo(x, y);
    p.quadraticCurveTo(mx + nx * width, my + ny * width, u, v);
    p.quadraticCurveTo(mx - nx * width, my - ny * width, x, y);
    p.closePath();
    return p;
  }

  function disk(x, y, r) {
    const p = new Path2D();
    p.arc(x, y, r, 0, Math.PI * 2);
    p.closePath();
    return p;
  }

  // A hole may cross a plate edge. Intersect with the outer contour before
  // parity filling, so the excess never leaves a detached island of leather.
  function plate(g, outline, ink, holes = []) {
    const outer = path(outline);
    g.save();
    try {
      g.fillStyle = ink;
      if (!holes.length) {
        g.fill(outer);
        return;
      }
      const p = new Path2D(outer);
      for (const cut of holes) p.addPath(path(cut));
      g.clip(outer, 'evenodd');
      g.fill(p, 'evenodd');
    } finally {
      g.restore();
    }
  }

  function pin(g, x, y, r, metal = '#df9851', ink = '#221625') {
    plate(g, disk(x, y, r), metal);
    plate(g, disk(x, y, r * 0.72), ink);
    plate(g, disk(x, y, r * 0.34), metal);
  }

  // Analytic two-link solve. Bend chooses a side of the root-to-tip axis.
  // At a singularity, preserve both link lengths and choose the +x axis.
  function reach([x, y], [tx, ty], a, b, bend = 1) {
    if (!(a > 0 && b > 0 && Number.isFinite(a + b))) throw RangeError('Use positive finite link lengths');
    const dx = tx - x,
      dy = ty - y;
    const target = Math.hypot(dx, dy);
    const d = Math.min(a + b, Math.max(Math.abs(a - b), target));
    const axis = target ? Math.atan2(dy, dx) : 0;
    const limit = (v) => Math.max(-1, Math.min(1, v));
    const sign = bend < 0 ? -1 : 1;
    const angle = axis + sign * (d ? Math.acos(limit((a * a + d * d - b * b) / (2 * a * d))) : Math.PI / 2);
    const fold = -sign * Math.acos(limit((d * d - a * a - b * b) / (2 * a * b)));
    return {
      root: [x, y],
      elbow: [x + a * Math.cos(angle), y + a * Math.sin(angle)],
      tip: [x + d * Math.cos(axis), y + d * Math.sin(axis)],
      angle,
      fold,
      a,
      b,
      clamped: d !== target,
    };
  }

  // The end effector keeps an absolute attitude, e.g. a shoe on a wire.
  function limb(g, pose, { upper, lower, end, tilt = 0 }) {
    const { root, a, b, angle, fold } = pose;
    hinge(g, ...root, angle, () => {
      if (upper) upper(g, a);
      hinge(g, a, 0, fold, () => {
        if (lower) lower(g, b);
        if (end) hinge(g, b, 0, tilt - angle - fold, end);
      });
    });
  }

  // Continuous eased beats. A repeated value creates a deliberate hold.
  function cue(t, keys) {
    for (let i = 1; i < keys.length; i++) {
      const [a, left] = keys[i - 1],
        [b, right] = keys[i];
      if (t <= a) return left;
      if (t < b) {
        const k = (t - a) / (b - a);
        return left + (right - left) * k * k * (3 - 2 * k);
      }
    }
    return keys[keys.length - 1][1];
  }

  function lamp(g, x, y, radius, colors) {
    const light = g.createRadialGradient(x, y, 0, x, y, radius);
    colors.forEach((c, i) => {
      if (Array.isArray(c)) light.addColorStop(c[0], c[1]);
      else light.addColorStop(i / (colors.length - 1), c);
    });
    return light;
  }

  function screen(g, x, y, radius, colors, width = 960, height = 540) {
    g.save();
    g.fillStyle = lamp(g, x, y, radius, colors);
    g.fillRect(0, 0, width, height);
    g.restore();
  }

  // Blur the assembled shadow once. Blurring individual joints would
  // create dark seams. Reuse a padded buffer per nesting depth.
  const buffers = [];
  function project(g, softness, opacity, draw) {
    const m = g.getTransform();
    const sigma = Math.max(0, softness) * Math.hypot(m.a, m.b);
    const pad = Math.ceil(Math.max(8 * Math.hypot(m.a, m.b), sigma) * 3);
    const { width, height } = g.canvas;
    const w = width + pad * 2,
      h = height + pad * 2;
    const layer = buffers.pop() || document.createElement('canvas');
    if (layer.width !== w || layer.height !== h) {
      layer.width = w;
      layer.height = h;
    }
    const c = layer.getContext('2d');
    c.clearRect(0, 0, w, h);
    c.save();
    g.save();
    try {
      c.setTransform(m.a, m.b, m.c, m.d, m.e + pad, m.f + pad);
      draw(c);
      g.resetTransform();
      if (sigma > 0) g.filter = 'blur(' + sigma + 'px)';
      g.globalAlpha *= opacity;
      g.drawImage(layer, -pad, -pad);
    } finally {
      g.restore();
      c.restore();
      c.beginPath();
      buffers.push(layer);
    }
  }

  // Keep the weave registered to the screen. The short threads and flecks
  // are generated once for each tile, independent of the animation clock.
  let weave;
  function gauze(g, strength = 0.15, width = 960, height = 540) {
    if (!weave) {
      const n = 512;
      weave = document.createElement('canvas');
      weave.width = weave.height = n;
      const c = weave.getContext('2d');
      let s = 753;
      const roll = () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296;
      const img = c.createImageData(n, n);
      for (let y = 0, i = 0; y < n; y++) {
        for (let x = 0; x < n; x++, i += 4) {
          const v = 34 + 165 * roll() + 15 * (x % 2) + 9 * (y % 2);
          img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
          img.data[i + 3] = 255;
        }
      }
      c.putImageData(img, 0, 0);
      for (let i = 0; i < 2100; i++) {
        const x = roll() * n,
          y = roll() * n;
        c.fillStyle = i % 2 ? '#fff4' : '#0004';
        c.fillRect(x, y, 1 + 9 * roll(), 0.8);
      }
    }
    g.save();
    g.globalCompositeOperation = 'overlay';
    g.globalAlpha *= strength;
    g.fillStyle = g.createPattern(weave, 'repeat');
    g.fillRect(0, 0, width, height);
    g.restore();
  }

  globalThis.RezicsSilhouette = Object.freeze({
    hinge,
    mask,
    slit,
    disk,
    plate,
    pin,
    reach,
    limb,
    cue,
    lamp,
    screen,
    project,
    gauze,
  });
})();

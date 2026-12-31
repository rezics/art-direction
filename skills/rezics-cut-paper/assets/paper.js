// SPDX-License-Identifier: AGPL-3.0-only
// All lengths are in the caller's drawing units. Angles are in radians.
(() => {
  'use strict';
  const light = [0.36, 0.78];
  const six = (m) => [m.a, m.b, m.c, m.d, m.e, m.f];
  const scale = (m) => Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
  function saved(ctx, draw) {
    ctx.save();
    try {
      return draw();
    } finally {
      ctx.restore();
    }
  }
  function random(seed) {
    let s = seed | 0;
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Two samples per unit. The phase belongs to the sheet, even during a turn.
  let tile;
  function pulp() {
    if (tile) return tile;
    const roll = random(336);
    tile = document.createElement('canvas');
    tile.width = 742;
    tile.height = 538;
    const ctx = tile.getContext('2d');
    const image = ctx.createImageData(tile.width, tile.height);
    for (let i = 0; i < image.data.length; i += 4) {
      const bright = roll() > 0.5;
      image.data[i] = bright ? 255 : 35;
      image.data[i + 1] = bright ? 246 : 13;
      image.data[i + 2] = bright ? 225 : 28;
      image.data[i + 3] = roll() ** 2 * 162;
    }
    ctx.putImageData(image, 0, 0);
    ctx.lineCap = 'round';
    for (let i = 0; i < 6400; i++) {
      const x = roll() * tile.width,
        y = roll() * tile.height;
      const span = 1 + 14 * roll() ** 5;
      const a = (roll() - 0.5) * (i % 3 ? 1.25 : Math.PI);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + span * Math.cos(a), y + span * Math.sin(a));
      ctx.strokeStyle = i % 2 ? '#fff6d4' : '#381839';
      ctx.globalAlpha = 0.12 + roll() * 0.65;
      ctx.lineWidth = 0.65 + roll() * 1.6;
      ctx.stroke();
    }
    return tile;
  }
  function texture(ctx, opacity, seed, path, rule) {
    const p = ctx.createPattern(pulp(), 'repeat'),
      roll = random(seed);
    p.setTransform(new DOMMatrix([0.5, 0, 0, 0.5, 371 * roll(), 269 * roll()]));
    ctx.globalAlpha *= Math.min(1, opacity);
    ctx.fillStyle = p;
    ctx.fill(path, rule);
  }
  function fibre(ctx, opacity = 0.13, seed = 53) {
    if (opacity <= 0) return;
    const inv = ctx.getTransform().inverse();
    if (!Number.isFinite(inv.a)) return;
    const screen = new Path2D(),
      local = new Path2D();
    screen.rect(0, 0, ctx.canvas.width, ctx.canvas.height);
    local.addPath(screen, inv);
    saved(ctx, () => texture(ctx, opacity, seed, local, 'nonzero'));
  }

  // A deckle made of coarse direction changes and short broken fibres.
  function tear(from, to, { spacing = 4, roughness = 2, seed = 53 } = {}) {
    if (!(spacing > 0) || !Number.isFinite(spacing)) throw RangeError('Use a finite positive tear spacing');
    const dx = to[0] - from[0],
      dy = to[1] - from[1],
      length = Math.hypot(dx, dy);
    const n = Math.ceil(length / spacing),
      roll = random(seed);
    if (!Number.isFinite(n) || n > 65536) throw RangeError('Shorten the tear or increase spacing');
    const points = [[...from]];
    let offset = 0;
    for (let i = 1; i < n; i++) {
      const t = (i + 0.6 * (roll() - 0.5)) / n;
      offset = 0.64 * offset + 0.9 * (roll() - 0.5);
      const h = ((offset + roll() - 0.5) * roughness) / length;
      points.push([from[0] + t * dx - h * dy, from[1] + t * dy + h * dx]);
    }
    if (n) points.push([...to]);
    return points;
  }

  function pierce(profile, ...holes) {
    const cutout = new Path2D(profile);
    for (const hole of holes) cutout.addPath(hole);
    return cutout;
  }

  // Cast a silhouette independently of its face. Moving and fixed panels can
  // therefore be clipped to different receiving surfaces.
  function shadow(ctx, profile, options = {}) {
    const { gap = 6, shade = '#23112d82', direction = light, softness = 0.94, rule = 'nonzero' } = options;
    if (gap <= 0 || !shade) return;
    saved(ctx, () => {
      const radius = 0.5 * gap * softness * scale(ctx.getTransform());
      if (radius > 0.1) ctx.filter = 'blur(' + radius + 'px)';
      ctx.translate(gap * direction[0], gap * direction[1]);
      ctx.fillStyle = shade;
      ctx.fill(profile, rule);
    });
  }
  function bevel(ctx, profile, options = {}) {
    const {
      thickness = 1.2,
      edge = '#fff3c690',
      underside = '#30163450',
      direction = light,
      rule = 'nonzero',
    } = options;
    if (thickness <= 0) return;
    saved(ctx, () => {
      ctx.clip(profile, rule);
      ctx.lineJoin = 'round';
      ctx.lineWidth = thickness * 1.56;
      const offset = (0.76 * thickness) / (Math.hypot(...direction) || 1);
      for (const [color, sign] of [
        [underside, -1],
        [edge, 1],
      ]) {
        if (!color) continue;
        saved(ctx, () => {
          ctx.translate(sign * offset * direction[0], sign * offset * direction[1]);
          ctx.strokeStyle = color;
          ctx.stroke(profile);
        });
      }
    });
  }
  function finish(ctx, profile, stock, options, inside, cast = false) {
    const { texture: opacity = 0.09, seed = 53, rule = 'nonzero' } = options;
    saved(ctx, () => {
      ctx.fillStyle = stock;
      if (cast) {
        const { gap = 6, shade = '#23112d82', direction = light, softness = 0.94 } = options;
        const m = ctx.getTransform();
        saved(ctx, () => {
          if (gap > 0 && shade) {
            ctx.shadowColor = shade;
            ctx.shadowOffsetX = gap * (m.a * direction[0] + m.c * direction[1]);
            ctx.shadowOffsetY = gap * (m.b * direction[0] + m.d * direction[1]);
            ctx.shadowBlur = gap * softness * scale(m);
          }
          ctx.fill(profile, rule);
        });
      } else ctx.fill(profile, rule);
      if (inside)
        saved(ctx, () => {
          ctx.clip(profile, rule);
          inside(ctx);
        });
      if (opacity > 0) saved(ctx, () => texture(ctx, opacity, seed, profile, rule));
      bevel(ctx, profile, options);
    });
  }
  function cut(ctx, profile, stock, options = {}, inside) {
    finish(ctx, profile, stock, options, inside, true);
  }

  // Heights are absolute above the backing. A ray through a window falls
  // farther than a ray that meets the first ledge. Equal heights do not cast.
  function stack(ctx, layers, options = {}) {
    const ordered = layers
      .map((layer) => ({ height: 0, ...options, ...layer }))
      .sort((a, b) => a.height - b.height);
    function castAbove(start, floor) {
      for (let i = start; i < ordered.length; i++) {
        const sheet = ordered[i];
        shadow(ctx, sheet.profile, { ...sheet, gap: sheet.height - floor });
      }
    }
    castAbove(0, 0);
    ordered.forEach((sheet, i) => {
      finish(ctx, sheet.profile, sheet.stock, sheet, sheet.inside);
      if (i + 1 < ordered.length)
        saved(ctx, () => {
          ctx.clip(sheet.profile, sheet.rule ?? 'nonzero');
          castAbove(i + 1, sheet.height);
        });
    });
  }

  // x = 0 is the pin. z = floor + x sin(lift). The light vector gives
  // displacement on the paper for one unit of height above the receiver.
  function jointMatrix(x, y, angle, lift = 0, direction = light, floor = 0) {
    const c = Math.cos(angle),
      s = Math.sin(angle),
      u = Math.cos(lift),
      z = Math.sin(lift);
    const face = new DOMMatrix([c * u, s * u, -s, c, x, y]);
    const shadow = new DOMMatrix([
      c * u + z * direction[0],
      s * u + z * direction[1],
      -s,
      c,
      x + floor * direction[0],
      y + floor * direction[1],
    ]);
    return { face, shadow };
  }
  function project(ctx, matrix, draw) {
    if (scale(matrix) < 1e-5) return;
    saved(ctx, () => {
      ctx.transform(...six(matrix));
      draw();
    });
  }
  // Shadow directions live in the receiving plane. Convert the same light
  // back to the moving sheet's coordinates before highlighting the cut lip.
  function projectedLight(matrix, options) {
    const [x, y] = options.direction ?? light;
    const m = matrix.inverse();
    return { ...options, direction: [m.a * x + m.c * y, m.b * x + m.d * y] };
  }
  function projectedShadow(ctx, profile, options, matrix, clip) {
    const { shade = '#1c132c68', rule = 'nonzero', blur = 0 } = options;
    if (!shade) return;
    const radius = blur * scale(ctx.getTransform());
    project(ctx, matrix, () => {
      clip?.();
      if (radius > 0.1) ctx.filter = 'blur(' + radius + 'px)';
      ctx.fillStyle = shade;
      ctx.fill(profile, rule);
    });
  }
  function hinge(ctx, profile, stock, options = {}, inside) {
    const { x = 0, y = 0, angle = 0, lift = 0, gap = 0, direction, back = stock } = options;
    const matrix = jointMatrix(x, y, angle, lift, direction, gap);
    projectedShadow(ctx, profile, options, matrix.shadow);
    project(ctx, matrix.face, () => {
      finish(ctx, profile, Math.cos(lift) < 0 ? back : stock, projectedLight(matrix.face, options), inside);
    });
    return matrix;
  }

  function axis(from, to) {
    const dx = to[0] - from[0],
      dy = to[1] - from[1],
      length = Math.hypot(dx, dy);
    if (!length || !Number.isFinite(length)) throw RangeError('Use two distinct points for the crease');
    const matrix = new DOMMatrix([dy / length, -dx / length, dx / length, dy / length, ...from]);
    return { matrix, length, angle: Math.atan2(-dx, dy) };
  }
  function crease(ctx, from, to, { width = 6, ridge = '#fffae481', valley = '#210d3254' } = {}) {
    if (width <= 0) return;
    const { length, matrix } = axis(from, to);
    project(ctx, matrix, () => {
      const g = ctx.createLinearGradient(-width, 0, width, 0);
      g.addColorStop(0, 'transparent');
      g.addColorStop(0.48, valley);
      g.addColorStop(0.52, ridge);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(-width, 0, 2 * width, length);
    });
  }

  // Construct a half-plane large enough for this projection and this canvas.
  function side(ctx, basis, sign) {
    const inv = ctx.getTransform().multiply(basis).inverse();
    const { width, height } = ctx.canvas;
    const bounds = [
      [0, 0],
      [width, 0],
      [width, height],
      [0, height],
    ].map(([x, y]) => inv.transformPoint({ x, y }));
    const x = 2 + Math.max(...bounds.map((p) => Math.abs(p.x)));
    const y = 2 + Math.max(...bounds.map((p) => Math.abs(p.y)));
    const rect = new Path2D(),
      half = new Path2D();
    rect.rect(0, -y, sign * x, 2 * y);
    half.addPath(rect, basis);
    ctx.clip(half);
  }
  // Fold one continuous design about a scored line. Artwork stays in the
  // flat pattern's coordinates on both halves, including the reverse side.
  function fold(ctx, profile, stock, options, inside) {
    const { from, to, lift = 0, direction = light, gap = 0, back = stock, rule = 'nonzero' } = options;
    const { matrix: basis, angle } = axis(from, to);
    const inv = basis.inverse();
    const pose = jointMatrix(...from, angle, lift, direction, gap);
    const face = pose.face.multiply(inv),
      cast = pose.shadow.multiply(inv);
    if (gap > 0) {
      const base = new DOMMatrix().translate(gap * direction[0], gap * direction[1]);
      projectedShadow(ctx, profile, options, base, () => side(ctx, basis, -1));
    }
    function piece(sign, color, name) {
      side(ctx, basis, sign);
      finish(
        ctx,
        profile,
        color,
        sign > 0 ? projectedLight(face, options) : options,
        inside && ((c) => inside(c, name)),
      );
      ctx.clip(profile, rule);
      crease(ctx, from, to, options);
    }
    saved(ctx, () => piece(-1, stock, 'fixed'));
    projectedShadow(ctx, profile, options, cast, () => side(ctx, basis, 1));
    const reverse = Math.cos(lift) < 0;
    project(ctx, face, () => piece(1, reverse ? back : stock, reverse ? 'back' : 'front'));
    return { face, shadow: cast };
  }

  globalThis.RezicsPaper = Object.freeze({
    cut,
    pierce,
    stack,
    shadow,
    bevel,
    fibre,
    tear,
    jointMatrix,
    hinge,
    crease,
    fold,
  });
})();

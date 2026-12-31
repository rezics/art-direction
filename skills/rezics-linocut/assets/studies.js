// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';

  const { plate, cut, hatch, roll, sequence } = globalThis.RezicsLinocut;
  const { PI, sin, cos, min, max, atan2, hypot } = Math;
  const tau = 2 * PI,
    page = [0, 0, 960, 540];
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (x) => max(0, min(1, x));
  function ease(low, high, x) {
    const t = clamp((x - low) / (high - low));
    return t * t * (3 - 2 * t);
  }

  function oval(x, y, w, h = w, angle = 0) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, angle, 0, tau);
    return p;
  }

  function carving(ctx, params, ink, paper, spot) {
    const { bite, spacing } = params;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    function solid(shape, colour = ink, draw) {
      if (draw) plate(ctx, shape, colour, draw);
      else {
        ctx.fillStyle = colour;
        ctx.fill(typeof shape === 'string' ? new Path2D(shape) : shape);
      }
    }
    function local(x, y, angle, size, draw) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(size, size);
      draw();
      ctx.restore();
    }
    function score(colour, width, from, mid, to, tool = 'v', seed = 7) {
      solid(cut(from, mid, to, width * bite, { tool, seed }), colour);
    }
    function field(shape, box, colour, options) {
      hatch(ctx, shape, box, colour, {
        ...options,
        spacing: options.spacing * spacing,
        width: options.width * bite,
      });
    }
    function ground(colour) {
      ctx.fillStyle = colour;
      ctx.fillRect(...page);
    }
    return { ctx, params, ink, paper, spot, solid, local, score, field, ground };
  }

  // Ink the tapered edge of a curved leaf, then lift out its vein.
  function leaf(w, ox, oy, tx, ty, width, ink, line) {
    const { solid, local, score } = w;
    const d = hypot(tx - ox, ty - oy);
    local(ox, oy, atan2(ty - oy, tx - ox), 1, () => {
      const blade = `M0 0Q${d * 0.33} ${-width * 0.85} ${d} ${-width * 0.36}Q${d * 0.48} ${width * 0.85} 0 0Z`;
      solid(blade, ink);
      if (line) score(line, width * 0.1, [0, 0], [d * 0.4, -width * 0.1], [d * 0.75, -width * 0.23]);
    });
  }

  function hillside(w, shape, box, angle, spacing, colour, carve, seed) {
    const { solid, field } = w;
    solid(shape, colour);
    field(shape, box, carve, {
      angle,
      spacing,
      width: spacing * 0.49,
      length: 87,
      bow: 6,
      gap: 6,
      seed,
      tool: 'u',
    });
  }

  // Keep one stationary impression at the current proof resolution. Hundreds
  // of carved contours can stay printed while a figure moves in front of them.
  let background;
  function stationary(w, draw) {
    const { ctx, params, ink, paper, spot } = w;
    const width = ctx.canvas.width,
      height = ctx.canvas.height;
    const key = [width, height, params.bite, params.spacing].join('/');
    if (!background || background.key !== key || background.draw !== draw) {
      const plate = document.createElement('canvas');
      plate.width = width;
      plate.height = height;
      const g = plate.getContext('2d');
      g.scale(width / 960, width / 960);
      draw(carving(g, params, ink, paper, spot));
      background = { key, draw, plate };
    }
    ctx.drawImage(background.plate, 0, 0, 960, 540);
  }

  function skyAndCrags(w) {
    const { solid, score, ground, spot, paper, ink, field, local } = w;
    ground(paper);
    const disk = oval(625, 213, 175);
    solid(disk, spot);
    const r = sequence(341);
    for (let i = 0; i < 33; i++) {
      const x = r() * 966,
        y = r() * 98 - 15;
      const size = 5 + r() * 66;
      score(i % 3 ? ink : spot, 1 + r() * 3, [x - size, y], [x, y - 5], [x + size, y - 5]);
    }
    for (const [x, y, d] of [
      [13, 167, 259],
      [629, 136, 350],
      [697, 182, 295],
      [756, 278, 242],
      [26, 284, 175],
    ]) {
      local(x, y, 0, 1, () => {
        score(paper, 7, [0, 0], [d * 0.45, -12], [d, 0], 'flat');
        for (let i = 0; i < 3; i++) {
          const a = r() * 56,
            b = 4 + i * 6;
          score(ink, 1.1 + r() * 2, [a, b], [d * 0.7, b - 11], [d, b - 15]);
        }
      });
    }
    const far =
      'M-2 352L54 347L81 360L147 353L160 359L200 343L266 364L316 370L419 406L522 383L573 333L598 340L669 308L681 314L719 300L754 317L807 292L817 296L890 251L917 261L970 248V465H-2Z';
    solid(far, paper);
    field(far, [0, 240, 960, 230], ink, { angle: -0.55, spacing: 9, width: 2.7, length: 107, seed: 31, bow: -4 });
    hillside(
      w,
      'M-10 367L43 343L81 348L153 331L238 363L268 359L340 388L408 398L484 432L587 394L688 362L712 368L773 335L813 345L905 296L979 305V555H-10Z',
      [0, 290, 960, 264],
      -0.23,
      9,
      ink,
      paper,
      33,
    );
    hillside(
      w,
      'M177 555L255 498L390 479L478 460L607 458L719 430L804 386L835 385L972 344V573Z',
      [174, 340, 790, 205],
      -0.72,
      15,
      ink,
      paper,
      21,
    );
    solid('M393 563Q596 522 715 461L750 458L817 432L846 429L962 388V565Z');
    for (let i = 0; i < 22; i++) {
      const x = 589 + i * 20;
      score(paper, 1 + r() * 3, [x - 38, 555], [x + 15, 519], [x + 37, 511 - (x - 589) * 0.25], 'v', i + 5);
    }
    for (const [x, s] of [
      [731, 0.8],
      [761, 1.06],
      [807, 0.81],
      [835, 1.38],
      [892, 1.1],
      [928, 2.1],
      [970, 1.35],
    ]) {
      local(x, 475 - (x - 728) * 0.31, -0.03, s, () => {
        const crown =
          'M-4 9L-3 -11L-31 -7L-19 -19L-29 -17L-13 -34L-23 -31L-12 -49L-18 -45L-7 -62L-11 -60L0 -89L9 -62L6 -62L16 -47L10 -49L21 -32L14 -34L27 -18L18 -21L32 -8L3 -12L3 10Z';
        w.ctx.strokeStyle = paper;
        w.ctx.lineWidth = 3;
        w.ctx.stroke(new Path2D(crown));
        solid(crown);
        solid('M-9 3L9 4L9 16H-9Z');
        score(paper, 2, [0, -66], [0, -36], [1, 1]);
        for (let j = 0; j < 3; j++)
          score(paper, 1.5, [4, -27 - j * 14], [8, -23 - j * 14], [15 - j * 3, -20 - j * 14]);
      });
    }
  }

  function snag(w, t) {
    const { solid, score, local, paper, ink, field } = w;
    const limb =
      'M-20 331L44 338L109 365L189 365L220 377L308 357L342 352L385 356L407 348L447 354L435 362L379 381L310 392L273 421L190 450L128 506L106 554H-14Z';
    solid(limb, ink, () => {
      for (let i = 0; i < 16; i++) {
        const d = i * 8;
        score(
          paper,
          1.7 + (i % 3) * 1.7,
          [d - 51, 339 + d],
          [199 - d * 0.43, 408 + d * 0.8],
          [406 - d, 357 + d * 0.41],
          i % 3 ? 'v' : 'u',
          i + 1,
        );
      }
      for (let i = 0; i < 13; i++)
        score(paper, (i % 3) + 1, [i * 13 - 106, 360], [i * 15, 425], [i * 13 - 63, 550], 'v', 32 + i);
    });
    solid('M162 397L107 308L115 268L137 251L127 297L142 319L159 292L169 290L158 340L183 362L203 375Z');
    score(paper, 3.1, [178, 378], [115, 328], [123, 279]);
    solid('M224 396L280 420L368 416L427 391L482 387L477 393L416 410L381 437L284 450L176 421Z');
    score(paper, 4, [255, 424], [308, 443], [392, 419]);
    score(paper, 2, [334, 441], [379, 436], [414, 410], 'u');
    field('M0 441L143 496L106 550H0Z', [0, 441, 143, 109], paper, {
      angle: 1.3,
      spacing: 11,
      width: 4,
      length: 40,
      bow: 5,
    });
    const r = sequence(309);
    for (const [x, y, a] of [
      [77, 369, -2.3],
      [116, 358, -2.04],
      [248, 442, 1.0],
    ]) {
      local(x, y, a + 0.07 * sin(t * 2 + y), 1, () => {
        score(ink, 5, [127, 0], [77, 8], [0, 0], 'u');
        for (let j = 0; j < 9; j++) {
          const side = j % 2 ? 1 : -1;
          leaf(w, 12 + j * 11, 3, 66 + j * 10 + 15 * r(), side * (18 + r() * 38), 10 + r() * 12, ink, paper);
        }
      });
    }
  }

  // Primaries spread from the wrist. The far arm crosses behind the neck.
  function wing(w, open, phase, far, bad) {
    const { solid, score, paper } = w;
    function joint(x, y) {
      const tip = clamp((-y - 44) / 170);
      const beat = 0.91 * cos(phase - tip * 0.41 + (far ? 0.11 : 0));
      const forward = sin(phase - 0.22 * tip);
      const side = far ? 0.57 * x - 0.63 * y + 1 : x;
      return [
        mix(x * 0.64 + 6, side + forward * tip * 28, open),
        mix(-10 - x * 0.15 + 0.21 * (y + 75), -15 + (y + 15) * beat + forward * x * 0.24, open),
      ];
    }
    const contour = new Path2D();
    const points = [
      [33, 4],
      [31, -42],
      [15, -93],
      [-18, -129],
      [-64, -164],
      [-119, -156],
      [-145, -130],
      [-171, -82],
      [-152, -39],
      [-113, -13],
      [-66, 6],
      [-16, 13],
    ];
    for (const [i, q] of points.entries()) {
      const pt = joint(...q);
      if (i === 0) contour.moveTo(...pt);
      else contour.lineTo(...pt);
    }
    contour.closePath();
    solid(contour);
    const quills = [
      [-52, -120, -78, -213, 24],
      [-65, -121, -118, -225, 29],
      [-74, -117, -156, -214, 32],
      [-78, -110, -190, -198, 33],
      [-72, -91, -216, -170, 36],
      [-70, -79, -224, -139, 38],
      [-68, -62, -222, -106, 36],
      [-57, -46, -208, -75, 36],
      [-49, -37, -194, -49, 35],
      [-39, -32, -174, -24, 34],
      [-32, -22, -148, -6, 31],
      [-20, -16, -122, 8, 26],
    ];
    const seams = [];
    for (const [a, b, x, y, width] of quills) {
      const u = joint(a, b),
        v = joint(x, y);
      const dx = v[0] - u[0],
        dy = v[1] - u[1],
        len = hypot(dx, dy) || 1;
      const d = width * mix(0.6, 1, open) * (far ? 0.87 : 1);
      const f = (t, k) => [u[0] + dx * t - (dy / len) * k * d, u[1] + dy * t + (dx / len) * k * d];
      const primary = new Path2D();
      primary.moveTo(...f(0, -0.45));
      primary.bezierCurveTo(...f(0.34, -0.53), ...f(0.91, -0.28), ...f(1, 0.18));
      primary.quadraticCurveTo(...f(0.98, 0.28), ...f(0.85, 0.27));
      primary.quadraticCurveTo(...f(0.46, 0.13), ...f(0, 0.56));
      primary.closePath();
      solid(primary);
      seams.push([f(0.08, 0.28), f(0.46, -0.01), f(0.9, 0.15)]);
    }
    if (bad) return;
    for (const [i, pts] of seams.entries()) {
      const [a, b, c] = pts;
      score(paper, (i % 2 ? 3 : 4) * mix(0.55, 1, open), a, b, c, 'v', i + 31);
    }
    for (let i = 0; i < 7; i++) {
      const x = 11 - i * 17,
        y = -54 - i * 9;
      score(paper, 2.5 + open * 1.4, joint(x + 17, y + 24), joint(x - 2, y - 26), joint(x - 30, y - 34), 'v', i);
    }
    if (!far) {
      for (let i = 0; i < 11; i++) {
        const x = 24 - i * 11,
          y = -20 - 7 * sin(i * 0.5);
        score(
          paper,
          (3 + 1.3 * sin(i)) * mix(0.69, 1, open),
          joint(x, y + 15),
          joint(x - 3, y - 2),
          joint(x - 22, y - 19),
          'v',
          i,
        );
      }
      score(paper, 4.5, joint(33, 0), joint(-2, 23), joint(-114, 2));
    }
  }

  function crow(w, frame) {
    const { solid, local, score, ink, paper, bad } = w;
    const lift = ease(24, 40, frame) * (1 - ease(155, 174, frame));
    const crouch = ease(17, 30, frame) * (1 - ease(30, 40, frame));
    const recover = ease(152, 164, frame) * (1 - ease(164, 175, frame));
    const leap = clamp((frame - 34) / 67),
      land = clamp((frame - 108) / 53);
    const phase = ((frame - 40) * tau) / 24;
    const inFlight = frame >= 104;
    const x = inFlight ? -301 + 672 * (1 - (1 - land) ** 1.27) : 371 + 14 * crouch + 910 * leap ** 1.32;
    const scale = inFlight ? 0.7 + 0.3 * ease(123, 162, frame) : 1 - 0.3 * ease(43, 81, frame);
    const y = inFlight ? 195 + 83 * land * land + 15 * recover : 278 + 20 * crouch - 84 * (1 - (1 - leap) ** 2.65);
    const bounce = 9 * lift * sin(phase - 0.45);
    const angle = lift * (0.14 + 0.13 * sin(phase - 0.75)) + crouch * 0.1;
    const bodyY = y + bounce;
    const stretch = inFlight ? 1 - ease(141, 161, frame) : ease(33, 51, frame);
    for (const i of [-1, 1]) {
      const ox = x + i * 27 * scale,
        oy = bodyY + 28 * scale;
      const a = mix(371 + i * 25, x + (-63 + i * 19) * scale, stretch);
      const b = mix(358 - i * 2, bodyY + (49 + i * 4) * scale, stretch);
      const foot = new Path2D();
      foot.moveTo(ox, oy);
      foot.lineTo(mix(ox, a, 0.5) - 9, oy + 24 * scale);
      foot.lineTo(a, b);
      w.ctx.strokeStyle = ink;
      w.ctx.lineWidth = 8 * scale;
      w.ctx.stroke(foot);
      score(ink, 6, [a - 12, b + 2], [a + 15, b - 6], [a + 25 - stretch * 16, b + 8], 'u');
      score(ink, 4, [a + 4, b], [a - 18, b - 4], [a - 20, b + 10], 'u');
      if (!bad) score(paper, 2, [a, b], [a + 6, b - 3], [a + 16 - 8 * stretch, b]);
    }
    local(x, bodyY, angle, scale, () => {
      wing(w, lift, phase, true, bad);
      local(-71, 17, 0.1 * sin(phase) * lift, 1, () => {
        solid(
          'M17 -29Q-63 -15 -148 23L-136 30L-149 37L-128 42L-129 48L-108 49L-113 55L-90 53L-96 59Q-43 44 22 18Z',
        );
        if (!bad)
          for (let i = 0; i < 5; i++)
            score(paper, 2.5, [-17, 3], [-78, 14 + i * 7], [-133 + i * 10, 26 + i * 7], 'v', i);
      });
      solid(
        'M-117 21Q-87 -21 -23 -38Q41 -61 63 -68Q102 -61 97 -12L92 2L88 0Q84 22 62 35L53 35L39 49L32 45L24 54L21 47Q3 53 -18 48L-26 58L-36 50L-47 47L-52 40Q-96 39 -117 21Z',
      );
      if (!bad) {
        for (let i = 0; i < 8; i++)
          score(
            paper,
            2.8,
            [58 - i * 11, 25 + 5 * cos(i)],
            [43 - i * 10, 37],
            [24 - i * 11, 38 - 0.7 * i],
            'v',
            i + 7,
          );
        score(paper, 3, [87, -11], [87, 13], [66, 24]);
      }
      local(62, -37, 0.07 * sin((frame * tau) / 48) - 0.07 * lift + 0.15 * crouch, 1, () => {
        solid(
          'M-51 16Q-44 -25 -28 -35L-32 -39L-17 -39Q12 -62 43 -37L54 -26Q102 -18 114 7Q97 0 88 5L59 10L45 12L35 27L37 32L24 26L26 36L3 32Z',
        );
        if (!bad) {
          solid(oval(27, -17, 10.4, 9, -0.2), paper);
          solid(oval(29, -17, 6.4), ink);
          solid(oval(32, -20, 2.1), paper);
          score(paper, 2.8, [44, -12], [66, -23], [103, -1]);
          score(paper, 2.7, [53, -2], [76, 1], [101, 1]);
          score(paper, 3.4, [-6, -24], [10, -39], [39, -30]);
          for (let i = 0; i < 7; i++)
            score(
              paper,
              1.7 + i * 0.21,
              [13 - i * 2, -12 + i * 3],
              [1 - i * 3, -8 + i * 4],
              [-12 - i * 4, -4 + i * 5],
              'v',
              i + 5,
            );
        }
      });
      wing(w, lift, phase, false, bad);
    });
  }

  function departure(ctx, frame, params, bad) {
    const w = carving(ctx, params, '#191d1c', '#f6e8cb', '#e54028');
    w.bad = bad;
    const t = (frame * tau) / 192;
    stationary(w, skyAndCrags);
    snag(w, t);
    crow(w, frame);
    roll(ctx, page, params.wear);
  }

  function stride(keys, t) {
    for (let i = 1; i < keys.length; i++) {
      const [t0, x0, y0] = keys[i - 1],
        [t1, x1, y1] = keys[i];
      if (t <= t1) {
        const s = (t - t0) / (t1 - t0);
        return [mix(x0, x1, s), mix(y0, y1, s)];
      }
    }
    return keys.at(-1).slice(1);
  }

  function haunch(w, kind, far, u, y, bad) {
    const { solid, score, paper, ink } = w;
    const offset = far ? 0.047 : 0;
    const t = (u + offset) % 1,
      floor = 428 - y + (far ? -7 : 0);
    const hind = kind === 'rear';
    const [x0, y0] = hind ? [-99, -5] : [78, -3];
    let foot, bend, joint;
    if (hind) {
      // Planted from 0.69 to push-off. The field advances 640 units per stride.
      foot = stride(
        [
          [0, -132, floor],
          [0.14, -239, 75],
          [0.31, -240, 20],
          [0.48, -140, 76],
          [0.59, -46, 85],
          [0.69, 66.4, floor],
          [1, -132, floor],
        ],
        t,
      );
      bend = stride(
        [
          [0, -80, 48],
          [0.29, -155, 19],
          [0.5, -60, 32],
          [0.73, -24, 34],
          [0.92, -38, 31],
          [1, -80, 48],
        ],
        t,
      );
      joint = stride(
        [
          [0, -168, 80],
          [0.29, -203, 2],
          [0.5, -175, 56],
          [0.69, -44, 58],
          [0.89, -91, 59],
          [1, -168, 80],
        ],
        t,
      );
    } else {
      foot = stride(
        [
          [0, 103, 53],
          [0.12, 151, 48],
          [0.27, 232, 10],
          [0.39, 196, 64],
          [0.5, 152, floor],
          [0.72, 11.2, floor],
          [0.85, 53, 57],
          [1, 103, 53],
        ],
        t,
      );
      bend = stride(
        [
          [0, 38, 26],
          [0.29, 128, 30],
          [0.52, 77, 54],
          [0.76, 41, 23],
          [1, 38, 26],
        ],
        t,
      );
      joint = stride(
        [
          [0, 116, 37],
          [0.29, 189, 7],
          [0.5, 128, 99],
          [0.73, 21, 77],
          [0.87, 91, 38],
          [1, 116, 37],
        ],
        t,
      );
    }
    const [x1, y1] = bend,
      [x2, y2] = joint,
      [x3, y3] = foot;
    const dx = x3 - x2;
    const toe = [x3 + (hind ? 18 * max(-1, min(1, dx / 26)) : 18), y3 + 1];
    const stations = [
      [x0, y0, hind ? 32 : 19],
      [x1, y1, hind ? 18 : 11],
      [x2, y2, 9],
      [x3, y3, 7],
      [...toe, 5],
    ];
    // Radii at the joints keep the impression connected even when a knee doubles back.
    const limb = new Path2D();
    for (let i = 0; i < stations.length; i++) {
      const [x, y, r] = stations[i];
      limb.moveTo(x + r, y);
      limb.arc(x, y, r, 0, tau);
      if (!i) continue;
      const [ax, ay, ar] = stations[i - 1];
      const len = hypot(x - ax, y - ay) || 1,
        nx = (ay - y) / len,
        ny = (x - ax) / len;
      limb.moveTo(ax + nx * ar, ay + ny * ar);
      limb.lineTo(ax - nx * ar, ay - ny * ar);
      limb.lineTo(x - nx * r, y - ny * r);
      limb.lineTo(x + nx * r, y + ny * r);
      limb.closePath();
    }
    w.ctx.strokeStyle = ink;
    w.ctx.lineWidth = 5;
    w.ctx.stroke(limb);
    solid(limb, far ? '#caac77' : paper);
    if (!bad) {
      score(ink, 2.5, [x0, y0], [x1 + 5, y1 - 14], [x1 + 8, y1 + 3]);
      score(ink, 2.2, [x2, y2 + 3], [(x2 + x3) / 2, (y2 + y3) / 2], [x3, y3 + 3]);
      score(ink, 1.7, [x3, y3 + 1], [(toe[0] + x3) / 2, y3 + 1], [toe[0], y3 + 4]);
    }
  }

  function jack(w, u, bad) {
    const { solid, score, local, ink, paper, spot, field, ctx } = w;
    const spring = 4 * clamp(u / 0.56) * (1 - clamp(u / 0.56));
    const gather = sin(PI * clamp((u - 0.56) / 0.44));
    const y = 330 - 96 * spring + 14 * gather;
    local(478, y, 0, 1, () => {
      haunch(w, 'rear', true, u, y, bad);
      haunch(w, 'fore', true, u, y, bad);
      local(-118, -16, -0.23 + 0.32 * sin(tau * u + 2), 1, () => {
        solid('M-3 26Q-51 28 -72 -13L-61 -11L-76 -27Q-47 -33 -24 -24L-34 -35Q-6 -31 7 -8Z', paper);
        score(ink, 5, [-67, -23], [-35, -16], [-20, 7]);
        score(ink, 4, [-54, -10], [-27, 0], [-21, 15]);
      });
      haunch(w, 'fore', false, u, y, bad);
      const back = -68 - 26 * gather;
      const body = `M-136 18Q-167 -34 -110 ${back}Q-60 ${back - 17} 10 -64L0 -72Q49 -59 72 -63L132 -89L131 -46Q121 10 90 20L95 24L59 29L64 34Q39 42 7 36L-5 42L-19 40L-43 45L-40 39Q-108 61 -136 18Z`;
      solid(body, paper);
      haunch(w, 'rear', false, u, y, bad);
      if (!bad) {
        solid(oval(-89, -3, 49, 40, -0.24), paper);
        score(ink, 3.8, [-116, -23], [-68, -83], [-24, -21]);
        for (let i = 0; i < 7; i++) {
          score(ink, 2 + i * 0.38, [-84 + i * 5, -27], [-66 + i * 6, -10], [-67 + i * 6, 8], 'v', i + 3);
          score(
            ink,
            2.6,
            [16 + i * 9, -31 + i * 3],
            [29 + i * 9, -22 + i * 3],
            [29 + i * 7, -4 + i * 3],
            'v',
            i + 1,
          );
        }
        score(ink, 3.4, [-47, -64], [6, -45], [32, -53]);
        score(ink, 3.1, [-108, 12], [-104, 31], [-73, 34]);
        score(ink, 4, [-24, 20], [1, 34], [32, 24]);
      } else {
        field(body, [-163, -118, 300, 184], ink, {
          angle: 0,
          spacing: 8,
          width: 6,
          tool: 'flat',
          length: 53,
          gap: 2,
        });
      }
      local(112, -43, 0.056 + 0.12 * sin(u * tau - 1.4), 1, () => {
        for (const far of [true, false]) {
          local(7, -28, 0.28 + 0.17 * sin(tau * u) + (far ? 0.36 : 0), far ? 0.96 : 1, () => {
            const ear = 'M8 19Q-18 -20 -62 -25C-100 -32 -160 -8 -181 -24Q-158 8 -114 10Q-76 15 -41 6Q-14 8 8 19Z';
            ctx.strokeStyle = ink;
            ctx.lineWidth = 5;
            ctx.stroke(new Path2D(ear));
            solid(ear, far ? '#c8a775' : paper);
            solid(
              'M-10 2C-34 -23 -80 -19 -122 -10Q-150 -6 -169 -18Q-147 1 -112 -1Q-71 -6 -54 -2Q-39 -2 -10 2Z',
              ink,
            );
            score(spot, 4, [-130, -8], [-80, -17], [-35, -7]);
            score(ink, 2, [-117, 4], [-91, 4], [-62, 1]);
          });
        }
        solid(
          'M-36 -3Q-12 -43 22 -54Q56 -65 78 -34L90 -14L101 -6Q107 14 89 20L78 19L74 25L54 26L59 30Q26 38 -15 16Z',
          paper,
        );
        solid('M26 -23Q44 -40 59 -25Q50 -5 26 -23Z', ink);
        solid(oval(47, -26, 3.1), paper);
        solid('M93 -7L104 -4L102 5L96 8L94 1Z', ink);
        score(ink, 2.9, [71, 6], [88, 15], [99, 6]);
        score(ink, 3.3, [20, -26], [32, -44], [52, -39]);
        score(ink, 2.5, [23, 1], [42, 12], [53, 5]);
        for (let i = 0; i < 4; i++) {
          score(ink, 2.9, [-9 - i * 6, -19 + i * 6], [2 - i * 6, -9 + i * 7], [16 - i * 6, -10 + i * 8]);
          score(ink, 1.3, [68, 1 + i * 3], [83, -2 + i * 4], [96, 1 + i * 5]);
          score(paper, 1.5, [94, 3 + i * 4], [117, -2 + i * 9], [131, -9 + i * 14]);
        }
      });
    });
  }

  function grainHead(w, x, y, angle, size, colour) {
    const { local, score, ink } = w;
    local(x, y, angle, size, () => {
      score(colour, 2.7, [0, -49], [6, 8], [0, 92], 'u');
      for (let i = 0; i < 6; i++) {
        for (const s of [-1, 1]) {
          const v = i * 9 - 44 + (s > 0 ? 4 : 0);
          score(colour, 7, [s * 13, v - 20], [s * 10, v - 1], [2, v + 5]);
          score(colour, 1.4, [s * 17, v - 34], [s * 13, v - 17], [s * 9, v - 7]);
        }
      }
      leaf(w, 2, 52, -13, -16, 8, colour, ink);
    });
  }

  function moonRun(ctx, frame, p, bad) {
    const w = carving(ctx, p, '#101f24', '#f4e9c9', '#dfa03f');
    const { ground, score, solid, field, ink, paper, spot } = w;
    const t = (tau * frame) / 144;
    ground(ink);
    const r = sequence(71);
    for (let i = 0; i < 106; i++) {
      const x = r() * 1070 - 55,
        y = r() * 314;
      const h = (0.6 + r() * 2.3) * (0.94 + 0.17 * sin(3 * t + i));
      solid(oval(x, y, h, h * 0.85), paper);
      if (i % 9 === 0) {
        score(paper, 2.5, [x, y - 9], [x + 1, y], [x, y + 10], 'u');
        score(paper, 2, [x - 9, y], [x, y], [x + 9, y], 'u');
      }
    }
    solid(oval(172, 132, 77), paper);
    solid(oval(201, 111, 68), ink);
    for (let i = 0; i < 18; i++) {
      const x = r() * 1070,
        y = 75 + r() * 246;
      if (x > 128 && x < 301) continue;
      score(i % 3 ? paper : spot, 1.4 + r() * 2.1, [x - 121, y], [x - 72, y + 2], [x, y - 2]);
    }
    for (let i = 0; i < 31; i++) {
      const x = ((i * 47 - ((frame * 1457) / 144) * 2 + 1457 * 2) % 1457) - 140,
        h = 18 + 19 * sin(i * 3.7);
      const y = 369 + 42 * cos(i * 1.4);
      score(paper, 1.6, [x - 75, y + h], [x, y], [x + 114, y + h]);
    }
    const fieldBase = 'M-2 420Q222 409 448 423Q760 431 968 420V544H-2Z';
    solid(fieldBase, ink);
    field(fieldBase, [0, 419, 960, 124], paper, {
      angle: -0.03,
      spacing: 10,
      width: 2.5,
      length: 156,
      gap: 9,
      bow: 4,
    });
    const stalks = (count, cycles, base, scale, seed) => {
      const rand = sequence(seed);
      for (let i = 0; i < count; i++) {
        const width = 1220;
        const x = ((rand() * width + width * cycles * (1 - frame / 144)) % width) - 130;
        const y = base + rand() * 61;
        const s = scale * (0.53 + 0.62 * rand()),
          angle = -0.4 + rand() * 0.47 + 0.11 * cos(t * 3 + i * 0.37);
        const colour = rand() < 0.7 ? spot : paper;
        if (x > -83 && x < 1052) grainHead(w, x, y, angle, s, colour);
      }
    };
    stalks(36, 1, 370, 1.05, 23);
    jack(w, (frame % 24) / 24, bad);
    for (let i = 0; i < 24; i++) {
      const x = (i * 40 + 3840 - (frame * 3840) / 144) % 960;
      for (const a of [x - 960, x, x + 960]) {
        if (a < -33 || a > 1015) continue;
        score(spot, 2, [a - 54, 448 + 16 * sin(i)], [a, 445 + 16 * sin(i)], [a + 32, 448 + 16 * sin(i)]);
      }
    }
    stalks(34, 3, 516, 1.48, 27);
    roll(ctx, page, p.wear);
  }

  function farFarm(w, x, y, s) {
    const { local, solid, score, paper, ink, spot } = w;
    local(x, y, 0, s, () => {
      solid('M-90 0L-89 -53L-39 -97L64 -87L95 -43L95 10Z', ink);
      solid('M-83 -52L-41 -85L-9 -51L-9 4H-83Z', paper);
      solid('M-46 -92L61 -89L94 -49L-1 -54Z', spot);
      solid('M30 -77L31 -107H47L45 -77Z');
      solid('M-51 -3V-32Q-38 -47 -30 -32V-3Z');
      solid('M-66 -39H-55V-22H-66Z');
      for (let i = 0; i < 7; i++) {
        const x = -38 + i * 14;
        score(ink, 1.3, [x, -90], [x + 15, -77], [x + 32, -57]);
      }
      for (let i = 0; i < 4; i++) solid(`M${2 + i * 23} -36h12v17h-12Z`, paper);
    });
  }

  function poppy(w, x, y, scale, angle) {
    const { local, solid, score, ink, paper, spot } = w;
    local(x, y, angle, scale, () => {
      score(ink, 7, [0, 4], [-6, 68], [12, 153], 'u');
      score(paper, 2, [1, 8], [-6, 68], [12, 146]);
      leaf(w, 1, 76, -62, 17, 26, ink, paper);
      leaf(w, 4, 101, 49, 32, 28, ink, paper);
      solid(
        'M0 1C-36 12 -59 -24 -47 -39L-41 -38Q-41 -51 -19 -44Q-4 -62 18 -46Q34 -48 47 -31L42 -26L49 -22Q40 15 0 1Z',
        spot,
      );
      for (let i = -3; i <= 3; i++) {
        score(ink, 3, [i * 11, -33 + 4 * cos(i)], [i * 6, -23], [i * 4, -10], 'v', i);
      }
      solid('M-39 -15Q-16 -34 -2 -14Q18 -35 42 -14Q33 7 8 7Q-22 9 -39 -15Z', spot);
      solid(oval(0, -11, 13, 8), ink);
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 7;
        score(ink, 2.5, [0, -11], [7 * cos(a), -10 - 9 * sin(a)], [17 * cos(a), -16 - 9 * sin(a)]);
        solid(oval(17 * cos(a), -16 - 9 * sin(a), 1.8), ink);
      }
      score(ink, 3, [-34, -15], [-14, -8], [-16, 2]);
      score(ink, 3, [38, -20], [17, -11], [19, 2]);
      score(paper, 2, [-8, -12], [0, -17], [9, -10]);
    });
  }

  function sails(w, angle, bad) {
    const { ctx, solid, score, local, ink, paper, spot, field } = w;
    const arm = 'M-8 5L-9 -206L56 -218L32 -71L9 -58L7 6Z';
    const canvas = 'M1 -74L2 -202L48 -209L27 -80Z';
    for (let k = 0; k < 4; k++) {
      const turn = angle + (k * PI) / 2;
      local(0, 0, turn, 1, () => {
        ctx.lineWidth = 6;
        ctx.strokeStyle = paper;
        ctx.stroke(new Path2D(arm));
        solid(arm);
        solid(canvas, spot);
        if (!bad) {
          score(paper, 2, [-4, -202], [-6, -116], [-3, -27], 'u');
          score(ink, 2.6, [24, -202], [19, -139], [14, -85], 'u');
          for (let i = 0; i < 7; i++) {
            const y = -197 + i * 18,
              width = 48 - i * 3;
            score(ink, 3.2, [1, y], [width * 0.5, y - 1], [width, y - 6], 'flat', i);
            score(paper, 1.9, [1, y + 3], [width * 0.5, y + 1], [width, y - 1], 'v', i);
          }
          solid('M2 -79L2 -153L24 -86Z', paper);
          score(ink, 3.2, [2, -100], [13, -94], [19, -88]);
        } else {
          // In the flawed print a stationary sheet of cuts slides across the rotating arm.
          const fixed = new Path2D();
          fixed.addPath(new Path2D(arm), new DOMMatrix().rotate((turn * 180) / PI));
          ctx.rotate(-turn);
          field(fixed, [-225, -225, 450, 450], paper, {
            spacing: 11,
            length: 472,
            tool: 'flat',
            width: 6.3,
            seed: 41,
          });
        }
      });
    }
    solid(oval(0, 0, 27), paper);
    solid(oval(0, 0, 23), ink);
    solid(oval(0, 0, 15), spot);
    solid(oval(0, 0, 8), ink);
    for (let i = 0; i < 4; i++)
      solid(oval(cos(angle + (i * PI) / 2) * 19, sin(angle + (i * PI) / 2) * 19, 2), paper);
  }

  function millGround(w) {
    const { ground, solid, score, field, ink, paper, spot } = w;
    const r = sequence(42);
    ground(paper);
    const cloud =
      'M-7 -15H492Q387 7 325 42L279 59L338 53Q274 73 214 67L241 72L168 98L200 99L120 119L137 127L-6 148Z';
    solid(cloud, ink, () => {
      for (let i = 0; i < 18; i++) {
        const a = 119 + i * 16;
        score(paper, 3.1 + (i % 4), [a * 1.8, -18], [a * 0.7, 61], [0, 46 + i * 6], 'v', 21 + i);
      }
    });
    const billows = 'M810 -8H965V180L877 135L924 139L857 88L901 96L771 30L831 38Z';
    solid(billows);
    field(billows, [774, -9, 192, 194], paper, { angle: 0.56, spacing: 12, length: 103, width: 4, bow: 8 });
    const far =
      'M-7 299L51 274L105 280L205 268L263 276L320 250L414 269L486 266L524 296L721 267L791 233L839 242L882 234L968 266V419H-6Z';
    field(far, [0, 225, 960, 194], ink, { angle: 0.55, spacing: 7, width: 2.3, length: 71, bow: -6 });
    hillside(w, 'M-5 309Q206 352 404 295Q688 337 975 269V469H-9Z', [0, 275, 960, 201], -0.22, 9, ink, paper, 72);
    farFarm(w, 212, 349, 0.87);
    farFarm(w, 331, 351, 0.58);
    for (let i = 0; i < 9; i++) {
      const x = 62 + r() * 138,
        y = 316 + r() * 17;
      solid(oval(x, y - 28, 9 + r() * 12, 43 + r() * 27, -0.18));
      score(paper, 2.5, [x - 7, y - 68], [x, y - 51], [x + 2, y - 8]);
    }
    for (let i = 0; i < 8; i++) {
      const x = 826 + r() * 154,
        y = 331 - r() * 31;
      solid(oval(x, y - 23, 11 + r() * 17, 38 + r() * 20, -0.15));
      score(paper, 3.5, [x - 5, y - 61], [x - 2, y - 24], [x, y + 2]);
    }
    const base = 'M-3 339Q202 354 357 330Q625 294 968 345V548H-3Z';
    solid(base, paper);
    for (let i = 0; i < 31; i++) {
      const d = i * 10;
      score(ink, 3 + (i % 4), [-12, 347 + d], [239, 357 + d * 0.17], [494, 350 + d * 0.09], 'u', i + 88);
      score(ink, 2.3 + (i % 5), [682, 350 + d * 0.05], [855, 347 + d * 0.16], [972, 349 + d], 'u', i);
    }
    // A pale path leads through the dark furrows to the mill door.
    const lane = 'M314 556Q759 474 533 411L597 404Q862 478 598 558Z';
    solid(lane, paper);
    for (let i = 0; i < 12; i++) {
      const x = 386 + i * 14;
      score(ink, (i % 2) + 1.4, [x, 545], [731, 487], [618, 443], 'v', i);
    }
    const tower = 'M478 414L528 196L651 184L712 417Q640 452 478 414Z';
    solid(tower, ink);
    solid('M489 408L535 199L608 198L631 427Q573 428 489 408Z', paper);
    field('M609 213L654 210L702 416L649 427Z', [602, 202, 108, 224], paper, {
      angle: 1.36,
      spacing: 7,
      width: 2.6,
      length: 94,
      bow: 5,
      seed: 342,
    });
    solid('M509 211L522 177Q558 130 585 123L615 123Q655 145 674 179L684 211Z');
    solid('M515 202Q529 163 586 128L600 131L574 201Z', spot);
    score(paper, 3.1, [597, 129], [631, 143], [662, 187]);
    score(ink, 11, [509, 208], [582, 212], [687, 208], 'flat');
    score(paper, 2.6, [515, 211], [592, 215], [679, 211], 'flat');
    solid('M539 423L541 369Q553 339 578 364L584 428Z');
    score(paper, 2, [546, 413], [544, 366], [559, 366]);
    for (const [x, y] of [
      [547, 253],
      [601, 294],
      [650, 354],
    ]) {
      solid(`M${x} ${y}h21v27h-21Z`, ink);
      score(paper, 2, [x + 10, y + 3], [x + 10, y + 14], [x + 10, y + 24], 'u');
      score(paper, 2, [x + 3, y + 11], [x + 11, y + 11], [x + 18, y + 11], 'u');
    }
    for (let i = 0; i < 28; i++) {
      const x = 521 + ((i * 29) % 77),
        y = 253 + r() * 146;
      score(ink, 1.5, [x - 7, y], [x, y + 1], [x + 8, y]);
    }
    solid('M466 326L703 329L710 343L473 339Z');
    for (let i = 0; i < 13; i++) {
      const x = 469 + i * 19;
      score(ink, 4.1, [x, 302], [x, 316], [x, 331], 'flat');
    }
    score(ink, 5, [463, 301], [591, 306], [704, 304], 'flat');
    score(paper, 1.6, [472, 330], [577, 335], [694, 333]);
    const fieldEdge = 'M-3 441Q235 431 443 404Q397 446 350 487L259 545H-3ZM643 552Q721 427 969 383V555Z';
    solid(fieldEdge);
    for (let i = 0; i < 67; i++) {
      const side = i % 2;
      const x = side ? 630 + r() * 378 : r() * 379;
      const h = r() * 81;
      score(paper, 2.3 + r() * 5, [x, 538], [x + 19, 506 - h], [x + 104, 472 - h], 'v', i);
    }
  }

  function gale(ctx, frame, p, bad) {
    const w = carving(ctx, p, '#152523', '#f3e6bd', '#cc452c');
    const { local, score, ink } = w;
    const t = (frame * tau) / 168,
      r = sequence(42);
    stationary(w, millGround);
    for (let i = 0; i < 22; i++) {
      const x = 33 + r() * 286 + 28 * cos(2 * t + i),
        y = 96 + r() * 137,
        d = 42 + r() * 79;
      score(ink, 1.3 + 2.5 * r(), [x - d, y + 11], [x, y], [x + d, y + 7]);
    }
    for (let i = 0; i < 4; i++) {
      const x = 178 + i * 32 + 26 * sin(t),
        y = 139 + i * 6 - 31 * cos(i);
      score(ink, 3.4, [x - 22, y - 7], [x - 6, y - 10], [x, y]);
      score(ink, 3, [x + 24, y - 11], [x + 7, y - 8], [x, y]);
    }
    local(585, 211, 0, 0.9, () => sails(w, t + 0.19, bad));
    for (const [x, y, s] of [
      [22, 428, 1.1],
      [91, 474, 1.4],
      [151, 389, 0.8],
      [207, 500, 1.25],
      [280, 441, 0.84],
      [770, 493, 1.03],
      [845, 426, 0.96],
      [934, 493, 1.66],
    ]) {
      local(x, 530, 0.12 * sin(t * 3 + x) + 0.09, 1, () => poppy(w, 0, y - 530, s, 0));
    }
    roll(ctx, page, p.wear);
  }

  globalThis.RezicsStudy = {
    id: 'linocut',
    number: '14',
    name: 'Linocut',
    blurb: 'Bold ink silhouettes turn on wedges of paper left by the gouge.',
    controls: [
      { id: 'bite', label: 'Gouge width', min: 0.35, max: 1.75, value: 1, step: 0.05, unit: '×' },
      { id: 'spacing', label: 'Hatch spacing', min: 0.55, max: 1.7, value: 1, step: 0.05, unit: '×' },
      { id: 'wear', label: 'Roller wear', min: 0, max: 1, value: 0.7, step: 0.05, unit: '' },
    ],
    clips: [
      {
        id: 'first-lift',
        title: 'First lift',
        frames: 192,
        hero: 42,
        events: [28, 42, 66, 162],
        note: 'A crow pushes off a bare branch. Thin white cuts open between the flight feathers as both wings rise.',
        fault: 'A solid black mass swallows the overlapping wings and eye.',
        fix: 'Open channels between feather groups and cut a ring around the eye.',
        paint: departure,
      },
      {
        id: 'moon-run',
        title: 'Moon run',
        frames: 144,
        hero: 6,
        events: [6, 12, 19, 78],
        note: 'Watch a pale hare stretch and gather against the dark field. Short ink marks turn around its haunches.',
        fault: 'Straight rows of hatching cut across the entire ribcage.',
        fix: 'Group short curved cuts at the hip, ribs and shoulder.',
        paint: moonRun,
      },
      {
        id: 'red-sails',
        title: 'Red sails',
        frames: 168,
        hero: 15,
        events: [15, 41, 83, 127],
        note: 'Four red sails turn above a field of poppies. Follow one rib from tip to hub through a quarter turn.',
        fault: 'Horizontal cuts slide over the sails as the mill turns.',
        fix: 'Carve each rib in the rotating frame of its sail.',
        paint: gale,
      },
    ],
  };
})();

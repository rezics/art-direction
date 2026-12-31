// SPDX-License-Identifier: AGPL-3.0-only
// Front elevation and a cutaway of the sliding collar. All dimensions
// are projected drawing units in an illustrative linkage.
(() => {
  'use strict';
  const B = globalThis.RezicsBlueprint;
  const { sin, cos, sqrt, PI, hypot, max, min } = Math;
  const tau = 2 * PI;
  const shaft = 239,
    rib = 289,
    seat = 0.38,
    brace = 137,
    ribs = 12;
  const viewAngle = 0.139;
  const step = tau / ribs;
  const plus = ([x, y], [dx, dy], k = 1) => [x + k * dx, y + k * dy];
  const ease = (t, a, b) => {
    const u = min(1, max(0, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const beat = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d));
  const sample = (n, point) => Array.from({ length: n + 1 }, (_, i) => point(i / n));
  function pose(t) {
    const phase = (tau * t) / 144;
    const pressure = beat(t, 19, 44, 81, 109);
    const inverse = beat(t, 35, 55, 95, 114);
    const yank = beat(t, 81, 97, 99, 118);
    const bend = (f) =>
      0.904 +
      0.082 * beat(f, 20, 31, 32, 42) -
      1.716 * beat(f, 35, 55, 95, 114) -
      0.041 * beat(f, 51, 56, 57, 65) +
      0.053 * beat(f, 67, 73, 74, 84) +
      0.082 * beat(f, 109, 116, 117, 126);
    const lift = 0.98 * inverse + 0.02 * pressure;
    const grip = [
      384 + 41 * pressure - 10 * yank + 4 * sin(phase),
      364 + 64 * lift + 1.5 * yank - 7 * beat(t, 23, 32, 33, 43) + 3 * sin(2 * phase),
    ];
    const tilt = -0.091 + 0.19 * pressure + 0.107 * beat(t, 27, 40, 42, 52) - 0.146 * yank + 0.011 * sin(phase);
    function screen([x, y]) {
      return [grip[0] + x * cos(tilt) - y * sin(tilt), grip[1] + x * sin(tilt) + y * cos(tilt)];
    }
    const project = B.project({ origin: [0, 0], azimuth: 0, elevation: viewAngle });
    const point = (x, y, z) => screen(project([x, y, shaft + z]));
    // Each arc has fixed material length. Only the outer segment lags the
    // gust, leaving the twelve inner pins on the same runner circle.
    const inner = bend(t);
    function arc(length, turn, start = 0) {
      const a = turn * 0.5;
      const chord = length * (Math.abs(a) < 1e-8 ? 1 : sin(a) / a);
      return [chord * cos(start + a), -chord * sin(start + a)];
    }
    const [pinR, pinZ] = arc(rib * seat, inner * seat);
    const collar = sqrt(brace * brace - pinR * pinR) - pinZ;
    function spoke(phi, s = 1) {
      const innerPart = min(s, seat);
      let [r, z] = arc(rib * innerPart, inner * innerPart);
      if (s > seat) {
        const k = bend(t - 3.65 * cos(phi) - 0.85 * sin(phi));
        const [dr, dz] = arc(rib * (s - seat), k * (s - seat), inner * seat);
        r += dr;
        z += dz;
      }
      return point(r * cos(phi), r * sin(phi), z);
    }
    return {
      phase,
      pressure,
      inverse,
      grip,
      tilt,
      screen,
      point,
      spoke,
      collar,
      pinR,
      pinZ,
      hub: point(0, 0, 0),
      slide: point(0, 0, -collar),
      curve: (s) => arc(rib * s, inner * s),
    };
  }

  function at(ctx, x, y, a, draw, k = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.scale(k, k);
    try {
      draw();
    } finally {
      ctx.restore();
    }
  }
  function crop(ctx, data, draw) {
    ctx.save();
    ctx.clip(new Path2D(data), 'evenodd');
    try {
      draw();
    } finally {
      ctx.restore();
    }
  }
  function linePipe(d, a, b, w, inside = 'paper') {
    d.line(a, b, { width: w + 2.3, ink: 'ink' });
    d.line(a, b, { width: w, ink: inside });
  }
  function pin(d, at, r = 4.5) {
    d.circle(at, r, { role: 'edge', fill: 'dark' });
    d.circle(at, r * 0.36, { role: null, fill: 'detail' });
  }
  function construction(d, m) {
    const { point, hub, screen, spoke } = m;
    const guide = { ink: 'guide', width: 0.92, opacity: 0.69, dash: [6, 4] };
    // Ghost the circular sweep of each free tip from the same datum.
    for (const side of [1, -1]) {
      const curve = sample(28, (u) => {
        const t = -1.18 + 2.39 * u;
        const r = t ? (rib * sin(t)) / t : rib;
        const z = t ? (rib * (cos(t) - 1)) / t : 0;
        return point(side * r, 0, z);
      });
      d.poly(curve, guide);
      const flat = point(side * rib, 0, 0);
      d.axis(plus(flat, [-9, 0]), plus(flat, [9, 0]), 1, { opacity: 0.82 });
      d.circle(flat, 3, { role: 'fine', ink: 'guide' });
    }
    d.axis(point(-rib, 0, 0), point(rib, 0, 0), 33, { opacity: 0.89 });
    d.axis(screen([0, 82]), plus(hub, [-32 * sin(m.tilt), 32 * cos(m.tilt)], -1), 14);
    d.poly(
      sample(32, (u) => spoke(u * tau)),
      { role: 'hidden', opacity: 0.6 },
    );
  }
  function wind(d, t, m) {
    const force = beat(t, 14, 36, 85, 108);
    if (force <= 0) return;
    for (let i = 0; i < 4; i++) {
      const start = [29, 455 - 44 * i];
      const target = plus(m.spoke(PI, 0.42 + 0.184 * i), [-5, 22]);
      const winds = [
        start,
        [min(target[0] - 10, 141 - 6 * i), start[1] + 12 - i * 5],
        [max(start[0] + 6, target[0] - 47 - 11 * i), target[1] + 126 - 22 * i],
        target,
      ];
      const flow = (u) => {
        const v = 1 - u;
        return [0, 1].map(
          (k) =>
            v ** 3 * winds[0][k] +
            3 * u * v * v * winds[1][k] +
            3 * u * u * v * winds[2][k] +
            u ** 3 * winds[3][k],
        );
      };
      const pulse = ((t - 14) / 24 + i * 0.263) % 1;
      d.poly(sample(38, flow), { role: 'fine', opacity: 0.88 * force, reveal: force, width: 1.2 });
      const p = flow(pulse),
        q = flow(pulse - 0.01);
      const v = plus(p, q, -1);
      const mag = hypot(...v);
      const a = min(1, 10 * pulse, 10 * (1 - pulse)) * force;
      d.poly(
        sample(12, (s) => flow(max(0, pulse - 0.27 * (1 - s)))),
        { ink: 'ink', width: 1.95, opacity: a },
      );
      if (a > 0.1) d.head(p, [v[0] / mag, v[1] / mag], { ink: 'ink', length: 14 * a });
    }
    for (const [x, y, a] of [
      [97, 375, 1],
      [198, 277, -1],
    ]) {
      const p = (u) => [x + u * 28 * cos(u * 8.2), y + u * 23 * sin(u * 8.2) * a];
      d.poly(sample(40, p), { role: 'fine', opacity: force * 0.72, reveal: ease(t, 21, 45) });
    }
  }

  // Red gores share their edge samples. Each scallop shortens the hem
  // between neighboring metal tips without drifting off the end of a rib.
  function canopy(ctx, d, m, near) {
    const { spoke } = m;
    const light = ['#a5243d', '#ee3545', '#ff604f', '#fa4148', '#d92440', '#b62642'];
    const inner = ['#b1203e', '#d4233b', '#f94943', '#ff694f', '#ef3546', '#bf2139'];
    for (let i = 0; i < ribs / 2; i++) {
      const a = step * (near ? i : i + 6),
        b = a + step;
      const left = sample(21, (s) => spoke(a, s)),
        right = sample(21, (s) => spoke(b, s));
      const hem = sample(17, (u) => spoke(a + step * u, 1 - 0.072 * sin(u * PI)));
      const panel = B.pathData([...left, ...hem, ...right.reverse()], true);
      d.path(panel, { role: null, fill: near ? light[i] : inner[i] });
      if ((i % 3 === 1 && near) || (!near && i % 3 !== 1)) {
        d.hatch(panel, [16, 12, 801, 389], {
          ink: '#ffe7cd',
          angle: i % 2 ? 0.87 : -0.87,
          opacity: 0.26,
          pitch: 5,
          width: 0.7,
        });
      }
      const shine = sample(24, (s) => spoke(a + step * 0.13, s * 0.94));
      const sew = sample(24, (s) => spoke(a + step * 0.967, s * 0.988));
      d.poly(shine, { width: 2.2, ink: '#ffc5a5', opacity: 0.5 });
      d.poly(sew, { width: 1, ink: '#ffe1c5', dash: [3, 4], opacity: 0.87 });
      d.poly(left, { role: 'edge', ink: '#ffe9d1', width: 1.65 });
      d.poly(hem, { role: 'outline', width: 2.15 });
      d.poly(
        sample(16, (u) => spoke(a + step * u, 0.963 - 0.072 * sin(u * PI))),
        { width: 1, ink: '#ffcfb3', opacity: 0.89 },
      );
    }
    for (let i = 0; i <= 6; i++) {
      const a = step * (near ? i : i + 6);
      if (i === 6 || i === 0)
        d.poly(
          sample(26, (u) => spoke(a, u)),
          { role: 'outline' },
        );
      const tip = spoke(a, 1),
        stub = spoke(a, 1.02);
      if (i === 0 || i === 6 || near) {
        d.line(tip, stub, { width: 3.5 });
        pin(d, stub, 3.1);
      }
    }
  }
  function frameWork(ctx, d, m) {
    const { spoke, point, slide, tilt } = m;
    const base = point(0, 0, -shaft);
    linePipe(d, point(0, 0, 15), base, 7);
    d.line(point(-1.4, 0, -4), point(-1.4, 0, -shaft), { role: 'fine' });
    d.line(point(1.8, 0, -2), point(1.8, 0, -shaft), { role: 'fine', ink: 'guide' });
    for (const i of [7, 8, 10, 11, 0, 1, 2, 4, 5, 6]) {
      const pinAt = spoke(step * i, seat);
      if (i > 6) d.line(slide, pinAt, { role: 'hidden' });
      else {
        linePipe(d, slide, pinAt, 2.15, 'light');
        pin(d, pinAt, 3.8);
      }
    }
    at(ctx, ...slide, tilt, () => {
      d.rect(-12, -5, 24, 11, { r: 3, role: 'outline', fill: 'paper' });
      d.rect(-8, 6, 16, 20, { role: 'edge', fill: 'face' });
      d.hatch(d.rectData(-8, 6, 16, 20), [-8, 6, 16, 20], { pitch: 3.6 });
      d.rect(-10, 23, 20, 4, { r: 1, fill: 'dark' });
      pin(d, [0, 0], 4);
    });
  }
  function crown(ctx, d, m) {
    const { hub, tilt, inverse, spoke, slide } = m;
    // Once hidden under the fabric, the two principal stays remain legible
    // through a light hidden-line projection.
    for (const i of [0, 6]) {
      const p = spoke(i * step, seat);
      d.line(slide, p, { role: 'hidden', opacity: 0.73 * (1 - inverse) });
      d.circle(p, 2.4, { role: 'fine', opacity: 0.84 * (1 - inverse) });
    }
    d.line(hub, slide, { role: 'hidden', opacity: 0.8 * (1 - inverse) });
    at(ctx, ...hub, tilt, () => {
      d.rect(-3, -18, 6, 20, { r: 2, fill: 'paper', role: 'edge' });
      d.rect(-12, -5, 24, 9, { r: 3, fill: 'face', role: 'outline' });
      d.rect(-8, -8, 16, 3, { r: 1.5, fill: 'paper' });
      pin(d, [0, 0], 3.5);
    });
  }

  function sleeve(d) {
    const coat = 'M32 48L95 -7Q140 10 188 41Q337 148 650 449L541 510L78 126Z';
    d.path(coat, { role: 'outline', fill: 'face' });
    d.hatch(coat, [29, -16, 625, 448], { ink: 'guide', pitch: 7, width: 1, angle: 0.62 });
    d.path('M68 70L101 28L157 40L108 37ZM99 36L109 102L91 53Z', { role: 'edge', fill: 'paper' });
    d.path('M85 88Q160 130 336 318M122 38L301 212M133 30Q172 60 355 223', { role: 'fine' });
    d.path('M148 81Q151 72 165 61Q176 68 174 77L345 239', { role: 'edge' });
    const cuff = 'M12 44L75 -12Q103 -21 117 4L56 87Q28 77 12 44Z';
    d.path(cuff, { role: 'outline', fill: 'dark' });
    d.hatch(cuff, [13, -20, 112, 118], { angle: -1.08, pitch: 5, opacity: 0.66 });
    d.path('M36 59L91 -10L105 0L53 76Z', { role: 'edge', fill: 'light' });
    d.path('M41 58L91 -5M51 70L102 1', { role: 'fine', dash: [2, 4] });
    pin(d, [69, 31], 7);
    d.line([66, 33], [72, 28], { width: 1.7 });
    d.path('M48 83Q43 69 75 41Q110 -7 120 1', { role: 'edge' });
  }
  function fist(ctx, d, m) {
    at(ctx, ...m.grip, m.tilt, () => {
      sleeve(d);
      const palm = 'M-12 -42Q8 -54 31 -40Q51 -32 69 -13L87 -10Q62 26 39 60L19 45Q7 48 -7 40L-21 17Z';
      d.path(palm, { role: 'outline', fill: 'light' });
      d.hatch(palm, [-13, -58, 105, 112], { pitch: 6, width: 0.85, opacity: 0.6 });
      // The ferrule and crook pass behind all four curled fingers and the thumb.
      const crook = 'M-10 -58H10V46C10 99 -68 103 -68 45Q-68 34 -58 34Q-48 34 -48 45C-48 72 -10 72 -10 45Z';
      d.path(crook, { role: 'outline', fill: 'dark' });
      d.hatch(crook, [-69, -59, 82, 149], { pitch: 4, angle: -0.86, opacity: 0.72 });
      d.path('M6 -56V43C6 92 -63 97 -63 44M-6 36V47Q-7 69 -32 70Q-54 69 -53 42', { role: 'fine', ink: 'ink' });
      d.rect(-12, -58, 24, 13, { role: 'outline', fill: 'dark', r: 2 });
      for (const y of [-55, -52, -49]) d.line([-10, y], [10, y], { role: 'fine' });
      d.rect(-69, 37, 22, 9, { r: 3, role: 'edge', fill: 'face' });
      d.line([-65, 41], [-51, 41], { role: 'fine' });
      const fingers = [
        'M-24 -31Q-42 -27 -33 -10L-9 -3L16 -7Q24 -10 22 -18L8 -29Z',
        'M-28 -13Q-42 -12 -36 3L-18 13L8 13Q27 11 22 -3Q19 -13 6 -10Z',
        'M-29 5Q-43 12 -31 22L-14 30H7Q26 27 18 14L5 10Z',
        'M-24 22Q-36 32 -22 39L-7 45L8 43Q23 40 16 29L-3 26Z',
      ];
      for (let i = 3; i >= 0; i--) {
        const finger = fingers[i];
        d.path(finger, { role: 'outline', fill: 'face' });
        const y = -21 + 17.4 * i;
        crop(ctx, finger, () => {
          d.hatch(finger, [-42, y + 17, 70, 10], { pitch: 4, width: 0.75, angle: -0.9 });
          d.path('M-37 ' + (y - 2) + ' q12 15 41 9 q10 -5 18 -4 v-21 h-59Z', { fill: 'light', role: 'fine' });
          d.path('M-29 ' + (y - 3) + 'q-1 8 7 12 M-26 ' + (y - 2) + 'q1 6 7 8 M2 ' + (y + 8) + 'q-4 -6 -2 -11', {
            role: 'fine',
            ink: 'ink',
          });
        });
      }
      const thumb =
        'M59 19Q35 26 12 3Q1 0 -3 -13L-11 -25L-26 -29Q-39 -34 -32 -47Q-28 -52 -11 -50L24 -43Q41 -39 56 -25L74 -9';
      d.path(thumb, { role: 'outline', fill: 'face' });
      d.path('M-23 -31Q-27 -28 -5 -21L7 -4Q34 19 57 7L70 -11L43 -32Q40 -39 19 -41L-19 -50Z', {
        role: null,
        fill: 'light',
      });
      d.path('M-30 -34Q-21 -40 -20 -48L-6 -45Q-8 -36 -14 -33ZM5 -36Q12 -33 6 -25M10 -35Q16 -29 10 -24', {
        role: 'fine',
      });
      d.path('M42 6Q25 4 17 -9M30 15Q43 30 54 28M33 -25Q54 -21 57 -6', { role: 'fine', ink: 'ink' });
      d.path('M8 -22Q26 -18 39 6Q24 3 15 -4M-16 -27Q-4 -21 -1 -15', { role: 'edge' });
      d.path('M6 0Q4 -1 2 0L0 -5M12 3Q-1 4 -4 -3', { role: 'fine' });
    });
  }

  // Front section through the crown and sliding collar, enlarged to reveal
  // the axial travel. The link angle is taken directly from the rib pin.
  function section(ctx, d, m) {
    const center = [814, 378],
      radius = 101;
    const left = plus(center, [-radius, 0]);
    const end = plus(m.slide, [18.47, 4.45]);
    d.poly([end, [655, 345], [677, 378], left], { role: 'fine', ink: 'detail' });
    d.circle(m.slide, 19, { role: 'fine', dash: [5, 4] });
    d.circle(center, radius + 6, { role: 'fine', ink: 'guide' });
    d.circle(center, radius, { role: 'edge', fill: 'dark' });
    crop(ctx, d.ovalData(center, radius), () => {
      const mag = 1.29;
      at(
        ctx,
        ...center,
        0,
        () => {
          const top = -m.collar / 2,
            lower = m.collar / 2;
          const pivot = [0, lower];
          const tip = [-m.pinR, -m.pinZ + top];
          const fixed = [0, top];
          d.rect(-4, -92, 8, 184, { role: 'edge', fill: 'paper' });
          d.hatch(d.rectData(-4, -92, 8, 184), [-4, -89, 8, 177], { pitch: 3, width: 0.72, angle: 0.83 });
          d.poly(
            [
              [-88, top],
              [88, top],
            ],
            { role: 'center' },
          );
          d.axis([-89, lower], [89, lower], 0);
          d.rect(-16, top - 7, 32, 14, { role: 'outline', fill: 'light', r: 1.2 });
          d.hatch(d.rectData(-16, top - 7, 32, 14), [-16, top - 7, 32, 14], { pitch: 4.4, angle: -0.83 });
          const ribArc = sample(24, (u) => {
            const [r, z] = m.curve(u * seat);
            return [-r, top - z];
          });
          d.poly(ribArc, { width: 6.8, ink: 'ink' });
          d.poly(ribArc, { width: 4.4, ink: 'face' });
          linePipe(d, pivot, tip, 5, 'light');
          d.path('M-12 ' + (lower - 9) + 'h24v15h-4v22h-16v-22h-4Z', { role: 'outline', fill: 'paper' });
          d.hatch(d.rectData(-8, lower + 6, 16, 19), [-8, lower + 6, 16, 19], { pitch: 4, angle: -0.83 });
          d.rect(-10, lower + 26, 20, 3, { role: 'edge', fill: 'face' });
          d.line([-12, lower + 6], [12, lower + 6], { role: 'fine' });
          pin(d, fixed, 5.1);
          pin(d, pivot, 5.1);
          d.axis([0, -90], [0, 90], 1);
        },
        mag,
      );
      const upper = plus(center, [16, -m.collar / 2], mag),
        lower = plus(center, [16, m.collar / 2], mag);
      d.dimension(upper, lower, -28, { size: 15.5, digits: 1, axis: 'y', scale: mag });
    });
    for (const a of [0, PI / 2, PI, 1.5 * PI]) {
      const dir = [cos(a), sin(a)];
      d.line(plus(center, dir, radius - 4), plus(center, dir, radius + 12), { role: 'fine', ink: 'detail' });
    }
  }
  function paint(ctx, t) {
    const d = B.plate(ctx, {
      scale: 1,
      pen: 1.02,
      colors: {
        paper: '#062e54',
        dark: '#031d3e',
        face: '#104770',
        light: '#1a5d85',
        ink: '#e9fff7',
        detail: '#9fdae6',
        guide: '#589cb7',
        measure: '#ffe093',
      },
    });
    const m = pose(t);
    d.paper({ pitch: 20, opacity: 0.32 });
    construction(d, m);
    const widthOpacity = 1 - beat(t, 28, 41, 109, 124);
    if (widthOpacity > 0) {
      ctx.save();
      ctx.globalAlpha = widthOpacity;
      const left = m.spoke(PI, 1.02),
        right = m.spoke(0, 1.02);
      d.dimension(left, right, 57 - left[1], { axis: 'x', digits: 1, ink: 'detail', size: 16 });
      ctx.restore();
    }
    wind(d, t, m);
    canopy(ctx, d, m, false);
    frameWork(ctx, d, m);
    canopy(ctx, d, m, true);
    crown(ctx, d, m);
    fist(ctx, d, m);
    section(ctx, d, m);
  }
  globalThis.RezicsTransfer = {
    title: 'Over centre',
    frames: 144,
    hero: 64,
    events: [17, 36, 55, 81, 97, 114],
    paint,
  };
})();

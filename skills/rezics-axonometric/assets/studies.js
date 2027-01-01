// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  const { view, fit, rect, ring, shade } = RezicsAxonometric;
  const { PI, sin, cos, max, min } = Math;
  const turn = 2 * PI;
  const ink = '#17363f',
    ivory = '#fff3cb',
    white = '#fffcef',
    red = '#e64c30';
  const pine = '#185b48',
    teal = '#197d79',
    mint = '#81bca1',
    glass = '#235169';
  const gold = '#ffb523',
    oak = '#a45430',
    clay = '#c86f3c',
    grass = '#aabf4d';
  const sea = '#179ba7',
    surf = '#81e1cf',
    cream = '#ffce7e',
    soil = '#9a5c3f';
  const deck = '#cf955d';
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const noise = (i) => (((sin(i * 173.36 + 2.32) * 47593.2) % 1) + 1) % 1;
  const smooth = (x) => ((x = min(1, max(0, x))), x * x * (3 - 2 * x));
  const wave = (t, offset = 0) => sin(turn * (t + offset));
  const loop = (t, offset = 0) => cos(turn * (t + offset));
  const W = 13,
    D = 7.6;

  function base(ctx, p, peaks, paper, substrate, top) {
    const tile = rect(0, 0, W, D, 0.47);
    const limits = tile.flatMap(([x, y]) => [
      [x, y, 0],
      [x, y, -p.depth],
    ]);
    const opts = fit(limits.concat(peaks), p, [54, 34, 852, 466]);
    const v = view(ctx, opts);
    const sky = ctx.createRadialGradient(458, 286, 47, 458, 286, 608);
    sky.addColorStop(0, white);
    sky.addColorStop(1, paper);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 960, 540);
    for (let i = 7; i >= 0; i--) {
      const spread = i * 0.08;
      v.contact(rect(0, 0, W + spread, D + spread, 0.52 + spread), -p.depth, [0.16, -0.1], 0.038);
    }
    v.prism(tile, -p.depth, -p.depth * 0.78, shade(substrate, 0.78));
    v.prism(tile, -p.depth * 0.78, -p.depth * 0.22, substrate);
    v.prism(tile, -p.depth * 0.22, 0, top);
    return v;
  }

  function tree(v, x, y, z, s, palette = 0, slim = false) {
    const tones = [
      [pine, '#34875b', '#68a64f'],
      ['#568733', '#87ad32', '#b9cf40'],
      ['#aa442a', '#ed7532', '#ffb532'],
      ['#144f45', '#317963', '#4e9f7b'],
    ][palette];
    const t = v.child([x, y, z], 0, s);
    t.contact(ring(0.11, 0.04, 0.37, 0.186), 0, [0, 0], 0.29);
    t.line(
      [
        [0, 0, 0],
        [0.043, 0.015, 0.742],
      ],
      0.088,
      '#683d2b',
    );
    if (slim) {
      t.ball([0.03, 0, 0.692], [0.205, 0.205, 0.566], tones[1]);
      t.ball([0.028, 0, 1.015], [0.133, 0.129, 0.391], tones[2]);
      return;
    }
    for (const [u, q, h, r, c] of [
      [-0.168, 0.09, 0.61, 0.23, 0],
      [0.24, 0.04, 0.664, 0.233, 1],
      [0.081, -0.126, 0.605, 0.241, 0],
      [-0.052, 0.014, 0.845, 0.311, 1],
      [-0.19, -0.105, 0.845, 0.19, 2],
      [0.113, 0.031, 0.971, 0.179, 2],
    ]) {
      t.line(
        [
          [0, 0, 0.262],
          [u, q, h],
        ],
        0.048,
        '#814a2b',
      );
      t.ball([u, q, h], [r * 1.15, r, r * 0.93], tones[c]);
    }
  }

  function hedge(v, x, y, z, n, spacing = 0.29) {
    for (const i of range(n)) {
      const r = 0.139 + 0.105 * noise(i + 18),
        u = x + spacing * i;
      v.ball([u, y, z + r * 0.39], [r * 1.1, r, r], i % 3 === 0 ? pine : '#5f9634');
      v.ball([u - 0.09, y - 0.043, z + r * 1.14], r * 0.3, i % 4 === 0 ? red : gold);
      v.ball([u + 0.075, y - 0.112, z + r * 0.96], r * 0.26, ivory);
    }
  }

  function rail(v, x, y, z, len, count, color = ivory) {
    for (const i of range(count + 1)) v.box(x + (len * i) / count, y, z, 0.074, 0.086, 0.42, color);
    for (const h of [0.16, 0.349])
      v.line(
        [
          [x, y, z + h],
          [x + len, y, z + h],
        ],
        0.054,
        color,
      );
  }

  function windowPane(v, x, y, z, w, h, side = false, door = false) {
    const panel = (u, t, a, b, c, r = 0.015) =>
      v.panel([x + (side ? 0 : u), y + (side ? u : 0), z + t], a, b, c, r, side);
    panel(0, 0, w + 0.111, h + 0.113, ivory);
    panel(0, 0, w, h, teal);
    panel(0, 0.008, w - 0.09, h - 0.114, glass);
    panel(-w * 0.268, h * 0.177, w * 0.219, h * 0.354, '#5e989a');
    panel(0, h * 0.18, w - 0.033, 0.035, ivory);
    panel(0, 0, 0.037, h - 0.061, ivory);
    if (door) {
      panel(0, -h * 0.258, w - 0.064, h * 0.354, teal);
      panel(0.084, -0.106, 0.029, 0.127, gold);
    }
    panel(0, -h / 2 - 0.064, w + 0.177, 0.076, ivory);
  }

  function roof(v, x, y, z, w, d, h, tone, side = false) {
    const point = (u, q, t) => (side ? [x + q, y + u, z + t] : [x + u, y - q, z + t]);
    const peak = -d / 2;
    v.face([point(w / 2, -d / 2, 0), point(w / 2, 0, h), point(w / 2, d / 2, 0)], cream);
    const under = side ? -w / 2 : w / 2;
    for (const k of [-1, 1]) {
      v.line([point(under, 0, h), point(under, (k * d) / 2, 0)], 0.095, ivory);
    }
    // The near side of a transverse gable sits on the negative Y end.
    if (side) v.face([point(under, -d / 2, 0), point(under, 0, h), point(under, d / 2, 0)], cream);
    for (const q of [peak, -peak]) {
      const a = point(-w / 2, 0, h),
        b = point(w / 2, 0, h);
      const c = point(w / 2, q, 0),
        e = point(-w / 2, q, 0);
      const far = q === peak;
      const color = shade(tone, far ? 0.75 : 1);
      v.face([a, b, c, e], color);
      const divisions = Math.ceil(w / 0.217);
      for (const i of range(divisions)) {
        const u = ((i + 0.5) / divisions - 0.5) * w;
        v.line([point(u, 0, h), point(u, q, 0)], 0.026, shade(color, 1.24));
      }
      v.line([c, e], 0.094, shade(tone, 0.69));
      v.line([point(under, 0, h), point(under, q, 0)], 0.092, ivory);
    }
    v.line([point(-w * 0.51, 0, h), point(w * 0.51, 0, h)], 0.128, shade(tone, 1.16));
  }

  function ripples(v, t, x, y, w, d, n) {
    for (const i of range(n)) {
      const u = x + w * (noise(i) - 0.5) + 0.064 * wave(t, i * 0.341);
      const q = y + d * (noise(i + 34) - 0.5);
      const len = 0.084 + 0.168 * (0.5 + 0.5 * wave(t, i * 0.22));
      v.line(
        [
          [u - len, q, 0.014],
          [u + len, q, 0.014],
        ],
        0.022,
        i % 3 ? surf : '#e0f8e3',
      );
    }
  }

  function breeze(v, t, peaks) {
    for (const [i, [x, y, z, s]] of peaks.entries()) {
      const w = v.child([x + 0.229 * wave(t), y, z + 0.081 * wave(t, i * 0.236)], -23, s);
      for (const dir of [-1, 1]) {
        const h = 0.21 * wave(2 * t, i * 0.34);
        w.face(
          [
            [-0.091, 0, 0],
            [0.09, 0, 0],
            [0.072, 0.28 * dir, 0.21 + h],
            [-0.125, 0.66 * dir, 0.15 + 1.5 * h],
            [-0.139, 0.287 * dir, 0.074 + h],
          ],
          '#67858b',
        );
        w.face(
          [
            [-0.09, 0, 0.014],
            [0.09, 0, 0.014],
            [0.072, 0.28 * dir, 0.233 + h],
            [-0.057, 0.507 * dir, 0.185 + 1.32 * h],
            [-0.151, 0.287 * dir, 0.102 + h],
          ],
          white,
        );
      }
      w.ball([0, 0, 0], [0.186, 0.07, 0.071], ivory);
      w.ball([0.172, 0, 0.018], 0.075, white);
    }
  }

  function station(v) {
    v.contact(rect(-0.531, 1.375, 8.05, 2.766, 0.053), 0.417);
    v.box(-0.531, 1.375, 0.411, 8.05, 2.76, 0.213, '#855841', 0.04);
    v.box(-0.531, 1.375, 0.625, 8.07, 2.78, 0.075, deck, 0.04, '#edbe7d');
    v.line(
      [
        [-4.51, 0.128, 0.706],
        [3.44, 0.128, 0.706],
      ],
      0.081,
      ivory,
    );
    const a = v.child([-1.044, 1.644, 0.7]);
    a.contact(rect(0, 0, 5.411, 2.01), 0);
    a.box(0, 0, 0, 5.3, 1.99, 1.665, cream);
    a.box(0, 0, 0.091, 5.36, 2.054, 0.121, clay);
    for (const u of [-2.21, -1.409, 0.27, 1.163, 2.07]) windowPane(a, u, -1, 0.791, 0.603, 0.866);
    for (const u of [-0.473, 0.428]) windowPane(a, 2.655, u, 0.851, 0.609, 0.838, true);
    for (const u of [-2.55, 2.571, 0.708]) a.box(u, -1.191, 0.048, 0.083, 0.081, 1.427, teal);
    a.face(
      [
        [-2.68, -0.922, 1.583],
        [2.679, -0.922, 1.583],
        [2.679, -1.54, 1.348],
        [-2.68, -1.54, 1.348],
      ],
      teal,
    );
    a.line(
      [
        [-2.68, -1.54, 1.348],
        [2.679, -1.54, 1.348],
      ],
      0.106,
      ivory,
    );
    for (const i of range(27)) a.panel([-2.58 + i * 0.196, -1.54, 1.347], 0.097, 0.107, gold);
    roof(a, 0, 0, 1.593, 5.71, 2.452, 0.792, '#226771');
    a.box(1.443, 0.374, 2.129, 0.406, 0.401, 0.762, clay);
    a.box(1.443, 0.374, 2.812, 0.501, 0.522, 0.092, ivory, 0, oak);
    const b = a.child([-0.931, -0.192, 0]);
    b.box(0, 0, 0, 1.684, 2.115, 2.495, cream);
    for (const i of [-1, 1]) b.box(i * 0.772, -1.064, 0, 0.107, 0.108, 2.487, ivory);
    windowPane(b, 0, -1.073, 0.696, 0.943, 1.305, false, true);
    for (const y of [-0.631, -0.211, 0.209, 0.629]) {
      b.panel([0.849, y, 2.12], 0.202, 0.316, ivory, 0.021, true);
      b.panel([0.849, y, 2.12], 0.138, 0.25, teal, 0.013, true);
    }
    b.box(0, -1.106, 1.533, 1.878, 0.503, 0.136, teal);
    b.box(0, -1.115, 1.479, 1.881, 0.533, 0.059, ivory);
    roof(b, 0, 0, 2.469, 2.466, 2.169, 0.845, '#277d7d', true);
    const clock = ring(0, 0, 0.41, 0.41).map(([u, t]) => [u, -1.251, 2.279 + t]);
    b.face(clock, ivory);
    b.line(clock.concat([clock[0]]), 0.075, teal);
    const hand = (i, r) => [r * sin((i * PI) / 6), -1.254, 2.279 + r * cos((i * PI) / 6)];
    for (const i of range(12)) b.line([hand(i, 0.308), hand(i, 0.358)], 0.024, ink);
    b.line([hand(-2, 0.229), hand(0, 0), hand(1, 0.267)], 0.043, ink);
    b.ball(hand(0, 0), 0.047, red);
    v.box(2.766, 1.839, 0.699, 1.317, 0.412, 0.29, oak);
    hedge(v, 2.263, 1.846, 1, 5, 0.242);
    for (const x of [-4.029, -3.635, 1.904, 2.413]) {
      for (const i of [-1, 1])
        v.line(
          [
            [x + i * 0.046, 0.432, 0.702],
            [x + i * 0.044, 0.432, 0.871],
          ],
          0.074,
          ink,
        );
      v.box(x, 0.432, 0.819, 0.199, 0.163, 0.226, x < 0 ? red : teal, 0.044);
      v.ball([x, 0.432, 1.106], 0.102, '#eda45e');
      v.ball([x, 0.432, 1.17], [0.128, 0.138, 0.068], x < 0 ? teal : red);
    }
  }

  function train(v, x, t, bad) {
    const lift = bad ? 0.526 + 0.069 * wave(2 * t) : 0;
    v.contact(rect(x, -0.929, 4.824, 1.341, 0.234), 0.479, [0.06, -0.136], 0.39);
    const a = v.child([x, -0.92, 0.606 + lift]);
    for (const i of [-1.793, -1.232, 1.232, 1.793]) {
      a.panel([i, -0.44, 0.163], 0.327, 0.327, ink, 0.163);
      a.panel([i, -0.446, 0.163], 0.172, 0.172, '#80969b', 0.086);
      const phase = x * 6.1;
      a.line(
        [
          [i, -0.448, 0.163],
          [i + 0.067 * cos(phase), -0.448, 0.163 + 0.067 * sin(phase)],
        ],
        0.023,
        ink,
      );
    }
    a.box(0, 0, 0.238, 4.778, 1.106, 0.159, ink, 0.14);
    a.box(0, 0, 0.397, 4.713, 1.263, 0.537, red, 0.211);
    a.box(0, 0, 0.934, 4.72, 1.272, 0.067, gold, 0.218);
    a.box(0, 0, 1, 4.714, 1.265, 0.691, ivory, 0.21);
    for (const u of [-1.834, 1.834]) {
      a.panel([u, -0.638, 1.007], 0.503, 1.161, shade(red, 0.79), 0.051);
      a.panel([u, -0.641, 1.008], 0.452, 1.105, red, 0.036);
      a.panel([u, -0.649, 1.319], 0.349, 0.482, ivory, 0.04);
      a.panel([u, -0.655, 1.319], 0.298, 0.438, glass, 0.038);
      a.panel([u + 0.133, -0.661, 0.913], 0.043, 0.154, ivory);
    }
    for (const i of range(5)) {
      const u = (i - 2) * 0.589;
      a.panel([u, -0.642, 1.334], 0.517, 0.496, ink, 0.069);
      a.panel([u, -0.645, 1.333], 0.461, 0.437, glass, 0.048);
      a.panel([u, -0.649, 1.469], 0.442, 0.099, '#7cbab5');
      if (i % 2 === 0) a.panel([u - 0.071, -0.65, 1.241], 0.161, 0.194, '#9c7156', 0.078);
    }
    a.panel([0, -0.641, 0.534], 2.983, 0.056, ivory);
    for (const dir of [-1, 1]) {
      a.panel([2.358, dir * 0.236, 1.326], 0.412, 0.507, glass, 0.06, true);
      a.panel([2.363, dir * 0.236, 1.468], 0.384, 0.092, '#7eb6af', 0.027, true);
      a.line(
        [
          [2.376, dir * 0.206, 1.106],
          [2.376, dir * 0.337, 1.349],
        ],
        0.022,
        ink,
      );
      a.panel([2.364, dir * 0.351, 0.777], 0.221, 0.221, ink, 0.108, true);
      a.panel([2.371, dir * 0.351, 0.777], 0.151, 0.151, '#ffeb8c', 0.075, true);
    }
    a.panel([2.38, 0, 0.725], 0.203, 0.203, gold, 0.101, true);
    a.box(0, 0, 1.684, 4.788, 1.316, 0.108, ink, 0.233);
    a.loft(rect(0, 0, 4.737, 1.294, 0.216), rect(0, 0, 4.433, 0.94, 0.178), 1.786, 1.954, '#b7c7bf', '#d8ded2');
    for (const u of [-1.683, -0.212, 0.709, 1.512]) {
      a.box(u, 0, 1.951, 0.351, 0.564, 0.129, '#80969b', 0.069);
      for (const i of range(4)) a.box(u - 0.093 + i * 0.062, 0, 2.077, 0.028, 0.411, 0.026, ivory);
    }
    for (const y of [-0.143, 0.143])
      a.line(
        [
          [-0.676, y, 1.957],
          [-1.343, y, 2.287],
          [-0.693, y, 2.683],
        ],
        0.047,
        ink,
      );
    a.line(
      [
        [-0.693, -0.457, 2.683],
        [-0.693, 0.457, 2.683],
      ],
      0.051,
      ink,
    );
  }

  function coastal(ctx, frame, p, bad) {
    const t = frame / 144;
    const v = base(
      ctx,
      p,
      [
        [-1.97, 2.794, 4.02],
        [-5.801, 3.27, 2.21],
        [2.422, 2, 4.43],
      ],
      '#e9d4aa',
      '#146680',
      sea,
    );
    ripples(v, t, 0, -3.25, 11.995, 0.714, 61);
    const shore = (x) => -2.239 + 0.191 * sin(x * 0.982) + 0.103 * cos(x * 1.529);
    for (const [d, z0, z1, c] of [
      [-0.543, 0, 0.023, surf],
      [-0.37, 0.023, 0.126, '#efbb7d'],
      [-0.166, 0.126, 0.369, soil],
      [0, 0.369, 0.417, grass],
    ]) {
      const front = range(51).map((i) => {
        const x = i * 0.26 - 6.5;
        return [x, shore(x) + d];
      });
      v.prism(front.concat(rect(0, 0, W, D, 0.47).slice(0, 12)), z0, z1, c);
    }
    for (const i of range(68)) {
      const x = -6.341 + i * 0.185;
      const r = 0.046 + 0.124 * noise(i + 11);
      v.ball([x, shore(x) - 0.211, 0.16], [r * 1.19, r, r * 0.86], ['#986858', '#77564a', '#dda16c'][i % 3]);
    }
    for (const side of [-1, 1]) {
      v.box(side * 4.651, 2.354, 0.417, 3.522, 2.602, 0.338, '#7c9f36', 0.497, grass);
      rail(v, side < 0 ? -6.17 : 3.121, 0.658, 0.417, 2.986, 9);
    }
    for (const [x, y, z, h, c, slim] of [
      [-5.79, 2.81, 0.755, 1.17, 3, true],
      [-4.69, 2.154, 0.755, 1.526, 1],
      [-5.65, 1.487, 0.755, 1.417, 0],
      [3.416, 2.461, 0.755, 1.806, 1],
      [4.694, 2.745, 0.755, 2.065, 3, true],
      [5.619, 2.245, 0.755, 1.796, 0],
      [4.171, 1.495, 0.755, 1.5, 1],
      [5.881, 1.486, 0.755, 1.173, 1, true],
    ])
      tree(v, x, y, z, h, c, slim);
    hedge(v, -6.136, 0.96, 0.418, 7);
    hedge(v, 3.206, 0.979, 0.418, 11);
    station(v);
    v.box(0, -0.92, 0.42, 12.996, 1.322, 0.039, '#8e7865');
    for (const i of range(60)) v.box(-6.389 + i * 0.216, -0.92, 0.462, 0.12, 1.168, 0.069, '#543d34');
    for (const y of [-1.274, -0.566]) {
      v.box(0, y, 0.534, 12.99, 0.076, 0.071, ink, 0, '#adc0bc');
    }
    for (const i of range(9)) {
      const x = -6.08 + i * 1.399;
      if (shore(x) < -2.18) hedge(v, x, -1.875, 0.42, 4);
    }
    v.box(5.504, 0.084, 0.417, 0.129, 0.126, 2.66, ivory);
    for (const j of range(5)) v.box(5.504, 0.084, 0.647 + j * 0.48, 0.134, 0.135, 0.237, red);
    v.line(
      [
        [5.504, 0.084, 2.804],
        [4.713, 0.084, 2.804 + 0.559 * smooth((wave(t) + 0.6) * 2)],
      ],
      0.158,
      red,
    );
    v.ball([5.504, 0.043, 2.801], 0.117, ink);
    v.ball([5.536, -0.042, 2.839], 0.065, gold);
    train(v, -2.284 * loop(t), t, bad);
    const x = -4.146;
    for (const i of range(10)) v.box(x, -2.384 - i * 0.131, 0.216, 0.804, 0.116, 0.084, i % 3 ? deck : oak);
    for (const s of [-1, 1]) {
      for (const y of [-2.558, -3.436]) v.box(x + s * 0.303, y, 0, 0.11, 0.105, 0.532, oak, 0, ivory);
    }
    const a = v.child([-1.412, -3.107, 0.046 + 0.027 * wave(t)], 4 + 3 * wave(t));
    const hull = [
      [-0.893, -0.238],
      [0, -0.359],
      [0.523, -0.232],
      [0.923, 0],
      [0.523, 0.232],
      [0, 0.359],
      [-0.893, 0.238],
    ];
    a.prism(hull, 0, 0.219, red, ivory);
    a.line(
      [
        [0, 0, 0.214],
        [0, 0, 1.633],
      ],
      0.042,
      oak,
    );
    a.face(
      [
        [-0.832, 0, 0.417],
        [-0.044, 0, 0.417],
        [-0.044, 0, 1.498],
      ],
      ivory,
    );
    a.face(
      [
        [-0.523, 0, 0.838],
        [-0.047, 0, 0.838],
        [-0.047, 0, 0.581],
        [-0.709, 0, 0.581],
      ],
      red,
    );
    a.face(
      [
        [0.052, 0, 0.39],
        [0.691, 0, 0.363],
        [0.071, 0, 1.293],
      ],
      white,
    );
    a.face(
      [
        [0, 0, 1.573],
        [-0.3, 0, 1.63],
        [0, 0, 1.731],
      ],
      red,
    );
    breeze(v, t, [
      [2.466, 1.886, 4.313, 0.861],
      [3.821, 2.267, 4.116, 0.592],
    ]);
  }

  function cottage(v, x, y, z, tone, cap, scale = 1) {
    const b = v.child([x, y, z], 0, scale);
    b.contact(rect(0, 0, 2.6, 1.688), 0);
    b.box(0, 0, 0, 2.517, 1.644, 1.476, tone);
    b.box(0, 0, 0.067, 2.536, 1.653, 0.113, shade(tone, 0.68));
    b.box(0.644, 0.167, 1.837, 0.349, 0.384, 0.639, clay);
    for (const i of [-1, 1]) {
      windowPane(b, i * 0.838, -0.826, 0.817, 0.478, 0.711);
      windowPane(b, 1.263, i * 0.366, 0.817, 0.393, 0.711, true);
    }
    windowPane(b, 0, -0.838, 0.616, 0.543, 1.114, false, true);
    roof(b, 0, 0, 1.448, 2.892, 2.025, 0.735, cap);
    b.box(0.644, 0.167, 2.043, 0.363, 0.406, 0.452, clay);
    b.box(0.644, 0.167, 2.467, 0.437, 0.474, 0.091, ivory);
  }

  function bank(v, dir) {
    const x = 4.198 * dir;
    v.box(x, 0, 0, 4.581, 7.554, 0.364, '#914936', 0.27);
    v.box(x, 0, 0.364, 4.581, 7.554, 0.343, '#d27849', 0.27);
    v.box(x, 0, 0.707, 4.581, 7.554, 0.119, '#f5c898', 0.27);
    v.box(x, 0, 0.826, 4.324, 7.317, 0.069, '#92bc78', 0.207);
    for (const i of range(10)) {
      const u = x + (i - 4.5) * 0.407;
      v.panel([u, -3.78, 0.554], 0.323, 0.109, i % 2 ? '#ad6043' : '#ce8652');
      v.panel([u + 0.127, -3.78, 0.259], 0.271, 0.144, i % 2 ? '#aa503b' : '#c06b4c');
    }
    for (const i of range(11)) {
      const y = (i - 5) * 0.61;
      v.box(dir * 2.119, y, 0.894, 0.44, 0.57, 0.041, '#f5c898');
      if (dir < 0) v.panel([-1.908, y, 0.535], 0.441, 0.12, i % 2 ? oak : clay, 0.01, true);
      if (i % 2 === 0) {
        v.prism(ring(dir * 2.133, y, 0.096, 0.096, 12), 0.926, 1.122, ink);
        v.prism(ring(dir * 2.133, y, 0.126, 0.126, 12), 1.108, 1.177, teal);
      }
    }
    const houseX = dir * 4.529;
    tree(v, houseX + dir * 1.367, 2.017, 0.898, 1.529, dir > 0 ? 1 : 0, true);
    if (dir < 0) {
      cottage(v, houseX, 2.306, 0.894, ivory, red, 1.086);
      hedge(v, houseX - 1.115, 1.161, 0.896, 7, 0.369);
      for (const y of [-2.551, 1.962]) {
        const life = ring(y, 0.438, 0.206, 0.206, 24).map(([u, z]) => [-1.867, u, z]);
        for (const i of range(24)) v.line([life[i], life[(i + 1) % 24]], 0.086, i % 6 < 3 ? ivory : red);
      }
    } else {
      const shed = v.child([houseX, 2.273, 0.895]);
      shed.box(0, 0, 0, 3.106, 1.832, 1.194, '#de823a');
      for (const x of [-0.749, 0.749]) {
        shed.panel([x, -0.923, 0.538], 1.177, 1.076, ivory);
        shed.panel([x, -0.929, 0.492], 1.026, 0.982, teal);
        for (const j of range(5)) shed.panel([x, -0.937, 0.103 + j * 0.168], 1.001, 0.034, mint);
        for (const j of [-1, 0, 1]) shed.panel([x + j * 0.315, -0.947, 0.821], 0.257, 0.163, glass);
      }
      windowPane(shed, 1.567, 0, 0.695, 0.711, 0.566, true);
      roof(shed, 0, 0, 1.167, 3.43, 2.139, 0.567, '#235f68');
      const strand = range(11).map((i) => [-1.485 + 0.304 * i, -1.037, 1.291 - 0.211 * sin((PI * i) / 10)]);
      shed.line(strand, 0.023, ink);
      for (const i of range(10)) {
        const [x, y, z] = strand[i];
        shed.face([strand[i], strand[i + 1], [x + 0.156, y, z - 0.241]], [red, ivory, gold][i % 3]);
      }
      hedge(v, 2.622, 1.316, 0.897, 3);
    }
    for (const y of [0.137, -0.617]) v.box(x, y, 0.891, 4.219, 0.708, 0.069, '#dfb47e');
    for (const i of range(6)) v.box(x + (i - 2.5) * 0.704, -0.212, 0.959, 0.344, 0.061, 0.013, ivory);
  }

  function quay(v, dir) {
    const x = 4.198 * dir;
    rail(v, x - 1.842, -1.105, 0.897, 3.433, 9, ivory);
    tree(v, x - 1.187, -2.167, 0.896, 1.317, dir < 0 ? 1 : 3);
    tree(v, x + 1.142, -2.292, 0.896, 1.097, dir > 0 ? 1 : 0, true);
    hedge(v, x - 1.791, -3.137, 0.896, 10, 0.398);
    // A stack of freight on the near quay.
    for (const i of range(3)) {
      const q = x - 0.441 + i * 0.46;
      v.box(q, -2.667, 0.897, 0.418, 0.578, 0.45, dir > 0 ? gold : deck);
      v.line(
        [
          [q - 0.143, -2.962, 0.953],
          [q + 0.147, -2.962, 1.289],
        ],
        0.04,
        oak,
      );
      v.line(
        [
          [q + 0.143, -2.962, 0.953],
          [q - 0.147, -2.962, 1.289],
        ],
        0.04,
        oak,
      );
    }
  }

  function launch(v, y, t) {
    const b = v.child([0, y, 0.018 + 0.029 * wave(2 * t)], 0, 1);
    const hull = [
      [-0.697, 0.963],
      [-0.742, -0.391],
      [-0.533, -0.866],
      [0, -1.236],
      [0.533, -0.866],
      [0.742, -0.391],
      [0.697, 0.963],
    ];
    b.contact(ring(0, 0, 0.981, 1.334), 0, [0.106, 0.109], 0.38);
    b.loft(
      hull.map(([x, y]) => [x * 0.837, y * 0.858]),
      hull,
      0,
      0.349,
      red,
    );
    b.prism(hull, 0.347, 0.514, ink, cream);
    for (const dir of [-1, 1]) {
      b.line(
        [
          [0.702 * dir, 0.93, 0.517],
          [0.727 * dir, -0.403, 0.517],
          [0.517 * dir, -0.849, 0.517],
          [0, -1.22, 0.517],
        ],
        0.082,
        ivory,
      );
      for (const p of [-0.216, 0.239, 0.689]) {
        b.panel([0.743 * dir, p, 0.335], 0.303, 0.303, ink, 0.15, true);
        b.panel([0.743 * dir, p, 0.335], 0.149, 0.149, red, 0.073, true);
      }
    }
    b.box(0, 0.147, 0.503, 1.127, 1.167, 0.858, '#f9b43c', 0.112);
    for (const i of [-1, 1]) {
      windowPane(b, 0.245 * i, -0.441, 1.039, 0.361, 0.407);
      windowPane(b, 0.574, 0.113 + 0.241 * i, 1.039, 0.361, 0.407, true);
    }
    b.box(0, 0.168, 1.371, 1.301, 1.389, 0.117, ivory, 0.159);
    b.box(0, 0.15, 1.489, 1.214, 1.273, 0.095, red, 0.12);
    b.prism(ring(0, 0.366, 0.208, 0.208, 20), 1.582, 2.066, ink);
    b.prism(ring(0, 0.366, 0.215, 0.215, 20), 1.799, 1.908, ivory);
    b.prism(ring(0, 0.366, 0.246, 0.246, 20), 2.052, 2.149, teal, ink);
    b.line(
      [
        [0, -0.337, 1.566],
        [0, -0.337, 2.281],
      ],
      0.045,
      oak,
    );
    b.face(
      [
        [0, -0.337, 2.092],
        [0, -0.337, 2.283],
        [0.408, -0.289, 2.113 + 0.041 * wave(t)],
      ],
      red,
    );
    b.prism(ring(0, -0.801, 0.12, 0.12), 0.522, 0.645, teal);
    for (const i of range(3)) {
      const u = (t * 4 + i / 3) % 1,
        r = 0.18 * (1 - u) ** 0.4;
      b.ball([-0.322 * u, 0.381 + u * 0.467, 2.278 + 0.676 * u], [r * 1.25, r, r], i % 2 ? '#c4d3ca' : '#e9eddb');
    }
    for (const dir of [-1, 1]) {
      const x = dir * 0.822;
      for (const i of range(5)) {
        const q = (t * 4 + i * 0.2) % 1;
        b.line(
          [
            [x + q * dir * 0.434, -0.449 + q, 0.037],
            [x + (q + 0.092) * dir * 0.439, -0.258 + q, 0.037],
          ],
          0.036,
          surf,
        );
      }
    }
  }

  function bridge(v, side, lift, bad) {
    const theta = lift * 1.239,
      c = cos(theta),
      s = sin(theta);
    const pivot = 2.631,
      z = 0.997;
    const anchor = side * pivot;
    const point = (u, y, h = 0) => [
      anchor - side * (u * c - h * s + (bad ? pivot * 0.49 * (1 - c) : 0)),
      y,
      z + u * s + h * c + (bad ? 0.432 * s : 0),
    ];
    for (const y of [0.437, -0.903]) v.box(anchor, y, 0.899, 0.572, 0.48, 0.322, ink, 0.038);
    // Every deck board and handrail shares the same hinge, measured from the shore.
    for (const i of range(13)) {
      const u = (i * pivot) / 13,
        end = ((i + 1) * pivot) / 13;
      v.face(
        [point(u, -0.842), point(end, -0.842), point(end, 0.392), point(u, 0.392)],
        i % 2 ? '#dd9b61' : '#efb675',
      );
    }
    for (const y of [0.371, -0.841]) {
      v.line([point(0, y), point(pivot, y)], 0.138, teal);
      for (const i of range(6))
        v.line([point((pivot * i) / 5, y, 0), point((pivot * i) / 5, y, 0.42)], 0.064, ivory);
      v.line([point(0, y, 0.412), point(pivot, y, 0.412)], 0.082, red);
      v.line([point(0, y, 0.211), point(pivot, y, 0.211)], 0.043, ivory);
      v.line(
        [
          [anchor, y, 0.942],
          [anchor, y, 2.069],
        ],
        0.148,
        teal,
      );
      v.line([[anchor, y, 2.069], point(1.941, y, 0.163)], 0.029, ink);
      v.ball([anchor, y, 2.071], 0.114, gold);
      v.panel([anchor, y - 0.062, z], 0.284, 0.284, gold, 0.14);
    }
  }

  function crossing(ctx, frame, p, bad) {
    const t = frame / 168;
    const v = base(
      ctx,
      p,
      [
        [-5.953, 3.217, 3.725],
        [3.121, 2.799, 3.742],
        [-2.741, 0.382, 4.118],
      ],
      '#d9e3ce',
      '#235777',
      '#218da9',
    );
    ripples(v, t, 0, 0, 3.443, 7.068, 76);
    const y = 2.418 * loop(t),
      lift = 1 - smooth((Math.abs(y) - 1.476) / 0.925);
    bank(v, -1);
    quay(v, -1);
    if (y > 1.45) launch(v, y, t);
    bridge(v, -1, lift, bad);
    if (y <= 1.45 && y >= -1.61) launch(v, y, t);
    bank(v, 1);
    bridge(v, 1, lift, bad);
    if (y < -1.61) launch(v, y, t);
    quay(v, 1);
  }

  function barley(v, x, y, w, d, t) {
    const c = '#ecd055';
    v.box(x, y, 0.006, w, d, 0.087, '#bc8035', 0.11, '#deb443');
    const n = Math.floor(d / 0.239),
      m = Math.floor(w / 0.14);
    for (const j of range(n)) {
      const q = y + d / 2 - ((j + 0.7) * d) / n;
      v.line(
        [
          [x - w * 0.489, q, 0.11],
          [x + w * 0.478, q, 0.11],
        ],
        0.061,
        '#b88431',
      );
      for (const i of range(m)) {
        const u = x - w / 2 + ((i + 0.35) * w) / m,
          seed = i + j * m;
        const lean = 0.051 + 0.097 * wave(t * 2, -u * 0.11 + q * 0.04);
        const h = 0.291 + noise(seed) * 0.137;
        const end = [u + lean, q, h];
        v.line([[u, q, 0.086], end], 0.022, seed % 2 ? '#a06c27' : cream);
        v.line([[u + lean * 0.62, q, h - 0.095], end], 0.063, (i + j) % 4 ? c : '#ffe596');
      }
    }
  }

  function mill(v, t, p, bad) {
    const b = v.child([-1.361, 0.633, 0]);
    const course = (r, h, s, k, color, lid = color) =>
      b.loft(ring(0, 0, r, r), ring(0, 0, s, s), h, k, color, lid);
    b.contact(ring(0, 0, 1.79, 1.674), 0, [0.259, 0.177], 0.32);
    course(1.373, 0, 1.314, 0.204, clay);
    course(1.321, 0.204, 1.143, 1.593, ivory);
    for (const yaw of [-31, 15, 71, 116]) {
      const a = (yaw * PI) / 180;
      const w = b.child([1.257 * sin(a), -1.257 * cos(a), 0], yaw);
      if (yaw === 15) {
        w.panel([0, -0.059, 0.594], 0.663, 1.196, oak, 0.149);
        windowPane(w, 0, -0.066, 0.578, 0.467, 0.975, false, true);
      } else windowPane(w, 0, -0.021, 0.799, 0.369, 0.642);
    }
    const railPoint = (a, r, h) => [r * sin(a), -r * cos(a), h];
    const angles = range(13).map((i) => (p.heading * PI) / 180 + ((i - 6) * PI) / 12);
    for (const a of angles) b.line([railPoint(a, 1.223, 0.936), railPoint(a, 1.714, 1.526)], 0.088, oak);
    course(1.771, 1.499, 1.79, 1.593, '#713b2d');
    course(1.803, 1.594, 1.803, 1.661, clay, '#bb803f');
    course(1.162, 1.659, 0.84, 3.393, white);
    course(0.924, 3.031, 0.895, 3.147, red);
    for (const yaw of [-26, 18, 64, 111]) {
      const a = (yaw * PI) / 180;
      const w = b.child([sin(a), -cos(a), 0], yaw);
      windowPane(w, 0, -0.034, 2.471, 0.417, 0.571);
      for (const i of [-1, 1]) w.panel([i * 0.307, -0.039, 2.47], 0.1, 0.579, red, 0.018);
    }
    for (const a of angles) b.line([railPoint(a, 1.754, 1.653), railPoint(a, 1.754, 2.126)], 0.048, oak);
    for (const h of [1.824, 2.121])
      b.line(
        angles.map((a) => railPoint(a, 1.754, h)),
        0.051,
        ivory,
      );
    course(1.097, 3.327, 1.128, 3.474, teal);
    course(1.139, 3.474, 0.761, 3.959, '#21494c');
    course(0.761, 3.96, 0.362, 4.197, '#295a56');
    course(0.362, 4.198, 0.077, 4.326, pine);
    b.ball([0, 0, 4.357], 0.103, gold);

    // The vanes rotate in the elevation plane and meet the same axle every turn.
    const hub = [0, -1.977, 3.494];
    b.line([[0, -0.685, hub[2]], hub], 0.179, oak);
    for (const i of range(4)) {
      const a = turn * (t + i / 4);
      const at = (r, q) => {
        const u = r * cos(a) - q * sin(a),
          w = r * sin(a) + q * cos(a);
        return bad ? [u, hub[1] + w, hub[2]] : [u, hub[1], hub[2] + w];
      };
      b.face([at(0.622, 0.073), at(2.618, 0.073), at(2.618, 0.534), at(0.622, 0.369)], ivory);
      b.face([at(2.25, 0.073), at(2.462, 0.073), at(2.462, 0.523), at(2.25, 0.508)], red);
      b.line([at(0.04, 0), at(2.679, 0)], 0.102, oak);
      b.line([at(0.541, 0.36), at(2.628, 0.538)], 0.047, '#815737');
      for (const j of range(9)) {
        const u = 0.594 + j * 0.252;
        b.line([at(u, -0.084), at(u, 0.381 + 0.022 * j)], 0.038, '#b68046');
      }
    }
    b.ball(hub, 0.244, red);
    b.ball([0, -2.171, hub[2]], 0.125, gold);
  }

  function harvest(ctx, frame, p, bad) {
    const t = frame / 144;
    const v = base(
      ctx,
      p,
      [
        [-5.653, 3.094, 2.524],
        [-1.806, -1.252, 6.341],
        [2.65, 1.014, 4.886],
      ],
      '#f7d9b2',
      '#bd6b3b',
      '#adad47',
    );
    const brook = (y) => 3.682 + 0.843 * sin(y * 0.87);
    for (const [w, h, c] of [
      [0.839, 0.01, '#e4c675'],
      [0.672, 0.018, teal],
      [0.569, 0.022, '#2caba8'],
    ]) {
      const bank = range(38).map((i) => (i / 37 - 0.5) * D);
      v.floor(bank.map((y) => [brook(y) - w, y]).concat(bank.reverse().map((y) => [brook(y) + w, y])), h, c);
    }
    for (const i of range(29)) {
      const y = (i - 14) * 0.25,
        u = brook(y) + 0.277 * wave(t, i * 0.917);
      v.line(
        [
          [u - 0.13, y, 0.03],
          [u + 0.13, y, 0.03],
        ],
        0.024,
        surf,
      );
    }
    for (const side of [-1, 1]) {
      const x = side > 0 ? 5.473 : -5.715;
      tree(v, x, 2.826, 0, 1.753, 2, true);
      tree(v, x + 0.462, 2.142, 0, 1.244, 1);
    }
    cottage(v, 1.702, 2.206, 0, '#e88b46', '#94472d', 0.868);
    hedge(v, 0.706, 1.456, 0, 9, 0.239);
    barley(v, -4.791, 0.664, 2.513, 2.982, t);
    barley(v, 1.718, 0.312, 2.09, 1.479, t);
    barley(v, 5.757, 0.41, 0.921, 2.732, t);
    const pathX = (y) => -0.615 + 0.576 * cos(y * 1.455);
    const pathY = range(24).map((i) => 0.651 - i * 0.193);
    v.floor(
      pathY.map((y) => [pathX(y) - 0.551, y]).concat(pathY.reverse().map((y) => [pathX(y) + 0.55, y])),
      0.067,
      '#ebbc74',
    );
    for (const i of range(20)) {
      const y = -0.71 - i * 0.14,
        x = pathX(y) + 0.326 * wave(i * 0.672);
      v.floor(ring(x, y, 0.161, 0.126, 8), 0.074, i % 3 ? '#da995c' : '#f7cf8c');
    }
    mill(v, t, p, bad);
    barley(v, -4.098, -2.413, 4.176, 1.741, t);
    rail(v, -5.974, -3.438, 0.038, 4.027, 10);
    rail(v, 0.481, -3.418, 0.038, 1.569, 4);
    hedge(v, 0.677, -2.872, 0.03, 5, 0.316);
    for (const i of range(11)) v.box(1.867 + i * 0.214, -1.817, 0.111, 0.193, 0.828, 0.169, i % 3 ? deck : clay);
    for (const s of [-1, 1]) {
      for (const x of [1.915, 3.968]) v.box(x, -1.82 + s * 0.381, 0.032, 0.129, 0.136, 0.714, oak, 0, ivory);
      v.line(
        [
          [1.915, -1.82 + s * 0.381, 0.661],
          [3.968, -1.82 + s * 0.381, 0.661],
        ],
        0.077,
        oak,
      );
    }
    tree(v, 5.467, -1.424, 0, 1.613, 2);
    tree(v, 5.972, -2.334, 0, 0.993, 0, true);
    hedge(v, 4.707, -3.071, 0.023, 6, 0.247);
    breeze(v, t, [
      [2.758, 0.353, 4.186, 0.939],
      [4.168, 1.219, 4.03, 0.654],
    ]);
  }

  globalThis.RezicsStudy = {
    id: 'axonometric',
    number: '18',
    name: 'Axonometric miniature',
    blurb: 'A parallel camera turns a working landscape into a tabletop model.',
    controls: [
      { id: 'heading', label: 'Camera heading', min: 19, max: 44, value: 31, step: 1, unit: '°' },
      { id: 'tilt', label: 'Elevation', min: 22, max: 36, value: 27, step: 1, unit: '°' },
      { id: 'depth', label: 'Tile thickness', min: 0.4, max: 1.5, value: 0.85, step: 0.05, unit: '' },
      { id: 'light', label: 'Face contrast', min: 0.3, max: 1.2, value: 0.85, step: 0.05, unit: '' },
    ],
    clips: [
      {
        id: 'coast-local',
        title: 'Coast local',
        frames: 144,
        hero: 62,
        events: [0, 36, 72, 108],
        note: 'A fast 2D projection of the coastal station. Follow the wheels as the train rolls between the two stops.',
        fault: 'The carriage drifts up from its rails as one rigid block.',
        fix: 'Set the wheel centers one wheel radius above the rail heads.',
        paint: coastal,
      },
      {
        id: 'lift-bridge',
        title: 'The lift bridge',
        frames: 168,
        hero: 53,
        events: [26, 42, 84, 126],
        note: 'Watch the lifting leaves in this 2D diagram. Their railings rise with the deck while the yellow pivot pins stay on the quay.',
        fault: 'The leaves lift away from their pins as the bridge opens.',
        fix: 'Rotate each deck and railing around its shore hinge.',
        paint: crossing,
      },
      {
        id: 'harvest',
        title: 'Wind in the barley',
        frames: 144,
        hero: 15,
        events: [0, 36, 72, 108],
        note: 'Follow a red band through one turn of this 2D mill. The canvas sails stay in a vertical plane above the waving crop.',
        fault: 'The sails spin flat over the fields like a ceiling fan.',
        fix: 'Turn each blade in the mill’s upright plane before projecting it.',
        paint: harvest,
      },
    ],
  };
})();

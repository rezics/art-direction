// SPDX-License-Identifier: AGPL-3.0-only
// A seaside shadow-box. The umbrella, the crook and both gloves share one pin.
(() => {
  'use strict';
  const P = globalThis.RezicsPaper;
  const { PI, sin, cos, min, max, abs } = Math;
  const tau = PI * 2;
  const dark = '#103743',
    foam = '#f9f2d5',
    gold = '#ffc54e';
  const profile = (p) => (typeof p === 'string' ? new Path2D(p) : p);
  function oval(x, y, w, h = w, angle = 0) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, angle, 0, tau);
    return p;
  }
  function fill(g, ink, p) {
    g.fillStyle = ink;
    g.fill(profile(p));
  }
  function line(g, ink, width, p) {
    g.strokeStyle = ink;
    g.lineWidth = width;
    g.stroke(profile(p));
  }
  function dot(g, ink, ...args) {
    fill(g, ink, oval(...args));
  }
  function box(g, ink, ...args) {
    g.fillStyle = ink;
    g.fillRect(...args);
  }
  function place(g, x, y, angle, draw, sx = 1, sy = sx) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(sx, sy);
    draw();
    g.restore();
  }
  // A single lamp high on the left, even as individual parts turn.
  function light(g) {
    const m = g.getTransform(),
      det = m.a * m.d - m.c * m.b;
    const k = Math.sqrt(abs(det)) / det;
    return [(0.3 * m.d - 0.84 * m.c) * k, (0.84 * m.a - 0.3 * m.b) * k];
  }
  function cut(g, ink, p, gap = 4, inside, options) {
    P.cut(
      g,
      profile(p),
      ink,
      {
        direction: light(g),
        gap,
        seed: gap * 119,
        thickness: 1.35,
        softness: 0,
        shade: '#152b455d',
        texture: 0.15,
        ...options,
      },
      inside,
    );
  }
  function ease(f, a, b) {
    const t = min(1, max(0, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function bow(f, a, b, c, d) {
    return ease(f, a, b) - ease(f, c, d);
  }
  function strip(points, depth, seed) {
    const p = new Path2D();
    for (let i = 1; i < points.length; ++i) {
      for (const [x, y] of P.tear(points[i - 1], points[i], { spacing: 3, roughness: depth, seed: seed + i }))
        p.lineTo(x, y);
    }
    p.lineTo(990, 570);
    p.lineTo(-30, 570);
    p.closePath();
    return p;
  }

  function bank(g, x, y, s) {
    place(
      g,
      x,
      y,
      0,
      () => {
        cut(
          g,
          '#fff5d2',
          'M-145 15Q-138 -3 -110 -2Q-94 -30 -69 -13C-63 -63 -4 -64 10 -30Q44 -56 64 -13C102 -19 91 6 146 13L162 16Z',
          4,
        );
        fill(g, '#f1dcae', 'M-109 13Q-86 4 -58 8Q-43 -7 -20 9Q24 0 64 13Z');
      },
      s,
    );
  }
  function lighthouse(g) {
    place(g, 804, 267, 0, () => {
      cut(g, dark, 'M-18 -97V-119L0 -133L18 -119V-97Z', 4);
      box(g, gold, -12, -115, 24, 18);
      box(g, '#fffbdb', -10, -114, 8, 14);
      for (const x of [-8, 6]) box(g, dark, x, -116, 2, 18);
      line(g, dark, 2, 'M0 -127V-141');
      dot(g, dark, 0, -141, 2.5);
      const tower = P.pierce(
        profile('M-14 -94H14L28 2H-28Z'),
        profile('M-4 0V-15Q0 -24 6 -15V0Z'),
        oval(3, -52, 3.2, 5.4),
      );
      fill(g, dark, 'M-9 0H11V-83H-9Z');
      cut(
        g,
        foam,
        tower,
        6,
        () => {
          fill(g, '#5bb6ac', 'M-28 -42L29 -76V-52L-30 -17Z');
          fill(g, '#12697942', 'M6 -95H30V0H14Z');
        },
        { rule: 'evenodd' },
      );
      cut(g, '#194f5a', 'M-23 -98H23V-92H-23Z', 3);
      line(g, dark, 1.6, 'M-21 -96V-105H21V-96M-15 -96V-105M15 -96V-105');
      cut(g, '#3c8385', 'M-72 3V-26L-49 -42L-28 -26V-10H-23V1Z', 4);
      fill(g, foam, 'M-71 -25H-28V1H-71Z');
      box(g, dark, -61, -18, 7, 13);
      box(g, dark, -46, -18, 7, 13);
    });
  }
  function scenery(g) {
    box(g, '#8ccbc7', -2, -2, 964, 544);
    P.fibre(g, 0.15, 39);
    cut(g, '#ffe398', oval(818, 105, 72), 4);
    bank(g, 34, 93, 1.2);
    bank(g, 211, 58, 0.58);
    bank(g, 892, 135, 0.75);
    bank(g, 728, 171, 0.45);
    bank(g, 180, 220, 0.98);
    cut(g, '#b5d9c0', 'M-10 225Q125 192 234 235T518 216T800 229Q918 177 975 199V347H-10Z', 6);
    cut(
      g,
      '#7fb8ab',
      'M-10 244L85 199Q118 192 161 220L260 257Q350 240 410 256L673 235L744 245L946 212L980 201V321H-10Z',
      7,
    );
    box(g, '#419995', -2, 275, 964, 265);
    P.fibre(g, 0.11, 41);
    box(g, '#e6ecd2', 0, 275, 960, 3);
    lighthouse(g);
    P.stack(
      g,
      [
        {
          stock: '#28757a',
          height: 5,
          profile: profile('M591 291L648 276L679 281L714 254L743 258L786 244L837 259L888 256L979 233V313H572Z'),
        },
        {
          stock: '#14576a',
          height: 12,
          profile: profile(
            'M638 309L687 299L718 306L754 274L784 271L816 286L833 278L864 292L902 259L974 250V331H639Z',
          ),
        },
      ],
      { texture: 0.16, seed: 253, direction: [0.3, 0.84], softness: 0.55 },
    );
    cut(
      g,
      '#6dc6ba',
      strip(
        [
          [-30, 293],
          [147, 321],
          [452, 316],
          [688, 306],
          [792, 322],
          [987, 304],
        ],
        2.6,
        91,
      ),
      5,
    );
    for (let i = 0; i < 68; i++) {
      const x = (i * 137.09) % 965,
        y = 302 + ((i * 35.6) % 94) + 11 * sin(x * 0.01);
      box(g, i % 3 === 1 ? '#339298' : '#e2edd4', x, y, 10 + 23 * sin(i) ** 2, 1 + (i % 3));
    }
    cut(
      g,
      '#25858b',
      strip(
        [
          [-30, 323],
          [108, 339],
          [332, 361],
          [549, 344],
          [676, 359],
          [815, 341],
          [966, 336],
        ],
        2,
        381,
      ),
      5,
    );
    cut(
      g,
      '#d4ecdc',
      strip(
        [
          [-20, 368],
          [132, 379],
          [393, 358],
          [568, 398],
          [731, 368],
          [839, 382],
          [975, 357],
        ],
        4,
        171,
      ),
      4,
    );
    cut(
      g,
      '#136775',
      strip(
        [
          [-20, 376],
          [129, 386],
          [394, 365],
          [566, 407],
          [740, 379],
          [840, 393],
          [980, 367],
        ],
        4.6,
        22,
      ),
      4,
    );
    cut(g, '#539486', 'M-15 356L143 398Q218 420 352 420Q583 418 735 430L968 389V560H-15Z', 8);
    cut(
      g,
      '#225a5e',
      strip(
        [
          [-30, 425],
          [143, 429],
          [270, 443],
          [457, 438],
          [634, 453],
          [789, 433],
          [969, 387],
        ],
        3.4,
        74,
      ),
      7,
    );
    fill(g, '#35756a', 'M166 439L310 445L492 440L608 453L490 466L264 462Z');
    for (const [x, y, r] of [
      [197, 453, 5],
      [214, 450, 3],
      [246, 456, 4],
      [511, 456, 6],
      [523, 453, 3],
      [538, 462, 8],
      [669, 461, 7],
    ]) {
      dot(g, '#9fb881', x, y, r, r * 0.45);
    }
  }
  // Cache only the opaque back wall. Each output size gets a native rendering.
  let wall;
  function backing(g) {
    const s = Math.hypot(g.getTransform().a, g.getTransform().b);
    const w = Math.round(960 * s),
      h = Math.round(540 * s);
    if (!wall || wall.width !== w || wall.height !== h) {
      wall = document.createElement('canvas');
      wall.width = w;
      wall.height = h;
      const c = wall.getContext('2d');
      c.scale(s, s);
      scenery(c);
    }
    g.drawImage(wall, 0, 0, 960, 540);
  }

  function weather(g, f, wind) {
    const t = (f * tau) / 144;
    // The long curl travels behind the character, following the lighter scraps.
    const u = (f - 28) / 51;
    if (u > 0 && u < 1)
      place(g, 1170 - 1440 * u, 222 + 39 * sin(u * tau), -0.1, () => {
        fill(
          g,
          '#fcffeaaf',
          'M190 -10Q83 -15 -14 5C-88 18 -95 -52 -48 -57C-12 -61 -3 -20 -28 -15Q-42 -12 -48 -26Q-37 -16 -29 -21C-12 -31 -26 -54 -49 -49C-84 -42 -74 10 -18 -1Q95 -21 190 -10Z',
        );
      });
    for (const [x, y, s] of [
      [122, 133, 1],
      [177, 163, 0.65],
      [66, 172, 0.5],
    ]) {
      place(
        g,
        x + 20 * cos(t + 0.5 * s) - 72 * wind,
        y + 6 * sin(2 * t + s),
        -0.18,
        () => {
          const wing = 9 + 6 * sin(5 * t + x);
          fill(
            g,
            '#236773',
            'M-20 -' +
              wing +
              'Q-8 -' +
              wing +
              ' 0 0Q8 -' +
              wing +
              ' 23 -' +
              wing +
              'Q6 -3 0 6Q-8 -4 -20 -' +
              wing +
              'Z',
          );
        },
        s,
      );
    }
    for (let j = 0; j < 3; j++) {
      const x = 682 + j * 89 + 12 * sin(t * 2 + j),
        y = 347 + (j % 2) * 45;
      place(
        g,
        x,
        y,
        0,
        () => {
          fill(g, foam, 'M-57 5Q-22 3 -6 -8Q1 -15 15 -12L8 -8Q26 -8 49 5Q23 3 10 6Q-2 3 -15 6Z');
          dot(g, foam, -27, -9, 3, 1.8);
        },
        0.8 + 0.15 * j,
        0.72 + 0.26 * cos(2 * t + j),
      );
    }
    for (let i = 0; i < 30; i++) {
      const u = (f - (17 + i * 1.85)) / (33 + (i % 7) * 2);
      if (u <= 0 || u >= 1) continue;
      const x = 1220 - 1460 * u,
        y = 64 + ((i * 73) % 336) + 24 * sin(i + tau * u) - 31 * wind;
      place(g, x, y, -0.1 + 0.14 * cos(i + u * tau), () => {
        if (i % 3) {
          fill(g, '#f0f6ddc7', 'M-101 4Q-19 -11 101 -7Q-6 -7 -101 4Z');
        } else {
          const angle = i + u * 8;
          const leaf = profile('M0 0Q16 -16 35 0Q16 15 0 0Z');
          P.hinge(
            g,
            leaf,
            i % 2 ? '#fce18c' : '#69a061',
            {
              angle,
              lift: 1.2 + 0.9 * sin(4 * angle),
              gap: 2,
              texture: 0.13,
              back: '#efd48b',
              direction: [0.18, 0.27],
              shade: '#2850534b',
            },
            () => line(g, '#e8eab6', 1.2, 'M1 0L26 0'),
          );
        }
      });
    }
  }

  // One continuous five-gore die around the crown. Local y runs down a rib.
  const tips = [
    [-190, 98],
    [-131, 108],
    [-47, 112],
    [47, 112],
    [131, 108],
    [190, 98],
  ];
  const ribs = [
    [-95, -1, -176, 30],
    [-75, 1, -126, 48],
    [-28, 2, -46, 55],
    [28, 2, 46, 55],
    [75, 1, 126, 48],
    [95, -1, 176, 30],
  ];
  const canopy = new Path2D(),
    panels = [],
    binding = new Path2D();
  canopy.moveTo(0, 0);
  canopy.bezierCurveTo(...ribs[0], ...tips[0]);
  for (let i = 0; i < 5; i++) {
    const p = new Path2D(),
      [x, y] = tips[i],
      [u, v] = tips[i + 1];
    const [a, b, c, d] = ribs[i + 1],
      mid = (x + u) / 2,
      arch = min(y, v) - 27;
    p.moveTo(0, 0);
    p.bezierCurveTo(...ribs[i], x, y);
    for (const q of [p, canopy]) q.quadraticCurveTo(mid, arch, u, v);
    p.bezierCurveTo(c, d, a, b, 0, 0);
    panels.push(p);
    binding.moveTo(x, y - 8);
    binding.quadraticCurveTo(mid, arch - 8, u, v - 8);
  }
  canopy.bezierCurveTo(176, 30, 95, -1, 0, 0);
  // hinge() lifts the +x half of a pattern. Turn the die into that basis.
  const pattern = new Path2D();
  pattern.addPath(canopy, new DOMMatrix().rotate(-90));
  function umbrella(g, phase) {
    const opening = cos(phase),
      reversed = opening < 0;
    // The far lip stays visible when the leading sheet passes edge-on.
    const rim = 94 * opening,
      billow = 3 + 24 * sin(phase) ** 2;
    const lip = new Path2D();
    lip.moveTo(-186, rim);
    lip.bezierCurveTo(-87, rim - billow, 87, rim - billow, 186, rim);
    lip.bezierCurveTo(87, rim + billow, -87, rim + billow, -186, rim);
    cut(g, '#95203c', lip, 4, () => {
      box(g, '#b52639', -190, rim, 380, billow);
    });
    // Equal span and rise keep both stays the same length as the runner slides.
    const attachment = 41 * opening,
      runner = 101 + attachment;
    line(g, dark, 8, 'M0 -13V199');
    line(g, '#95d4c4', 2.5, 'M-1 -12V198');
    for (const x of [-107, 107]) {
      const strut = new Path2D();
      strut.moveTo(0, runner);
      strut.lineTo(x, attachment);
      line(g, dark, 4.2, strut);
      line(g, '#93c9b1', 1.1, strut);
    }
    cut(g, dark, profile('M-7 ' + (runner - 5) + 'h14v17h-14Z'), 2);
    box(g, gold, -7, runner - 2, 14, 4);
    const colours = reversed
      ? ['#b8233d', '#da2e3b', '#f0463a', '#c3243d', '#891f3e']
      : ['#c02337', '#ff654b', '#f63d32', '#df2336', '#a22339'];
    const sun = light(g).map((n) => n * 0.44);
    for (let i = 0; i < 8; ++i) {
      const a = (tau * i) / 8,
        direction = [sun[0] + 0.13 * cos(a), sun[1] + 0.13 * sin(a)];
      const m = P.jointMatrix(0, 0, PI / 2, phase, direction, 12).shadow;
      g.save();
      g.transform(m.a, m.b, m.c, m.d, m.e, m.f);
      fill(g, '#35142b0c', pattern);
      g.restore();
    }
    P.hinge(
      g,
      pattern,
      colours[2],
      {
        angle: PI / 2,
        lift: phase,
        gap: 12,
        direction: sun,
        texture: 0.2,
        seed: 670,
        shade: '#49102a0d',
        thickness: 1.7,
        blur: 0,
      },
      () => {
        g.rotate(-PI / 2);
        for (const [i, p] of panels.entries()) fill(g, colours[i], p);
        for (let i = 1; i < 5; i++) {
          const crease = new Path2D();
          crease.moveTo(0, 0);
          crease.bezierCurveTo(...ribs[i], ...tips[i]);
          line(g, '#901a304d', 4, crease);
          line(g, reversed ? '#ffba68' : '#ff9871', 1.8, crease);
        }
        line(g, reversed ? '#ff9861' : '#ffeb9d', 3.2, binding);
        for (let i = 0; i < 5; ++i) {
          const [x, y] = tips[i],
            [u, v] = tips[i + 1];
          const mid = (x + u) * 0.5;
          place(
            g,
            mid,
            min(y, v) - 31,
            0,
            () => {
              fill(g, reversed ? '#f9a15d' : '#ffdfa2', 'M0 -6Q1 0 5 0Q1 1 0 7Q-1 1 -5 0Q-1 0 0 -6');
              for (const side of [-1, 1]) dot(g, '#ffe6a0', side * 11, 1, 1.6);
            },
            1 - abs(mid) / 490,
          );
        }
        if (!reversed) {
          fill(g, '#fff0b441', 'M-156 50Q-125 15 -70 11Q-107 23 -140 58Z');
          fill(g, '#ffb98b92', 'M-104 53Q-80 18 -39 12Q-70 24 -90 57Z');
        }
      },
    );
    for (const [x, y] of tips) cut(g, '#ffd879', oval(x, y * opening, 3.6, 4.8), 1.4);
    // Hinge rivet and top ferrule remain visible through the entire turn.
    cut(g, dark, 'M-8 2L-4 -14Q0 -22 4 -14L8 2Z', 2);
    cut(g, '#ffbf4d', oval(0, 0, 12, 5), 2);
    dot(g, '#fff6c6', -3, -1, 3, 1.4);
    if (opening < -0.12) {
      // The exposed inside has a small brass cap at the base of its fan.
      dot(g, '#631f35', 0, -4, 6, 3);
      dot(g, '#f3ca6e', 0, -4, 4, 2);
    }
  }

  function tail(g, t, w) {
    place(g, 295, 413, 0.07 * sin(t * 2) + 0.2 * w, () => {
      cut(
        g,
        '#dc5928',
        'M8 7Q-31 39 -91 16Q-144 -3 -137 -62Q-134 -92 -157 -117Q-110 -126 -74 -93C-41 -64 -73 -27 8 -23Z',
        7,
        () => {
          fill(g, '#f88335', 'M-164 -126L-120 -5Q-68 28 9 -10L10 -84L-76 -128Z');
          fill(g, '#fff0c9', 'M-167 -133H-42L-68 -57L-90 -66L-98 -48L-115 -58L-132 -32L-165 -47Z');
          fill(g, '#f7cf92', 'M-164 -125Q-128 -111 -125 -73L-108 -49L-154 -18Z');
        },
      );
    });
  }
  function boots(g) {
    for (const [x, tread] of [
      [288, -1],
      [390, 1],
    ]) {
      place(
        g,
        x,
        413,
        0,
        () => {
          cut(g, dark, 'M-18 0H18L21 17Q43 16 49 32Q45 42 -19 37Z', 4, () => {
            box(g, '#297175', -18, 6, 34, 11);
            box(g, gold, -18, 6, 34, 3);
            box(g, '#091f32', -22, 32, 81, 8);
            dot(g, '#447574', 30, 24, 6, 2, 0.3);
          });
        },
        tread,
        1,
      );
    }
  }
  function coat(g, x, y) {
    const path = new Path2D();
    path.moveTo(x - 45, y - 12);
    path.bezierCurveTo(x - 75, y + 20, 264, 382, 244, 409);
    path.quadraticCurveTo(340, 439, 422, 417);
    path.lineTo(x + 53, y - 10);
    path.closePath();
    cut(g, '#e89622', path, 8, () => {
      const panel = new Path2D();
      panel.moveTo(x - 33, y);
      panel.quadraticCurveTo(x - 40, y + 34, 282, 427);
      panel.lineTo(422, 436);
      panel.lineTo(x + 58, y - 8);
      fill(g, gold, panel);
      line(g, '#db7d25', 3, 'M358 325L374 425');
      line(g, '#ffe699', 3, 'M354 325L370 425');
      line(g, '#d47529', 2.5, 'M241 402Q341 428 424 410');
      line(g, '#ffe799', 3, 'M241 405Q341 431 424 413');
      for (const [x, y] of [
        [369, 376],
        [373, 400],
      ]) {
        dot(g, '#bb582f', x, y, 5.5);
        dot(g, '#fff4b8', x - 1, y - 1, 3.9);
      }
      fill(g, '#cb7026', 'M297 370L339 377L331 405Q305 411 291 395Z');
      fill(g, '#f8a833', 'M298 369L338 376L332 400Q305 407 293 391Z');
      line(g, '#ffe89c', 3, 'M298 373L336 380');
    });
  }
  function ribbon(g, x, y, t, w) {
    place(g, x - 51, y - 4, 0.24 * w + 0.05 * sin(t * 3), () => {
      const tip = -150 - 52 * w,
        lift = -15 + 10 * sin(2 * t) - 41 * w;
      const p = new Path2D();
      p.moveTo(4, -6);
      p.bezierCurveTo(-76, -39, -83, 13, tip, lift);
      p.lineTo(tip + 16, lift + 21);
      p.lineTo(tip - 4, lift + 37);
      p.bezierCurveTo(-95, 54, -74, 1, 5, 34);
      p.closePath();
      cut(g, '#145069', p, 7, () => {
        box(g, '#237786', -300, -100, 288, 118);
        for (const k of [25, 33, 51]) box(g, '#9edac1', tip + k, -100, k === 51 ? 9 : 3, 200);
      });
    });
    place(g, x, y, 0, () => {
      cut(g, '#16636e', 'M-68 -12Q0 11 66 -16L58 13Q1 39 -68 10Z', 5, () => {
        line(g, '#58b6aa', 5, 'M-66 1Q-6 23 66 -4');
      });
    });
  }

  function face(g, x, y, angle, blink, shock, pull) {
    place(g, x, y, angle, () => {
      cut(g, '#f8b437', 'M-96 -7Q-98 -74 -34 -72Q24 -77 65 -54L73 8Q66 75 -15 76Q-94 76 -96 -7Z', 9);
      const head =
        'M-76 -11Q-88 -43 -78 -91Q-47 -84 -21 -57Q-5 -61 13 -57Q32 -80 63 -87Q68 -59 57 -28Q73 -17 74 7L89 19L75 22L82 33Q56 61 0 62Q-46 61 -86 34L-75 28L-95 16L-76 8Z';
      cut(g, '#f78134', head, 7, () => {
        fill(g, '#be4d29', 'M-91 -87L-45 -67Q-65 -39 -39 -22Q-81 -2 -48 35L-102 38Z');
        fill(g, '#493039', 'M-88 -101L-46 -83L-79 -52ZM32 -80L76 -99L61 -49Z');
        fill(g, '#fbb27c', 'M-70 -71Q-50 -61 -39 -42L-67 -27ZM30 -46Q38 -56 55 -68L49 -31Z');
        fill(g, '#e87355', 'M-66 -61L-48 -44L-64 -34ZM36 -43L51 -58L45 -36Z');
        fill(g, '#ffac45', 'M-37 -52Q-10 -74 23 -55Q9 -27 24 -13Q2 -30 -37 -52Z');
        fill(g, '#faecce', 'M-99 4L-79 19Q-53 -10 -23 3Q2 14 17 7L37 -9L50 4Q62 12 74 2L110 11L93 74H-113Z');
        fill(g, '#eac5a2', 'M-85 21Q-39 56 24 52Q71 48 99 21V75H-93Z');
        for (const [x, y, s] of [
          [-3, -11, 1],
          [52, -10, 0.81],
        ]) {
          place(
            g,
            x,
            y,
            0,
            () => {
              const open = max(0, (1 - blink) * (1 - 0.67 * pull));
              if (open > 0.14) {
                const size = 1 + 0.13 * shock;
                dot(g, '#fff4dc', 1, 0, 15 * size, 19 * open * size);
                dot(g, '#253441', 4, -1, 12 * size, 16 * open * size);
                dot(g, '#4d6970', 6, 7 * open, 7, 5 * open);
                dot(g, '#fffdfa', 6, -7 * open, 4.6, 4.6 * open);
                dot(g, '#fffbf0', -2, 5 * open, 1.9, 1.9 * open);
              } else {
                line(g, '#3f2832', 4, 'M-11 1Q0 -9 13 0');
              }
              place(g, 0, -26 - 4 * shock + 7 * pull, (x < 10 ? 0.42 : -0.42) * pull, () => {
                line(g, '#803629', 3.3, 'M-9 2Q-1 -3 8 1');
              });
            },
            s,
          );
        }
        dot(g, '#f29b76', -29, 11, 13, 7, 0.07);
        for (const [a, b] of [
          [-35, 10],
          [-30, 14],
          [-24, 10],
        ])
          dot(g, '#bc5c4c', a, b, 1.4);
        cut(g, '#392833', 'M21 7Q23 1 39 3Q50 4 42 11Q31 23 21 7Z', 2);
        dot(g, '#9d755d', 29, 6, 4, 1.4);
        line(g, '#713731', 2.6, 'M32 14V21');
        if (shock > 0.35) dot(g, '#5c2931', 32, 28, 5.4, 4 + 4 * shock);
        else if (pull > 0.36) line(g, '#713731', 3, 'M23 28Q34 20 42 27');
        else line(g, '#713731', 2.8, 'M18 22Q25 32 32 21Q39 30 45 21');
      });
      cut(g, '#ffa341', 'M-38 -51L-53 -64Q-27 -66 -12 -57L-18 -68Q7 -65 15 -53L-4 -45Z', 1.7);
    });
  }

  function sleeve(g, a, b, near) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      length = Math.hypot(dx, dy);
    place(g, a.x, a.y, Math.atan2(dy, dx), () => {
      const p = new Path2D();
      p.moveTo(0, -21);
      p.lineTo(length, -18);
      p.lineTo(length, 18);
      p.quadraticCurveTo(length * 0.42, 27, 0, 21);
      p.bezierCurveTo(-27, 17, -26, -19, 0, -21);
      cut(g, near ? '#fdbb3d' : '#cb7228', p, 6, () => {
        fill(g, near ? '#ffe181' : '#ef9b32', 'M-20 -27H200V-9L28 -10L-23 0Z');
        box(g, near ? '#d98225' : '#a84c2f', length - 16, -22, 20, 46);
        box(g, '#ffedaf', length - 13, -22, 6, 45);
        if (near) {
          dot(g, '#9e542a', length - 24, 4, 4);
          dot(g, '#ffd66a', length - 25, 3, 2.8);
        }
      });
    });
  }
  function handle(g, pose) {
    const { x, y, angle } = pose;
    place(g, x, y, angle, () => {
      line(g, dark, 15, 'M0 -16V47C0 77 45 73 41 42');
      line(g, '#ce7532', 10, 'M0 -16V47C0 77 45 73 41 42');
      line(g, '#ffcd71', 3, 'M-2 -14V47C-2 73 43 72 39 42');
      dot(g, dark, 41, 41, 7.5);
      dot(g, '#f5ac47', 41, 39, 6, 3);
      cut(g, '#563235', 'M-29 3Q-32 -14 -14 -15L8 -15Q19 -13 15 -3Q20 5 13 8Q14 17 0 18L-23 17Z', 4, () => {
        fill(g, '#8d4b37', 'M-18 -16H25V-5H-22Z');
        line(g, '#391f2c', 2.4, 'M-2 -5L17 -4M-1 6L16 7');
      });
      cut(g, '#693634', oval(-14, -10, 15, 8, -0.6), 2);
      dot(g, '#a55b39', -10, -14, 6, 2, -0.65);
      dot(g, '#fdda74', 0, -17, 5, 2);
    });
  }

  function greenery(g, f, w) {
    const t = (f * tau) / 144;
    cut(
      g,
      '#104752',
      'M-10 372Q96 393 136 445Q180 411 233 467C421 452 533 487 662 446Q719 421 763 447Q911 357 980 399V554H-20Z',
      7,
    );
    for (const [baseX, baseY, side] of [
      [55, 508, 1],
      [918, 503, -1],
      [735, 548, -1],
      [184, 550, 1],
    ]) {
      const size = baseY < 515 ? 1 : 0.59;
      for (let i = 0; i < 7; i++) {
        const span = size * (92 + 95 * sin(i * 7 + 1) ** 2),
          width = size * (17 + 13 * cos(i) ** 2);
        const angle = -1.03 + i * 0.35 + 0.055 * sin(2 * t + i + baseX) - 0.38 * w;
        const leaf = new Path2D();
        leaf.moveTo(0, 0);
        leaf.bezierCurveTo(-width, -span * 0.28, -width * 1.6, -span * 0.68, 2, -span);
        leaf.bezierCurveTo(width, -span * 0.67, width * 1.75, -span * 0.29, 0, 0);
        const col = ['#0f3542', '#1a6d70', '#2f857b', '#123e50', '#338273', '#165661', '#172f43'][i];
        place(g, baseX + side * i * 4, baseY, angle, () => {
          cut(
            g,
            col,
            leaf,
            4,
            () => {
              fill(g, '#bbd79838', 'M0 0V-238H88V3Z');
              line(g, '#80c3a29c', 1.5, 'M0 0L1 ' + -span * 0.88);
              for (let j = 2; j < 6; j++) {
                const y = (-span * j) / 8;
                line(
                  g,
                  '#b1d4aa7b',
                  1.4,
                  'M0 ' + y + 'l' + -width * 0.87 + ' -17M1 ' + y + 'l' + width * 0.77 + ' -16',
                );
              }
            },
            { texture: 0.11, softness: 0 },
          );
        });
      }
    }
    cut(
      g,
      '#0f3342',
      'M-20 466Q71 416 139 482Q193 454 248 502Q344 482 422 499Q502 486 560 507Q654 476 718 503Q795 458 851 486Q925 417 970 469V580H-10Z',
      9,
    );
    for (const [x, y, s] of [
      [137, 493, 0.9],
      [198, 515, 0.63],
      [691, 526, 0.62],
      [858, 514, 1],
      [877, 505, 0.7],
    ]) {
      place(
        g,
        x,
        y,
        -0.28 * w + 0.03 * sin(3 * t + x),
        () => {
          line(g, '#9fb573', 3, 'M0 0Q-10 -29 0 -58');
          fill(g, '#67a785', 'M-4 -18Q-12 -43 -30 -37Q-25 -17 -4 -18M-4 -31Q17 -54 22 -43Q14 -31 -4 -31');
          for (let i = 0; i < 5; i++) {
            const a = (tau * i) / 5 + 0.04 * sin(3 * t + i * 5);
            dot(g, foam, cos(a) * 9, -58 + sin(a) * 9, 8, 5, a);
          }
          dot(g, '#f9ac42', 0, -58, 6);
        },
        s,
      );
    }
  }

  function paint(g, frame) {
    const f = ((frame % 144) + 144) % 144,
      t = (tau * f) / 144;
    const wind = bow(f, 17, 46, 78, 113);
    const shock = bow(f, 44, 53, 71, 81);
    const snap = bow(f, 42, 54, 90, 100);
    const pull = bow(f, 73, 90, 94, 108);
    const rebound = bow(f, 99, 105, 106, 118);
    const blink =
      bow(f, 18, 21, 23, 26) + bow(f, 37, 40, 43, 47) + bow(f, 87, 90, 97, 102) + bow(f, 120, 122, 124, 127);
    const brace = bow(f, 24, 36, 43, 50),
      tip = bow(f, 37, 53, 77, 108);
    const shake = bow(f, 50, 55, 56, 62) - 0.56 * bow(f, 61, 65, 66, 72);
    const angle =
      0.34 + 0.015 * sin(2 * t) - 0.13 * wind - 0.27 * tip + 0.22 * pull + 0.055 * rebound - 0.047 * shake;
    const lift = 0.13 + 0.04 * sin(t * 2) + 0.34 * bow(f, 22, 39, 42, 55) + snap * (PI - 0.3) + 0.1 * shock;
    const grip = {
      x: 507 - 52 * wind - 13 * shock + 3 * pull - 5 * shake,
      y: 305 + 2 * sin(t) - 12 * brace + 49 * snap + 22 * pull - 14 * rebound + 5 * shake,
      angle,
    };
    const bodyX = 340 - 24 * wind - 12 * shock + 12 * pull,
      bodyY = 340 + 5 * wind + 16 * pull - 5 * rebound + 2 * sin(t);
    const pin = P.jointMatrix(grip.x, grip.y, angle).face;
    const at = (x, y) => pin.transformPoint({ x, y });
    g.save();
    g.lineJoin = 'round';
    g.lineCap = 'round';
    backing(g);
    weather(g, f, wind);
    dot(g, '#092b3e89', 340, 451, 129, 8);
    tail(g, t, wind * (1 + 0.16 * sin(5 * t)));
    boots(g);
    sleeve(g, { x: bodyX + 46, y: bodyY + 8 }, at(-12, 25), false);
    place(g, grip.x, grip.y, angle, () => {
      cut(g, '#492635', oval(-11, 25, 25, 14), 3);
      g.translate(0, -196);
      umbrella(g, lift);
    });
    coat(g, bodyX, bodyY);
    ribbon(g, bodyX, bodyY, t, wind * (0.97 + 0.14 * sin(8 * t)));
    face(
      g,
      bodyX,
      bodyY - 55 + 8 * pull,
      -0.075 - 0.19 * wind + 0.18 * pull - 0.09 * shock + 0.03 * sin(2 * t),
      blink,
      shock,
      pull,
    );
    sleeve(g, { x: bodyX - 5, y: bodyY + 29 }, at(-22, 0), true);
    handle(g, grip);
    greenery(g, f, wind);
    g.restore();
  }
  globalThis.RezicsTransfer = {
    title: 'A Squall at Fox Point',
    frames: 144,
    hero: 59,
    events: [20, 42, 48, 54, 90, 95, 100, 118],
    paint,
  };
})();

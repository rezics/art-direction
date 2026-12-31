// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const { block, mask, bokashi, knife, grain, sequence } = globalThis.RezicsWoodblock;
  const { cos, sin, PI, abs, max, min, hypot } = Math,
    tau = PI * 2;
  const sheet = '#f9e9bd',
    key = '#112e3d',
    blue = '#1b4864',
    green = '#316f75',
    fog = '#83a5a0';
  const scarlet = '#e43820',
    rouge = '#a62924',
    ochre = '#cd8430',
    gold = '#f6ba5b';
  const clamp = (t) => max(0, min(1, t));
  function turn(f, a, b) {
    const t = clamp((f - a) / (b - a));
    return t * t * (3 - 2 * t);
  }
  const beat = (f, a, b, c, d) => turn(f, a, b) * (1 - turn(f, c, d));
  const lerp = (a, b, t) => a + (b - a) * t;
  const oval = (x, y, rx, ry = rx, angle = 0) => {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, angle, 0, tau);
    return p;
  };
  const polygon = (points) => {
    const p = new Path2D();
    for (const pair of points) p.lineTo(...pair);
    p.closePath();
    return p;
  };
  function print(c) {
    function field(colour, shape, weight = 0, register = [0.75, -0.35], border = key) {
      block(c, shape, colour, { weight, key: border, register });
    }
    function cut(colour, ...coords) {
      block(c, knife(coords), colour);
    }
    function at(x, y, a, draw, sx = 1, sy = sx) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.scale(sx, sy);
      draw();
      c.restore();
    }
    return { c, field, cut, at };
  }

  function cypress(p, x, y, s, twist) {
    const { field, cut, at } = p;
    at(
      x,
      y,
      twist,
      () => {
        cut(blue, [0, 3, 13], [-9, -39, 6], [6, -80, 4], [-13, -114, 0]);
        cut(blue, [-1, -22, 6], [9, -43, 5], [37, -56, 0]);
        for (const [px, py, r] of [
          [-25, -41, 25],
          [22, -56, 34],
          [0, -81, 33],
          [-16, -98, 18],
        ]) {
          at(
            px,
            py,
            0,
            () => {
              field(
                green,
                'M-42 -3Q-35 -18 -26 -16Q-21 -32 4 -22Q19 -29 22 -18Q39 -19 42 -8Q27 5 6 2L-14 5Z',
                1.3,
                [0.4, 0],
                blue,
              );
              for (let j = 0; j < 6; j++)
                cut(blue, [j * 11 - 34, -5, 0], [j * 11 - 28, -12 - (j % 2) * 4, 2], [j * 11 - 22, -10, 0]);
            },
            r / 42,
          );
        }
      },
      s,
    );
  }

  function river(p, f, gust) {
    const { field, cut, at, c } = p;
    const phase = (tau * f) / 144;
    const sky = bokashi(
      c,
      [0, 7, 0, 333],
      [
        [0, '#225475'],
        [0.15, '#76a3b2'],
        [0.45, '#bdd0be'],
        [0.76, '#ebddba'],
        [1, sheet],
      ],
    );
    block(c, 'M0 0H960V540H0Z', sky);
    // Long reserves between distant ridges.
    field('#f0e5c6', 'M-31 218L224 195L129 217L423 192L771 194L693 209L820 196L989 198V350H-25Z');
    field(
      '#92afb0',
      'M0 219L33 197L76 216L111 200L134 208L158 192L227 250L315 274L496 270L656 254L737 212L756 221L791 192L830 213L897 177L997 232V318H0Z',
    );
    field(
      '#6b9298',
      'M0 175L51 206L68 205L126 242L141 234L210 273L286 286L453 285L566 271L638 268L720 234L750 251L782 248L868 284L936 236L986 213V351H0Z',
    );
    field(
      '#e3debd',
      'M-24 243L119 239L105 247L265 246L141 257L302 274L-10 270ZM579 281L732 263L694 269L826 263L740 280L843 284L560 289ZM677 242L751 232L727 239L856 231L761 245Z',
    );
    // A headland with a lantern pavilion and clipped pines.
    field('#3d767e', 'M565 311L696 289L738 271L824 257L899 232L970 214V339L610 328Z');
    field('#1c5065', 'M652 333L690 314L774 288L815 278L917 266L970 241V353Z');
    for (const [x, y, s] of [
      [787, 289, 0.54],
      [748, 296, 0.38],
      [930, 277, 0.83],
      [961, 274, 0.93],
      [817, 280, 0.54],
    ])
      cypress(p, x, y, s, -0.04 + 0.16 * gust);
    at(866, 273, 0, () => {
      const roof = 'M-60 -2Q-37 2 -22 -13L-8 -28H8L24 -13Q40 2 59 -4L53 4L25 9H-23L-56 4Z';
      field(blue, 'M-35 2L-28 -21H30L35 3Z');
      field('#c3bb93', 'M-23 -4V-80H22V-5Z');
      for (let i = 0; i < 3; i++)
        at(
          0,
          -24 - 29 * i,
          0,
          () => {
            for (let j = -1; j <= 1; j++) field(blue, `M${j * 16 - 3} -1h6v23h-6Z`);
            field(blue, roof, 1, [0.4, 0.3]);
            cut('#99b6a4', [-54, 0, 0], [-4, 5, 2], [48, 0, 0]);
            field(blue, 'M-26 18H26V22H-26Z');
          },
          1 - i * 0.14,
          1,
        );
      cut(blue, [0, -98, 6], [0, -117, 3], [0, -142, 0]);
      for (let j = 0; j < 5; j++) field(blue, oval(0, -111 - 4 * j, 5 - j * 0.55, 1.4));
    });
    field(blue, 'M-20 265L36 264L120 281L148 298L268 320L-8 367Z');
    for (const [x, y, s] of [
      [42, 285, 0.92],
      [89, 291, 0.59],
      [128, 312, 0.43],
    ])
      cypress(p, x, y, s, -0.16 + gust * 0.23);
    const water = bokashi(
      c,
      [0, 310, 0, 536],
      [
        [0, '#b3bca4'],
        [0.17, '#74a29d'],
        [0.45, '#387d86'],
        [1, '#164a66'],
      ],
    );
    field(water, 'M-9 310L298 319L674 309L1001 321V562H-18Z');
    field(
      '#ecdfb9',
      'M-8 313L143 310L111 318L257 320L171 327L-11 321ZM585 312L826 300L709 314L850 318L649 324L689 318Z',
    );
    field('#21556a', 'M689 311L761 291L871 278L1001 269L1000 331L798 319L846 311Z');
    field('#487b7b', 'M776 304L827 287L857 289L932 270L995 265V289L912 282L901 291L868 288Z');
    for (let i = 0; i < 9; i++) {
      const x = 744 + 27 * i;
      cut('#9cb297', [x, 315, 0], [x + 12, 302 + 4 * sin(i), 2.7], [x + 19, 301, 0]);
    }
    const r = sequence(46);
    for (let j = 0; j < 131; j++) {
      const y = 323 + 210 * r() ** 1.7,
        x = r() * 1050 - 52 + 11 * cos(3 * phase + j * 0.67),
        w = 12 + 64 * r();
      const depth = (y - 321) / 210;
      cut(
        j % 3 === 0 ? blue : '#d8d7b6',
        [x - w, y, 0],
        [x - 8, y - 1 - 4 * depth, 1.2 + depth * 3],
        [x + w * 0.42, y - 2, 1.4 + depth],
        [x + w, y, 0],
      );
    }
    // Distant boats print in a single blue, with sails cut out of the block.
    for (const [x, y, s] of [
      [681, 340, 0.65],
      [872, 380, 1],
      [82, 352, 0.78],
    ])
      at(
        x + 6 * cos(phase + x),
        y,
        0.025 * sin(3 * phase + y),
        () => {
          field(blue, 'M-54 -8Q-40 -2 53 -7L34 3L-31 2Z');
          cut(blue, [5, -1, 3], [4, -68, 1.6], [4, -89, 0]);
          field(sheet, 'M1 -13Q-12 -15 -32 -11Q-10 -26 -1 -71Z', 1.5, [0.5, 0], blue);
          cut(blue, [6, -76, 1], [22, -28, 1.4], [38, -4, 0]);
          cut(sheet, [-24, 5, 0], [12, 5, 2.6], [52, 8, 0]);
        },
        s,
      );
  }

  // Leaf tips hang back as their stem crosses the gust. The vein and blade
  // share a transform and registration stays constant inside each block.
  function leaf(p, x, y, a, s, colour) {
    const { at, field, cut } = p;
    at(
      x,
      y,
      a,
      () => {
        field(
          colour,
          'M-10 0L-22 -12L-9 -8L-14 -23L-3 -12L1 -31L4 -14L14 -24L10 -9L23 -13L12 0L21 3L6 6L0 3L-12 6Z',
          1.25,
          [0.68, -0.4],
        );
        cut(key, [0, 13, 0], [0, 3, 2], [0, -24, 0]);
        cut(rouge, [-13, -16, 0], [0, 1, 1.6], [12, -16, 0]);
      },
      s,
    );
  }
  function weather(p, f, gust, front) {
    const { cut } = p;
    const r = sequence(front ? 319 : 43);
    const depth = front ? 1 : 0.65;
    const phase = f / 144;
    // Integrate the gust envelope, whose area over the loop is 71 frames.
    // The rain crosses whole sheet widths. Its cuts follow its velocity.
    const integral = (a, b) => {
      const t = clamp((f - a) / (b - a));
      return (b - a) * (t * t * t - 0.5 * t * t * t * t) + max(0, f - b);
    };
    const drive = integral(14, 36) - integral(79, 113);
    const hSpeed = front ? 3 : 2,
      vSpeed = front ? 6 : 4;
    const advance = 1230 * (0.5 * phase + ((hSpeed - 0.5) * drive) / 71);
    const slope = (1230 * (0.5 + ((hSpeed - 0.5) * 144 * gust) / 71)) / (734 * vSpeed);
    for (let j = 0; j < (front ? 59 : 171); j++) {
      const x = ((r() * 1230 + advance) % 1230) - 130;
      const y = ((r() * 734 + phase * 734 * vSpeed) % 734) - 123;
      const dy = (21 + 47 * r()) * depth;
      const dx = dy * slope;
      cut(
        front ? '#fffae0a6' : '#2559704e',
        [x, y, 0],
        [x + 0.42 * dx, y + 0.42 * dy, front ? 1.5 : 1.25],
        [x + dx, y + dy, 0],
      );
    }
    if (gust > 0) {
      for (let k = 0; k < (front ? 7 : 13); k++) {
        const t = (f - 18 - 36 * r()) / (26 + 35 * r());
        const band = r(),
          size = r();
        if (t < 0 || t > 1) continue;
        const x = lerp(-133, 1103, t);
        const y =
          398 -
          274 * band +
          69 * sin(6 * t + k) -
          93 * t -
          (front ? 196 * Math.exp(-((x - 319) ** 2) / 26000) : 0);
        leaf(p, x, y, 9 * t + k, 0.48 + depth * size * 0.62, k % 2 ? scarlet : gold);
      }
    }
  }

  function canopy(p, h, rim, runner, flip) {
    const { c, at, field, cut } = p;
    // Project an array of paper gores between the pin and an elliptical rim.
    // The same rib function supplies their stitch lines and decorative bands.
    const n = 28;
    const rib = (i, t) => {
      const a = (i * PI) / n;
      return [rim * cos(a) * t, h * (0.49 * t + 0.51 * t * t) + 31 * sin(a) * t];
    };
    const panel = (i, lo, hi) => {
      const poly = [];
      for (let k = 0; k <= 8; k++) poly.push(rib(i, lerp(lo, hi, k / 8)));
      for (let k = 8; k >= 0; k--) poly.push(rib(i + 1, lerp(lo, hi, k / 8)));
      return polygon(poly);
    };
    const colour = bokashi(
      c,
      [0, h > 0 ? 0 : h - 12, 0, h > 0 ? h + 30 : 13],
      [
        [0, '#ad3022'],
        [0.31, '#e14123'],
        [0.78, '#e34620'],
        [1, '#c12619'],
      ],
    );
    const back = flip > 0.5 ? 1 : -1;
    for (const sign of [back, -back]) {
      const front = sign !== back;
      const profile = [[0, 0]];
      for (let k = 1; k <= 10; k++) profile.push(rib(0, k / 10));
      for (let k = 1; k <= n; k++) profile.push(rib(k * sign, 1));
      for (let k = 9; k >= 1; k--) profile.push(rib(n, k / 10));
      const silhouette = polygon(profile);
      field(front ? colour : rouge, silhouette, 2.75, [0.76, -0.31]);
      mask(c, silhouette, () => {
        const pleats = new Path2D();
        for (let i = 0; i < n; i += 2) pleats.addPath(panel(sign < 0 ? -i - 1 : i, 0, 1));
        block(c, pleats, rouge, { opacity: 0.26, overprint: true, register: [0.52, 0.1] });
        for (let i = 0; i < n; i++) {
          const index = sign < 0 ? -i - 1 : i;
          if (i % 5 === 0) block(c, panel(index, 0.03, 1), '#f28640', { opacity: 0.42 });
          if (front) {
            field(rouge, panel(index, 0.71, 0.87));
            field(gold, panel(index, 0.705, 0.72));
            field(sheet, panel(index, 0.834, 0.852));
            field(blue, panel(index, 0.951, 0.989));
            if (i % 2) {
              const [x, y] = rib(index + 0.5, 0.78);
              at(
                x,
                y,
                0,
                () => {
                  field(gold, oval(0, 0, 4.1, 4.3));
                  cut(rouge, [-4, 0, 0], [0, 1, 2], [4, 0, 0]);
                },
                max(0.15, abs(sin((PI * i) / n))),
                clamp(abs(h) / 100) + 0.1,
              );
            }
          }
          for (const q of [0, 0.5]) {
            const blade = [0, 0.26, 0.62, 0.89, 1].map((t) => [
              ...rib(index + q, t),
              q === 0 ? lerp(0.6, 1.57, t) : lerp(0.25, 0.88, t),
            ]);
            cut(q === 0 ? key : '#f7a659', ...blade);
          }
        }
        if (front) {
          for (let k = 0; k < 5; k++) {
            const t = 0.29 + k * 0.075;
            cut(
              '#792b24',
              ...Array.from({ length: n + 1 }, (_, i) => [...rib(i * sign, t), i === 0 || i === n ? 0 : 0.9]),
            );
          }
        }
      });
      if (front) {
        for (let i = 1; i < n; i++) {
          const [x, y] = rib(i * sign, 1);
          cut(key, [...rib(i * sign, 0.967), 1.9], [x, y, 3.4], [...rib(i * sign, 1.025), 1.6]);
        }
        cut(key, ...Array.from({ length: n + 1 }, (_, i) => [...rib(i * sign, 1), 2.4]));
      }
    }
    // Runner links are hinged into the same angular stations as the ribs.
    for (let i = 1; i < n; i += 3) {
      const [x, y] = rib(i, 0.58);
      cut(key, [0, runner - 4, 3.5], [x * 0.47, (runner + y) * 0.49, 2.7], [x, y, 2.6]);
      cut(ochre, [0, runner - 4, 1.9], [x, y, 1.6]);
      field(key, oval(x, y, 2.46));
    }
    field(key, 'M-14 0L-8 -8L-4 -19H4L7 -8L14 0L9 5H-10Z');
    field(gold, 'M-5 -11H5V-6H-5Z');
    field('#e49337', 'M-4 4Q-2 0 2 3L3 293H-4Z', 2.4, [0.31, 0]);
    cut(sheet, [-2, 4, 0], [-2, 168, 1.8], [-2, 278, 0]);
    at(0, runner, 0, () => {
      field(key, 'M-7 -13H7V22H-7Z');
      field(gold, 'M-7 -9H7V-3H-7Z');
      field(ochre, 'M-6 5H6V20H-6Z');
      for (let j = 0; j < 3; j++) cut(key, [-6, 6 + j * 4, 1], [6, 8 + j * 4, 1]);
    });
  }

  // Two floral blocks share the same indigo ground throughout the clothes.
  function flower(p, x, y, r, ink, centre = ochre) {
    const { field, at, cut } = p;
    at(
      x,
      y,
      0.1,
      () => {
        for (let j = 0; j < 7; j++)
          at(0, 0, (j * tau) / 7, () => {
            field(ink, 'M0 -1Q-13 -17 -4 -21L0 -19L4 -21Q13 -17 0 -1Z', 0, [0.4, 0.1]);
            cut(blue, [0, -6, 0], [-1, -12, 1.7], [0, -15, 0]);
          });
        field(centre, oval(0, 0, 5));
      },
      r / 21,
    );
  }
  // Cut the repeating garment motif once. Each impression is one path per
  // pigment, so a sleeve can rotate without rasterizing its decoration.
  let repeat;
  function cloth() {
    const plates = new Map();
    const add = (ink, p, transform) => {
      if (!plates.has(ink)) plates.set(ink, new Path2D());
      plates.get(ink).addPath(p, transform);
    };
    const petal = new Path2D('M0 -1Q-13 -17 -4 -21L0 -19L4 -21Q13 -17 0 -1Z');
    const vein = knife([
      [0, -6, 0],
      [-1, -12, 1.7],
      [0, -15, 0],
    ]);
    for (let j = -2; j < 6; j++)
      for (let k = -3; k <= 3; k++) {
        const x = 92 * k + (j % 2) * 46,
          y = 69 * j;
        const shift = new DOMMatrix().translate(x, y);
        for (let n = 0; n < 7; n++) {
          const m = shift.rotate((0.1 * 180) / PI + (n * 360) / 7).scale(17 / 21);
          add(sheet, petal, m.translate(0.4, 0.1));
          add(blue, vein, m);
        }
        add(gold, oval(0.6, -0.3, 4.1), shift);
        add(
          '#71a69e',
          knife([
            [8, -17, 0],
            [41, -31, 4],
            [60, -39, 0],
          ]),
          shift,
        );
        add(
          '#67aba0',
          knife([
            [25, -25, 0],
            [28, -41, 9],
            [20, -52, 0],
          ]),
          shift,
        );
        add(
          '#6c9a96',
          knife([
            [39, -36, 0],
            [57, -31, 11],
            [62, -28, 0],
          ]),
          shift,
        );
        add(
          '#538e86',
          knife([
            [-3, -19, 0],
            [-15, -28, 5],
            [-38, -33, 0],
          ]),
          shift,
        );
      }
    return plates;
  }
  function brocade(p, shape, colour) {
    const { field, c } = p;
    field(colour, shape, 3.1, [1.1, -0.4]);
    repeat ??= cloth();
    mask(c, shape, () => {
      for (const [pigment, plate] of repeat) block(c, plate, pigment);
    });
  }
  function hair(p, f, gust, worry) {
    const { field, cut, at, c } = p;
    const loose = gust * 9 * sin((f * tau) / 12);
    // Narrow neck, flat cheek, profile and a vermilion reserve for the lips.
    field(
      sheet,
      'M-65 -71Q-13 -119 52 -72L61 -49L57 -31L76 -8L64 -3L65 9L61 13L61 24L49 39L13 36L-11 58L-22 93L-92 40Q-54 33 -55 -20Z',
      2.85,
    );
    field('#d69c76', 'M-59 20L-24 1Q-10 25 34 38L11 36L-13 52L-21 75L-63 37Z');
    cut(rouge, [10, 36, 1.7], [35, 37, 1.1], [55, 34, 0]);
    const cheek = bokashi(
      c,
      [0, -15, 0, 17],
      [
        [0, '#eab18a00'],
        [0.64, '#df846354'],
        [1, '#d6755000'],
      ],
    );
    field(cheek, oval(23, 3, 25, 16));
    cut(key, [49, -7, 0], [53, -5, 2.1], [60, -7, 0]);
    field(scarlet, 'M43 9L57 5L65 7L61 10L65 12L55 18L48 15Z', 0.95);
    cut(key, [44, 9, 0], [51, 10, 1.1], [62, 10, 1.3]);
    if (worry > 0.32) field(key, oval(54, 12, 5.4, 3.1 * worry));
    cut(rouge, [51, 21, 0], [57, 20, 1.1], [59, 22, 0]);
    const shut = beat(f, 16, 18, 20, 23) + beat(f, 33, 39, 48, 53) + beat(f, 79, 84, 91, 97);
    const open = (1 - shut) * (1 + worry * 0.66);
    at(33, -24, 0, () => {
      field(sheet, `M-18 -6Q4 ${-5 * open} 15 0Q5 ${8 * open} -18 -6Z`);
      if (open > 0.04) {
        field(key, oval(6, -1, 4.7, 3.7 * open));
        field(sheet, oval(7, -2, 1));
      }
      cut(key, [-21, -8, 0], [-5, -2 - 2 * open, 3.2], [8, -2 * open, 2.6], [17, 0, 0]);
      cut(key, [-9, -2, 0], [0, 1.3 * open, 0.95], [14, 0, 0]);
      cut(key, [-16, -14 - 5 * worry, 0], [-2, -16 - 4 * worry, 4.6], [8, -12, 3.8], [13, -12, 0]);
    });
    // Bound coiffure, printed as one key with fine open blade cuts.
    field(
      key,
      'M-79 -43Q-139 -68 -126 -103Q-114 -139 -73 -125Q-54 -162 -10 -142Q23 -136 23 -105Q62 -95 63 -59Q31 -43 2 -53L-24 -24L-27 31L-46 11L-74 15Q-108 7 -103 -25L-127 -32L-93 -41Z',
      2.2,
    );
    field(
      blue,
      'M-80 -115Q-64 -139 -11 -133Q-44 -131 -63 -117L-42 -125L-70 -103ZM-53 -74Q-25 -98 17 -98Q38 -93 55 -73L37 -82L41 -72L24 -78L30 -69Z',
    );
    for (let j = 0; j < 7; j++) {
      cut(
        '#468783',
        [-89 + 3 * j, -74 - 3 * j, 0],
        [-117 + 3 * j, -96, 0.9],
        [-103 + 4 * j, -118 + 2 * j, 1.4],
        [-85 + 4 * j, -123 + 2 * j, 0],
      );
      cut(
        '#658f8a',
        [-20 - 2 * j, -102 + 3 * j, 0],
        [-29, -79 + 3 * j, 1.2],
        [-2, -63 + 2 * j, 1.4],
        [25, -60 + 2 * j, 0],
      );
    }
    cut('#acb7a0', [-82, -85, 0], [-65, -130, 2.4], [-35, -143, 1], [-10, -137, 0]);
    cut(key, [1, -54, 9], [-9, -28, 6], [-9, -6, 1], [1, 13, 0]);
    cut(key, [28, -58, 9], [53, -49, 2.1], [62, -36, 0]);
    field(sheet, 'M-26 -15Q-49 -33 -49 -11Q-47 9 -30 12L-23 3', 1.9);
    cut(rouge, [-41, -8, 0], [-40, -14, 2.3], [-32, -9, 1.3], [-34, 2, 0]);
    for (let j = 0; j < 4; j++) cut(key, [-77, 5 - j * 4, 5], [-58, 17 + j, 2], [-23 + loose, 29 + 5 * j, 0]);
    // Tortoiseshell comb and separate pearl pin.
    at(-82, -73, -0.42, () => {
      field(ochre, 'M-49 -13Q-28 -49 24 -34L34 -8L22 8H-33Z', 2.2);
      cut(gold, [-44, -11, 0], [-20, -28, 5], [22, -30, 0]);
      for (let k = -2; k <= 2; k++) cut(rouge, [12 * k, -20, 0], [9 * k, 1, 3.2]);
    });
    cut(gold, [-154, -84, 3], [-95, -72, 4], [27, -52, 2]);
    field(scarlet, oval(-144, -82, 9.5), 2);
    field(sheet, oval(-148, -85, 3));
    flower(p, -84, -65, 24, scarlet, gold);
    flower(p, -64, -55, 14, sheet, scarlet);
    // Two long pendants lead into the gust with their own delay.
    for (let i = 0; i < 2; i++) {
      const a = -gust * (0.49 + i * 0.21) - 0.095 * sin((tau * f) / 36 + i);
      at(-95 - i * 7, -54, a, () => {
        const h = 29 + 18 * i;
        cut(ochre, [0, 0, 2.5], [1, h, 1.6]);
        field(gold, oval(1, h, 5), 1.3);
        for (let j = -2; j <= 2; j++)
          cut(scarlet, [1, h + 4, 2.5], [j * 3 + loose * 0.17, h + 21, 3.4], [j * 3, h + 29, 0]);
      });
    }
  }

  function robe(p, gust) {
    const { at, field, cut, c } = p;
    const coat = 'M-77 41Q-116 50 -151 132L-213 321L91 327Q134 191 111 126L20 59Z';
    brocade(p, coat, blue);
    mask(c, coat, () => {
      block(c, 'M-69 76L-100 135L-93 173L-188 333H-38L-3 192L-8 65Z', green, { overprint: true, opacity: 0.57 });
      cut(key, [-163, 249, 0], [-84, 137, 6], [-58, 97, 0]);
      cut(key, [-119, 230, 0], [-80, 195, 4], [-42, 118, 0]);
    });
    field('#f4d294', 'M-13 85L7 35Q57 58 57 130L32 177Z', 2.1);
    field(scarlet, 'M-96 39L-70 25Q-25 54 29 133L13 164Z', 2.7);
    field(blue, 'M-111 56L-76 32Q-32 60 18 140L-17 190Q-37 91 -111 56Z', 2.4);
    for (let j = 0; j < 5; j++)
      cut(
        '#dfbd72',
        [-96 + j * 4, 49 - j * 2, 0],
        [-62 + j * 5, 73, 2.3],
        [-27 + j * 9, 113, 1.5],
        [-14 + j * 7, 157, 0],
      );
    field(green, 'M-7 173L30 66L60 98L21 198Z', 2.2);
    cut(sheet, [2, 172, 0], [28, 96, 2.6], [37, 85, 0]);
    field('#a94b2c', 'M-156 173L50 167L60 228L-182 248Z', 3);
    for (let j = 0; j < 5; j++)
      cut(gold, [-159, 178 + 13 * j, 1.9], [14, 173 + 12 * j, 3.2], [59, 170 + 12 * j, 1.5]);
    // The two long ties react a few frames after the fabric turns.
    at(-116, 173, -0.41 + 0.59 * gust, () => {
      field(rouge, 'M0 -11L-72 -35L-156 -20L-202 -36L-197 6L-157 20Q-54 -2 12 17Z', 2.7);
      cut(gold, [-201, -23, 0], [-161, -2, 4.2], [-68, -14, 2.8], [-2, 1, 0]);
      field(scarlet, 'M10 4Q-103 11 -157 69L-131 111Q-83 55 15 30Z', 2.4);
      for (let i = 0; i < 4; i++)
        cut(gold, [-150 + i * 6, 72 + i * 9, 0], [-80 + i * 7, 32 + i * 6, 3.2], [5, 15 + i * 3, 0]);
      flower(p, -48, 2, 25, gold, sheet);
    });
  }

  function sleeve(p, elbow, wrist, near) {
    const { at, field, cut, c } = p;
    const [dx, dy] = [wrist[0] - elbow[0], wrist[1] - elbow[1]];
    const d = hypot(dx, dy);
    at(...elbow, Math.atan2(dy, dx), () => {
      const outer = `M-83 78Q-69 0 -37 -59Q3 -75 ${d - 26} -43L${d - 7} -54L${d + 18} 17L${d - 15} 29Q${d - 7} 136 ${d - 41} 223H-136Z`;
      brocade(p, outer, near ? green : blue);
      mask(c, outer, () => {
        block(c, `M-89 13L${d - 33} -4Q${d - 68} 22 ${d - 21} 140L${d + 22} 205H-100Z`, blue, {
          overprint: true,
          opacity: 0.64,
        });
        cut(key, [-68, 21, 0], [6, -15, 4], [d - 24, -22, 0]);
        cut(key, [-72, 55, 0], [d * 0.45, 37, 6], [d - 32, -1, 0]);
        cut(sheet, [d - 11, 43, 0], [d - 57, 78, 3], [d - 65, 120, 0]);
        cut(key, [d - 77, 6, 0], [d - 95, 74, 5], [d - 99, 150, 0]);
      });
      at(d, 0, -0.22, () => {
        field(scarlet, 'M-15 -42L14 -39L22 26L-11 32Z', 2.5);
        field(sheet, 'M7 -32L23 -32L26 19L14 26Z', 2.1);
        for (let i = 0; i < 3; i++) cut(key, [-11 + i * 6, -40, 1], [-6 + i * 6, 30, 1.8]);
      });
    });
  }
  function hand(p, far) {
    const { field, cut } = p;
    field(sheet, 'M-45 -5L-27 -21L-16 -24Q-8 -34 7 -28L16 -22L14 -7L7 1Q-1 18 -21 25L-37 25Z', 2.3);
    field('#dfa775', 'M-39 19L-28 4L-9 0L-8 17L-25 23L-38 25Z');
    field('#d58633', 'M-4 -31H4V27H-4Z', 2.1);
    cut(sheet, [-2, -31, 1], [-2, 26, 1.1]);
    for (let j = 3; j >= 0; j--) {
      const y = -13 + j * 8,
        x = 11 - abs(j - 1) * 1.3;
      field(
        sheet,
        `M${-18 + j} ${y}Q-6 ${y - 8} ${x} ${y - 6}Q${x + 8} ${y - 2} ${x} ${y + 2}L${-16 + j} ${y + 6}`,
        1.8,
      );
      cut('#bf765c', [x - 7, y - 5, 0], [x - 2, y - 3, 1.7], [x - 4, y + 1, 0]);
      cut(rouge, [-15 + j, y, 0], [-13 + j, y + 3, 1], [-11 + j, y + 4, 0]);
    }
    field(sheet, 'M-39 -4L-25 -21Q-21 -28 -5 -24L8 -21Q17 -17 9 -12L-10 -14L-19 -3', 2.15);
    cut('#a35044', [-2, -18, 0], [2, -15, 1.3], [7, -17, 0]);
    cut(key, [-37, 11, 0], [-29, 5, 1.3], [-26, 0, 0]);
    if (!far) field(key, 'M-6 21H6V58L4 61H-5L-6 59Z');
    if (!far)
      for (let j = 0; j < 4; j++) cut(j === 1 ? scarlet : gold, [-5, 26 + 8 * j, 2.4], [6, 26 + 8 * j, 2.4]);
  }
  function bridge(p) {
    const { field, cut } = p;
    field('#275367', 'M-6 438L961 411V445L-14 473Z', 3.1);
    cut(sheet, [-3, 443, 2], [447, 430, 3.8], [967, 415, 1.1]);
    cut(key, [0, 459, 1], [729, 442, 3.6], [964, 432, 2.4]);
    for (let i = 0; i < 4; i++) {
      const x = 82 + i * 266,
        y = 451 - 8 * i;
      field('#184257', `M${x - 15} ${y - 28}h36v186h-36Z`, 2.6);
      field(key, `M${x + 9} ${y - 27}h13v156h-13Z`);
      field(key, `M${x - 23} ${y - 28}q19 -14 25 -38q8 29 26 35l-3 11h-46Z`);
      cut('#75a29d', [x - 11, y - 28, 0], [x - 4, y - 44, 2], [x + 2, y - 62, 0]);
      cut(fog, [x - 10, y - 11, 0], [x - 11, y + 60, 2.6], [x - 7, y + 107, 0]);
      field(ochre, `M${x - 17} ${y - 17}h40v5h-40Z`);
    }
  }
  function paint(c, f) {
    const p = print(c);
    const phase = (tau * f) / 144;
    const gust = beat(f, 14, 36, 79, 113);
    const flip = beat(f, 37, 45, 84, 93);
    const pull = beat(f, 61, 83, 89, 104);
    const wobble = beat(f, 39, 47, 69, 81) * sin((f - 44) * 0.45);
    const drag = beat(f, 22, 39, 46, 61);
    const release = beat(f, 90, 96, 98, 117);
    const angle =
      0.18 + 0.046 * sin(phase * 2) + 0.205 * drag - 0.094 * flip + 0.037 * wobble - 0.146 * pull + 0.14 * release;
    const grip = [
      507 + 11 * sin(phase) + 23 * gust + 23 * drag - 32 * pull,
      362 - 4 * sin(phase) + 57 * flip + 35 * drag + 8 * pull - 7 * release,
    ];
    const radius = 288 - 34 * drag - 33 * pull - 21 * release + 7 * wobble;
    const pole = 259 - 20 * flip - 6 * drag;
    const height = 115 - 216 * flip - 17 * drag - 6 * wobble + 12 * release;
    const runner = 133 - 52 * flip + 85 * pull;
    const pin = [grip[0] + pole * sin(angle), grip[1] - pole * cos(angle)];
    const onShaft = (d, dx = 0) => [
      pin[0] + dx * cos(angle) - d * sin(angle),
      pin[1] + dx * sin(angle) + d * cos(angle),
    ];
    const topGrip = lerp(pole - 74, runner + 12, beat(f, 47, 65, 84, 94));
    const lean = gust * 0.1 + pull * 0.08;
    const head = [305 + 19 * gust - 13 * pull, 295 + 22 * gust + 14 * pull - 9 * release + 3 * cos(phase)];
    c.save();
    c.fillStyle = sheet;
    c.fillRect(0, 0, 960, 540);
    mask(c, 'M13 12H947V528H13Z', () => {
      river(p, f, gust);
      bridge(p);
      weather(p, f, gust, false);
      p.at(...pin, angle, () => canopy(p, height, radius, runner, flip));
      sleeve(p, [head[0] + 80, 477 + 13 * gust], onShaft(topGrip + 12, -58), false);
      p.at(...head, lean, () => robe(p, gust));
      p.at(...head, -0.11 - 0.17 * gust + 0.21 * pull + 0.061 * sin(phase * 2), () => hair(p, f, gust, flip));
      sleeve(p, [head[0] - 7, 504 + 31 * gust], onShaft(pole + 12, -57), true);
      p.at(...pin, angle, () => {
        p.field('#d58633', `M-4 ${runner + 20}H3V${pole + 19}H-4Z`, 2.1, [0.3, 0]);
        p.cut(sheet, [-2, runner + 19, 0], [-2, pole - 30, 1.7], [-2, pole + 15, 0]);
      });
      p.at(...onShaft(topGrip), angle, () => hand(p, true));
      p.at(...grip, angle, () => hand(p, false));
      weather(p, f, gust, true);
    });
    block(c, 'M13 12H947V528H13Z', null, { key, weight: 2.5 });
    grain(c, [0, 0, 960, 540], 0.71, 75);
    c.restore();
  }
  globalThis.RezicsTransfer = {
    title: 'Squall at the crossing',
    frames: 144,
    hero: 52,
    events: [24, 41, 52, 80, 94, 117],
    paint,
  };
})();

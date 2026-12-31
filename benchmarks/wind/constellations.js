// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const C = globalThis.RezicsConstellations;
  const { sin, cos, PI, abs, pow, max, min } = Math;
  const full = PI * 2,
    gold = '#ffcd84',
    ivory = '#fff4c4',
    blue = '#91d8ee';
  const red = '#ff404b',
    peach = '#ffa276',
    dark = '#030e26';
  const lerp = (x, y, t) => x + (y - x) * t;
  function ease(a, b, t) {
    const u = max(0, min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  const peak = (x, a, b, c, d) => ease(a, b, x) - ease(c, d, x);
  function pen(ctx, line, color, width, alpha = 1) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (const point of line.points) ctx.lineTo(...point);
    ctx.stroke();
    ctx.restore();
  }
  function words(ctx, path, text, size, color, rest = {}) {
    C.draw(ctx, C.along(ctx, path, text, { size, color, fit: true, tracking: 0.14, ...rest }));
  }
  function glow(ctx, x, y, w, h, color, strength) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w, h);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    ctx.globalAlpha *= strength;
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function heaven(ctx, t, gust) {
    const dusk = ctx.createLinearGradient(0, 0, 100, 540);
    dusk.addColorStop(0, '#02081d');
    dusk.addColorStop(0.65, '#081933');
    dusk.addColorStop(1, '#10304d');
    ctx.fillStyle = dusk;
    ctx.fillRect(0, 0, 960, 540);
    glow(ctx, 782, 278, 360, 224, '#1a485f', 0.4);
    glow(ctx, 140, 460, 320, 200, '#114d64', 0.4);
    for (let i = 0; i < 265; i++) {
      const x = C.noise(i, 13) * 960,
        y = C.noise(i, 81) * 540;
      const r = 0.28 + 1.1 * pow(C.noise(i, 59), 3);
      ctx.fillStyle = i % 6 === 0 ? '#ffcea2' : '#94cdf0';
      ctx.globalAlpha = 0.35 + 0.24 * cos(t * full * (1 + (i % 2)) + i * 3);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, full);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const list of [
      [
        [-5, 107],
        [42, 76],
        [79, 82],
        [105, 47],
        [173, 40],
        [187, 8],
      ],
      [
        [796, 456],
        [827, 397],
        [894, 421],
        [914, 357],
        [952, 329],
      ],
      [
        [18, 452],
        [76, 443],
        [101, 469],
        [169, 450],
        [195, 512],
      ],
    ]) {
      pen(ctx, C.track(list), blue, 0.65, 0.34);
      for (const [i, [x, y]] of list.entries()) C.star(ctx, x, y, 2 + 3 * (i % 3), i % 2 ? gold : blue, 14);
    }
    const rain = [];
    for (let i = 0; i < 122; i++) {
      const v = (C.noise(i, 1) + t * (1 + (i % 2))) % 1;
      const x = ((C.noise(i, 2) * 1050 - 63 + v * 65 + gust * 210 * v + 1050) % 1050) - 45;
      const y = v * 630 - 45;
      const angle = -0.14 - gust * 0.86;
      rain.push(
        C.glyph(i % 3 === 0 ? '′' : ',', x, y, {
          size: 12 + 10 * C.noise(i, 8),
          angle,
          alpha: 0.16 + 0.19 * C.noise(i, 4),
          color: blue,
        }),
      );
    }
    C.draw(ctx, rain);
    const trails = [
      C.route(
        [-75, 278],
        [50, 311, 199, 207, 260, 257],
        [300, 303, 220, 317, 230, 270],
        [236, 222, 372, 213, 454, 255],
      ),
      C.route(
        [-62, 322],
        [88, 370, 184, 282, 301, 328],
        [386, 361, 306, 405, 288, 361],
        [270, 323, 402, 287, 472, 320],
      ),
      C.route([-29, 357], [108, 424, 191, 332, 288, 383]),
    ];
    for (const [i, path] of trails.entries()) {
      const opacity = (0.05 + gust * 0.86) * (1 - i * 0.21);
      pen(ctx, path, blue, 0.8, opacity * 0.55);
      const content = i === 1 ? 'w h o o o o o s h    ' : '·  ·  ·  ·  ’  ·  ';
      words(ctx, path, content, 16, blue, {
        alpha: opacity,
        tracking: 0.14,
        repeat: true,
        offset: t * path.length + gust * 110,
        wrap: true,
      });
      const tip = path.at(path.length * (0.28 + 0.63 * gust));
      C.star(ctx, tip.x, tip.y, 6 * gust, blue, 16);
    }
  }

  // The wrist and four fingers use the same local coordinates as the shaft.
  const sleeve = C.route([86, 1], [171, 19, 341, 100, 535, 280], [405, 430], [214, 195, 97, 102, 55, 66], [86, 1]);
  const palm = C.route(
    [-5, -34],
    [22, -45, 53, -35, 92, 7],
    [63, 59],
    [44, 48, 7, 49, -14, 32],
    [-27, 26, -26, 14, -20, 11],
    [-31, 5, -27, -5, -22, -8],
    [-27, -16, -22, -26, -5, -34],
  );
  function texture(route, letters, color, step, alpha) {
    const mask = document.createElement('canvas');
    mask.width = 620;
    mask.height = 500;
    const ink = mask.getContext('2d');
    ink.translate(50, 60);
    for (const [x, y] of route.points) ink.lineTo(x, y);
    ink.fill();
    return C.sample(ink.getImageData(0, 0, 620, 500), letters, {
      origin: [-50, -60],
      step,
      size: step * 0.98,
      seed: 41,
      color,
      alpha,
      field: () => 0.58,
    });
  }
  const tweed = texture(sleeve, '⁘✧⋅:+×-·•', blue, 8, 0.55);
  const stitch = texture(palm, '·∗⋅ + ·', gold, 6, 0.64);
  function clothing(ctx) {
    C.draw(ctx, tweed);
    pen(ctx, sleeve, blue, 0.8, 0.77);
    const seam = C.route([99, 17], [191, 52, 304, 114, 402, 203]);
    pen(ctx, seam, blue, 1, 0.86);
    words(ctx, seam, '·   ·   ·   ·   ·   ·   ·   ·   ·   ·   ·', 16, ivory, { lift: -6 });
    const knots = [
      [109, 69],
      [143, 47],
      [187, 93],
      [212, 88],
      [258, 155],
      [319, 189],
      [371, 264],
    ];
    pen(ctx, C.track(knots), blue, 0.86, 0.7);
    for (const [i, [x, y]] of knots.entries()) C.star(ctx, x, y, i % 2 ? 6 : 10, i % 2 ? blue : ivory, 20);
    words(ctx, C.route([104, 93], [148, 118, 185, 145, 225, 176]), '·   homeward   ·', 15, blue);
    const c = C.route([93, 4], [80, 14, 64, 48, 61, 69]);
    pen(ctx, c, blue, 14, 0.18);
    pen(ctx, c, blue, 1, 0.85);
    words(ctx, C.route([60, 60], [72, 19, 91, 1]), '✦ · ✦ · ✦', 12, ivory);
    C.star(ctx, 96, 40, 8, ivory, 19);
    C.draw(ctx, stitch);
    pen(ctx, palm, gold, 1.3, 0.85);
    words(ctx, C.route([13, -35], [38, -36, 58, -22, 86, 6]), '· · · · · · ·', 11, gold, { lift: 6 });
    C.star(ctx, 33, -33, 6, ivory, 17);
  }
  function fingers(ctx, tension) {
    const thumb = C.route(
      [50, 11],
      [43, -1, 36, -13, 22, -19],
      [3, -26, -13, -24, -17, -14],
      [-17, -4, -9, -3, 8, -4],
      [21, 0, 27, 12, 34, 17],
    );
    const type = [];
    for (const [i, y] of [4, 19, 33].entries()) {
      const x = -25 + 1.4 * i + tension * 3;
      const end = 20 - i * 1.6;
      const p = C.route([end, y - 8], [4, y - 13, x - 4, y - 11, x, y], [x + 1, y + 7, 6, y + 8, end, y + 4]);
      pen(ctx, p, dark, 5);
      pen(ctx, p, gold, 1.3);
      const joint = C.route([x + 3, y], [x + 8, y - 3, end - 1, y]);
      pen(ctx, joint, dark, 11);
      const row = C.along(ctx, joint, ['tight', 'to', 'me'][i], {
        size: 11,
        tracking: 0.12,
        fit: true,
        color: ivory,
      });
      type.push(...row.map((g) => ({ ...g, size: min(g.size, 11) })));
      C.star(ctx, x, y, 3, ivory, 8);
    }
    pen(ctx, thumb, dark, 6);
    pen(ctx, thumb, gold, 1.4);
    const curl = C.route([-9, -14], [7, -22, 31, -12, 41, 11]);
    pen(ctx, curl, dark, 12);
    words(ctx, curl, 'hold', 12, ivory, { tracking: 0.39 });
    C.draw(ctx, type);
    C.star(ctx, 51, 11, 4, gold, 10);
  }

  function handle(ctx, open) {
    const cane = C.route([0, -252], [0, 56], [0, 97, -62, 98, -62, 58]);
    pen(ctx, cane, dark, 10);
    pen(ctx, cane, '#d88b51', 6, 0.52);
    pen(ctx, cane, gold, 1.7);
    pen(ctx, C.route([3, -62], [3, 50], [3, 100, -65, 102, -65, 58]), ivory, 0.8);
    C.star(ctx, -62, 58, 6, gold, 16);
    words(ctx, C.route([-64, 60], [-63, 98, -1, 98, -1, 56]), 'RETURN', 14, gold, { lift: -10 });
    if (open > 0)
      words(ctx, C.route([0, -60], [0, -190]), '· · · · · · · · · ·', 13, gold, {
        lift: 10,
        tracking: 0.25,
        alpha: open,
      });
    C.star(ctx, 0, -66, 6, ivory, 18);
  }
  function canopy(ctx, f) {
    const flipAt = (u) => peak(f, 34 + u * 5, 51 + u * 5, 94 - u * 4, 107 - u * 4);
    const flip = flipAt(0);
    const wave = sin(PI * flip);
    const radius = 300 + 18 * wave - 17 * flip;
    const breath = sin((full * f) / 72);
    function shell(u, d) {
      const t = flipAt(u);
      const h = lerp(156, -108, t) + sin(PI * t) * u * 13 + breath * 3;
      const x = radius * u * sin((d * PI) / 2);
      const rib = 1 + 0.18 * (1 - u * u);
      const hem = 1 - 0.117 * abs(sin(PI * u * 3)) * pow(d, 9);
      return [x, h * (1 - cos((d * PI) / 2)) * rib * hem];
    }
    const arch = C.curve((t) => shell(t < 0.5 ? -1 : 1, abs(t * 2 - 1)), 220);
    const hem = C.curve((t) => shell(2 * t - 1, 1), 220);
    const dim = 1 - 0.85 * wave;
    const L = shell(-1, 1),
      R = shell(1, 1);
    glow(ctx, 0, (L[1] + R[1]) / 4, 335, 126, '#bd1234', 0.34 * dim);
    // Trailing flaps lift separately. Keep the lettering tied to each rib.
    for (let j = -3; j < 3; j++) {
      const mid = (j + 0.5) / 3;
      const local = 1 - 0.85 * sin(PI * flipAt(mid));
      for (let k = 1; k <= 5; k++) {
        const u = (j + k / 6) / 3;
        const rib = C.curve(
          (d) => shell(u, (abs(j + 0.5) > 2 ? 0.5 : 0.38) + d * (abs(j + 0.5) > 2 ? 0.41 : 0.53)),
          56,
        );
        const path = j < 0 ? C.track([...rib.points].reverse()) : rib;
        const text =
          k === 3
            ? abs(j + 0.5) > 2
              ? 'softly'
              : 'drop by drop'
            : k % 2
              ? '· · · · · · · · ·'
              : '· + · · + · · + ·';
        const line = C.along(ctx, path, text, {
          size: 13,
          fit: true,
          inset: 6,
          alpha: local,
          tracking: 0.085,
          color: k === 3 ? peach : red,
        });
        C.draw(
          ctx,
          line.map((g) => ({ ...g, size: min(g.size, k === 3 ? 15 : 12) })),
        );
      }
      for (let i = 0; i < 55; i++) {
        const u = (j + C.noise(i, j + 5)) / 3;
        if (abs(u - mid) < 0.047) continue;
        const [x, y] = shell(u, 0.29 + 0.65 * C.noise(i + 8, j + 9));
        C.star(ctx, x, y, local * (1 + 2.6 * C.noise(i, j * 5)), i % 4 === 0 ? '#ef324f' : '#bb283e');
      }
    }
    for (let i = -3; i <= 3; i++) {
      const u = i / 3;
      const rib = C.curve((d) => shell(u, d));
      const [x, y] = shell(u, 1);
      pen(ctx, rib, red, 5, 0.48);
      pen(ctx, rib, peach, 1.3, 0.9);
      if (i && abs(i) < 3) {
        const p = rib.at(rib.length * 0.68);
        C.star(ctx, p.x, p.y, 4, red, 10);
      }
      C.star(ctx, x, y, i % 3 === 0 ? 9 : 6, ivory, 24);
    }
    pen(ctx, hem, red, 5, 0.42);
    pen(ctx, hem, red, 2.2);
    pen(ctx, arch, red, 5, 0.43);
    pen(ctx, arch, '#ff6d57', 1.4);
    const bias = 1 - 2 * flip;
    const labels = ['I CARRY A', 'PIECE OF SKY'];
    for (const [side, label] of labels.entries()) {
      const trajectory = C.curve((q) => shell(side ? 1 : -1, side ? q : 1 - q));
      const sideFlip = flipAt(side ? 1 : -1),
        fold = sin(sideFlip * PI);
      const letters = C.along(ctx, trajectory, label, {
        size: 36,
        fit: true,
        start: side ? 18 : 24,
        end: trajectory.length - (side ? 24 : 18),
        lift: (1 - 2 * sideFlip) * 21,
        tracking: side ? 0.12 : 0.28,
        color: '#ff534c',
      }).map((g) => ({ ...g, alpha: 1 - 0.64 * fold, size: g.size * (1 - 0.48 * fold) }));
      ctx.save();
      ctx.shadowColor = '#ff2537';
      ctx.shadowBlur = (10 * ctx.canvas.width) / 960;
      ctx.globalAlpha = 1 - 0.28 * wave;
      C.draw(ctx, letters);
      ctx.restore();
      C.draw(ctx, letters);
    }
    for (let j = 0; j < 6; j++) {
      const start = j / 6;
      const path = C.curve((u) => shell(2 * (start + u / 6) - 1, 1));
      const phrase = ['THE', 'WIND', 'TURNS', 'IT', 'INSIDE', 'OUT'][j];
      const line = C.along(ctx, path, phrase, {
        size: 14,
        tracking: 0.22,
        fit: true,
        lift: -bias * 14,
        inset: 10,
        color: peach,
      });
      C.draw(
        ctx,
        line.map((g) => ({ ...g, size: min(18, g.size), alpha: dim })),
      );
    }
    pen(
      ctx,
      C.track([
        [0, -48],
        [0, 7],
      ]),
      gold,
      1.8,
    );
    C.star(ctx, 0, -49, 13, ivory, 30);
    C.star(ctx, 0, 0, 8, gold, 16);
  }
  function paint(ctx, f) {
    const t = f / 144;
    const flip = peak(f, 34, 51, 94, 107);
    const gust = peak(f, 20, 41, 68, 92);
    const sway = sin(full * t * 2);
    const pull = peak(f, 79, 91, 95, 103);
    const kick = peak(f, 97, 104, 107, 118);
    const x = 445 + 8 * sway + 53 * gust - 47 * pull + 23 * kick;
    const y = 334 + 4 * cos(full * t * 2) + 79 * peak(f, 29, 48, 94, 107) + 6 * pull + 28 * kick;
    const angle = -0.075 + 0.035 * sway + 0.28 * peak(f, 22, 35, 36, 46) + 0.13 * flip - 0.08 * pull;
    heaven(ctx, t, gust);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    clothing(ctx);
    handle(ctx, flip);
    fingers(ctx, gust + pull);
    ctx.translate(0, -249);
    canopy(ctx, f);
    ctx.restore();
  }
  globalThis.RezicsTransfer = {
    title: 'A Piece of Sky',
    frames: 144,
    hero: 63,
    events: [23, 38, 54, 90, 104, 119],
    paint,
  };
})();

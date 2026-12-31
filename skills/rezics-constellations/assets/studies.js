// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  const C = RezicsConstellations,
    { route: R, curve: Q, noise: N } = C;
  const { PI, sin, cos, sqrt, abs } = Math,
    tau = PI * 2;
  const pale = '#fff2c8',
    foil = '#ffcf75',
    honey = '#e0a04d',
    cool = '#9ecfdc',
    dim = '#6094b9';
  const sat = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => ((x = sat(x)), x * x * (3 - 2 * x));
  const mix = (a, b, t) => a + (b - a) * t;
  const turn = (x, y, a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
  const identity = (x, y) => [x, y];
  const arc = (x, y, rx, ry = rx, start = 0, end = tau) =>
    Q((t) => [x + rx * cos(mix(start, end, t)), y + ry * sin(mix(start, end, t))]);
  const orient = (path, fn) => C.track(path.points.map((p) => fn(...p)));

  const stamps = new Map([
    ['·', new Path2D('M-4 5a4 4 0 1 1 8 0a4 4 0 1 1-8 0')],
    [':', new Path2D('M-4 -6a4 4 0 1 1 8 0a4 4 0 1 1-8 0 M-4 17a4 4 0 1 1 8 0a4 4 0 1 1-8 0')],
    ['+', new Path2D('M-15 3H-2V-10H2V3H15V7H2V20H-2V7H-15Z')],
    ['✦', new Path2D('M0 -19 L6 -1 L24 5 L6 11 L0 29 L-6 11 L-24 5 L-6 -1Z')],
  ]);

  function halo(g, x, y, r, color, alpha) {
    g.save();
    const bloom = g.createRadialGradient(x, y, 0, x, y, r);
    bloom.addColorStop(0, color);
    bloom.addColorStop(1, 'transparent');
    g.globalAlpha *= alpha;
    g.fillStyle = bloom;
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.restore();
  }
  function stroke(g, path, ink, width, alpha, warp = identity, dash = []) {
    g.save();
    g.globalAlpha *= sat(alpha);
    g.strokeStyle = ink;
    g.lineWidth = width;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.setLineDash(dash);
    g.beginPath();
    for (const p of path.points) g.lineTo(...warp(...p));
    g.stroke();
    g.restore();
  }
  function dot(g, x, y, r, color) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fill();
  }
  function sky(g, t, p, seed) {
    const gradient = g.createRadialGradient(453, 250, 0, 460, 265, 603);
    gradient.addColorStop(0, '#123256');
    gradient.addColorStop(0.66, '#061531');
    gradient.addColorStop(1, '#030a1b');
    g.fillStyle = gradient;
    g.fillRect(0, 0, 960, 540);
    g.save();
    // A faint drift of pin stars and a handful large enough to scintillate.
    for (let i = 0; i < 1750; i++) {
      const x = 960 * N(i, 61 + seed),
        y = 430 - 0.36 * x + (N(i, 111) * 2 - 1) * (22 + N(i, 7) * 162);
      g.globalAlpha = 0.09 + 0.4 * N(i, 33);
      dot(g, x, y, 0.2 + N(i, 2) * 0.45, i % 3 ? cool : foil);
    }
    for (let i = 1; i <= 685; i++) {
      const x = 960 * N(i, 107 + seed),
        y = 540 * N(i, 233 + seed);
      const v = N(i, 313 + seed),
        k = sin(t * (1 + (i % 2)) + i * 1.3);
      const r = (0.24 + v ** 6 * 1.03) * (1 + 0.1 * k);
      g.globalAlpha = (0.24 + 0.55 * N(i, 30) + 0.15 * k) * (0.65 + 0.35 * p.flare);
      dot(g, x, y, r, i % 3 ? cool : foil);
    }
    g.restore();
  }

  // A field holds the letterforms, hairlines and major stars of one surface.
  function field(ctx) {
    const letters = [],
      wires = [],
      stars = [];
    function words(path, text, color = foil, options = {}) {
      letters.push(...C.along(ctx, path, text, { fit: true, tracking: 0.16, color, ...options }));
    }
    function dust(path, size = 11, color = foil, text = '· + · : ', alpha = 0.94) {
      words(path, text, color, { size, alpha, tracking: 0.2, repeat: true });
    }
    function thread(path, width = 0.8, color = foil, alpha = 0.72, dash = []) {
      wires.push({ path, width, color, alpha, dash });
    }
    function scatter(path, count, spread, color = foil) {
      for (let i = 0; i < count; i++) {
        const t = N(i, 73),
          a = path.at(path.length * t),
          r = (N(i, 9) * 2 - 1) * spread;
        letters.push(
          C.glyph(i % 8 ? '·' : '+', a.x + sin(a.angle) * r, a.y - cos(a.angle) * r, {
            color,
            size: 4 + 6 * N(i, 79),
            alpha: 0.38 + 0.56 * N(i, 587),
            angle: a.angle,
          }),
        );
      }
    }
    function jewel(x, y, r = 6, color = pale) {
      stars.push({ x, y, r, color });
    }
    return { letters, wires, stars, words, dust, thread, jewel, scatter };
  }
  function decorate(ctx, f, p, phase, warp = identity, opacity = 1) {
    if (opacity <= 0) return;
    ctx.save();
    ctx.globalAlpha *= opacity;
    for (const w of f.wires) stroke(ctx, w.path, w.color, w.width, w.alpha * p.thread, warp, w.dash);
    f.stars.forEach(({ x, y, r, color }, i) => {
      const [X, Y] = warp(x, y),
        scale = 1 + 0.17 * sin(phase * 2 + i * 5);
      const radius = r * scale * (0.7 + 0.3 * p.flare);
      C.star(ctx, X, Y, radius, color, radius * 2.6 * p.flare);
      dot(ctx, X, Y, Math.max(0.65, radius * 0.15), pale);
    });
    ctx.restore();
  }
  function letter(g, warp, p) {
    return C.project({ ...g, angle: g.angle * p.bend, size: g.size * p.type }, warp);
  }
  function print(ctx, f, p, phase, warp = identity) {
    decorate(ctx, f, p, phase, warp);
    C.draw(
      ctx,
      f.letters.map((g) => letter(g, warp, p)),
      stamps,
    );
  }

  // The jaw, pleats, flukes and long ventral fin all have their own baselines.
  function whale(ctx) {
    const f = field(ctx),
      { words, dust, thread, jewel } = f;
    const ridge = R(
      [86, 210],
      [136, 121, 302, 119, 415, 159],
      [504, 189, 534, 211, 575, 207],
      [596, 205, 597, 192, 618, 194],
      [608, 217, 656, 238, 708, 222],
      [747, 211, 750, 187, 751, 159],
    );
    thread(ridge, 1.35, pale, 0.85);
    dust(ridge, 13, pale, '·  ·  ✦ ');
    words(
      R([105, 201], [180, 121, 321, 146, 422, 181], [493, 204, 516, 214, 571, 223]),
      'THE MOON DRAWS WATER FROM THE DEEP',
      foil,
      { tracking: 0.24 },
    );
    words(R([144, 203], [282, 111, 482, 277, 608, 250]), 'BENEATH THE STARS', pale, { tracking: 0.125 });
    words(R([179, 231], [301, 168, 489, 285, 592, 283]), 'a slow song crosses the blue', foil, { tracking: 0.13 });
    dust(R([120, 212], [189, 249, 245, 228, 269, 251]), 11, honey, '✦ · · ');
    thread(R([112, 202], [154, 231, 175, 244, 210, 243]), 0.75, honey, 0.8);
    dust(R([151, 196], [220, 143, 355, 175, 425, 198]), 7, foil, '· · ');
    thread(R([315, 243], [406, 250, 500, 308, 600, 292]), 0.8, honey, 0.75);
    dust(R([316, 239], [437, 257, 493, 302, 581, 298]), 10, cool, '· + · : ');
    words(R([330, 260], [430, 267, 489, 331, 582, 312]), 'IN THE STILL OF NIGHT', cool, { tracking: 0.32 });
    dust(R([316, 273], [382, 278, 503, 350, 558, 333]), 10, dim, '+ · · ');
    words(R([385, 310], [426, 324, 475, 353, 523, 347]), 'the low tide', foil, { tracking: 0.21 });
    thread(R([412, 334], [472, 367, 499, 368, 550, 352]), 0.85, foil, 0.82);
    dust(R([445, 348], [470, 365, 494, 361]), 9, cool);
    // Pleats converge on the chin. A gap between their fan and the crown is the mouth.
    const lip = R([85, 209], [133, 244, 190, 265, 263, 261]);
    thread(lip, 1.65, pale);
    thread(R([85, 209], [144, 362, 258, 390, 357, 380]), 1.5, foil, 0.92);
    thread(R([96, 222], [142, 260, 193, 275, 253, 271]), 0.75, honey);
    const fans = [
      R([117, 252], [150, 281, 244, 282, 299, 286]),
      R([126, 269], [151, 291, 253, 299, 301, 300]),
      R([139, 287], [183, 315, 254, 312, 305, 315]),
      R([151, 300], [211, 338, 257, 320, 312, 329]),
      R([169, 319], [229, 348, 267, 333, 321, 342]),
      R([200, 338], [245, 357, 275, 349, 327, 355]),
      R([235, 355], [261, 365, 307, 366, 338, 366]),
    ];
    words(fans[0], 'A SILVER BREATH', foil, { tracking: 0.29, inset: 4 });
    words(fans[2], 'IN THE CURRENT', pale, { tracking: 0.29, inset: 3 });
    words(fans[4], 'THE TIDE', foil, { tracking: 0.32, inset: 12 });
    for (let i = 1; i < 7; i += 2) {
      thread(fans[i], 0.8, cool, 0.75);
      dust(fans[i], 10, pale, ' :  ·  : ');
    }
    dust(fans[6], 11, honey, '+ · ');
    f.scatter(ridge, 270, 8);
    f.scatter(lip, 100, 5);
    // Eye and its short hood.
    const eye = [292, 259];
    thread(arc(...eye, 12), 1.35, pale, 1);
    thread(arc(...eye, 7), 2.2, honey, 1);
    thread(R([270, 266], [274, 242, 296, 235, 311, 248]), 1.1, foil);
    jewel(...eye, 11, pale);
    // The lower flipper has a broad leading edge and a long taper.
    const leading = R([312, 286], [345, 276, 412, 344, 466, 390], [522, 439, 571, 456, 617, 456]);
    const trailing = R([310, 298], [321, 369, 482, 513, 617, 456]);
    thread(leading, 1.35, pale, 0.92);
    thread(trailing, 1.5, foil);
    words(R([325, 296], [399, 337, 473, 473, 603, 454]), 'OVER THE DARK', pale, { tracking: 0.27, inset: 33 });
    const fin = R([329, 313], [390, 397, 500, 482, 581, 460]);
    dust(fin, 13, foil, '· : ✦ · ');
    thread(fin, 0.75, honey, 0.6);
    dust(R([350, 352], [395, 412, 471, 455, 521, 466]), 10, cool);
    f.scatter(trailing, 130, 7);
    // The peduncle and a small dorsal notch.
    dust(R([569, 215], [592, 206, 597, 202, 606, 201]), 9, pale);
    const wake = R([459, 381], [635, 377, 786, 279, 778, 156]);
    thread(wake, 1.35, foil);
    f.scatter(wake, 198, 9, cool);
    dust(R([569, 222], [654, 245, 741, 247, 760, 190]), 13, pale, '· + · : ');
    const turn = R([618, 252], [693, 275, 749, 245, 770, 184]);
    words(turn, 'RISING UP', foil, { tracking: 0.28, inset: 8 });
    thread(R([629, 270], [708, 289, 748, 244, 772, 210]), 0.8, honey, 0.78);
    dust(R([611, 286], [672, 306, 738, 262, 761, 235]), 12, cool, '· + : ');
    words(R([596, 305], [645, 307, 705, 275, 737, 255]), 'to the light', pale, { tracking: 0.24, inset: 6 });
    dust(R([549, 334], [611, 344, 691, 302, 719, 281]), 12, foil, '· : + : ');
    dust(R([531, 353], [611, 353, 676, 318, 696, 302]), 11, pale);
    thread(R([524, 365], [624, 351, 697, 318, 745, 257]), 0.85, honey);
    const left = R([751, 177], [702, 169, 666, 134, 636, 63], [684, 106, 742, 81, 765, 149]);
    const right = R([765, 149], [790, 66, 840, 108, 900, 47], [870, 146, 817, 170, 778, 177]);
    for (const path of [left, right]) {
      f.scatter(path, 124, 6);
      thread(path, 1.3, pale, 0.95);
      dust(path, 10, foil, '· · : ');
    }
    words(R([655, 86], [690, 117, 734, 151, 754, 161]), 'TIDAL', foil, { tracking: 0.22, inset: 12 });
    dust(R([678, 95], [724, 104, 743, 119, 755, 145]), 12, pale);
    dust(R([659, 102], [689, 143, 712, 153, 731, 164]), 10, cool);
    words(R([781, 152], [825, 106, 857, 114, 886, 76]), 'WIND', pale, { tracking: 0.25, inset: 10 });
    dust(R([781, 164], [802, 155, 852, 129, 871, 108]), 12, foil);
    dust(R([781, 132], [811, 94, 830, 113, 861, 84]), 11, cool);
    dust(R([760, 165], [759, 180, 767, 189, 770, 192]), 9, pale);
    for (const point of [
      [85, 209, 13],
      [177, 147, 6],
      [410, 158, 8],
      [618, 194, 8],
      [636, 63, 9],
      [765, 149, 7],
      [900, 47, 16],
      [712, 292, 8],
      [617, 456, 13],
      [318, 288, 6],
      [231, 359, 7],
    ])
      jewel(...point);
    return f;
  }

  function saturn(ctx) {
    const f = field(ctx),
      { words, dust, thread, jewel } = f;
    const radius = 178;
    const sky = (x, y) => {
      const [dx, dy] = turn(x, y, -0.33);
      return [480 + dx, 268 + dy];
    };
    const map = (path) => orient(path, sky);
    const ring = (a, b, start, end) => map(arc(0, 0, a, b, start, end));
    const lat = (y) => {
      const r = sqrt(radius ** 2 - y ** 2);
      return map(Q((t) => [r * cos(PI * (1 - t)), y + sin(PI * t) * r * 0.195]));
    };
    for (const r of [178, 184]) {
      const arcCut = (a, b) => Math.asin((b * sqrt((a * a - r * r) / (a * a - b * b))) / r);
      const start = arcCut(301, 82),
        end = arcCut(373, 118);
      for (const [a, b] of [
        [end, PI - end],
        [PI - start, tau + start],
      ]) {
        const circle = ring(r, r, a, b);
        if (r === 178) {
          thread(circle, 1.35, pale, 1);
          f.scatter(circle, 226, 6);
        } else dust(circle, 11, foil, '· : · ');
      }
    }
    // A band of open space leaves the near arc in front of the sphere.
    const rows = [
      [-168, '', pale],
      [-155, 'POLAR AIR', foil],
      [-143, '', cool],
      [-128, 'the pole turns', pale],
      [-110, '', foil],
      [-95, 'into the night', pale],
      [-74, '', cool],
      [-59, 'A THOUSAND MILES', foil],
      [-36, '', honey],
      [-12, 'THE SKY IS AN OCEAN', pale, 9],
      [11, '', foil],
      [27, 'slowly we turn', cool, 59],
      [115, '', honey],
      [123, 'a ring of fire', foil, 51],
      [143, 'SOUTH', pale, 63],
      [158, '', foil],
    ];
    for (const [y, s, col, inset = 20] of rows) {
      const path = lat(y);
      if (s) words(path, s, col, { inset, tracking: 0.2 });
      else dust(path, 12, col, '· × · : ');
    }
    for (const y of [-138, -116, -84, -76, -46, -31, 5, 16, 110, 133, 156]) thread(lat(y), 0.8, honey, 0.85);
    for (let i = 0; i < 5; i++) {
      const a = 301 + i * 18,
        b = 82 + i * 9;
      const cut = Math.acos(sqrt((radius ** 2 - b * b) / (a * a - b * b)));
      for (const [start, end] of [
        [0, PI],
        [PI, PI + cut],
        [tau - cut, tau],
      ]) {
        const r = ring(a, b, start, end);
        if (i === 2) {
          if (start === 0)
            words(C.track([...r.points].reverse()), 'BENEATH THE STARS   ✦   ABOVE THE SEA   ✦   ', pale, {
              tracking: 0.23,
              inset: 20,
            });
          else dust(r, 17, foil, '✦ · + ');
        } else if (i === 1 || i === 3) thread(r, i === 3 ? 1.5 : 0.85, foil, 0.9);
        else {
          dust(r, 11, i === 0 ? cool : honey);
          f.scatter(r, 125, 5);
        }
      }
    }
    for (const [x, y, r] of [
      [-336, 0, 14],
      [372, 0, 11],
      [-200, 95, 7],
      [113, -137, 10],
    ])
      jewel(...sky(x, y), r);
    return f;
  }
  let ocean;
  function cetus(ctx, frame, p, bad) {
    const t = (frame * tau) / 192;
    const u = ease((frame - 36) / 49) * (1 - ease((frame - 129) / 47));
    if (!ocean) {
      const a = whale(ctx),
        b = saturn(ctx);
      ocean = { a, b, pairs: C.correspond(a.letters, b.letters) };
    }
    const { a, b, pairs } = ocean;
    sky(ctx, t, p, 5);
    const swim = (x, y) => [x - 7 * sin(t), y + 7 * sin(0.009 * x - t * 2) + 14 * (x / 960) ** 3 * sin(2 * t)];
    const float = (x, y) => [x + 5 * cos(t), y + 6 * sin(t * 2)];
    const warp = (x, y) => {
      const [a, b] = swim(x, y),
        [c, d] = float(x, y);
      return [mix(a, c, u), mix(b, d, u)];
    };
    if (u < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - u;
      // A trail curls up from the blowhole.
      for (let i = 1; i <= 36; i++) {
        const k = (i / 36 + (t / tau) * 2) % 1;
        const sign = i % 2 ? 1 : -1;
        const [x, y] = swim(
          236 + sign * (7 + N(i, 5) * 112) * k * k,
          134 - k * (175 + 60 * N(i, 124)) * (1 - 0.66 * k),
        );
        ctx.globalAlpha = (1 - u) * sin(k * PI) * 0.83;
        C.star(ctx, x, y, 1 + N(i, 439) * 5, i % 2 ? pale : cool, 3);
      }
      ctx.restore();
    }
    const l = 1 - ease(u / 0.36),
      r = 1 - ease((1 - u) / 0.36);
    decorate(ctx, a, p, t, warp, l);
    decorate(ctx, b, p, t, warp, r);
    let field = C.transit(pairs, u, { bow: 92, stagger: 0.34, seed: 31 });
    field = field.map((v, i) => {
      const g = letter(v, warp, p);
      if (bad) {
        g.angle = 0;
        g.x += 42 * (N(i, 79) - 0.5);
        g.y += 55 * (N(i, 223) - 0.5);
      }
      return g;
    });
    C.draw(ctx, field, stamps);
    if (r > 0) {
      ctx.save();
      ctx.globalAlpha = r;
      for (let i = 0; i < 2; i++) {
        const a = t * (i + 1) + i * 2.2;
        const [x, y] = float(480 + (i ? 332 : 245) * cos(a), 268 + 190 * sin(a) - 51 * cos(a));
        C.star(ctx, x, y, i ? 16 : 13, pale, 48 * p.flare);
      }
      ctx.restore();
    }
  }

  // A moon moth. Reverse the left-hand baselines to keep both wings readable.
  function pinion(ctx, side, lower, bad) {
    const f = field(ctx),
      reflect = (x, y) => [side * x, y];
    const mirror = (path) => orient(path, reflect);
    function strand(p, color = foil, w = 0.9, a = 0.86) {
      f.thread(mirror(p), w, color, a);
    }
    function vein(p, col = foil, size = 11, s = '· : · + ') {
      f.dust(mirror(p), size, col, s);
    }
    function phrase(p, text, color = foil, space = 0.16, inset = 0) {
      const line = mirror(p);
      f.words(side < 0 ? C.track([...line.points].reverse()) : line, text, color, { tracking: space, inset });
    }
    function jewel(x, y, r = 6) {
      f.jewel(side * x, y, r);
    }
    function spot(x, y, r) {
      const ring = (ratio, start = 0, end = tau) => arc(x, y, r * ratio, r * ratio, start, end);
      strand(ring(1.08), cool, 0.9, 0.76);
      strand(ring(0.8), foil, 1.5);
      vein(ring(0.94), pale, 10, '+ · : ');
      vein(ring(0.64), honey, 13, '· · + ');
      strand(ring(0.55, 0.2, 4.6), pale, 1.4);
      strand(ring(0.38), cool, 0.7, 0.7);
      jewel(x, y, r * 0.44);
      f.scatter(mirror(ring(1)), 110, 3, honey);
    }
    let perimeter;
    if (!lower) {
      const mantle = R([17, 213], [120, 145, 182, 58, 326, 56], [339, 56, 349, 73, 342, 95]);
      const scallops = R(
        [342, 95],
        [339, 130, 303, 181, 284, 202],
        [278, 219, 247, 240, 223, 247],
        [204, 271, 164, 271, 144, 266],
        [103, 285, 46, 272, 16, 249],
      );
      perimeter = [...mantle.points, ...scallops.points];
      strand(mantle, pale, 1.8);
      strand(scallops, pale, 1.4);
      f.scatter(mirror(mantle), 205, 7);
      const arch = R([40, 218], [136, 149, 218, 76, 317, 76]);
      phrase(arch, side < 0 ? 'FOLLOW' : 'THE MOON', pale, side < 0 ? 0.48 : 0.37, 12);
      const arch2 = R([34, 241], [134, 167, 219, 95, 321, 93]);
      strand(arch2, honey);
      vein(arch2, foil, 10, ' · · ✦ ');
      const outer = R([328, 78], [328, 176, 222, 242, 184, 250], [140, 266, 59, 261, 16, 248]);
      strand(outer, cool, 1.1);
      vein(outer, pale, 11);
      f.scatter(mirror(outer), 172, 6);
      spot(192, 179, 38);
      for (let i = 0; i < 10; i++) {
        const a = i * 0.288 - 0.97,
          x = 192 + cos(a) * 47,
          y = 179 + sin(a) * 47;
        const tip = outer.at(outer.length * (0.03 + i * 0.053));
        const p = R([x, y], [(x + tip.x) / 2 + 8, (y + tip.y) / 2 + 4, tip.x, tip.y]);
        strand(p, i % 2 ? cool : honey, 0.8, 0.76);
        if (i % 2 === 0) vein(p, foil, 10, '· · : ');
      }
      phrase(R([47, 244], [91, 219, 118, 204, 146, 203]), side < 0 ? 'silent' : 'silver', foil, 0.31, 5);
      strand(R([23, 251], [80, 248, 134, 208, 163, 220]), foil, 1.3);
      vein(R([69, 249], [109, 239, 146, 220, 175, 227]), pale, 12, '· ✦ : ');
      strand(R([90, 257], [119, 251, 141, 228, 164, 242]), honey);
      for (const v of [
        [326, 56, 15],
        [284, 202, 7],
        [223, 247, 10],
        [144, 266, 7],
        [111, 145, 6],
      ])
        jewel(...v);
    } else {
      const edge = R(
        [19, 257],
        [66, 282, 158, 290, 208, 263],
        [258, 274, 261, 334, 206, 366],
        [162, 391, 160, 445, 245, 465],
      );
      const tail = R([245, 465], [147, 489, 147, 406, 93, 391], [44, 377, 15, 326, 19, 257]);
      perimeter = [...edge.points, ...tail.points];
      strand(edge, pale, 1.35);
      strand(tail, foil, 1.6);
      f.scatter(mirror(tail), 172, 6);
      const inner = R([209, 271], [227, 288, 241, 329, 190, 358], [148, 386, 152, 435, 205, 455]);
      strand(inner, honey, 1.4);
      vein(inner, pale, 11, '· : ✦ ');
      const plume = R([29, 269], [52, 352, 120, 356, 146, 406], [161, 437, 192, 463, 232, 464]);
      strand(plume, cool, 1.2);
      vein(plume, foil, 11, '+ · : ');
      spot(145, 318, 30);
      phrase(R([53, 287], [97, 307, 83, 355, 142, 369]), side < 0 ? 'in the' : 'night', foil, 0.32, 10);
      strand(R([34, 307], [70, 372, 123, 372, 151, 420]), honey);
      vein(R([45, 335], [70, 382, 118, 373, 151, 430]), pale, 10);
      for (let i = 0; i < 8; i++) {
        const a = i * 0.31 - 0.49,
          x = 145 + cos(a) * 37,
          y = 318 + sin(a) * 37;
        const point = inner.at(inner.length * (0.07 + i * 0.051));
        const p = R([x, y], [(x + point.x) / 2 + 3, (y + point.y) / 2 + 6, point.x, point.y]);
        strand(p, i % 2 ? foil : cool, 0.78);
        vein(p, pale, 9, '· · : ');
      }
      for (const v of [
        [245, 465, 12],
        [93, 391, 7],
        [205, 366, 8],
      ])
        jewel(...v);
    }
    // Sample only the outer scales. The clear ring around each eye is intentional.
    const plane = document.createElement('canvas');
    plane.width = 360;
    plane.height = 500;
    const ink = plane.getContext('2d');
    ink.beginPath();
    for (const v of perimeter) ink.lineTo(...v);
    ink.closePath();
    ink.clip();
    if (bad) ink.fillRect(0, 0, 360, 500);
    else {
      ink.lineWidth = 17;
      ink.stroke();
    }
    const specks = C.sample(ink.getImageData(0, 0, 360, 500), bad ? 'AETHER' : '·✦·+·', {
      step: bad ? 9 : 6,
      alpha: bad ? 0.85 : 0.67,
      size: bad ? 12 : 6,
      seed: 36,
      field: (x, y) => Math.atan2(y - 245, x),
      color: bad ? pale : foil,
    });
    for (const g of specks) f.letters.push({ ...g, x: g.x * side, angle: g.angle * side });
    return f;
  }
  function insect(ctx) {
    const f = field(ctx);
    for (const side of [-1, 1]) {
      const feeler = R([side * 5, 194], [side * 18, 132, side * 68, 99, side * 106, 108]);
      f.thread(feeler, 1.2, pale, 1);
      for (let i = 1; i < 19; i++) {
        const k = i / 20,
          { x, y } = feeler.at(feeler.length * (0.04 + k));
        const w = 9 * sin(k * PI);
        f.thread(R([x - side * w, y - w * 1.9], [x, y], [x + side * w * 1.3, y + w * 0.5]), 0.75, foil);
      }
      f.jewel(side * 106, 108, 9);
      f.thread(R([side * 8, 197], [side * 22, 218, side * 17, 306, 0, 384]), 1.25, foil);
      f.jewel(side * 11, 194, 5);
    }
    for (let i = 0; i < 15; i++) {
      const y = 206 + i * 11.5,
        w = 16 * sin((Math.PI * (i + 3)) / 19);
      f.thread(R([-w, y], [0, y + 13, w, y]), i % 4 === 0 ? 1.5 : 1, i % 2 ? foil : pale);
      f.letters.push(C.glyph(i % 3 ? '·' : '✦', 0, y + 4, { size: 11, color: foil }));
    }
    f.jewel(0, 216, 13);
    f.jewel(0, 384, 7);
    return f;
  }
  const mothFields = [];
  function moth(ctx, frame, p, bad) {
    const t = (tau * frame) / 144;
    sky(ctx, t, p, 89);
    const mode = Number(bad);
    if (!mothFields[mode]) {
      const wings = [];
      for (const lower of [true, false])
        for (const side of [-1, 1]) wings.push({ lower, side, field: pinion(ctx, side, lower, bad) });
      mothFields[mode] = { wings, body: insect(ctx) };
    }
    const { wings, body } = mothFields[mode];
    // The crescent hangs on the symmetry axis above the feelers.
    const phase = sin(t) * 0.19;
    halo(ctx, 480, 71, 92, foil, 0.2 * p.flare);
    ctx.save();
    ctx.translate(480, 71);
    ctx.rotate(-0.41 + phase);
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0.36, PI * 1.5);
    ctx.bezierCurveTo(-17, -8, 0, 14, 26 * cos(0.36), 26 * sin(0.36));
    ctx.fillStyle = pale;
    ctx.fill();
    ctx.restore();
    C.star(ctx, 494, 62, 7, foil, 21 * p.flare);
    const bob = 11 * sin(t * 2 + 0.3);
    ctx.save();
    ctx.translate(480 + 6 * sin(t), 17 + bob);
    ctx.rotate(0.024 * sin(t));
    for (const { field, lower, side } of wings) {
      const beat = 2 * t + (lower ? -0.34 : 0);
      const fold = 0.52 + 0.48 * cos(beat) + 0.1 * sin(t + side * 0.1);
      const warp = (x, y) => {
        const dx = x - 14 * side;
        const angle = fold * (0.83 + (0.12 * abs(x)) / 340);
        const depth = dx * sin(angle) * side;
        return [14 * side + dx * cos(angle), y - depth * 0.17 + (sin(beat) * (lower ? 12 : 3) * abs(x)) / 248];
      };
      print(ctx, field, p, t, warp);
    }
    print(ctx, body, p, t);
    ctx.restore();
    for (let i = 1; i < 56; i++) {
      const a = (i / 56 + t / tau) % 1;
      const x = 480 + (i % 2 ? 1 : -1) * (235 + 180 * N(i, 482) + sin(t + i) * 19) * sin(a * 2.3);
      const y = 515 - 350 * a + 42 * N(i, 812);
      ctx.save();
      ctx.globalAlpha = sin(a * PI) * 0.76;
      C.star(ctx, x, y, 1 + 5 * N(i, 3), foil, 10 * p.flare);
      ctx.restore();
    }
  }

  // Build separate letter fields for the four wind-loaded sails.
  function makeSail(ctx, [x, y, w, h, flare, rows]) {
    const f = field(ctx);
    const rail = R([x, y], [x + w, y]);
    const foot = R([x - flare, y + h], [x + w * 0.4, y + h - 23, x + w + flare, y + h]);
    const luff = R([x, y], [x + 8, y + h * 0.42, x - flare, y + h]);
    const leech = R([x + w, y], [x + w + 20, y + h * 0.42, x + w + flare, y + h]);
    for (const path of [rail, foot, luff, leech]) f.thread(path, 1.3, pale, 0.93);
    f.scatter(foot, 68, 4);
    for (const [fraction, text, color, inset] of rows) {
      const dx = sin(fraction * PI) * 6,
        v = y + h * fraction;
      const baseline = R([x + dx + inset, v], [x + w * 0.4, v - 12 * fraction, x + w + dx - inset, v]);
      if (text) f.words(baseline, text, color, { tracking: 0.24 });
      else f.dust(baseline, 11, color, '· ✦ · : ');
    }
    for (const v of [
      [x, y],
      [x + w, y],
      [x - flare, y + h],
      [x + w + flare, y + h],
    ])
      f.jewel(...v, 5);
    return { x, y, w, h, f };
  }

  function brig(ctx) {
    const rig = field(ctx),
      { thread, jewel, words, dust } = rig;
    const strut = (a, b, w = 1, c = foil) => thread(R(a, b), w, c);
    const masts = [
      [392, 47, 101],
      [615, 99, 151],
    ];
    const sails = [
      [
        293,
        101,
        183,
        91,
        10,
        [
          [0.22, 'TRUE', foil, 43],
          [0.51, 'NORTH', pale, 28],
          [0.76, '', cool, 5],
        ],
      ],
      [
        265,
        206,
        232,
        125,
        16,
        [
          [0.11, '', foil, 10],
          [0.34, 'SAIL ON', pale, 16],
          [0.59, 'into the blue', foil, 14],
          [0.76, '', cool, 4],
        ],
      ],
      [
        558,
        151,
        118,
        66,
        9,
        [
          [0.36, 'DAWN', pale, 17],
          [0.68, '', foil, 6],
        ],
      ],
      [
        541,
        230,
        149,
        99,
        13,
        [
          [0.22, 'A FAIR', foil, 17],
          [0.5, 'WIND', pale, 10],
          [0.77, '', cool, 6],
        ],
      ],
    ].map((spec) => makeSail(ctx, spec));
    for (const [x, y, top] of masts) {
      strut([x, y], [x, top], 2, pale);
      strut([x, 319], [x, 366], 2, pale);
      jewel(x, y, 10);
      for (const { x: u, y: v, w } of sails.filter((s) => s.x < x && s.x + s.w > x)) {
        strut([u - 12, v], [u + w + 12, v], 2, pale);
        strut([u - 9, v], [x, top === v ? y + 4 : v - 14], 0.8, cool);
        strut([u + w + 9, v], [x, top === v ? y + 4 : v - 14], 0.8, cool);
      }
    }
    strut([151, 328], [263, 206], 0.8, cool);
    strut([392, 47], [615, 99], 0.8, cool);
    strut([615, 99], [821, 319], 0.8, cool);
    strut([291, 101], [206, 338], 0.8, honey);
    strut([265, 206], [166, 323], 1, foil);
    strut([710, 325], [751, 334], 0.8, cool);
    strut([392, 319], [343, 369], 1, foil);
    strut([392, 319], [421, 369], 1, foil);
    strut([615, 318], [558, 365], 1, foil);
    strut([615, 318], [648, 365], 1, foil);
    thread(R([712, 218], [723, 287, 710, 325], [804, 320], [712, 218]), 1.15, pale);
    words(R([725, 245], [761, 312]), 'HOME', foil, { tracking: 0.28 });
    dust(R([730, 313], [785, 313]), 10, foil);
    thread(R([235, 244], [210, 269, 151, 310], [213, 320], [235, 244]), 1.2, foil);
    dust(R([171, 306], [222, 267]), 13, pale, '✦ · ');
    strut([658, 365], [825, 317], 2.2, pale);
    jewel(825, 317, 11);
    const bulwark = R([163, 322], [250, 334], [261, 356], [523, 391, 730, 345], [759, 332]);
    thread(bulwark, 2, pale, 1);
    thread(R([163, 322], [214, 453, 308, 454, 455, 454], [612, 454, 710, 445, 759, 332]), 1.8, foil, 1);
    thread(R([183, 347], [256, 361], [265, 377], [546, 411, 746, 356]), 1.1, foil);
    thread(arc(256, 366, 3.5), 1.1, pale);
    strut([256, 370], [251, 388], 1.4, pale);
    strut([247, 372], [263, 376], 1.3, pale);
    thread(R([239, 374], [246, 395, 268, 381]), 1.5, pale);
    jewel(229, 365, 4);
    jewel(284, 382, 4);
    words(R([317, 397], [535, 422, 699, 379]), 'THE NIGHT CROSSING', foil, { tracking: 0.29 });
    const keel = R([241, 397], [409, 447, 666, 411, 712, 392]);
    thread(keel, 0.86, pale, 0.82);
    dust(keel, 12, pale, ' · ✦ · ');
    for (let i = 0; i < 7; i++) {
      const x = 178 + i * 11;
      thread(R([x, 327 + i * 1.5], [x + 9, 343 + i * 1.5]), 0.95, honey);
    }
    for (let i = 0; i < 20; i++) {
      const v = bulwark.at(134 + i * 20.6);
      thread(arc(v.x, v.y + 10, 3.4), 1.15, foil, 0.93);
    }
    rig.scatter(bulwark, 175, 5);
    for (const v of [
      [163, 322, 9],
      [261, 356, 6],
      [759, 332, 9],
      [212, 309, 5],
    ])
      jewel(...v);
    return { rig, sails, masts };
  }

  let vessel;
  function voyage(ctx, frame, p, bad) {
    if (!vessel) vessel = brig(ctx);
    const { sails, rig, masts } = vessel;
    const t = (frame * tau) / 168;
    sky(ctx, t, p, 407);
    const wave = (x, i = 0) =>
      425 + i * 27 + (10 - i) * sin(x * 0.012 - 2 * t + i * 0.63) + 4 * sin(0.024 * x - 2 * t + i);
    const off = (wave(275) + wave(649)) * 0.5 - 425;
    const heel = Math.atan2(wave(649) - wave(275), 374);
    const x = 788 + 7 * sin(t),
      y = 91 + 5 * cos(t);
    C.star(ctx, x, y, 28, pale, p.flare * 74);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(PI / 4);
    C.star(ctx, 0, 0, 13, foil);
    ctx.restore();
    stroke(ctx, arc(x, y, 17), foil, 0.7, 0.76 * p.thread);
    for (let j = 0; j < 3; j++) {
      const u = (t / tau + j * 0.31) % 1;
      const z = sin(PI * u) ** 2;
      const streak = Q((v) => [1040 - 1090 * u + 98 * v, 27 + 108 * u - 12 * v - j * 47]);
      stroke(ctx, streak, cool, 0.95, z * 0.6);
      const { x, y } = streak.at(0);
      C.star(ctx, x, y, 8 * z, pale, p.flare * 15);
    }
    ctx.save();
    ctx.translate(462 + 12 * sin(t), 425 + (bad ? -54 + 8 * sin(t * 3) : off));
    if (bad) ctx.scale(0.89, 0.89);
    ctx.rotate(bad ? -0.04 : heel);
    ctx.translate(-462, -425);
    print(ctx, rig, p, t);
    for (const [x, y] of masts) {
      const pennant = field(ctx);
      const w = x === 392 ? 87 : 62;
      const top = Q((v) => [x - w * v, y + 3 + v * 8 * sin(v * 6 - 3 * t)]);
      const bottom = Q((v) => [x - w * v, y + 3 + v * 8 * sin(v * 6 - 3 * t) + 16 * (1 - v)]);
      pennant.thread(top, 1.4, foil);
      pennant.thread(bottom, 1.4, foil);
      pennant.dust(top, 9, pale, '· · ');
      print(ctx, pennant, p, t);
    }
    for (const { f, y, h } of sails) {
      const warp = (u, v) => {
        const k = (v - y) / h;
        return [u + (12 + 9 * sin(3 * t - y * 0.023)) * sin(PI * k), v + 3.7 * sin(2 * t + u * 0.029) * k];
      };
      print(ctx, f, p, t, warp);
    }
    ctx.restore();
    const surface = (i) => Q((v) => [v * 960, wave(v * 960, i)], 170);
    ctx.save();
    const sea = ctx.createLinearGradient(0, 399, 0, 541);
    sea.addColorStop(0, '#092541');
    sea.addColorStop(1, '#030d21');
    ctx.fillStyle = sea;
    ctx.beginPath();
    for (const v of surface(0).points) ctx.lineTo(...v);
    ctx.lineTo(960, 540);
    ctx.lineTo(0, 540);
    ctx.fill();
    ctx.restore();
    for (let i = 0; i < 5; i++) {
      const path = surface(i);
      stroke(ctx, path, i === 0 ? foil : cool, i === 0 ? 1.35 : 0.8, (1 - i * 0.15) * p.thread);
      const row = C.along(ctx, path, i === 0 ? '· ✦ · : ' : 'TIDE   ·   ', {
        size: i === 0 ? 13 : 12,
        fit: true,
        repeat: true,
        tracking: 0.42,
        lift: -11,
        color: i === 0 ? foil : cool,
        alpha: 0.9 - i * 0.16,
      });
      for (const g of row) {
        const k = (g.x / 960 + t / tau) % 1;
        const v = path.at(k * path.length);
        g.x = v.x;
        g.y = v.y + 11;
        g.angle = v.angle * p.bend;
        g.size *= p.type;
      }
      C.draw(ctx, row, stamps);
    }
    for (let i = 1; i < 66; i++) {
      const u = (N(i, 38) + (t * 2) / tau) % 1,
        x = (i % 3 ? 230 : 690) - u * (180 * N(i, 71)) + 12 * sin(t);
      const y = wave(x) - sin(u * PI) * 16 * N(i, 245);
      C.star(ctx, x, y, sin(u * PI) * (2 + 5 * N(i, 27)), pale, p.flare * 7);
    }
  }

  globalThis.RezicsStudy = {
    id: 'constellations',
    number: '03',
    name: 'Constellations of type',
    blurb: 'Gold letters follow living contours and drift into new shapes.',
    controls: [
      { id: 'type', label: 'Type scale', min: 0.6, max: 1.3, value: 1, step: 0.05, unit: '×' },
      { id: 'bend', label: 'Follow curve', min: 0, max: 1, value: 1, step: 0.05, unit: '' },
      { id: 'thread', label: 'Hairlines', min: 0, max: 1.4, value: 1, step: 0.05, unit: '' },
      { id: 'flare', label: 'Starlight', min: 0, max: 1.7, value: 1, step: 0.05, unit: '' },
    ],
    clips: [
      {
        id: 'deep-orbit',
        title: 'Deep orbit',
        frames: 192,
        hero: 18,
        events: [36, 85, 129, 176],
        note: 'Read the whale from jaw to tail. The same field of letters rises into the bands of a ringed planet.',
        fault: 'Level, scattered letters break the sweep of the body.',
        fix: 'Measure each line along a contour and turn every letter with the tangent.',
        paint: cetus,
      },
      {
        id: 'moon-moth',
        title: 'Follow the moon',
        frames: 144,
        hero: 37,
        events: [36, 72, 108],
        note: 'Two lines of type ride the folding wings. The four eyespots stay clear as the outer scales catch the moonlight.',
        fault: 'A dense fill obscures the eyespots and swallows the words.',
        fix: 'Sample only the rim of each wing and leave space around every eyespot.',
        paint: moth,
      },
      {
        id: 'crossing',
        title: 'The night crossing',
        frames: 168,
        hero: 43,
        events: [29, 72, 115, 157],
        note: 'The words on each sail swell with the wind. Watch the keel answer the wave before the bow turns upward.',
        fault: 'The ship floats above its wake as the wave rolls past.',
        fix: 'Sample the wave at bow and stern to set the height and pitch together.',
        paint: voyage,
      },
    ],
  };
})();

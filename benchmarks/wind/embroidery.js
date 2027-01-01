// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';

  const { Pattern, pad, cloth, ellipse, contour, crossbars } = RezicsEmbroidery;
  const radians = Math.PI / 180,
    cycle = Math.PI * 2;
  const { sin, cos, sqrt, min, max, abs } = Math;
  const blend = (a, b, t) => a + (b - a) * t;
  const clamp = (x) => max(0, min(1, x));
  const range = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const smooth = (t) => t * t * (3 - 2 * t);
  const pulse = (f, a, b) => smooth(clamp((f - a) / (b - a)));
  const arch = (f, a, b, c, d) => pulse(f, a, b) * pulse(f, d, c);
  const tangent = (a, b) => (a * b <= 0 ? 0 : (2 * a * b) / (a + b));

  function interpolate(f, keys) {
    const j = keys.findIndex(([time]) => time >= f);
    if (j <= 0) return keys[0].slice(1);
    const a = keys[j - 1],
      b = keys[j],
      p = keys[j - 2] || a,
      q = keys[j + 1] || b;
    const duration = b[0] - a[0],
      t = (f - a[0]) / duration;
    return a
      .map((x, i) => {
        const v = (b[i] - x) / duration;
        const start = a === p ? 0 : tangent(v, (x - p[i]) / (a[0] - p[0]));
        const end = b === q ? 0 : tangent(v, (q[i] - b[i]) / (q[0] - b[0]));
        return blend(x, b[i], smooth(t)) + duration * t * (1 - t) * ((1 - t) * start - t * end);
      })
      .slice(1);
  }

  const midnight = '#0b1c2c',
    cord = '#251528',
    ivory = '#ffedbd',
    wheat = '#fac66a';
  const moss = '#166259',
    teal = '#139087',
    mint = '#7bdab7';
  const wine = '#66162d',
    amber = '#db7322',
    lemon = '#ffbf2e';
  const cream = '#ffdc9f';

  function place(g, x, y, tilt, paint, sx = 1, sy = 1) {
    g.save();
    g.translate(x, y);
    g.rotate(tilt * radians);
    g.scale(sx, sy);
    paint(g);
    g.restore();
  }

  function sew(g, w, light = -47, shine = 0.42) {
    w.paint(g, { light, shine, loft: 1.14 });
  }

  // Keep the sewn cutouts at the output's density as they move.
  let density = 1;
  function cutout(x, y, w, h, draw) {
    let image, resolution;
    return (g) => {
      if (resolution !== density) {
        resolution = density;
        image = document.createElement('canvas');
        image.width = Math.ceil(w * density);
        image.height = Math.ceil(h * density);
        const ctx = image.getContext('2d');
        ctx.scale(density, density);
        ctx.translate(-x, -y);
        draw(ctx);
      }
      g.drawImage(image, x, y, image.width / resolution, image.height / resolution);
    };
  }

  function patch(p, base, stitches, height = 3, shine = 0.44) {
    const edge = contour(p);
    const xs = edge.map((a) => a[0]),
      ys = edge.map((a) => a[1]);
    const left = min(...xs) - 21,
      top = min(...ys) - 21;
    return cutout(left, top, max(...xs) + 21 - left, max(...ys) + 27 - top, (g) => {
      pad(g, edge, base, { height, shadow: 2 * height, edge: midnight });
      sew(g, stitches, -47, shine);
    });
  }

  const grain = (a, span = 26) => ({ angle: a, span });
  const rim = (width) => ({ width, closed: true });
  const seam = (length = 9, thread = 2, gap = 0.24) => ({ length, thread, gap });

  function bead(w, x, y, r, dye, tilt = -35) {
    w.fill(ellipse(x, y, r), dye, grain(tilt));
    if (r > 3) w.run(ellipse(x, y, r), dye, { ...seam(6, 1.9, 0.06), closed: true });
    return w;
  }

  function star(w, x, y, r, color) {
    const points = [];
    for (let j = 0; j < 4; j++) {
      const s = (j * Math.PI) / 4,
        dx = cos(s) * r,
        dy = sin(s) * r;
      points.push([
        [x - dx, y - dy],
        [x + dx, y + dy],
      ]);
    }
    w.lay(points, color, { thread: 2.1 });
  }

  // Each gore keeps its needle holes in a flat pattern. The two projected
  // faces exchange their place along the hem when the ribs snap upward.
  const radius = 220,
    rise = 90;
  const meridians = [-1, -0.78, -0.29, 0.29, 0.78, 1];
  function sector(i) {
    const left = meridians[i],
      right = meridians[i + 1];
    const at = (u, v) => [radius * blend(left, right, u) * sqrt(v * (2 - v)), rise * v];
    const spine = (u) => range(42, (t) => at(u, t * t));
    const edge = (v) => range(36, (u) => at(u, v));
    const side = spine(0),
      hem = edge(1);
    const p = [...side, ...hem.slice(1), ...spine(1).reverse().slice(1)];
    const outer = new Pattern(2.35),
      inner = new Pattern(2.45);
    const scarlet = ['#bd1637', '#ef2029', '#e3162c', '#ce1338', '#9e1532'];
    const angle = [-26, -72, 56, 23, 68][i];
    outer.fill(p, scarlet[i], grain(angle, 31));
    inner.fill(p, i % 2 ? '#941a3c' : '#701630', grain(180 - angle, 23));
    outer
      .satin(hem, wine, { width: 9 })
      .satin(hem, '#f74336', { width: 5 })
      .run(edge(0.875), '#ffd38a', seam(8, 2, 0.3));
    inner.satin(hem, '#fc6347', { width: 5.7 }).run(edge(0.91), '#e65045', seam(8, 1.8));
    if (i > 0) {
      outer.satin(side, '#8f132d', { width: 6.8 }).run(side, '#ff9261', seam(12, 2.45, 0.06));
      inner.satin(side, '#52192c', { width: 8.7 }).satin(side, '#ed9e59', { width: 4.2 });
    }
    if (i === 0 || i === 4) {
      const edge = spine(i === 0 ? 0 : 1);
      outer.satin(edge, wine, { width: 9 }).satin(edge, i ? '#dc2232' : '#ff6545', { width: 5.5 });
    }
    if (i > 0 && i < 4) {
      const [x, y] = at(0.5, 0.69);
      star(outer, x, y, 7.3, ivory);
      bead(outer, x, y, 2.8, '#f8ba35');
      for (const dir of [-1, 1]) {
        const [a, b] = at(0.5 + dir * 0.16, 0.72);
        bead(outer, a, b, 2.2, ivory);
      }
    }

    function register([x, y]) {
      const v = y / rise;
      const k = abs(v) < 0.0001 ? 0 : x / (radius * sqrt(abs(v * (2 - v))));
      const u = clamp((k - left) / (right - left));
      const cut = sin(Math.PI * u) * (i === 0 || i === 4 ? 8 : 13) * v ** 5;
      return { x, v, depth: v * (1 - k * k), cut };
    }

    function registerLayers(w) {
      return w.paths().map(({ lines, color, thread }) => ({
        pins: lines.map((pair) => pair.map(register)),
        color,
        thread,
      }));
    }

    return {
      outer: registerLayers(outer),
      inner: registerLayers(inner),
      outline: p.map(register),
      pin: register(at(0, 1)),
      last: register(at(1, 1)),
    };
  }
  const gores = Array.from({ length: 5 }, (_, i) => sector(i));

  function fit(layers, projection) {
    const bent = new Pattern();
    for (const { pins, color, thread } of layers) {
      bent.lay(
        pins.map((pair) => pair.map(projection)),
        color,
        { thread },
      );
    }
    return bent;
  }

  function canopyOutline(project) {
    const path = new Path2D();
    for (const piece of gores) {
      piece.outline.map(project).forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
      path.closePath();
    }
    return path;
  }

  function underlay(g, path, width) {
    g.fillStyle = g.strokeStyle = wine;
    g.lineJoin = 'round';
    g.lineWidth = width;
    g.fill(path);
    g.stroke(path);
  }

  const ferrule = patch(
    ellipse(0, 0, 4.5, 5.5),
    cord,
    new Pattern(2).fill(ellipse(0, 0, 4.5, 5.5), wheat, grain(77)).run('M-2 -2 L-1 1', ivory, seam(4, 2.3)),
    1.5,
  );

  const tip = patch(
    'M-11 0 Q-10 -7 -4 -8 L-3 -17 Q0 -24 3 -17 L4 -8 Q10 -7 11 0Z',
    wine,
    new Pattern(2)
      .satin('M0 -17 L0 -5', wheat, { width: 6 })
      .satin('M-10 -2 Q0 -7 10 -2', '#ffab3a', { width: 8 })
      .run('M-6 -5 Q-3 -7 3 -6', ivory, seam(6, 2.2)),
    2,
  );

  function makeCanopy(g, bend) {
    const width = 1 + 0.123 * (1 - bend * bend);
    const depth = 23 - 5 * bend;
    const height = rise * bend;
    const project =
      (side) =>
      ({ x, v, depth: d, cut }) => [x * width, v * height + side * d * depth - cut * bend];
    const front = project(1),
      back = project(-1);
    g.save();
    g.shadowColor = '#090917b0';
    g.shadowBlur = 12 * Math.hypot(g.getTransform().a, g.getTransform().b);
    g.shadowOffsetY = g.shadowBlur * 0.55;
    const outside = canopyOutline(front);
    underlay(g, outside, 9);
    if (bend < 0.52) underlay(g, canopyOutline(back), 6);
    g.restore();

    if (bend < 0.52) {
      for (const piece of gores) sew(g, fit(piece.inner, back), -49, 0.33);
      for (const { pin } of gores.slice(1)) {
        const [x, y] = back(pin);
        place(g, x, y, 0, ferrule);
      }
    }
    underlay(g, outside, 3.2);
    for (const piece of gores) sew(g, fit(piece.outer, front), -49, 0.36);
    for (const pin of [...gores.map((piece) => piece.pin), gores[4].last]) {
      const [x, y] = front(pin);
      place(g, x, y + 2, 0, ferrule);
    }
    place(g, 0, 0, 0, tip);
  }

  const openCanopy = cutout(-253, -33, 506, 179, (ctx) => makeCanopy(ctx, 1));
  const turnedCanopy = cutout(-253, -143, 506, 187, (ctx) => makeCanopy(ctx, -1));

  function canopy(g, bend, skew) {
    const width = 1 + 0.123 * (1 - bend * bend);
    const resting = abs(bend) > 0.83;
    g.transform(resting ? width : 1, skew / radius, 0, resting ? abs(bend) : 1, 0, 0);
    if (resting) (bend > 0 ? openCanopy : turnedCanopy)(g);
    else makeCanopy(g, bend);
  }

  const shaft = patch(
    'M-4 -226 L4 -226 L4 30 L-4 30Z',
    midnight,
    new Pattern(2.25)
      .satin('M0 -226 L0 31', '#ae6940', { width: 9 })
      .run('M-1.5 -224 L-1.5 28', '#ffdf9a', seam(14, 2.6, 0.04))
      .satin('M0 -150 L0 -133', '#ffb12f', { width: 13 })
      .satin('M0 -152 L0 -148', wine, { width: 16 }),
    2.3,
  );
  const hookLine = 'M0 2 L0 30 C0 59 38 61 38 32';
  const hook = patch(
    'M-7 0 L-7 33 C-7 69 48 70 45 31 Q39 19 31 31 C31 49 7 49 7 30 L7 0Z',
    cord,
    new Pattern(2.3)
      .satin(hookLine, '#994124', { width: 16 })
      .satin(hookLine, '#ed8a23', { width: 12 })
      .run('M-2 13 L-2 30 C-2 56 34 61 36 32', wheat, seam(9, 2.8, 0.08))
      .satin('M38 29 L38 34', '#f8cf72', { width: 14 }),
    3,
  );

  function ear(rx, ry, distant) {
    const edge = ellipse(0, 0, rx, ry);
    const inside = ellipse(0, 1, rx - 9, ry - 9);
    const embroidery = new Pattern(2.2)
      .fill(edge, distant ? '#a45539' : '#cb6b34', grain(24, 25))
      .satin(edge, distant ? '#cb734b' : '#f0a251', rim(5))
      .fill(inside, distant ? '#cb695b' : '#fd987a', grain(66, 34))
      .satin(inside, distant ? '#823136' : '#a94438', rim(4.6));
    if (!distant) {
      embroidery
        .satin('M-12 17 Q-2 -5 16 8', '#c25248', { width: (t) => 2 + 11 * t })
        .run('M-23 -2 Q-19 -24 1 -23', '#ffcc94', seam(7, 2.7));
    }
    return patch(edge, '#442134', embroidery);
  }
  const nearEar = ear(35, 37, false),
    farEar = ear(24, 28, true);
  const brow = new Pattern(2).satin('M-7 1 Q-2 -5 8 1', '#53272a', { width: 3.3 });
  const eyeShape = ellipse(0, 0, 8.5, 11, -5);
  const eye = patch(
    eyeShape,
    midnight,
    new Pattern(2)
      .fill(eyeShape, '#07152a', grain(-57))
      .satin(eyeShape, '#101226', rim(3.5))
      .fill(ellipse(2, -4, 3.4), '#fffae9', grain(-30))
      .run('M-3 4 L-2 6', '#94b4d1', seam(3, 1.8)),
    1,
    0.17,
  );
  const squint = new Pattern(2.1).satin('M18 -59 Q24 -55 32 -55 Q23 -53 18 -49', '#321e26', { width: 3.7 });
  const noseEdge = 'M-10 -1 C-11 -9 4 -11 10 -6 C14 0 7 9 1 9 Q-4 8 -10 -1Z';
  const nose = patch(
    noseEdge,
    midnight,
    new Pattern(1.95)
      .fill(noseEdge, '#291830', grain(-55))
      .satin(noseEdge, '#28152b', rim(3.5))
      .run('M-5 -3 Q-4 -5 1 -5', '#ffcec0', seam(4, 2.6, 0.05)),
    1.5,
    0.24,
  );
  const faceShape = 'M-45 -10 C-68 -44 -50 -88 -14 -95 C28 -104 25 -62 79 -52 Q84 -24 44 -8 C18 7 -24 9 -45 -10Z';
  const muzzle = 'M-35 -17 Q-16 -33 27 -32 Q55 -31 76 -51 Q76 -16 30 -5 Q-11 8 -35 -17Z';
  const face = patch(
    faceShape,
    cord,
    new Pattern(2.25)
      .fill(faceShape, '#c76b30', grain(29))
      .fill('M-30 -75 Q-12 -110 11 -86 Q19 -79 28 -74 Q8 -76 -5 -61Z', '#e59343', grain(48))
      .satin(faceShape, '#f4a550', rim(5.6))
      .fill(muzzle, cream, grain(-18, 24))
      .satin('M-33 -16 Q4 9 47 -11 Q74 -25 76 -43', ivory, { width: 5 })
      .fill(ellipse(-2, -32, 14.4, 9.1, -13), '#f9855c', grain(-41))
      .satin(ellipse(-2, -32, 14.4, 9.1, -13), '#ea7151', rim(2.7))
      .run('M-10 -32 L-7 -34', '#ffd196', seam(4, 2.4))
      .run('M-3 -34 L0 -36', '#ffd196', seam(4, 2.4))
      .run('M12 -78 L19 -74', wheat, seam(8, 2.3))
      .run('M5 -76 L10 -72', wheat, seam(8, 2.1)),
    4,
  );

  const whiskers = new Pattern(1.9)
    .run('M52 -40 Q76 -48 98 -43', ivory, seam(19, 1.65, 0.06))
    .run('M50 -36 Q75 -38 94 -29', ivory, seam(19, 1.65, 0.06))
    .run('M48 -32 Q68 -28 80 -17', ivory, seam(17, 1.6, 0.08));
  const effort = new Pattern(2).satin('M34 -19 Q43 -24 52 -21', '#612527', { width: 3.5 });
  const smile = new Pattern(2).satin('M34 -24 Q42 -16 53 -24', '#692b2b', { width: 3.2 });
  const gasp = new Pattern(1.75)
    .fill(ellipse(43, -22, 5.2, 5.9), '#572030', grain(-10))
    .satin(ellipse(43, -22, 5.2, 5.9), '#622529', rim(2.6));

  function head(g, f, surprise, squinting, flap) {
    place(g, 2, -89, 9 - 6 * surprise, farEar);
    face(g);
    place(g, -39, -73, -26 - flap, nearEar);
    place(g, 24, -70 - 5 * surprise + 4 * squinting, squinting * 28, (ctx) => sew(ctx, brow));
    const blink = max(arch(f, 13, 15, 16, 18), arch(f, 122, 124, 125, 127));
    const open = 1 - max(blink, squinting);
    if (open > 0.22) place(g, 25, -55, -6, eye, 1 + 0.11 * surprise, open * (1 + 0.13 * surprise));
    else sew(g, squint);
    if (surprise > 0.38) sew(g, gasp, -42, 0.22);
    else sew(g, squinting > 0.6 ? effort : smile, -42, 0.25);
    sew(g, whiskers);
    place(g, 78, -51, -9, nose);
  }

  const coatEdge = 'M-76 1 C-44 -35 -59 -91 -12 -99 C33 -105 35 -56 51 -3 Q3 14 -76 1Z';
  const lapel = 'M19 -81 Q30 -75 36 -49 L50 -5 L25 1 Q29 -48 19 -81Z';
  const pocket = 'M-42 -40 L-8 -36 Q-11 -8 -31 -14 Q-47 -18 -42 -40Z';
  const coatStitches = new Pattern(2.25)
    .fill(coatEdge, lemon, grain(-38))
    .fill(lapel, '#ef8a19', grain(26))
    .satin('M21 -76 Q32 -41 28 2', '#ac4416', { width: 3.6 })
    .satin(coatEdge, amber, rim(7))
    .run('M-67 -3 Q-32 6 42 -6', ivory, seam(8, 2.5))
    .satin('M-71 -1 C-45 -32 -55 -66 -32 -86', '#ffe371', { width: 4.4 })
    .fill(pocket, '#ef9019', grain(24))
    .satin(pocket, '#bd6016', rim(3.7))
    .satin('M-43 -39 L-7 -35', wheat, { width: 6 });
  bead(coatStitches, 37, -16, 4.2, '#6e3b24');
  bead(coatStitches, 33, -39, 4.2, '#6e3b24');
  star(coatStitches, -27, -26, 5.1, ivory);
  const coat = patch(coatEdge, cord, coatStitches, 4.3);

  const sleeveEdge = 'M-7 -18 Q-18 -4 -8 13 Q35 29 80 14 L80 -19 Q30 -9 -7 -18Z';
  const cuff = 'M68 -20 L87 -23 L90 18 L71 20Z';
  const sleeve = patch(
    sleeveEdge,
    cord,
    new Pattern(2.15)
      .fill(sleeveEdge, '#ffc332', grain(48))
      .satin(sleeveEdge, '#d4701f', rim(5.5))
      .run('M-5 -13 Q30 -6 64 -14', '#fff19d', seam(10, 2.9))
      .fill(cuff, '#efa425', grain(5))
      .satin(cuff, '#a94c1d', rim(4.3))
      .satin('M84 -19 L87 15', '#ffe283', { width: 5 }),
    3.5,
  );
  const pawEdge = 'M-22 -12 Q-19 -21 -8 -20 Q0 -24 6 -18 Q16 -15 12 -6 Q18 1 12 7 Q11 15 3 16 L-19 13Z';
  const paw = patch(
    pawEdge,
    cord,
    new Pattern(2.1)
      .fill(pawEdge, '#e28a49', grain(10, 23))
      .satin(pawEdge, '#833626', rim(4))
      .satin('M-15 -12 Q-9 -16 5 -14', cream, { width: 7 })
      .satin('M0 -6 Q7 -7 13 -5', '#a13d2b', { width: 2.9 })
      .satin('M0 4 Q6 2 13 6', '#a13d2b', { width: 2.9 })
      .run('M-4 -2 L4 -2', '#ffc479', seam(9, 2.9))
      .run('M-5 8 L3 8', '#ffc479', seam(8, 2.7)),
    2.5,
  );

  const bootShape = 'M-17 -42 L14 -42 L14 -24 C35 -25 46 -17 43 -4 Q30 4 -18 -1Z';
  const boots = [0, 1].map((near) =>
    patch(
      bootShape,
      midnight,
      new Pattern(2.2)
        .fill(bootShape, near ? '#19757a' : '#115565', grain(-29, 23))
        .satin(bootShape, '#0b3848', rim(6))
        .satin('M-18 -3 Q21 1 42 -6', near ? '#40b4a8' : '#22818b', { width: 5.3 })
        .satin('M-20 -42 L17 -42', near ? mint : teal, { width: 8.2 })
        .run('M17 -20 Q31 -21 36 -15', '#bde7b4', seam(8, 2.5)),
      3.2,
    ),
  );
  const scarfKnot = 'M-43 -98 Q-14 -87 23 -98 Q39 -91 31 -74 Q-5 -67 -43 -79 Q-52 -90 -43 -98Z';
  const collar = patch(
    scarfKnot,
    midnight,
    new Pattern(2)
      .fill(scarfKnot, teal, grain(58, 21))
      .satin(scarfKnot, moss, rim(5.6))
      .run('M-41 -92 Q-1 -81 24 -93', mint, seam(8, 2.6))
      .run('M-40 -86 Q-2 -74 26 -86', ivory, seam(9, 2.2)),
    3,
  );

  // Keep the same number of piercings as a strip stretches in the wind.
  function pitch(path, intervals) {
    let length = 0;
    for (let j = 1; j < path.length; j++) {
      const [x, y] = path[j],
        [a, b] = path[j - 1];
      length += Math.hypot(x - a, y - b);
    }
    return length / intervals;
  }

  function scarf(g, f, gale) {
    const line = range(65, (t) => {
      const x = -31 - (106 + 47 * gale) * t;
      const y = -87 + t * (26 - 65 * gale) + t * (9 + 7 * gale) * sin(10 * t - (4 * cycle * f) / 144 - 1.4 * gale);
      return [x, y];
    });
    const gauge = pitch(line, 64);
    const bars = crossbars(line, { width: (t) => 22 + 9 * t, pitch: gauge });
    const stitches = new Pattern(gauge);
    const side = (k) => bars.map((pair) => pair[k]);
    const ribbon = [...side(0), ...side(1).reverse()];
    pad(g, ribbon, midnight, { height: 3, shadow: 6 });
    stitches.lay(bars, teal).satin(side(0), mint, { width: 4 }).satin(side(1), moss, { width: 5 });
    for (const i of [6, 11]) stitches.lay(bars.slice(-i, -i + 3), i < 8 ? ivory : mint);
    const [a, b] = bars.at(-1);
    for (const t of [0.08, 0.33, 0.59, 0.84]) {
      const x = blend(a[0], b[0], t),
        y = blend(a[1], b[1], t);
      stitches.run(
        [
          [x, y],
          [x - 12, y + 4 - 5 * gale + 3 * sin(10 * t + (f * cycle) / 24)],
        ],
        mint,
        seam(13, 3.1),
      );
    }
    sew(g, stitches);
  }

  function tail(g, f, gale) {
    const swing = 13 * sin((f * cycle) / 72 + 2) - 29 * gale;
    const curl = contour(`M-45 -8 C-108 29 -178 41 -190 ${-4 + swing}
      C-204 ${-59 + swing} -124 ${-39 + swing} -153 ${-6 + swing}`);
    const w = new Pattern(pitch(curl, 117))
      .satin(curl, '#603043', { width: (t) => 16 - 9 * t })
      .satin(curl, '#dc7754', { width: (t) => 12 - 8 * t })
      .run(curl, '#ffbf8d', seam(pitch(curl, 39), 2.3));
    sew(g, w);
  }

  // The wrist anchors both the shaft and the paw. Stretch the sleeve to meet it.
  const poses = [
    // frame, hips x/y, head angle, wrist x/y, pole angle, dome rise, gust skew
    [0, 432, 411, -2, 546, 316, -8, 1, 0],
    [10, 435, 408, -5, 548, 313, -7, 1, 1],
    [21, 431, 412, -2, 545, 318, -8, 1, 0],
    [28, 440, 413, -9, 561, 316, 4, 1, -5],
    [33, 432, 417, -1, 547, 327, -7, 0.93, -13],
    [37, 416, 408, 7, 530, 332, -17, 0.55, -29],
    [40, 405, 401, 8, 514, 348, -14, 0.06, -27],
    [43, 396, 405, 4, 505, 366, -9, -0.61, -11],
    [47, 395, 416, -3, 502, 387, -6, -1.07, 0],
    [52, 404, 422, -16, 515, 372, -3, -0.94, 1],
    [59, 410, 420, -26, 519, 376, -4, -1, 0],
    [68, 419, 415, -29, 530, 373, 3, -1, 2],
    [74, 423, 410, -26, 537, 379, 4, -1, 1],
    [80, 433, 404, -18, 548, 367, 0, -0.94, -2],
    [85, 422, 421, 1, 536, 395, -8, -0.86, 7],
    [89, 412, 433, 11, 520, 413, -14, -0.49, 19],
    [91, 410, 436, 15, 514, 420, -16, 0.01, 20],
    [95, 411, 429, 9, 517, 376, -13, 1.08, 7],
    [99, 423, 408, 2, 534, 318, -5, 1, -5],
    [104, 435, 395, -10, 554, 286, 3, 0.93, 1],
    [110, 439, 410, -12, 560, 308, -2, 1, 1],
    [116, 433, 415, -7, 551, 326, -10, 1, -3],
    [126, 429, 409, 0, 540, 311, -10, 1, 0],
    [136, 432, 412, -2, 546, 317, -8, 1, 0],
    [144, 432, 411, -2, 546, 316, -8, 1, 0],
  ];

  function actor(g, f, gale) {
    const [x, y, angle, gripX, gripY, tilt, bend, skew] = interpolate(f, poses);
    const wristX = gripX + 13 + 19 * arch(f, 28, 38, 47, 57) + 31 * arch(f, 78, 89, 95, 100);
    const wristY = gripY - 20 * (pulse(f, 36, 29) + pulse(f, 107, 116));
    const squinting = max(arch(f, 30, 33, 45, 49), arch(f, 81, 85, 99, 102));
    const surprise = arch(f, 42, 50, 75, 81);
    const flap = 5 * sin((cycle * f) / 72) + 16 * gale;
    const foot = (dx, lift, n, shift) => {
      const px = 432 + dx + shift,
        py = 469 - lift;
      const thigh = [
        [x + dx, y - 10],
        [px, py - 32],
      ];
      sew(g, new Pattern(2.2).satin(thigh, cord, { width: 22 }).satin(thigh, amber, { width: 17 }));
      place(g, px, py, lift * 0.64, boots[n]);
    };
    place(g, x, y, 0, (ctx) => tail(ctx, f, gale));
    foot(20, 15 * arch(f, 37, 43, 45, 52), 0, -12 * arch(f, 40, 51, 93, 107));
    foot(-46, 11 * arch(f, 95, 102, 105, 111), 1, -25 * arch(f, 34, 42, 96, 105));
    place(g, x, y, 0, coat);
    place(g, x, y, 0, (ctx) => scarf(ctx, f, gale));
    place(g, x + 2, y - 96, angle, (ctx) => head(ctx, f, surprise, squinting, flap));
    place(g, x, y, 0, collar);

    place(g, wristX, wristY, tilt, (ctx) => {
      shaft(ctx);
      hook(ctx);
    });
    const dx = wristX - 16 - (x + 9),
      dy = wristY - (y - 55);
    place(g, x + 9, y - 55, Math.atan2(dy, dx) / radians, sleeve, Math.hypot(dx, dy) / 86);
    place(g, wristX, wristY, tilt, paw);
    place(g, wristX, wristY, tilt, (ctx) => place(ctx, 0, -226, 0, (c) => canopy(c, bend, skew)));
  }

  const puddle = cutout(76, 423, 813, 97, (g) => {
    const ripple =
      'M247 474 Q257 461 349 462 Q310 453 391 453 Q455 448 507 453 Q624 453 616 463 Q722 464 721 474 Q705 483 617 481 Q642 489 565 490 Q494 495 438 489 C394 500 299 493 334 484 Q241 484 247 474Z';
    const embroidery = new Pattern(2.2)
      .fill(ripple, '#1a5964', grain(-1, 47))
      .run(ripple, '#3d959a', seam(15, 2.6, 0.11))
      .run('M282 475 Q312 479 357 476', '#93ccb4', seam(10, 2.4))
      .run('M370 482 Q438 485 487 479', '#50b5ac', seam(16, 2.7))
      .run('M504 475 Q548 471 590 474', '#79c7c1', seam(14, 2.4))
      .run('M602 468 Q654 466 687 471', '#7ac5bc', seam(12, 2.6))
      .run('M524 484 L598 482', '#50959f', seam(12, 2))
      .run('M102 464 Q149 461 254 463', '#348989', seam(16, 3))
      .run('M704 470 Q796 465 852 471', '#318082', seam(19, 3));
    sew(g, embroidery, -44, 0.23);
  });

  function daisyPetals() {
    const w = new Pattern(1.9);
    for (let i = 0; i < 8; i++) {
      const a = (i * cycle) / 8;
      const radial = (r) => [cos(a) * r, sin(a) * r];
      w.satin([radial(4), radial(i % 2 ? 14 : 16)], '#f6dfa5', { width: (t) => 4 + 3 * sin(Math.PI * t) });
    }
    bead(w, 0, 0, 6.1, '#f39b1f');
    return cutout(-26, -26, 52, 52, (g) => sew(g, w));
  }
  const daisy = daisyPetals();

  const leafEdge = 'M0 0 C8 -12 25 -12 36 0 C19 2 12 13 0 0Z';
  function leaf(top, underside, midrib) {
    return patch(
      leafEdge,
      midnight,
      new Pattern(2.1)
        .fill(leafEdge, top, grain(40))
        .fill('M0 0 Q15 -4 36 0 C19 2 12 13 0 0Z', underside, grain(-38))
        .run('M-5 0 Q13 -4 34 0', midrib, seam(10, 1.9, 0.08)),
      1.35,
      0.33,
    );
  }
  const green = leaf('#5fc598', '#138580', '#eece7e');
  const darker = leaf('#268b7d', '#136d67', '#6ec7a4');
  const gold = leaf('#ffbd37', '#dc6c1a', '#fff19a');
  const copper = leaf('#f7712c', '#bf302a', '#ffd385');

  function flowers(g, f, gale) {
    for (const [x, y, length, slope, size] of [
      [176, 461, 87, 10, 1.15],
      [765, 467, 87, -8, 1.14],
      [811, 467, 62, 17, 0.83],
    ]) {
      const breeze = gale * (33 + 4 * sin((5 * cycle * f) / 144 + x));
      const tilt = slope - breeze + 3 * sin((cycle * f) / 72 + x);
      place(g, x, y, tilt, (ctx) => {
        const stem = [
          [0, 0],
          [-3, -length * 0.43],
          [0, -length],
        ];
        const stitches = new Pattern(2.4)
          .satin(stem, '#28927d', { width: 5.5 })
          .run(stem, '#90cf97', seam(11, 1.85));
        sew(ctx, stitches);
        place(ctx, -2, -length * 0.23, -32 + breeze * 0.23, green, size, size);
        place(ctx, -2, -length * 0.49, -137 + breeze * 0.19, green, size * 0.9, size);
        place(ctx, 0, -length, -10 - breeze * 0.45, daisy, size, size);
      });
    }
    for (const [x, y, angle, s] of [
      [174, 460, -163, 1.3],
      [174, 461, -125, 1.05],
      [184, 461, -23, 1.24],
      [762, 468, -154, 1],
      [780, 467, -81, 0.94],
      [815, 466, -33, 0.92],
    ]) {
      place(g, x, y, angle - 14 * gale, darker, s, 0.95);
    }
  }

  const breezes = [
    ['M947 222 C848 191 806 316 716 290 C636 268 697 178 746 217 C775 242 747 270 723 253', 22, 45, 80, 3.8],
    ['M958 245 C893 230 813 340 740 309 C640 275 638 364 679 363 C715 362 706 319 680 333', 27, 51, 86, 2.6],
    ['M945 181 C904 160 859 190 837 201', 29, 42, 66, 2.2],
    ['M353 185 C288 251 121 211 152 130 C177 68 273 129 216 160 Q187 172 190 141', 31, 52, 80, 3.6],
    ['M318 217 C219 285 77 156 36 255', 36, 47, 71, 2.5],
    ['M300 243 C235 289 117 252 126 304 C133 341 185 309 159 292', 39, 56, 83, 2.7],
  ].map(([path, start, crest, end, width]) => {
    const w = new Pattern(2.1);
    w.run(path, '#86d5ce', { ...seam(11, width, 0.2), when: [start, crest] });
    return { w, start, crest, end };
  });

  function wind(g, f) {
    for (const { w, start, crest, end } of breezes) {
      if (f < start || f >= end) continue;
      g.save();
      g.globalAlpha = 0.77 * pulse(f, end, crest + 6);
      g.translate((crest - f) * 1.3, 4 * sin((f * cycle) / 48));
      w.paint(g, { progress: f, loft: 1.1, shine: 0.6 });
      g.restore();
    }
    const flights = [
      [gold, 18, 72, 218, 102, 0, 1.15],
      [copper, 24, 67, 203, 78, 1.6, 1.02],
      [gold, 38, 97, 345, 74, 0.2, 0.93],
      [copper, 44, 104, 101, 78, 4.3, 1.1],
      [gold, 51, 112, 287, 55, 3.3, 0.69],
    ];
    for (const [shape, a, b, level, arc, shift, size] of flights) {
      const t = (f - a) / (b - a);
      if (t <= 0 || t >= 1) continue;
      const phase = t * cycle * 1.5 + shift;
      const x = blend(1030, -68, t) + 32 * sin(phase);
      const y = level + arc * cos(phase) - 46 * t;
      place(g, x, y, 160 - 252 * t + 44 * cos(phase), shape, size, size * (1.03 + 0.38 * sin(phase * 1.7)));
    }
  }

  // The fallout moves a whole tile sideways over the loop. Its streaks
  // take the same tangent as the droplets themselves.
  const galeAt = (f) => arch(f, 21, 39, 58, 93);
  const windTravel = [0];
  for (let f = 1; f <= 144; f++) windTravel.push(windTravel.at(-1) + galeAt(f));
  const drift = 1024 / windTravel.at(-1);
  const fraction = (n) => n - Math.floor(n);
  const rain = Array.from({ length: 68 }, (_, j) => ({
    rate: (2 + (j % 3)) / 144,
    phase: fraction(1041 * sin(j * 53.5)),
    lane: fraction(1712 * cos(j * 71.6)),
    length: 11 + ((j * 13) % 11),
  }));

  function drizzle(g, frame, gale) {
    const drops = [[], [], []];
    rain.forEach(({ rate, phase, lane, length }, j) => {
      const t = fraction(frame * rate + phase),
        y = t * 504 - 30;
      const x = fraction(lane - (t * 148 + drift * windTravel[frame]) / 1024) * 1024 - 32;
      const intensity = max(clamp((abs(x - 485) - 154) / 148), pulse(y, 111, 27));
      if (intensity < 0.2) return;
      const run = length * intensity * (1 + gale * 0.82);
      const angle = Math.atan2(148 * rate + drift * gale, 504 * rate);
      drops[j % 3].push([
        [x, y],
        [x - sin(angle) * run, y + cos(angle) * run],
      ]);
    });
    const w = new Pattern(2);
    drops.forEach((pairs, i) => w.lay(pairs, ['#3c808c', '#45889a', '#7cbab2'][i], { thread: i === 1 ? 2.7 : 2 }));
    g.save();
    g.globalAlpha = 0.57;
    sew(g, w, -43, 0.26);
    g.restore();
  }

  const dropShape = 'M0 -10 Q10 4 0 6 Q-9 5 0 -10Z';
  const droplet = patch(
    dropShape,
    midnight,
    new Pattern(1.7).fill(dropShape, '#65bdbc', grain(67)).run('M0 -5 Q-3 -2 -2 1', '#dbf6da', seam(5, 1.9)),
    1.1,
  );

  function spray(g, f) {
    const splashes = [
      // frame, duration, origin, reach, loft, drift
      [37, 13, 788, 62, 87, 44, 9],
      [41, 15, 273, 206, 102, 85, -108],
      [50, 12, 498, 465, 50, 27, 2],
      [90, 12, 612, 469, 49, 37, 5],
      [93, 14, 297, 237, 98, 76, -41],
      [94, 14, 755, 188, 97, 71, 36],
      [108, 12, 410, 466, 53, 24, 1],
    ];
    for (const [start, length, x, y, reach, height, drift] of splashes) {
      if (f < start || f >= start + length) continue;
      const t = (f - start) / length;
      for (const k of [-1, -0.64, 0.55, 0.96]) {
        const distance = k * reach + drift;
        const lift = (1.26 - 0.61 * abs(k)) * height;
        const size = (0.94 - 0.23 * abs(k)) * sin(Math.PI * t) ** 0.49;
        if (size < 0.08) continue;
        const angle = Math.atan2(distance, 4 * lift * (1 - 2 * t)) / radians;
        place(g, x + distance * t, y - 4 * t * (1 - t) * lift, angle, droplet, size, size);
      }
      if (y > 440) {
        const ripple = ellipse(x, y + 3, 14 + 36 * t, 2 + 5 * t);
        g.save();
        g.globalAlpha = 1 - t;
        sew(g, new Pattern(2).run(ripple, '#a2e4ca', seam(8, 2.3)));
        g.restore();
      }
    }
  }

  const ground = cutout(0, 0, 960, 540, (g) => {
    cloth(g, 0, 0, 960, 540, '#133b47', 1.36, 0.73);
    const shade = g.createRadialGradient(453, 232, 94, 470, 245, 579);
    shade.addColorStop(0, '#37816c2b');
    shade.addColorStop(0.52, '#11495618');
    shade.addColorStop(1, '#04072085');
    g.fillStyle = shade;
    g.fillRect(0, 0, 960, 540);
    puddle(g);
  });

  globalThis.RezicsTransfer = {
    title: 'A Stitch in the Gale',
    frames: 144,
    hero: 59,
    events: [0, 25, 39, 47, 59, 80, 91, 104, 126],
    paint(g, frame) {
      g.save();
      density = max(1.75, Math.ceil(4 * Math.hypot(g.getTransform().a, g.getTransform().b)) / 4);
      const gale = galeAt(frame);
      ground(g);
      drizzle(g, frame, gale);
      wind(g, frame);
      flowers(g, frame, gale);
      place(g, 27, 0, 0, (ctx) => actor(ctx, frame, gale));
      spray(g, frame);
      g.restore();
    },
  };
})();

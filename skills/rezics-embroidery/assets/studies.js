// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const { Pattern, contour, ellipse, cloth, pad, crossbars } = globalThis.RezicsEmbroidery;
  const tau = 2 * Math.PI;
  const { sin, cos } = Math;
  const ink = '#18223b',
    deep = '#123758',
    wine = '#6e2842',
    cream = '#ffebbe';
  const gold = '#f5af3a',
    glow = '#ffdb74',
    coral = '#ee503d',
    apricot = '#ff9354';
  const mint = '#6ed4b9',
    teal = '#199c9b',
    lagoon = '#0f6b78',
    frost = '#d0efdc';
  const arc = (t, a, b) => {
    const q = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return q * q * (3 - 2 * q);
  };
  const place = (g, x, y, a, sx, sy, fn) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(sx, sy);
    fn();
    g.restore();
  };
  const position = (path, x, y, a, size = 1) =>
    contour(path).map(([u, v]) => [x + size * (cos(a) * u - sin(a) * v), y + size * (sin(a) * u + cos(a) * v)]);
  const mirror = (path, side) => contour(path).map(([x, y]) => [x * side, y]);
  const pair = (path) => [...contour(path), ...mirror(path, -1).slice(1, -1).reverse()];
  const star = (x, y, r) =>
    position(
      [
        [0, -1.4],
        [0.24, -0.28],
        [1, 0],
        [0.24, 0.28],
        [0, 1.4],
        [-0.24, 0.28],
        [-1, 0],
        [-0.24, -0.28],
      ],
      x,
      y,
      0,
      r,
    );

  function patternFor(build) {
    const variants = new Map();
    return (pitch, bad) => {
      if (variants.get(bad)?.pitch !== pitch) variants.set(bad, { pitch, value: build(pitch, bad) });
      return variants.get(bad).value;
    };
  }

  function forPlayback(g, p) {
    const size = g.canvas.width;
    return { ...p, cacheScale: size <= 1920 ? Math.max(1.75, size / 960) : 0 };
  }

  function ground(g, color, grain, texture) {
    cloth(g, 0, 0, 960, 540, color, grain, texture);
    const shade = g.createRadialGradient(410, 205, 30, 488, 248, 550);
    shade.addColorStop(0, '#fff6d412');
    shade.addColorStop(0.62, '#fff6d400');
    shade.addColorStop(1, '#110f2350');
    g.fillStyle = shade;
    g.fillRect(0, 0, 960, 540);
  }

  function strand(g, path, color) {
    g.save();
    const p = new Path2D(path);
    g.lineCap = 'round';
    g.translate(0, 2);
    g.strokeStyle = '#110f2380';
    g.lineWidth = 6;
    g.stroke(p);
    g.translate(0, -2);
    g.strokeStyle = color;
    g.lineWidth = 4.6;
    g.stroke(p);
    g.setLineDash([2.2, 3.4]);
    g.strokeStyle = '#fff5cf73';
    g.lineWidth = 2.2;
    g.stroke(p);
    g.restore();
  }

  const mothEdge = pair(`M0 -220 C57 -220 81 -178 103 -144
    C144 -168 220 -184 271 -184 C308 -184 355 -191 352 -153
    C349 -131 348 -119 337 -97 C339 -66 319 -50 305 -36
    C303 -10 267 1 248 10 Q239 32 202 35 Q186 48 172 52
    C196 73 207 112 181 144 C175 159 204 166 190 194
    C165 239 111 198 105 161 C86 160 62 150 50 136
    C36 149 30 180 0 180`);

  const makeMoth = patternFor((pitch, bad) => {
    const w = new Pattern(pitch);
    w.satin(mothEdge, cream, { width: 19, closed: true, when: [0, 18] });
    const trim = crossbars(mothEdge, { width: 30, pitch: 3.2, closed: true }).map((line) => line[1]);
    w.run(trim, gold, { length: 10, gap: 0.24, closed: true, when: [2, 20] });
    for (const side of [-1, 1]) {
      const fill = (path, color, angle, a, b) =>
        w.fill(mirror(path, side), color, { angle: bad ? 89 : angle * side, span: bad ? 400 : 36, when: [a, b] });
      const band = (path, color, width, a, b, closed = false) =>
        w.satin(mirror(path, side), color, { width, when: [a, b], closed });
      fill(
        `M33 -1 C79 -1 156 20 170 78 C179 113 154 125 151 148
        C150 165 165 171 166 178 Q139 183 130 133 Q102 145 89 120
        C46 119 30 69 33 -1Z`,
        '#b33550',
        38,
        12,
        28,
      );
      fill('M42 6 Q133 14 160 65 Q108 138 69 92 Q46 75 42 6Z', coral, 69, 26, 37);
      fill('M47 12 Q96 18 124 49 Q97 46 62 71Z', apricot, 14, 33, 38);
      band('M159 86 Q120 139 161 177', gold, (t) => 4 + 11 * sin(t * Math.PI), 42, 48);
      band('M46 46 Q66 116 116 123', gold, 7, 39, 46);
      fill(ellipse(109, 61, 32, 30), ink, -40, 46, 53);
      band(ellipse(109, 61, 31, 30), glow, 7, 53, 57, true);
      fill(ellipse(111, 62, 18, 17), teal, 72, 55, 60);
      fill(ellipse(105, 56, 7), frost, 0, 61, 64);
      for (const [x, y] of [
        [69, 76],
        [81, 90],
        [97, 99],
      ])
        fill(ellipse(x, y, 4.5), cream, 90, 46, 51);
      fill(
        `M34 -65 C95 -121 165 -159 295 -154 Q322 -154 323 -140
        C303 -105 302 -84 273 -70 Q278 -45 231 -27 Q218 -5 190 -1
        Q166 22 129 20 C91 20 56 -4 34 -32Z`,
        lagoon,
        -34,
        18,
        35,
      );
      fill('M36 -59 Q175 -159 305 -149 Q265 -88 222 -72 Q154 -38 56 -35Z', teal, -9, 29, 42);
      fill('M60 -31 Q201 -42 269 -71 Q183 42 60 -31Z', '#1084a1', -61, 36, 46);
      fill('M47 -67 Q168 -151 295 -150 Q275 -125 217 -112 Q149 -105 47 -67Z', mint, -58, 41, 48);
      fill(ellipse(272, -131, 29, 13, -22), coral, -28, 48, 53);
      fill(ellipse(276, -132, 14, 5, -25), glow, 68, 53, 55);
      for (const edge of [
        'M52 -51 Q136 -91 254 -107',
        'M45 -39 Q166 -39 225 -73',
        'M246 -109 Q231 -91 219 -73',
        'M184 -48 Q203 -49 224 -34',
      ]) {
        w.run(mirror(edge, side), deep, { length: 14, gap: 0.04, thread: 3.8, when: [46, 52] });
      }
      band('M34 -65 C106 -128 195 -164 310 -155', frost, 7, 52, 57);
      band('M53 -13 Q110 36 184 5', mint, 5, 52, 57);
      for (const [x, y, s, deg] of [
        [295, -84, 14, -46],
        [269, -50, 14, -42],
        [243, -21, 13, -31],
        [209, 3, 12, -28],
        [176, 21, 9, -22],
        [147, 31, 6, -15],
      ])
        fill(ellipse(x, y, s, 6, deg), cream, deg + 90, 58, 65);
      fill(ellipse(158, -77, 53, 41, -19), ink, 56, 56, 64);
      band(ellipse(158, -77, 52, 40, -19), glow, 8, 62, 70, true);
      fill(ellipse(158, -78, 36, 30, -19), coral, -17, 68, 72);
      fill(ellipse(160, -76, 25, 23, -19), ink, 63, 72, 76);
      fill(star(158, -76, 15), frost, 12, 76, 81);
      fill(ellipse(175, -87, 4), glow, 10, 80, 82);
      for (const [x, y] of [
        [214, -119],
        [223, -126],
        [233, -134],
        [82, -42],
        [94, -33],
      ])
        fill(ellipse(x, y, 4), frost, 70, 68, 77);
      band('M12 -84 Q35 -139 83 -129', gold, 6, 79, 87);
      for (let k = 0; k < 7; k++) {
        const x = 26 + 7 * k,
          y = -104 - 26 * sin(k * 0.235);
        w.lay(
          [
            mirror(
              [
                [x, y],
                [x - 4 + k, y - 14],
              ],
              side,
            ),
          ],
          glow,
          { thread: 4, when: [81 + k, 82 + k] },
        );
      }
      fill(ellipse(84, -129, 5), cream, -36, 87, 90);
      fill(star(56, -161, 9), cream, 5, 90, 94);
      fill(star(46, 107, 9), gold, 5, 90, 94);
    }
    w.fill(pair('M0 -23 Q33 -28 24 66 Q18 125 0 147'), lagoon, { angle: 77, when: [67, 74] });
    for (let j = 0; j < 7; j++) {
      const y = 18 + j * 19,
        h = 22 - j * 2.6;
      w.satin(`M${-h} ${y} Q0 ${y + 14} ${h} ${y}`, j % 2 ? glow : gold, {
        width: 12 - j * 0.8,
        when: [74 + j, 75 + j],
      });
    }
    w.fill(ellipse(0, -77, 23, 24), gold, { angle: -44, when: [80, 85] });
    for (const x of [-17, 17]) {
      w.fill(ellipse(x, -80, 9, 11), ink, { angle: 90, when: [85, 87] });
      w.fill(ellipse(x - 2, -83, 3.9), frost, { when: [87, 88] });
    }
    const thorax = pair('M0 -65 Q35 -65 29 -26 C26 -8 16 6 0 14');
    w.fill(thorax, coral, { angle: -30, when: [82, 89] });
    w.satin(thorax, gold, { width: 8, closed: true, when: [87, 93] });
    w.fill(star(0, -31, 18), cream, { when: [91, 95] });
    w.fill('M-27 -182 C-21 -148 21 -148 27 -182 C37 -152 19 -135 0 -135 C-19 -135 -37 -152 -27 -182Z', glow, {
      angle: 9,
      when: [90, 99],
    });
    w.fill(star(0, -184, 10), cream, { when: [99, 102] });
    return w;
  });

  function moth(g, frame, p, bad) {
    p = forPlayback(g, p);
    const a = (tau * frame) / 168;
    const progress = 103 * (arc(frame, 0, 110) - arc(frame, 125, 168));
    ground(g, '#243954', 1.15, 0.99);
    strand(g, 'M-50 160 C95 184 3 404 111 419 C169 427 162 370 135 371 C75 376 105 484 200 571', coral);
    place(g, 853, 386, -0.71, 1, 1, () => {
      const gradient = g.createLinearGradient(0, -2.7, 0, 2.7);
      gradient.addColorStop(0, '#687b8a');
      gradient.addColorStop(0.4, '#fffde9');
      gradient.addColorStop(1, '#6a7283');
      g.fillStyle = gradient;
      g.fill(new Path2D('M-168 0 Q-102 -3 -12 -3 L-12 3 Q-102 3 -168 0Z'));
      g.strokeStyle = '#d1dce1';
      g.lineWidth = 2.2;
      g.beginPath();
      g.ellipse(-1, 0, 13, 4, 0, 0, tau);
      g.stroke();
    });
    strand(g, 'M1040 474 C847 489 848 309 883 287 C942 248 955 381 855 386 Q862 446 824 460', gold);
    place(g, 480, 270, -0.07 * cos(a), 1.06, 1.06, () => {
      pad(g, mothEdge, ink, { height: 8, shadow: 14 });
      makeMoth(p.pitch, bad).paint(g, { ...p, progress });
    });
  }

  const fishEdge = contour(`M-151 -25 Q-111 -55 -45 -73 Q-45 -129 13 -124
    Q64 -123 96 -74 C171 -72 228 -34 245 -10 Q259 9 236 22
    C192 52 143 74 84 79 Q50 131 -4 128 Q-31 124 -44 74
    Q-110 56 -151 28 Q-209 88 -296 104 Q-317 100 -296 70
    Q-257 26 -254 0 Q-257 -26 -300 -70 Q-321 -100 -284 -95
    Q-201 -84 -151 -25Z`);

  const makeFish = patternFor((pitch, bad) => {
    const w = new Pattern(pitch);
    const fill = (path, color, angle) => w.fill(path, color, { angle });
    const stroke = (path, color, thread = 3.5) => w.run(path, color, { length: 12, thread, gap: 0.055 });
    fill('M-133 0 Q-196 -48 -275 -74 Q-239 -24 -238 0 Q-243 34 -275 80 Q-207 59 -133 0Z', coral, 7);
    for (const s of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const x = -262 + 10 * j,
          y = s * (57 - 13 * j);
        stroke(`M-156 0 Q-210 ${y * 0.42} ${x} ${y}`, j % 2 ? wine : cream, 4.2);
      }
      w.satin(`M-150 0 Q-217 ${s * 51} -274 ${s * 76}`, gold, { width: 6 });
    }
    fill('M-34 -42 Q-26 -121 12 -108 Q48 -101 81 -51Z', coral, 59);
    fill('M-31 57 Q-17 116 12 110 Q46 104 73 62Z', apricot, -50);
    for (let i = -2; i <= 2; i++) {
      stroke(`M${17 + i * 13} -53 L${4 + i * 10} ${-99 + 3 * i * i}`, gold);
      stroke(`M${20 + i * 13} 64 L${5 + i * 9} ${101 - 3 * i * i}`, wine);
    }
    const flank = `M-167 0 C-73 -77 75 -77 155 -50
      Q200 -36 232 0 Q186 42 117 55 C37 76 -92 57 -167 0Z`;
    fill(flank, cream, -14);
    fill('M-160 0 Q-50 -69 78 -59 Q16 22 -65 26 Q-124 21 -160 0Z', coral, -29);
    fill('M-151 -4 Q-60 -71 81 -58 Q31 -30 -22 -29 Q-84 -28 -151 -4Z', apricot, 30);
    fill('M80 -58 Q173 -58 223 -5 Q177 31 122 12 Q80 6 80 -58Z', coral, 41);
    for (let col = 0; col < 6; col++) {
      const x = -100 + col * 31;
      for (let row = -1; row <= 1; row++) {
        if ((col < 2 && row !== 0) || (col > 3 && row === 1)) continue;
        const y = row * 20 - 6 - (col % 2) * 9;
        w.run(`M${x + 12} ${y - 10} Q${x - 13} ${y} ${x + 12} ${y + 10}`, row < 0 ? glow : wine, {
          thread: 3.5,
          length: 5,
          gap: 0.03,
        });
      }
    }
    w.satin('M-146 9 Q-44 64 64 51', apricot, { width: 7 });
    w.satin('M117 -45 Q79 -4 127 35', wine, { width: 8 });
    fill('M99 3 Q52 -11 15 34 Q-1 63 38 54 Q81 46 99 3Z', wine, 56);
    fill('M90 8 Q53 7 23 41 Q60 44 90 8Z', apricot, -31);
    stroke('M87 10 Q56 19 35 39', glow, 4);
    fill(ellipse(163, -17, 25), gold, 45);
    fill(ellipse(163, -17, 18), ink, -32);
    fill(ellipse(169, -23, 6.4), frost, 70);
    for (const [x, y] of [
      [139, 5],
      [155, 12],
      [172, 10],
    ])
      fill(ellipse(x, y, 4), wine, 0);
    stroke('M206 2 Q218 -2 228 1', wine, 4);
    if (bad) {
      w.run(fishEdge, cream, { closed: true, length: 33, gap: 0.44, thread: 4 });
    } else {
      w.satin(fishEdge, cream, { closed: true, width: 18 });
      w.run(
        crossbars(fishEdge, { closed: true, width: 24 }).map((line) => line[1]),
        glow,
        { closed: true, thread: 2.9, length: 9 },
      );
    }
    return w;
  });

  function waterline(y, rise) {
    const points = [];
    for (let i = -1; i < 6; i++) {
      const x = i * 208;
      points.push(
        ...contour(`M${x} ${y} C${x + 78} ${y + 20} ${x + 80} ${y - rise} ${x + 155} ${y - rise}
        Q${x + 129} ${y - 6} ${x + 208} ${y}`),
      );
    }
    return points;
  }

  const sea = patternFor((pitch) => {
    const sun = new Pattern(pitch);
    const disc = ellipse(745, 134, 92);
    sun.fill(disc, '#e66436', { angle: -46, span: 48 }).satin(disc, gold, { width: 10, closed: true });
    for (const [x, y, size] of [
      [86, 95, 117],
      [163, 75, 80],
      [756, 157, 112],
      [698, 176, 93],
    ]) {
      sun.satin(
        [
          [x, y],
          [x + size, y],
        ],
        cream,
        { width: 9 },
      );
    }
    const waves = [waterline(370, 50), waterline(426, 75), waterline(490, 52)].map((edge, j) => {
      const crest = new Pattern(pitch);
      const color = [mint, teal, deep][j];
      crest.satin(edge, [cream, frost, mint][j], { width: [11, 17, 13][j] });
      for (let k = 0; k < 3; k++) {
        crest.run(
          edge.map(([x, y]) => [x, y + 20 + 14 * k]),
          k ? [teal, lagoon, '#23607d'][j] : [lagoon, deep, teal][j],
          { length: 19, thread: k ? 3 : 5 },
        );
      }
      if (j === 1)
        for (let i = -1; i < 6; i++) {
          const x = i * 208 + 154;
          for (const [dx, dy, r] of [
            [0, -16, 5],
            [20, -24, 6],
            [41, -13, 3.7],
          ])
            crest.fill(ellipse(x + dx, 351 + dy, r, r * 1.6, 39), cream, { angle: 53 });
        }
      return { color, crest, shape: [...edge, [1300, 620], [-225, 620]] };
    });
    return { sun, waves };
  });

  function fish(g, frame, p, bad) {
    p = forPlayback(g, p);
    const a = (tau * frame) / 120;
    const { sun, waves } = sea(p.pitch, false);
    ground(g, '#eab660', 1, 0.31);
    sun.paint(g, p);
    const roll = (j) =>
      place(g, (j % 2 ? 1 : -1) * (frame / 120) * 208, 5 * sin(a + j), 0, 1, 1, () => {
        const { shape, color, crest } = waves[j];
        pad(g, shape, color, { height: 3 });
        crest.paint(g, p);
      });
    roll(0);
    place(g, 489 + 84 * sin(a - 2.7), 288 + 82 * cos(a), -0.17 + 0.35 * sin(a + 0.8), 1, 1, () => {
      pad(g, fishEdge, ink, { height: 7, shadow: 14 });
      makeFish(p.pitch, bad).paint(g, p);
    });
    roll(1);
    roll(2);
  }

  const moss = '#548452',
    pine = '#18564f',
    pistachio = '#bbcc65';
  const blossom = patternFor((pitch) => {
    const stems = new Pattern(pitch);
    for (const path of [
      'M501 587 C518 400 425 391 446 208',
      'M510 587 C489 430 349 492 254 314',
      'M534 593 C510 368 695 406 697 234 C697 110 797 97 775 192',
      'M530 589 Q524 392 607 312 Q642 268 628 176',
      'M384 440 Q165 438 176 242 Q180 150 263 152',
    ])
      stems.satin(path, pine, { width: (t) => 11 - 6 * t });

    const leaf = 'M0 0 Q-49 -30 -22 -58 Q-24 -99 0 -122 Q7 -85 26 -69 Q52 -40 0 0Z';
    const side = 'M0 0 Q7 -85 0 -122 Q7 -85 26 -69 Q52 -40 0 0Z';
    for (const [x, y, a, s] of [
      [392, 450, -1.1, 0.88],
      [465, 496, -1.85, 1.09],
      [467, 385, -0.95, 0.73],
      [550, 453, 1.4, 1.11],
      [600, 397, 1.74, 0.84],
      [615, 367, 0.19, 0.73],
      [693, 266, 0.88, 0.68],
      [697, 233, -0.55, 0.7],
      [176, 252, -0.55, 0.68],
      [189, 179, -0.35, 0.62],
      [174, 244, 0.6, 0.58],
      [597, 318, 0.92, 0.5],
    ]) {
      const draw = (path) => position(path, x, y, a, s);
      const angle = (a * 180) / Math.PI;
      stems.fill(draw(leaf), pine, { angle: angle + 53 }).fill(draw(side), moss, { angle: angle - 36 });
      stems.run(draw('M0 0 Q6 -56 0 -107'), pistachio, { gap: 0.1, thread: 3, length: 12 });
    }
    for (const [x, y, angle, size] of [
      [771, 192, 3.07, 0.91],
      [261, 154, 1.97, 0.64],
      [629, 177, 0.3, 0.57],
    ]) {
      const draw = (path) => position(path, x, y, angle, size);
      stems
        .fill(draw(ellipse(0, -22, 30, 41)), coral, { angle: 37 })
        .fill(draw('M-28 -17 Q-24 -63 5 -62 Q31 -51 28 -19 Q8 -38 -28 -17Z'), apricot, { angle: -31 })
        .fill(draw('M-28 -37 Q-5 -13 27 -36 Q39 7 0 15 Q-38 2 -28 -37Z'), pine, { angle: 18 })
        .satin(draw('M0 13 Q-20 -9 -23 -27'), moss, { width: 10 });
    }
    const petal = `M0 17 C-39 4 -99 -74 -84 -112 Q-78 -144 -50 -143
      Q-34 -165 -7 -156 Q22 -177 37 -151 Q73 -156 80 -127
      C106 -79 53 -8 0 17Z`;
    const petals = [coral, '#cb2e29', '#e84421', '#ef482d', '#e93028', '#ff5830'].map((color, i) => {
      const w = new Pattern(pitch);
      w.fill(petal, color, { angle: -70 + i * 17, span: 43 });
      w.fill(
        `M-67 -127 Q-38 -148 2 -139 Q26 -155 62 -127
        Q19 -135 -8 -108 Q-38 -118 -67 -127Z`,
        i % 2 ? apricot : '#ff794b',
        { angle: 72 },
      );
      w.fill('M-67 -96 Q-57 -30 0 5 Q-37 -65 -67 -96Z', '#bd2a35', { angle: -39 });
      w.fill('M-36 -44 Q-10 -61 9 -46 Q28 -64 45 -51 Q25 -3 0 11 Q-21 -12 -36 -44Z', wine, { angle: 53 });
      w.satin('M-78 -126 Q-93 -86 -53 -44', i % 2 ? '#c82535' : apricot, {
        width: (t) => 3 + 5 * sin(t * Math.PI),
      });
      for (let j = -2; j < 3; j++) {
        const x = j * 22;
        w.run(`M${x * 0.31} -53 Q${x * 0.81} -81 ${x} ${-122 + 3 * j * j}`, j % 2 ? apricot : '#b72531', {
          length: 15,
          gap: 0.06,
          thread: j % 2 ? 3.1 : 2.4,
        });
      }
      return w;
    });
    const seeds = new Pattern(pitch);
    seeds.fill(ellipse(0, 0, 50, 47), wine, { angle: 28 });
    seeds.fill(ellipse(0, 0, 43, 40), ink, { angle: -32 });
    for (let k = 0; k < 26; k++) {
      const a = (tau * k) / 26,
        r = 50 + 5 * sin(8 * k) + 4 * (k % 2);
      const x = r * cos(a),
        y = r * sin(a);
      seeds.run(
        [
          [x * 0.42, y * 0.42],
          [x, y],
        ],
        ink,
        { thread: 5, length: 45, gap: 0 },
      );
      seeds.fill(ellipse(x, y, 5.7, 4.8, (a * 180) / Math.PI), k % 3 ? gold : cream, { angle: 90 });
    }
    seeds.fill(ellipse(0, 0, 27), moss, { angle: 61 });
    seeds.satin(ellipse(0, 0, 22), pistachio, { width: 10, closed: true });
    seeds.fill(star(0, 0, 13), glow);
    return { stems, petals, seeds };
  });

  function poppies(g, frame, p, bad) {
    p = forPlayback(g, p);
    const angle = (tau * frame) / 144;
    const { stems, petals, seeds } = blossom(p.pitch, false);
    ground(g, '#6c4c3e', 1.6);
    const hoop = ellipse(480, 283, 431);
    pad(g, hoop, '#ac673a', { height: 10, shadow: 20 });
    for (const [r, color, size] of [
      [426, '#e6a25e', 8],
      [418, '#ffce80', 5],
      [413, '#965533', 4],
      [405, '#d49355', 12],
    ]) {
      g.beginPath();
      g.arc(480, 283, r, 0, tau);
      g.strokeStyle = color;
      g.lineWidth = size;
      g.stroke();
    }
    g.save();
    g.beginPath();
    g.arc(480, 283, 400, 0, tau);
    g.clip();
    ground(g, '#f3dfb7', 1.13, 0.28);
    const shade = g.createRadialGradient(480, 283, 361, 480, 283, 405);
    shade.addColorStop(0, '#67250a00');
    shade.addColorStop(1, '#5e21054e');
    g.fillStyle = shade;
    g.fillRect(0, 0, 960, 540);
    stems.paint(g, p);
    function flower(x, y, size, tilt, offset) {
      const open = 0.5 - 0.5 * cos(angle + offset);
      place(g, x, y, tilt + 0.07 * sin(angle + offset), size, size, () => {
        const center = () => {
          const scale = 0.5 + 0.5 * open;
          place(g, 0, 0, 0, scale, scale, () => seeds.paint(g, p));
        };
        if (bad) center();
        for (const i of [0, 2, 4, 1, 3, 5]) {
          const t = arc(open, 0.06 * i, 0.72 + i * 0.055);
          const a = (tau * i) / 6 + (1 - t) * 0.47;
          const sx = 0.34 + 0.76 * t;
          const sy = 0.45 + 0.56 * t + 0.05 * sin(4 * i);
          place(g, 0, 0, a, sx, sy, () => petals[i].paint(g, { ...p, light: p.light - 60 * i }));
        }
        if (!bad) center();
      });
    }
    flower(249, 307, 0.51, -0.16, 0.85);
    flower(448, 212, 1.02, 0.16, 0);
    g.restore();
  }

  globalThis.RezicsStudy = {
    id: 'embroidery',
    number: '09',
    name: 'Embroidered patch',
    blurb: 'Turn the thread across each wing to catch a different glint of light.',
    controls: [
      { id: 'pitch', label: 'Stitch spacing', min: 2, max: 5, value: 2.6, step: 0.2, unit: 'px' },
      { id: 'loft', label: 'Thread width', min: 0.65, max: 1.4, value: 1.05, step: 0.05, unit: '×' },
      { id: 'light', label: 'Light angle', min: -90, max: 90, value: -45, step: 5, unit: '°' },
      { id: 'shine', label: 'Silk sheen', min: 0, max: 1, value: 0.55, step: 0.05, unit: '' },
    ],
    clips: [
      {
        id: 'moon-moth',
        title: 'Moon moth',
        frames: 168,
        hero: 117,
        events: [24, 59, 110, 125],
        note: 'Bind the felt first. Watch the glints change as staggered rows fill the wing cells and the last star ties off.',
        fault: 'Long parallel threads flatten the wings into one striped surface.',
        fix: 'Fan short rows outward from the thorax and stagger their ends.',
        paint: moth,
      },
      {
        id: 'leap',
        title: 'Against the tide',
        frames: 120,
        hero: 53,
        events: [16, 60, 98],
        note: 'Carry the fish across three moving layers of cloth. Track the pale thread where the tail clears the foam.',
        fault: 'Sparse running stitches leave the cut edge exposed against the waves.',
        fix: 'Turn a broad satin band across the edge and add stitches around outside corners.',
        paint: fish,
      },
      {
        id: 'poppies',
        title: 'Opening hour',
        frames: 144,
        hero: 70,
        events: [23, 72, 109],
        note: 'Open alternate petals first and let the center expand as the petals spread. Follow the gold stamens through the turn.',
        fault: 'Sewing the stamens first buries them under the red petals.',
        fix: 'Lay the petals in two rings and sew the fine center details last.',
        paint: poppies,
      },
    ],
  };
})();

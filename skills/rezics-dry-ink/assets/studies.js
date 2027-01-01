// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const D = globalThis.RezicsDryInk;
  const { rail, mount, expose, key } = D;
  const { sin, cos, PI } = Math,
    tau = 2 * PI;
  const mix = (a, b, t) => a + (b - a) * t;
  const mod = (n, l) => ((n % l) + l) % l;
  const clamp = (t) => Math.min(1, Math.max(0, t));
  const add = ([x, y], a, b) => [x + a, y + b];

  // All dry marks live in the local coordinate system of their drawing.
  function atelier(ctx, p, ink) {
    let trace = false;
    function shape(c, d, ...planes) {
      D.planes(ctx, d, c, planes);
      if (trace) {
        ctx.lineWidth = 3;
        ctx.strokeStyle = ink;
        ctx.stroke(new Path2D(d));
      }
    }
    function dot(c, x, y, rx, ry = rx, a = 0) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, a, 0, tau);
      ctx.fillStyle = c;
      ctx.fill();
      if (trace) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = ink;
        ctx.stroke();
      }
    }
    function line(c, w, points, seed = 1, spans, pressure, dry = p.dry) {
      D.stroke(ctx, points, {
        color: c,
        width: w * p.nib,
        seed,
        spans: trace ? undefined : spans,
        pressure: trace ? 1 : pressure,
        dry: trace ? 0 : dry,
      });
    }
    function ribbon(c, w, points, pressure, offset = 0) {
      D.band(ctx, points, { color: c, width: w, pressure, offset });
    }
    function trail(c, w, points, seed = 1, spread = 22, count = 7) {
      if (p.sweep <= 0) return;
      D.drag(ctx, points, {
        color: c,
        width: w * p.sweep * p.nib,
        spread: spread * (0.4 + 0.6 * p.sweep),
        seed,
        count: Math.max(1, Math.round(count * p.sweep)),
        dry: clamp(p.dry + 0.13),
      });
    }
    function wash(c) {
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, 960, 540);
    }
    return {
      shape,
      dot,
      line,
      ribbon,
      trail,
      wash,
      outline: (state) => {
        trace = state;
      },
    };
  }

  // LINE OF FLIGHT
  const night = '#132737',
    blue = '#284653',
    teal = '#497078',
    milk = '#fff3d3',
    red = '#e4482b',
    brick = '#a22b2a',
    saffron = '#ffb543',
    skin = '#f6a76c',
    light = '#ffda99',
    tan = '#ce6748',
    umber = '#87382e',
    cloth = '#fbe3b6',
    fold = '#92b5aa',
    dusk = '#42717b';

  function estuary(A, n) {
    const { wash, shape, line, trail } = A;
    const wind = (tau * n) / 120;
    wash('#8bc9c8');
    shape('#b7dbce', 'M0 159Q287 120 590 154L982 91V490H-10Z');
    shape('#faebcb', 'M-5 207Q254 170 541 201Q740 206 968 134V480H-5Z');
    shape(milk, 'M-12 189L262 161L402 173L359 176L596 198L318 193L174 214L-9 230Z');
    shape(milk, 'M334 129L485 98L445 109L631 87L576 101L654 105L482 112Z');
    line(
      milk,
      8,
      [
        [82, 133],
        [321, 130],
        [510, 103],
      ],
      333,
      [
        [0, 0.56],
        [0.66, 1],
      ],
    );
    line(
      '#acd5c8',
      4,
      [
        [394, 55],
        [616, 29],
        [719, 4],
      ],
      223,
    );
    shape('#d0d6b6', 'M363 420L456 406L507 407L685 371L732 376L822 344L852 352L919 323L973 334V490H374Z');
    shape('#91b9ab', 'M548 437L631 414L667 410L720 395L758 399L881 360L898 364L974 338V486H546Z');
    shape('#60979a', 'M-1 482L960 397V540H-1Z');
    shape('#226278', 'M457 464L581 444L535 455L858 433L772 447L962 424V541H0L0 496Z');
    shape('#164656', 'M661 519L940 468L880 491L960 485V543H494Z');
    // Small tower above a rock cut on the far bank.
    shape(teal, 'M748 415L786 403L796 391L833 386L851 369L900 358L937 366L970 341V400Z');
    shape(milk, 'M853 375L856 341L865 340L869 371Z');
    shape('#345967', 'M858 376L864 340H867L871 374ZM853 340L861 333L869 339Z');
    shape(red, 'M854 349L867 347L868 355L854 356Z');
    line(blue, 1.6, [
      [861, 336],
      [861, 325],
    ]);
    line(
      milk,
      3,
      [
        [786, 412],
        [830, 408],
        [927, 398],
      ],
      62,
      [
        [0, 0.37],
        [0.48, 0.62],
        [0.77, 1],
      ],
    );
    for (let i = 0; i < 14; i++) {
      const x = 543 + mod(271 * i, 401) + 10 * sin(wind + i);
      const y = 449 - (x - 536) * 0.085 + mod(i * 17, 82) + 2 * sin(2 * wind + i);
      line(
        i % 3 ? '#88bcaf' : milk,
        i % 3 ? 2 : 4,
        [
          [x - 32, y + 5],
          [x, y],
          [x + 38, y - 4],
        ],
        80 + i,
      );
    }
    for (let i = 0; i < 7; i++) {
      const x = mod(111 * i - n * 8 + 42, 960);
      const y = 43 + mod(297 * i, 310) + 6 * sin(wind + i);
      line(
        i % 2 ? milk : '#e6bc7b',
        2.8,
        [
          [x + 18, y - 4],
          [x, y],
          [x - 35, y + 4],
        ],
        52 + i,
      );
    }
    const pulse = key(n, [
      [0, 0.08],
      [24, 0.29],
      [42, 1],
      [62, 0.22],
      [84, 0.54],
      [120, 0.08],
    ]);
    trail(
      milk,
      6 * pulse,
      [
        [567, 81],
        [413, 103],
        [325, 99],
        [41, 55],
      ],
      351,
      19,
    );
  }

  const gust = (n) =>
    key(mod(n, 120), [
      [0, 0],
      [18, 0.37],
      [31, -0.6, 'in'],
      [42, 1],
      [51, 0.65],
      [71, -0.16],
      [84, 0.52],
      [103, -0.24],
      [120, 0],
    ]);
  function kiteAt(n) {
    return key(n, [
      [0, [731, 169, 0.045, 0.88]],
      [17, [706, 187, -0.04, 0.87]],
      [30, [694, 204, 0.14, 0.81], 'in'],
      [36, [687, 183, 0.055, 0.87], 'linear'],
      [40, [696, 163, -0.05, 0.93], 'out'],
      [44, [725, 142, -0.115, 0.96], 'hold'],
      [48, [730, 138, -0.091, 0.953], 'out'],
      [56, [760, 120, 0.025, 0.87]],
      [70, [746, 188, 0.14, 0.79]],
      [86, [688, 158, -0.08, 0.87]],
      [102, [707, 192, 0.06, 0.84]],
      [120, [731, 169, 0.045, 0.88]],
    ]);
  }

  function firebird(A, ctx, n, p, frame) {
    const { shape, line, dot, ribbon, trail } = A;
    const [x, y, a, s] = kiteAt(frame);
    const t = (tau * n) / 120;
    const kite = mount([x, y], [0, 0], a, s);
    const strength = key(n, [
      [0, 0.25],
      [30, 0.12],
      [42, 1],
      [48, 0.87],
      [65, 0.25],
      [86, 0.59],
      [99, 0.11],
      [120, 0.25],
    ]);
    const air = gust(n - 4);
    kite.draw(ctx, () => {
      // Two separated streamers retain the previous turns of the bird.
      for (let k = 0; k < 3; k++) {
        const pts = [[3 + k * 10, 47]];
        for (let j = 1; j <= 8; j++) {
          const u = j / 8,
            lag = p.lag * u;
          const snap = gust(n - 10 * lag);
          pts.push([
            6 + u * (179 + k * 54 + 31 * snap) + u * 34 * sin(t * 2 - 5.3 * u + k * 0.73),
            46 + u * (191 - k * 42) + u * 26 * cos(t * 3 - 7 * u + k * 0.81) + 27 * (1 - snap) * u,
          ]);
        }
        const c = [red, milk, night][k],
          w = [14, 6, 8][k];
        ribbon(c, w, pts, [0.38, 1, 0.82, 0.46, 0.02]);
        line(c, w * 0.72, pts, 442 + k, [
          [0.06, 0.28],
          [0.55, 0.96],
        ]);
      }
      const rise = 6 * air + 5 * sin(t * 2);
      const leftTip = [-214, -77 + rise],
        rightTip = [215, -96 - rise];
      trail(milk, 11 * strength, [[-79, 135], [-113, 102], [-167, 63], [-202, -20], leftTip], 13, 19);
      // A bowed spar joins both tips. Paper goes translucent near the ribs.
      shape(
        red,
        `M-17 -21Q-99 -51 ${leftTip}Q-183 -15 -117 9L-133 14Q-91 40 -56 37L-70 48L-18 58L9 91L32 54Q82 49 100 21L86 24Q124 17 154 -6L129 -2Q186 -30 ${rightTip}Q130 -48 13 -28Z`,
        [brick, 'M-218 -81L8 4L223 -100L122 95L-176 68Z'],
        ['#c02c2e', 'M-159 -34L-42 20L-65 55L-138 47ZM62 14L174 -42L149 2L73 32Z'],
        [red, 'M-204 -48L-75 -18L-23 35L-64 31ZM99 4L189 -58L152 -27L37 27Z'],
      );
      shape(
        night,
        `M${leftTip}Q-148 -61 -97 -42L-134 -40L-92 -20Q-122 -21 -141 -29L-108 -7Q-172 -25 ${leftTip}ZM${rightTip}Q173 -68 98 -45L146 -50L114 -33L155 -45L119 -13Q183 -39 ${rightTip}Z`,
      );
      shape(
        milk,
        'M-159 -41L-103 -14L-122 -18L-89 3L-126 -11ZM-115 6L-67 21L-80 17L-53 37L-86 29ZM79 5L128 -23L106 -16L139 -42L94 -21ZM43 29L85 8L71 20L98 12L61 36Z',
      );
      shape(saffron, 'M-186 -58L-157 -51L-175 -51L-138 -34ZM155 -55L193 -77L176 -59L145 -43Z');
      // The breast is a cut-out flame with inked eye and hooked paper beak.
      shape(
        red,
        'M-39 9L-55 -37L-28 -25L-36 -52L-9 -35Q-14 -75 11 -78L36 -75L20 -65L31 -58L9 -54L35 -33L55 -47L40 -1L53 8L7 87L-52 14Z',
      );
      shape(saffron, 'M-27 -37L-3 -16L27 -44L18 -14L41 -19L15 34L6 68L-13 24L-42 -17L-17 -9Z');
      shape(night, 'M-16 -24L-23 -48L-3 -37Q-14 -64 4 -73L27 -73L11 -62L22 -59L3 -55L22 -39L43 -48L30 -10L8 6Z');
      shape(milk, 'M-5 -57L17 -53L7 -51L29 -34L6 -39L-8 -48ZM11 -64L33 -71L40 -64L26 -62L20 -57Z');
      shape(saffron, 'M-3 -53L8 -48L2 -44L-4 -45ZM-7 -21L6 -10L18 -22L5 -3Z');
      shape(milk, 'M-19 -29L1 -17L-7 -25L-3 -34ZM12 -24L29 -31L16 -17Z');
      line(
        brick,
        7.8,
        [
          [-167, -16],
          [-124, 2],
          [-82, 12],
          [-41, 36],
        ],
        349,
        [
          [0, 0.14],
          [0.24, 0.47],
          [0.59, 1],
        ],
      );
      line(
        brick,
        6.5,
        [
          [52, 34],
          [86, 20],
          [152, -5],
        ],
        341,
        [
          [0.04, 0.37],
          [0.48, 0.7],
          [0.72, 0.88],
        ],
      );
      dot(saffron, 4, -63, 4.3);
      dot(night, 5, -64, 2);
      shape(brick, 'M-19 2L5 21L28 -2L7 53Z');
      line(night, 3.4, [leftTip, [-105, -47], [-29, -22]], 42, [
        [0, 0.34],
        [0.68, 0.87],
      ]);
      line(night, 4, [[32, -29], [129, -56], rightTip], 23, [
        [0, 0.19],
        [0.31, 0.73],
        [0.78, 1],
      ]);
      line(
        night,
        2.8,
        [
          [-189, -35],
          [-154, -9],
          [-113, 11],
          [-132, 14],
          [-86, 34],
        ],
        449,
        [
          [0, 0.45],
          [0.6, 0.94],
        ],
      );
      line(
        night,
        3.3,
        [
          [37, 54],
          [74, 40],
          [100, 20],
        ],
        914,
      );
      line(
        night,
        3,
        [
          [1, -48],
          [2, 2],
          [9, 87],
        ],
        562,
        [
          [0, 0.35],
          [0.42, 0.73],
          [0.79, 1],
        ],
      );
      line(
        milk,
        2.2,
        [leftTip, [-106, -29], [-9, 0], [90, -27], rightTip],
        28,
        undefined,
        [0.2, 0.87, 0.43, 0.95, 0.2],
        0.24,
      );
      for (const [i, point] of [
        [-98, -24],
        [2, -29],
        [74, -19],
        [7, 67],
      ].entries()) {
        line(night, 1.55, [point, [-27, 40]], 61 + i, undefined, 1, 0.22);
      }
      dot(night, -27, 40, 3.3);
      dot(milk, -27, 39, 1.25);
    });
    return kite.point([-27, 40]);
  }

  function head(A, ctx, n, p) {
    const { shape, line, dot, ribbon, trail } = A;
    const air = gust(n - 5 * p.lag);
    const f = (tau * n) / 120;
    const drift = 12 * sin(3 * f - 0.8) + 31 * air;
    const hair = '#101f2e',
      glint = '#3c5864';
    // Loose ends move after the skull, fanning away from the knot.
    for (let i = 0; i < 5; i++) {
      const pts = [
        [178, 219 + i * 4],
        [129, 209 + i * 16],
        [65, 194 + i * 23 - drift * 0.37],
        [-14, 212 + i * 24 - drift + 17 * sin(3 * f + i * 1.2)],
      ];
      ribbon(hair, 24 - i * 2, pts, [1, 0.9, 0.49, 0.01]);
      line(hair, 3, pts, i + 93);
    }
    shape(
      hair,
      'M145 318L166 277Q103 307 68 279Q113 293 127 253Q57 256 19 213Q90 228 127 194Q67 208 9 161Q104 190 127 135Q166 76 251 91Q312 81 336 135L349 171L311 237L240 315L193 332L208 308Q172 338 138 340L168 303Z',
    );
    shape(
      glint,
      'M66 176Q114 163 141 137Q176 98 228 98L172 114L206 109L157 133L177 130L139 156Q103 176 66 176ZM101 229L168 188L146 219L181 204L135 243L143 231L100 255L114 242L76 248Z',
    );
    // Profile with a warm reflected plane under the jaw.
    shape(
      skin,
      'M198 270Q163 241 178 196Q200 134 271 139Q335 138 342 182L343 202L341 210Q353 222 375 231Q379 236 359 244L359 254L364 259L360 264L362 269L358 275Q357 301 343 304Q316 308 273 298L247 322L202 310Z',
      [light, 'M293 132L393 154L394 292L320 318L285 283L313 281L289 256L302 231L300 204L330 191L305 171L268 156Z'],
      [
        tan,
        'M183 154L322 121L338 168L325 174L302 172L315 198L287 193L283 221L263 202L245 256L260 273L308 304L300 325H164Z',
      ],
      ['#ec8354', 'M275 227L315 213L330 227L311 243L277 245L260 239Z'],
      [tan, 'M343 239L377 228L377 249L349 247ZM322 261L339 255L350 253L362 259L380 259L351 268L338 264Z'],
    );
    line(
      umber,
      3.3,
      [
        [338, 172],
        [343, 199],
        [340, 209],
        [352, 221],
        [375, 232],
        [369, 238],
        [357, 244],
      ],
      21,
      [
        [0, 0.27],
        [0.35, 0.54],
        [0.66, 0.92],
      ],
    );
    line(
      umber,
      4.7,
      [
        [348, 244],
        [350, 240],
        [360, 241],
      ],
      39,
    );
    line(
      milk,
      5.1,
      [
        [348, 221],
        [364, 229],
        [374, 231],
      ],
      12,
    );
    line(
      umber,
      3.1,
      [
        [358, 273],
        [352, 296],
        [342, 303],
        [315, 304],
        [263, 294],
      ],
      43,
      [
        [0, 0.21],
        [0.26, 0.66],
        [0.69, 0.92],
      ],
    );
    line(
      umber,
      2,
      [
        [320, 264],
        [334, 262],
        [347, 259],
        [360, 261],
      ],
      150,
    );
    line(
      night,
      3.1,
      [
        [325, 257],
        [333, 261],
        [358, 259],
        [362, 260],
      ],
      31,
      [
        [0.01, 0.89],
        [0.91, 1],
      ],
    );
    line(
      umber,
      2.6,
      [
        [356, 263],
        [361, 267],
        [356, 276],
      ],
      42,
    );
    line(
      milk,
      4.2,
      [
        [339, 268],
        [350, 267],
        [357, 266],
      ],
      48,
    );
    // A travelling blink closes toward the upper lid, holding the pupil high.
    const open = key(n, [
      [0, 1],
      [20, 1],
      [22, 0.03],
      [25, 1],
      [39, 1],
      [44, 0.84],
      [49, 1],
      [92, 1],
      [94, 0.02],
      [97, 1],
      [120, 1],
    ]);
    mount([317, 206], [317, 206], 0, [1, open]).draw(ctx, () => {
      shape(milk, 'M296 212Q305 187 327 193L334 207Q322 221 303 218Z');
      dot(hair, 322, 204, 9, 12, -0.1);
      dot('#4e7878', 322, 204, 6, 9, -0.06);
      dot(hair, 323, 202, 4.9, 8);
      dot('#fffcef', 326, 198, 2.65);
      dot(milk, 321, 210, 1.4);
      line(
        umber,
        2.2,
        [
          [300, 216],
          [312, 219],
          [328, 215],
        ],
        42,
        [
          [0, 0.41],
          [0.58, 1],
        ],
      );
    });
    const lid = 207 - 14 * open;
    shape(hair, `M286 211L297 209Q306 ${lid - 7} 329 ${lid - 2}L334 ${lid + 3}Q312 ${lid} 299 215Z`);
    line(
      hair,
      3.2,
      [
        [289, 212],
        [299, 209],
        [312, lid + 1],
        [330, lid + 1],
      ],
      157,
    );
    line(
      hair,
      2,
      [
        [289, 205],
        [295, 209],
        [299, 209],
      ],
      801,
    );
    shape(hair, 'M280 194Q295 177 309 181L332 186L309 187L297 189Z');
    line(
      hair,
      3,
      [
        [282, 194],
        [300, 183],
        [328, 186],
      ],
      64,
    );
    for (let i = 0; i < 5; i++)
      line(
        umber,
        1.3,
        [
          [289 + i * 6, 231 - i * 1.2],
          [285 + i * 6, 238 - i * 0.7],
        ],
        30 + i,
      );
    dot(umber, 315, 235, 1.4);
    dot(umber, 321, 230, 1);
    dot(umber, 327, 233, 1.2);
    // Ear against the negative mass of hair.
    shape(tan, 'M232 244C218 202 183 209 191 244Q201 276 224 274L237 266Z', [
      skin,
      'M189 201H220L225 226L208 222L201 231L214 250L223 273H183Z',
    ]);
    shape(umber, 'M204 240Q196 219 215 228L228 251L216 247Q222 263 211 259L205 254Q218 253 207 238Z');
    line(
      night,
      4,
      [
        [231, 233],
        [212, 215],
        [194, 219],
        [191, 240],
        [207, 267],
        [222, 274],
      ],
      42,
      [
        [0, 0.48],
        [0.67, 0.88],
      ],
    );
    dot(saffron, 217, 266, 5);
    line(
      saffron,
      5.5,
      [
        [216, 268],
        [211, 278],
        [211, 289],
        [220, 293],
        [226, 286],
        [220, 269],
      ],
      50,
      undefined,
      0.95,
      0.18,
    );
    line(
      milk,
      2.3,
      [
        [212, 277],
        [213, 289],
        [220, 292],
      ],
      32,
    );
    shape(
      hair,
      'M165 195Q197 93 268 108C295 97 320 108 341 89Q336 112 314 119Q346 113 369 103Q349 134 315 134Q344 141 358 166Q330 146 301 159L324 179Q296 177 275 158Q277 190 297 197Q273 195 257 172L267 207L246 198Q235 237 249 259Q225 246 222 220L200 215Z',
    );
    shape(glint, 'M203 141L250 108L236 126Q255 108 293 113L267 124L282 122L264 136L232 152Z');
    line(
      hair,
      4.5,
      [
        [363, 88],
        [307, 111],
        [265, 100],
        [217, 89],
        [172, 106],
      ],
      436,
      [
        [0.01, 0.37],
        [0.46, 0.84],
      ],
    );
    line(
      hair,
      4,
      [
        [277, 110],
        [232, 88],
        [194, 85],
        [131, 102],
        [67, 90 - drift * 0.6],
      ],
      139,
    );
    line(
      hair,
      3,
      [
        [303, 144],
        [349, 154],
        [371, 176],
      ],
      714,
      [
        [0, 0.65],
        [0.69, 0.96],
      ],
    );
    line(
      hair,
      6.6,
      [
        [161, 256],
        [126, 278],
        [91, 286],
        [28, 267 - drift * 0.48],
      ],
      216,
      [
        [0, 0.47],
        [0.55, 0.87],
      ],
    );
    line(
      hair,
      7.5,
      [
        [175, 183],
        [119, 203],
        [48, 223],
        [1, 207 - drift * 0.41],
      ],
      230,
      [
        [0, 0.64],
        [0.68, 0.94],
      ],
    );
    line(
      glint,
      5.8,
      [
        [104, 193],
        [143, 181],
        [174, 145],
        [224, 120],
      ],
      331,
    );
    line(
      hair,
      3,
      [
        [256, 188],
        [264, 218],
        [280, 229],
      ],
      81,
    );
    line(
      teal,
      2.8,
      [
        [185, 115],
        [218, 105],
        [269, 101],
      ],
      420,
    );
    trail(
      hair,
      6,
      [
        [155, 127],
        [103, 149],
        [62, 153],
        [2, 139 - drift],
      ],
      31,
      14,
    );
    // Tied band. One ribbon clears the frame, its partner comes to a point.
    shape(red, 'M119 173Q196 122 308 132L282 152Q215 148 143 202Z', [
      brick,
      'M121 194Q221 132 313 145L253 174L145 226Z',
    ]);
    line(
      saffron,
      3.2,
      [
        [139, 170],
        [197, 147],
        [253, 137],
        [294, 135],
      ],
      162,
      [
        [0, 0.62],
        [0.72, 0.9],
      ],
    );
    line(
      night,
      3.3,
      [
        [132, 177],
        [182, 151],
        [259, 132],
        [302, 133],
      ],
      68,
      [
        [0.05, 0.4],
        [0.6, 0.87],
      ],
    );
    const tie = [
      [132, 183],
      [83, 159 - drift * 0.35],
      [35, 127 - drift * 0.8],
      [-10, 128 - drift],
      [-72, 142 - drift * 0.65],
      [-122, 118 + 3 * sin(f)],
    ];
    ribbon(red, 22, tie, [0.52, 0.97, 1, 0.8, 0.14]);
    line(brick, 6, tie, 73, [
      [0, 0.45],
      [0.5, 0.84],
    ]);
    line(
      red,
      4,
      [
        [113, 175],
        [63, 136 - drift * 0.52],
        [8, 119 - drift * 0.77],
        [-38, 115 - drift],
      ],
      98,
    );
    const tie2 = [
      [134, 184],
      [89, 191],
      [46, 173 - drift * 0.2],
      [16, 179 - drift * 0.6],
      [-30, 186 - drift * 0.8],
    ];
    ribbon(brick, 17, tie2, [0.4, 1, 0.8, 0.03]);
    line(red, 6, tie2, 150);
    shape(red, 'M111 177L131 164L144 172L151 191L132 203L111 195Z');
    line(
      night,
      4.4,
      [
        [115, 199],
        [132, 198],
        [141, 186],
        [141, 173],
      ],
      12,
    );
    line(
      saffron,
      4,
      [
        [111, 182],
        [120, 170],
        [129, 169],
      ],
      14,
    );
  }

  function tunic(A, ctx, n, p) {
    const { shape, line, ribbon } = A;
    const air = gust(n - 3 * p.lag);
    // Broad shoulder, collar and neck form a single loaded diagonal.
    shape(blue, 'M-136 692L-101 542L37 439Q78 403 143 379L197 348L268 349L382 474L452 666Z', [
      night,
      'M-9 487L99 414L91 462L137 419L199 400L185 574H-20Z',
    ]);
    shape(
      skin,
      'M195 240L288 261Q272 304 287 337L314 388L175 399L175 357Q203 304 195 240Z',
      [umber, 'M174 217L293 242L292 296L268 336L251 349L185 320Z'],
      [tan, 'M197 308Q222 331 266 345L209 376L179 360Z'],
    );
    shape(cloth, 'M246 372L284 325Q296 362 339 384L402 479L436 640H153Z', [
      fold,
      'M238 398L276 354L276 388L315 414L284 385L303 363L347 438L369 466L433 531H204Z',
    ]);
    shape(night, 'M255 369L285 351L313 402L347 440L301 428Z');
    shape(dusk, 'M-32 542L31 495Q72 436 141 415L197 408L134 538Z');
    // Long tail of neckerchief catches the gust one beat later.
    const tail = [
      [175, 347],
      [93, 348 - air * 22],
      [24, 328 - air * 23],
      [-57, 329 - air * 48],
      [-123, 344 - air * 27],
    ];
    ribbon(brick, 58, tail, [0.8, 1, 0.8, 0.48]);
    line(red, 26, tail, 313, [
      [0.03, 0.39],
      [0.42, 1],
    ]);
    line(
      red,
      6,
      [
        [150, 359],
        [73, 369 - air * 27],
        [-6, 352 - air * 18],
        [-101, 369],
      ],
      141,
      [
        [0, 0.5],
        [0.58, 0.93],
      ],
    );
    line(
      umber,
      5,
      [
        [181, 366],
        [97, 374 - air * 31],
        [33, 366 - air * 26],
        [-92, 343 - air * 39],
      ],
      15,
    );
    const foldY = 14 * air + 6 * sin((tau * n) / 60);
    shape(
      red,
      `M128 305L159 310Q202 324 257 327L284 317L296 330L288 348L303 360L269 394L190 393L111 ${361 - foldY}L144 338L111 332Z`,
      [brick, 'M100 315L190 347L153 323L231 352L289 347L249 372L304 350L276 412H138Z'],
      [night, 'M129 335L201 371L250 377L308 352L288 392L182 403Z'],
    );
    line(
      night,
      5.5,
      [
        [122, 302],
        [169, 314],
        [229, 326],
        [278, 321],
      ],
      26,
      [
        [0, 0.57],
        [0.68, 0.95],
      ],
    );
    line(
      umber,
      3,
      [
        [188, 329],
        [235, 337],
        [272, 328],
      ],
      44,
    );
    line(
      saffron,
      3.7,
      [
        [143, 317],
        [188, 337],
        [256, 338],
      ],
      37,
      [
        [0, 0.35],
        [0.49, 1],
      ],
    );
    line(
      red,
      3.3,
      [
        [142, 320],
        [114, 311],
        [52, 311 - foldY],
        [9, 283 - foldY],
      ],
      76,
    );
    line(
      night,
      6,
      [
        [154, 353],
        [219, 381],
        [280, 371],
      ],
      25,
    );
    mount([232, 306], [232, 306], -0.033 + 0.055 * (1 - air)).draw(ctx, () => head(A, ctx, n, p));
  }

  function reel(A, ctx, at, angle) {
    const { shape, line, dot } = A;
    mount(at, [0, 0], angle).draw(ctx, () => {
      // Wound line over two notched crossbars.
      shape('#9e4c2f', 'M-71 -36H71L70 -23L-70 -23ZM-67 27L71 27L68 40H-72Z');
      shape(saffron, 'M-71 -38H70L72 -33L-72 -33ZM-69 26H71L69 30H-69Z');
      shape(blue, 'M-76 -28H-65V29H-76ZM58 -29H69V29H58Z');
      shape('#dbc099', 'M-44 -34L44 -35L41 35L-49 37Z');
      shape(milk, 'M-45 -23L44 -31L41 -15L-48 -10ZM-47 4L43 -6L41 6L-47 13Z');
      for (let i = 0; i < 10; i++) {
        const x = -44 + i * 9;
        line(
          i % 2 ? dusk : milk,
          2.8,
          [
            [x + 7, -34],
            [x + ((i % 3) - 1) * 4, 2],
            [x - 3, 37],
          ],
          i + 19,
        );
      }
      line(
        night,
        4,
        [
          [-69, -23],
          [-11, -23],
          [67, -23],
        ],
        818,
        [
          [0, 0.19],
          [0.81, 0.98],
        ],
      );
      line(
        night,
        5,
        [
          [-75, 39],
          [-16, 38],
          [69, 39],
        ],
        881,
      );
      dot(saffron, 63, 34, 3);
      shape(
        tan,
        'M-99 11L-74 -8L-77 -31Q-70 -44 -62 -26L-58 -11L-51 -28Q-46 -34 -38 -25L-33 -18L-30 -7L-38 12L-44 32L-64 51L-105 53Z',
        [skin, 'M-82 21L-89 -37L-52 -42L-49 -31L-34 -32L-27 -6L-43 5L-76 2Z'],
      );
      shape(skin, 'M-83 7L-63 -5L-39 -6Q-28 -2 -42 7L-62 11L-79 26Z');
      line(
        umber,
        3.5,
        [
          [-69, 12],
          [-41, 7],
          [-34, 0],
          [-34, -17],
          [-48, -32],
        ],
        65,
        [
          [0, 0.51],
          [0.64, 0.92],
        ],
      );
      line(
        umber,
        2.7,
        [
          [-45, -22],
          [-47, -15],
          [-43, -8],
        ],
        58,
      );
      line(
        night,
        3.4,
        [
          [-97, 52],
          [-69, 51],
          [-53, 43],
        ],
        27,
      );
    });
  }

  function fist(A, ctx, grip, angle) {
    const { shape, line } = A;
    mount(grip, [0, 0], angle).draw(ctx, () => {
      shape(
        skin,
        'M-61 48L-49 25L-45 -1Q-44 -10 -29 -15L-6 -21Q2 -20 4 -9L12 0L14 10L21 15L20 27L27 34L22 45L21 54Q11 66 -4 66L-22 82L-52 79Z',
        [tan, 'M-64 2L-35 -8L-25 14L-33 31L-5 43L6 26L36 42L13 79L-63 92Z'],
        [light, 'M-43 -9L-5 -30L10 -13L17 8L-8 6L-10 -8L-26 1L-31 15L-42 20Z'],
      );
      shape(light, 'M-21 8Q-14 -5 -4 -6L14 3L14 14L-8 10L-21 17Z');
      shape(skin, 'M-13 20L3 13L19 18L20 28L8 26L-10 36L4 30L22 32L23 42L-1 48L10 45L23 48L20 55L-6 56L-19 38Z');
      shape(umber, 'M-31 27L-20 22L-28 38L-46 44ZM-7 15L0 13L-12 22Z');
      line(
        umber,
        3.6,
        [
          [-4, -20],
          [3, -10],
          [2, -3],
          [-10, -6],
          [-18, 6],
          [-22, 17],
        ],
        500,
        [
          [0, 0.46],
          [0.55, 0.96],
        ],
      );
      line(
        night,
        3.1,
        [
          [-46, 8],
          [-44, -4],
          [-29, -15],
          [-4, -21],
          [4, -11],
        ],
        155,
        [
          [0, 0.32],
          [0.39, 0.67],
          [0.76, 1],
        ],
      );
      line(
        umber,
        3.9,
        [
          [-32, 27],
          [-17, 14],
          [-7, 10],
          [13, 15],
        ],
        85,
      );
      line(
        umber,
        3.2,
        [
          [-6, 29],
          [7, 25],
          [22, 30],
        ],
        86,
      );
      line(
        umber,
        3.4,
        [
          [-2, 44],
          [15, 42],
          [22, 46],
        ],
        87,
      );
      line(
        night,
        3.7,
        [
          [10, -3],
          [15, 8],
          [13, 13],
          [21, 18],
          [21, 27],
          [26, 35],
          [21, 47],
          [19, 55],
          [5, 64],
          [-7, 66],
          [-26, 84],
        ],
        45,
        [
          [0.02, 0.23],
          [0.25, 0.46],
          [0.55, 0.78],
          [0.8, 1],
        ],
      );
      line(
        light,
        3.6,
        [
          [-45, 17],
          [-49, 27],
          [-56, 37],
        ],
        348,
      );
      line(
        umber,
        2.8,
        [
          [-45, 52],
          [-30, 40],
          [-21, 26],
        ],
        601,
      );
      line(
        night,
        2.2,
        [
          [15, 1],
          [5, -1],
          [-6, -5],
        ],
        727,
        undefined,
        [1, 1, 0.13],
      );
      shape(blue, 'M-68 51L-58 40Q-36 62 -5 66L-18 84Q-55 79 -68 51Z', [night, 'M-66 36L-42 65L-19 84H-68Z']);
      line(
        saffron,
        3.7,
        [
          [-62, 44],
          [-41, 63],
          [-19, 69],
          [-10, 70],
        ],
        648,
      );
      line(
        night,
        5.2,
        [
          [-70, 47],
          [-51, 69],
          [-28, 81],
          [-13, 83],
        ],
        64,
      );
      line(
        milk,
        2.2,
        [
          [-60, 56],
          [-41, 72],
          [-31, 75],
        ],
        626,
      );
      shape(red, 'M-58 51L-68 44L-81 53L-72 63L-61 63Z');
      line(
        red,
        5,
        [
          [-73, 53],
          [-90, 56],
          [-103, 73],
        ],
        36,
      );
    });
  }

  function gripPose(frame) {
    return key(frame, [
      [0, [16, 7, 0.054, 511, 298, -0.13, 52, 558, 444]],
      [16, [24, 3, 0.072, 527, 288, -0.04, 63, 557, 453]],
      [30, [53, -11, 0.154, 567, 263, 0.04, 76, 586, 434], 'in'],
      [36, [40, -16, 0.095, 580, 235, 0.11, 40, 601, 413], 'linear'],
      [40, [19, -8, 0.04, 549, 226, 0.14, 9, 596, 403], 'out'],
      [44, [0, 0, 0, 516, 246, 0.035, 0, 579, 420], 'hold'],
      [48, [-1, 0, -0.006, 512, 249, 0.024, 1, 576, 422], 'out'],
      [55, [-10, 3, -0.042, 496, 275, -0.12, 17, 542, 445]],
      [71, [34, 14, 0.116, 542, 327, 0.11, 62, 582, 468]],
      [86, [8, -3, 0.02, 533, 255, 0.05, 14, 565, 424]],
      [102, [27, 0, 0.094, 548, 289, 0.02, 67, 573, 442]],
      [120, [16, 7, 0.054, 511, 298, -0.13, 52, 558, 444]],
    ]);
  }

  function flier(A, ctx, n, p, frame, anchor) {
    const { shape, line, trail } = A;
    const [dx, dy, r, gx, gy, rotate, slack, rx, ry] = gripPose(frame);
    const body = mount([225 + dx, 429 + dy], [225, 429], r);
    const e = body.point([378, 471]),
      [ex, ey] = e;
    const g = [gx, gy],
      roll = [rx, ry];
    const reelAngle = -0.12 + rotate;
    const spool = mount(roll, [0, 0], reelAngle);
    const exit = spool.point([-4, -33]);
    const back = spool.point([-99, 11]),
      heel = spool.point([-105, 53]);
    const wrist = mount(g, [0, 0], rotate).point([-43, 53]);
    const [wx, wy] = wrist;
    const [ax, ay] = anchor;
    // The two cords meet under the thumb. The bridle never floats off the kite.
    ribbonCord(A, [[gx, gy], [(gx + ax) * 0.5, (gy + ay) * 0.5 + slack], anchor]);
    ribbonCord(A, [g, [gx + 36, (gy + ry) * 0.5 + 0.32 * slack], exit]);
    shape(
      umber,
      `M${ex - 120} ${ey - 85}Q${ex - 77} ${ey - 111} ${back}L${spool.point([-66, 7])}L${spool.point([-68, 48])}L${heel}Q${ex + 17} ${ey + 65} ${ex - 69} ${ey + 10}Z`,
      [tan, `M${ex - 95} ${ey - 117}L${spool.point([-59, -17])}L${spool.point([-80, 45])}L${ex} ${ey + 18}Z`],
      [skin, `M${ex - 70} ${ey - 99}L${spool.point([-60, -17])}L${spool.point([-81, 29])}L${ex} ${ey - 8}Z`],
    );
    line(umber, 3.8, [back, spool.point([-83, 28]), spool.point([-87, 46])], 54, [
      [0, 0.31],
      [0.46, 1],
    ]);
    line(night, 4.5, [[ex - 67, ey + 11], [ex + 13, ey + 39], heel], 48);
    reel(A, ctx, roll, reelAngle);
    body.draw(ctx, () => tunic(A, ctx, n, p));
    const impact = key(n, [
      [0, 0],
      [29, 0.04],
      [39, 0.88],
      [44, 1],
      [51, 0],
      [120, 0],
    ]);
    if (impact) trail(milk, 9 * impact, [[gx + 76, gy - 66], [gx + 47, gy - 59], [gx + 20, gy - 29], g], 241, 19);
    // Bind the heel of the forearm to the same transform as the sleeve.
    const a = body.point([245, 374]),
      b = body.point([225, 459]);
    shape(
      skin,
      `M${a}Q${ex - 60} ${ey - 87} ${ex - 12} ${ey - 54}Q${ex + 7} ${ey - 134} ${wx - 19} ${wy - 9}L${wx + 25} ${wy + 13}L${ex + 64} ${ey - 5}Q${ex + 37} ${ey + 58} ${ex - 5} ${ey + 42}Q${ex - 77} ${ey + 37} ${b}Z`,
      [
        tan,
        `M${b}L${a}L${ex - 4} ${ey + 2}L${ex + 11} ${ey - 80}L${wx} ${wy + 25}L${ex + 32} ${ey + 6}L${ex + 56} ${ey - 15}L${ex + 59} ${ey + 60}L${ex - 137} ${ey + 68}Z`,
      ],
      [
        light,
        `M${ex - 30} ${ey - 34}L${wx - 32} ${wy - 43}L${wx + 7} ${wy}L${ex + 16} ${ey - 76}L${ex + 22} ${ey - 96}L${ex - 3} ${ey - 46}Z`,
      ],
    );
    line(
      night,
      5.5,
      [
        [wx + 22, wy + 12],
        [ex + 67, ey - 17],
        [ex + 47, ey + 19],
        [ex + 3, ey + 43],
        [ex - 108, ey + 16],
      ],
      823,
      [
        [0.01, 0.26],
        [0.34, 0.44],
        [0.51, 0.86],
        [0.87, 0.93],
      ],
    );
    line(
      umber,
      4,
      [
        [ex - 21, ey - 19],
        [ex - 8, ey - 64],
        [wx - 19, wy - 10],
      ],
      863,
      [
        [0.01, 0.53],
        [0.67, 0.93],
      ],
    );
    line(
      umber,
      3.9,
      [
        [ex - 38, ey - 44],
        [ex - 13, ey - 41],
        [ex - 2, ey - 34],
      ],
      837,
    );
    line(
      milk,
      5,
      [
        [ex - 6, ey - 70],
        [wx - 31, wy + 16],
        [wx - 17, wy - 4],
      ],
      49,
    );
    line(
      umber,
      2.6,
      [
        [wx + 8, wy + 14],
        [wx - 1, wy + 44],
        [wx - 20, wy + 75],
      ],
      53,
    );
    line(
      night,
      7,
      [
        [ex + 70, ey - 17],
        [ex + 55, ey + 18],
        [ex + 31, ey + 35],
        [ex - 17, ey + 43],
      ],
      81,
      [
        [0.02, 0.18],
        [0.33, 0.69],
        [0.72, 0.91],
      ],
    );
    fist(A, ctx, g, rotate);
    body.draw(ctx, () => {
      shape(
        cloth,
        'M98 463Q155 345 236 369Q274 367 323 413L335 429L319 466L279 510L208 493L166 548H71Z',
        [
          fold,
          'M92 390L193 349L126 473L198 423L179 459L220 407L289 404L245 434L295 416L327 424L286 524L169 538L106 563Z',
        ],
        [dusk, 'M73 459L164 426L146 482L206 436L188 484L297 492L279 563H72Z'],
      );
      shape(milk, 'M235 471Q270 416 312 401L340 417L302 461L287 509L245 493L238 484Z', [
        fold,
        'M221 463L286 461L298 441L339 422L298 510L272 529Z',
      ]);
      line(
        night,
        5.5,
        [
          [111, 440],
          [156, 392],
          [213, 370],
          [253, 375],
          [288, 392],
        ],
        33,
        [
          [0, 0.41],
          [0.51, 0.71],
          [0.75, 0.98],
        ],
      );
      line(
        night,
        6.2,
        [
          [340, 419],
          [311, 450],
          [285, 508],
          [248, 496],
          [235, 483],
        ],
        132,
        [
          [0, 0.35],
          [0.43, 0.75],
          [0.8, 0.91],
        ],
      );
      line(
        blue,
        4.7,
        [
          [240, 467],
          [265, 435],
          [310, 401],
        ],
        58,
        [
          [0, 0.43],
          [0.51, 1],
        ],
      );
      line(
        dusk,
        4,
        [
          [189, 414],
          [232, 391],
          [266, 405],
        ],
        239,
      );
      line(
        night,
        3.5,
        [
          [163, 481],
          [201, 466],
          [245, 487],
        ],
        66,
      );
      line(
        milk,
        4.4,
        [
          [269, 467],
          [293, 436],
          [325, 414],
        ],
        53,
      );
      shape(night, 'M128 597L207 510L256 515L312 581H140Z');
      line(
        night,
        11,
        [
          [22, 571],
          [100, 510],
          [131, 473],
          [204, 445],
        ],
        271,
        [
          [0.02, 0.36],
          [0.45, 0.75],
          [0.77, 0.89],
        ],
      );
      line(
        night,
        5,
        [
          [88, 560],
          [147, 490],
          [189, 463],
        ],
        677,
      );
      line(
        blue,
        6,
        [
          [166, 513],
          [208, 491],
          [250, 503],
        ],
        539,
      );
      line(
        red,
        9,
        [
          [32, 532],
          [104, 478],
          [134, 439],
        ],
        172,
      );
    });
  }

  function ribbonCord(A, points) {
    A.ribbon(night, 2.2, points, 1);
    A.line(night, 2.1, points, 783, [
      [0, 0.13],
      [0.69, 0.92],
    ]);
  }

  const kiteFrame = (n) =>
    expose(n, {
      ones: [
        [32, 43],
        [48, 55],
      ],
      holds: [[44, 47]],
    });
  function flights(ctx, n, p, bad) {
    const A = atelier(ctx, p, night);
    const frame = kiteFrame(n);
    estuary(A, n);
    A.outline(bad);
    const anchor = firebird(A, ctx, n, p, frame);
    flier(A, ctx, n, p, frame, anchor);
    A.outline(false);
    for (let i = 0; i < 13; i++) {
      const x = 733 + mod(i * 77, 270);
      const h = 17 + mod(i * 31, 88);
      const d = 13 * gust(n - 3 * p.lag) + 5 * sin((n * tau) / 60 + i);
      const grass = [
        [x + 21, 562],
        [x - d, 530 - h * 0.3],
        [x - 35 - d * 2, 552 - h],
      ];
      A.line(i % 3 ? night : teal, 9 + (i % 4), grass, 230 + i, undefined, [1, 0.8, 0]);
      if (i % 4 === 0) A.line(saffron, 7.3, grass, 12 + i, [[0.72, 1]], [0, 1, 1, 0.1]);
    }
  }

  // COPPER RUN
  const soot = '#141727',
    pelt = '#2a3043',
    slate = '#424760',
    coal = '#242338',
    tin = '#63657a',
    cream = '#ffe4a4',
    flame = '#ff972e',
    copper = '#b95640',
    rose = '#d97643',
    mint = '#7ec9b9',
    storm = '#2b4b52';

  function rooftops(A, ctx, n) {
    const { wash, shape, dot, line, ribbon } = A;
    wash('#bc5042');
    shape('#e7753f', 'M0 172Q387 119 563 87L967 73V540H0Z');
    shape('#fa9947', 'M0 240L680 161L960 166V540H0Z');
    shape('#f9ae50', 'M-30 335L966 248V485H-15Z');
    const turn = (tau * n) / 96;
    const mx = 533 - 14 * sin(turn),
      my = 239;
    dot('#ffdc80', mx, my, 212);
    dot('#ffe497', mx - 3, my - 7, 205);
    shape('#ef8c45', 'M0 104L255 74L208 85L436 75L271 98L319 99L89 132L0 134Z');
    shape('#db6942', 'M814 30L716 53L778 53L633 85L805 68L775 76L960 50V13Z');
    line(
      '#ffe497',
      5,
      [
        [230, 134],
        [380, 113],
        [559, 99],
      ],
      380,
      [
        [0, 0.14],
        [0.3, 0.92],
      ],
    );
    line(
      '#b84f42',
      10.3,
      [
        [604, 90],
        [722, 67],
        [897, 37],
      ],
      419,
      [
        [0, 0.44],
        [0.51, 0.76],
      ],
    );
    line(
      '#e87448',
      6.4,
      [
        [595, 90],
        [668, 89],
        [825, 70],
      ],
      286,
      [
        [0, 0.36],
        [0.57, 0.93],
      ],
    );
    shape('#ef8c45', 'M625 260L797 220L720 229L960 172V238L820 236L872 226Z');
    for (let i = 0; i < 7; i++) {
      const x = mod(161 * i - n * 10, 960),
        y = 112 + mod(79 * i, 172);
      line(
        '#fff1ad',
        i % 2 ? 3 : 5,
        [
          [x - 35, y + 4],
          [x, y],
          [x + 74, y - 6],
        ],
        33 + i,
      );
    }
    // A farther bank of vents remains low against the disc.
    const heights = [91, 44, 66, 37, 104, 126, 45, 93, 81, 131, 67, 64];
    for (let i = 0; i < 44; i++) {
      const x = i * 32 - mod(n * 4, 384) - 12;
      const h = heights[i % 12],
        y = 440 - h;
      shape('#d66b42', `M${x} 470V${y}L${x + 29} ${y - 6}V470Z`);
      if (i % 3 === 0) shape('#d66b42', `M${x + 6} ${y}L${x + 7} ${y - 28}H${x + 12}V${y}Z`);
    }
    // Windows and aerials cross at half the roof speed.
    for (let i = 0; i < 28; i++) {
      const j = i % 12,
        x = i * 64 - n * 8 - 12;
      if (x < -88 || x > 966) continue;
      const h = [119, 65, 162, 97, 124, 71, 58, 104, 137, 87, 159, 81][j];
      const y = 461 - h;
      shape('#90424a', `M${x} 542V${y}L${x + 49} ${y - 7}L${x + 69} ${y + 1}V542Z`);
      shape('#713a49', `M${x + 49} ${y - 7}L${x + 69} ${y + 1}V542H${x + 49}Z`);
      if (j % 3 === 2) {
        shape(
          '#713a49',
          `M${x + 21} ${y}V${y - 29}H${x + 48}V${y}ZM${x + 16} ${y - 30}L${x + 35} ${y - 42}L${x + 53} ${y - 30}Z`,
        );
        line(
          '#713a49',
          2.5,
          [
            [x + 35, y - 34],
            [x + 31, y - 63],
          ],
          j,
          undefined,
          1,
        );
      }
      for (let k = 0; k < 6; k++) {
        const lx = x + 7 + (k % 3) * 13,
          ly = y + 14 + Math.floor(k / 3) * 21;
        shape((j + k * 3) % 5 < 2 ? '#fbb555' : '#6a3a49', `M${lx} ${ly}l7 -1v12h-7Z`);
      }
      if (j % 2 === 1) {
        line(
          '#673647',
          2.4,
          [
            [x + 14, y + 2],
            [x + 12, y - 39],
          ],
          j,
          undefined,
          1,
        );
        line(
          '#673647',
          2.5,
          [
            [x + 1, y - 31],
            [x + 41, y - 34],
          ],
          j,
        );
      }
    }
    shape(
      '#563349',
      'M0 384L96 362L160 358L226 392L296 383L321 390L321 374L428 399L469 395L469 447L611 418L630 395L720 385L738 374L836 340L930 352L936 313L960 308V540H0Z',
    );
    for (let i = 0; i < 26; i++) {
      const x = mod(i * 40 - n * 10, 960);
      if (i < 24) {
        const z = 443 + mod(19 * i, 39);
        shape(i % 3 ? '#783948' : '#342737', `M${x} ${z}l18 -3v24h-18ZM${x + 2} ${z + 31}l18 -3v27h-18Z`);
        if (i % 3 === 0) {
          shape(rose, `M${x} ${z}l11 -1v17h-11Z`);
          shape('#573244', `M${x + 4} ${z - 1}h2v18h-2ZM${x - 2} ${z + 8}l14 -1v2h-14Z`);
        }
      }
    }
    line(
      '#743345',
      7.2,
      [
        [123, 370],
        [212, 389],
        [322, 395],
        [419, 405],
      ],
      771,
      [
        [0, 0.24],
        [0.41, 0.77],
        [0.81, 0.92],
      ],
    );
    line(
      '#78404a',
      6,
      [
        [-34, 421],
        [172, 448],
        [304, 455],
        [606, 429],
        [761, 395],
      ],
      314,
      [
        [0.17, 0.43],
        [0.49, 0.71],
        [0.81, 0.95],
      ],
    );
    for (const [x, y] of [
      [371, 491],
      [450, 472],
      [603, 458],
      [701, 439],
    ]) {
      line(
        '#3c2b40',
        6,
        [
          [x - 29, y + 7],
          [x, y],
          [x + 70, y - 7],
        ],
        x,
      );
    }
    ribbon(
      coal,
      3.6,
      [
        [-8, 231],
        [158, 341],
        [486, 413],
        [732, 387],
        [971, 250],
      ],
      0.8,
    );
    line(
      coal,
      2.8,
      [
        [-8, 263],
        [158, 373],
        [459, 419],
        [743, 401],
        [971, 305],
      ],
      6,
    );
    // Long wires frame the jump. Small suspended ties point into the wind.
    const wave = 8 * sin(turn);
    const wire = rail([
      [-42, 10],
      [112, 51 + wave],
      [256, 48 + wave],
      [460, -45],
    ]);
    ribbon(soot, 4.2, wire, 1);
    line(
      soot,
      2.6,
      [
        [-22, 53],
        [102, 65 + wave],
        [224, 59 + wave],
        [483, -38],
      ],
      9,
    );
    for (let j = 0; j < 4; j++) {
      const [x, y] = wire.at(0.2 + j * 0.126);
      const pull = 6 * sin(turn * 3 + j);
      shape(j === 2 ? cream : coal, `M${x} ${y}l14 1L${x - 12 + pull} ${y + 17 + j * 5}L${x - 19} ${y + 9}Z`);
    }
    shape(coal, 'M967 5L814 70L805 95L944 33L955 212L981 219L972 106Z');
    shape(soot, 'M955 19L822 81L825 95L960 39ZM944 23L903 148L917 144L960 33ZM921 81L966 185L966 209L912 95Z');
    shape(coal, 'M898 129L960 103V123L902 146ZM947 23L955 38L916 146L904 143Z');
    line(
      rose,
      3.7,
      [
        [899, 131],
        [935, 118],
        [961, 107],
      ],
      3,
    );
    line(
      soot,
      6,
      [
        [845, 79],
        [932, 42],
        [979, 23],
      ],
      8,
    );
    line(
      coal,
      5,
      [
        [820, 89],
        [743, 67 + wave],
        [678, 34],
        [606, -23],
      ],
      17,
    );
    line(
      soot,
      3,
      [
        [881, 57],
        [791, 42 + wave],
        [708, 11],
        [629, -26],
      ],
      38,
    );
    line(
      cream,
      3,
      [
        [831, 62],
        [876, 44],
        [934, 18],
      ],
      19,
    );
  }

  const roofY = 431;
  function ledges(A, ctx, n) {
    const { shape, line, dot } = A;
    for (const start of [-32, 1504]) {
      const x = start - n * 16;
      if (x > 990 || x + 940 < -12) continue;
      mount([x, roofY]).draw(ctx, () => {
        shape(soot, 'M0 0L929 0L929 17L910 23V140H27V33L0 21Z');
        shape('#573341', 'M20 30L905 25L907 110H35Z');
        shape('#36293c', 'M17 33L923 28L881 48L17 51Z');
        for (let i = 0; i < 15; i++) {
          const v = i * 61;
          if (x + v < -69 || x + v > 966) continue;
          shape(i % 3 ? '#36293c' : '#4c3040', `M${v + 14} 53l52 -3v18l-52 4Z`);
          shape('#2b253a', `M${v + 27} 73l51 -4v17l-52 5Z`);
          if (i % 3 === 0) {
            shape('#9a4443', `M${v + 32} 38h15l4 79h-24Z`);
            shape(coal, `M${v + 35} 37h12l3 81h-14Z`);
          }
        }
        shape('#974244', 'M-3 0L932 -1L929 8L13 17Z');
        shape(rose, 'M0 0H929L893 6L8 11Z');
        for (let i = 0; i < 20; i++) {
          const k = i * 46;
          if (x + k < -68 || x + k > 973) continue;
          shape('#783743', `M${k} 5l12 -5l-5 8l20 10l-40 1Z`);
          line(
            cream,
            3,
            [
              [k + 7, 1],
              [k + 33, -0.5],
              [k + 47, 0.6],
            ],
            33 + i,
          );
        }
        shape(soot, 'M14 24L91 28L35 66L29 94ZM819 23L907 17L909 116L882 51Z');
        shape(copper, 'M-5 2L14 -3L31 0L19 20L1 22ZM889 1L933 -2L926 19L911 36Z');
        line(
          cream,
          6,
          [
            [-5, 1],
            [21, -1],
            [82, 2],
          ],
          27,
        );
        line(
          '#672f42',
          9.2,
          [
            [13, 32],
            [162, 27],
            [266, 23],
          ],
          25,
          [
            [0, 0.48],
            [0.56, 0.92],
          ],
        );
        line(
          rose,
          5.7,
          [
            [599, 29],
            [715, 29],
            [945, 22],
          ],
          225,
          [
            [0.24, 0.65],
            [0.72, 0.86],
          ],
        );
        line(
          cream,
          5.5,
          [
            [873, 0],
            [905, -2],
            [934, -2],
          ],
          332,
        );
        line(
          '#b76056',
          4.3,
          [
            [3, 19],
            [26, 24],
            [132, 25],
          ],
          66,
          [
            [0, 0.38],
            [0.44, 0.96],
          ],
        );
        line(
          soot,
          8,
          [
            [0, 19],
            [137, 24],
            [397, 16],
            [674, 24],
            [912, 20],
          ],
          120,
          [
            [0, 0.32],
            [0.35, 0.49],
            [0.51, 0.87],
            [0.89, 1],
          ],
        );
        for (let i = 0; i < 4; i++) {
          dot('#c86a4b', 14 + i * 299, 13, 3);
          dot(soot, 16 + i * 299, 13, 1.9);
        }
      });
    }
  }

  function catPose(n) {
    const phase = mod(n, 12);
    const run = key(phase, [
      [0, [495, 325, 0.09, 0.95, 1]],
      [3, [495, 345, 0.045, 0.83, 1.13]],
      [6, [495, 336, -0.085, 0.87, 1.07]],
      [9, [495, 301, -0.045, 1, 1]],
      [12, [495, 325, 0.09, 0.95, 1]],
    ]);
    return n < 24 || n >= 72
      ? run
      : key(n, [
          [24, [495, 325, 0.09, 0.95, 1]],
          [27, [492, 351, 0.17, 0.8, 1.19]],
          [29, [490, 351, -0.06, 0.82, 1.13], 'in'],
          [32, [490, 305, -0.32, 0.99, 1], 'linear'],
          [36, [493, 224, -0.27, 1.08, 0.91], 'out'],
          [42, [500, 185, -0.074, 1.15, 0.95]],
          [45, [506, 188, 0.048, 1.13, 0.94], 'in'],
          [50, [511, 249, 0.218, 1.03, 0.97], 'linear'],
          [54, [511, 322, 0.255, 0.94, 1], 'out'],
          [57, [516, 355, 0.095, 0.82, 1.12]],
          [61, [505, 328, -0.04, 0.96, 1]],
          [65, [495, 337, -0.047, 0.89, 1.09]],
          [69, [495, 301, -0.045, 1, 1]],
          [72, [495, 325, 0.09, 0.95, 1]],
        ]);
  }

  function stride(n, fore, near) {
    const phase = mod(n - (fore ? 0 : 5) - (near ? 0 : 2), 12);
    const x = fore ? 685 : 468,
      y = roofY;
    return key(phase, [
      [0, [x, y], 'linear'],
      [5, [x - 80, y]],
      [7, [x - 119, y - 54]],
      [9, [x - 68, y - 78]],
      [11, [x - 10, y - 44], 'in'],
      [12, [x, y]],
    ]);
  }
  function pawAt(n, fore, near) {
    if (n < 24 || n >= 66) return stride(n, fore, near);
    const settle = stride(66, fore, near);
    const cp = stride(24, fore, near);
    if (fore && near)
      return key(n, [
        [24, cp, 'linear'],
        [29, [605, 431]],
        [31, [605, 362]],
        [34, [643, 280], 'out'],
        [40, [765, 228]],
        [43, [786, 235], 'in'],
        [48, [768, 291], 'in'],
        [54, [705, 431], 'linear'],
        [57, [657, 431], 'out'],
        [59, [594, 416]],
        [61, [548, 401]],
        [63, [574, 365]],
        [66, settle],
      ]);
    if (fore)
      return key(n, [
        [24, cp],
        [26, [679, 431], 'linear'],
        [29, [631, 431]],
        [33, [620, 311]],
        [39, [698, 256]],
        [43, [736, 284], 'in'],
        [49, [716, 337], 'in'],
        [56, [688, 431], 'linear'],
        [60, [624, 431]],
        [64, [560, 360]],
        [66, settle],
      ]);
    if (near)
      return key(n, [
        [24, cp],
        [27, [432, 431], 'linear'],
        [32, [352, 431], 'out'],
        [37, [247, 308]],
        [42, [222, 232]],
        [46, [261, 226]],
        [51, [304, 282], 'linear'],
        [54, [361, 356], 'linear'],
        [57, [467, 405], 'linear'],
        [59, [542, 431], 'linear'],
        [63, [478, 431]],
        [66, settle],
      ]);
    return key(n, [
      [24, cp],
      [27, [457, 431], 'linear'],
      [31, [393, 431]],
      [35, [325, 309]],
      [40, [278, 263]],
      [44, [265, 268]],
      [52, [352, 332], 'in'],
      [58, [523, 431], 'linear'],
      [63, [443, 431]],
      [66, settle],
    ]);
  }

  function catLeg(A, ctx, root, tip, fore, near, flight) {
    const { shape, line, ribbon } = A;
    const [x, y] = root,
      [tx, ty] = tip;
    const dx = tx - x,
      dy = ty - y;
    const bend = clamp((193 - Math.hypot(dx, dy)) / 115);
    const fur = near ? soot : slate;
    const joint = [
      x + dx * 0.41 + (fore ? -1 : 1) * (12 + 46 * bend),
      y + dy * 0.48 + 10 * bend + (fore ? 20 * flight : 0),
    ];
    const hock = [x + dx * 0.73 - (fore ? 12 : 33) * bend, ty - 19 - (fore ? 15 : 28) * bend];
    const end = [tx, ty - 10];
    const outer = [root, joint, hock, end];
    ribbon(fur, fore ? 49 : 64, outer, fore ? [1, 0.92, 0.68, 0.47, 0.47] : [1, 1, 0.52, 0.37, 0.34]);
    if (!fore) {
      const cap = [x + 20, y - 9];
      ribbon(fur, 52, [cap, joint, hock], [0.88, 0.72, 0.46]);
    }
    const soft = near ? pelt : tin;
    ribbon(soft, 11, [joint, hock, end], [0, 0.72, 0.12], fore ? -5 : 4);
    const sock = [mix(hock[0], tx, 0.28), mix(hock[1], ty - 10, 0.28)];
    ribbon(near ? cream : '#dc9a6a', 22, [sock, end], [0.86, 1]);
    const point = fore ? -0.095 * flight : 0.29 * flight;
    mount(tip, [0, 0], point, [fore ? 1 : 1 - 0.43 * flight, 1]).draw(ctx, () => {
      const c = near ? cream : '#dc9a6a';
      shape(c, 'M-11 -15L-3 -23L13 -17Q25 -15 24 -6Q25 2 15 0L-5 0L-12 -5Z', [
        near ? '#f9b558' : copper,
        'M-12 -6L5 -6L6 -10L8 -4L27 -8V2H-10Z',
      ]);
      line(
        fur,
        2.7,
        [
          [8, -12],
          [13, -6],
          [13, 0],
        ],
        17,
      );
      line(
        fur,
        2.3,
        [
          [15, -13],
          [20, -9],
          [20, -2],
        ],
        41,
      );
      line(
        fur,
        2,
        [
          [-11, -4],
          [2, 0],
          [19, -1],
        ],
        32,
      );
    });
    if (near) {
      line(soot, 6.4, outer, 46, [
        [0, 0.32],
        [0.46, 0.72],
      ]);
      D.stroke(ctx, [joint, hock, end], { color: soot, width: 3.6, seed: 211, offset: 14, spans: [[0.21, 0.73]] });
      if (flight > 0.35) {
        D.stroke(ctx, [root, joint, hock], {
          color: cream,
          width: 3.2,
          seed: 234,
          offset: fore ? -16 : 16,
          spans: [
            [0.12, 0.38],
            [0.43, 0.74],
          ],
        });
      }
    }
  }

  function catHead(A, ctx, n, flight, p) {
    const { shape, dot, line } = A;
    const wind = 4 * flight + 3 * sin((n * tau) / 24);
    // Collar, ring and bell rotate on separate hinges.
    shape(storm, 'M-85 -31L-62 -50L-23 7L-26 46L-51 52L-51 28Z');
    shape(mint, 'M-72 -36L-61 -47Q-60 3 -23 37L-31 47Q-72 20 -72 -36Z');
    line(
      soot,
      4,
      [
        [-71, -47],
        [-64, 5],
        [-31, 49],
      ],
      52,
    );
    const bellSwing = key(mod(n - 3 * p.lag, 96), [
      [0, 0.33],
      [25, 0.33],
      [31, 0.98],
      [41, 0.8],
      [53, 0.52],
      [58, -0.39],
      [64, 0.65],
      [72, 0.33],
      [96, 0.33],
    ]);
    mount([-35, 39], [0, 0], bellSwing).draw(ctx, () => {
      shape(soot, 'M-4 0H4L6 16H-5Z');
      dot(flame, 0, 21, 11, 12);
      shape('#e45b2d', 'M-11 20L6 18L11 16L8 28L-6 32Z');
      dot(cream, 3, 14, 3.2, 2.4, -0.45);
      dot(soot, -1, 24, 3.8);
      line(
        soot,
        2.5,
        [
          [-10, 20],
          [0, 19],
          [11, 18],
        ],
        26,
        undefined,
        1,
      );
    });
    shape(pelt, `M4 -31L6 ${-81 + wind}L39 -43L34 -12Z`);
    shape(copper, 'M15 -63L31 -43L27 -32Z');
    shape(
      soot,
      `M-62 -26L-91 ${-82 + wind}Q-50 ${-71 + wind} -22 -47Q8 -56 33 -42Q48 -29 55 -7L75 1L70 14L61 19Q49 40 26 44L-1 39L-17 48L-26 41L-37 43L-52 27L-65 30L-59 16L-80 15L-59 0Z`,
      [pelt, 'M-82 -79L-38 -60L-21 -36L17 -51L37 -31L11 -33L24 -28L-5 -24L-24 3L-16 -19L-41 7L-38 -16L-55 -10Z'],
      [cream, 'M-46 17L-25 23L-14 12L-1 16L11 6L32 0L46 -20L58 -4L81 1L81 50L7 58L-42 45L-26 34Z'],
      ['#f0ad60', 'M-20 28L7 31L8 22L24 29L48 29L58 18L69 24L54 54L-16 56Z'],
    );
    shape(copper, `M-78 ${-71 + wind}L-40 -50L-56 -47L-47 -38L-62 -38L-58 -26Z`);
    shape(rose, 'M-73 -62L-56 -51L-62 -50L-53 -40L-65 -45Z');
    // Eye is cut into the dark plane. The raised lid sharpens at takeoff.
    const eye = key(n, [
      [0, 1],
      [24, 1],
      [27, 0.48],
      [33, 1],
      [46, 0.91],
      [54, 1],
      [57, 0.21],
      [61, 1],
      [96, 1],
    ]);
    mount([24, -12], [24, -12], -0.025, [1, eye]).draw(ctx, () => {
      shape('#ffc742', 'M2 -21Q19 -24 38 -14L41 -4Q16 1 2 -21Z');
      shape(cream, 'M10 -14L23 -8L39 -7Q23 1 10 -14Z');
      dot(soot, 33, -12, 4.9, 8.4, -0.29);
      dot(milk, 36, -15, 2.25);
    });
    line(
      cream,
      2.5,
      [
        [9, -28],
        [27, -23],
        [37, -17],
      ],
      76,
      [
        [0.13, 0.53],
        [0.61, 0.87],
      ],
    );
    shape(soot, 'M59 -4L75 0L73 8L67 10Z');
    line(
      soot,
      3.1,
      [
        [68, 7],
        [62, 14],
        [43, 18],
        [32, 17],
      ],
      16,
    );
    line(
      soot,
      3.4,
      [
        [64, 17],
        [58, 25],
        [46, 28],
      ],
      17,
    );
    line(
      '#ffca73',
      3.8,
      [
        [-8, -43],
        [18, -48],
        [39, -38],
        [54, -14],
      ],
      19,
      [
        [0, 0.21],
        [0.3, 0.67],
        [0.76, 1],
      ],
    );
    line(
      soot,
      4.2,
      [
        [-75, -31],
        [-35, -28],
        [-5, -19],
      ],
      29,
    );
    line(
      cream,
      3.1,
      [
        [-90, -76],
        [-65, -72],
        [-39, -59],
        [-4, -49],
      ],
      37,
      [
        [0, 0.28],
        [0.46, 0.69],
      ],
    );
    line(
      tin,
      3.7,
      [
        [-53, -5],
        [-37, -9],
        [-11, -22],
      ],
      61,
    );
    line(
      soot,
      3.1,
      [
        [40, 37],
        [15, 44],
        [-22, 36],
        [-44, 46],
      ],
      311,
      [
        [0, 0.39],
        [0.42, 0.71],
      ],
    );
    for (let i = 0; i < 3; i++) {
      line(
        cream,
        1.7,
        [
          [39, 9 + i * 4],
          [4, 7 + i * 10],
          [-62 - i * 12, -1 + i * 18],
        ],
        49 + i,
      );
      line(
        cream,
        1.5,
        [
          [66, 11 + i],
          [87, 15 + i * 5],
          [101, 24 + i * 9],
        ],
        59 + i,
      );
      dot(soot, 41 + i * 5, 9 - i * 2, 0.97);
    }
  }

  function catBody(A, ctx, pose, n, flight, p, nearFore, nearBack) {
    const { shape, ribbon, line, trail } = A;
    const [x, y, r, sx, sy] = pose;
    const body = mount([x, y], [0, 0], r, [sx, sy]);
    const baseTail = body.point([-103, -34]);
    const tail = [[...baseTail]];
    for (let i = 1; i <= 7; i++) {
      const u = i / 7,
        delayed = mod(n - 6 * u * p.lag, 96);
      const [lift, curve] = key(delayed, [
        [0, [67, 0.24]],
        [24, [67, 0.24]],
        [30, [110, -0.09]],
        [40, [23, 0.1]],
        [46, [59, -0.35]],
        [53, [133, -0.7]],
        [58, [162, -0.18]],
        [66, [26, 0.56]],
        [72, [67, 0.24]],
        [96, [67, 0.24]],
      ]);
      const a = (delayed * tau) / 24;
      tail.push(
        add(
          baseTail,
          -210 * u + 32 * u * curve,
          -lift * u + 17 * sin(a + u * 8) * u + 47 * sin(u * PI) * curve - 26 * sin(2 * PI * u) * u,
        ),
      );
    }
    ribbon(soot, 36, tail, [1, 0.94, 0.75, 0.7, 0.62, 0.59, 0.02]);
    line(
      soot,
      8,
      tail,
      716,
      [
        [0, 0.72],
        [0.77, 1],
      ],
      [1, 1, 1, 0.04],
    );
    D.stroke(ctx, tail, {
      color: pelt,
      seed: 221,
      width: 7,
      offset: 6,
      spans: [
        [0.08, 0.5],
        [0.54, 0.91],
      ],
    });
    const t = rail(tail);
    ribbon(cream, 17, [t.at(0.8), t.at(0.89), t.at(0.94), t.at(1)], [1, 0.93, 0.81, 0.01]);
    line(cream, 6, tail, 606, [[0.84, 0.98]]);
    trail(soot, 3.9, tail.slice(4), 425, 8, 4);
    body.draw(ctx, () => {
      shape(
        soot,
        'M-139 -4Q-152 -57 -96 -61Q-48 -62 -16 -52Q41 -45 83 -55L118 -38L120 26Q86 56 43 46L-25 29Q-42 34 -70 45Q-116 66 -139 -4Z',
        [pelt, 'M-165 -82L130 -72L75 -24L87 -34L33 -31L56 -38L-36 -34L-17 -45L-72 -35L-45 -48L-149 -31Z'],
        [cream, 'M-36 28L7 26L-4 18L51 27L38 13L91 23L83 12L122 24L115 46L78 64L-10 58Z'],
      );
      shape(slate, 'M-128 -40L-86 -58L-96 -51L-60 -54L-104 -39L-87 -49ZM17 -45L72 -53L61 -46L23 -39Z');
      line(
        soot,
        6.9,
        [
          [-143, -5],
          [-134, -39],
          [-102, -60],
          [-51, -59],
          [18, -49],
          [88, -55],
        ],
        393,
        [
          [0, 0.26],
          [0.31, 0.53],
          [0.58, 0.87],
        ],
      );
      line(
        cream,
        3.6,
        [
          [-122, -50],
          [-93, -61],
          [-26, -55],
          [23, -48],
          [71, -57],
        ],
        172,
        [
          [0, 0.28],
          [0.39, 0.67],
          [0.81, 0.94],
        ],
      );
      line(
        soot,
        6,
        [
          [-97, 41],
          [-42, 32],
          [-18, 30],
          [26, 42],
          [62, 49],
        ],
        189,
        [
          [0.11, 0.47],
          [0.62, 0.92],
        ],
      );
      line(
        pelt,
        5.2,
        [
          [-23, 26],
          [21, 33],
          [54, 37],
        ],
        302,
      );
    });
    catLeg(A, ctx, body.point([-100, -5]), nearBack, false, true, flight);
    body.draw(ctx, () => {
      shape(soot, 'M-128 -32Q-145 -5 -128 19L-76 48L-41 23L-84 -19Z');
      line(
        pelt,
        6.3,
        [
          [-106, -27],
          [-82, -10],
          [-60, 11],
          [-44, 20],
        ],
        55,
      );
      line(
        slate,
        3.7,
        [
          [-116, -31],
          [-91, -22],
          [-74, -8],
        ],
        225,
      );
    });
    catLeg(A, ctx, body.point([80, 5]), nearFore, true, true, flight);
    body.draw(ctx, () => {
      line(
        pelt,
        8.2,
        [
          [-78, 0],
          [-18, 2],
          [9, 14],
          [57, 19],
        ],
        623,
        [
          [0.01, 0.43],
          [0.47, 0.96],
        ],
      );
      line(
        slate,
        4.3,
        [
          [-62, -26],
          [-32, -27],
          [39, -22],
        ],
        426,
        [
          [0.01, 0.35],
          [0.51, 0.71],
        ],
      );
      line(
        pelt,
        5.8,
        [
          [40, -21],
          [81, -4],
          [91, 20],
        ],
        229,
      );
    });
    const head = body.point([132, -15 - 7 * flight]);
    mount(head, [0, 0], r * 0.43 - 0.036 + flight * 0.06).draw(ctx, () => catHead(A, ctx, n, flight, p));
  }

  function cinders(A, n, bad) {
    const { line, trail, shape } = A;
    for (const [start, world, sign] of [
      [30, 875, -1],
      [54, 1558, 1],
    ]) {
      const f = n - start;
      if (f < 0 || f > 23) continue;
      const x = world - 16 * n;
      const lift = Math.sin((Math.PI * f) / 24);
      for (let i = 0; i < 13; i++) {
        const a = f / 24,
          u = i / 13;
        const dx = (i % 3 ? sign : -sign) * u * (9 + f * 10);
        const dy = lift * (24 + ((i * 37) % 77)) * (1 - a);
        const px = x + dx,
          py = 431 - dy;
        const w = (1 - a) * (i % 2 ? 5 : 8);
        shape(i % 2 ? cream : rose, `M${px} ${py}l${-w} ${w}l${2 * w} ${w * 0.31}Z`);
      }
      if (f < 11)
        trail(
          cream,
          10 * (1 - f / 11),
          [
            [x, 431],
            [x - 36, 411],
            [x - 91, 376],
          ],
          719,
          20,
        );
      if (!bad && f < 17)
        line(
          cream,
          5,
          [
            [x + 33, 430],
            [x - 24, 433],
            [x - 55, 428],
          ],
          70,
        );
    }
  }

  const runFrame = (n) =>
    expose(n, {
      ones: [
        [0, 23],
        [30, 41],
        [48, 65],
        [72, 95],
      ],
    });
  function copperRun(ctx, n, p, bad) {
    const A = atelier(ctx, p, soot);
    const frame = runFrame(n);
    // The running pans follow world time. Four frames keep the exact same
    // contact in world space as the body settles on a separate exposure.
    const flight = key(n, [
      [0, 0],
      [30, 0],
      [37, 1],
      [48, 1],
      [54, 0],
      [96, 0],
    ]);
    const pose = catPose(frame);
    const [x, y, r, sx, sy] = pose;
    const body = mount([x, y], [0, 0], r, [sx, sy]);
    const nearFore = pawAt(n, true, true);
    if (n >= 54 && n <= 57) nearFore[0] = bad ? 705 : 1569 - 16 * n;
    const nearBack = pawAt(n, false, true);
    rooftops(A, ctx, n);
    ledges(A, ctx, n);
    const ground = clamp((y - 220) / 113);
    if (ground) {
      const left = Math.max(x - 140 * ground, (n < 32 ? -32 : 1504) - n * 16);
      const right = Math.min(x + 190 * ground, (n < 32 ? 897 : 2433) - n * 16);
      const shade = [
        [left, 433],
        [(left + right) / 2, 433],
        [right, 433],
      ];
      if (left < right && (n < 32 || n >= 54)) A.line(soot, 11 * ground, shade, 18);
    }
    cinders(A, n, bad);
    if (!bad) {
      const arc = [
        [x - 370, y + 42],
        [x - 268, y - 27],
        [x - 176, y - 60],
        [x - 72, y - 53],
      ];
      A.trail('#ffdf90', 11 * flight + 1.5, arc, 85, 20, 8);
      if (flight > 0.04) {
        const reach = [7, 5, 3, 1, 0].map((dt) => {
          const [px, py] = pawAt(n - dt, false, true);
          return [px - 16 * dt, py - 4];
        });
        A.trail(soot, 10 * flight, reach, 91, 22, 8);
        const track = [10, 7, 5, 3, 0].map((dt) => {
          const [cx, cy, cr, cxScale, cyScale] = catPose(n - dt);
          const spine = mount([cx - 16 * dt, cy], [0, 0], cr, [cxScale, cyScale]);
          return spine.point([-118, -35]);
        });
        A.trail('#ffcb61', 8 * flight, track, 341, 18, 5);
        A.trail(
          cream,
          6 * flight,
          [
            [x - 320, y + 67],
            [x - 214, y + 47],
            [x - 143, y + 41],
          ],
          941,
          13,
          5,
        );
        A.trail(
          cream,
          6 * flight,
          reach.map(([tx, ty]) => [tx, ty + 19]),
          187,
          15,
          5,
        );
      }
    }
    catLeg(A, ctx, body.point([-86, 0]), pawAt(n, false, false), false, false, flight);
    catLeg(A, ctx, body.point([67, -3]), pawAt(n, true, false), true, false, flight);
    catBody(A, ctx, pose, frame, flight, p, nearFore, nearBack);
    if (bad) {
      // These ruled marks keep the same spacing even on the way down.
      for (let i = 0; i < 11; i++) {
        const h = y - 112 + i * 22;
        const end = x - (i % 3) * 76;
        A.ribbon(
          i % 3 === 0 ? cream : soot,
          4.7,
          [
            [end - 362, h],
            [end, h],
          ],
          [0.1, 1, 1, 0.1],
        );
      }
    }
  }

  // SOUNDING
  const deep = '#0c253a',
    cobalt = '#173b53',
    reef = '#306073',
    sea = '#327c8b',
    pool = '#56a2a3',
    jade = '#81c5b8',
    mist = '#b5ddd0',
    salt = '#fff7df',
    ice = '#d4ecda',
    foam = '#f1f7df',
    buoy = '#f2502f';

  function fjord(A, ctx, n) {
    const { wash, shape, line, dot } = A;
    const t = (n * tau) / 144;
    wash('#9bcfcd');
    shape('#c6e3d2', 'M-9 95Q130 28 306 35L253 47L592 -2H969V483H-9Z');
    shape('#eef0d4', 'M-22 198L312 105L251 133L740 64L685 71L960 9V483H-22Z');
    shape(salt, 'M-12 186L289 115L176 146L539 107L452 129L600 122L971 59V403H-8Z');
    shape(
      mist,
      'M-7 215L64 178L102 193L135 180L181 214L251 202L389 261L593 238L746 194L789 214L837 185L853 190L901 146L933 172L972 139V410H-7Z',
      [
        ice,
        'M15 143L76 169L25 208L45 203L19 223L33 200L-4 229ZM108 160L135 157L157 185L136 193L121 207L119 190ZM819 130L936 121L896 165L877 206L880 181L847 209ZM908 142L944 136L975 144L945 184Z',
      ],
    );
    shape(
      '#80b6b0',
      'M-12 235L49 207L132 240L161 230L266 266L419 284L625 238L701 261L771 219L799 232L875 207L925 173L972 177V409H-12Z',
    );
    shape(
      '#589094',
      'M-8 222L41 216L55 231L90 241L93 255L168 274L224 278L282 307L514 325L649 276L706 288L784 256L856 247L929 196L970 201V411H-8Z',
    );
    shape(
      reef,
      'M-8 245L27 246L44 261L49 278L76 283L74 296L88 299L97 315L142 319L149 338L274 361L463 390L650 357L773 324L824 318L842 300L894 287L934 259L964 264V416H-8Z',
    );
    shape(
      cobalt,
      'M-6 273L20 274L33 311L66 329L92 338L110 362L-8 387ZM870 347L889 313L909 320L930 296L959 285L968 377Z',
    );
    for (let i = 0; i < 12; i++) {
      const x = i % 2 ? 819 + mod(i * 17, 155) : mod(i * 23, 114);
      const y = 216 + mod(i * 41, 122);
      line(
        i % 3 ? mist : ice,
        2.7,
        [
          [x - 9, y + 25],
          [x, y + 5],
          [x + 9, y - 2],
        ],
        141 + i,
      );
    }
    // Thin ranks of spruce break up the two near cliffs.
    for (let i = 0; i < 27; i++) {
      const x = i % 2 ? 893 + mod(i * 17, 78) : mod(i * 23, 92);
      const y = x < 100 ? 277 + x * 0.78 : 326 - (x - 887) * 0.54;
      const h = 8 + mod(i * 37, 29);
      shape(cobalt, `M${x} ${y - h}l5 ${h * 0.66}l-3 -1l5 ${h * 0.57}h-15l5 ${-h * 0.54}l-3 1Z`);
    }
    shape('#69b4b4', 'M-2 359Q506 328 965 352V540H-2Z');
    shape(sea, 'M-3 382L196 370L170 378L657 354L938 364L784 376L961 373V540H-3Z');
    for (let i = 0; i < 20; i++) {
      const x = mod(149 * i, 943) + 11 * sin(t + i);
      const y = 358 + mod(i * 27, 38);
      line(
        i % 3 ? mist : salt,
        2.5,
        [
          [x - 13, y + 1],
          [x, y],
          [x + 39, y - 3],
        ],
        i + 22,
      );
    }
    line(
      mist,
      8,
      [
        [313, 93],
        [555, 61],
        [846, 13],
      ],
      133,
      [
        [0, 0.36],
        [0.43, 0.65],
        [0.7, 0.92],
      ],
    );
    // A flock crossing the glacier gives the rising body a measure of scale.
    for (let i = 0; i < 8; i++) {
      const x = mod(177 * i + n * (i % 2 ? 7 : 14), 1008) - 24;
      const y = 64 + mod(i * 47, 179) + 13 * sin(t + i * 0.76) - 25 * sin(t * 2);
      const wing = 4 + 10 * sin(t * 7 + i);
      mount([x, y], [0, 0], 0.18 * sin(t * 2 + i), 0.46 + (i % 3) * 0.32).draw(ctx, () => {
        shape(
          i % 2 ? cobalt : reef,
          `M-24 ${-wing}Q-12 ${-wing - 3} 0 0Q10 ${-wing - 3} 22 ${-wing + 4}Q9 ${-wing} 3 4L-3 3Q-11 ${-wing} -24 ${-wing}Z`,
        );
        dot(i % 2 ? cobalt : reef, 2, 2, 3, 1);
      });
    }
  }

  function seaState(n) {
    return key(n, [
      [0, 0.05],
      [20, 0.36],
      [40, 0.9],
      [58, 0.45],
      [74, 0.12],
      [81, 1],
      [93, 0.9],
      [108, 0.38],
      [124, 0.08],
      [144, 0.05],
    ]);
  }
  function wave(A, n, k) {
    const { shape, line, ribbon } = A;
    const t = (n * tau) / 144,
      base = [395, 433, 473, 526][k];
    const waveAt = (x) =>
      base +
      (6 + 2 * k) * sin(t * (3 - (k % 2)) + x * 0.021 + 2 * k) +
      5 * cos(4 * t + x * 0.047) -
      seaState(n) * (7 + 2 * k) * sin(t * 5 + x * 0.036 + k);
    const points = [];
    for (let x = -36; x <= 1010; x += 41) points.push([x, waveAt(x)]);
    const edge = rail(points);
    const sections = [];
    for (let i = 0; i <= 100; i++) sections.push(edge.at(i / 100));
    shape([reef, sea, cobalt, deep][k], `M-36 620L${sections.join('L')}V620Z`);
    ribbon([mist, jade, pool, reef][k], 11 + 4 * k, edge, (t) => 0.58 + 0.38 * sin(t * 33 + k), 6);
    for (let i = 0; i < 9; i++) {
      const x = mod(i * 116 + 58 * k, 993) + 13 * sin(3 * t + i);
      const r = 30 + 16 * sin(t * 4 + i * 1.7);
      const y = waveAt(x);
      const c = k === 1 ? foam : [salt, ice, mist, jade][k];
      line(
        c,
        5 + k,
        [
          [x - r, waveAt(x - r) + 2],
          [x, y],
          [x + r, waveAt(x + r)],
          [x + 65, waveAt(x + 65) + 5],
        ],
        495 + i,
        i % 3
          ? [
              [0, 0.61],
              [0.72, 1],
            ]
          : undefined,
      );
      line(
        k % 2 ? reef : deep,
        5.7,
        [
          [x - 49, y + 38],
          [x, y + 25],
          [x + 74, y + 34],
        ],
        610 + i,
        [
          [0, 0.62],
          [0.73, 0.95],
        ],
      );
      if (i % 2)
        line(
          c,
          3.1,
          [
            [x - 14, y + 18],
            [x + 12, y + 14],
            [x + 36, y + 15],
          ],
          710 + i,
        );
    }
    return waveAt;
  }

  function whalePose(n) {
    return key(n, [
      [0, [106, 844, -1.03]],
      [18, [181, 735, -1.07], 'linear'],
      [21, [202, 681, -1.03], 'linear'],
      [31, [289, 531, -0.951], 'linear'],
      [39, [354, 388, -0.817], 'out'],
      [48, [416, 276, -0.605], 'out'],
      [55, [475, 230, -0.426], 'out'],
      [61, [531, 215, -0.256]],
      [66, [569, 217, -0.128], 'in'],
      [70, [591, 225, 0.03], 'in'],
      [74, [617, 256, 0.191], 'linear'],
      [75, [625, 287, 0.248], 'hold'],
      [79, [629, 297, 0.264], 'in'],
      [85, [688, 415, 0.52], 'linear'],
      [92, [728, 578, 0.84], 'linear'],
      [104, [786, 810, 0.79]],
      [111, [798, 954, 0.54]],
      [144, [106, 844, -1.03]],
    ]);
  }

  function fluke(A, ctx, n, p, body) {
    const { shape, line, dot, trail } = A;
    const swing = key(mod(n - 4 * p.lag, 144), [
      [0, -0.22],
      [38, -0.46],
      [52, -0.16],
      [62, 0.04],
      [74, 0.23],
      [83, -0.19],
      [98, 0.25],
      [144, -0.22],
    ]);
    body.draw(ctx, () => {
      mount([-282, -2], [0, 0], swing).draw(ctx, () => {
        shape(
          cobalt,
          'M38 -24L0 -24Q-46 -40 -67 -86L-98 -96L-122 -118Q-128 -92 -118 -51L-100 -11L-78 -3L-91 8Q-128 27 -168 74Q-119 75 -74 59Q-34 32 -2 24L35 17Z',
          [reef, 'M13 -14L-33 -25L-48 -49L-104 -99L-117 -135H11ZM-181 69L-113 44L-58 25L-36 25L-53 73Z'],
          [deep, 'M-144 -102L-90 -62L-59 -20L-11 -6L-84 3L-155 41Z'],
        );
        shape(ice, 'M-120 -107L-100 -83L-103 -63L-115 -77ZM-155 70L-112 45L-77 34L-96 49L-68 46L-103 61Z');
        line(
          deep,
          6.6,
          [
            [-122, -115],
            [-118, -50],
            [-94, -9],
            [-77, -3],
          ],
          312,
          [
            [0, 0.46],
            [0.52, 0.89],
          ],
        );
        line(
          deep,
          5.3,
          [
            [-165, 73],
            [-92, 63],
            [-49, 43],
            [-4, 24],
          ],
          113,
          [
            [0, 0.58],
            [0.66, 0.91],
          ],
        );
        line(
          salt,
          4.5,
          [
            [-122, -115],
            [-95, -92],
            [-66, -85],
            [-52, -67],
          ],
          316,
        );
        for (let i = 0; i < 7; i++) dot(mist, -97 + i * 6, 41 - i * 2 + (i % 2) * 4, 1 + (i % 3));
        trail(
          foam,
          11,
          [
            [-144, 99],
            [-110, 67],
            [-39, 26],
          ],
          918,
          13,
          6,
        );
      });
    });
  }

  function pectoral(A, ctx, n, p) {
    const { shape, line, dot, trail } = A;
    const angle = key(mod(n - 5 * p.lag, 144), [
      [0, 0.35],
      [26, 0.31],
      [39, 0.23],
      [54, 0.16],
      [66, -0.14],
      [72, -0.14],
      [81, 0.19],
      [98, -0.31],
      [144, 0.35],
    ]);
    mount([78, 44], [0, 0], angle).draw(ctx, () => {
      shape(
        deep,
        'M36 -8Q26 34 -24 58L-47 76L-96 96L-139 109L-130 103L-173 113L-169 109L-222 108Q-248 102 -254 89L-235 88L-241 83L-208 82L-190 77L-175 79L-155 65L-134 63L-119 47L-88 44L-68 27L-41 24L-22 4Q1 -21 36 -8Z',
        [mist, 'M39 -1L38 47L-202 149H-278V85L-221 86L-191 93L-136 81L-97 66L-61 53L-57 44L-26 46Z'],
        [
          foam,
          'M25 0L-13 55L-39 54L-62 70L-179 110L-220 105L-173 95L-188 90L-136 81L-130 71L-86 55L-76 46L-38 29L-20 3Z',
        ],
      );
      shape(reef, 'M-7 -11Q-25 -1 -49 27L-25 15L-34 32L-12 21L21 -8L1 -6Z');
      line(
        deep,
        6.7,
        [
          [-252, 89],
          [-214, 109],
          [-166, 108],
          [-91, 89],
          [-26, 59],
          [5, 41],
        ],
        228,
        [
          [0, 0.17],
          [0.21, 0.48],
          [0.55, 0.73],
          [0.81, 0.95],
        ],
      );
      line(
        salt,
        7,
        [
          [-237, 87],
          [-177, 95],
          [-142, 87],
          [-115, 66],
        ],
        957,
        [
          [0, 0.49],
          [0.53, 0.98],
        ],
      );
      line(
        reef,
        4,
        [
          [-173, 97],
          [-120, 82],
          [-68, 58],
          [-29, 27],
        ],
        181,
        [
          [0.06, 0.31],
          [0.38, 0.67],
          [0.79, 0.94],
        ],
      );
      for (let i = 0; i < 16; i++) {
        const x = -216 + i * 12;
        const y = 95 - 63 * (i / 16) ** 2 + 5 * sin(i * 1.74);
        dot(i % 3 ? reef : deep, x, y, 1 + (i % 4), 0.7 + (i % 2), -0.4);
      }
      trail(
        ice,
        5.4,
        [
          [-201, 104],
          [-155, 100],
          [-103, 86],
          [-55, 64],
        ],
        611,
        9,
        5,
      );
    });
  }

  function humpback(A, ctx, n, p, frame) {
    if (frame < 16 || frame > 110) return;
    const { shape, line, dot, trail } = A;
    const [x, y, angle] = whalePose(frame);
    const body = mount([x, y], [0, 0], angle);
    fluke(A, ctx, n, p, body);
    body.draw(ctx, () => {
      // The far fin catches cool light before the near fin opens.
      const lift = key(mod(n - 2 * p.lag, 144), [
        [0, -0.2],
        [32, -0.3],
        [52, 0.06],
        [73, 0.21],
        [91, 0.08],
        [144, -0.2],
      ]);
      mount([29, -67], [0, 0], lift).draw(ctx, () => {
        shape(
          cobalt,
          'M-3 36Q-78 -42 -159 -45L-210 -81L-181 -85L-149 -82L-134 -87L-111 -81L-65 -72Q19 -57 43 30Z',
          [reef, 'M-229 -102H39L-58 -68L-113 -68L-134 -75L-183 -71Z'],
        );
        line(
          cream,
          4.5,
          [
            [-207, -82],
            [-157, -82],
            [-132, -86],
            [-73, -74],
          ],
          762,
          [
            [0.01, 0.47],
            [0.53, 0.88],
          ],
        );
      });
      const silhouette =
        'M-324 -15Q-255 -18 -206 -51Q-154 -79 -156 -110Q-142 -111 -118 -92L-104 -87Q-11 -116 76 -108Q182 -110 249 -94Q296 -85 316 -63L327 -45Q345 -36 335 -12Q334 21 312 42Q244 108 105 111Q17 111 -46 91Q-145 61 -194 45Q-249 28 -318 23Z';
      shape(
        cobalt,
        silhouette,
        [reef, 'M-316 -7L-189 -47L-144 -74L-115 -71L9 -97L-79 -79L129 -86L78 -91L297 -67L196 -125H-278Z'],
        [
          deep,
          'M-330 5L-239 9L-148 -26L-181 0L-42 -30L-67 -16L41 -38L2 -16L158 -26L234 -67L185 -30L348 -63L352 132L-330 83Z',
        ],
        [
          reef,
          'M-282 16L-192 24L-149 21L-167 27L-61 33L22 7L111 12L219 -29L333 -44L309 87L127 127L-90 99L-234 58Z',
        ],
        [
          jade,
          'M-270 27L-188 34L-151 30L-103 48L-120 40L-64 51L-35 43L-39 53L28 36L98 34L166 4L330 -38L354 -23L322 101L175 130L-20 124L-211 47Z',
        ],
        [ice, 'M-161 58L-91 52L-53 72L-5 50L29 57L50 42L82 53L138 25L210 0L339 -25L327 97L104 133L-83 90Z'],
        [
          foam,
          'M-5 105L34 74L31 94L89 61L84 92L147 63L126 89L226 49L212 68L314 7L325 -16L345 9L269 96L174 114L51 140Z',
        ],
      );
      shape(
        reef,
        'M153 -72L201 -83L180 -73L243 -80L285 -66L224 -66L237 -61L199 -58L171 -63ZM-182 -46L-133 -71L-161 -47L-143 -51L-203 -25Z',
      );
      shape(deep, 'M163 -54L241 -61L213 -48L197 -49L131 -24L156 -40L99 -34Z');
      // Pleats fan toward the throat, with paper showing through each cut.
      ctx.save();
      ctx.clip(new Path2D(silhouette));
      for (let j = 0; j < 11; j++) {
        const u = j / 10,
          end = [-136 + u * 295, 49 + u * 74];
        const pleat = [
          [329 + 9 * u, -24 + u * 36],
          [255 + 22 * u, -8 + 50 * u],
          [178 + 35 * u, 5 + 77 * u],
          [84 + 91 * u, 33 + 66 * u],
          end,
        ];
        line(
          j < 3 ? reef : sea,
          3.4 - j * 0.1,
          pleat,
          507 + j,
          [
            [0.02, 0.21 + 0.012 * j],
            [0.29, 0.58],
            [0.62, 0.86 - 0.01 * j],
            [0.89, 0.99],
          ],
          [0.5, 0.85, 1, 0.67, 0.2],
        );
      }
      ctx.restore();
      line(
        deep,
        6.8,
        [
          [-253, -26],
          [-209, -50],
          [-163, -83],
          [-155, -109],
          [-127, -99],
          [-104, -87],
        ],
        124,
        [
          [0, 0.26],
          [0.32, 0.66],
          [0.69, 0.94],
        ],
      );
      line(
        deep,
        6.8,
        [
          [-104, -86],
          [-21, -104],
          [74, -108],
          [177, -106],
          [252, -92],
          [310, -72],
          [325, -48],
        ],
        149,
        [
          [0, 0.11],
          [0.14, 0.33],
          [0.36, 0.72],
          [0.8, 0.97],
        ],
      );
      line(
        ice,
        5,
        [
          [5, -105],
          [108, -109],
          [186, -102],
          [279, -86],
        ],
        128,
        [
          [0, 0.42],
          [0.49, 0.68],
          [0.71, 0.96],
        ],
      );
      line(
        salt,
        4,
        [
          [220, -98],
          [278, -85],
          [311, -63],
        ],
        563,
      );
      line(
        deep,
        5.8,
        [
          [329, -42],
          [337, -8],
          [326, 26],
          [312, 41],
          [251, 82],
          [134, 110],
          [22, 105],
        ],
        829,
        [
          [0, 0.18],
          [0.31, 0.67],
          [0.71, 0.82],
          [0.87, 0.96],
        ],
      );
      line(
        reef,
        8.8,
        [
          [-225, 35],
          [-158, 52],
          [-97, 66],
          [-41, 92],
          [20, 105],
        ],
        791,
        [
          [0.05, 0.25],
          [0.32, 0.62],
          [0.69, 0.98],
        ],
      );
      // The upper lip breaks before the eye. Heavy ink sits on the lower turn.
      shape(deep, 'M119 0L169 -14Q257 -47 333 -40Q264 -35 213 -20L146 0L176 2L119 15L94 7Z');
      line(
        deep,
        9.5,
        [
          [123, 0],
          [209, -24],
          [287, -36],
          [333, -36],
        ],
        421,
        [
          [0, 0.62],
          [0.66, 0.88],
          [0.92, 1],
        ],
      );
      line(
        foam,
        3.9,
        [
          [179, -9],
          [239, -25],
          [318, -39],
        ],
        163,
        [
          [0, 0.29],
          [0.33, 0.78],
          [0.87, 0.94],
        ],
      );
      line(
        mist,
        2,
        [
          [122, -5],
          [162, -16],
          [181, -22],
        ],
        325,
      );
      shape(cobalt, 'M76 8L97 -5L126 -5L113 11L103 17L68 30L86 10Z');
      shape(ice, 'M85 9Q100 -4 116 6Q103 17 85 9Z');
      dot(deep, 103, 6, 8, 7);
      dot('#d4945a', 104, 7, 4.2);
      dot(deep, 105, 7, 3.1);
      dot(salt, 107, 4, 2.2);
      line(
        deep,
        3.8,
        [
          [81, 9],
          [95, 3],
          [114, 3],
          [130, -1],
        ],
        459,
      );
      line(
        deep,
        3.6,
        [
          [76, 17],
          [99, 18],
          [119, 10],
        ],
        156,
      );
      line(
        mist,
        2.6,
        [
          [55, 5],
          [92, -13],
          [132, -14],
        ],
        665,
        [
          [0.01, 0.28],
          [0.39, 0.66],
        ],
      );
      // Uneven barnacle ridges under the jaw and along the rostrum.
      for (const [x, y, r] of [
        [255, -94, 4],
        [272, -89, 6],
        [284, -85, 4],
        [301, -76, 5],
        [318, -60, 6],
        [329, -46, 4],
        [334, -22, 5],
        [331, 11, 6],
        [321, 23, 5],
        [309, 38, 7],
        [289, 56, 4],
      ]) {
        dot(cobalt, x, y, r + 2, r * 0.84, 0.32);
        dot(jade, x + 1, y - 1, r * 0.75, r * 0.49, 0.21);
        dot(ice, x + 2, y - 2, r * 0.52, r * 0.37, 0.21);
      }
      for (let i = 0; i < 53; i++) {
        const u = i / 53,
          x = -89 + u * 375;
        const y = -60 + sin(1.1 * i) * 7 + cos(0.35 * i) * 11 - 24 * sin(2.1 * u);
        if (i % 9 < 6) dot(i % 3 ? jade : mist, x, y, 1 + (i % 3) * 0.9, 0.8 + (i % 2), -0.21);
      }
      for (let i = 0; i < 13; i++) {
        const x = -161 + i * 13,
          y = -25 + 11 * sin(i * 0.6);
        line(
          i % 3 ? reef : jade,
          2 + (i % 2),
          [
            [x, y],
            [x + 14, y + 8],
            [x + 18, y + 12],
          ],
          191 + i,
        );
      }
      line(
        mist,
        6.4,
        [
          [-243, -29],
          [-195, -56],
          [-156, -97],
        ],
        424,
        [
          [0.08, 0.42],
          [0.47, 0.75],
        ],
      );
      trail(
        reef,
        14,
        [
          [-179, -31],
          [-119, -66],
          [-34, -85],
          [127, -91],
        ],
        777,
        17,
        8,
      );
      trail(
        deep,
        8,
        [
          [-174, 28],
          [-81, 11],
          [29, -37],
          [81, -39],
        ],
        689,
        17,
        8,
      );
      pectoral(A, ctx, n, p);
    });
  }

  function crest(A, ctx, n, start, origin, life, height, direction, front) {
    const { shape, line, trail, dot } = A;
    const a = (n - start) / life;
    if (a < 0 || a >= 1) return;
    const d = direction;
    const rise = Math.min(1, (a + 0.025) * 5.9);
    const strength = rise * (1 - a) ** 1.38;
    const h = height * strength;
    const base = front ? 438 : 389;
    const x = origin + d * (a * 78 - 11);
    const width = (front ? 153 : 191) * (d > 0 ? 0.87 : 1.05) * (0.54 + 1.46 * a);
    const color = front ? foam : ice;
    // The root widens with the wake. The lip tips over as the sheet falls.
    if (h > 6) {
      mount([x, base], [0, 0], 0, [(d * width) / 200, h / 240]).draw(ctx, () => {
        ctx.transform(1, 0, -a * 0.74, 1, 0, 0);
        shape(
          front ? jade : pool,
          'M-52 1Q-17 -16 -38 -78L-19 -62Q-6 -93 -11 -127Q9 -107 14 -49Q31 -86 43 -176L48 -161L59 -187Q52 -127 48 -91Q93 -189 142 -166Q93 -152 89 -82L137 -119L119 -77Q144 -104 188 -95L133 -61L152 -63Q144 -35 201 5Q108 -23 77 -2L49 8L3 3Z',
        );
        shape(
          color,
          'M-69 -1Q-31 -20 -36 -60L-11 -28Q4 -57 -11 -127Q21 -89 19 -54L34 -105L38 -85Q58 -214 95 -227Q74 -193 73 -139L95 -168L62 -72L85 -95L82 -81Q130 -154 168 -140Q121 -115 101 -52L128 -66L117 -39Q169 -99 197 -78Q151 -72 151 -26Q181 -28 217 -1L164 -6L124 3L71 -5L59 4L25 -4L-9 8Z',
        );
        shape(
          front ? mist : jade,
          'M14 -9L49 -75L37 -35L56 -56L37 -12ZM79 -15L104 -44L96 -18L140 -39L109 -14ZM62 -140L84 -199L71 -156Z',
        );
        if (d > 0) shape(color, 'M3 -24Q33 -135 14 -183Q45 -155 45 -96L41 -37Z');
      });
      const arc = [
        [x + d * 3, base - 6],
        [x + d * width * (0.25 + 0.4 * a), base - h * 0.57],
        [x + d * width * (0.49 + 0.6 * a), base - h * 0.95],
        [x + d * width * (0.62 + 0.65 * a), base - h],
      ];
      trail(salt, 12 * strength, arc, 351, 15, 5);
      line(
        color,
        8 * strength,
        [
          [x + d * width * 0.31, base - 16],
          [x + d * width * 0.75, base - h * 0.47],
          [x + d * width * 1.35, base - h * 0.49],
        ],
        122,
        [
          [0.01, 0.36],
          [0.48, 0.98],
        ],
      );
    }
    // Each drop flies on its own arc and returns to the water by the end.
    for (let i = 0; i < 43; i++) {
      const u = clamp((a - (i % 5) * 0.038) / (1 - (i % 5) * 0.038));
      if (u <= 0 || u >= 1) continue;
      const speed = 0.22 + mod(i * 53, 67) / 67;
      const dx = d * (13 + u * 318 * speed);
      const dy = -height * (0.28 + 0.65 * Math.abs(sin(i * 18.4 + d))) * 4 * u * (1 - u);
      const px = origin + dx + (i % 3) * 17,
        py = base + dy;
      const w = (1 - u) * (0.77 + mod(i * 13, 5));
      const c = i % 4 ? color : sea;
      dot(c, px, py, w * 0.66, w * (i % 3 ? 0.98 : 1.64), d * (1.2 - u * 2.3));
    }
    const foot = [
      [x - d * 58, base + 6],
      [x + d * 41, base + 2],
      [x + d * 189, base + 7],
    ];
    line(foam, 16 * (1 - a), foot, 314);
  }

  function dinghy(A, ctx, n, water, p) {
    const { shape, line, dot } = A;
    const t = (n * tau) / 144;
    const heel = key(mod(n - 5 * p.lag, 144), [
      [0, 0.02],
      [35, -0.04],
      [56, 0.12],
      [73, -0.085],
      [86, 0],
      [94, -0.27],
      [101, 0.13],
      [123, -0.08],
      [144, 0.02],
    ]);
    const x = 812 + 16 * sin(t) + 11 * heel,
      y = water(x) + 10;
    mount([x, y], [0, 0], heel + 0.037 * sin(3 * t)).draw(ctx, () => {
      line(
        deep,
        1.8,
        [
          [-71, -32],
          [-33, -19],
          [31, -26],
        ],
        522,
        undefined,
        1,
      );
      line(
        cobalt,
        1.5,
        [
          [43, -85],
          [35, -67],
          [18, -25],
        ],
        612,
        undefined,
        1,
      );
      shape(deep, 'M-79 -37L-66 -29L-39 -24L62 -24L61 -11L47 1L-43 4Z');
      shape(buoy, 'M-76 -33L-39 -22L60 -23L55 -14L-41 -12Z');
      line(
        foam,
        3.5,
        [
          [-74, -38],
          [-40, -25],
          [59, -26],
        ],
        530,
      );
      line(
        deep,
        5,
        [
          [-65, -25],
          [-49, -4],
          [-25, 2],
          [54, -1],
        ],
        229,
        [
          [0, 0.31],
          [0.46, 0.88],
        ],
      );
      shape(deep, 'M28 -26V-53L43 -61L47 -59L38 -37L38 -24ZM55 -28L59 -39H70L73 -22L62 -8Z');
      line(
        deep,
        2.1,
        [
          [38, -37],
          [43, -90],
        ],
        91,
        undefined,
        1,
      );
      shape(buoy, `M43 -87L${67 + 6 * sin(5 * t)} ${-84 + 5 * sin(t * 4)}L42 -76Z`);
      shape(deep, 'M-36 -25L-23 -33L-17 -49L-2 -49L7 -23Z');
      shape(buoy, 'M-27 -33L-18 -51L-20 -63L-13 -68L-4 -63L-7 -52L1 -47L6 -24L-12 -25L-17 -40Z');
      shape('#fdb558', 'M-17 -44L-24 -31L-35 -30L-22 -39L-18 -51L-8 -53L-15 -59L-7 -64Z');
      shape(deep, 'M-22 -58L-15 -60L-15 -55L-21 -52Z');
      dot(salt, -18, -58, 1.25);
      line(
        deep,
        2.1,
        [
          [-35, -28],
          [-39, -33],
          [-40, -46],
        ],
        661,
      );
      dot(salt, -39, -36, 1.7);
      line(
        salt,
        2.8,
        [
          [-10, -24],
          [8, -24],
          [43, -25],
        ],
        223,
      );
      line(
        deep,
        3.4,
        [
          [-33, -18],
          [-20, -15],
          [-8, -16],
        ],
        321,
      );
      line(
        foam,
        3.8,
        [
          [-97, -8],
          [-76, -4],
          [-41, -6],
        ],
        852,
      );
      dot(foam, 61, -3, 2.7);
      dot(mist, 74, -7, 1.7);
      line(
        foam,
        4,
        [
          [-55, 0],
          [-14, 1],
          [29, 2],
          [92, -4],
        ],
        775,
      );
    });
  }

  const whaleFrame = (n) =>
    expose(n, {
      ones: [
        [20, 31],
        [62, 74],
        [79, 91],
      ],
      holds: [[75, 78]],
    });
  function sounding(ctx, n, p, bad) {
    const A = atelier(ctx, p, deep);
    const frame = whaleFrame(n);
    fjord(A, ctx, n);
    wave(A, n, 0);
    if (!bad) {
      crest(A, ctx, n, 19, 318, 53, 290, -1, false);
      crest(A, ctx, n, 20, 301, 44, 192, 1, false);
      crest(A, ctx, n, 75, 650, 58, 446, -1, false);
      crest(A, ctx, n, 75, 697, 51, 436, 1, false);
      if (n >= 26 && n < 73) {
        const strength = key(n, [
          [26, 0],
          [45, 0.89],
          [53, 1],
          [70, 0.11],
          [73, 0],
        ]);
        const [x, y, r] = whalePose(frame);
        const flank = mount([x, y], [0, 0], r);
        const wake = [
          flank.point([-336, 84]),
          flank.point([-346, -43]),
          flank.point([-250, -107]),
          flank.point([-123, -154]),
          flank.point([6, -160]),
        ];
        A.trail(foam, 16 * strength, wake, 482, 32, 10);
        A.trail(ice, 7 * strength, wake.slice(1, 4), 273, 61, 7);
      }
    }
    humpback(A, ctx, n, p, frame);
    if (n > 28 && n < 87) {
      // Runnels leave the near edge, thinning to flying beads.
      const phase = (n - 29) / 58;
      const [x, y, r] = whalePose(frame);
      const body = mount([x, y], [0, 0], r);
      for (let i = 0; i < 31; i++) {
        const u = mod(phase * 3 + i * 0.196, 1),
          xpos = -252 + i * 17;
        const [a, b] = body.point([xpos, 33 + 60 * sin((PI * i) / 31)]);
        const px = a - u * (41 + 12 * sin(i)),
          py = b + u * u * (90 + mod(i * 47, 108));
        const w = (1 - u * 0.8) * 3;
        if (i % 3 === 0)
          A.line(
            foam,
            w,
            [
              [px, py],
              [px - 2, py + 6 + 12 * u],
            ],
            63 + i,
          );
        else A.dot(i % 4 ? foam : pool, px, py, w * 0.8, w * 1.3, 0.34);
      }
    }
    wave(A, n, 1);
    if (!bad) {
      crest(A, ctx, n, 21, 312, 55, 163, -1, true);
      crest(A, ctx, n, 25, 367, 44, 116, 1, true);
      crest(A, ctx, n, 75, 639, 51, 279, -1, true);
      crest(A, ctx, n, 75, 724, 53, 268, 1, true);
    } else if (n > 15 && n < 115) {
      // A surface splash parented to the torso stays glued to the leap.
      const [x, y] = whalePose(frame);
      mount([x, y + 103], [0, 438]).draw(ctx, () => {
        crest(A, ctx, 13, 0, -85, 52, 215, -1, true);
        crest(A, ctx, 13, 0, 32, 52, 215, 1, true);
      });
    }
    const water = wave(A, n, 2);
    dinghy(A, ctx, n, water, p);
    wave(A, n, 3);
    const m = seaState(n);
    A.trail(
      mist,
      10 * m,
      [
        [25, 487],
        [128, 498],
        [186, 481],
        [290, 487],
      ],
      151,
      16,
    );
  }

  globalThis.RezicsStudy = {
    id: 'dryink',
    number: '19',
    name: 'Dry ink animation',
    blurb: 'A few broken strokes give flat shapes depth and carry a gesture past its stop.',
    controls: [
      { id: 'nib', label: 'Nib width', min: 0.4, max: 1.8, value: 1, step: 0.1, unit: '×' },
      { id: 'dry', label: 'Bristle separation', min: 0, max: 1, value: 0.63, step: 0.01, unit: '' },
      { id: 'sweep', label: 'Trailing ink', min: 0, max: 1.6, value: 1, step: 0.1, unit: '×' },
      { id: 'lag', label: 'Follow-through', min: 0, max: 2, value: 1, step: 0.1, unit: '×' },
    ],
    clips: [
      {
        id: 'line-of-flight',
        title: 'Line of flight',
        frames: 120,
        hero: 44,
        events: [30, 36, 44, 48, 55, 86],
        note: 'A gust straightens the kite line. The fist holds for four frames while the hair and split streamers carry the pull.',
        fault: 'Even outlines close every shape and flatten the overlaps.',
        fix: 'Lift the nib across lit edges and press it down at the grip, jaw and sleeve.',
        paint: flights,
      },
      {
        id: 'copper-run',
        title: 'Copper run',
        frames: 96,
        hero: 42,
        events: [27, 32, 42, 54, 57, 65],
        note: 'A rooftop runner clears the alley at dusk. Follow the hind paw’s arc, then watch the leading paw stay planted as the roof slides by.',
        fault: 'Parallel bars cut across the leap and the paw skates over the roof.',
        fix: 'Follow the actual path of the foot and pin it to the moving roof through compression.',
        paint: copperRun,
      },
      {
        id: 'sounding',
        title: 'Sounding',
        frames: 144,
        hero: 58,
        events: [20, 39, 58, 75, 78, 88, 105],
        note: 'A humpback turns above a fishing boat. Its weight stops for four frames on reentry while a second sheet of spray climbs past it.',
        fault: 'A splash attached to the belly rises clear of the water and freezes with the whale.',
        fix: 'Leave the spray at the broken surface and give the falling droplets their own timing.',
        paint: sounding,
      },
    ],
  };
})();

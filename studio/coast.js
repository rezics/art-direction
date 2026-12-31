// SPDX-License-Identifier: AGPL-3.0-only
// Stand at the other end of the bay and let the train cross the picture.
(() => {
  'use strict';
  const { W, H, scenes, rect, ellipse, noise, bump, tau } = RezicsStage;
  const { sin, cos, PI, max, round } = Math;
  const seaside = 198,
    rail = 355,
    sun = [667, 126];
  function sky(d) {
    const { paper, pixel, cel, riso, box, dot, fill, sheet, at, clip } = d;
    const rnd = noise(12);
    if (paper || riso) {
      box(riso ? 'paper' : 'peach', 0, 0, W, H);
      if (paper) sheet('sun', ellipse(...sun, 169), 4, 0);
    } else {
      box(
        d.gradient(
          0,
          0,
          0,
          seaside,
          cel ? ['#4095df', 'sky', 'mist', 'pale'] : ['#605887', 'lilac', 'rose', 'peach', 'cream'],
        ),
        0,
        0,
        W,
        H,
      );
      if (pixel) {
        for (const [y, c] of [
          [6, 'slate'],
          [21, 'lilac'],
          [48, 'rose'],
          [65, 'peach'],
          [86, 'sand'],
        ]) {
          d.pixels.dither(0, y, 480, 7, d.color(c), 0.35);
        }
        dot('peach', ...sun, 93);
        dot('sun', ...sun, 86);
      }
    }
    if (!cel) {
      sheet(riso ? 'red' : 'cream', ellipse(...sun, 76), 6, 0);
      if (pixel) dot('paper', ...sun, 68);
    }
    function bank(x, y, s, spin) {
      at(
        x,
        y,
        0,
        () => {
          if (pixel) {
            for (let i = 0; i < 28; i++) {
              const u = rnd(-112, 112),
                v = (1 - Math.abs(u) / 120) * rnd(-67, 0);
              box(i % 3 ? 'rose' : 'peach', u, v, rnd(25, 75), rnd(5, 14));
              if (i % 3 === 0) box('cream', u, v - 2, rnd(19, 58), 4);
            }
            for (let i = 0; i < 8; i++) box('sand', rnd(-140, 87), rnd(1, 22), rnd(29, 106), rnd(1, 4));
            return;
          }
          const mass =
            'M-139 1Q-128 -11 -102 -12Q-103 -29 -83 -25Q-71 -64 -36 -53Q-24 -98 4 -96Q31 -99 42 -74Q75 -76 75 -39Q101 -40 115 -18Q146 -24 172 -2Z';
          sheet(riso ? 'sky' : 'paper', mass, 6, 0);
          if (cel) {
            clip(mass, () => {
              fill(
                'pale',
                'M-142 1Q-92 -5 -75 -19Q-38 -6 -23 -45Q10 -65 21 -31Q51 -44 69 -17Q101 -3 120 -15L147 1Z',
              );
              fill('mist', 'M-85 4Q-56 -9 -29 -13L-33 -8Q1 -28 21 -15Q43 -19 47 -3L130 1Z');
            });
            for (let i = 0; i < 22; i++) {
              const u = rnd(-123, 129),
                v = -rnd(-4, 22);
              dot(i % 3 ? 'white' : 'pale', u, v, rnd(5, 22), rnd(1, 5));
            }
          }
        },
        s * spin,
        s,
      );
    }
    if (cel) {
      bank(753, 175, 1.73, 1);
      bank(855, 167, 1.14, -1);
      bank(318, 181, 0.91, -1);
      bank(20, 142, 1.3, 1);
      bank(539, 141, 0.39, 1);
      for (let i = 0; i < 24; i++) dot('white', rnd(27, 935), rnd(34, 156), rnd(6, 35), rnd(1, 3.2), -0.08);
    } else {
      bank(24, 128, 1.32, -1);
      bank(320, 136, 0.64, 1);
      bank(525, 65, 0.47, -1);
      bank(883, 109, 1.2, 1);
      if (riso || paper) sheet('paper', 'M503 157Q526 140 555 143Q589 116 608 137L645 137Q664 137 683 157Z', 4, 0);
    }
    sheet(
      paper ? 'gold' : riso ? 'mist' : pixel ? 'lilac' : 'sky',
      'M0 160L41 146L111 169L155 150L237 181L334 139L379 165L423 154L525 187L587 167L671 195L747 179L798 157L838 169L930 115L960 132V265H0Z',
      3,
      0,
    );
    sheet(
      paper ? 'coral' : riso ? 'sky' : pixel ? 'slate' : 'blue',
      'M0 156L69 165L120 156L243 180L327 169L373 182L414 179L528 202H677L772 186L832 163L867 166L932 137L961 144V284H0Z',
      4,
      0,
    );
    // Small discontinuous highlights keep the far shore behind the headland.
    for (let i = 0; i < 89; i++) {
      const x = rnd(703, 969),
        y = seaside - (rnd(1, 28) * (x - 700)) / 244;
      box(i % 6 === 0 ? 'red' : 'paper', x, y, rnd(4, 16), rnd(2, 5));
    }
  }
  function water(d) {
    const { paper, riso, pixel, box, dot, fill, sheet } = d;
    const rnd = noise(212);
    const waterline = paper
      ? 'teal'
      : riso
        ? 'sky'
        : d.gradient(
            0,
            seaside,
            0,
            H,
            pixel ? ['rose', 'lilac', 'slate', 'night'] : ['mint', 'blue', 'teal', 'sea'],
          );
    box(waterline, 0, seaside, W, H - seaside);
    box('paper', 0, seaside, 960, 2);
    if (paper || riso) {
      sheet(riso ? 'slate' : 'blue', 'M0 207Q148 219 309 213T960 213V541H0Z', 5, 0);
      sheet(riso ? 'blue' : 'teal', 'M0 249Q368 215 627 243Q818 260 960 233V540H0Z', 4, 0);
      sheet(riso ? 'teal' : 'sea', 'M0 413Q400 387 550 420Q738 446 960 416V540H0Z', 4, 0);
    }
    for (let i = 0; i < 295; i++) {
      const y = rnd(seaside + 3, 540),
        x = rnd(-26, 949);
      if (y > 309 && y < 414) continue;
      const c = i % 3 ? (riso ? 'paper' : pixel ? 'peach' : 'foam') : riso ? 'teal' : pixel ? 'shade' : 'blue';
      if (paper) dot(c, x, y, rnd(3, 25), rnd(0.45, 2));
      else box(c, x, y, rnd(4, 44), rnd(0.84, 2.4));
    }
    for (let i = 0; i < 79; i++) {
      const y = rnd(198, 318),
        x = sun[0] + rnd(-87, 76);
      box(i % 3 ? 'paper' : riso ? 'red' : 'sun', x, y, rnd(5, 56), rnd(0.91, 3.9));
    }
    if (!riso) fill('foam', 'M22 222L206 240L237 226L268 230L295 226L337 248L0 271Z');
  }
  function cape(d) {
    const { pixel, paper, riso, at, sheet, box, fill, line, dot } = d;
    const rnd = noise(44);
    sheet(
      riso ? 'teal' : pixel ? 'shade' : 'sea',
      'M0 195L46 160L135 154L193 159L218 179L238 182L288 220L207 226L113 244H0Z',
      8,
      0,
    );
    sheet(
      paper ? 'grass' : riso ? 'mist' : pixel ? 'slate' : 'teal',
      'M0 149L92 146L163 152L202 165L217 184L144 170L144 191L95 175L36 199L0 183Z',
      4,
      0,
    );
    for (let i = 0; i < 13; i++) {
      const x = rnd(2, 235),
        y = 212 + rnd(-12, 12);
      fill(i % 3 ? 'teal' : 'ink', [x - 19, y, x - 12, y - 12, x + 7, y - 7, x + 15, y]);
      if (i % 2) box('foam', x, y, 21, 2);
    }
    // Keep the lighthouse white by putting the trees behind it.
    for (const [x, y] of [
      [6, 103],
      [19, 120],
      [83, 137],
      [98, 125],
      [155, 134],
      [209, 152],
    ]) {
      sheet(iShade(x), ellipse(x, y + 16, 8, 23), 3, 0);
    }
    function iShade(x) {
      return x % 2 ? 'sea' : 'teal';
    }
    at(48, 124, 0, () => {
      sheet('cream', rect(-21, 0, 69, 29), 4, 1.4);
      fill('paper', [14, 1, 31, -16, 48, 1]);
      fill('red', [-28, 2, -16, -16, 32, -16, 14, 2]);
      line('ink', 2, [15, 1, 31, -16, 49, 1]);
      for (const u of [-15, -2, 24, 34]) box('night', u, 8, 6, 11);
    });
    at(138, 154, 0, () => {
      const p = 'M-21 0L-13 -82H13L21 0Z';
      sheet('paper', p, 5, 2.1);
      d.clip(p, () => {
        for (const v of [-74, -34]) box('red', -23, v, 51, 19);
        if (!riso && !paper) fill('sand', [4, -84, 11, 1, 24, 1, 22, -85]);
      });
      box('night', -9, -16, 9, 16, 3);
      box('night', -6, -50, 6, 11, 2);
      sheet('ink', rect(-22, -85, 44, 6, 2), 3, 0);
      sheet('gold', rect(-10, -107, 20, 21), 3, 2);
      sheet('red', 'M-17 -107L-3 -121H4L17 -107Z', 4, 2);
      line('ink', 2.3, [0, -118, 0, -127]);
      dot('ink', 0, -128, 2);
      for (const x of [-21, -12, -6, 6, 12, 21]) line('night', 1.5, [x, -96, x, -85]);
      line('night', 1.4, [-21, -96, 21, -96]);
      dot('paper', 0, -97, 6);
    });
    for (let i = 0; i < 14; i++) {
      const x = rnd(-10, 240),
        y = 172 + rnd(0, 24);
      dot(i % 3 ? 'mint' : 'grass', x * 0.82, y, rnd(3, 9), rnd(2, 7));
    }
  }
  function bridge(d) {
    const { riso, paper, pixel, box, sheet, at, line, fill, dot } = d;
    const stone = riso ? 'paper' : paper ? 'cream' : pixel ? 'shade' : 'sand';
    for (let i = -1; i < 5; i++) {
      at(94 + i * 230, 392, 0, () => {
        const arch = 'M-115 -8H115V154H92V104A92 90 0 0 0 -92 104V154H-115Z';
        at(0, 13, 0, () => sheet('ink', arch, 7, 2), 1.03, 1);
        sheet(stone, arch, 8, 2);
        const shadow = riso ? 'teal' : pixel ? 'night' : 'umber';
        line(shadow, 6, 'M-92 152V104A92 90 0 0 1 92 104V152');
        line(riso ? 'blue' : pixel ? 'wood' : 'peach', 4, 'M-103 152V104A103 102 0 0 1 103 104V152');
        for (let j = 0; j <= 14; j++) {
          const a = (j * PI) / 14,
            x = cos(a),
            y = sin(a);
          line(shadow, 1.6, [94 * x, 104 - 93 * y, 104 * x, 104 - 103 * y]);
        }
        fill(shadow, [-10, -3, 10, -3, 7, 21, -7, 21]);
        for (let j = 0; j < 13; j++) {
          const x = (j % 2 ? -1 : 1) * (88 + ((j * 7) % 24));
          box(j % 3 ? shadow : pixel ? 'slate' : 'cream', x, 13 + j * 10, 9, 3);
        }
        sheet(riso ? 'teal' : 'night', rect(95, -9, 40, 18, 2), 4, 0);
        dot('gold', 116, -1, 3);
      });
    }
    sheet(riso ? 'teal' : 'ink', rect(0, rail, W, 31), 5, 0);
    box('cream', 0, rail + 5, W, 5);
    box('shade', 0, rail + 18, W, 6);
    for (let x = 0; x < W; x += 17) {
      box('ink', x, rail - 4, 12, 6);
      dot(riso ? 'paper' : 'sand', x + 3, rail + 20, 2);
    }
    box('ink', 0, rail - 7, W, 4);
    box('cream', 0, rail - 9, W, 2);
  }
  function overhead(d) {
    const { line, box, pixel, sheet } = d;
    // The lower cable remains at the height of the contact shoes.
    for (let i = 0; i < 3; i++) {
      const x = 74 + i * 546;
      d.at(x, 203, 0, () => {
        line('ink', pixel ? 2.4 : 1.5, 'M-546 -9Q-270 16 0 -9Q273 16 546 -9');
        if (i < 2)
          for (let k = 1; k < 8; k++) {
            const t = k / 8;
            box('night', 546 * t, -9 + 50 * t * (1 - t), 1.3, 29 - 50 * t * (1 - t));
          }
        sheet('shade', 'M-7 149L-3 -16H3L7 149Z', 4, 1.6);
        line('ink', 3, [0, 7, 39, 20, 0, 20, -17, 20]);
        box('cream', -4, -13, 6, 3);
        for (let j = 0; j < 4; j++) box('night', -6 + (j % 2) * 2, -8 + j * 4, 11, 2);
      });
    }
    line('ink', 2.4, [0, 223, 960, 223]);
  }
  function background(d) {
    sky(d);
    water(d);
    cape(d);
    bridge(d);
    overhead(d);
  }
  function wheel(d, x, angle) {
    const { sheet, dot, line, at } = d;
    at(x, 86, angle, () => {
      sheet('shade', ellipse(0, 0, 14), 3, 3);
      dot('ink', 0, 0, 10);
      for (let i = 0; i < 4; i++) at(0, 0, (i * tau) / 4, () => line('slate', 2.7, [0, 0, 0, -10]));
      dot('sand', 0, 0, 4);
    });
  }
  function car(d, front, time, position) {
    const { riso, pixel, cel, paper, at, clip, sheet, fill, box, dot, line, glitter } = d;
    const jounce = round(2 * sin(time * tau * 3)) * 0.54;
    const shadow = riso ? 'teal' : pixel ? 'plum' : 'rust';
    const cool = pixel ? 'gold' : riso ? 'teal' : 'night';
    for (const x of [34, 67, 184, 217]) wheel(d, x, ((front ? 1 : -1) * position) / 14);
    sheet('ink', rect(22, 72, 203, 12, 5), 3, 2);
    for (const u of [35, 186]) {
      box('shade', u, 82, 31, 7, 2);
      dot('ink', u + 15, 86, 4);
    }
    box('night', 100, 76, 57, 13, 2);
    for (let k = 0; k < 8; k++) box('slate', 105 + k * 6, 77, 3, 8);
    at(0, jounce, 0, () => {
      sheet('shade', rect(35, -8, 40, 14, 4), 3, 1.7);
      sheet('shade', rect(161, -8, 32, 14, 4), 3, 1.7);
      // The spring assembly absorbs chassis bounce under the wire.
      line('ink', pixel ? 4 : 3, [105, -6, 76, -18, 108, -24 - jounce, 137, -18, 105, -6]);
      line('night', pixel ? 4 : 3, [92, -24 - jounce, 124, -24 - jounce]);
      box('night', 77, -8, 66, 8, 2);
      const shell = 'M0 10Q0 1 12 1H209C230 1 237 6 241 20L250 52V68Q250 78 237 78H6Q0 78 0 70Z';
      if (cel) {
        RezicsCel.paint(d.ctx, new Path2D(shell), d.color('red'), {
          line: 3,
          shade: new Path2D('M-3 66L245 64L251 48L255 78H-3Z'),
          shadeColor: d.color('rust'),
        });
      } else sheet('red', shell, paper ? 10 : 5, 3.2);
      clip(shell, () => {
        fill('paper', 'M0 14H201Q229 12 247 18L259 49H218Q140 44 0 47Z');
        box('cream', 1, 57, 206, 3);
        box('cream', 0, 62, 199, 2);
        fill(shadow, 'M195 3H217Q231 4 241 23L258 55V84H211L207 28Q207 8 195 3');
        fill(riso ? 'teal' : 'night', 'M216 19Q221 24 222 44L251 45L242 17Z');
        fill('sky', [220, 19, 230, 44, 239, 44, 230, 18]);
        fill('white', [228, 19, 240, 43, 243, 43, 233, 19]);
        if (cel) fill('peach', 'M24 5H196Q211 5 217 11H85Z');
        if (!cel) box('coral', 8, 4, 188, 3);
        box('ink', 1, 0, 5, 81);
        for (const x of [10, 160]) {
          sheet(riso ? 'red' : 'rust', rect(x, 13, 22, 61, 2), 1.2, 1.5);
          box('paper', x + 3, 17, 16, 26, 2);
          box(cool, x + 5, 19, 12, 20, 1);
          box('paper', x + 4, 52, 4, 3);
        }
        for (const [i, x] of [38, 68, 98, 128, 188].entries()) {
          const w = i === 4 ? 16 : 25;
          sheet(cool, rect(x, 18, w, 23, 2.4), 2, 1.7);
          clip(rect(x, 18, w, 23, 2.4), () => {
            if (pixel) box('sun', x, 29, w, 10);
            else fill(i % 2 ? 'slate' : 'teal', [x, 19, x + w, 18, x + w, 30, x, 38]);
            if (i === 0 || i === 2 || i === 3) {
              const u = x + 11 + i * 1.9,
                v = i === 2 ? 33 : 30;
              dot('ink', u, v, 5.2);
              dot('ink', u - 1, v + 10, 7, 8);
              if (i === 3) box('plum', u - 5, v - 5, 12, 3);
              if (i === 2) {
                // Small pointed ears in one window.
                fill('ink', [u - 5, v, u - 6, v - 8, u, v - 3, u + 5, v - 8, u + 5, v]);
              }
            }
            if (!pixel) fill('sky', [x + 1, 17, x + 10, 17, x - 1, 37]);
            const glare = (time * 2 + position / 113 - i * 0.26) % 5;
            if (glare < 1)
              fill('white', [
                x + glare * w,
                15,
                x + 5 + glare * w,
                15,
                x - 7 + glare * w,
                44,
                x - 14 + glare * w,
                44,
              ]);
          });
        }
        // Round sun insignia on the front.
        box('cream', 210, 53, 43, 3);
        box('cream', 213, 58, 47, 2);
        dot('night', 233, 57, 11);
        dot(front ? 'gold' : 'rust', 233, 57, 8);
        dot(front ? 'paper' : 'red', 231, 55, 4.4);
        box('ink', 215, 71, 35, 7);
      });
      if (front) glitter(235, 53, 25 * bump(time, 3.13, 3.35, 3.39, 3.72), 'white', 'sun');
    });
  }
  function train(d, time) {
    const front = d.pixel ? round((190 * time - 18) / 2) * 2 : 190 * time - 18;
    if (front < -4 || front > 1490) return;
    d.at(front - 250, 246, 0, () => {
      d.sheet('night', rect(-29, 20, 36, 49, 2), 3, 2);
      for (let i = -20; i < 0; i += 5) d.box('shade', i, 21, 2, 44);
      car(d, true, time, front);
      d.at(-20, 0, 0, () => car(d, false, time, front), -1, 1);
    });
  }
  function surf(d, t) {
    const { glitter, paper, at, sheet, box, fill, line } = d;
    const rnd = noise(144);
    for (let j = 0; j < 39; j++) {
      const x = rnd(313, 917),
        y = j % 3 === 0 ? rnd(453, 521) : rnd(209, 264);
      const phase = (t * tau * (2 + (j % 3))) / 8 + rnd(0, tau);
      const reach = max(0, sin(phase)) ** 4;
      if (reach > 0.01) {
        box('paper', x + 17 * cos(phase), y, reach * 20, 0.6 + reach * 2);
        if (j % 2 === 0) glitter(x + 17 * cos(phase), y, reach * 10);
      }
    }
    const light = bump(t, 3.5, 3.84, 3.92, 4.32) + bump(t, 6.3, 6.66, 6.72, 7.15);
    glitter(138, 57, 6 + 38 * light, 'white', 'sun');
    at(403 + 18 * sin((t * tau) / 8), 217 + 2 * sin((t * tau) / 2), 0.08 * sin((t * tau) / 4), () => {
      sheet('night', 'M-22 -3H21L14 4H-12Z', 4, 0);
      line('ink', 1.5, [0, -3, 0, -36]);
      sheet('white', 'M-18 -6L-2 -35V-6Z', paper ? 4 : 0, 0);
      fill('red', [3, -30, 17, -6, 3, -6]);
    });
  }
  function gull(d, x, y, size, t) {
    d.at(
      x,
      y,
      -0.15 + 0.07 * sin((t * tau) / 4),
      () => {
        const a = sin(t * tau * 1.5);
        for (const side of [1, -1]) {
          const x = 18 * side;
          const tip = 17 * a - 11;
          if (d.cel)
            RezicsCel.stroke(
              d.ctx,
              [
                [0, 1],
                [0.2 * x, -14],
                [0.5 * x, tip],
                [x, tip + 1],
              ],
              d.color('ink'),
              3.4,
            );
          else
            d.fill(
              d.paper ? 'sea' : 'ink',
              'M0 3Q' + x * 0.29 + ' -10 ' + x + ' ' + tip + ' Q' + 0.25 * x + ' ' + (tip - 4) + ' 0 -3Z',
            );
        }
      },
      size,
    );
  }
  function verge(d, t) {
    const { paper, riso, at, fill, sheet, dot } = d;
    const rnd = noise(79);
    for (const side of [1, -1])
      at(
        side === 1 ? 0 : 960,
        540,
        0,
        () => {
          sheet('ink', 'M-10 -130Q46 -99 78 -82Q144 -67 226 6H-10Z', 8, 0);
          for (let i = 0; i < 23; i++) {
            const x = rnd(-12, 234),
              y = -88 + 0.45 * x + rnd(-10, 19);
            const green = riso ? (i % 2 ? 'teal' : 'ink') : i % 3 === 0 ? 'teal' : i % 3 === 1 ? 'sea' : 'night';
            const z = rnd(0.54, 1.42);
            at(
              x,
              y,
              0.23 + rnd(-0.81, 1.11) + 0.12 * sin((t * tau) / 4 + 0.013 * x),
              () => {
                if (paper) sheet(green, 'M0 38Q-26 0 0 -47Q23 -16 0 38', 6, 0);
                else fill(green, 'M0 38Q-26 0 0 -47Q23 -16 0 38');
                fill(i % 3 ? 'mint' : 'teal', [-1, 13, 0, -37, 3, 12]);
              },
              z,
            );
          }
          for (let i = 0; i < 6; i++) {
            const x = rnd(-13, 184),
              y = -76 + 0.35 * x + rnd(-34, 15);
            at(
              x,
              y,
              0.13 * sin((t * tau) / 2 + i * 0.7),
              () => {
                d.line('ink', 2, [0, 50, 0, 0]);
                for (let j = 0; j < 5; j++) {
                  const a = (j * tau) / 5;
                  dot(i % 2 ? 'red' : 'cream', cos(a) * 9, sin(a) * 9, 10, 6.5, a);
                }
                dot(i % 2 ? 'paper' : 'gold', 0, 0, 5);
              },
              rnd(0.57, 1.17),
            );
          }
        },
        side,
        1,
      );
  }
  function paint(d, time, t) {
    surf(d, t);
    for (const [x, y, size, delay] of [
      [245, 62, 0.8, 0],
      [310, 95, 1.12, 0.2],
      [343, 51, 0.56, 0.35],
      [440, 153, 0.45, 0.49],
    ]) {
      const angle = (time * tau) / 8 + delay;
      gull(d, x + 127 + 135 * sin(angle), y + 17 * cos(angle) + 4 * sin(angle * 3), size, t + delay);
    }
    train(d, time);
    verge(d, t);
  }
  scenes.coast = { name: 'Last train home', frames: 192, hero: 97, events: [40, 80, 92, 160], background, paint };
})();

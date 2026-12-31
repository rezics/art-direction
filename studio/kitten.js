// SPDX-License-Identifier: AGPL-3.0-only
// The mitten and the beak meet on two named frames. The little bird rolls on a circular base.
(() => {
  'use strict';
  const { W, H, scenes, rect, ellipse, star, bump, ease, noise, tau } = RezicsStage;
  const { sin, max, min, PI, exp } = Math;
  const taps = [1.5, 4];
  function background(d) {
    const { pixel, cel, paper, riso, color, fill, box, dot, at, sheet, line, clip } = d;
    box('paper', 0, 0, W, H);
    if (paper) {
      box('peach', 0, 0, W, 362);
      sheet('sun', ellipse(598, 148, 179), 6, 0);
      sheet('cream', ellipse(608, 151, 124), 6, 0);
    } else if (riso) {
      box('paper', 0, 0, W, 366);
      dot('red', 608, 136, 110);
    } else {
      box(
        d.gradient(0, 0, 0, 274, cel ? ['sky', 'mist', 'pale'] : ['sky', 'mist', 'cream', 'peach']),
        0,
        0,
        W,
        323,
      );
      if (pixel) {
        for (let j = 0; j < 8; j++) d.pixels.dither(0, j * 13, 480, 5, color('mist'), 0.14);
        dot('cream', 634, 109, 57);
        dot('paper', 634, 109, 50);
      }
    }
    const rnd = noise(36854);
    function cloud(x, y, s) {
      at(
        x,
        y,
        0,
        () => {
          if (pixel) {
            for (let i = 0; i < 17; i++)
              box(i % 5 ? 'paper' : 'cream', rnd(-78, 69), -rnd(1, 18), rnd(11, 53), rnd(2, 7));
            box('paper', -100, -3, 206, 4);
          } else {
            sheet(
              'white',
              'M-120 0Q-109 -9 -72 -9Q-64 -32 -36 -29C-24 -74 29 -66 34 -34Q64 -41 73 -19Q100 -19 133 -2Z',
              5,
              0,
            );
            if (cel) {
              fill('pale', 'M-74 -8Q-59 -24 -33 -16Q3 -39 18 -29Q18 -8 52 -10L74 -4Z');
              for (let k = 0; k < 16; k++) dot('white', rnd(-140, 137), rnd(-38, 3), rnd(2, 20), rnd(1, 6));
            }
          }
        },
        s,
      );
    }
    cloud(81, 132, 1.12);
    cloud(420, 61, 0.76);
    cloud(720, 153, 0.78);
    cloud(846, 67, 1.6);
    sheet(
      riso ? 'mist' : paper ? 'gold' : 'mist',
      'M0 255Q101 177 198 203L306 123L463 211Q526 177 571 189L708 141L835 201L960 126V348H0Z',
      5,
      0,
    );
    sheet(
      riso ? 'sky' : paper ? 'coral' : 'mint',
      'M0 238L127 193L310 249L438 182L524 225Q619 243 745 184L960 271V363H0Z',
      5,
      0,
    );
    for (let i = 0; i < 25; i++) {
      const x = 20 + i * 38,
        y = rnd(236, 275),
        w = rnd(35, 63);
      box(i % 3 ? 'paper' : 'sand', x, y, w, 77);
      fill(i % 3 === 0 ? 'slate' : 'peach', [
        x - 4,
        y,
        x + w * 0.38,
        y - 16,
        x + w + 4,
        y,
        x + w + 4,
        y + 4,
        x - 4,
        y + 4,
      ]);
      for (let j = 0; j < 3; j++) box('slate', x + 6 + j * 12, y + 9, 5, 11);
    }
    sheet(riso ? 'paper' : 'blue', 'M0 273Q344 284 960 271V376H0Z', 4, 0);
    for (let j = 0; j < 96; j++)
      box(
        riso ? (j % 3 ? 'sky' : 'teal') : j % 3 ? 'foam' : 'cream',
        rnd(0, 952),
        rnd(278, 331),
        rnd(3, 66),
        rnd(1.1, 3.1),
      );
    for (const [x, y, s] of [
      [539, 108, 0.57],
      [57, 151, 0.48],
      [513, 136, 0.31],
    ]) {
      at(x, y, 0, () => fill('slate', 'M-26 -9Q-10 -18 0 -3Q7 -16 29 -12Q7 -8 0 3Q-8 -9 -26 -9'), s);
    }
    // Window jambs, front edge of the sill and a striped linen curtain.
    for (const x of [40, 772]) {
      sheet('paper', rect(x, -8, 36, 350), 8, 0);
      box('sand', x + 26, 0, 10, 332);
      box('white', x + 2, 0, 6, 332);
    }
    sheet('cream', rect(0, 328, W, 90), 9, 0);
    box('white', 0, 327, W, 9);
    box('sand', 0, 351, W, 25);
    box('umber', 0, 375, W, 13);
    const curtain = 'M0 -2H188Q177 81 85 195L0 223Z';
    sheet(paper ? 'sea' : 'teal', curtain, 9, 0);
    clip(curtain, () => {
      for (let i = 0; i < 6; i++) {
        const x = i * 41;
        fill('sea', [x, 0, x + 17, 0, x - 70, 212, x - 108, 227]);
        line('mint', 2, [x - 2, 0, x - 96, 205]);
      }
    });
    sheet('sky', 'M913 -4H966V324L847 279Q879 199 913 -4Z', 7, 0);
    line('foam', 5, 'M925 -4Q904 210 858 271');
    at(897, 250, -0.1, () => {
      for (const [ax, ay, t, k] of [
        [-6, -15, -1.23, 0.8],
        [-2, 8, -0.53, 1.23],
        [12, 5, 0.67, 1.38],
        [1, 16, -0.96, 1.15],
        [18, 4, 0.28, 1],
      ]) {
        at(
          ax,
          ay,
          t,
          () => {
            sheet(paper ? 'sea' : 'teal', 'M0 52C-7 20 -55 -42 0 -108C50 -54 7 16 0 52Z', 5, cel ? 1.8 : 0, 'sea');
            line('mint', 2, 'M0 44Q-10 -29 0 -87');
            for (let a = 0; a < 3; a++) line('blue', 1.6, [-3, -a * 18 - 9, 17, -30 - a * 17]);
          },
          k,
        );
      }
    });
    sheet(riso ? 'red' : 'coral', 'M834 246H955L939 329H852Z', 7, 2.5, 'plum');
    fill('rust', 'M920 252H955L940 329H889Q925 311 920 252');
    sheet('peach', rect(830, 244, 129, 17, 6), 5, 2, 'rust');
    for (let k = 0; k < 5; k++) fill('cream', star(862 + k * 17, 282, 5, 4));
    // Desktop with a broad shaft of light and a woven runner.
    sheet('peach', rect(-5, 386, 970, 160), 7, cel ? 2 : 0, 'wood');
    fill('sand', 'M339 387H817L669 540H66Z');
    if (riso) box('paper', 0, 389, W, 151);
    for (let j = 0; j < 22; j++) {
      const x = rnd(-55, 900),
        y = rnd(397, 540);
      if (!paper) dot(j % 3 ? 'cream' : 'orange', x, y, rnd(15, 88), rnd(0.7, 1.5));
    }
    const cloth = 'M0 391H491L606 542H0Z';
    sheet(paper ? 'night' : 'teal', cloth, 3, 0);
    clip(cloth, () => {
      for (let i = -4; i < 12; i++) line('blue', 10, [i * 61, 390, i * 82 + 14, 542]);
      for (let i = 0; i < 4; i++) line('blue', 9, [0, 405 + i * 38, 620, 405 + i * 38]);
      line('cream', 3, [471, 390, 582, 542]);
      line('cream', 2, [457, 390, 565, 542]);
    });
  }

  function mobile(d, t) {
    const { at, box, dot, sheet, line } = d;
    at(721, -2, 0.104 * sin((t * tau) / 3), () => {
      line('wood', 2, [0, 0, 0, 72]);
      dot('red', 0, 31, 4);
      dot('paper', 0, 30, 2);
      sheet('gold', star(0, 81, 24, 5, 0.58, 0.16 * sin((t * tau) / 3)), 8, 2, 'rust');
      dot('cream', -5, 77, 3.5);
      box('red', -1, 103, 2, 11);
      dot('rust', 0, 116, 4);
    });
  }
  function wake(t) {
    if (t < 0 || t > 1.9) return 0;
    return sin(t * 11) * exp(-t * 2.36) * (1 - ease(t, 1.44, 1.89));
  }
  function bird(d, t, angle) {
    const { at, paper, riso, cel, ctx, fill, dot, line, sheet, glitter } = d;
    const x = 705 + 75 * angle;
    dot(paper ? 'umber' : riso ? 'sky' : 'orange', x, 481, 93, 10);
    dot(riso ? 'teal' : 'rust', x, 480, 35, 5);
    at(x, 405, angle, () => {
      at(-2, -65, angle * 0.31 + sin(t * 2 * PI) * 0.027, () => {
        sheet('teal', 'M0 6Q-53 -23 -25 -43Q-8 -44 0 6Z', 5, 2.7);
        sheet('mint', 'M-3 5Q-13 -34 24 -47Q39 -22 -3 5Z', 4, 2.7);
      });
      sheet('red', ellipse(0, 0, 75), 8, 4);
      fill(riso ? 'plum' : 'rust', 'M-60 40C-1 70 68 34 61 -38C100 29 10 116 -60 40');
      const belly = 'M-70 -11C-66 -58 -24 -67 -12 -47C13 -58 45 2 26 34C13 53 -38 57 -58 35Q-74 20 -70 -11Z';
      sheet('cream', belly, 3, 0);
      sheet('orange', 'M3 -4C11 -28 49 -21 57 9Q40 49 8 29Q-7 11 3 -4Z', 4, 2.8, 'rust');
      line('sun', 3.5, 'M18 2Q28 -1 37 6 M15 10Q25 8 30 16');
      sheet('gold', 'M-67 -39L-96 -29L-69 -16Q-55 -22 -67 -39Z', 3, 2.8);
      line('rust', 2, [-90, -28, -70, -26]);
      dot('ink', -36, -25, 8.5);
      dot('white', -38, -28, 3);
      dot('rose', -28, -8, 10, 5);
      fill('gold', star(-19, 18, 11));
      if (cel)
        RezicsCel.stroke(
          ctx,
          [
            [14, -67],
            [27, -65],
            [36, -59],
            [40, -55],
          ],
          d.color('white'),
          4,
        );
      else dot('peach', 22, -59, 9, 3, 0.5);
    });
    for (const moment of taps) {
      const age = t - moment;
      if (age < 0 || age > 0.48) continue;
      if (cel) RezicsCel.impact(ctx, 608, 373, age, { count: 7, ink: d.color('rust'), radius: 74, life: 0.23 });
      for (let i = 0; i < 3; i++) {
        const v = age - i * 0.052;
        if (v < 0) continue;
        glitter(
          595 + i * 26 + 38 * v,
          337 - i * 17 - 79 * v,
          (12 + i * 2) * (1 - ease(v, 0.07, 0.34)),
          riso ? 'teal' : 'paper',
          'rust',
        );
      }
    }
  }
  function ear(d, side, amount) {
    const { at, sheet, fill, line, cel } = d;
    at(
      side * 91,
      -66,
      amount,
      () => {
        sheet('orange', 'M-54 -15Q53 -140 64 -103Q80 -15 51 46Z', 5, 4.8);
        sheet(d.riso ? 'paper' : 'rose', 'M-17 -22Q42 -89 51 -77Q59 -38 42 17Z', 2, cel ? 2 : 0, 'rust');
        fill('cream', 'M10 -16L22 -31L26 -19L38 -32L40 -5L36 13Z');
        line('rust', 2, 'M-5 -48L28 -78');
      },
      side,
      1,
    );
  }
  function eye(d, x, y, open, look, glow, tilt) {
    const { at, clip, fill, dot, line, pixel, cel } = d;
    at(x, y, tilt, () => {
      if (open < 0.23) {
        line('ink', 6, 'M-31 2Q-4 -16 29 1');
        return;
      }
      const up = 36 * open,
        down = 30 * open;
      const lens =
        'M-32 0 C-32 ' +
        -up * 1.35 +
        ' 31 ' +
        -up * 1.35 +
        ' 31 0 C31 ' +
        down * 1.37 +
        ' -32 ' +
        down * 1.37 +
        ' -32 0Z';
      fill('paper', lens);
      clip(lens, () => {
        dot('teal', look, 4, 28, 35);
        dot(d.riso ? 'teal' : 'mint', look, 9, 26, 22);
        dot('ink', look + 1, 4, 20, 31);
        dot(d.riso ? 'ink' : 'night', look, 15, 16, 12);
        dot('white', look - 8, -12, 7.6 + glow, 8 + glow);
        dot('paper', look + 8, -3, 3.6);
        dot('sun', look + 7, 18, 4, 3);
        if (pixel) fill('cream', star(look - 14, 12, 4, 4));
      });
      line('ink', cel ? 3.5 : 4.4, lens);
      fill(
        'ink',
        'M-34 3C-37 ' +
          -up * 1.54 +
          ' 36 ' +
          -up * 1.49 +
          ' 33 1L30 3C31 ' +
          -up * 1.27 +
          ' -31 ' +
          -up * 1.27 +
          ' -30 2Z',
      );
    });
  }
  function face(d, t, state) {
    const { fill, line, dot, at, sheet, clip, cel, paper, riso, ctx } = d;
    const { lean, focus, blink, tilt } = state;
    const twitch = bump(t, 2.04, 2.12, 2.14, 2.36) + bump(t, 4.39, 4.5, 4.53, 4.85);
    at(305 + 34 * lean, 230 + 12 * lean + 2.5 * sin((t * tau) / 3), tilt, () => {
      ear(d, -1, 0.08 - 0.09 * focus);
      ear(d, 1, -0.09 + 0.19 * twitch);
      const cheeks =
        'M-149 -21 C-141 -141 96 -170 143 -45 L154 -49 L151 -31 Q172 -7 157 14 L172 18 L155 28 L164 38 L149 40 C126 115 14 125 -66 108 Q-135 94 -157 50 L-173 52 L-162 38 L-180 32 L-162 23 Q-175 -2 -149 -21Z';
      sheet(riso ? 'red' : 'orange', cheeks, 9, 4.6);
      clip(cheeks, () => {
        fill(riso ? 'sun' : 'peach', 'M-190 -27Q-104 -49 -38 -20Q58 18 113 -46Q123 -58 132 -118L170 1V149H-191Z');
        fill(
          riso ? 'paper' : 'cream',
          'M-167 70Q-119 78 -74 49C-48 28 -20 29 -6 17Q15 1 26 -53Q45 10 63 16Q113 23 132 52L171 78L117 124H-157Z',
        );
        for (const [x, y, a, k] of [
          [-48, -125, -0.22, 0.76],
          [2, -136, -0.02, 1],
          [52, -131, 0.21, 0.81],
        ]) {
          at(x, y, a, () => fill('rust', 'M-17 0Q-15 51 1 67Q19 51 19 -5Z'), k);
        }
        for (const side of [-1, 1]) {
          at(
            0,
            0,
            0,
            () => {
              fill('rust', 'M-170 -30Q-120 -25 -96 -6Q-142 -4 -179 -14Z M-179 7Q-132 1 -114 13Q-136 26 -170 28Z');
            },
            side,
            1,
          );
        }
        if (cel) fill('sun', 'M-150 -37Q-71 -137 50 -115Q-56 -123 -127 -50L-147 -6Z');
      });
      for (const [x, y, angle] of [
        [-39, -1, -0.09],
        [97, -8, 0.07],
      ]) {
        eye(d, x, y, clampEye(1 - blink), 9.7 + focus * 4, focus * 1.1, angle);
      }
      for (const [x, y] of [
        [-87, 39],
        [126, 29],
      ]) {
        dot('rose', x, y, 18, 7);
        for (let j = -1; j <= 1; j++) line('coral', 2.2, [x + j * 9 - 1, y - 3, x + j * 9 - 4, y + 3]);
      }
      // Two rounded muzzle lobes, a small triangular nose and separate whisker roots.
      dot('paper', 5, 40, 33, 26);
      dot('paper', 56, 39, 32, 25);
      fill('plum', 'M18 26Q30 21 43 26Q46 31 30 40Q19 35 18 26Z');
      dot('coral', 28, 28, 6, 2.5);
      line('ink', 3.7, 'M30 39V46Q21 62 8 49M30 46Q43 60 53 48');
      for (const side of [-1, 1])
        for (let j = 0; j < 3; j++) {
          const x = side < 0 ? -92 : 126,
            xx = side < 0 ? -215 : 204;
          const a = [x, 42 + j * 9],
            b = [x + side * 33, 35 + j * 11],
            c = [xx - side * 22, 33 + j * 22],
            e = [xx + side * (6 - j * 5), 30 + j * 25];
          if (cel) RezicsCel.stroke(ctx, [a, b, c, e], d.color('ink'), 2.5, 0.26);
          else line(paper ? 'wood' : 'ink', d.pixel ? 2.1 : 1.8, 'M' + a + ' C' + b + ' ' + c + ' ' + e);
        }
      for (const k of [-1, 1])
        for (let i = 0; i < 3; i++) dot('umber', 29 + k * (32 + (i % 2) * 6), 35 + i * 5, 1.8);
    });
  }
  function clampEye(v) {
    return min(1, max(0, v));
  }
  function torso(d, t, lean) {
    const { fill, sheet, at, line, dot, clip } = d;
    const wag = sin((t * tau) / 3);
    at(102, 355, -0.15 + 0.09 * wag, () => {
      const tail = 'M-12 4C-65 -49 -3 -123 -42 -153 Q-72 -176 -36 -193Q-11 -197 10 -154 C53 -69 -38 -48 37 -6Z';
      sheet('orange', tail, 8, 4);
      clip(tail, () => {
        for (let i = 0; i < 3; i++) line('rust', 18, 'M-71 ' + (-140 + i * 41) + 'l95 -21');
        fill('paper', 'M-90 -212H16L0 -166L-17 -161L-26 -143L-68 -151Z');
      });
    });
    dot(d.riso ? 'teal' : 'sea', 230, 433, 209, 25);
    const body =
      'M47 371Q39 228 157 204 Q233 170 303 206Q374 240 390 339 Q395 429 333 441Q253 454 119 442Q46 445 47 371Z';
    sheet('orange', body, 9, 4);
    clip(body, () => {
      fill('cream', 'M242 260L337 302L412 293V467H205 Q241 428 213 405Q192 368 242 260Z');
      for (let k = 0; k < 4; k++) {
        at(41 + k * 13, 255 + k * 36, 0.28, () => fill('rust', 'M-4 -20Q67 -15 93 0Q66 12 -5 17Z'));
      }
    });
    // A short band and a small brass bell visible below the chin.
    at(276 + lean * 24, 340 + lean * 6, 0.08 + sin((t * tau) / 3) * 0.04, () => {
      sheet('teal', 'M-87 -31Q-15 9 87 -29L81 -4Q2 32 -84 -4Z', 3, 2.6);
      dot('ink', 22, 21, 18);
      dot('gold', 22, 20, 15);
      dot('paper', 15, 15, 4);
      dot('plum', 25, 25, 4);
      line('plum', 2, [25, 26, 26, 35]);
    });
    at(173, 420, -0.05, () => {
      sheet(
        'cream',
        'M-69 -4Q-54 -48 6 -40C44 -39 70 -18 65 6Q65 25 41 23Q21 36 0 27Q-19 34 -39 26Q-72 25 -69 -4Z',
        5,
        4,
      );
      for (let x = -25; x < 45; x += 27) line('wood', 2.8, 'M' + x + ' 9q-6 7 -3 17');
    });
  }
  function mitten(t) {
    let reach = 0,
      raise = 0,
      pads = 0;
    for (const moment of taps) {
      const a = t - moment;
      const slow = moment === taps[0] ? 1 : 1.15;
      const l = ease(a, -0.2 * slow, 0) - ease(a, 0.06, 0.52);
      const h = bump(a, -0.99, -0.47, -0.29, -0.015) + 0.65 * bump(a, 0.035, 0.34, 0.37, 0.74);
      reach += l;
      raise += h;
      pads += bump(a, -0.91, -0.53, -0.32, -0.09) + 0.65 * bump(a, 0.11, 0.26, 0.34, 0.64);
    }
    return { x: 408 + 147 * reach + 8 * raise, y: 414 - 39 * reach - 78 * raise, pads, reach, raise };
  }
  function foreleg(d, t, inFront) {
    const { cel, at, sheet, clip, fill, dot, line, ctx } = d;
    const { x, y, pads, reach, raise } = mitten(t);
    if (!inFront) {
      if (cel) {
        const old = mitten(t - 1 / 12);
        RezicsCel.trail(ctx, [old.x - 12, old.y], [x - 12, y], 43, {
          ink: d.color('rust'),
          minimum: 55,
          seed: 32,
          spacing: 3.3,
        });
      }
      const sleeve =
        'M311 318Q328 284 365 302C401 326 ' +
        (x - 58) +
        ' ' +
        (y - 52) +
        ' ' +
        (x - 4) +
        ' ' +
        (y - 36) +
        'L' +
        (x - 1) +
        ' ' +
        (y + 34) +
        'Q327 455 316 389Q304 358 311 318Z';
      sheet('orange', sleeve, 6, 3.8);
      if (cel) clip(sleeve, () => fill('umber', 'M300 291H484L471 349Q360 391 298 359Z'));
      clip(sleeve, () => {
        at(358, 389, -0.23 * reach, () => {
          for (let j = 0; j < 3; j++) at(j * 39, -24, -0.13, () => fill('rust', 'M-7 -65H17L3 24Q-16 -7 -7 -65'));
        });
      });
      return;
    }
    at(x, y, 0.96 - 1.09 * reach - 1.72 * raise, () => {
      const paw =
        'M-43 17Q-61 -21 -29 -35Q-17 -52 5 -42Q31 -51 40 -29Q62 -21 53 0Q62 20 41 28Q24 44 -7 36Q-33 42 -43 17Z';
      sheet('paper', paw, 5, 3.8);
      clip(paw, () => {
        fill('cream', 'M-52 0Q-29 46 59 6V42H-52Z');
        if (pads > 0.01)
          at(
            2,
            58 * (1 - pads),
            0.05,
            () => {
              fill('rose', 'M-24 10Q-28 -1 -16 -3Q-8 -19 0 -13Q12 -9 12 2C18 13 7 21 -4 16Q-20 19 -24 10Z');
              for (const [u, v, a] of [
                [-17, -27, 0.1],
                [6, -29, 0.26],
                [26, -17, 0.6],
                [34, 4, 1.1],
              ])
                dot('rose', u, v, 6.7, 8.3, a);
            },
            1,
            0.58 + 0.42 * pads,
          );
      });
      if (pads < 0.54) {
        line('wood', 2.5, 'M28 -17Q36 -18 42 -26 M35 2Q45 6 53 0 M28 17Q36 24 40 27');
      }
    });
  }
  function paint(d, time, t) {
    const lean = bump(t, 0.46, 1.49, 1.62, 2.56) + bump(t, 3.1, 3.98, 4.14, 5.2);
    const focus = bump(t, 0.34, 1.1, 1.62, 2.48) + bump(t, 2.9, 3.8, 4.24, 5.18);
    const blink = bump(t, 2.26, 2.36, 2.47, 2.63) + bump(t, 5.04, 5.26, 5.36, 5.57);
    const tilt = 0.05 * sin((t * tau) / 6) + 0.08 * lean - 0.14 * bump(t, 2.51, 2.93, 3.18, 3.84);
    const angle = 0.53 * wake(t - taps[0]) + 0.35 * wake(t - taps[1]);
    mobile(d, time);
    d.at(0, 440, 0, () => d.at(0, -440, 0, () => torso(d, t, lean)), 1, 1 + 0.016 * sin((t * tau) / 3));
    foreleg(d, t, false);
    face(d, t, { lean, focus, tilt, blink });
    bird(d, t, angle);
    foreleg(d, t, true);
  }
  scenes.kitten = { name: 'Touch & tumble', frames: 144, hero: 30, events: [36, 96], background, paint };
})();

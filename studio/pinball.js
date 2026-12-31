// SPDX-License-Identifier: AGPL-3.0-only
// Each 48-frame orbit has three exact contacts. Bumpers kick the ball back into play.
(() => {
  'use strict';
  const { W, H, fps, scenes, ellipse, rect, star, noise, ease, bump, mix, tau } = RezicsStage;
  const { sin, cos, PI, exp, sqrt, max } = Math;
  const hub = [282, 384],
    throwAngle = -0.29;
  const targets = [
    [353, 100, 63],
    [787, 98, 67],
  ];
  const polar = (x, y, a) => [hub[0] + x * cos(a) - y * sin(a), hub[1] + x * sin(a) + y * cos(a)];
  const center = polar(340, -70, throwAngle),
    contact = polar(336, -30, throwAngle);
  const cycle = (f) => (((f - 8) % 48) + 48) % 48;
  function angle(t) {
    if (t < 4) return throwAngle;
    if (t < 12) return throwAngle + 0.063 * sin((t - 4) * 1.27) * exp((4 - t) * 0.39);
    if (t < 44) return mix(throwAngle, 0.135, ease(t, 12, 21)) + 0.112 * ease(t, 34, 43);
    return 0.247 + (throwAngle - 0.247) * ((t - 44) / 4) ** 2.2;
  }
  function flight(frame) {
    const u = cycle(frame);
    const shift = frame >= 8 && frame < 56 ? 0 : 15;
    const route = [
      center,
      [353 + sqrt(103 ** 2 - shift ** 2), 100 + shift],
      [787 - sqrt(107 ** 2 - shift ** 2), 98 - shift],
      center,
    ];
    const i = u < 12 ? 0 : u < 26 ? 1 : 2,
      stops = [0, 12, 26, 48];
    const dt = u - stops[i],
      span = stops[i + 1] - stops[i],
      p = dt / span;
    const a = route[i],
      b = route[i + 1];
    return [mix(a[0], b[0], p), mix(a[1], b[1], p) - 0.22 * dt * (span - dt)];
  }
  function background(d) {
    const { pixel, paper, riso, cel, fill, sheet, dot, at, line, box, clip } = d;
    const random = noise(97123);
    box(riso ? 'paper' : paper ? 'teal' : cel ? 'sky' : 'night', 0, 0, W, H);
    if (pixel) {
      box(d.gradient(0, 10, 0, H, ['night', 'slate', 'lilac', 'rose', 'peach']), 0, 0, W, H);
      for (let j = 0; j < 5; j++)
        d.pixels.dither(0, 12 + j * 48, 480, 8, d.color(['night', 'slate', 'lilac', 'rose', 'peach'][j]), 0.24);
    }
    if (cel) {
      fill('mist', 'M0 396L690 0H960V173L124 540H0Z');
      fill('paper', 'M0 477L837 0H960V157L291 540H0Z');
      fill('sun', 'M451 540L960 197V540Z');
      for (let j = 0; j < 18; j++) {
        const x = random(0, 1020),
          y = random(0, 520);
        fill(j % 4 ? 'white' : 'blue', [x, y, x - 130, y + 83, x - 22, y + 11]);
      }
    }
    if (paper) {
      sheet('sea', 'M0 138Q199 47 358 164T962 92V540H0Z', 8, 0);
      sheet('night', 'M0 204Q181 130 492 273T960 126V540H0Z', 7, 0);
    }
    if (riso) {
      fill('sky', 'M-20 0H329L635 540H0Z');
      dot('coral', 861, 464, 280);
      fill('mist', 'M410 0H798L501 540H232Z');
    }
    // A printed orbit runs behind the moving parts.
    for (const r of [356, 369, 382]) {
      line(
        riso ? 'teal' : paper ? 'blue' : cel ? 'teal' : 'pale',
        r === 369 ? 3 : 1.4,
        ellipse(465, 280, r, 172 + (r - 356) * 0.62, -0.29),
      );
    }
    for (let j = 0; j < 73; j++) {
      const x = random(0, W),
        y = random(0, H);
      if (j % 6 === 1) fill(riso ? 'teal' : j % 3 ? 'cream' : 'sun', star(x, y, random(4, 11), 4, 0.27));
      else dot(riso ? 'teal' : 'paper', x, y, random(0.75, 2.1));
    }
    at(143, 181, -0.42, () => {
      sheet(riso ? 'red' : 'gold', ellipse(0, 0, 53), 9, 3);
      clip(ellipse(0, 0, 52), () => {
        for (const [y, h, c] of [
          [-29, 9, 'peach'],
          [-8, 5, 'sun'],
          [16, 16, 'coral'],
          [40, 9, 'red'],
        ])
          box(c, -66, y, 135, h);
      });
      sheet(
        'cream',
        'M-91 -11Q-86 -18 -49 -20L-51 -14Q-116 3 -20 6Q91 8 79 -6Q76 -13 51 -14L49 -18Q106 -15 90 6Q82 25 -16 22Q-112 17 -91 -11Z',
        5,
        2.8,
      );
      dot('paper', -19, -30, 9, 4, -0.3);
    });
    // Fluted outer rails with a low city silhouette.
    for (let j = 0; j < 31; j++) {
      const x = j * 34,
        y = random(416, 501),
        c = j % 4 ? 'night' : 'sea';
      if (cel || pixel) {
        box(c, x, y, 35, 540 - y);
        for (let k = 0; k < 6; k++) box(k % 2 ? 'blue' : 'gold', x + random(2, 24), y + random(4, 72), 6, 4);
      }
    }
    for (const flip of [1, -1])
      at(
        flip === 1 ? 0 : W,
        0,
        0,
        () => {
          sheet(riso ? 'teal' : 'ink', 'M0 0H214L52 118V393L194 540H0Z', 8, 2);
          fill(paper ? 'teal' : 'red', 'M0 0H154L23 102V415L154 540H0Z');
          line('gold', 5, 'M187 0L38 112V401L177 540');
          for (let k = 0; k < 9; k++) dot('paper', 11, 105 + 36 * k, 3.5);
        },
        flip,
        1,
      );
    for (const [x, y, a] of [
      [128, 325, -0.45],
      [732, 440, 0.11],
    ]) {
      at(x, y, a, () => {
        sheet('night', rect(-74, -24, 148, 48, 24), 5, 2);
        for (let i = 0; i < 3; i++)
          fill(i === 2 ? 'gold' : 'cream', [
            i * 31 - 46,
            -12,
            i * 31 - 26,
            -12,
            i * 31 - 12,
            0,
            i * 31 - 26,
            12,
            i * 31 - 46,
            12,
            i * 31 - 33,
            0,
          ]);
      });
    }
    for (const [r, c] of [
      [94, 'ink'],
      [87, 'gold'],
      [79, 'rust'],
      [71, 'night'],
    ])
      sheet(c, ellipse(...hub, r), 4, 0);
    for (let i = 0; i < 20; i++)
      dot('cream', hub[0] + 83 * cos((i * tau) / 20), hub[1] + 83 * sin((i * tau) / 20), 2);
    for (const [x, y, r] of targets) {
      sheet('ink', ellipse(x, y, r + 16), 8, 0);
      dot('cream', x, y, r + 11);
      dot('red', x, y, r + 6);
    }
    sheet('ink', rect(770, 208, 95, 201, 46), 6, 2);
    line('cream', 2, rect(776, 214, 83, 189, 41));
  }
  function target(d, index, age, clock) {
    const { dot, line, fill, at, sheet, riso } = d;
    const [x, y, r] = targets[index];
    const hit = age < 9 ? max(0, 1 - age / 9) ** 2 : 0;
    const flash = age < 3;
    at(
      x,
      y,
      0,
      () => {
        sheet(flash ? 'white' : index ? 'red' : 'teal', ellipse(0, 0, r), 7 + hit * 7, 3.5);
        line(flash ? 'red' : 'paper', 3.4, ellipse(0, 0, r - 8));
        for (let i = 0; i < 12; i++) {
          const a = (i * tau) / 12 + (clock * tau) / 4;
          dot(index ? 'paper' : 'sun', (r - 15) * cos(a), (r - 15) * sin(a), 2);
        }
        if (!index) sheet(riso ? 'red' : 'gold', star(0, 0, 42, 5, 0.56, 0.25 + hit * 0.48), 6, 3);
        else
          at(0, 0, -hit * 0.29, () => {
            sheet('cream', 'M-5 -39A40 40 0 1 0 39 6Q-7 20 -5 -39Z', 5, 3);
            fill('paper', star(18, -18, 16, 4));
          });
      },
      1 - 0.13 * hit,
    );
    if (age >= 0 && age < 7)
      for (let i = 0; i < 10; i++) {
        const a = (i * tau) / 10 + 0.125;
        d.glitter(
          x + cos(a) * (r + 30 + age * 3),
          y + sin(a) * (r + 30 + age * 3),
          12 - age * 1.67,
          'cream',
          'red',
        );
      }
  }
  function paddle(d, frame) {
    const { ctx, color, dot, fill, line, paper, pixel, cel, riso, sheet, at } = d;
    const phase = cycle(frame),
      a = angle(phase),
      prev = angle(cycle(frame - 2));
    const body = new Path2D('M6.5 -63.7L340 -29.85A30 30 0 0 1 340 29.85L6.5 63.7A64 64 0 1 1 6.5 -63.7Z');
    if (cel && prev - a > 0.04) {
      RezicsCel.arc(ctx, hub, 104, 368, prev, a, {
        ink: color('ink'),
        spacing: 3.7,
        reach: 1.25,
        minimum: 15,
        seed: 91,
      });
      RezicsCel.arc(ctx, hub, 256, 372, prev, a, {
        ink: color('red'),
        spacing: 7.2,
        reach: 1.12,
        minimum: 24,
        seed: 65,
      });
    }
    if ((pixel || riso) && phase >= 46) {
      for (let i = 1; i < 4; i++)
        at(...hub, angle(cycle(frame - i)), () => {
          line(i === 1 ? 'gold' : 'paper', 4 - i, [144, 0, 379 - i * 4, 2]);
        });
    }
    const marks = () => {
      fill('gold', 'M0 -51L337 -23L337 18L0 53Z');
      fill('red', 'M0 -45L342 -16Q365 1 344 21L0 46Z');
      fill('paper', 'M74 -17L183 -24L165 -6L275 -9L128 26L145 5L62 12Z');
      line('cream', 4, 'M73 -48L336 -22');
      fill('rust', 'M80 40L333 18Q361 16 365 0Q363 31 337 30L80 57Z');
      for (let i = 0; i < 2; i++) fill('cream', star(286 + 42 * i, 0, 10 + 2 * i, 4, 0.39, 0.02));
    };
    if (paper) {
      RezicsPaper.hinge(
        ctx,
        body,
        color('cream'),
        {
          x: hub[0],
          y: hub[1],
          angle: a,
          lift: 0.025 + 0.065 * bump(phase, 43, 47, 48, 49),
          gap: 7,
          texture: 0.05,
        },
        marks,
      );
    } else
      at(...hub, a, () => {
        at(0, 9, 0, () => sheet('rust', body, 0, 4));
        sheet('cream', body, 0, 4);
        marks();
      });
    at(...hub, a, () => {
      sheet('rust', ellipse(0, 0, 53), 4, 3);
      sheet('cream', ellipse(0, 0, 45), 4, 3);
      dot('ink', 0, 0, 33);
      sheet('gold', star(0, 0, 27), 4, 2);
      for (let j = 0; j < 6; j++) dot('plum', 39 * cos((tau * j) / 6), 39 * sin((tau * j) / 6), 2.5);
    });
  }
  function marble(d, frame) {
    const { ctx, color, paper, cel, riso, pixel, at, fill, dot, line, sheet, clip, glitter } = d;
    const [x, y] = flight(frame);
    const [u, v] = flight(frame - 2);
    const phase = cycle(frame),
      age = phase < 12 ? phase : phase < 26 ? phase - 12 : phase - 26;
    const dir = Math.atan2(y - v, x - u);
    if (cel && age >= 4) {
      RezicsCel.trail(ctx, flight(frame - 4), [x, y], 70, {
        ink: color('teal'),
        minimum: 38,
        spacing: 3.5,
        reach: 1.26,
        seed: 22,
      });
      RezicsCel.trail(ctx, flight(frame - 4), [x, y], 28, {
        ink: color('white'),
        minimum: 40,
        spacing: 4,
        seed: 86,
      });
    } else if (!paper && age >= 3)
      at(x, y, dir, () => {
        for (let i = 0; i < 3; i++)
          line(i ? 'cream' : 'paper', i === 1 ? 5 : 3, [-56 - i * 8, i * 16 - 16, -33, i * 16 - 16]);
        dot('gold', -76, -17, 4);
        dot('cream', -88, 3, 3);
      });
    at(x, y, 0, () => {
      const disk = ellipse(0, 0, 40);
      sheet(
        riso ? 'teal' : 'sea',
        disk,
        paper ? 18 + 10 * sin((age * PI) / (phase < 12 ? 12 : phase < 26 ? 14 : 22)) : 4,
        3.6,
      );
      clip(disk, () => {
        fill('cream', 'M-42 -8Q-26 -56 18 -36Q54 -20 42 10Q-8 -12 -39 18Z');
        fill(paper ? 'mint' : 'sky', 'M-38 -7Q-29 -36 -1 -34Q28 -31 36 1Q9 -10 -29 11Z');
        fill('mist', 'M-31 15Q13 -18 39 9Q36 44 1 38Q29 25 21 16Q-1 8 -31 15Z');
        dot('paper', -14, -19, 14, 7, -0.54);
        dot('white', -26, -6, 4);
        line('white', 3.4, 'M15 30Q29 25 33 10');
        if (pixel) line('foam', 2, ellipse(0, 0, 36));
        if (riso) line('teal', 5, ellipse(0, 0, 36));
      });
      glitter(24, -27, 10 + 5 * sin((frame * PI) / 6), 'white', 'foam');
    });
    if (age < 6) {
      const hit = phase < 12 ? contact : flight(frame - age);
      const [px, py] = phase < 12 ? hit : [hit[0] + (phase < 26 ? -40 : 40), hit[1]];
      if (cel)
        RezicsCel.impact(ctx, px, py, age / fps, {
          radius: 126,
          ink: color('red'),
          count: 13,
          seed: 38,
          turn: 1.17,
        });
      for (let i = 0; i < 6; i++) {
        const a = 0.45 + (i * tau) / 6,
          delta = 55 + age * 8;
        glitter(px + delta * cos(a), py + delta * sin(a), 20 - age * 3.2, i % 2 ? 'gold' : 'white', 'red');
      }
    }
  }
  function paint(d, time, t) {
    const f = Math.round(t * fps);
    const u = cycle(f);
    for (const i of [0, 1]) target(d, i, cycle(f - (i ? 26 : 12)), t);
    const hits = u < 12 ? 1 : u < 26 ? 2 : 3;
    for (let i = 0; i < 3; i++) {
      const y = 250 + i * 58;
      const age = u - [0, 12, 26][i];
      d.sheet(
        i < hits ? 'gold' : 'shade',
        star(817, y, 24 + (age < 0 ? 0 : 5 * max(0, 1 - age / 6))),
        4,
        1.7,
        'rust',
      );
      if (age >= 0 && age < 9) d.glitter(833, y - 16, 13 - age * 1.4);
    }
    for (const [x, y, a] of [
      [101, 162, 0],
      [646, 363, 1],
      [359, 226, 2],
      [158, 425, 1.4],
      [714, 213, 0.7],
    ]) {
      d.glitter(x, y, 5 + 7 * sin((tau * time) / 2 + a * 4));
    }
    paddle(d, f);
    marble(d, f);
  }
  scenes.pinball = {
    name: 'Star circuit',
    frames: 96,
    hero: 8,
    events: [8, 20, 34, 56, 68, 82],
    background,
    paint,
  };
})();

// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const E = globalThis.RezicsEditorial;
  const { sin, cos, PI } = Math;
  const tau = PI * 2;
  const ink = '#15282b',
    paper = '#f4edda',
    red = '#db3229',
    dark = '#992322',
    peach = '#edb480';
  function step(a, b, n) {
    const x = Math.max(0, Math.min(1, (n - a) / (b - a)));
    return x * x * (3 - 2 * x);
  }
  const mix = (a, b, t) => a + (b - a) * t;
  const cache = new WeakMap();
  function typography(ctx) {
    if (cache.has(ctx)) return cache.get(ctx);
    const page = E.folio(960, 540, { columns: 10, margin: 50, step: 6, gutter: 15 });
    const text = (copy, row, rows, settings) =>
      E.fit(ctx, copy, page.span(0, 4, row, rows), {
        tracking: -0.025,
        origin: page.origin,
        step: page.step,
        wrap: false,
        ...settings,
      });
    const result = {
      head: text('A WEATHER DIARY', 1, 4, { family: 'Arial, sans-serif', tracking: 0.17, weight: 700, max: 15 }),
      right: text('Right', 13, 20, { tracking: -0.057, max: 137, weight: 700, valign: 'bottom' }),
      side: text('side up.', 35, 20, { style: 'italic', tracking: -0.057, max: 132, valign: 'top' }),
      inside: text('Inside', 13, 20, { tracking: -0.055, max: 138, weight: 700, valign: 'bottom' }),
      out: text('out.', 35, 21, { style: 'italic', tracking: -0.045, max: 177, valign: 'top' }),
      deck: text('The day my umbrella\nchanged its mind.', 60, 13, { max: 28, tracking: -0.006, leading: 1.05 }),
    };
    cache.set(ctx, result);
    return result;
  }

  function lettering(ctx, n) {
    const type = typography(ctx);
    E.draw(ctx, type.head, { fill: ink });
    E.rule(ctx, 50, 93, 383, 93, {
      ink,
      weight: 1.75,
      progress: 1 - 0.29 * step(78, 86, n) * (1 - step(99, 115, n)),
    });
    const original = 1 - step(25, 34, n) + step(94, 102, n);
    const inverted = step(33, 42, n) * (1 - step(86, 94, n));
    E.draw(ctx, type.right, { fill: ink, progress: original, lift: 0.64 });
    E.draw(ctx, type.side, { fill: red, progress: 1 - step(32, 43, n) + step(101, 112, n), lift: 0.72 });
    E.draw(ctx, type.inside, { fill: ink, progress: inverted, lift: 0.65 });
    E.draw(ctx, type.out, { fill: red, progress: step(42, 53, n) * (1 - step(91, 101, n)), lift: 0.75 });
    E.draw(ctx, type.deck, { fill: ink });
  }

  function scene(ctx, n) {
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 960, 540);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    lettering(ctx, n);
    const time = (tau * n) / 144;
    const gust = step(17, 41, n) * (1 - step(87, 118, n));
    const pull = step(75, 91, n) * (1 - step(93, 108, n));
    const jolt = step(22, 34, n) * (1 - step(36, 46, n));
    const flip = step(37, 49, n) * (1 - step(91, 101, n));
    const shock = sin((n - 48) * 0.59) * step(43, 49, n) * (1 - step(49, 77, n));
    const snap = sin((n - 101) * 0.65) * step(96, 102, n) * (1 - step(102, 123, n));
    const bend = 0.052 * sin(time) + 0.18 * gust - 0.32 * pull - 0.11 * jolt + 0.054 * shock + 0.041 * snap;
    const hx = 616 + 8 * sin(time) + 11 * gust - 13 * pull + 4 * shock;
    const hy = 339 + 3 * cos(2 * time) + 27 * gust + 24 * pull - 21 * jolt + 6 * shock + 4 * snap;
    const hair = sin(7 * time) * gust;
    const rotate = (x, y) => [hx + cos(bend) * x - sin(bend) * y, hy + sin(bend) * x + cos(bend) * y];
    function local(x, y, a, draw) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      draw();
      ctx.restore();
    }
    function paint(shape, fill, stroke = null, width = 2) {
      const p = typeof shape === 'string' ? new Path2D(shape) : shape;
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill(p);
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.stroke(p);
      }
    }
    function line(path, width = 2, colour = ink) {
      paint(path, null, colour, width);
    }
    function dot(x, y, w, h = w, colour = ink, a = 0) {
      const shape = new Path2D();
      shape.ellipse(x, y, w, h, a, 0, tau);
      paint(shape, colour);
    }

    // The same wind that moves the display lines lifts the scarf and hair.
    E.reveal(ctx, { x: 201, y: 26, w: 760, h: 473 }, gust, 'right', () => {
      local(20 * sin(3 * time), 5 * cos(4 * time), 0, () => {
        line('M274 64C346 36 390 59 445 55Q521 49 599 16', 1.3, '#889894');
        line('M335 80Q454 72 500 68', 1.5, ink);
        line('M403 254C496 204 513 326 438 307C392 296 416 235 499 268Q603 310 727 272', 1.7, '#738884');
        line('M412 326Q507 384 618 307', 1.2, '#778783');
        line('M357 397Q442 427 551 395', 1.8, ink);
      });
    });
    for (let i = 0; i < 7; i++) {
      const start = 18 + i * 7,
        f = step(start, start + 43, n);
      if (f === 0 || f === 1) continue;
      const x = 400 + 610 * f;
      const y = 302 + 86 * sin(tau * f + i) + 43 * cos(i * 1.5) - (i === 6 ? 83 : 0);
      local(x, y, i + f * 6, () => {
        ctx.scale(sin(PI * f), sin(PI * f));
        paint('M-15 0Q-9 -11 16 1Q2 11 -15 0Z', i % 3 ? '#74827b' : red);
        line('M-18 0H5', 1, ink);
      });
    }
    const lean = 16 * gust - 21 * pull;
    const headX = 771 + lean;
    const headY = 337 + 5 * cos(time) + 12 * pull;
    // Trailing scarf behind a single dark mass of coat and hair.
    local(headX, headY + 60, -0.13 * gust, () => {
      const up = 77 * gust + 12 * hair;
      paint(
        `M-2 6Q56 ${18 - up} 104 ${35 - up}T246 ${25 - 1.4 * up}L221 ${58 - up * 1.4}L245 ${80 - up * 1.3}Q177 ${103 - up} 95 ${73 - up}Q52 ${52 - up} -6 46Z`,
        red,
      );
      line(`M41 ${20 - up * 0.6}Q81 ${32 - up} 146 ${59 - up}Q180 ${69 - up} 258 ${33 - 1.3 * up}`, 2.8, dark);
    });
    local(headX, headY, -0.095 + 0.16 * gust - 0.12 * pull, () => {
      paint('M-33 50Q-38 103 -113 130Q-133 158 -141 240L195 235Q162 115 49 84L31 38Z', ink);
      paint('M-20 29L-27 73L16 109L42 75L28 23Z', peach, ink, 2.4);
      paint('M-26 48L-8 70L15 58L3 90L-28 80Z', '#bd714c');
      paint('M-51 -42Q-52 -97 9 -88Q56 -85 68 -42Q78 28 22 39L-8 -28Z', ink);
      local(54, -29, 0.86 * (1 - gust) - 0.11 * hair - 0.09 * gust, () => {
        ctx.scale(0.92 + 0.36 * gust, 0.92 + 0.14 * gust);
        paint(
          'M-14 21Q-15 -40 37 -45Q65 -44 84 -67Q71 -35 53 -34Q92 -41 107 -80Q125 -66 102 -37Q120 -41 134 -60C149 -10 80 12 63 33Q24 53 -14 21Z',
          ink,
        );
        line('M-2 -17Q29 -44 54 -40Q80 -40 97 -62', 2, '#536466');
        line('M14 23C56 -13 87 10 124 -43', 2, '#536466');
        line('M2 -31Q32 -65 85 -72Q114 -79 125 -103', 1.8);
        line('M7 -22Q19 -8 10 17', 5, red);
      });
      paint(
        'M-51 -57Q-25 -78 16 -71Q32 -62 33 -34L31 7Q14 51 -30 54Q-55 56 -58 29L-61 13L-78 9Q-82 5 -58 -8Q-61 -38 -51 -57Z',
        peach,
        ink,
        2.5,
      );
      paint(
        'M-60 -52Q-38 -103 21 -82Q64 -72 57 -22Q51 5 39 21L26 15L18 -21Q1 -32 -11 -64Q-17 -34 -52 -28Q-30 -48 -36 -60Q-44 -45 -66 -38Z',
        ink,
      );
      dot(21, 2, 13, 16, peach, -0.38);
      line('M17 5Q23 -8 30 2Q29 10 23 10', 1.8);
      dot(25, 20, 5.1, 5.1, paper);
      line('M20 21Q26 23 30 19', 1.4);
      dot(-32, 12, 11.4, 7.6, '#de765c', 0.13);
      const blink =
        step(36, 39, n) * (1 - step(40, 43, n)) +
        step(97, 100, n) * (1 - step(101, 105, n)) +
        step(130, 132, n) * (1 - step(132, 135, n));
      const surprise = flip * (1 - blink);
      const open = Math.max(0.03, 1 - blink);
      local(-43, -14, -0.16, () => {
        ctx.scale(1, open);
        dot(0, 0, 9 + 3 * surprise, 8 + 6 * surprise, paper);
        dot(-3, -3 * surprise, 4.5, 5 + 2 * surprise, ink);
        dot(-5, -2 - 4 * surprise, 1.4, 1.4, paper);
        line(`M-11 1Q-3 ${-15 - 9 * surprise} ${10 + surprise * 3} -3`, 2.2);
      });
      line(`M-52 ${-29 - 6 * surprise}Q-43 ${-37 - 6 * surprise} -27 ${-27 - 2 * surprise}`, 3.1);
      if (flip > 0.17) dot(-53, 24, 4.4, 2 + 5 * flip, ink, -0.32);
      else line(`M-60 24Q-50 30 -43 ${20 + 12 * gust}`, 2.4);
      paint('M-35 64Q21 91 51 42Q79 45 73 78Q52 108 10 111Q-27 108 -46 93Z', red, ink, 2.4);
      line('M-38 79Q13 111 56 70', 2.3, dark);
      line('M74 99L97 140L74 152L114 184L92 245', 2.1, '#8a9692');
      line('M-15 108L16 170L42 116', 2.6, paper);
      dot(39, 194, 8, 8, paper);
      dot(39, 194, 3, 3, ink);
    });

    function palm(x, y, angle, main) {
      local(x, y, angle, () => {
        paint(
          'M-12 6Q-21 2 -14 -10L-3 -24Q8 -34 19 -20L27 -5L30 7L33 17L23 29L16 29Q5 25 -7 20Z',
          peach,
          ink,
          2.7,
        );
        paint('M-14 -14Q-18 -22 -9 -23L7 -20Q12 -16 9 -11L-7 -11Q-13 -8 -14 -14Z', peach, ink, 1.9);
        for (let i = 0; i < 3; i++) {
          const v = -13 + 10 * i;
          paint(`M-12 ${v}Q-21 ${v + 2} -14 ${v + 10}L1 ${v + 12}Q10 ${v + 11} 8 ${v + 3}Z`, peach, ink, 2);
        }
        paint('M21 -4Q16 -21 6 -24L-1 -22Q-4 -15 5 -12L7 -4L-2 7Q-3 13 5 16', peach, ink, 2.1);
        paint('M21 5L43 17L27 46L6 28Z', paper, ink, 2.4);
        if (main) dot(25, 22, 2.4);
      });
    }

    function sleeve(x, y, side) {
      const endX = headX + (side ? 81 : -29),
        endY = headY + (side ? 101 : 109);
      const elbowX = side ? headX + 53 : x + 102,
        elbowY = side ? 546 : y + 176;
      const shape = `M${x + 29} ${y + 9}Q${elbowX} ${elbowY - 87} ${endX} ${endY}Q${endX + 57} ${endY + 22} ${endX + 74} ${endY + 113}L${elbowX - 34} ${elbowY + 69}Q${elbowX - 31} ${elbowY + 5} ${x + 11} ${y + 38}Z`;
      paint(shape, ink);
      line(`M${x + 39} ${y + 15}Q${elbowX} ${elbowY - 87} ${endX} ${endY}`, 1.7, '#71827e');
      if (side) {
        line(`M${endX - 13} ${endY + 6}q-29 12 -34 39l11 -10l-12 40`, 1.7, '#526563');
        line(`M${x + 76} ${y + 68}Q${endX - 95} ${endY + 55} ${endX - 80} ${endY + 106}`, 1.7, '#495b5a');
      }
      for (let i = 0; i < 2; i++) dot(x + 35 + 12 * i, y + 28 + 10 * i, 3, 3, paper);
    }
    local(hx, hy, bend, () => {
      line('M0 -231V45Q0 74 -24 74Q-47 74 -47 47', 10, ink);
      line('M-1 -197V22', 1.8, '#a9afa2');
      line('M0 19V46Q0 73 -24 73Q-46 73 -46 47', 4.7, '#b77336');
      dot(-46, 46, 5.4);
    });
    const reach = step(55, 77, n) * (1 - step(112, 127, n));
    const [targetX, targetY] = rotate(0, -52);
    const otherX = mix(headX - 22, targetX, reach);
    const otherY = mix(headY + 132, targetY, reach);
    sleeve(otherX, otherY, false);
    palm(otherX, otherY, bend * reach - 0.08 * (1 - reach), false);
    sleeve(hx, hy, true);
    palm(hx, hy, bend, true);

    local(hx, hy, bend, () => {
      const cap = -243 + flip * 34 + 3 * jolt;
      const truss = -132 - 41 * flip;
      const shockLoad = 10 * shock - 12 * snap;
      const xs = [-214, -152, -64, 56, 147, 213];
      const tips = xs.map((x, i) => {
        const d = Math.abs(x) / 214;
        return [
          x * (1 + 0.08 * sin(PI * flip) - 0.065 * flip),
          mix(-112 - 23 * d, -247 - 54 * d, flip) + shockLoad * d + 2 * gust * sin(time * 8 + i) - jolt * 17 * d,
        ];
      });
      const back = new Path2D();
      back.moveTo(...tips[0]);
      const backY = mix(-199, -261, flip);
      back.quadraticCurveTo(0, backY, ...tips[5]);
      for (let i = 4; i >= 0; i--) {
        const a = tips[i],
          b = tips[i + 1];
        back.quadraticCurveTo((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5 + flip * 25, ...a);
      }
      back.closePath();
      paint(back, dark, ink, 2.6);
      paint(`M-6 ${truss - 15}H6V${truss + 18}H-6Z`, ink);
      for (let i = 0; i < 6; i++) {
        const [x, y] = tips[i];
        line(`M0 ${truss}L${0.62 * x} ${cap + (y - cap) * 0.54}`, 2.8, ink);
      }
      const shoulder = 1 - 2 * flip;
      function edge([x, y]) {
        return [0.45 * x, cap + 0.02 * (y - cap), 0.89 * x, cap + 0.34 * (y - cap), x, y];
      }
      const colours = ['#b42025', '#e4352d', '#f24c38', '#dd3028', '#b32024'];
      for (let i = 0; i < 5; i++) {
        const a = tips[i],
          b = tips[i + 1],
          left = edge(a),
          right = edge(b);
        const panel = new Path2D();
        panel.moveTo(0, cap);
        panel.bezierCurveTo(...left);
        panel.quadraticCurveTo((a[0] + b[0]) * 0.5 + 2 * shock, (a[1] + b[1]) * 0.5 - 22 * shoulder, ...b);
        panel.bezierCurveTo(right[2], right[3], right[0], right[1], 0, cap);
        panel.closePath();
        paint(panel, colours[i], ink, 2.3);
      }
      for (const [x, y] of tips) {
        dot(x, y, 3.9);
        if (flip > 0.5) {
          line(`M${x} ${y}l${3 * Math.sign(x)} -9`, 2.8);
        }
      }
      line(`M0 ${cap - 16}V${cap + 4}`, 5.4, ink);
      dot(0, cap - 17, 4.4);
      if (flip > 0.82) {
        ctx.globalAlpha *= step(0.82, 1, flip);
        for (const u of [0.19, 0.5, 0.81]) {
          const v = 1 - u;
          const xx = mix(tips[0][0], tips[5][0], u);
          const yy = v * v * tips[0][1] + 2 * v * u * backY + u * u * tips[5][1];
          line(`M0 ${cap - 17}L${xx} ${yy}`, 2.6);
          dot(xx, yy, 3.6);
        }
      }
    });
  }

  globalThis.RezicsTransfer = {
    title: 'The day my umbrella changed its mind',
    frames: 144,
    hero: 80,
    events: [24, 46, 80, 89, 102, 123],
    paint: scene,
  };
})();

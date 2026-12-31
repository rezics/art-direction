// SPDX-License-Identifier: AGPL-3.0-only
// Original animation drawings. All keys are numbered from zero at 24 fps.
(() => {
  'use strict';
  const B = globalThis.RezicsCel;
  const { PI, sin, cos, max, min, abs } = Math;
  const tau = 2 * PI,
    ink = '#191b33',
    paper = '#fff8df';
  const sat = (t) => max(0, min(1, t));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ramp = (f, a, b) => {
    const t = sat((f - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const beat = (f, a, b, c, d) => ramp(f, a, b) * (1 - ramp(f, c, d));
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const polar = ([x, y], r, a) => [x + r * cos(a), y + r * sin(a)];
  const path = (p) => (typeof p === 'string' ? new Path2D(p) : p);
  const oval = (x, y, w, h = w, a = 0) => {
    const p = new Path2D();
    p.ellipse(x, y, max(0.001, w), max(0.001, h), a, 0, tau);
    return p;
  };
  function exposure(frame, step, intervals) {
    let start = 0;
    for (const [a, b] of intervals) {
      if (frame < a) break;
      if (frame <= b) return frame;
      start = b + 1;
    }
    return start + step * Math.floor((frame - start) / step);
  }

  function drawing(ctx, p) {
    ctx.lineJoin = ctx.lineCap = 'round';
    const fill = (color, shape) => {
      ctx.fillStyle = color;
      ctx.fill(path(shape));
    };
    const box = (color, x, y, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
    const dot = (color, ...v) => fill(color, oval(...v));
    const line = (color, w, shape) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.stroke(path(shape));
    };
    const brush = (color, w, coords, pressure) =>
      B.stroke(
        ctx,
        [coords.slice(0, 2), coords.slice(2, 4), coords.slice(4, 6), coords.slice(6, 8)],
        color,
        w * p.weight,
        pressure,
      );
    const cel = (color, shape, shadeColor, shade, w = 3.3, edge = ink, lightColor, light) =>
      B.paint(ctx, path(shape), color, {
        shade: shade && path(shade),
        shadeColor,
        ink: edge,
        line: w * p.weight,
        depth: p.depth,
        light: light && path(light),
        lightColor,
      });
    function at(x, y, angle, draw, sx = 1, sy = sx) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(sx, sy);
      draw();
      ctx.restore();
    }
    function clip(shape, draw) {
      ctx.save();
      ctx.clip(path(shape));
      draw();
      ctx.restore();
    }
    function wash(stops, y = 0, h = 540) {
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
      return g;
    }
    return { ctx, p, fill, box, dot, line, brush, cel, at, clip, wash };
  }

  // 01 — Batter. The total angle includes the return, so the tip describes a
  // single continuous curve even when the handle passes across the foreground.
  const batKeys = [
    [0, 185, 313, -2.04, 1],
    [12, 188, 307, -2.01, 1],
    [23, 150, 324, -1.83, 1],
    [27, 137, 318, -1.77, 1],
    [29, 173, 320, -1.73, 1],
    [31, 250, 327, -1.58, 1],
    [32, 328, 331, -1.37, 1],
    [33, 417, 343, -1.03, 1],
    [34, 490, 355, -0.6, 1],
    [35, 528, 361, -0.27, 1],
    [38, 528, 361, -0.27, 1],
    [39, 555, 350, 0.025, 1],
    [40, 574, 332, 0.32, 0.94],
    [42, 562, 306, 1.19, 0.72],
    [44, 517, 293, 2.17, 0.77],
    [46, 454, 288, 2.89, 0.94],
    [50, 364, 296, 3.49, 1],
    [54, 319, 298, 3.61, 1],
    [62, 302, 317, 3.44, 1],
    [72, 284, 313, 3.54, 1],
    [91, 196, 318, 4.07, 1],
    [106, 181, 318, tau - 2.05, 1],
    [120, 185, 313, tau - 2.04, 1],
  ];
  const batAt = (f) => B.pose(f, batKeys);
  const strike = polar(polar([528, 361], 275, -0.27), 46, PI / 2 - 0.27);
  const red = '#ef392c',
    wine = '#a41e36',
    steel = '#324564',
    face = '#ffcc97',
    blush = '#e88060';

  function stadium(g, f) {
    const { fill, box, at, wash, line, dot } = g;
    box(wash(['#1265bf', '#37bce4', '#91e6e4', '#fbf1be'], 0, 455), -90, -60, 1160, 690);
    // Long, sunlit anvils above the berm.
    at(-12 * cos((tau * f) / 120), 0, 0, () => {
      fill(
        '#aff0f3',
        'M-60 204L26 195Q20 163 58 166Q52 152 75 146Q75 116 105 110Q107 63 174 84Q202 51 239 86L299 86L274 100Q312 108 307 146L431 159L275 177L-60 269ZM514 250Q540 215 602 225Q585 206 616 202Q620 166 657 178Q656 136 709 143Q715 117 730 112Q718 92 752 83C726 61 791 50 798 69Q813 37 857 50Q881 16 938 29L1038 15V244Z',
      );
      fill(
        '#fffbe8',
        'M-60 212L44 201Q27 175 72 179Q66 145 94 150Q81 120 114 115Q114 76 171 92Q199 53 238 92L315 87L271 97Q302 104 299 118Q285 103 250 121L231 113Q193 99 187 139Q133 117 126 154Q105 147 111 170Q94 166 87 191L346 180L-45 246ZM533 233Q562 211 617 223Q594 206 634 205Q615 171 665 187Q670 142 712 155Q715 130 740 126Q721 108 760 95Q731 63 798 76Q808 39 856 57Q876 14 967 35L1024 24V94C981 77 947 104 924 87Q862 65 841 109Q791 96 784 126Q747 117 751 156Q720 154 727 173Q699 169 686 189Q669 181 662 211L810 214Z',
      );
      fill(
        '#dcffff',
        'M641 104L803 85L716 102L756 100L670 115L716 103ZM413 70L603 41L467 66L594 52L337 85ZM-20 66L111 42L48 59L231 32L-42 83ZM331 233L530 210L434 232L704 215L319 252Z',
      );
      fill('#d6f7ea', 'M-40 332L337 299L397 308L563 297L537 290L694 289L1033 264V379H-40Z');
    });
    fill(
      '#5eabbe',
      'M-80 349L-4 307L14 311L51 285L70 292L132 255L207 318L310 279L379 316L441 291L466 295L566 257L648 304L730 275L794 307L842 294L927 244L1014 262V454H-80Z',
    );
    fill(
      '#308899',
      'M-80 317L28 337L118 308L196 344L260 311L336 327L495 353L607 288L636 301L703 277L839 321L939 253L1080 289V431H-80Z',
    );
    // Bank of stadium bulbs on a lattice tower.
    at(91, 159, -0.19, () => {
      for (let i = 0; i < 7; i++) {
        line('#355778', 3, 'M-15 ' + i * 29 + 'l30 29m0 -29l-30 29');
      }
      for (const x of [-17, 17]) {
        box('#275477', x - 4, 0, 8, 213);
        box('#8bd1de', x - 3, 0, 2, 211);
      }
      box('#28456a', -69, -53, 138, 71);
      for (let i = 0; i < 7; i++)
        for (let j = 0; j < 3; j++) {
          dot('#527aa0', i * 18 - 54, j * 21 - 39, 8.6);
          dot(j === 0 ? '#fffde2' : '#cbf3f4', i * 18 - 54, j * 21 - 41, 6.6);
        }
      box('#daf3e3', -70, -54, 139, 3);
      line('#28456a', 3, 'M-73 20H76V-8H68M-74 20V-8H-68');
    });
    at(0, 365, -0.086, () => {
      box('#175072', -80, 0, 1170, 340);
      box('#f9e9c8', -100, 0, 1200, 7);
      for (let i = -1; i < 19; i++) {
        const x = i * 61;
        box('#395578', x, -60, 3, 68);
        box('#aad6ce', x, -58, 1, 59);
        if (i % 3 === 0) {
          box('#2b4f66', x, -113, 3, 65);
          at(x, -112, 0, () => {
            const w = 4 * sin((tau * f) / 15 + i);
            fill(i % 2 ? '#ffe8ae' : '#ff6851', 'M1 0L-48 ' + (w + 11) + 'L1 20Z');
          });
        }
      }
      box('#356689', -80, -60, 1150, 3);
      box('#88cad2', -80, -57, 1150, 2);
      box('#356689', -80, -32, 1150, 1);
      for (let j = 0; j < 8; j++) {
        const y = 19 + j * 20;
        box('#376281', -80, y + 8, 1130, 3);
        for (let k = 0; k < 87; k++) {
          const x = 12 * k + 3 * sin(k * 13 + j * 6);
          if (cos(k * 17 + j) > 0.64) continue;
          const c = ['#38789c', '#92c2c9', '#2d6282', '#f8e5c3', '#e69279'][(k * 13 + j * 7) % 5];
          dot(c, x, y - 2, 3, 4);
          box(c, x - 4, y + 2, 8, 3);
        }
      }
      fill('#173858', 'M-50 138H1052V327H-60Z');
      for (let k = -2; k < 18; k++) box('#26506a', k * 72, 145, 2, 170);
      box('#ffd370', -50, 134, 1190, 6);
    });
  }

  function ponytail(g, f, swing) {
    const { at, cel, fill, brush } = g;
    at(-95, 19, -swing * 0.33 + 0.09 * sin((tau * f) / 40), () => {
      cel(
        '#20223b',
        'M22 2C-44 -55 -65 16 -121 -7C-143 -18 -143 -39 -171 -47Q-158 -34 -170 -18C-211 -49 -234 -35 -258 -58Q-242 -11 -212 -3Q-248 4 -272 -13C-255 30 -201 44 -180 37Q-209 59 -267 48Q-210 94 -150 62Q-165 85 -189 94C-73 97 -98 24 -16 48Q-21 63 -53 74Q-9 74 22 39Z',
        '#393e5f',
        'M24 -5Q-112 69 -152 15L-142 34L-185 18Q-186 27 -180 33Q-236 23 -272 -16V-107H32Z',
        4,
      );
      fill(
        '#657398',
        'M-78 8Q-104 22 -119 10L-112 22L-146 6Q-118 44 -78 8ZM-220 -29L-179 -9L-196 -25L-166 -6L-183 -4Z',
      );
      brush('#101528', 3.5, [-33, 32, -103, 29, -105, 117, -227, 97]);
      brush('#101528', 3.1, [-42, 5, -138, 48, -140, -59, -207, -68]);
      cel('#ffc649', 'M-16 -6Q-32 8 -20 42L-1 43Q-9 26 7 -8Z', '#e6782d', 'M-30 16L8 23V59H-31Z', 3);
    });
  }

  function batterFace(g, f, hit) {
    const { cel, at, fill, dot, brush } = g;
    const blink = beat(f, 8, 10, 11, 14) + beat(f, 76, 78, 79, 83);
    const shout = beat(f, 30, 35, 44, 56);
    // Head and ear. The upper edge of the nose breaks the profile.
    cel(
      '#25213a',
      'M-81 84Q-126 83 -135 51L-118 56C-160 -7 -106 -100 -19 -101L75 -54L73 39L-35 92L-58 103L-56 81L-82 97Z',
      '#435276',
      'M-128 -60L-75 38L-107 22L-96 54L-143 24Z',
    );
    cel(
      face,
      'M-75 -39L69 -67Q87 -37 80 -15L83 10L101 34Q104 38 90 42L83 43L85 54L79 59L81 69Q73 99 57 102Q10 94 -16 74L-42 58Q-71 58 -81 27Z',
      blush,
      'M-102 -59L95 -62L96 -17L36 -12L44 2L-4 -3L-8 33L-21 23L-10 57L17 77L54 99L-70 105Z',
      3.9,
      ink,
      '#fff1ca',
      'M78 -5L81 7L105 31L97 36L88 32L84 22ZM76 76L65 97L76 92Z',
    );
    fill('#d36452', 'M72 36L94 38L83 43L75 42Z');
    brush(ink, 2.1, [67, 39, 72, 36, 77, 39, 78, 40]);
    cel(face, 'M-40 6C-69 -22 -93 9 -71 37Q-56 59 -40 47L-34 34', blush, 'M-71 3L-63 22L-39 31L-25 61L-86 64Z', 3);
    brush('#a84536', 3, [-67, 19, -72, 0, -53, 8, -45, 23]);
    fill('#bf5347', 'M-63 29L-56 19L-47 24L-47 35L-54 32L-57 38Z');
    dot('#ffce4a', -56, 45, 4.4);
    dot(paper, -57, 43, 1.7);
    // Lash, iris and catchlights move under a separate brow.
    const eyelid = 1 - 0.94 * blink - 0.27 * hit;
    at(
      39,
      9,
      -0.01,
      () => {
        const eye = 'M-26 -15Q-10 -16 20 -5Q15 20 2 20Q-14 19 -26 -15Z';
        fill('#fffdf1', eye);
        g.clip(eye, () => {
          dot('#202036', 7 + 6 * hit, 2, 10.8, 19, -0.08);
          dot('#1c747b', 7 + 6 * hit, 5, 7.7, 14);
          dot('#72c9bc', 7 + 6 * hit, 12, 6.3, 4);
          dot(ink, 9 + 6 * hit, 0, 5.5, 12);
          dot('#fff', 5 + 6 * hit, 1, 3.5);
          dot(paper, 11 + 6 * hit, 10, 1.6);
        });
        brush(ink, 3, [-10, 14, 0, 23, 15, 23, 19, 6]);
      },
      1,
      eyelid,
    );
    fill(ink, 'M6 -11Q28 -10 61 3L68 2L57 8Q32 -3 12 -3L18 5L-1 -8Z');
    brush(ink, 6, [-4, -32, 24, -30, 39, -7, 64, -4], 0.39);
    brush('#8d473b', 1.8, [58, -14, 62, -9, 66, -9, 68, -8]);
    brush('#b35146', 1.8, [21, 28, 30, 35, 33, 36, 39, 35]);
    for (let i = 0; i < 4; i++)
      brush('#cd6758', 1.3, [3 + i * 5, 29, 5 + i * 5, 33, 7 + i * 5, 34, 9 + i * 5, 37]);
    // Mouth shapes expose teeth and tongue only as the jaw opens.
    if (shout > 0.05) {
      at(
        59,
        61,
        -0.08,
        () => {
          cel('#56263a', 'M-21 7Q-2 -9 18 -7L15 7Q8 21 -17 12Z', '#dd504c', 'M-24 15Q-6 1 12 15L10 26H-24Z', 2.3);
          fill(paper, 'M-15 4Q0 -7 17 -5L16 0Q5 -1 -15 4Z');
        },
        1,
        0.24 + shout * 0.76,
      );
    } else {
      brush(ink, 3.4, [42, 64, 55, 60 - 4 * hit, 62, 53, 81, 57]);
      brush('#b85e48', 2, [61, 71, 66, 70, 72, 71, 74, 72]);
    }
    // Side locks, the dark underside of the brim and a wing patch.
    cel(
      '#22213a',
      'M-101 -52L-63 1Q-45 8 -27 42L-33 13L-14 25L-18 -14Q-9 -2 13 3L6 -21Q34 -7 64 -21L78 -6L72 -55L17 -82Z',
      '#49577d',
      'M-107 -18L-39 -23L-27 -8L-10 -21L20 -12L45 -38L110 -20L84 -89H-109Z',
      2.7,
    );
    fill('#7784a3', 'M-60 -15L-39 11L-47 -6L-36 0L-42 -12Z');
    brush(ink, 3.6, [-15, -38, -13, -16, -4, 5, -21, 26]);
    brush(ink, 2.4, [-41, 29, -32, 52, -44, 58, -43, 79]);
    brush(ink, 2.5, [-93, 26, -101, 66, -74, 82, -92, 97]);
    cel(
      '#273656',
      'M-18 -54Q67 -78 154 -51Q164 -45 145 -39L73 -28L-13 -18Z',
      ink,
      'M-45 -56L152 -48L81 -21L-45 -7Z',
      3.7,
    );
    cel(
      red,
      'M-122 6Q-146 -89 -77 -120Q-36 -145 21 -127Q78 -108 89 -61Q4 -64 -62 -15L-67 -6L-102 8Z',
      wine,
      'M-107 -117Q-111 -53 -60 -44Q-11 -83 95 -70L93 -39L-151 25L-166 -113Z',
      4.1,
      ink,
      '#ff7950',
      'M-132 -72Q-61 -141 21 -122Q-64 -153 -143 -106ZM12 -117L39 -111L71 -80L44 -91Z',
    );
    brush('#842139', 2.6, [-54, -127, -89, -111, -97, -52, -79, -15]);
    brush('#902333', 2.1, [-35, -130, 10, -125, 13, -92, 32, -64]);
    for (const [x, y] of [
      [-94, -86],
      [-49, -94],
    ]) {
      dot(wine, x, y, 5, 5);
      dot(ink, x, y, 2.7, 2.7);
    }
    cel(red, 'M-58 -126Q-52 -141 -32 -133L-27 -128Z', null, null, 2.6);
    at(
      27,
      -96,
      0.2,
      () => {
        fill(paper, 'M-29 -11L1 -12L25 -24L20 -10L11 -5L16 -5L11 3L-5 7L3 9L-4 16L-14 17L-18 0Z');
        fill(red, 'M-20 -5H5L-5 -1L-16 -1Z');
      },
      0.9,
    );
    cel(
      red,
      'M-67 -11Q2 -64 89 -66Q151 -64 165 -51Q170 -44 146 -43Q78 -58 6 -30L-56 -4L-64 0Z',
      wine,
      'M-64 -23L-17 -35L-5 -25L-62 10Z',
      3.5,
      ink,
      '#ffaf6d',
      'M-31 -38Q85 -84 164 -52Q66 -71 -11 -33Z',
    );
    brush('#fff6d7', 3, [-120, -5, -117, 1, -100, -7, -96, -12]);
    if (f > 20 && f < 66) {
      const y = 17 + (f - 20) * 0.58;
      at(-16, y, 0.23, () => {
        cel('#fff4d0', 'M0 -9Q10 7 1 8Q-8 8 0 -9Z', '#8ad2de', 'M-11 1L8 6V11H-10Z', 1.4, '#b96353');
      });
    }
  }
  function jersey(g, turn) {
    const { cel, fill, line, brush, dot, at } = g;
    const body =
      'M-66 111L-112 124Q-143 144 -128 221L-171 307L-159 317L-178 332L-163 367L57 384L76 320L65 306L103 257Q127 192 67 134L8 109Z';
    cel(
      '#fff2cd',
      body,
      '#93a3bb',
      'M-29 101L14 167L68 184L33 196L65 240L99 219L68 282L40 298L59 301L3 338L86 315L69 396H-188L-166 204L-80 159Z',
      4.4,
    );
    fill('#fff7de', 'M-29 245L16 279L-44 268L-73 279L-60 259Z');
    g.clip(body, () => {
      for (let i = -3; i <= 3; i++) {
        at(i * 37, 0, 0, () => {
          brush('#b47b77', 1.3, [-6, 118, 62, 239, -27, 281, -19, 375]);
        });
      }
      fill('#5d708d', 'M-163 283Q-126 295 -23 269L-68 294L-30 298L-148 310ZM-33 336L61 284L12 320L36 314Z');
      line(red, 7, 'M39 176Q95 225 10 390');
      line(wine, 2, 'M45 176Q101 225 16 390');
      for (const y of [222, 273, 324]) dot(ink, 72 - (y - 222) * 0.22, y, 3.4);
      // A sewn wing emblem folds into the lower rib.
      at(-33, 255, -0.12 - turn * 0.23, () => {
        cel(
          red,
          'M-61 -39L-2 -32L42 -50L38 -31L13 -14L36 -23L30 -7L-3 6L16 4L10 14L-28 22L-48 -8Z',
          wine,
          'M-55 -24L4 -2L11 36H-41Z',
          3,
        );
        fill(paper, 'M-50 -28L6 -22L-29 -15ZM-37 -10L-8 -8L-29 -3Z');
      });
    });
    cel(steel, 'M-175 331L37 357L54 363L41 389L-176 364Z', ink, 'M-196 341L56 373L65 404H-195Z');
    line(ink, 27, 'M-64 113Q-60 169 34 184L26 129');
    line(red, 12, 'M-64 113Q-60 169 34 184L26 129');
    cel(
      face,
      'M-45 48L18 67L15 113L34 153L29 171Q-24 157 -58 112Z',
      blush,
      'M-47 53L17 57L28 132L3 108L-1 143L-39 115Z',
      3,
    );
    brush('#ad543d', 2.3, [-34, 104, -26, 110, -31, 118, 6, 151]);
  }

  function hitterArm(g, shoulder, hand, near, hit) {
    const { at, cel, fill, brush, line, dot } = g;
    const elbow = mix(shoulder, hand, near ? 0.41 : 0.6);
    elbow[0] += near ? -108 * (1 - hit) : 73 * (1 - hit) + 7;
    elbow[1] += (near ? 111 : 124) - (near ? 26 : 74) * hit;
    function tube(a, b, fn) {
      const dx = b[0] - a[0],
        dy = b[1] - a[1];
      at(...a, Math.atan2(dy, dx), () => fn(Math.hypot(dx, dy)));
    }
    tube(shoulder, elbow, (d) => {
      cel(steel, `M-13 -36L${d} -34Q${d + 42} 4 ${d} 37L-12 43Z`, ink, `M-22 0L${d + 45} -3V53H-25Z`, 4.5);
    });
    tube(shoulder, elbow, (d) => {
      const h = max(48, d * 0.69);
      cel(
        '#fff2d2',
        `M-40 -4Q-41 -51 31 -53L${h - 8} -48L${h + 4} -42L${h + 11} 44L${h - 2} 46Q${h * 0.54} 66 -12 43Q-43 33 -40 -4Z`,
        '#a5b1c2',
        `M-44 -31Q-25 21 ${h + 12} 15L${h + 14} 62H-63Z`,
        4.3,
        ink,
        paper,
        `M-48 -14Q-19 -48 39 -39L19 -28L${h} -37V-72H-66Z`,
      );
      line(red, 10, `M${h - 14} -45L${h - 7} 45`);
      line(wine, 3, `M${h - 25} -46L${h - 18} 49`);
      brush(ink, 3.6, [-18, 19, 7, 29, 27, 27, h - 8, 12]);
      brush('#667289', 3.9, [7, 31, 29, 41, h - 23, 24, h - 8, 23]);
      if (near)
        at(7, -7, 0.25, () => {
          dot(ink, 0, 0, 23);
          dot(red, 0, 0, 19);
          fill(paper, 'M-16 -3L4 -7L10 -17L13 -5L7 1L11 3L1 8L-6 4L-14 5Z');
        });
    });
    tube(elbow, hand, (d) => {
      const edge = `M-16 -31Q-8 -38 ${d * 0.34} -32L${d} -20V22L${d * 0.3} 36Q-24 46 -36 18Q-39 -15 -16 -31Z`;
      cel(near ? '#304461' : '#27324e', edge, ink, `M-50 -30L2 7L${d + 9} -4V48H-50Z`, 4.2);
      brush('#60799c', 4, [0, -31, d * 0.34, -31, d * 0.51, -22, d - 6, -19]);
      brush(ink, 3, [8, -31, -2, -17, -17, -13, -21, -8]);
      at(d - 52, 0, 0, () => {
        cel(red, 'M-2 -26L36 -23V24L-4 29Q4 -1 -2 -26Z', wine, 'M-9 8L45 1V31H-9Z', 3.1);
        line(paper, 5, 'M7 -24Q11 -5 6 25');
      });
    });
  }

  function grip(g, x, y, rotation, near) {
    const { at, cel, brush, fill } = g;
    at(x, y, rotation, () => {
      cel(
        '#fff5d4',
        'M-28 21L-28 -12Q-29 -24 -20 -26L-13 -26Q-3 -37 5 -30Q18 -34 22 -22L29 -14L27 10L10 31L-11 33Z',
        '#a1b0c6',
        'M-41 -13L-17 14L22 9L20 -31L38 -27L35 43H-42Z',
        3.8,
      );
      for (let i = 0; i < 3; i++)
        brush(ink, 2.5, [-14 + i * 13, -27, -16 + i * 13, -23, -15 + i * 13, -15, -11 + i * 13, -10]);
      cel('#fff5dc', 'M18 16L-8 10Q-22 1 -9 -8L15 -4L27 6', '#b5bfd0', 'M1 2L34 5L29 16H-7Z', 2.7);
      fill(near ? red : wine, 'M-23 -10L-15 -6L-11 7L-20 4L-22 15L-26 -2Z');
      brush('#697896', 2.4, [-8, 15, 1, 16, 6, 16, 11, 20]);
    });
  }

  function bat(g, f) {
    const { at, cel, brush, line, fill } = g;
    const [x, y, a, s] = batAt(f);
    at(
      x,
      y,
      a,
      () => {
        cel(
          '#ffb250',
          'M-85 -12Q-97 0 -85 12L61 11C166 12 174 23 311 20Q330 20 330 0Q330 -18 313 -20Q231 -24 132 -14L61 -10Z',
          '#b45437',
          'M-99 3Q164 10 332 2L355 34H-102Z',
          4.3,
          ink,
          '#fff5a2',
          'M103 -7L308 -15L324 -8L314 -5L203 -7Z',
        );
        brush(wine, 1.9, [91, 4, 136, -6, 241, 9, 292, -3]);
        brush('#e28542', 2.5, [139, -6, 211, 3, 226, -4, 288, -6]);
        brush(ink, 3, [328, -1, 328, 13, 311, 21, 270, 18]);
        fill(ink, 'M-82 -11L80 -10L77 11L-82 12Z');
        for (let k = -77; k < 78; k += 10) line(steel, 3, `M${k} -9l-8 18`);
        for (const [x, w, c] of [
          [99, 5, wine],
          [110, 4, ink],
          [199, 9, wine],
          [210, 4, ink],
          [304, 3, wine],
        ]) {
          const h = x < 140 ? 11 : x < 240 ? 17 : 19;
          line(c, w, `M${x} ${-h}q7 ${h} 0 ${h * 2}`);
        }
      },
      s,
      1,
    );
    for (const off of [26, -26]) grip(g, ...polar([x, y], off * s, a), a, off < 0);
  }

  function baseball(g, f) {
    const { ctx, p, at, dot, cel, brush, line } = g;
    if (f < 23 || f > 45) return;
    const [cx, cy] = strike;
    const ball = (t) => {
      const i = max(0, 35 - t),
        o = max(0, t - 38);
      return [cx + i * 23 + o * 61, cy - 9 * i + 0.35 * i * i + o * (-28 - o * 1.7)];
    };
    const r = 28 + max(0, f - 38) * 8;
    const [x, y] = ball(f);
    if (f < 35 || f > 38) {
      const from = ball(f - 3 * p.drag);
      B.trail(ctx, from, [x, y], r * 1.65, { ink: paper, spacing: 4, minimum: 17, seed: 19 });
      B.trail(ctx, from, [x, y], r * 0.8, { ink: red, spacing: 6, minimum: 27, seed: 20 });
    }
    const age = (f - 35) / 24;
    if (age >= 0) {
      const hit = [cx - 10, cy - 23];
      if (f <= 38) {
        at(
          ...hit,
          0.12,
          () => {
            cel(
              '#ffde4b',
              'M-14 -13L-116 -103L-24 -35L-53 -156L1 -36L40 -98L32 -25L129 -92L49 -5L162 -1L46 21L107 74L21 43L55 142L1 54L-17 89L-29 32L-110 119L-47 20L-143 27L-34 2Z',
              '#ff8b35',
              'M-118 10L147 -51L143 176H-119Z',
              3,
              wine,
            );
            dot('#fffbd6', 0, 0, 54);
          },
          1 + 0.04 * (f - 35),
        );
      }
      B.impact(ctx, ...hit, age, { count: 15, radius: 173, life: 0.3, turn: 0.37, ink: '#fffae5' });
      B.spray(ctx, ...hit, age, {
        count: Math.round(28 * p.bits),
        angle: -0.6,
        spread: tau,
        speed: 740,
        gravity: 320,
        life: 0.48,
        size: 4,
        ink: '#ffd238',
        edge: wine,
        line: 1.2,
      });
    }
    at(
      x,
      y,
      0.25 + f * 0.34,
      () => {
        cel('#fffbea', oval(0, 0, 28), '#a6b8cf', 'M-34 -19Q-5 17 35 -3L37 42H-40Z', 3.5);
        for (const side of [0, PI])
          at(0, 0, side, () => {
            line(wine, 1.7, 'M17 -21Q0 0 17 21');
            for (let j = -2; j <= 2; j++)
              at(8.6 + j * j * 1.55, 7 * j, -j * 0.17, () => {
                line(red, 2.1, 'M-3 -3L1 0L4 -3');
              });
          });
        brush('#fff', 3.5, [-21, -6, -21, -17, -10, -22, 1, -23]);
      },
      r / 28,
    );
  }

  function batter(ctx, frame, p, bad) {
    const g = drawing(ctx, p),
      { at, brush } = g;
    const f = exposure(frame, p.step, [[28, 50]]);
    const hit = beat(f, 27, 35, 40, 58);
    const [hx, hy, roll, turn] = B.pose(f, [
      [0, 289, 190, -0.02, 0],
      [13, 293, 184, -0.03, 0.02],
      [26, 262, 213, 0.03, -0.15],
      [32, 309, 199, -0.04, 0.1],
      [35, 357, 188, -0.066, 0.35],
      [38, 357, 188, -0.066, 0.35],
      [42, 385, 177, -0.11, 0.5],
      [50, 392, 162, -0.21, 0.63],
      [61, 363, 171, -0.22, 0.59],
      [72, 349, 170, -0.14, 0.47],
      [93, 298, 185, -0.03, 0.02],
      [120, 289, 190, -0.02, 0],
    ]);
    const [x, y, a, s] = batAt(f);
    const shake = [0, 6, -3, 1, -2, 1][frame - 35] || 0;
    const action = beat(f, 30, 34, 39, 43);
    const pivot = [x, y];
    function motion() {
      if (f < 30 || f > 51 || p.drag <= 0) return;
      const time = f > 35 && f < 39 ? 35 : f;
      const span = (time > 39 ? 2.8 : 3.5) * p.drag;
      const point = (u, t) => {
        const [px, py, angle, scale] = batAt(time - t * span);
        return polar([px, py], (111 + 212 * u) * scale, angle);
      };
      if (bad) {
        const prev = point(0.7, 1);
        const now = point(0.7, 0);
        B.trail(ctx, prev, now, 173, { ink: '#fff8e2', seed: 67, spacing: 4, reach: 1.26 });
        B.trail(ctx, prev, now, 119, { ink: red, seed: 24, spacing: 7, reach: 1.2 });
        return;
      }
      B.sweep(ctx, point, { ink: '#ffaf36', end: 0.97, reach: 0.86, alpha: 0.84 });
      B.sweep(ctx, (u, t) => point(0.49 + u * 0.47, t), { ink: '#fff7a9', end: 0.86, reach: 1.08 });
      B.wake(ctx, point, 212, { ink: wine, spacing: 7.1, seed: 61, minimum: 18 });
      B.wake(ctx, point, 212, { ink: '#fffde6', spacing: 5, reach: 1.18, seed: 71, minimum: 13 });
      B.wake(ctx, (u, t) => point(0.976 + u * 0.069, t), 18, {
        ink: paper,
        spacing: 3,
        reach: 1.37,
        seed: 83,
        minimum: 34,
      });
    }
    at(shake - 8 * action, shake * 0.45, 0, () => {
      stadium(g, f);
      if (action > 0) {
        for (let i = 0; i < 38; i++) {
          const t = (i * tau) / 38 + 0.07 * sin(i * 4);
          const r = abs(cos(t)) > 0.75 ? 750 : 553;
          const src = polar([675, 311], r, t);
          const dst = polar([675, 311], r - (210 + 130 * sin(i * 22)) * action, t);
          brush(i % 3 ? '#fff8d9' : '#165384', i % 4 ? 2 : 5, [...src, ...src, ...dst, ...dst], 0.22);
        }
      }
      if (!bad) motion();
      at(hx, hy, roll, () => ponytail(g, f, hit));
      const near = [hx - 76 + turn * 53, hy + 148 - 35 * turn];
      const far = [hx + 53 - 59 * turn, hy + 145];
      at(hx - 9, hy, -turn * 0.18, () => jersey(g, turn));
      hitterArm(g, far, polar(pivot, 27 * s, a), false, hit);
      at(hx, hy, roll, () => batterFace(g, f, hit));
      hitterArm(g, near, polar(pivot, -27 * s, a), true, hit);
      if (bad) motion();
      bat(g, f);
      baseball(g, f);
    });
  }

  // 02 — Courier. Feet and bird use world-space contacts. The scarf and
  // tail have their own arcs, independent of the chest and head turns.
  const orange = '#f67531',
    rust = '#b84635',
    mint = '#26c2bf',
    teal = '#126078';
  function bakery(g, f) {
    const { at, box, fill, dot, line, brush, clip, wash } = g;
    const plum = '#654261',
      brick = '#d07b6e',
      pane = '#735269';
    box('#f6b47f', 0, 0, 960, 540);
    // Wall, stone base, glazed transoms and a recessed door.
    box('#df8c69', 0, 308, 960, 62);
    for (let i = 0; i < 15; i++) {
      const x = i * 77 - 27;
      box('#ffce96', x, 310, 74, 26);
      box('#faad80', x - 25, 338, 74, 29);
      box('#ea9674', x + 8, 318, 22, 3);
    }
    box('#bf6f66', 0, 359, 960, 9);
    function window(x, w) {
      const frame = plum;
      box(brick, x - 10, 18, w + 21, 280);
      box(frame, x - 5, 0, w + 12, 294);
      box(wash(['#653e5c', '#966173', '#fda677'], 55, 256), x, 25, w, 258);
      for (const v of [103, 187, 258]) {
        box('#845264', x, v, w, 13);
        box('#f49a68', x, v, w, 4);
        box('#654363', x, v + 11, w, 4);
      }
      for (const k of [1, 2, 3]) {
        box(frame, x + (w * k) / 4 - 4, 18, 8, 266);
        box('#b7716a', x + (w * k) / 4 - 4, 18, 3, 266);
      }
      // Baked goods are painted in the glass rather than outlined like cels.
      for (let i = 0; i < 4; i++) {
        const a = x + ((i + 0.5) * w) / 4;
        at(
          a,
          181,
          0.04 * sin(a),
          () => {
            fill('#bb604d', 'M-35 6Q-45 -13 -19 -21Q2 -37 28 -16Q39 -12 33 5Z');
            fill('#f4ac64', 'M-35 -4Q-33 -19 -16 -24Q4 -36 26 -17L32 -9L8 -9L10 -3Z');
            for (let j = -1; j <= 1; j++)
              brush('#ffe3a0', 4.4, [-13 + j * 13, -21, 2 + j * 13, -17, 3 + j * 13, -15, 4 + j * 13, -9]);
          },
          w / 410,
        );
        for (let j = -1; j <= 1; j++) {
          dot('#d87e57', a + (j * w) / 16, 246 - j * j * 4, 13, 14);
          dot('#ffc374', a + (j * w) / 16, 240 - j * j * 4, 11, 8);
          dot('#ffeab2', a + (j * w) / 16 - 4, 238 - j * j * 4, 4, 2);
        }
      }
      const mask = new Path2D();
      mask.rect(x, 0, w, 284);
      clip(mask, () => {
        for (let j = -1; j < 4; j++)
          at(x + j * 211, 0, 0, () => {
            fill('#fffbd229', 'M50 276L239 59L300 55L115 276ZM134 282L326 55L344 55L155 282Z');
          });
      });
      box('#9e5b5b', x - 13, 290, w + 29, 11);
      box('#ffe3a8', x - 15, 284, w + 33, 7);
    }
    window(-102, 383);
    window(658, 406);
    box('#af5e57', 309, 0, 313, 370);
    box('#733f58', 316, 13, 297, 357);
    box('#f5b06e', 327, 0, 274, 364);
    box('#e88a58', 335, 0, 258, 354);
    fill(pane, 'M350 232V162C350 16 578 16 578 162V232Z');
    fill('#aa7270', 'M369 227L525 80L568 128L448 227Z');
    box('#703f55', 456, 56, 12, 178);
    box('#703f55', 345, 151, 240, 10);
    box('#ffc984', 347, 248, 229, 85);
    box('#cf6e54', 354, 255, 216, 71);
    dot('#703f55', 570, 240, 10);
    dot('#ffd481', 571, 237, 6);
    box('#865468', 299, 359, 335, 14);
    box('#ffce86', 301, 356, 331, 3);
    // Broad striped awning with scalloped valance and piping.
    box('#b051563d', 0, 0, 960, 121);
    for (let i = -1; i <= 13; i++)
      at(i * 82 - 10, 0, 0, () => {
        const even = i % 2 === 0;
        fill(even ? '#fff4c1' : '#d84358', 'M25 -20H107L82 65H0Z');
        fill(even ? '#ffcd99' : '#b03955', 'M0 64H82V84Q71 112 43 112Q13 112 0 87Z');
        fill(even ? '#fff2be' : '#f36357', 'M0 62H82L79 82Q66 105 40 105Q12 105 0 83Z');
        line(even ? '#ffb883' : '#ffd080', 2, 'M1 76Q13 96 40 96Q66 95 81 75');
      });
    function plant(x, y, s) {
      at(
        x,
        y,
        0,
        () => {
          dot('#a86161', 2, 1, 63, 10);
          fill('#974f5b', 'M-49 -77H48L36 -4Q-1 8 -33 -3Z');
          fill('#e87752', 'M-47 -72H9L5 -1Q-16 3 -33 -3Z');
          box('#f8a564', -54, -82, 106, 18);
          box('#ba5452', 15, -79, 37, 14);
          for (let i = 0; i < 16; i++) {
            const a = (i * 2.38) % tau;
            const tx = 61 * cos(a) * (0.45 + 0.5 * abs(sin(i))),
              ty = -136 + sin(a) * 42;
            const leaf = ['#45636b', '#36626d', '#638270', '#808b61'][i % 4];
            line('#38606a', 3, `M0 -81L${tx} ${ty}`);
            dot(leaf, tx, ty, 22, 35, a + 0.02 * sin((f * tau) / 70));
            dot('#a0ae69', tx - 5, ty - 14, 12, 19, a);
          }
          for (let i = 0; i < 6; i++) {
            const a = i * 2.4;
            const tx = 48 * cos(a),
              ty = -139 + 40 * sin(a);
            for (let k = 0; k < 5; k++)
              dot(i % 2 ? '#ffdf9e' : '#ff7755', tx + 7 * cos((k * tau) / 5), ty + 7 * sin((k * tau) / 5), 6);
            dot('#edb356', tx, ty, 4);
          }
        },
        s,
      );
    }
    box('#ffd494', 0, 371, 960, 169);
    for (let j = 0; j < 4; j++) {
      const y = 373 + j * 51;
      box('#e6a87e', 0, y, 960, 2);
      box('#ffeab5', 0, y + 2, 960, 3);
      for (let i = -1; i <= 9; i++) {
        const x = 134 * i + (j % 2) * 57;
        line('#e39f76', 2, `M${x} ${y}l${(x - 481) * 0.09} 50`);
        box('#ffe0a6', x + 15, y + 11, 17 + (i % 3) * 4, 3);
      }
    }
    fill(
      '#bd756841',
      'M0 365H960V376L859 392L870 399L766 407L689 391L535 396L519 385L304 397L269 381L113 399L132 410L0 406Z',
    );
    plant(67, 383, 0.88);
    plant(138, 382, 0.54);
    plant(932, 381, 0.82);
    // Hanging bread sign, pivoted from two brass loops.
    at(813, 111, 0.035 * sin((tau * f * 3) / 140), () => {
      line(plum, 4, 'M-35 -16V29M37 -12V31');
      dot(plum, 0, 60, 81, 52);
      dot('#faad5b', 0, 58, 76, 47);
      dot('#8e4552', 0, 58, 72, 43);
      at(0, 58, -0.44, () => {
        fill('#ffd178', 'M-47 0Q-34 -19 23 -16Q43 -14 49 0Q42 18 -14 16Q-41 14 -47 0Z');
        for (let i = -1; i <= 1; i++)
          brush('#fff6bb', 6, [-6 + 17 * i, -13, -11 + 17 * i, -4, -6 + 17 * i, 6, 4 + 17 * i, 9]);
      });
      for (const i of [-1, 1]) dot('#fff4b6', i * 59, 59, 3);
    });
    fill('#b7656538', 'M0 479L63 505L165 499L268 540H0ZM960 457L852 493L802 487L777 508L614 540H960Z');
  }

  function foxTail(g, f, run, brake, bob) {
    const { at, cel, fill, brush, clip } = g;
    const angle = 0.31 + 0.14 * sin(f * 0.22) + run * (0.11 * sin(f * 0.57) - 0.055) + brake * 0.06;
    at(
      -44,
      34 - bob * 0.24,
      angle,
      () => {
        const outline =
          'M12 -6C-43 -62 -105 4 -157 -85Q-164 -78 -161 -66Q-194 -100 -216 -83Q-189 -81 -187 -61Q-214 -69 -233 -53Q-210 -54 -209 -39Q-225 -38 -237 -13L-218 -23C-211 98 -59 103 6 47Z';
        cel(
          orange,
          outline,
          rust,
          'M-265 -59C-186 65 -122 44 -113 37L-133 52Q-63 55 -26 10L28 40L73 111H-277Z',
          4,
        );
        clip(outline, () => {
          fill(paper, 'M-260 -136L-114 -119L-146 -21L-120 -32L-150 1L-119 -3L-161 23L-155 35L-157 78H-285Z');
          fill('#f9bd89', 'M-260 -83L-197 13L-174 13L-181 17L-159 25L-153 60H-252Z');
          fill('#ffaf58', 'M-26 -8Q-92 -26 -119 -37L-96 -10L-118 -19L-95 2L-111 -7Q-67 -3 -45 20Z');
        });
        brush(ink, 3.3, [-37, 52, -89, 79, -184, 65, -202, 17]);
        brush(rust, 2.4, [-133, 24, -93, 41, -49, 24, -28, 31]);
      },
      1 + 0.1 * run + 0.16 * brake,
      1 - 0.11 * run,
    );
  }

  function scarf(g, f, run, brake) {
    const { at, cel, fill, brush } = g;
    at(
      -43,
      -47,
      -0.68 + 0.61 * run + 0.7 * brake + 0.1 * sin(f * 0.36),
      () => {
        const a = 21 * sin(f * 0.38),
          b = 24 * cos(f * 0.41);
        cel(
          teal,
          `M10 4C-112 ${a - 4} -122 ${b + 49} -189 ${b + 1}L-181 ${b + 14}L-197 ${b + 26}C-115 ${b + 72} -106 ${a + 29} 5 29Z`,
          '#174365',
          `M12 18Q-96 ${a + 5} -200 ${b + 23}L-217 108H12Z`,
          3.3,
        );
        const loose = `M15 -19C-57 4 -114 ${a - 65} -208 ${b - 41}L-188 ${b - 16}L-220 ${b + 5}C-153 ${b + 4} -85 ${a + 33} 9 18Z`;
        cel(mint, loose, '#168093', `M23 0C-85 40 -130 ${a - 41} -230 ${b - 5}V70H23Z`, 4);
        g.clip(loose, () => fill('#b9f1c7', `M-186 ${b - 51}L-175 ${b - 51}L-184 ${b + 6}L-197 ${b + 6}Z`));
        brush('#a3edc5', 4, [-172, b - 37, -122, a - 38, -91, -14, -34, -12]);
      },
      0.74 + 0.44 * run + 0.24 * brake,
      1,
    );
  }

  function foxHead(g, f, alert, smile, run) {
    const { at, cel, fill, dot, brush, clip } = g;
    const blink = beat(f, 42, 44, 45, 48) + beat(f, 76, 78, 79, 82);
    const brow = alert * 12;
    for (const side of [1, -1]) {
      at(
        57 * side,
        -52,
        side * (0.27 + 0.14 * run - 0.16 * alert + 0.09 * sin(f * 0.31 + side)),
        () => {
          const shape = 'M-39 21Q-44 -27 -10 -86Q-2 -103 7 -89Q38 -51 44 17Z';
          cel(orange, shape, rust, 'M-54 -92L-21 -33L-7 -2L-44 24H-69Z', 4);
          clip(shape, () => {
            fill('#43263b', 'M-55 -82L-4 -120L68 -45L31 -37L15 -46L15 -34L-1 -48L-14 -35L-34 -41Z');
          });
          fill('#773345', 'M-29 12Q-31 -16 -3 -59Q17 -36 28 12Z');
          fill('#ff9076', 'M-20 6L-14 -15L-8 -6L0 -32L5 -13L13 -19L15 5Z');
          brush('#ffaa4e', 4, [11, -73, 18, -68, 34, -32, 38, -8]);
        },
        side === 1 ? 0.8 : -1,
        side === 1 ? 0.82 : 1,
      );
    }
    const cheeks =
      'M-94 -10Q-92 -74 -36 -86L-55 -99Q-26 -103 -11 -89Q-9 -101 6 -106L6 -87Q56 -91 76 -53Q86 -34 85 -12L103 2L92 4L109 22L98 23L103 33Q52 81 -12 72Q-92 71 -114 37L-101 35L-122 16L-105 16L-119 -9L-98 -3L-105 -13Z';
    cel(orange, cheeks, rust, 'M-112 -78Q-82 -42 -57 -46Q-99 -4 -61 15L91 41L53 92H-124Z', 4.6);
    clip(cheeks, () => {
      fill('#ffad49', 'M-60 -76L-19 -69L-30 -61Q31 -88 73 -32L84 -105L-78 -145Z');
      fill(
        '#fff1c7',
        'M-139 12L-85 26L-96 13Q-68 14 -44 24Q-18 32 4 14Q27 -16 61 12Q83 20 104 -6L127 78L-36 92L-145 67Z',
      );
      fill('#ecc299', 'M-150 5L-81 40L-86 32Q-19 77 79 58L27 90H-128Z');
    });
    brush(ink, 3, [-105, 47, -71, 76, 18, 92, 74, 51]);
    const eyeScale = 1 + alert * 0.3 - 0.95 * blink;
    for (const side of [-1, 1]) {
      const x = side < 0 ? -16 : 62;
      at(
        x,
        -12,
        0.03 * side,
        () => {
          if (smile > 0.7 || blink > 0.6) {
            brush(ink, 5.8, [-15, 1, -13, -12, 11, -14, 15, 2]);
          } else {
            cel('#fffdf4', oval(0, 0, 16, 22), '#eed9bd', 'M-21 -5Q-6 -14 21 -5V-31H-21Z', 2.7);
            at(
              5 - 3 * alert,
              2 + 2 * alert,
              0,
              () => {
                dot(ink, 0, 0, 11, 17);
                dot('#38293e', 0, 2, 8.5, 13);
                dot('#347e85', 1, 9, 7.1, 5.8);
                dot('#6ce1c5', 0, 10, 4, 2.8);
                dot('#fff', -3, -7, 4.6);
                dot(paper, 4, 3, 2);
              },
              1 - 0.36 * alert,
            );
            brush(ink, 4, [-19, -8, -13, -25, 3, -27, 15, -12]);
          }
        },
        side < 0 ? 1.06 : 0.8,
        smile > 0.7 || blink > 0.6 ? 1 : eyeScale,
      );
      brush('#6b3032', 4, [x - 15, -39 - brow, x - 8, -51 - brow, x + 5, -44 - brow, x + 12, -42 - brow]);
      dot('#ff886e', x + side * 14, 21, 12, 6);
      for (let j = 0; j < 3; j++)
        brush('#b7494a', 1.3, [
          x + side * 14 - 8 + j * 6,
          23,
          x + side * 14 - 7 + j * 6,
          20,
          x + side * 14 - 6 + j * 6,
          20,
          x + side * 14 - 4 + j * 6,
          17,
        ]);
    }
    at(34, 17, 0, () => {
      if (alert > 0.16 || smile > 0.35) {
        at(
          0,
          20,
          0,
          () => {
            cel(
              '#642038',
              'M-18 -9Q-4 -15 16 -10Q19 14 1 15Q-14 17 -18 -9Z',
              '#fd6864',
              'M-19 12Q-5 -5 18 3V22H-19Z',
              3,
            );
            fill(paper, 'M-14 -9L-5 -10L-9 -2Z');
          },
          0.61 + smile * 0.58,
          0.4 + 0.75 * alert + 0.4 * smile,
        );
      } else {
        brush(ink, 3.4, [-15, 4, -14, 12, -3, 13, 0, 3]);
        brush(ink, 3.4, [0, 3, 6, 11, 11, 11, 15, 5]);
      }
      fill(ink, 'M-13 -5Q-11 -15 11 -9Q14 -2 2 4Q-3 7 -13 -5Z');
      dot('#fff8da', -5, -7, 3.3, 1.6);
    });
    for (let j = 0; j < 3; j++)
      brush('#512139', 2.2, [-59, 21 + j * 5, -78, 22 + j * 6, -98, 15 + j * 9, -124, 11 + j * 12]);
    if (alert > 0.05) {
      at(
        -71,
        -16,
        -0.19,
        () => {
          cel('#b8fff3', 'M1 -18Q19 9 3 12Q-14 12 1 -18Z', '#54cacc', 'M-10 7L16 -3L15 15H-9Z', 2.3, ink);
          dot('#fff', 1, 3, 2.7);
        },
        alert,
      );
    }
  }
  const courierKeys = [
    [0, -165, 312],
    [5, -45, 312],
    [17, 243, 312],
    [21, 339, 312],
    [25, 429, 326],
    [30, 495, 341],
    [34, 520, 336],
    [38, 523, 324],
    [43, 516, 307],
    [48, 520, 320],
    [54, 520, 316],
    [60, 520, 319],
    [70, 520, 316],
    [79, 520, 319],
    [84, 520, 315],
    [91, 520, 322],
    [97, 520, 312],
    [101, 514, 337],
    [106, 575, 313],
    [113, 730, 312],
    [128, 1090, 312],
    [135, 1258, 312],
    [140, 1378, 312],
  ];
  const perch = (f) =>
    B.pose(f, [
      [35, 653, 279],
      [48, 639, 309],
      [55, 643, 270],
      [59, 647, 260],
      [61, 647, 275],
      [65, 647, 268],
      [76, 648, 271],
      [81, 647, 274],
      [84, 648, 255],
      [88, 648, 262],
      [99, 654, 326],
    ]);
  function bird(g, f) {
    const { at, cel, fill, dot, brush, line } = g;
    if (f < 1 || f > 108) return;
    const [px, py] = perch(f);
    const [baseX, y] =
      f >= 59 && f <= 84
        ? [px, py - 17]
        : B.pose(f, [
            [0, 1040, 50],
            [8, 911, 98],
            [15, 815, 159],
            [21, 754, 246],
            [27, 727, 390],
            [28, 725, 447],
            [30, 724, 447],
            [32, 718, 421],
            [35, 705, 446],
            [44, 705, 446],
            [47, 704, 446],
            [50, 704, 347],
            [54, 676, 224],
            [57, 658, 208],
            [59, 647, 243],
            [84, 648, 238],
            [88, 690, 141],
            [94, 790, 122],
            [100, 919, 63],
            [108, 1090, 45],
          ]);
    const x = baseX + 33;
    const fly = beat(f, -1, 2, 24, 29) + beat(f, 45, 49, 57, 59) + beat(f, 82, 85, 106, 108);
    const squash =
      0.15 * beat(f, 27, 28, 29, 31) + 0.18 * beat(f, 43, 46, 47, 48) + 0.12 * beat(f, 57, 60, 61, 64);
    const wing = fly * (0.75 + 0.82 * sin(f * 1.35));
    if (f < 57) dot('#ac675e', x, 449, 32 * sat((y - 250) / 180), 5 * sat((y - 250) / 180));
    at(
      x,
      y,
      0,
      () => {
        line('#743640', 3, 'M-10 -18V-2H-18M8 -18V-2H1');
        cel('#4292de', 'M7 -27L49 -45L46 -32L55 -30Q35 -12 10 -16Z', '#285098', 'M4 -19L58 -34V-7H4Z', 2.4);
        cel(
          '#468ee9',
          'M-31 -31Q-32 -55 -10 -57L-19 -67Q-8 -67 -4 -62L-2 -71Q11 -69 8 -56Q23 -50 25 -31L31 -23Q29 -8 1 -8Q-34 -7 -31 -31Z',
          '#244b88',
          'M-42 -31Q-2 -9 35 -38V7H-40Z',
          2.6,
        );
        fill(paper, 'M-29 -27Q-18 -36 -8 -30Q6 -22 16 -14Q-22 -5 -29 -27Z');
        cel('#ffb832', 'M-28 -41L-47 -34L-29 -31Z', null, null, 2.3);
        if (beat(f, 68, 70, 72, 74) > 0.4) brush(ink, 3.4, [-19, -36, -18, -42, -12, -42, -9, -36]);
        else {
          dot(ink, -15, -39, 4.5, 6);
          dot('#fff', -16, -41, 2);
        }
        dot('#ff9c90', -10, -29, 5, 2.4);
        at(8, -32, -wing, () => {
          cel(
            '#3b78d2',
            'M-7 -4Q4 -11 14 -8L36 -15L28 -5L37 -4L29 1L32 3Q14 17 -3 6Z',
            '#204280',
            'M-2 7L42 -8V16H-6Z',
            2.4,
          );
          brush('#89dcf2', 3, [-3, -4, 4, -7, 20, -5, 27, -9]);
        });
      },
      (f < 82 ? 1 : -1) * (1 + squash),
      1 - squash,
    );
  }
  function shoe(g, x, y, a, far) {
    const { at, cel, brush, line, dot } = g;
    at(x, y, a, () => {
      cel(
        far ? '#d54a36' : '#fa543a',
        'M-23 -19Q-15 -26 13 -19L21 -11Q49 -11 50 11L44 17L-26 16Z',
        '#992f3f',
        'M-32 -18L-9 -10L9 12L-21 30H-43Z',
        3.7,
      );
      cel('#ffefc8', 'M24 10Q22 -12 40 -7Q52 -4 51 12Z', '#edaa84', 'M22 8L56 5V19H22Z', 2.4);
      cel(paper, 'M-28 8L49 8Q56 18 43 21L-23 21Q-32 19 -28 8Z', '#d89a84', 'M-34 15H26L39 26H-30Z', 3);
      for (let i = 0; i < 3; i++) line('#763744', 1.8, `M${-14 + 12 * i} 16l-2 4`);
      line(paper, 3, 'M9 -13L0 -4M17 -9L9 -2');
      dot(paper, -13, -7, 6);
      dot('#b13a35', -13, -7, 2.7);
      brush('#ffad77', 2, [-16, -18, -8, -20, 5, -20, 10, -16]);
    });
  }
  function foxLeg(g, hip, foot, far) {
    const { at, cel, line } = g;
    const dx = foot[0] - hip[0],
      dy = foot[1] - hip[1];
    const d = Math.hypot(dx, dy);
    at(...hip, Math.atan2(dy, dx), () => {
      cel('#324266', `M0 -28Q${d * 0.6} -32 ${d - 6} -15V18L0 28Z`, ink, `M-12 2L${d} -6V38H-12Z`, 3.6);
      cel(
        '#ffedc1',
        `M${d - 29} -20L${d} -17V17L${d - 29} 20Z`,
        '#f0b28c',
        `M${d - 32} 5H${d + 5}V31H${d - 34}Z`,
        3,
      );
      line(teal, 4, `M${d - 20} -18v36`);
    });
    shoe(g, ...foot, far);
  }
  function paw(g, shoulder, target, up, far) {
    const { at, cel, brush, line } = g;
    const dx = target[0] - shoulder[0],
      dy = target[1] - shoulder[1],
      d = Math.hypot(dx, dy);
    at(...shoulder, Math.atan2(dy, dx), () => {
      cel(
        far ? teal : mint,
        `M-17 -11Q-4 -31 20 -23L${d - 7} -13V14L18 26Q-20 30 -17 -11Z`,
        '#114663',
        `M-31 -12Q0 6 ${d + 6} 0V38H-35Z`,
        3.7,
      );
      brush('#70e6cc', 3, [0, -18, 7, -21, d - 44, -17, d - 25, -13]);
      line(ink, 6, `M${d - 22} -15V17`);
      line('#ffcf6a', 4, `M${d - 30} -16V16`);
    });
    at(...target, up ? 0 : Math.atan2(dy, dx), () => {
      cel(
        '#ffeab9',
        up
          ? 'M-17 -12Q-34 -26 -20 -30L-5 -18L15 -17Q36 -20 33 -9Q36 5 15 12L-11 15Z'
          : 'M-18 -12Q-5 -32 14 -22Q30 -22 31 -6Q36 13 13 17L-14 13Z',
        '#d88d69',
        'M-26 -7Q-8 11 39 -6V24H-22Z',
        3.3,
      );
      brush('#8e453f', 2.1, [17, -14, 21, -15, 27, -9, 27, -7]);
      brush('#8e453f', 2.2, [7, -16, 13, -15, 17, -10, 17, -6]);
    });
  }
  function coat(g, f, run) {
    const { at, cel, fill, line, brush, dot } = g;
    cel(
      mint,
      'M-42 -54L36 -47Q78 5 66 47Q33 78 -64 55Q-83 28 -42 -54Z',
      teal,
      'M-75 -69L45 -40L55 -15L23 -23L-25 40L32 41L80 25L78 88H-85Z',
      4.3,
    );
    brush(ink, 3.3, [40, -26, 57, -2, 48, 26, 52, 48]);
    for (let j = 0; j < 3; j++) {
      dot(ink, 38, j * 19 - 3, 4.4);
      dot('#ffbe47', 38, j * 19 - 4, 3);
    }
    fill('#114a63', 'M-59 30L3 48L67 38L68 46Q29 72 -62 54Z');
    line(ink, 20, 'M17 -47Q-6 7 -51 22');
    line('#eb7b41', 13, 'M17 -47Q-6 7 -51 22');
    at(-54, 30, 0.1 + 0.21 * run * sin(f * 0.61), () => {
      cel('#e4743a', 'M-41 -34L36 -34L45 22Q34 37 -30 36Z', '#993344', 'M-47 -7H36L20 13L31 33H-55Z', 3.6);
      cel('#ffbc45', 'M-47 -34L38 -36L39 -12Q10 17 -46 -6Z', '#e57a36', 'M-52 -19Q3 -5 42 -19L48 8H-49Z', 3.1);
      cel('#ffefbd', 'M-15 -25H13V-10H-15Z', null, null, 1.9);
      line('#ab493d', 1.8, 'M-13 -24L-1 -16L11 -24');
      cel('#ffbb54', 'M-6 -4H6V13H-6Z', '#b74938', 'M-8 9H10V14H-8Z', 2.5);
      brush('#f5ae63', 2.4, [-23, 29, -10, 29, 24, 24, 30, 15]);
    });
    cel(
      '#1ac4be',
      'M-60 -53Q-12 -78 51 -57L55 -37Q3 -11 -62 -30Z',
      teal,
      'M-76 -51Q-29 -30 51 -42L61 -25H-72Z',
      3.7,
    );
  }

  function skid(g, f) {
    const { p, ctx, at, cel, brush, dot } = g;
    const episode = f < 82 ? 0 : 1;
    const t = f - (episode ? 101 : 21);
    if (t < 0 || t > 34) return;
    const left = episode ? 493 : 330;
    if (!episode) {
      const fwd = B.pose(min(f, 35), courierKeys)[0] + 67;
      for (let j = 0; j < 4; j++) {
        const y = 449 + 4 * j,
          x = left + j * 23 + (fwd - left) * ramp(f, 39, 53);
        brush('#ae5850', 2.8, [x, y, x + 67, y - 1, fwd - 30, y + 1, fwd, y]);
      }
    }
    for (let j = 0; j < 5; j++) {
      const age = t - 2 * j;
      if (age < 0 || age >= 21) continue;
      const x = left + j * 31 - 8 * age,
        y = 447 - 2.35 * age;
      const s = (0.9 + 0.45 * sin(j * 1.44 + 0.5)) * ramp(age, -2, 5) * (1 - ramp(age, 10, 21));
      at(
        x,
        y,
        -age * 0.022,
        () => {
          cel(
            '#fff8dc',
            'M-16 17C-53 16 -47 -9 -36 -13Q-45 -48 -13 -39Q6 -70 24 -35Q50 -38 44 -13Q64 -2 48 9Q20 24 -16 17Z',
            '#edb685',
            'M-61 -22Q-38 1 -24 -12Q-21 10 5 -5Q29 9 63 -11L68 39H-67Z',
            2.5,
            '#b06056',
          );
          brush('#d99670', 2.8, [-14, -22, -18, -34, 8, -33, 4, -16]);
          dot(paper, -53, -25, 7, 6);
          dot(paper, -27, -56, 5);
        },
        s,
        s * 0.88,
      );
      B.spray(ctx, left + j * 27, 442, age / 24, {
        angle: -2.55,
        spread: 0.97,
        speed: 276,
        gravity: 851,
        size: 3.2,
        seed: j + 17,
        count: Math.round(7 * p.bits),
        floor: 451,
        ink: '#fff8cf',
        shade: '#be6c55',
      });
    }
  }

  function courier(ctx, frame, p, bad) {
    const g = drawing(ctx, p),
      { at, dot, brush } = g;
    const f = exposure(frame, p.step, [
      [0, 35],
      [47, 64],
      [82, 89],
      [102, 139],
    ]);
    const stiff = bad && f >= 21 && f <= 46;
    const run = stiff ? 1 : 1 - beat(f, 18, 25, 99, 107);
    const brake = stiff ? 0 : beat(f, 20, 26, 33, 43);
    const alert = stiff ? 0 : beat(f, 18, 23, 38, 46);
    const smile = beat(f, 57, 64, 71, 78) + beat(f, 87, 93, 96, 101);
    const [x, y0] = B.pose(f, courierKeys);
    const swing = sin((tau * (f - 1)) / 10);
    const bob = run * (14 * cos((tau * (f - 1)) / 5) - 5);
    const y = y0 + bob;
    const lean =
      (0.23 + 0.08 * sin(f * 0.56)) * run -
      0.41 * brake +
      0.12 * beat(f, 37, 44, 47, 55) -
      0.08 * beat(f, 64, 71, 78, 85);
    const world = (u, v) => [x + u * cos(lean) - v * sin(lean), y + u * sin(lean) + v * cos(lean)];
    function step(far) {
      const phase = (f + (far ? 5 : 0)) % 10;
      const stride =
        phase <= 4
          ? [48 - 24 * phase, 0, 0]
          : B.pose(phase, [
              [4, -48, 0, 0],
              [6, -70, -43, 0.77],
              [8, 0, -53, -0.04],
              [9, 54, -27, -0.58],
              [10, 48, 0, 0],
            ]);
      const recover = far ? ramp(f, 41, 48) : ramp(f, 34, 42);
      const skid = beat(f, 20, 26, 34, 60) * (1 - recover);
      const stepCenter = f >= 34 && f < 100 ? 520 : x;
      const planted = [
        stepCenter + (far ? 33 : -37) + (far ? 72 : 86) * skid,
        429 - 7 * skid - 28 * sin(PI * recover),
      ];
      return [
        lerp(planted[0], x + stride[0], run),
        lerp(planted[1], 429 + stride[1], run),
        lerp(-0.33 * skid, stride[2], run),
      ];
    }
    const farFoot = step(true),
      nearFoot = step(false);
    const grasp = beat(f, 34, 46, 93, 101);
    const farPaw = mix(
      [x + 95 + brake * 47 + run * swing * 51, y - 40 - brake * 38 - run * swing * 46],
      perch(f),
      grasp,
    );
    farPaw[0] += 33 * grasp;
    const nearPaw = [x - 95 - 84 * brake + run * (89 - 86 * swing), y + 20 - 21 * brake - abs(run * swing) * 19];
    bakery(g, f);
    dot('#bc715d', x + 14, 449, 123 + 33 * brake, 13 - 0.2 * abs(bob));
    for (const ft of [nearFoot, farFoot]) dot('#854356', ft[0] + 4, 451, 38, 4 * sat((ft[1] - 402) / 24));
    if ((run || brake) && p.drag) {
      const motion = (u, t) => {
        const [px, py] = B.pose(f - t * 4.9 * p.drag, courierKeys);
        return [px - 71 + 7 * cos(18 * u), py - 150 + u * 198 + sin(t * 3.1 + u) * 13];
      };
      B.sweep(ctx, motion, { ink: '#fff5a2', alpha: 0.54, reach: 0.91, end: 0.31 });
      B.wake(ctx, motion, 197, { ink: '#ba5839', spacing: 6, seed: 88, minimum: 28, reach: 1.42 });
      B.wake(ctx, motion, 197, { ink: '#fff5d4', spacing: 5, seed: 94, minimum: 28, reach: 1.68 });
    }
    at(x, y, 0, () => foxTail(g, f, run, brake, bob));
    if (!stiff) skid(g, f);
    foxLeg(g, world(24, 37), farFoot, true);
    paw(g, world(46, -16), farPaw, grasp > 0.45, true);
    foxLeg(g, world(-29, 35), nearFoot, false);
    at(x, y, lean, () => {
      scarf(g, f, run, brake);
      coat(g, f, run);
    });
    paw(g, world(-41, -11), nearPaw, false, false);
    const [headX, headY] = world(13, -104 + 8 * brake);
    at(
      headX,
      headY,
      0.6 * lean + 0.12 * beat(f, 33, 39, 52, 61) - 0.22 * beat(f, 82, 89, 95, 104),
      () => {
        foxHead(g, f, alert, smile, run);
      },
      1 + 0.07 * brake,
      1 - 0.055 * brake,
    );
    if (alert > 0) {
      const mark = 5 * alert;
      for (let i = 0; i < 3; i++) {
        const a = -0.88 + i * 0.32;
        const from = polar([headX, headY], 124, a);
        const to = polar(from, mark * (i % 2 ? 15 : 9), a);
        brush(ink, 6, [...from, ...from, ...to, ...to], 0.91);
        brush('#ffe14c', 3.4, [...from, ...from, ...to, ...to], 0.9);
      }
    }
    bird(g, f);
  }

  // 03 — Lowering a rescue bell. The hoist, the pilot and the water all
  // settle at different rates. The waterline stays fixed in world space.
  const surface = 391,
    marine = '#123757',
    foam = '#f5ffed',
    blue = '#238dc0',
    aqua = '#76e6df';
  const bellKeys = [
    [0, 472, 193, -0.025],
    [12, 485, 199, 0.04],
    [22, 473, 172, 0.015],
    [28, 455, 159, -0.04],
    [33, 448, 163, -0.061],
    [36, 446, 181, -0.058],
    [38, 447, 217, -0.045],
    [40, 450, 266, -0.02],
    [42, 453, 314, 0.024],
    [45, 459, 331, 0.065],
    [50, 465, 362, 0.085],
    [56, 474, 336, 0.023],
    [63, 480, 306, -0.049],
    [70, 480, 340, 0.019],
    [78, 474, 324, -0.025],
    [85, 467, 337, 0.02],
    [93, 459, 331, -0.018],
    [100, 457, 325, 0.008],
    [106, 460, 279, -0.02],
    [111, 463, 220, -0.046],
    [118, 468, 169, -0.055],
    [127, 478, 199, 0.023],
    [135, 475, 189, -0.01],
    [144, 472, 193, -0.025],
  ];

  function cove(g, f) {
    const { at, fill, box, dot, brush, line, wash } = g;
    const cliff = '#513356',
      sun = '#fff5ad';
    box(wash(['#cc4654', '#fa6952', '#ffac56', '#ffe596'], 0, 281), -32, -30, 1030, 650);
    dot(sun, 748, 130, 91);
    // Two cloud banks bracket the round glass.
    fill('#902f55', 'M-32 18Q5 26 19 10Q96 19 108 40Q165 29 196 70L232 77L287 93L176 86L153 94L-32 62Z');
    fill(
      '#f89054',
      'M-32 29L85 66L73 54L95 58L109 50L149 67L136 54Q184 62 186 79L261 87L322 103L234 94L280 107L-32 60Z',
    );
    fill(
      '#ffd576',
      'M-40 82L203 112L128 111L238 136L9 106L138 112L-21 95ZM599 101L818 92L741 98L787 100L568 111ZM173 15L322 27L278 26L401 47L179 20L262 26Z',
    );
    fill(
      '#ffb75a',
      'M704 146L947 118L892 130L1035 112V139L849 149L891 141L740 158L788 146ZM605 186L775 167L763 176L875 167L682 189Z',
    );
    fill('#ae3657', 'M804 50Q826 29 848 37Q871 18 899 21L976 -17L1011 70L934 61L877 67L900 57L782 66Z');
    fill('#ff8a4e', 'M694 79L846 48L832 57L993 37L971 45L807 70L873 53Z');
    fill(
      '#d15a54',
      'M-22 262L112 193L151 208L167 200L226 237L249 230L293 250L342 225L407 269L470 253L558 232L588 243L693 206L746 223L761 219L826 250L876 227L1007 268V294H-23Z',
    );
    fill(
      '#8b435b',
      'M-26 266L57 246L123 211L167 232L211 228L250 254L310 272L358 277L526 270L566 253L600 259L645 251L679 264L735 242L764 262L830 242L913 229L984 257V311H-24Z',
    );
    fill(
      cliff,
      'M-23 146L23 153L43 189L73 185L92 206L112 208L120 221L166 230L170 243L191 246L216 279L248 288H-25ZM715 289L766 249L788 242L816 201L855 205L882 186L932 180L944 154L994 146V291Z',
    );
    fill(
      '#262545',
      'M-18 174L27 218L36 239L58 242L57 231L105 268L137 254L167 286H-32ZM769 279L826 234L843 238L870 212L900 210L919 196L1013 185L1002 300Z',
    );
    // A harbor light and ladder outline the headland in silhouette.
    at(844, 211, 0, () => {
      fill('#603252', 'M-22 0L-14 -73H11L19 0Z');
      fill('#ffab5b', 'M-22 -1L-14 -71L-8 -71L-11 -1Z');
      box(cliff, -17, -94, 29, 26);
      box('#ffd772', -13, -90, 19, 16);
      box(cliff, -8, -93, 2, 21);
      fill(cliff, 'M-22 -94L-2 -111L17 -94Z');
      line(cliff, 3, 'M-2 -120V-101M-25 -69H21M-26 -69V-80H20V-69M-17 -1L-26 8');
      line('#ffe384', 1.6, 'M-26 -80H-15M-12 -88V-75');
      for (let i = 0; i < 3; i++) box('#2e2645', -4, -57 + i * 18, 5, 9);
      box(cliff, 18, -18, 29, 19);
      fill(cliff, 'M14 -18L33 -32L51 -18Z');
    });
    for (let i = 0; i < 4; i++) {
      const t = (f * tau) / 144 + i * 0.66;
      at(
        179 + 46 * i + 45 * cos(t),
        145 + 23 * sin(t),
        0.08 * sin(t),
        () => {
          const wing = sin((f * tau) / 9 + i) * 7;
          brush('#442444', 3.6, [-24, wing, -11, -7, 0, 2, 0, 8]);
          brush('#442444', 3.6, [0, 8, 0, 1, 4, -4, 25, wing - 6]);
        },
        0.48 + i * 0.16,
      );
    }
    box(wash(['#348cac', '#15517c', '#152e58'], 285, 250), -50, 282, 1080, 289);
    box('#ffac5d', -30, 282, 1050, 4);
    for (let k = 0; k < 7; k++) {
      const y = 291 + 9 * k + 2 * k * k;
      const d = 12 * sin(k + (f * tau) / 48);
      fill(
        k % 2 ? '#26789d' : '#226492',
        `M-43 ${y}L${153 + d} ${y - 4}L${273 + d} ${y + 6}L518 ${y}L855 ${y - 4}L1005 ${y - 12}V${y + 25}L616 ${y + 17}L139 ${y + 12}L-43 ${y + 23}Z`,
      );
    }
    for (let j = 0; j < 29; j++) {
      const y = 286 + j * 3.5 + 0.14 * j * j;
      const x = 746 + 42 * sin(j * 8.1 + (f * tau) / 72);
      const r = 14 + 64 * abs(cos(j * 5 + (f * tau) / 72));
      fill(j % 3 ? '#ffb05d' : '#ffe082', `M${x - r} ${y}l${r * 1.41} -2l${r * 0.58} 1l${-r * 0.91} 3Z`);
    }
    for (let k = 0; k < 75; k++) {
      const x = 480 + 497 * sin(k * 13.25) + 18 * cos((f * tau) / 48 + 1.8 * k);
      const y = 287 + 228 * (k / 75) ** 1.7;
      const r = 32 + 25 * sin(k * 1.2);
      brush(k % 4 ? '#5fd1df' : '#ffd578', 1 + k / 32, [x - r, y + 1, x - 3, y + 2, x + 26, y - 3, x + r, y]);
    }
  }

  function seal(g, f) {
    const { at, fill, cel, brush, dot } = g;
    const shut =
      beat(f, 16, 18, 19, 21) + beat(f, 38, 40, 44, 47) + beat(f, 75, 77, 78, 80) + beat(f, 108, 110, 112, 113);
    const startled = beat(f, 33, 37, 53, 65);
    const [bounce] = B.pose(f, [
      [0, 0],
      [33, -1],
      [39, -12],
      [42, 12],
      [48, 1],
      [52, 7],
      [60, -3],
      [68, 5],
      [86, 0],
      [108, 7],
      [115, 3],
      [122, 0],
      [144, 0],
    ]);
    at(0, 14 + bounce - 20 * beat(f, 39, 45, 51, 62), 0.09 * sin((tau * f) / 36), () => {
      cel(
        '#d2f4df',
        'M-49 46Q-58 18 -47 -17Q-47 -53 1 -57Q49 -51 51 -4Q57 27 44 48Z',
        '#6ec3ca',
        'M-64 -31Q-40 32 24 22Q44 14 60 -4V69H-77Z',
        3.5,
        ink,
        paper,
        'M-54 -36Q-24 -65 27 -40L17 -30L51 -20L36 -75H-58Z',
      );
      cel(
        '#ffbe41',
        'M-48 -23Q-60 -71 1 -67Q51 -68 48 -16L32 -24Q4 -42 -36 -20Z',
        '#df5845',
        'M-64 -41L-22 -47L-15 -22L-67 -16Z',
        3.1,
      );
      fill('#fb6738', 'M-9 -65L1 -67L10 -36H-4Z');
      for (const i of [-1, 1]) {
        cel('#ff9745', oval(i * 45, -14, 10, 17), '#ce4950', `M${i * 45 - 17} -25l25 23L${i * 45 - 17} 7Z`, 2.6);
        const x = i * 23;
        if (shut > 0.49) brush(ink, 4, [x - 10, 3, x - 5, -4, x + 4, -5, x + 10, 4]);
        else {
          dot(ink, x, 0, 5.7 + 2 * startled, 8 + startled);
          dot('#fff', x - 2, -2, 2.6);
        }
        for (let j = 0; j < 2; j++)
          brush('#34435c', 1.9, [
            x,
            13 + j * 4,
            x + 9 * i,
            12 + j * 6,
            x + 16 * i,
            12 + j * 5,
            x + 27 * i,
            11 + j * 8,
          ]);
        dot('#ff9683', x * 1.27, 11, 7, 3.6);
      }
      dot(ink, 0, 6, 7.5, 5);
      if (startled > 0.2) {
        dot(ink, 0, 20, 6, 10);
        dot('#ef6453', 0, 24, 4, 4);
      } else {
        brush(ink, 2.9, [-12, 12, -12, 19, -2, 18, 0, 8]);
        brush(ink, 2.9, [0, 8, 3, 19, 9, 19, 12, 12]);
      }
    });
  }

  function porthole(g, f) {
    const { cel, fill, dot, line, brush, clip } = g;
    const rim = oval(0, 0, 86);
    cel(
      '#f3a336',
      rim,
      '#b9493e',
      'M-87 -16L100 -30V109H-88Z',
      4.4,
      ink,
      '#ffe490',
      'M-100 -5Q0 -86 93 -9L72 -103H-98Z',
    );
    line('#77313e', 2, oval(0, 0, 80));
    for (let i = 0; i < 12; i++) {
      const [x, y] = polar([0, 0], 76, (i * tau) / 12);
      dot(ink, x, y, 4.7);
      dot('#ed9e41', x, y - 1, 3);
      dot(paper, x - 1.2, y - 2, 1.6);
    }
    const glass = oval(0, 0, 66);
    cel('#1d6885', glass, '#1d2949', 'M-69 -10Q2 -71 65 0V-75H-69Z', 5.7);
    clip(glass, () => {
      seal(g, f);
      fill('#3ae4ef48', 'M-72 -3L48 -86L61 -60L-66 42ZM-68 55L67 -49L74 -42L-55 54Z');
      fill('#368fb5', 'M-80 39Q-16 77 75 34V85H-80Z');
      for (let i of [-1, 1]) {
        cel('#a5dacc', oval(i * 31, 44, 13, 16), '#5b9eb5', `M${i * 31 - 15} 42l33 5v19h-37Z`, 2.6);
      }
    });
    brush('#f3fff4', 5.6, [-62, -5, -57, -36, -47, -45, -22, -58]);
    brush(aqua, 4, [-4, 62, 34, 63, 55, 39, 61, 16]);
    dot(foam, -42, -40, 6, 3, -0.75);
  }

  function divingBell(g, f, x, y, tilt) {
    const { at, cel, fill, dot, line, brush, box, clip } = g;
    const hookX = x + 145 * sin(tilt),
      hookY = y - 145 * cos(tilt);
    const lift = beat(f, 40, 48, 88, 105);
    // A little slack snakes down to the shackle once buoyancy takes over.
    const cable = `M473 -55Q${458 - 85 * lift} ${hookY * 0.15} ${hookX} ${hookY * 0.46}Q${hookX + 48 * lift} ${hookY * 0.69} ${hookX} ${hookY}`;
    line(ink, 15, cable);
    line('#5d6180', 8, cable);
    line('#ffd97b', 2, cable);
    at(x, y, tilt, () => {
      const dark = '#61293c',
        vermilion = '#f34c26',
        amber = '#ffac29';
      for (const side of [-1, 1])
        at(
          112 * side,
          5,
          0,
          () => {
            cel('#313958', 'M-28 -52H20Q45 -42 45 -6Q46 37 21 53H-20Z', ink, 'M-35 -6L57 12V64H-29Z', 4);
            cel(
              amber,
              'M17 -59L42 -46Q62 5 39 53L14 61Q28 -14 17 -59Z',
              '#d9462e',
              'M13 -6L55 -8L54 64H8Z',
              4,
              ink,
              '#ffe57d',
              'M15 -61L48 -51L47 -26L12 -42Z',
            );
            for (let j = -1; j <= 1; j++) line(dark, 4, `M29 ${j * 19 + 1}L46 ${j * 18 - 3}`);
          },
          side,
          1,
        );
      cel('#222e4e', 'M-77 80L-72 116Q0 135 73 116L77 75Z', ink, 'M-81 103H83V131H-84Z', 4.5);
      for (let k = -2; k <= 2; k++) box('#53718a', k * 29 - 3, 99, 7, 16);
      const hull =
        'M-131 -3C-131 -86 -74 -123 3 -120C88 -119 134 -72 133 12L122 57Q114 105 1 108Q-118 104 -124 62Z';
      cel(
        vermilion,
        hull,
        '#b62d38',
        'M-149 -51Q-99 -23 -89 5Q-50 65 63 53Q102 49 153 -13V141H-161Z',
        5,
        ink,
        '#ffa433',
        'M-137 -35Q-61 -118 40 -79L113 -56L151 -20V-130H-152Z',
      );
      clip(hull, () => {
        fill('#ffd455', 'M-150 -15Q-44 -36 151 -19V11Q-60 2 -148 14Z');
        fill('#e77a33', 'M-145 1L-101 -21L-109 17L-149 20Z');
        for (const side of [-1, 1])
          at(
            0,
            0,
            0,
            () => {
              line(dark, 3, 'M82 -112Q144 -2 97 100M104 30L133 36');
              brush('#fdaa40', 4, [91, 80, 105, 68, 110, 58, 113, 41]);
              for (let j = 0; j < 3; j++) dot(dark, 110 - 3 * abs(j - 1), 38 + j * 9, 2.8, 3);
              fill(dark, 'M93 -54L104 -59L110 -46L98 -42Z');
            },
            side,
            1,
          );
      });
      // Foot ring, double collar and lifting eye.
      cel(
        amber,
        'M-119 55Q-24 96 118 56L118 78Q0 136 -116 81Z',
        '#c34535',
        'M-126 59Q-17 115 127 61V120H-130Z',
        3.8,
      );
      for (let i = -3; i <= 3; i++) dot(dark, i * 32, 93 - 2.2 * i * i, 4);
      cel(
        '#d54427',
        'M-55 -102L-47 -124Q0 -137 48 -124L53 -99Q2 -86 -55 -102Z',
        dark,
        'M-55 -118Q12 -100 45 -125V-88H-62Z',
        3.6,
      );
      line(ink, 21, oval(0, -137, 26, 23));
      line('#d07d42', 12, oval(0, -137, 26, 23));
      brush('#ffd775', 5, [-25, -138, -21, -166, 12, -163, 21, -150]);
      cel('#3a4a67', 'M-13 -179H13L11 -150Q0 -131 -11 -149Z', ink, 'M-15 -170L16 -155V-131H-15Z', 3.8);
      box('#f8c269', -8, -168, 16, 6);
      dot('#ffa33b', 0, -152, 5);
      dot('#ffea9b', 0, -154, 3);
      at(-7, 4, 0, () => porthole(g, f));
      brush('#fff4a2', 4.2, [-118, -30, -110, -71, -73, -90, -50, -91]);
      brush('#ffb348', 3.8, [75, 87, 103, 81, 126, 74, 127, 12]);
      brush(dark, 2.5, [-113, 3, -116, 11, -114, 29, -109, 32]);
      // Tiny hand-cut glints rotate with the casing.
      for (const [x, y, s] of [
        [-89, -72, 1],
        [121, -31, 0.5],
        [-54, -48, 0.62],
      ]) {
        at(
          x,
          y,
          0.05,
          () => {
            fill('#fffbd0', 'M0 -20L3 -3L14 0L3 2L0 19L-2 3L-15 0L-3 -3Z');
          },
          s * (0.72 + 0.36 * cos((tau * f) / 24 + x)),
        );
      }
    });
  }

  function seaRing(g, x, y, r, k) {
    const { at, brush } = g;
    if (r < 1 || k <= 0) return;
    at(x, y, 0, () => {
      const h = r * 0.145;
      for (let side of [-1, 1])
        at(
          0,
          0,
          0,
          () => {
            brush('#092d50', 9 * k, [-r * 0.75, h, -r * 1.5, h * 0.3, -r, -h, -0.19 * r, -h]);
            brush('#85f1ec', 6 * k, [-r * 0.85, h * 0.8, -r * 1.44, h * 0.2, -r * 0.97, -h, -0.12 * r, -h]);
            brush(foam, 3 * k, [-r * 0.86, h * 0.48, -r * 1.26, h * 0.19, -r * 0.86, -h, -0.51 * r, -h * 0.87]);
            brush('#589fbf', 4 * k, [-r * 1.3, h, -r * 1.14, 1.42 * h, -0.3 * r, 1.42 * h, r * 0.12, h * 1.15]);
          },
          side,
          1,
        );
    });
  }

  function crown(g, f, side, front, delay) {
    const { at, cel, fill, brush, dot, ctx, p, clip } = g;
    const age = f - 40 - delay;
    if (age < 0 || age >= 31) return;
    const t = age / 24;
    const height = B.pose(age, [
      [0, 0.025],
      [2, 0.54],
      [5, 0.94],
      [8, 1],
      [12, 0.85],
      [16, 0.43],
      [20, 0.16],
      [25, 0.05],
      [31, 0],
    ])[0];
    const sx = (0.12 + 0.9 * ramp(age, -2, 9) + 0.22 * ramp(age, 8, 21)) * (1 - ramp(age, 21, 31));
    const reach = (front ? 0.73 : 1.02) * (side > 0 ? 0.95 : 1);
    const thickness = (front ? 0.37 : 1) * (side < 0 ? 0.83 : 1);
    // The two wakes have different launch heights and arrive on staggered cels.
    at(
      454 + (front ? 68 : 74) * side,
      front ? surface + 18 : surface - 10,
      0,
      () => {
        const drift = (side < 0 ? 0.15 : -0.04) - 0.27 * ramp(age, 4, 19);
        ctx.transform(1, 0, -drift, 1, 0, 0);
        const left =
          'M-16 15Q42 -36 11 -112Q30 -95 39 -64C60 -106 -9 -199 20 -203Q36 -208 40 -171Q51 -134 65 -157Q76 -181 49 -247Q43 -262 58 -269Q75 -275 86 -227Q96 -175 111 -169Q124 -162 129 -203C137 -150 159 -144 178 -223Q192 -279 208 -260Q219 -248 199 -224Q178 -185 187 -171Q198 -155 224 -187C196 -129 246 -160 252 -143Q264 -124 237 -124Q195 -128 191 -92Q242 -120 252 -92Q281 -82 284 -110Q281 -60 244 -72Q245 -43 299 -57Q272 -39 331 -19Q300 -18 305 -9Q328 -1 359 -1Q291 8 336 19L191 28Q94 12 -16 15Z';
        const right =
          'M-31 25C28 -51 23 -122 9 -161Q21 -160 51 -120C46 -199 14 -246 31 -257Q45 -265 53 -234Q68 -182 97 -182Q135 -174 129 -227Q134 -213 139 -201C149 -242 174 -301 194 -284Q208 -274 190 -253Q152 -191 188 -190Q217 -187 231 -225Q226 -193 211 -166C249 -176 261 -203 281 -182Q288 -167 253 -163Q210 -150 214 -126Q222 -102 262 -129C238 -100 225 -82 268 -91Q268 -77 251 -68Q264 -45 304 -55Q312 -44 293 -38Q302 -18 350 0Q259 -4 281 12L316 21Q171 48 -31 25Z';
        const sheet = side < 0 ? left : right;
        const trough =
          'M-31 57L23 -103Q93 -18 55 -190Q88 -129 108 -142Q146 -154 150 -219Q159 -162 137 -110C167 -132 167 -160 216 -157Q161 -115 186 -95Q212 -85 238 -105Q182 -31 266 -73Q227 -19 332 2L355 53Z';
        const light =
          'M-44 13L0 -322H309V-120L246 -92C282 -176 212 -37 195 -76Q210 -118 228 -137Q188 -123 172 -98Q177 -147 213 -179Q193 -167 177 -170Q151 -173 160 -211Q118 -137 89 -164Q52 -189 50 -216Q74 -106 56 -88Q31 -122 6 -122L-13 3Z';
        cel(aqua, sheet, blue, trough, 3, marine, foam, light);
        clip(sheet, () => {
          fill(
            '#12639d',
            'M-50 30L24 -92Q72 -16 82 -86Q100 -65 119 -114C120 -73 112 -54 156 -82Q142 -24 229 -61Q206 -1 331 15L330 54H-50Z',
          );
          fill('#9cefe0', 'M28 4Q92 3 126 -41L115 -16L161 -28L151 -10Q192 -29 211 -26L198 -12L254 10L101 24Z');
          brush(foam, 8, [110, -134, 167, -145, 124, -220, 186, -265]);
          brush(foam, 6, [182, -86, 190, -114, 227, -100, 239, -138]);
          brush('#46bbc9', 4, [114, -136, 111, -87, 85, -120, 72, -159]);
          brush(blue, 5, [62, -73, 57, -97, 71, -137, 45, -193]);
          brush(foam, 6, [153, -35, 178, -69, 239, -36, 262, -58]);
          for (const [x, y, r, h] of [
            [65, -145, 4, 13],
            [190, -121, 4, 8],
            [100, -107, 9, 17],
            [184, -95, 7, 14],
            [169, -187, 6, 11],
            [207, -72, 8, 13],
          ]) {
            dot(foam, x, y, r, h, 0.43);
          }
        });
      },
      sx * reach * side,
      max(0.003, height * thickness),
    );
    // Separate beads fly free of the edge and hit the water on the way down.
    if (age === 0) return;
    if (!front) {
      B.spray(ctx, 451 + side * 122, surface - 69, t - 0.045, {
        seed: 170 + side,
        angle: side < 0 ? -2.22 : -0.97,
        spread: 1.39,
        count: Math.round(16 * p.bits),
        speed: 979,
        gravity: 1730,
        life: 1.12,
        floor: surface,
        size: 5.3,
        ink: foam,
        shade: aqua,
        edge: marine,
        line: p.weight * 1.45,
      });
    }
    const dir = side < 0 ? -2.12 : -1.04;
    B.spray(ctx, 454 + side * 92, surface, t, {
      seed: side * (front ? 76 : 21),
      angle: dir,
      spread: front ? 1.6 : 0.97,
      count: Math.round((front ? 11 : 22) * p.bits),
      speed: front ? 539 : 833,
      gravity: front ? 1040 : 1300,
      life: 1.27,
      floor: surface + 12,
      size: front ? 6 : 7,
      ink: foam,
      shade: aqua,
      edge: marine,
      line: p.weight * 1.5,
    });
  }
  function hoist(ctx, frame, p, bad) {
    const g = drawing(ctx, p),
      { at, clip, cel, dot, fill, brush } = g;
    const f = exposure(frame, p.step, [
      [33, 68],
      [103, 122],
    ]);
    const [x, y, tilt] = B.pose(f, bellKeys),
      age = f - 40;
    const swell = beat(f, 40, 46, 59, 76),
      wet = beat(f, 40, 42, 106, 111);
    const shake = [0, 6, -4, 3, -2, 1][age] || 0;
    at(0, shake, 0, () => {
      cove(g, f);
      const reflection = sat((y - 109) / 140);
      dot('#143454', x, surface, 139 * reflection, 24 * reflection);
      for (let j = 0; j < 8; j++) {
        const w = (128 - j * 10) * reflection,
          dx = 14 * sin((tau * f) / 18 + j * 0.6);
        brush(j % 3 ? '#d75641' : '#f98946', 3, [
          x - w + dx,
          surface + j * 5,
          x - w * 0.35,
          surface + j * 5 - 2,
          x + 41,
          surface + j * 5 + 3,
          x + w + dx,
          surface + j * 5,
        ]);
      }
      for (const t of [age, age - 8, age - 19, f - 105])
        if (t > 0 && t < 54) {
          seaRing(g, 454, surface, 94 + 14 * t, (1 - ramp(t, 22, 54)) * (1 - ramp(f, 127, 142)));
        }
      if (wet) seaRing(g, x, surface, 172 + 5 * sin(0.4 * f), wet * 0.8);
      if (!bad) {
        crown(g, f, -1, false, 0);
        crown(g, f, 1, false, 1);
      }
      const fall = beat(f, 34, 38, 41, 45),
        rise = beat(f, 102, 108, 111, 116);
      if ((fall || rise) && p.drag > 0) {
        const motion = (u, t) => {
          const [cx, cy] = B.pose(f - t * p.drag * (rise ? 5 : 3.8), bellKeys);
          return [cx + (u - 0.5) * 236, cy + (rise ? 1 : -1) * (85 - 76 * (u - 0.5) ** 2)];
        };
        B.sweep(ctx, motion, { ink: rise ? aqua : '#ffd862', reach: 0.84, alpha: 0.63 });
        B.wake(ctx, motion, 236, { ink: rise ? foam : wine, seed: 202, spacing: 6, reach: 1.3 });
        B.wake(ctx, motion, 236, { ink: foam, seed: 32, spacing: 9, reach: 1.5 });
      }
      clip(`M-40 -30H1000V${surface}Q${x + 87} ${surface - 5} ${x} ${surface + 7}T-40 ${surface}Z`, () => {
        divingBell(g, f, x, y, tilt);
      });
      if (bad) {
        B.impact(ctx, x, surface, age / 24, { ink: foam, turn: 0.25, count: 22, radius: 308, life: 1.25 });
        B.impact(ctx, x, surface, age / 24, { ink: aqua, turn: 0.15, count: 22, radius: 246, life: 1.25 });
      } else {
        crown(g, f, -1, true, 1);
        crown(g, f, 1, true, 2);
      }
      // The cuff of foam is in front of the hull, the large sheets behind.
      if (wet > 0) {
        at(
          x,
          surface + 2,
          0,
          () => {
            const surge = 5 * sin(f * 0.53);
            const lip = `M-205 16Q-179 12 -149 0Q-150 -14 -131 -6Q-123 -14 -102 ${surge - 4}Q-81 -10 -66 1Q-41 6 -32 2Q-11 8 2 -2Q29 4 43 0Q71 -10 87 -6Q110 -19 126 -7Q141 -21 157 1Q180 6 202 4Q179 15 144 13Q126 28 69 21Q-10 34 -59 22Q-92 33 -152 18Z`;
            cel(
              foam,
              lip,
              '#2fa1bc',
              'M-222 10L-123 2L-99 13L-20 9L31 14L80 9L124 1L178 12L217 0L206 36H-218Z',
              2.6,
              marine,
            );
            brush(aqua, 6, [-124, 4, -87, 32, 64, -3, 145, 6]);
            brush(foam, 4, [-81, 15, -58, 12, -32, 21, 65, 17]);
          },
          wet,
          wet * (1 + swell),
        );
      }
      if (f >= 106 && f <= 135) {
        for (const i of [-2, -1, 0, 1, 2]) {
          const t = (f - 106 - abs(i) * 2) / 24;
          const x0 = x + i * 29,
            base = y + 109;
          if (t > 0 && t < 0.49) {
            const w = (1 - t / 0.49) * 10;
            const end = min(surface, base + 116);
            brush(aqua, w, [x0, base, x0 + 5, base + 25, x0 - 3, end - 16, x0, end]);
            brush(foam, w * 0.55, [x0 + 2, base, x0 + 7, base + 25, x0, end - 16, x0 + 1, end]);
          }
          const [hookX, hookY] = B.pose(108 + abs(i) * 2, bellKeys);
          B.spray(ctx, hookX + i * 29, hookY + 107, t - 0.16, {
            seed: 9 + i,
            angle: 1.57,
            speed: 118,
            spread: 1.2,
            gravity: 1200,
            size: 5,
            ink: foam,
            shade: aqua,
            floor: surface,
            life: 0.77,
            count: Math.round(4 * p.bits),
          });
        }
      }
      // Wide dark foreground swells cross the crop and catch the sunset.
      at(0, 5 * sin((tau * f) / 48), 0, () => {
        fill(
          '#112b50',
          'M-30 457Q38 469 110 461L93 470Q166 478 189 466Q239 494 357 491L328 497Q498 492 607 484L581 478Q656 484 738 469Q798 458 830 467L819 461Q914 466 1010 427V560H-30Z',
        );
        fill(
          '#1c547c',
          'M-26 460L119 483L54 480L108 490L30 484L52 491L-21 481ZM158 479L312 499L264 503L399 512L312 511L386 522L213 505L257 501L113 483ZM529 505L756 473L727 486L884 465L770 488L841 484L683 505L729 492Z',
        );
        brush('#58b5cf', 5, [-32, 453, 70, 472, 151, 448, 192, 477]);
        brush('#ffd577', 5, [511, 499, 607, 488, 749, 453, 837, 466]);
        brush('#4597af', 3, [309, 493, 446, 489, 503, 486, 573, 487]);
      });
    });
  }

  globalThis.RezicsStudy = {
    id: 'cel',
    number: '16',
    name: 'Cel animation',
    blurb: 'Held poses, tapered ink and sudden bursts of movement give each drawing weight.',
    controls: [
      { id: 'weight', label: 'Ink weight', min: 0.45, max: 1.8, value: 1, step: 0.05, unit: '×' },
      { id: 'depth', label: 'Cel shadow', min: 0, max: 1, value: 1, step: 0.05, unit: '' },
      { id: 'step', label: 'Hold length', min: 1, max: 4, value: 2, step: 1, unit: 'f' },
      { id: 'drag', label: 'Smear length', min: 0, max: 1.6, value: 1, step: 0.1, unit: '×' },
      { id: 'bits', label: 'Debris', min: 0, max: 2, value: 1, step: 0.1, unit: '×' },
    ],
    clips: [
      {
        id: 'slugger',
        title: 'Last inning',
        frames: 120,
        hero: 35,
        events: [26, 35, 42, 55],
        note: 'The hands lead the barrel. Follow the open arc over the cap into a four-frame hold at the ball.',
        fault: 'A straight streak slices across the eyes and skips the barrel’s turn.',
        fix: 'Trace two points on the barrel through its actual rotation, behind the face.',
        paint: batter,
      },
      {
        id: 'courier',
        title: 'Right of way',
        frames: 140,
        hero: 30,
        events: [22, 30, 59, 84, 104],
        note: 'The heels dig in before the ears catch up. Watch the bird land and the outstretched paw give under its weight.',
        fault: 'The courier keeps cycling the legs through a stop without reacting.',
        fix: 'Plant the heels, lean against the skid and step back one foot at a time.',
        paint: courier,
      },
      {
        id: 'bell',
        title: 'Harbor patrol',
        frames: 144,
        hero: 47,
        events: [28, 40, 47, 63, 107],
        note: 'The bell plunges into the bay. Its underwater rebound leads the last falling beads of spray.',
        fault: 'An even starburst expands through the hull and below the waterline.',
        fix: 'Split the crown around the hull and let loose drops return under gravity.',
        paint: hoist,
      },
    ],
  };
})();

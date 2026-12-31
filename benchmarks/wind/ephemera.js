// SPDX-License-Identifier: AGPL-3.0-only
// A moving souvenir postcard, printed in four inks on uncoated stock.
(() => {
  const ivory = '#fff0cb',
    ink = '#192f39',
    sea = '#32777b',
    foam = '#d2dfc6';
  const rust = '#9c3428',
    scarlet = '#de3929',
    yellow = '#f7b32e',
    gold = '#d78721';
  const cloud = '#f7e9c8',
    blue = '#426e73',
    peach = '#ffb27d',
    hair = '#2c2526';
  const { sin, cos, PI, atan2, min, max } = Math;
  const tau = PI * 2;
  const clamp = (x) => max(0, min(1, x));
  const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (a, b, t) => a.map((u, i) => mix(u, b[i], t));

  function poses(f, keys) {
    for (let i = 1; i < keys.length; i++) {
      const a = keys[i - 1],
        b = keys[i];
      if (f <= b[0]) return span(a.slice(1), b.slice(1), smooth((f - a[0]) / (b[0] - a[0])));
    }
    return keys.at(-1).slice(1);
  }

  function paint(c, frame) {
    const p = RezicsEphemera.create(c);
    const f = frame - (frame % 2),
      phase = (f * tau) / 144;
    const gust = poses(f, [
      [0, 0],
      [17, 0],
      [29, 0.48],
      [42, 1],
      [53, 0.82],
      [66, 0.93],
      [79, 0.55],
      [93, 0.74],
      [106, 0.38],
      [127, 0.05],
      [144, 0],
    ])[0];
    const [gx, rawGripY, wind, arch, bodyX, crouch, face] = poses(f, [
      // grip, shaft angle, canopy curvature, body shift, knee bend and upward glance
      [0, 339, 249, 0.077, 1, 0, 0, 0],
      [14, 341, 246, 0.092, 1, 0, 0, -0.008],
      [23, 346, 253, 0.154, 0.97, 3, 0.06, -0.024],
      [32, 335, 265, 0.072, 0.902, 1, 0.19, -0.093],
      [39, 322, 278, -0.084, 0.66, -7, 0.37, -0.141],
      [42, 319, 291, -0.14, 0.244, -14, 0.49, -0.198],
      [46, 317, 316, -0.159, -0.893, -23, 0.77, -0.291],
      [50, 313, 326, -0.173, -1.063, -29, 1, -0.397],
      [56, 326, 313, -0.089, -0.97, -19, 0.895, -0.287],
      [66, 328, 316, -0.103, -1, -16, 0.852, -0.243],
      [78, 343, 319, 0.003, -0.991, -5, 0.9, -0.163],
      [88, 354, 325, 0.138, -1.009, 3, 1, -0.03],
      [94, 349, 312, 0.164, -0.802, 5, 0.829, -0.113],
      [98, 338, 286, 0.113, 0.143, 0, 0.491, -0.254],
      [103, 326, 242, -0.039, 1.087, -11, 0.089, -0.31],
      [109, 339, 257, 0.12, 0.946, 0, 0.206, -0.112],
      [117, 343, 244, 0.08, 1.016, 3, 0, 0.022],
      [131, 338, 249, 0.072, 1, 0, 0.03, 0],
      [144, 339, 249, 0.077, 1, 0, 0, 0],
    ]);
    const rand = RezicsEphemera.sequence(2793);
    const local = (x, y, a, fn) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      fn();
      c.restore();
    };
    function shape(path, color, stroke = null, width = 1) {
      const d = typeof path === 'string' ? new Path2D(path) : path;
      if (color) {
        c.fillStyle = color;
        c.fill(d);
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke(d);
      }
    }
    const line = (d, col, w = 1) => shape(d, null, col, w);
    function rect(x, y, w, h, col) {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    }
    function dot(x, y, rx, ry, col, rot = 0) {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, rx, ry, rot, 0, tau);
      c.fill();
    }
    function paper(d, col, h = 2, print = () => {}) {
      const shape = typeof d === 'string' ? new Path2D(d) : d;
      p.sheet({ x: 0, y: 0, w: 0, h: 0, shape, paper: col, lift: h, shadow: 0.29 }, print);
    }
    function screen(x, y, w, h, step, r, col) {
      for (let j = 0; j < h / step; j++) {
        for (let i = 0; i < w / step; i++) dot(x + (i + 0.5 * (j % 2)) * step, y + j * step, r, r, col);
      }
    }
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    rect(0, 0, 960, 540, '#1c373d');
    const gradient = c.createRadialGradient(464, 250, 41, 470, 270, 581);
    gradient.addColorStop(0, '#35545a');
    gradient.addColorStop(1, '#182e35');
    rect(0, 0, 960, 540, gradient);
    // A punched admission and the folded harbor chart that supported the card.
    p.sheet(
      { x: 493, y: 265, w: 782, h: 431, angle: 0.066, paper: '#d3b17b', rough: 2.7, lift: 4, seed: 1 },
      () => {
        for (let i = 0; i < 30; i++) rect(20, 13 + i * 14, 742, 1, '#99765a');
        p.fold(295, 0, 431, PI / 2, 18);
      },
    );
    p.sheet(
      {
        x: 117,
        y: 275,
        w: 324,
        h: 126,
        angle: -1.416,
        paper: '#e2a73e',
        nick: 12,
        punches: [[288, 24, 8.5]],
        lift: 5,
        rough: 1,
        seed: 9,
      },
      () => {
        c.lineWidth = 1.8;
        c.strokeStyle = ink;
        c.strokeRect(12, 10, 300, 106);
        p.text('WEST PIER', 25, 22, 211, 23, ink, { family: 'serif', tracking: 5 });
        p.text('A D M I T   O N E', 27, 62, 209, 12, ink, { family: 'monospace' });
        p.text('14', 263, 44, 35, 29, ink);
        for (let i = 0; i < 16; i++) rect(248, 4 + i * 7, 1.6, 4, ink);
        p.fold(64, 0, 126, PI / 2, 7);
      },
    );
    p.sheet(
      {
        x: 793,
        y: 395,
        w: 274,
        h: 159,
        angle: 0.243,
        paper: '#a4bdb0',
        lift: 3,
        nick: 11,
        rough: 2,
        punches: [[232, 31, 9]],
        seed: 7,
      },
      () => {
        for (let i = 0; i < 8; i++) rect(19, 17 + i * 16, 185, 1.4, blue);
        local(237, 131, -PI / 2, () => p.text('19  SEP', 1, -10, 69, 14, ink, { family: 'monospace' }));
      },
    );

    function gull(x, y, s, a) {
      local(x, y, a, () => {
        c.scale(s, s);
        shape('M-28 2 Q-13 -9 0 -1 Q11 -11 24 -9 Q8 -4 1 4 Q-14 -3 -28 2', blue);
      });
    }
    function coast() {
      rect(0, 0, 712, 428, '#9cbdba');
      rect(0, 146, 712, 103, '#b0c9bb');
      // Long printed cloud banks. Only the wisps break free in the gust.
      shape('M-3 78 L27 78 Q39 50 66 53 Q80 22 121 41 Q158 29 169 59 Q187 57 198 72 L285 78 L-3 84Z', cloud);
      shape(
        'M390 136 L429 132 Q436 113 462 114 Q482 70 518 99 Q542 96 556 116 Q577 112 587 127 L729 133 L731 149 L337 149Z',
        cloud,
      );
      shape('M-2 197 L9 189 Q27 167 46 175 Q73 134 103 170 Q130 153 147 187 L324 199 L-4 204Z', foam);
      shape(
        'M0 234 Q85 205 153 226 Q189 206 242 226 Q376 198 441 221 Q498 194 555 225 L710 207 L716 257 L0 265Z',
        '#719397',
      );
      rect(0, 238, 712, 133, sea);
      for (let i = 0; i < 114; i++) {
        const y = 239 + rand() * 126,
          x = rand() * 723 - 34;
        const w = 5 + rand() * 54;
        rect(x, y, w, 0.6 + rand() * 1.9, i % 3 ? '#69a09a' : foam);
      }
      shape(
        'M467 254 L507 232 L520 233 L551 210 L565 215 L602 192 L633 191 L660 180 L667 186 L713 169 L714 249 L617 249 L543 255Z',
        ink,
      );
      shape('M489 242 L546 225 L551 210 L567 214 L603 191 L647 185 L582 204 L557 223Z', '#617451');
      shape('M561 247 L597 217 L637 222 L664 197 L718 207 L730 249Z', '#334d53');
      local(599, 186, 0, () => {
        shape('M-13 8 L-6 -42 L6 -42 L15 8Z', ivory);
        shape('M5 -41 L14 9 L4 9 L1 -41Z', '#b68964');
        rect(-11, -46, 22, 5, ink);
        rect(-7, -58, 14, 12, ink);
        rect(-4, -56, 5, 7, ivory);
        shape('M-11 -58 L0 -67 L11 -58Z', rust);
        rect(-2, -72, 2, 7, ink);
        rect(-4, -36, 4, 6, blue);
        rect(-6, -18, 5, 6, blue);
        rect(-5, -3, 7, 12, ink);
        shape('M17 8 L17 -8 L45 -8 L45 8Z', ivory);
        shape('M11 -8 L24 -18 L38 -18 L49 -8Z', rust);
        rect(31, -4, 6, 12, ink);
      });
      for (const [x, y, s] of [
        [95, 112, 0.77],
        [64, 135, 0.47],
        [539, 63, 0.73],
        [564, 84, 0.47],
      ])
        gull(x + 3 * sin(phase), y + 4 * cos(phase + x), s, sin(x) * 0.23);
      for (let i = 0; i < 20; i++) {
        const x = rand() * 697 - 12,
          y = 249 + rand() * 105;
        local(x, y, 0, () => {
          const a = 1 + gust * 0.618;
          c.scale(a, a);
          shape('M-18 4L-5 1Q1 -8 11 -6L8 -3Q15 -5 18 -1L42 3L6 2L4 0L-1 4Z', i % 2 ? ivory : foam);
        });
      }
      shape('M-2 354 Q120 349 138 365 L630 355 L712 352 L715 380 L0 381Z', ink);
      rect(0, 365, 712, 64, '#ad805b');
      for (let j = 0; j < 6; j++) rect(0, 367 + j * 13, 712, 2, '#6a4c3f');
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 3; i++) {
          rect(i * 279 - j * 81 + 137, 368 + j * 13, 2, 12, '#795540');
        }
      for (let i = 0; i < 99; i++) {
        const x = rand() * 712,
          y = rand() * 58 + 366;
        rect(x, y, 4 + rand() * 74, 0.81, i % 2 ? '#d4a26c' : '#875239');
      }
      // Rail rope is interrupted by the figure, behind the moving silhouette.
      for (const [x, z] of [
        [-59, 116],
        [116, 289],
        [289, 463],
        [463, 658],
        [658, 831],
      ]) {
        line(`M${x} 319 Q${(x + z) / 2} 377 ${z} 319`, ink, 5.6);
        line(`M${x} 317 Q${(x + z) / 2} 375 ${z} 317`, creamColor, 2.1);
        rect(z - 8, 303, 16, 70, ink);
        rect(z - 10, 301, 20, 7, ink);
        rect(z - 6, 311, 4, 55, blue);
        for (let i = 0; i < 3; i++) rect(z - 9, 316 + i * 3.9, 18, 2.1, '#bd8752');
      }
      p.fold(482, 0, 428, PI / 2, 11);
      p.fold(0, 312, 712, 0, 5);
    }
    const creamColor = '#e0cca1';
    function windMarks() {
      if (gust <= 0.02) return;
      c.save();
      c.globalAlpha = 0.28 + 0.629 * gust;
      for (let i = 0; i < 18; i++) {
        const x = 838 - ((f * (5 + (i % 4)) + i * 197) % 972),
          y = 36 + ((i * 59) % 288);
        const w = (17 + ((i * 77) % 105)) * gust;
        line(`M${x} ${y} q${-w * 0.5} 0 ${-w} ${-w * 0.036}`, white, i % 2 ? 1.4 : 2.6);
      }
      for (let j = 0; j < 7; j++) {
        const t = clamp((f - 21 - j * 8) / 42);
        if (t <= 0 || t >= 1) continue;
        const x = 765 - 835 * t,
          y = 246 + j * 10 - 182 * sin(t * PI) + 29 * sin(5 * PI * t + j);
        local(x, y, 6 * t + j, () => {
          shape('M-10 0 Q-2 -8 10 0 Q1 7 -10 0', j % 2 ? '#96613e' : '#da942c');
          line('M-14 2L8 0', rust, 1);
        });
      }
      c.restore();
    }
    const white = '#fff9da';

    const duck = poses(f, [
      [0, 0],
      [22, 0],
      [34, 12],
      [40, 21],
      [45, 0],
      [144, 0],
    ])[0];
    const sx = 217 + bodyX,
      sy = 224 + crouch * 41 + duck;
    const cx = 225 + bodyX,
      cy = 180 + crouch * 42 + duck;
    const hx = 209 + bodyX * 0.74,
      hy = 300 + 15 * crouch;
    const gy = rawGripY - 29 * clamp(arch * 1.41);
    const grip = [gx, gy];
    const shaft = (d) => [gx + d * sin(wind), gy - d * cos(wind)];
    const [ux, uy] = shaft(184);
    const runner = poses(f, [
      [0, 81],
      [31, 81],
      [39, 96],
      [47, 141],
      [78, 140],
      [87, 141],
      [94, 102],
      [100, 68],
      [104, 64],
      [112, 79],
      [123, 81],
      [144, 81],
    ])[0];
    const reach = poses(f, [
      [0, 0],
      [45, 0],
      [51, 0.134],
      [58, 0.333],
      [68, 1],
      [105, 1],
      [111, 0.672],
      [126, 0],
      [144, 0],
    ])[0];
    const sleeveEnd = span([sx + 18 + 22 * gust, sy + 63 + 4 * gust], shaft(runner), reach);
    const leadShoulder = [sx - 5, sy + 18],
      farShoulder = [sx + 19, sy + 8];

    function legs() {
      dot(216, 408, 127, 9, 'rgba(39,32,30,.39)');
      const seat = [hx, hy];
      for (const [j, dx] of [
        [0, 1],
        [1, -1],
      ]) {
        const ankle = [dx < 0 ? 133 : 269, 385];
        const knee = [(hx + ankle[0]) * 0.5 + crouch * 18 + dx * 6, 347 + crouch * 6];
        const hem = span(knee, ankle, 0.58);
        const color = j ? '#254451' : ink;
        line(`M${seat} L${knee} L${ankle}`, color, 34);
        line(`M${seat} L${knee} L${hem}`, j ? '#416372' : '#273c43', 19);
        local(ankle[0], ankle[1], 0, () => {
          shape('M-19 -19 L14 -19 L15 -3 L37 5 Q48 8 48 20 L44 24 L-20 24 L-22 9Z', ink);
          rect(-20, 18, 68, 4, '#0e2429');
          rect(-18, -16, 32, 4, gold);
          shape('M15 -1 L30 4 L32 8 L12 3Z', '#3b5359');
          line('M8 -2L16 1 M11 -6L17 -3', ivory, 1.6);
        });
      }
    }
    function tail() {
      const x = sx - 32,
        y = sy - 4;
      for (let j = 0; j < 2; j++) {
        local(x, y + 3 * j, 0.054 * sin(phase + j) - 0.597 * (1 - gust) + 0.129 * j, () => {
          const dx = -89 - j * 18 - gust * 46;
          const h = -8 + 14 * sin(phase * 4 + j) * gust;
          const d = `M16 1 Q-32 ${-9 - h} -59 ${h} T${dx} ${-h} l-4 24 Q${dx * 0.616} ${8 + h} -65 ${22 + h} T14 23 Z`;
          paper(d, j ? '#197571' : ink, 1, () => {
            for (let i = 0; i < 8; i++) rect(dx + 10 + i * 24, -40, 5, 100, j ? ivory : '#498a82');
          });
          for (let i = 0; i < 6; i++) line(`M${dx - 2} ${-h + i * 4}l-9 ${2 * sin(i)}`, j ? sea : ink, 2.3);
        });
      }
    }
    function coat() {
      const end = 338 + crouch * 16,
        left = hx - 62 - gust * 56;
      const body = `M${sx - 23} ${sy - 13} Q${sx - 49} ${sy + 4} ${sx - 52} ${sy + 43}
        Q${sx - 69} ${sy + 67} ${left} ${end - 9} Q${hx - 26} ${end + 15} ${hx + 75} ${end}
        L${sx + 49} ${sy + 69} Q${sx + 51} ${sy - 4} ${sx + 20} ${sy - 14}Z`;
      paper(body, yellow, 4, () => {
        shape(
          `M${sx - 11} ${sy - 2} L${sx + 43} ${sy + 46} L${hx + 6} ${end + 3}
          L${left} ${end + 17} L${left - 20} ${end - 5} Q${sx - 28} ${sy + 55} ${sx - 11} ${sy - 2}Z`,
          '#df8e1c',
        );
        screen(left - 20, end - 28, 111, 38, 4, 1.04, '#b06b27');
        line(`M${left} ${end - 16} Q${hx - 26} ${end + 5} ${hx + 75} ${end - 8}`, '#a66126', 2);
        const seam = `M${sx + 25} ${sy} L${hx + 51} ${end}`;
        line(seam, '#bc6f1b', 2.4);
        for (let i = 0; i < 4; i++) {
          const a = (i + 1) / 5;
          dot(mix(sx + 19, hx + 44, a), mix(sy, end, a), 3.7, 3.7, ink);
        }
        line(`M${sx - 49} ${sy + 63}l35 8l4 -14l-34 -5`, '#b4742c', 3.2);
        p.fold(sx - 28, sy + 26, 130, 1.993, 7);
      });
      shape(
        `M${sx - 19} ${sy - 6} L${sx + 32} ${sy - 1} L${sx + 16} ${sy + 33} L${sx - 21} ${sy + 3}Z`,
        '#ffcf53',
      );
      rect(sx - 12, sy - 35, 23, 30, '#ec925d');
    }
    function portrait() {
      local(cx, cy, face, () => {
        const lashes = poses(f, [
          [0, 1],
          [14, 1],
          [16, 0.05],
          [18, 1],
          [36, 1],
          [42, 0.03],
          [46, 0.1],
          [50, 1.201],
          [76, 1.17],
          [84, 0.827],
          [94, 0.05],
          [104, 0.049],
          [111, 1],
          [144, 1],
        ])[0];
        const tuft = -54 - 24 * gust;
        shape(
          `M-34 -15 Q-57 -14 ${tuft} 1 Q${tuft + 5} 6 ${tuft + 17} 5
          Q${tuft + 5} 12 ${tuft + 4} 22 Q-41 14 -34 29 Q-28 37 -5 32 L4 -18Z`,
          hair,
        );
        paper(
          'M-24 9 Q-34 -29 -4 -35 Q22 -39 28 -19 L31 -4 L44 5 Q47 10 32 10 L31 24 Q28 39 8 35 L-13 30 L-17 11Z',
          peach,
          1,
        );
        shape('M-28 18 Q-52 -13 -28 -35 Q-8 -56 21 -32 L17 -19 Q13 -20 1 -15 Q6 -11 -4 -5 L-10 -5 L-16 12Z', hair);
        dot(-13, 4, 9, 11, peach);
        line('M-17 5Q-17 -3 -10 2', '#b95039', 2.4);
        dot(-14, 14, 3.6, 4, ivory);
        dot(8, 12, 8.6, 5.7, '#ee7958', 0.12);
        line('M11 -15Q17 -20 23 -16', hair, 2.6);
        if (lashes > 0.13) {
          dot(19, -4, 4.1, 6.2 * lashes, ink, -0.091);
          dot(20, -6, 1.18, 1.32, ivory);
        } else line('M12 -6l10 1l-3 3', hair, 2.3);
        if (f >= 46 && f <= 79) dot(26, 20, 4.35, 5.7, rust);
        else line(f > 33 && f < 112 ? 'M16 21Q20 17 28 19' : 'M17 17Q22 23 28 17', rust, 2.4);
        // A slouchy knit cap made from blue-black stock.
        local(-7, -33, 0.04 + 0.077 * gust, () => {
          paper('M-39 3Q-43 -22 -20 -28Q-4 -34 19 -24Q35 -16 36 2L32 8L-36 11Z', ink, 1, () => {
            for (let i = 0; i < 13; i++) line(`M${i * 7 - 44} 10l7 -35`, '#365054', 1.4);
          });
          paper('M-39 -2 Q-4 -11 36 -6 L39 7 Q-4 5 -38 13Z', '#304a50', 0.7);
          rect(16, -4, 12, 10, '#eab65a');
          line('M18 1h8', ink, 1.6);
          dot(-12, -29, 10, 8, ink);
        });
      });
      local(sx, sy, -0.076, () => {
        paper('M-34 -12 Q0 -3 35 -11 L36 6 Q15 19 -36 6Z', '#1a736d', 1, () => {
          for (let i = 0; i < 5; i++) rect(i * 17 - 37, -12, 4, 30, ivory);
        });
      });
    }

    function arm(a, b, near) {
      const dy = b[1] - a[1];
      const bend = near ? 28 : 22;
      const middle = [(a[0] + b[0]) * 0.5 - dy * 0.146, (a[1] + b[1]) * 0.5 + bend];
      const end = span(middle, b, 0.743);
      const d = `M${a}Q${a[0] - 3} ${middle[1] - 9} ${middle} L${end}`;
      line(d, '#9c551c', near ? 34 : 29);
      line(d, near ? yellow : '#d98024', near ? 30 : 26);
      line(`M${a}Q${a[0] - 1} ${middle[1] - 13} ${middle}L${end}`, near ? '#ffcb48' : '#e49c33', 13);
      line(`M${end}L${b}`, '#203e46', 16);
      local(end[0], end[1], atan2(b[1] - end[1], b[0] - end[0]), () => {
        rect(-13, -16, 17, 32, near ? gold : '#a35826');
        rect(-9, -16, 2, 32, '#ffe2a5');
        dot(-2, 8, 2.3, 2.3, ink);
      });
    }
    function fingers(point, far) {
      const [x, y] = point;
      local(x, y, wind, () => {
        paper('M-15 -4Q-10 -14 -1 -12L7 -11Q14 -9 12 -3L12 6Q9 14 0 11L-12 8Z', far ? '#d8845a' : peach, 0.51);
        for (let j = 0; j < 3; j++) line(`M11 ${-5 + j * 5}h-6`, '#b3583b', 1.4);
        shape('M-12 -10Q-7 -18 -1 -16L5 -12Q11 -7 6 -5Q1 -4 -5 -8Z', peach);
        line('M-4 -6Q3 -3 6 -6', '#b3583b', 1.18);
      });
    }

    function canopy() {
      local(gx, gy, wind, () => {
        line('M0 -183V23', ink, 5.6);
        line('M-1 -181V20', '#828a7d', 1.39);
        line('M0 -7V24Q0 44 -15 44Q-30 44 -30 28', ink, 12);
        line('M0 -7V24Q0 44 -15 44Q-30 44 -30 28', '#915632', 8);
        line('M-2 14V24Q-2 38 -14 40', '#ebb672', 2.1);
        rect(-5, -runner - 7, 10, 19, ink);
        rect(-7, -runner - 6, 14, 4, creamColor);
      });
      local(ux, uy, wind, () => {
        const h = (arch > 0 ? 72 : 96) * arch,
          w = 163 + 21 * (1 - min(1, Math.abs(arch)));
        const points = [-1, -0.686, -0.262, 0.262, 0.686, 1].map((t, i) => [
          w * t,
          h + (1 - t * t) * (arch > 0 ? 12 : 16) * arch + gust * 2.6 * sin(i * 2 + phase * 5),
        ]);
        const curve = ([x, y]) => [x * 0.836, y * 0.019];
        const edge = (a, b) => [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5 - 22 * arch];
        const join = ([x, y]) => x + ' ' + y;
        const outer = points[0],
          last = points.at(-1);
        const rim = points
          .slice(1)
          .map((b, i) => 'Q' + join(edge(points[i], b)) + ' ' + join(b))
          .join(' ');
        const surface = `M0 0 Q${curve(outer)} ${outer} ${rim} Q${curve(last)} 0 0Z`;
        // Rear lip peeks through between the front gores.
        shape(`M${outer}Q0 ${h * 1.54} ${last} Q0 ${-h * 0.3} ${outer}Z`, '#8c2928');
        const runnerY = 184 - runner;
        if (arch > 0) {
          for (const i of [0, 1, 4, 5]) {
            const [x, y] = points[i];
            line(`M0 ${runnerY}L${x} ${y}`, ink, 2.7);
          }
        }
        paper(surface, scarlet, 6, () => {
          const colors = ['#bb2c24', '#dc3523', '#f1492a', '#d32e22', '#a92424'];
          for (let i = 0; i < 5; i++) {
            const a = points[i],
              b = points[i + 1];
            shape(`M0 0Q${curve(a)} ${a}Q${edge(a, b)} ${b}Q${curve(b)} 0 0Z`, colors[i]);
            if (i) line(`M0 0 Q${curve(a)} ${a}`, 'rgba(255,200,128,.65)', 1.76);
            const low = a[1] - arch * 11,
              high = b[1] - arch * 11;
            const center = edge(a, b);
            line(
              `M${a[0]} ${low} Q${center[0]} ${center[1] - arch * 11} ${b[0]} ${high}`,
              'rgba(115,24,26,.45)',
              1.47,
            );
          }
          c.save();
          c.scale(1, arch < 0 ? -1 : 1);
          screen(-181, 27, 69, 93, 4, 0.86, '#771820');
          screen(99, 45, 78, 74, 4, 0.76, '#79171c');
          c.restore();
          p.fold(0, 0, 137, (PI / 2) * arch, 4);
        });
        for (let i = 0; i < points.length; i++) {
          const [x, y] = points[i];
          if (arch < 0) {
            line(`M0 0Q${curve([x, y])} ${x} ${y}`, '#7c2424', 2.8);
            line(`M0 ${runnerY} Q${x * 0.423} ${runnerY * 0.792} ${x} ${y}`, ink, 2.37);
            dot(x * 0.4615, runnerY * 0.646 + y * 0.25, 2.1, 2.1, '#bf8c60');
          }
          dot(x, y, 3.35, 3.35, ink);
        }
        if (arch > 0) {
          line('M0 -13V0', ink, 4.2);
          dot(0, -1, 7.8, 3.2, ink);
        } else dot(0, 0, 6.2, 4.2, gold);
      });
    }

    function puppet() {
      legs();
      tail();
      arm(farShoulder, sleeveEnd, false);
      if (reach < 0.61) fingers(sleeveEnd, true);
      coat();
      portrait();
      canopy();
      if (reach >= 0.61) fingers(sleeveEnd, true);
      arm(leadShoulder, grip, true);
      fingers(grip, false);
    }

    const centerX = 483,
      centerY = 271,
      cardAngle = -0.039;
    p.sheet(
      {
        x: centerX,
        y: centerY,
        w: 750,
        h: 466,
        angle: cardAngle,
        paper: '#f8eaca',
        rough: 1.098,
        lift: 10,
        seed: 294,
      },
      () => {
        rect(17, 17, 716, 432, ink);
        local(19, 19, 0, () => {
          c.beginPath();
          c.rect(0, 0, 712, 428);
          c.clip();
          coast();
          windMarks();
          puppet();
        });
        // Narrow registration lines survive inside the trimmed white border.
        p.text('WEST PIER', 28, 452, 76, 7, ink, { family: 'serif', tracking: 11 });
        p.text('Nº  14', 677, 452, 46, 7, ink, { family: 'monospace' });
      },
    );
    p.tape({ x: 160, y: 64, w: 138, h: 37, angle: -0.63, opacity: 0.66, seed: 81 });
    p.tape({ x: 805, y: 472, w: 155, h: 42, angle: -0.614, opacity: 0.64, seed: 13 });
    // A perforated gull stamp overlaps the card edge. The cancel crosses both stocks.
    p.sheet({ x: 816, y: 83, w: 106, h: 122, pitch: 8, angle: 0.142, paper: '#f3e7ca', lift: 1, seed: 13 }, () => {
      rect(9, 9, 88, 104, ink);
      rect(11, 11, 84, 100, ivory);
      rect(13, 13, 80, 96, sea);
      for (let i = 0; i < 23; i++) rect(14, 39 + i * 2.8, 78, 0.79, '#8eb1a3');
      shape('M16 65Q28 38 49 55Q67 20 88 31Q70 37 60 55L68 66L54 62L44 72L49 61Q29 47 16 65Z', ivory);
      p.text('POSTAGE', 19, 18, 65, 8, ivory, { family: 'serif', tracking: 7 });
      p.text('3', 64, 76, 22, 24, ivory);
      p.text('PIER', 19, 94, 33, 8, ivory, { family: 'serif', tracking: 8 });
    });
    p.cancel({
      x: 769,
      y: 105,
      city: 'WEST PIER',
      date: '19 SEP',
      code: 'NORTH BAY',
      tail: 94,
      angle: -0.38,
      r: 41,
      ink,
      opacity: 0.89,
      seed: 53,
    });
    p.texture(0.371, 87);
    c.restore();
  }

  globalThis.RezicsTransfer = {
    title: 'A squall at West Pier',
    frames: 144,
    hero: 62,
    events: [18, 42, 50, 68, 94, 104, 125],
    paint,
  };
})();

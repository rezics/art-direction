// SPDX-License-Identifier: AGPL-3.0-only
// A gale at the harbour. All positions are measured in a 960 by 540 field.
(() => {
  'use strict';
  const { paint, stroke, hold, pose, sweep, wake, impact, spray } = globalThis.RezicsCel;
  const { sin, cos, PI } = Math;
  const ink = '#202744',
    snow = '#fff8df',
    white = '#ffffef',
    ochre = '#dd7430',
    yellow = '#ffcd38';
  const shaft = 258;
  const path = (d) => (typeof d === 'string' ? new Path2D(d) : d);
  function fill(g, d, color) {
    paint(g, path(d), color, { line: 0 });
  }
  function cel(g, d, color, shade, shadow, light, high = snow, line = 3.9) {
    paint(g, path(d), color, {
      ink,
      line,
      shade: shade && path(shade),
      shadeColor: shadow,
      light: light && path(light),
      lightColor: high,
    });
  }
  function edge(g, d, color = ink, n = 3) {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = n;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.stroke(path(d));
    g.restore();
  }
  function spot(g, x, y, w, h, color, line = 0) {
    const d = new Path2D();
    d.ellipse(x, y, w, h, 0, 0, 2 * PI);
    paint(g, d, color, { ink, line });
  }
  function pen(g, color, w, a, b, c, d) {
    stroke(g, [a, b, c, d], color, w);
  }
  function at(g, x, y, a, draw, sx = 1, sy = sx) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(sx, sy);
    draw();
    g.restore();
  }
  const toPoint = (x, y, a, u, v) => [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a)];

  // Grip x, grip y, shaft tilt, dome depth, half span, runner height.
  const load = [
    [0, 472, 334, -0.245, 118, 224, 68],
    [14, 472, 334, -0.245, 118, 224, 68],
    [25, 485, 348, -0.19, 115, 226, 68],
    [34, 458, 362, -0.3, 107, 229, 67],
    [39, 451, 372, -0.35, 92, 231, 65],
    [42, 481, 397, -0.28, 33, 245, 65],
    [44, 511, 431, -0.255, -60, 240, 62],
    [46, 528, 459, -0.255, -133, 209, 61],
    [49, 523, 456, -0.31, -113, 223, 62],
    [53, 514, 449, -0.365, -123, 216, 63],
    [59, 508, 447, -0.34, -116, 219, 63],
    [70, 508, 447, -0.34, -116, 219, 63],
    [79, 531, 432, -0.215, -112, 220, 68],
    [86, 529, 420, -0.165, -114, 223, 123],
    [90, 531, 411, -0.15, -108, 223, 136],
    [94, 495, 452, -0.29, -93, 232, 101],
    [97, 465, 466, -0.426, -18, 243, 76],
    [99, 449, 427, -0.395, 69, 237, 62],
    [101, 446, 345, -0.29, 137, 217, 59],
    [105, 466, 313, -0.22, 112, 227, 65],
    [111, 481, 351, -0.19, 122, 223, 66],
    [118, 470, 336, -0.257, 116, 225, 68],
    [128, 472, 334, -0.245, 118, 224, 68],
    [144, 472, 334, -0.245, 118, 224, 68],
  ];
  // Cheek centre, roll, open eyes, open mouth and scarf pull.
  const acting = [
    [0, 664, 288, -0.026, 1, 0, 0.16],
    [8, 664, 288, -0.026, 1, 0, 0.16],
    [11, 664, 290, -0.026, 0.04, 0, 0.19],
    [14, 664, 288, -0.026, 1, 0, 0.22],
    [22, 670, 291, 0.016, 1, 0.16, 0.65],
    [30, 648, 302, -0.046, 0.81, 0.24, 0.96],
    [38, 624, 315, -0.156, 0.08, 0.09, 1],
    [42, 626, 326, -0.117, 0, 0.1, 1.03],
    [46, 682, 354, 0.21, 0.42, 0.83, 1.19],
    [50, 707, 341, 0.35, 1.15, 1, 0.94],
    [56, 693, 327, 0.238, 1.05, 0.95, 0.88],
    [68, 693, 327, 0.238, 1.05, 0.95, 0.88],
    [74, 691, 328, 0.19, 0.16, 0.28, 0.74],
    [82, 671, 300, 0.129, 0.85, 0.03, 0.6],
    [89, 669, 281, 0.022, 0.63, 0, 0.72],
    [97, 632, 350, -0.11, 0.025, 0.1, 0.56],
    [101, 617, 302, -0.021, 0, 0.04, 0.32],
    [105, 641, 273, 0.165, 0.22, 0.18, 0.52],
    [113, 676, 304, 0.011, 0.95, 0.75, 0.4],
    [123, 661, 288, -0.071, 0.1, 0.66, 0.27],
    [130, 664, 285, -0.015, 0.18, 0.3, 0.2],
    [138, 664, 288, -0.026, 1, 0, 0.16],
    [144, 664, 288, -0.026, 1, 0, 0.16],
  ];
  function tick(n) {
    return (n >= 37 && n <= 54) || (n >= 91 && n <= 107) ? n : Math.round(hold(n / 24, 12) * 24);
  }

  function harbour(g, t, wind) {
    g.fillStyle = '#9adce2';
    g.fillRect(0, 0, 960, 540);
    fill(g, 'M0 275 Q62 253 139 272 Q216 212 319 254 Q520 219 662 254 Q773 208 960 232 V411 H0Z', '#eff0cf');
    at(g, 9 * cos(t), 0, 0, () => {
      fill(
        g,
        'M-18 83 Q39 42 137 71 L89 80 Q145 91 184 77 C270 51 398 88 521 39 L498 60 Q585 25 768 51 Q827 4 988 14 V-12 H-18Z',
        '#73bfd0',
      );
      fill(
        g,
        'M-30 96 Q23 66 111 81 L66 90 Q132 100 259 65 Q199 102 96 110 Q16 117 -16 141Z M484 69 Q679 40 707 39 Q772 1 927 7 Q824 11 773 34 L994 15 L994 38 L583 65Z',
        '#60a8c1',
      );
      fill(
        g,
        'M-27 180 Q-3 158 6 168 Q49 135 91 164 Q147 127 235 148 Q167 152 151 169 L205 171 Q69 181 -27 209Z M633 158 Q698 130 741 140 Q777 98 840 126 Q910 73 984 98 V153 L780 155 L856 145Z',
        '#f5f6de',
      );
      fill(
        g,
        'M13 196 Q170 159 297 177 L199 191 L260 192 L13 213Z M749 175 L998 149 L991 175 L832 182 L901 168Z',
        '#d5edda',
      );
    });
    fill(
      g,
      'M0 324 L24 306 L72 300 L100 305 L153 286 L178 297 L220 273 L257 275 L333 310 L452 314 L514 292 L546 296 L591 272 L645 283 L716 273 L803 286 L877 267 L960 267 V363 H0Z',
      '#75b4bf',
    );
    fill(
      g,
      'M0 339 L56 326 L101 331 L176 314 L196 322 L227 308 L260 311 L365 335 L539 327 L654 327 L821 291 L881 307 L960 282 V363 H0Z',
      '#5093ac',
    );
    fill(g, 'M0 341 H960 V540 H0Z', '#29849f');
    for (let k = 0; k < 24; k++) {
      const y = 350 + ((k * 19) % 125);
      const x = ((k * 83) % 953) + 18 * sin(t * 2 + k);
      pen(
        g,
        k % 3 ? '#66bfc4' : '#daeed7',
        1.25 + (k % 4),
        [x - 49, y],
        [x - 26, y - 3],
        [x + 68, y - 5],
        [x + 113, y - 2],
      );
    }
    // Keep the lighthouse below the normal arc of the canopy.
    at(
      g,
      115,
      314,
      0,
      () => {
        fill(g, 'M-143 44 L-119 14 L-78 4 L-48 7 L-27 -2 L43 0 L63 13 L109 18 L137 41Z', '#32627c');
        fill(
          g,
          'M-134 27 L-97 13 L-64 10 L-76 21 L-47 15 L-9 10 L34 10 L-3 22 L-21 20 L-48 32 L-70 29 L-88 39 H-124Z',
          '#517e8f',
        );
        fill(g, 'M-24 4 L-13 -63 H12 L25 4Z', '#fff4c7');
        fill(g, 'M-18 -33 L-15 -49 H14 L17 -33Z M-23 -3 L-20 -17 H20 L22 -3Z', '#ca655b');
        fill(g, 'M5 -63 L10 4 L25 4 L12 -63Z', '#42577080');
        fill(
          g,
          'M-17 -61 V-66 H-11 V-83 L0 -97 L11 -83 V-66 H17 V-61Z M-6 -25 V-28 H-2 V-25Z M-37 4 H-76 V-14 L-59 -23 L-37 -14Z',
          '#3a506d',
        );
        fill(g, 'M-10 -69 V-80 H8 V-69Z M-72 0 V-12 H-42 V0Z', '#fff6ca');
        edge(g, 'M-16 -66 V-72 H15 V-66 M1 -81 V-69 M-58 -12 V0 M0 -92 V-105', '#3d5c77', 1.8);
        fill(g, 'M-44 30 L-2 25 L-18 31 L82 22 L119 26 L167 44 H-90Z', '#234c6a');
        fill(
          g,
          'M-142 40 L-81 39 L-46 35 L-49 42 L16 40 L98 42 Q140 41 178 30 L155 41 H197 L113 47 L-141 46Z',
          '#dcf1e0',
        );
      },
      1.23,
    );
    for (let i = 0; i < 3; i++) {
      const u = i * 113 + 19 * cos(t + i);
      at(g, u, 405 + i * 21, 0, () => {
        fill(
          g,
          'M-45 30 Q55 8 75 -3 Q108 1 128 -18 L120 -4 Q153 -16 177 -11 Q147 -9 140 -3 L180 -3 Q216 -15 241 -10 Q291 -3 329 -18 L304 6 L270 22Z',
          '#50b5b8',
        );
        fill(
          g,
          'M-32 31 Q84 11 100 -9 L84 3 Q174 -21 200 -12 Q174 -13 168 -6 L202 -9 Q252 -10 308 -23 L294 -15 L332 -15 L304 -6 Q199 -5 105 8Z',
          '#e6f4dd',
        );
      });
    }
    fill(g, 'M0 460 L960 406 V416 L0 480Z M0 498 L960 436 V440 L0 506Z', '#23435c');
    fill(g, 'M0 461 L960 407 V410 L0 466Z', '#78c3bd');
    for (const x of [72, 374, 885]) {
      const y = 460 - x * 0.056;
      fill(g, `M${x} ${y - 9} h17 l2 95 h-22Z`, '#243850');
      fill(g, `M${x - 2} ${y - 12} h20 v6 h-20Z`, '#4c7885');
    }
    // Small gulls bank over the light as the wind rises.
    for (let j = 0; j < 2; j++) {
      const flap = 3.5 + 9.2 * sin(t * 6 + j * 0.49);
      at(
        g,
        48 + j * 62 + 20 * sin(t + 0.3),
        123 - 23 * j + 11 * sin(t * 2 + j) - 23 * wind,
        -0.08,
        () => {
          const wings = new Path2D();
          wings.moveTo(-26, -flap);
          wings.bezierCurveTo(-17, -flap - 1, -4, -6, 0, 1);
          wings.bezierCurveTo(5, -6, 15, -flap - 1, 26, -flap);
          wings.quadraticCurveTo(10, -flap * 0.37, 3, 4);
          wings.lineTo(-2, 4);
          wings.closePath();
          fill(g, wings, '#336580');
        },
        1 - j * 0.25,
      );
    }
    // Wind wakes pass behind the actor. Their exposed ends show direction.
    for (let i = 0; i < 27; i++) {
      const x = ((i * 173 + (t * 2480) / (2 * PI)) % 1240) - 254;
      const y = (i * 61 + 18 * cos(t + i)) % 480;
      pen(g, '#ecffed9d', 1.4 + wind, [x, y], [x + 14, y], [x + 39, y - 2], [x + 49 + wind * 139, y - 14 * wind]);
    }
  }

  // Each radial panel is cut between two cubic rib profiles. Its piping,
  // scallop and finial use the same edge, through both signs of curvature.
  function profile(r, h, w) {
    const k = Math.max(0, Math.min(1, (15 - h) / 57));
    const x = w * r,
      z = 1 - r * r;
    const y = h + z * (-11 + 44 * k);
    const sag = z * (5 - 13 * k);
    return [
      [0, 0],
      [x * 0.44, sag],
      [x * (0.91 - 0.13 * k), h * 0.3 + sag],
      [x, y],
    ];
  }
  function edgeShape(p, q, bow) {
    const d = new Path2D();
    const [a, b] = p[3],
      [c, e] = q[3];
    d.moveTo(0, 0);
    d.bezierCurveTo(...p[1], ...p[2], a, b);
    d.quadraticCurveTo((a + c) / 2, (b + e) / 2 + bow, c, e);
    d.bezierCurveTo(...q[2], ...q[1], 0, 0);
    d.closePath();
    return d;
  }
  function canopy(g, h, w, runner) {
    const inv = h < 0;
    const k = Math.max(0, Math.min(1, (15 - h) / 57));
    const s = Math.min(1, Math.abs(h) / 85);
    const bow = (-25 + 42 * k) * s;
    const panels = [-1, -0.63, 0.025, 0.66, 1].map((a) => profile(a, h, w));
    // Far hem and spoke stays show behind the moving near panels.
    const back = h + 46 - 60 * k;
    const far = `M${-w} ${h} Q${-w * 0.53} ${back - 16} ${-w * 0.49} ${back - 7} Q0 ${back - 25} ${w * 0.55} ${back - 7} Q${w * 0.7} ${back - 17} ${w} ${h} Q0 ${h - 100 + 183 * k} ${-w} ${h}Z`;
    cel(g, far, '#762349', `M${-w} ${h} L0 ${back - 13} L${w} ${h} L0 ${h}Z`, '#4e2345', null, null, 3.7);
    if (!inv)
      for (const sign of [-1, 1]) {
        edge(
          g,
          `M0 ${runner} Q${w * 0.32 * sign} ${h + 17} ${w * 0.5 * sign} ${back - 7} M0 ${runner} L${sign * w * 0.76} ${h + 10}`,
          ink,
          4,
        );
        edge(g, `M0 ${runner - 2} L${sign * w * 0.73} ${h + 10}`, '#fcad72', 1.3);
      }
    // Lacquered red material, with a cool shadow on the turning planes.
    const colors = inv
      ? ['#ff7253', '#ff413b', '#dc183b', '#b81440']
      : ['#f03b3b', '#ff4b3f', '#f1243a', '#d30e39'];
    for (let i = 0; i < 4; i++) {
      const p = panels[i],
        q = panels[i + 1];
      const [x0, y0] = p[3],
        [x1, y1] = q[3];
      const d = edgeShape(p, q, bow);
      const shadow = inv
        ? `M${-w} 20 H${w + 19} V${h - 32} L${x1 - 17} ${y1 + 32} Q${x0 + 50} ${h * 0.29} ${x0} ${h * 0.42} L${-w} ${h * 0.25}Z`
        : `M${-w} ${h + 10} H${w + 15} V-27 L${x1 * 0.9} ${h * 0.27} Q${x1 * 0.85} ${h * 0.79} ${x0} ${y0 - 19} L${-w} ${h - 8}Z`;
      const light = inv
        ? `M${x0} ${y0} L${x1} ${y1} L${x1 * 0.86} ${y1 + 8} Q${x0 * 0.91} ${y0 + 27} ${x0} ${y0 + 23}Z`
        : `M0 -14 L${x0} ${y0 * 0.03} L${x0} ${y0 * 0.69} Q${x0 * 0.66} ${y0 * 0.19} ${x1 * 0.15} 12Z`;
      cel(g, d, colors[i], shadow, inv ? '#af1641' : '#c51439', light, i < 2 ? '#ff9970' : '#ff5346', 3.25);
      const m = (x0 + x1) / 2,
        delta = inv ? 12 : -11;
      g.save();
      g.clip(d);
      const band = `M${x0} ${y0 + delta} Q${m} ${(y0 + y1) / 2 + bow + delta} ${x1} ${y1 + delta}`;
      edge(g, band, i < 2 ? '#ffdea1' : '#ffa078', 5);
      pen(
        g,
        '#fff3bf',
        i < 2 ? 4 : 2.6,
        [x0 * 0.94, y0 * 0.64],
        [x0 * 0.95, y0 * 0.47],
        [x0 * 0.78, y0 * 0.41],
        [x0 * 0.61, y0 * 0.24],
      );
      g.restore();
    }
    for (const p of panels) {
      const [x, y] = p[3];
      spot(g, x, y, 4.9, 4.9, '#ffbd60', 2.4);
    }
    edge(
      g,
      `M${-w} ${h} C${panels[0][2].join(' ')} ${panels[0][1].join(' ')} 0 0 C${panels[4][1].join(' ')} ${panels[4][2].join(' ')} ${w} ${h}`,
      ink,
      4.4,
    );
    // The eyelet is a fixed stop. At inversion its spring struts are exposed.
    if (inv) {
      for (const sign of [-1, 1]) {
        edge(g, `M0 ${runner} L${sign * w * 0.49} ${h * 0.22} L${sign * w} ${h}`, ink, 4.4);
        edge(g, `M0 ${runner - 2} L${sign * w * 0.49} ${h * 0.22 - 1}`, '#f5b882', 1.6);
        spot(g, sign * w * 0.49, h * 0.22, 4.4, 4.4, '#ee9851', 2.3);
      }
    }
    cel(g, 'M-7 3 L-4 -16 Q0 -25 4 -15 L7 3Z', '#efb457', 'M0 -18 L8 -17 L8 5 H1Z', '#8d4640', null, null, 3.1);
    spot(g, 0, 2, 9, 4, '#de7335', 2.5);
    if (!inv) {
      for (const sign of [-1, 1]) {
        edge(g, `M0 ${runner} L${sign * w * 0.58} ${h + 5}`, ink, 4);
        edge(g, `M0 ${runner - 2} L${sign * w * 0.58} ${h + 4}`, '#f8c17a', 1.25);
      }
      // A wet highlight breaks into small pearl-like flecks.
      at(g, -w * 0.56, h * 0.32, -0.36, () => {
        spot(g, 0, 0, 19 * s, 4.2 * s, '#fff9d3');
        spot(g, 27 * s, 0, 4 * s, 3 * s, '#fff9d3');
      });
    }
  }

  function umbrella(g, placement) {
    const [x, y, a, h, w, slide] = placement;
    at(g, x, y, a, () => {
      cel(g, `M-5 ${-shaft + 2} H5 V18 H-5Z`, '#f0b564', `M0 ${-shaft} H6 V22 H1Z`, '#806284', null, null, 3.8);
      at(g, 0, -shaft, 0, () => canopy(g, h, w, shaft - slide - 14));
      cel(g, `M-10 ${-slide - 18} H10 V${-slide + 5} H-10Z`, '#e28342', null, null, null, null, 3);
      // The crook and both hands are in the same local frame as the shaft.
      const crook = 'M0 -23 L0 42 C0 82 -55 80 -55 45 L-55 37';
      edge(g, crook, ink, 21);
      edge(g, crook, '#9d4934', 13);
      edge(g, 'M-2 -18 V40 Q-2 66 -25 65 Q-51 67 -53 44', '#e39448', 6);
      edge(g, 'M-2 40 Q-2 55 -10 58', '#ffdf94', 2.5);
      edge(g, 'M-7 -22 H7 M-7 21 H7', '#f4b94f', 4.7);
    });
  }

  function jacket(g, x, y, roll, t, wind) {
    at(g, x, y, roll * 0.31, () => {
      // The trailing muffler follows the gust after the coat takes the load.
      at(g, 61, 72, -0.62 * wind + 0.03 * sin(3 * t), () => {
        const dip = 78 + 17 * sin(5 * t + 0.4);
        const fly = `M-4 15 C86 6 112 ${dip - 62} 137 ${dip - 20} Q198 ${dip + 39} 306 ${dip - 12}
         L288 ${dip + 18} L315 ${dip + 21} Q228 ${dip + 88} 132 ${dip + 28}
         C96 ${dip + 4} 57 44 -15 49Z`;
        cel(
          g,
          fly,
          '#167c92',
          `M-11 12 L78 42 Q216 ${dip + 61} 315 ${dip} V180 H0Z`,
          '#194866',
          `M22 8 Q164 ${dip - 28} 157 ${dip + 4} L97 ${dip - 28}Z`,
          '#73cabe',
          4.4,
        );
        g.save();
        g.clip(path(fly));
        edge(g, `M217 ${dip - 8} L233 ${dip + 59} M232 ${dip - 7} L248 ${dip + 57}`, snow, 5.2);
        g.restore();
      });
      cel(
        g,
        'M-85 109 Q-96 78 -77 56 L-19 72 Q64 26 93 34 Q137 42 143 101 L123 132 Q183 175 169 313 H-124 Q-144 182 -85 109Z',
        yellow,
        'M56 66 Q110 102 31 149 Q106 182 76 298 L202 322 L195 7Z',
        ochre,
        'M-112 119 L-50 77 L-24 136 Q-98 151 -110 222Z',
        '#fff09a',
        5,
      );
      cel(
        g,
        'M-94 55 Q-31 74 114 48 Q151 83 91 108 Q5 147 -79 114 Q-104 90 -94 55Z',
        '#1d9ba2',
        'M-115 61 Q-11 136 131 62 L143 128 L-67 148Z',
        '#204b6b',
        'M-99 63 L-42 102 L51 98 L-64 84Z',
        '#b6f1d7',
        4,
      );
      edge(g, 'M53 83 Q49 108 67 118 M65 80 Q64 105 78 115', '#fcf7d9', 5);
      cel(
        g,
        'M88 94 L85 120 Q101 131 117 115 L128 83 L106 77Z',
        '#208f9d',
        'M70 106 L129 96 L118 140 L76 133Z',
        '#1b4c70',
        null,
        null,
        3.5,
      );
      edge(g, 'M-42 127 Q-45 186 -19 302 M-53 126 Q-58 174 -28 301', '#803c39', 2.6);
      for (let k = 0; k < 3; k++) spot(g, -30 + 6 * k, 149 + 40 * k, 6, 6, '#efe49b', 2.2);
      pen(g, '#ab4928', 4, [95, 134], [126, 143], [132, 198], [149, 216]);
    });
  }

  function eye(g, x, y, width, open, worry, glance) {
    at(
      g,
      x,
      y,
      -0.025,
      () => {
        if (open < 0.41) {
          pen(g, ink, 7, [-25, 7], [-10, -14], [10, -11], [21, 4]);
          pen(g, ink, 3.5, [-26, 4], [-15, -5], [-3, -4], [12, -2]);
          return;
        }
        at(g, 0, 4 * (1 - open), 0, () => {
          const lids = new Path2D();
          lids.ellipse(0, 0, 22, 27 * open, 0, 0, 2 * PI);
          fill(g, lids, white);
          g.save();
          g.clip(lids);
          at(g, -7.5 + glance, -6, 0, () => {
            spot(g, 0, 0, 15, 21, '#234761', 3.1);
            spot(g, -1, -4, 13, 16, ink);
            spot(g, 4, 10, 7, 4, '#32a6aa');
            spot(g, -6, -11, 5.9, 6.6, white);
            spot(g, 5, -3, 2.9, 2.5, white);
          });
          g.restore();
          edge(g, lids, ink, 3.8);
          pen(g, ink, 5.3, [-23, -2 * open], [-19, -31 * open], [6, -38 * open], [22, -10 * open]);
        });
      },
      width,
      1,
    );
    at(
      g,
      x,
      y - 39,
      (-0.25 + worry) * 0.68,
      () => {
        pen(g, ink, 5.1, [-15, 3], [-6, -5], [5, -5], [16, 1]);
      },
      width,
      1,
    );
  }

  function kitten(g, x, y, a, open, mouth, f, wind) {
    const perk = pose(f, [
      [0, 0],
      [21, 0],
      [37, 0.35],
      [50, -0.08],
      [66, -0.08],
      [83, 0.14],
      [99, 0.36],
      [114, -0.05],
      [144, 0],
    ])[0];
    at(g, x, y, a, () => {
      // The backs of the ears flatten independently of the cheek line.
      at(g, -67, -54, -0.19 - perk, () => {
        cel(
          g,
          'M-33 27 Q-42 -44 -26 -75 Q-18 -91 -4 -78 Q25 -53 45 -15 L36 21Z',
          '#ec8239',
          'M-31 2 L-26 -35 L24 -35 L35 28Z',
          '#bd5836',
          'M-39 -77 L-25 -88 L-8 -75 L-30 -73 L-34 -5Z',
          '#ffd889',
        );
        cel(g, 'M-23 -3 L-19 -61 Q3 -46 19 -10Z', '#f08b76', null, null, null, null, 2.4);
      });
      at(g, 64, -47, 0.17 + perk, () => {
        cel(
          g,
          'M-60 -20 Q-40 -60 16 -91 Q36 -102 40 -69 L43 22Z',
          '#ef8135',
          'M27 -86 L19 -1 L44 32 H55 V-99Z',
          '#bc5033',
          'M-54 -27 L25 -80 L30 -100 L-9 -85Z',
          '#ffd478',
        );
        cel(g, 'M-39 -11 L20 -68 Q31 -34 24 3Z', '#f89578', 'M-29 -12 L17 -60 L4 -6Z', '#ce534d', null, null, 2.8);
      });
      const cheek =
        'M-110 -31 Q-100 -85 -53 -90 L-71 -100 Q-23 -106 -5 -91 L-2 -102 Q77 -95 104 -42 L110 -19 L123 -23 L109 -2 L121 -4 Q124 33 96 58 L105 57 Q62 97 -5 93 C-59 93 -117 73 -125 33 L-136 23 L-124 22 L-135 9 L-123 11 Q-121 -19 -110 -31Z';
      cel(
        g,
        cheek,
        snow,
        'M-130 43 Q-56 88 30 61 Q94 40 100 -26 L130 -44 L144 63 L95 113 L-33 126Z',
        '#edb578',
        'M-145 -80 L37 -98 Q-36 -52 -80 -35 L-121 31Z',
        white,
        4.9,
      );
      g.save();
      g.clip(path(cheek));
      fill(
        g,
        'M-130 -125 H129 L111 26 L64 48 L70 33 L35 42 Q39 4 20 -27 Q-6 -72 -68 -72 L-103 -29 L-28 -122Z',
        '#ec8037',
      );
      fill(
        g,
        'M63 43 Q80 29 82 12 L98 16 L93 -43 L112 -37 L135 -5 L121 36Z M-13 -92 L14 -58 L10 -91 L34 -76 L47 -49 L55 -80 L-1 -112Z',
        '#bf5330',
      );
      fill(g, 'M-27 -97 Q12 -94 40 -72 L11 -81 L-25 -77 L-48 -93Z', '#ffbd69');
      fill(g, 'M82 8 L109 -6 L118 3 L79 17 L91 27 L113 23 L103 37 L64 44Z', '#963d34');
      g.restore();
      edge(g, cheek, ink, 4.4);
      const glance = pose(f, [
        [0, 1],
        [33, -1],
        [50, 2],
        [67, 2],
        [73, 4],
        [86, -1],
        [123, -1],
        [144, 1],
      ])[0];
      const worry = f >= 31 && f <= 106 ? 0.7 : 0;
      eye(g, -82, -5, 0.81, open, worry, glance);
      eye(g, -16, -9, 1, open, -worry, glance);
      for (const sign of [-1, 1]) {
        const u = sign < 0 ? -105 : 16;
        spot(g, u, 25, sign < 0 ? 11 : 17, 7.5, '#ffa881');
        for (let k = 0; k < 3; k++) {
          edge(g, `M${u - 5 + 6 * k} 22 l-4 7`, '#be514b', 1.8);
        }
        for (let k = 0; k < 3; k++) {
          const x0 = sign < 0 ? -110 : 37;
          const h = sign < 0 ? 42 : 74;
          pen(
            g,
            ink,
            1.85,
            [x0, 29 + k * 8],
            [x0 + sign * 21, 24 + k * 7],
            [x0 + sign * 32, 19 + k * 13],
            [x0 + sign * h, 16 + k * 16],
          );
        }
      }
      cel(g, 'M-67 18 Q-62 11 -48 15 Q-43 20 -56 26 Q-62 27 -67 18Z', '#b64648', null, null, null, null, 2.6);
      if (mouth > 0.19) {
        at(
          g,
          -52,
          35,
          0.03,
          () => {
            const surprised = f > 37 && f < 86;
            const opening = surprised
              ? 'M-15 8 Q-18 -6 0 -6 Q16 -4 15 8 Q14 28 2 28 Q-14 28 -15 8Z'
              : 'M-22 2 Q-4 7 22 -3 Q20 28 4 29 Q-12 25 -22 2Z';
            cel(g, opening, '#652442', 'M-16 26 Q-3 5 18 16 L17 31 L-14 32Z', '#ff846e', null, null, 3.1);
          },
          0.8 + 0.24 * mouth,
          mouth,
        );
      } else if (f >= 34 && f <= 106) {
        cel(g, 'M-74 42 Q-60 30 -38 36 Q-26 40 -34 51 L-72 49Z', white, null, null, null, null, 3);
        edge(g, 'M-56 39 V48 M-46 38 V48', ink, 1.7);
      } else {
        edge(g, 'M-56 26 Q-58 41 -72 37 M-56 27 Q-49 44 -34 33', ink, 3.3);
      }
      if (f > 47 && f < 82) {
        const d = (f - 48) * 0.7;
        cel(g, `M54 ${-43 + d} q-17 20 -5 24 q11 0 5 -24Z`, '#9bf0ed', null, null, null, null, 2.1);
      }
      // A pinched ear and cheek tufts carry the last gust past the blink.
      pen(g, ink, 2.5, [65, -52], [68, -46], [68, -44], [76, -43 + wind * 4]);
    });
  }

  function sleeve(g, hand, shoulder, far) {
    const dx = shoulder[0] - hand[0],
      dy = shoulder[1] - hand[1];
    const l = Math.hypot(dx, dy),
      a = Math.atan2(dy, dx);
    const rise = far ? 18 : 39;
    at(g, ...hand, a, () => {
      cel(g, 'M1 -15 H46 V18 H1Z', snow, 'M-5 9 H50 V23 H-5Z', '#efa76c', null, null, 3.6);
      const coat = `M32 -17 Q${l * 0.37} ${rise - 26} ${l * 0.59} ${rise - 25} L${l * 0.63} ${rise - 21}
       Q${l * 0.76} -21 ${l - 21} -34 Q${l + 34} -51 ${l + 34} 6 Q${l + 25} 38 ${l * 0.72} ${rise + 29}
       L${l * 0.69} ${rise + 24} L${l * 0.65} ${rise + 31} Q${l * 0.34} ${rise + 27} 31 35Z`;
      cel(
        g,
        coat,
        far ? '#f6a432' : yellow,
        `M41 23 Q${l * 0.75} ${rise + 35} ${l + 33} -13 L${l + 48} 96 H22Z`,
        far ? '#ae4533' : ochre,
        `M28 -12 L${l} -44 Q${l} -36 ${l * 0.54} ${rise - 9} L${l * 0.36} ${rise - 10}Z`,
        '#ffef9b',
        4.5,
      );
      pen(
        g,
        '#b9572f',
        3.7,
        [l * 0.66, rise + 30],
        [l * 0.81, rise + 12],
        [l * 0.79, rise + 10],
        [l * 0.9, rise - 8],
      );
      at(g, 41, 9, 0.24, () => {
        cel(
          g,
          'M-14 -32 H14 Q20 0 13 34 H-13 Q-23 0 -14 -32Z',
          '#ffdf60',
          'M-24 6 L22 17 L22 37 L-25 37Z',
          '#ea8632',
          null,
          null,
          3.8,
        );
        edge(g, 'M7 -28 Q11 -8 7 30', '#995336', 1.9);
        spot(g, -3, 13, 4.7, 4.7, '#ffe39b', 2.2);
      });
    });
  }

  function grasp(g, x, y, turn, far) {
    at(
      g,
      x,
      y,
      turn,
      () => {
        cel(
          g,
          'M-11 -21 Q2 -30 14 -19 L30 -11 L36 14 L19 22 L4 22 Q-14 26 -17 11Z',
          snow,
          'M-2 6 Q15 16 39 0 V29 H-14Z',
          '#dfa267',
          null,
          null,
          3.7,
        );
        const paw =
          'M-11 -22 Q-29 -20 -23 -7 Q-32 0 -23 8 Q-28 22 -10 22 L5 21 Q12 17 8 10 Q15 5 10 -1 Q18 -16 3 -21Z';
        cel(g, paw, snow, 'M-29 6 Q-8 23 17 6 L11 27 H-22Z', '#efb67d', null, null, 3.8);
        edge(g, 'M-23 -7 Q-15 -4 -5 -6 M-23 8 Q-12 12 -6 8', ink, 2.25);
        edge(g, 'M11 -6 Q22 -6 23 3', ink, 2.2);
        if (!far) pen(g, '#eba071', 2.7, [-17, -15], [-8, -19], [-3, -19], [4, -15]);
      },
      far ? 0.89 : 1,
    );
  }

  function gust(g, f) {
    for (const [delay, level, width] of [
      [0, 251, 4],
      [7, 173, 2],
      [14, 287, 3],
      [21, 343, 2.6],
    ]) {
      const age = (f - delay - 15) / 30;
      if (age <= 0 || age >= 1) continue;
      const wave = (u, t) => {
        const x = -65 + 1550 * (age - t * 0.26);
        const y = level - 84 * Math.sin((x - 155) / 205) - 0.172 * x + (u - 0.5) * width;
        return [x, y];
      };
      sweep(g, wave, { ink: '#fffbe4', alpha: 0.81, reach: 0.94 });
      wake(g, (u, t) => wave(u * 4, t), 21, { seed: delay, ink: '#fffbeeae', spacing: 5.7 });
    }
  }

  function flipMarks(g, f) {
    for (const [hit, sign] of [
      [44, -1],
      [99, 1],
    ]) {
      const age = (f - hit) / 24;
      if (age < -0.1 || age > 1) continue;
      const [x, y, a, h, w] = pose(hit, load);
      for (const side of [-1, 1]) {
        const tip = toPoint(x, y, a, w * side, h - shaft);
        if (f >= hit - 2 && f <= hit + 3) {
          const sample = (u, t) => {
            const [X, Y, A, H, W] = pose(f - 2.4 * t, load);
            return toPoint(X, Y, A, side * (W - 48 + 48 * u), H - shaft);
          };
          sweep(g, sample, { ink: '#ff7960', end: 0.94, reach: 0.74, alpha: 0.85 });
          wake(g, sample, 48, { spacing: 6.8, seed: 69, ink: '#ffdc8d', reach: 1.14 });
        }
        impact(g, ...tip, age, { count: 8, seed: 57, turn: 0.42, ink: '#fffbd4', radius: 79, life: 0.17 });
        spray(g, ...tip, age, {
          angle: sign < 0 ? -1.27 : 0.46,
          spread: 1.89,
          speed: 374,
          count: 16,
          ink: '#e6ffef',
          edge: '#20537a',
          line: 1.5,
          shade: '#78d7e1',
          size: 3.7,
          seed: side + 42,
          life: 0.81,
          gravity: 921,
        });
      }
    }
  }

  function draw(g, frame) {
    const f = tick(frame);
    const t = (2 * PI * f) / 144;
    const [x, y, a, eyes, mouth, wind] = pose(f, acting);
    const umbrellaPose = pose(f, load);
    const [u, v, tilt, , , slide] = umbrellaPose;
    const grip = toPoint(u, v, tilt, 0, -slide);
    g.save();
    harbour(g, t, wind);
    g.translate(20.8, 10.8);
    g.scale(0.96, 0.96);
    gust(g, f);
    flipMarks(g, f);
    jacket(g, x, y, a, t, wind);
    sleeve(g, grip, [x - 52, y + 125], true);
    umbrella(g, umbrellaPose);
    kitten(g, x, y, a, eyes, mouth, f, wind);
    sleeve(g, [u, v], [x + 26, y + 153], false);
    grasp(g, ...grip, tilt, true);
    grasp(g, u, v, tilt, false);
    g.restore();
  }
  globalThis.RezicsTransfer = {
    title: 'Hold tight, skipper',
    frames: 144,
    hero: 56,
    events: [22, 44, 56, 90, 99, 118],
    paint: draw,
  };
})();

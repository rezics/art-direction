// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const G = globalThis.RezicsGraphite;
  const tau = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos;
  const lead = '#262729',
    stock = '#f3f0e8';
  function gliss(f, start, end) {
    const x = Math.max(0, Math.min(1, (f - start) / (end - start)));
    return x * x * (3 - 2 * x);
  }
  function local(c, x, y, a, draw) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    draw();
    c.restore();
  }
  function mass(c, vertices, color) {
    c.fillStyle = color;
    c.fill(G.outline(vertices));
  }
  function paperShape(c, d, color = stock) {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  }
  function oval(c, x, y, rx, ry, color, a = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function arc(cx, cy, w, h, start = 0, end = tau, n = 25) {
    return Array.from({ length: n }, (_, i) => {
      const a = start + ((end - start) * i) / (n - 1);
      return [cx + w * cos(a), cy + h * sin(a)];
    });
  }

  function weather(c, u, wind) {
    const p = G.create(c, 81),
      rand = G.random(74);
    p.shade(760, 394, 350, 130, { angle: -25, opacity: 0.23 });
    p.shade(225, 379, 310, 110, { angle: -34, opacity: 0.21 });
    p.hatch(
      [
        [0, 517],
        [231, 286],
        [294, 256],
        [390, 299],
        [556, 313],
        [153, 530],
      ],
      {
        angle: -29,
        spacing: 6.6,
        opacity: 0.14,
        rough: 1.3,
        bend: 10,
      },
    );
    p.hatch(
      [
        [471, 476],
        [951, 161],
        [969, 353],
        [804, 462],
        [695, 470],
      ],
      {
        angle: -32,
        spacing: 5.3,
        opacity: 0.14,
        rough: 1.2,
        bend: 14,
      },
    );
    for (let i = 0; i < 68; i++) {
      const s = (rand() + u * 2) % 1,
        x = ((rand() + u) % 1) * 1230 - 180;
      const y = s * 574 - 20,
        dx = (13 + rand() * 24) * (1 + wind * 1.8);
      p.line(
        [
          [x, y, 0],
          [x + dx * 0.8, y + 11, 0.9],
          [x + dx, y + 14, 0],
        ],
        { width: 0.75, opacity: 0.15 + 0.21 * wind },
      );
    }
    for (let i = 0; i < 14; i++) {
      const y = 119 + rand() * 330,
        x = rand() * 157 - 118 + 245 * u;
      const len = rand() * 133 + 220;
      p.line(
        [
          [x, y, 0.1],
          [x + len * 0.46, y - 38 - 60 * wind, 0.9],
          [x + len, y - 21 - 68 * wind, 0],
        ],
        {
          width: 0.6 + rand() * 1.4,
          opacity: 0.49 * wind,
          rough: 0.66,
        },
      );
    }
    for (let i = 0; i < 6; i++) {
      const z = (u * 2 + i / 6) % 1,
        x = 1230 * z - 112,
        y = 499 - i * 51 - 169 * z + 41 * sin(17 * z + i);
      local(c, x, y, i + 14 * z, () => {
        const leaf = [
          [0, 0],
          [6, -6],
          [16, -9],
          [33, -5],
          [19, 4],
          [8, 3],
        ];
        mass(c, leaf, '#b9b6ae');
        p.hatch(leaf, { angle: 43, spacing: 2, opacity: 0.78 });
        p.line([...leaf, [0, 0]], { width: 1.4 });
        p.line(
          [
            [-10, 4, 0],
            [2, 0],
            [27, -5, 0.2],
          ],
          { width: 1.3 },
        );
      });
    }
    p.line(
      [
        [23, 496, 0],
        [72, 496, 0.7],
        [193, 476, 0.8],
        [214, 446, 0.2],
      ],
      { rough: 0.8, opacity: 0.32 },
    );
    p.line(
      [
        [26, 502, 0],
        [91, 496, 0.7],
        [198, 476, 0.4],
        [246, 451, 0.1],
      ],
      { rough: 1, opacity: 0.25 },
    );
  }

  // Rim points move independently through the gust. A rib must change
  // curvature before the fabric can settle on the other side of the crown.
  function canopy(c, f, u, wind, turn) {
    const p = G.create(c, 273),
      t = tau * u;
    const hem = [-1, -0.7, -0.2, 0.31, 0.75, 1];
    const offset = [0, 3, 6, 8, 10, 12];
    const ribs = hem.map((x, i) => {
      const q = offset[i];
      const flip = gliss(f, 31 + q, 44 + q) - gliss(f, 86 + q * 0.48, 95 + q * 0.48);
      const h = (135 + 31 * (1 - x * x)) * (1 - flip) - (116 + 16 * cos(i * 2.44)) * flip;
      const width = (279 - 16 * flip) * (1 + 0.025 * wind * sin(3 * t + i));
      const bend = sin(flip * Math.PI) * 21 * wind;
      const top = x * width + wind * 10 * (1 - x * x);
      const y = h + wind * 8 * sin(10 * t + i * 0.86) - bend;
      const pts = [];
      for (let j = 0; j <= 16; j++) {
        const a = j / 16;
        const k = Math.sin(a * Math.PI * 0.5);
        const s = (k * 0.81 + a * 0.19) * (1 - 0.12 * flip) + flip * 0.12 * a;
        pts.push([top * s, y * (1 - Math.cos(a * Math.PI * 0.5)) + 0.52 * bend * sin(Math.PI * a)]);
      }
      return pts;
    });
    // Hidden rear gores show above the nearer scallops in the inversion.
    const backY = (1 - turn) * 129 - turn * 149;
    const hems = ribs.slice(1).map((rib, n) => {
      const left = ribs[n][16],
        right = rib[16];
      return Array.from({ length: 11 }, (_, i) => {
        const k = i / 10;
        return [
          left[0] * (1 - k) + right[0] * k,
          left[1] * (1 - k) + right[1] * k + (turn * 35 - 15) * sin(Math.PI * k),
        ];
      });
    });
    const back = [
      ribs[0][16],
      [-158, backY + 4],
      [-71, backY - 10],
      [58, backY - 3],
      [163, backY + 7],
      ribs[5][16],
      ...hems.flat().reverse(),
    ];
    mass(c, back, '#97332c');
    p.hatch(back, { angle: 32, width: 1.45, spacing: 2.2, opacity: 0.49 });
    p.line(back.slice(0, 6), { width: 1.8, color: '#642320', rough: 0.8 });
    c.save();
    c.clip(G.outline(back));
    for (const [x, y] of back.slice(1, 5)) {
      p.line(
        [
          [x, y],
          [x * 0.67, y * 0.73],
          [x * 0.32, y * 0.42],
          [0, 0],
        ],
        { width: 2.1, opacity: 0.78, color: '#441815' },
      );
      p.line(
        [
          [x - 3, y],
          [x * 0.67 - 3, y * 0.73],
          [x * 0.32 - 3, y * 0.42],
          [0, 0],
        ],
        { width: 1.5, opacity: 0.49, color: '#f29475' },
      );
    }
    c.restore();
    for (let n = 0; n < 5; n++) {
      const a = ribs[n],
        b = ribs[n + 1],
        left = a[16],
        right = b[16],
        rim = hems[n];
      const face = [...a, ...rim, ...b.slice().reverse()];
      mass(c, face, ['#b5362e', '#d74936', '#e05946', '#cd392d', '#ac3026'][n]);
      p.hatch(face, {
        angle: -49 + n * 4,
        spacing: 2.15,
        width: 1.25,
        opacity: 0.78,
        rough: 0.72,
        color: '#9e211a',
        bend: 9,
      });
      p.hatch(face, {
        angle: 25 + n * 8,
        spacing: 3.35,
        width: 0.94,
        opacity: 0.53,
        rough: 0.42,
        color: '#6f231f',
        bend: -4,
      });
      c.save();
      c.clip(G.outline(face));
      p.shade(left[0] * 0.57, left[1] * 0.67, 91, 58, { angle: 16, opacity: 0.42, color: '#611714' });
      p.shade(right[0] * 0.69, right[1] * 0.49, 121, 51, { angle: -30, opacity: 0.24, color: '#ffe9cb' });
      p.line(
        a.map(([x, y], j) => [x + 4, y, Math.sin((Math.PI * j) / 16)]),
        {
          width: 6,
          color: '#f6906d',
          rough: 1.1,
          opacity: 0.63,
        },
      );
      c.restore();
      p.line(rim, { width: 2.1, color: '#541616', opacity: 0.93, rough: 0.56 });
      p.line(
        rim.map(([x, y]) => [x, y + (1 - 2 * turn) * 2.9]),
        {
          width: 1.3,
          color: '#81312c',
          opacity: 0.58,
          rough: 1.03,
        },
      );
    }
    for (const [i, rib] of ribs.entries()) {
      p.line(rib, { width: i === 0 || i === 5 ? 2.74 : 1.42, rough: 0.62, color: '#551f20', opacity: 0.9 });
      p.line(
        rib.map(([x, y], j) => [x - 1.5, y + 1.3, j === 16 ? 0.05 : 0.8]),
        { color: '#8c2c20', rough: 0.68, opacity: 0.78 },
      );
      const [x, y] = rib[16];
      p.line(
        [
          [x * 0.96, y * 0.93, 0.5],
          [x, y, 1],
          [x * 1.014, y * 1.049, 0.2],
        ],
        { width: 3, opacity: 0.91 },
      );
      oval(c, x, y, 2.5, 2.7, lead);
    }
    p.line(
      [
        [0, -16, 0.45],
        [0, -2, 1.1],
        [0, 5, 0.9],
      ],
      { width: 5.8, opacity: 0.96 },
    );
    p.line(
      [
        [-7, 1, 0.5],
        [0, -3, 1],
        [8, 1, 0.6],
      ],
      { width: 3.1 },
    );
    if (turn > 0.02) {
      // Runner and braces rise into view with the back of the canopy.
      const runner = 51 + 92 * gliss(f, 69, 88);
      for (let i = 0; i < ribs.length; i++) {
        const [x, y] = ribs[i][11];
        p.line(
          [
            [0, runner],
            [x * 0.56, y * 0.52 + runner * 0.44],
            [x, y],
          ],
          {
            width: 2.65,
            opacity: turn * 0.93,
            color: '#302426',
          },
        );
        p.line(
          [
            [0, runner - 1.7],
            [x, y - 1.7],
          ],
          { width: 1.06, opacity: turn * 0.92, color: '#f5d7b9' },
        );
        oval(c, x, y, 3, 2.8, lead);
      }
      p.line(
        [
          [0, runner - 8],
          [0, runner + 7],
        ],
        { width: 10, opacity: turn },
      );
    }
  }

  function head(c, t, turn, wind, blink) {
    const p = G.create(c, 527);
    const rand = G.random(99);
    const L = (v, width = 1.7, opacity = 0.8) => p.line(v, { width, opacity, rough: 0.53 });
    // Wind lifts the longest curls first. The root stays tucked inside the cap.
    for (let n = 0; n < 22; n++) {
      const h = 269 + n * 4,
        x = 790 + rand() * 108;
      const lift = wind * (34 + rand() * 77),
        k = 15 * sin(6 * t + n * 0.16) + 9 * cos(n * 2);
      L(
        [
          [711, h, 1],
          [759, h + 13, 1.5],
          [802, h + 19 - lift * 0.4 + k * 0.52, 1.1],
          [x + 47, h + 32 - lift + k, 0],
        ],
        1.4 + rand() * 6,
        0.78,
      );
    }
    // Three-quarter profile.
    const face =
      'M650 241Q618 260 622 294L617 309Q611 316 593 326Q585 337 616 341L618 353L622 364Q618 383 637 388L661 388L670 422L736 420L726 374Q786 302 730 249Z';
    paperShape(c, face, '#f4efe5');
    c.save();
    c.clip(new Path2D(face));
    p.shade(684, 304, 58, 74, { angle: -27, opacity: 0.24 });
    p.shade(682, 396, 80, 45, { angle: 24, opacity: 0.39 });
    p.shade(627, 334, 21, 13, { opacity: 0.29 });
    p.shade(655, 261, 73, 30, { angle: 16, opacity: 0.28 });
    p.hatch(
      [
        [600, 257],
        [720, 229],
        [719, 295],
        [671, 279],
        [634, 269],
        [611, 287],
      ],
      {
        angle: -53,
        spacing: 2.3,
        width: 1.34,
        opacity: 0.5,
        bend: 6,
      },
    );
    p.hatch(
      [
        [623, 388],
        [682, 360],
        [709, 338],
        [753, 351],
        [745, 410],
        [656, 425],
      ],
      {
        angle: -50,
        spacing: 2.5,
        opacity: 0.69,
        bend: 4,
      },
    );
    p.hatch(
      [
        [637, 339],
        [689, 298],
        [700, 342],
        [651, 353],
      ],
      {
        angle: -24,
        spacing: 3.45,
        opacity: 0.32,
        bend: 4,
      },
    );
    c.restore();
    L(
      [
        [649, 242, 0.2],
        [626, 271, 1.2],
        [622, 289, 0.7],
        [619, 303, 0.8],
        [607, 315],
        [593, 326, 1.2],
        [594, 333],
        [607, 338, 0.8],
        [616, 339, 0.7],
      ],
      2.4,
    );
    L(
      [
        [597, 333, 0.2],
        [608, 334],
        [614, 334],
        [621, 331, 0.1],
      ],
      1.5,
    );
    L(
      [
        [614, 340, 0.2],
        [617, 348, 1],
        [615, 353, 0.8],
        [620, 357, 0.35],
      ],
      2.1,
    );
    L(
      [
        [622, 363, 0.8],
        [622, 376],
        [631, 386, 1.4],
        [644, 389, 0.8],
        [666, 386],
        [692, 370, 0.05],
      ],
      2.3,
    );
    L(
      [
        [662, 388, 0.5],
        [669, 402, 1.4],
        [672, 428, 0.1],
      ],
      2.4,
    );
    // The mouth opens as the leading rib snaps and the eyes track the tip.
    const gap = 1 + turn * 6;
    oval(c, 625, 355, 8, gap, '#3d3833', 0.12);
    L(
      [
        [614, 352, 0.17],
        [625, 352 - gap * 0.38],
        [636, 356, 0.07],
      ],
      1.9,
    );
    L(
      [
        [617, 359, 0.1],
        [626, 362 + turn * 2],
        [638, 357, 0.1],
      ],
      1.8,
    );
    L(
      [
        [622, 287, 0.1],
        [634, 278 - turn * 8, 1.45],
        [650, 280 - turn * 5, 1],
        [661, 286, 0.03],
      ],
      2.4,
    );
    const eye = 1 - blink;
    oval(c, 634, 297, 10, 7 * eye, stock);
    oval(c, 630, 297, 6, 7 * eye, lead);
    L(
      [
        [622, 299, 0.2],
        [631, 299 - 8 * eye, 1.3],
        [644, 295, 0.68],
        [651, 294, 0],
      ],
      2.1,
    );
    L(
      [
        [624, 300, 0.1],
        [637, 302, 0.68],
        [645, 297, 0.1],
      ],
      1.18,
    );
    if (eye > 0.6)
      p.lift(
        [
          [629, 293],
          [629.7, 294],
        ],
        { width: 2.1 },
      );
    L(arc(633, 299, 26.3, 28, -0.32, tau - 0.3), 2.1, 0.93);
    L(arc(633, 299, 28, 29.6, 1.46, 4.87), 0.83, 0.58);
    L(
      [
        [606, 294, 0.35],
        [611, 291],
        [618, 292, 0.1],
      ],
      2.6,
    );
    L(
      [
        [659, 294],
        [690, 289],
        [712, 292, 0.3],
      ],
      2.7,
    );
    p.lift(
      [
        [610, 288, 0.2],
        [618, 280, 0.7],
        [629, 274, 0.05],
      ],
      { width: 2.7 },
    );
    L(
      [
        [665, 286, 0.3],
        [693, 270, 1],
        [717, 299],
        [737, 277, 0.1],
      ],
      2.6,
    );
    // Sideburn, ear and the shadow behind the jaw.
    const hair = [
      [659, 244],
      [724, 241],
      [765, 258],
      [774, 318],
      [763, 379],
      [724, 397],
      [700, 370],
      [698, 326],
      [686, 309],
      [680, 338],
      [671, 301],
      [677, 280],
    ];
    mass(c, hair, '#514e4b');
    p.hatch(hair, { angle: 71, spacing: 1.7, width: 1.6, opacity: 0.83, rough: 0.96, bend: 13 });
    p.hatch(hair, { angle: 111, spacing: 3.3, width: 0.93, opacity: 0.6, rough: 0.94, bend: 16 });
    oval(c, 702, 318, 14, 21, '#e0dcd1', 0.31);
    L(
      [
        [688, 319, 0.08],
        [691, 304],
        [705, 297],
        [716, 305],
        [713, 321, 0.9],
        [703, 335, 1.5],
        [696, 333, 0.16],
      ],
      1.9,
    );
    L(
      [
        [694, 320, 0.4],
        [703, 308],
        [708, 310],
        [705, 320, 0.16],
      ],
      1.4,
    );
    for (let i = 0; i < 13; i++) {
      const x = 717 + i * 4;
      p.lift(
        [
          [x, 267, 0.1],
          [x + 9, 303, 0.84],
          [x - 4, 345, 0.58],
          [x + 14, 371, 0.02],
        ],
        { width: rand() * 2 + 0.35, opacity: 0.41, rough: 1.1 },
      );
    }
    // Knit watch cap. The ribbing curves around the head.
    const crown = 'M607 254Q619 194 675 182Q742 161 785 213Q803 234 791 268L778 288Q703 251 607 254Z';
    paperShape(c, crown, '#797873');
    c.save();
    c.clip(new Path2D(crown));
    p.shade(769, 245, 97, 78, { opacity: 0.72 });
    const cap = [
      [588, 247],
      [620, 175],
      [750, 154],
      [801, 200],
      [815, 284],
      [796, 325],
    ];
    p.hatch(cap, { angle: 46, width: 1.3, spacing: 2.3, bend: 6, rough: 0.88, opacity: 0.69 });
    p.hatch(cap, { angle: -41, width: 1.1, spacing: 2.5, bend: -5, rough: 0.94, opacity: 0.67 });
    for (let i = 0; i < 14; i++) {
      const x = 607 + i * 14;
      L(
        [
          [x, 268, 0.7],
          [x + 9, 217, 0.91],
          [698 + (x - 695) * 0.54, 178, 0.14],
        ],
        1.93,
        0.62,
      );
    }
    c.restore();
    L(
      [
        [606, 252, 0.45],
        [621, 211, 0.8],
        [659, 187, 1.14],
        [711, 177, 0.8],
        [755, 190, 1],
        [789, 221, 0.8],
        [794, 251, 1.26],
        [778, 288, 0.12],
      ],
      2.5,
    );
    L(
      [
        [606, 241, 0.03],
        [630, 194, 0.7],
        [682, 173, 0.43],
        [741, 181, 0.11],
      ],
      1.12,
      0.53,
    );
    const band = 'M600 232Q678 211 789 253L779 291Q679 249 597 264Z';
    paperShape(c, band, '#a4a098');
    c.save();
    c.clip(new Path2D(band));
    p.hatch(
      [
        [584, 220],
        [750, 208],
        [818, 249],
        [804, 299],
        [604, 303],
      ],
      {
        angle: 103,
        spacing: 2.18,
        width: 1.2,
        opacity: 0.61,
        bend: -1,
      },
    );
    for (let i = 0; i < 34; i++) {
      const x = 598 + i * 5.9,
        k = i / 34,
        y = 228 - 15 * k + 48 * k * k;
      L(
        [
          [x + 2, y - 9, 0.4],
          [x, y + 11, 1],
          [x - 5, y + 38, 0.71],
        ],
        2.2,
      );
      p.lift(
        [
          [x + 3, y - 4, 0.3],
          [x + 2, y + 17, 0.65],
          [x - 3, y + 31, 0.08],
        ],
        { width: 1.67, opacity: 0.93 },
      );
    }
    c.restore();
    L(
      [
        [597, 263, 1],
        [631, 260],
        [691, 263, 0.9],
        [755, 281],
        [779, 291, 1.32],
        [790, 255, 0.55],
      ],
      2.8,
    );
    L(
      [
        [597, 263, 0.6],
        [601, 232, 1.14],
        [643, 225, 0.67],
        [697, 227],
        [758, 242, 0.88],
        [793, 256, 0.1],
      ],
      2.25,
    );
  }

  function coat(c, t, wind) {
    const p = G.create(c, 41);
    const cloth = [
      [529, 565],
      [568, 474],
      [615, 416],
      [626, 391],
      [699, 409],
      [762, 379],
      [860, 462],
      [905, 567],
    ];
    mass(c, cloth, '#999793');
    p.hatch(cloth, { angle: 58, width: 1.67, spacing: 2.6, bend: 12, opacity: 0.76, rough: 0.67 });
    p.hatch(cloth, { angle: -33, width: 1.24, spacing: 3.6, bend: -8, opacity: 0.68, rough: 0.72 });
    p.shade(716, 498, 136, 67, { angle: -18, opacity: 0.48 });
    p.line(
      [
        [543, 538, 0.41],
        [565, 477],
        [622, 402],
        [653, 390, 0.12],
      ],
      { width: 2.91 },
    );
    p.line(
      [
        [758, 379, 0.18],
        [798, 428],
        [855, 455],
        [901, 552, 0.84],
      ],
      { width: 3 },
    );
    p.line(
      [
        [823, 537, 0.3],
        [805, 485],
        [786, 462],
        [756, 453, 0.11],
      ],
      { width: 2.6 },
    );
    p.line(
      [
        [683, 507, 0.1],
        [705, 460],
        [724, 453, 0.9],
        [756, 477, 0],
      ],
      { width: 1.44 },
    );
    const dy = wind * 162 - 21 * sin(3 * t);
    const tail = [
      [738, 397],
      [804, 411],
      [868, 424 - dy * 0.46],
      [932, 466 - dy],
      [982, 481 - dy * 0.9],
      [968, 527 - dy * 0.74],
      [907, 491 - dy * 0.84],
      [841, 464 - dy * 0.47],
      [778, 453],
    ];
    mass(c, tail, '#5c5d5e');
    p.hatch(tail, { angle: 62, spacing: 2.6, width: 1.76, bend: 8 });
    p.line(tail, { width: 2.56 });
    p.lift(
      [
        [795, 430, 0.2],
        [850, 441 - dy * 0.45, 1],
        [919, 459 - dy * 0.92, 0.1],
      ],
      { width: 4, opacity: 0.6 },
    );
    const scarf = [
      [617, 383],
      [668, 398],
      [711, 398],
      [770, 362],
      [805, 387],
      [802, 432],
      [736, 459],
      [677, 467],
      [620, 437],
      [608, 406],
    ];
    mass(c, scarf, '#5c5956');
    p.hatch(scarf, { angle: 69, spacing: 2.3, width: 1.7, rough: 0.91, opacity: 0.89 });
    p.hatch(scarf, { angle: -23, spacing: 3.3, width: 1.6, bend: 12, rough: 0.54, opacity: 0.86 });
    p.line([...scarf, scarf[0]], { width: 3.3 });
    p.lift(
      [
        [622, 395, 0.1],
        [684, 419, 0.8],
        [735, 404, 0.5],
        [778, 378, 0.2],
      ],
      { width: 12, rough: 0.74, opacity: 0.51 },
    );
    p.lift(
      [
        [631, 419, 0.3],
        [667, 443, 0.9],
        [715, 428, 0.75],
        [785, 395, 0.1],
      ],
      { width: 5, rough: 0.72, opacity: 0.45 },
    );
    p.line(
      [
        [632, 413, 0.12],
        [674, 436, 1.12],
        [732, 420],
        [799, 389, 0.08],
      ],
      { width: 5.7 },
    );
    p.line(
      [
        [673, 441, 0.1],
        [707, 454],
        [749, 442],
        [815, 393, 0.1],
      ],
      { width: 3.4 },
    );
  }

  function sleeve(c, x, y, anchorX, anchorY, a) {
    const p = G.create(c, 664);
    local(c, x, y, a, () => {
      const dx = anchorX - x,
        dy = anchorY - y;
      const elbow = [dx * cos(a) + dy * sin(a), dy * cos(a) - dx * sin(a)];
      const ex = elbow[0],
        ey = elbow[1];
      const dxArm = ex - 79,
        dyArm = ey - 41,
        mag = Math.hypot(dxArm, dyArm);
      const edge = (ratio, width) => [
        79 + dxArm * ratio + (width * dyArm) / mag,
        41 + dyArm * ratio - (width * dxArm) / mag,
      ];
      const arm = [
        [42, -14],
        [90, -9],
        edge(0.18, 48),
        edge(0.38, 52),
        edge(0.72, 54),
        [ex + 16, ey - 49],
        [ex + 53, ey - 53],
        [ex + 122, ey - 89],
        [ex + 178, ey + 11],
        [ex - 42, ey + 88],
        edge(0.82, -61),
        edge(0.51, -52),
        edge(0.27, -47),
        [60, 78],
        [34, 60],
      ];
      mass(c, arm, '#94908a');
      p.hatch(arm, { angle: -46, spacing: 2.6, width: 1.71, rough: 0.88, bend: 12, opacity: 0.8 });
      p.hatch(arm, { angle: 34, spacing: 3.2, width: 1.17, rough: 0.76, bend: -3, opacity: 0.68 });
      p.shade(127, 60, 133, 54, { angle: 27, opacity: 0.51 });
      p.line(arm.slice(0, 8), { width: 2.67 });
      p.line(arm.slice(8), { width: 2.6 });
      c.save();
      c.clip(G.outline(arm));
      p.line([[116, 3, 0.3], edge(0.28, 30), edge(0.58, 17), [ex + 44, ey - 66, 0.04]], { width: 3.3 });
      p.lift([[112, 5, 0.08], edge(0.38, 42), edge(0.63, 34), [ex + 40, ey - 47, 0.06]], {
        width: 10,
        opacity: 0.58,
        rough: 0.91,
      });
      p.line([[129, 4, 0.1], edge(0.32, 42), edge(0.51, 39), [ex - 9, ey - 32, 0.1]], { width: 1.7 });
      p.line([[73, 76, 0.02], edge(0.4, -39), edge(0.56, -26), edge(0.8, -39)], { width: 2.3 });
      c.restore();
      const cuff = [
        [51, -14],
        [81, -9],
        [109, 8],
        [92, 89],
        [59, 76],
        [25, 55],
      ];
      mass(c, cuff, '#cbc6b9');
      p.hatch(cuff, { angle: 36, spacing: 2.6, width: 1.4, bend: 2, opacity: 0.84 });
      p.hatch(cuff, { angle: 102, spacing: 4, width: 0.96, opacity: 0.6 });
      p.line([...cuff, cuff[0]], { width: 2.84, straight: true });
      p.line(
        [
          [48, -17, 0.2],
          [94, -7],
          [111, 6],
          [97, 96, 0.1],
        ],
        { width: 1.16, opacity: 0.53 },
      );
      oval(c, 84, 31, 8.2, 8.9, lead);
      p.lift(
        [
          [80, 29, 0.3],
          [84, 28],
          [88, 29, 0.12],
        ],
        { width: 2.3 },
      );
    });
  }

  function grip(c, length) {
    const p = G.create(c, 321);
    p.line(
      [
        [0, -length, 0.54],
        [0, 41],
        [5, 66, 1.1],
        [21, 79],
        [40, 78],
        [52, 66],
        [53, 53, 0.75],
      ],
      {
        width: 12,
        opacity: 0.96,
        rough: 0.34,
      },
    );
    p.line(
      [
        [0, -length],
        [0, 45],
        [9, 72],
        [24, 80],
        [49, 74],
        [54, 53],
      ],
      { width: 6.1, rough: 0.47, opacity: 0.88 },
    );
    p.lift(
      [
        [-3, -length, 0.3],
        [-3, 14],
        [-2, 49, 0.72],
        [12, 73, 0.3],
      ],
      { width: 2.1, opacity: 0.8 },
    );
    p.line(
      [
        [0, -47],
        [0, 41],
        [4, 63],
        [17, 77],
        [36, 79],
        [49, 69],
        [53, 53],
      ],
      { width: 15.8, opacity: 0.94 },
    );
    p.lift(
      [
        [-3, 23, 0.4],
        [-4, 49, 0.8],
        [1, 62],
        [13, 73, 0.14],
      ],
      { width: 2.45, rough: 0.62 },
    );
    oval(c, 53, 52, 8, 6, lead, 0.2);

    const palm = 'M-15 -29C-17 -36 9 -40 21 -30L40 -18L75 3L57 58L36 44L3 42L-4 32L-24 24L-23 5Z';
    paperShape(c, palm, '#e9e5da');
    p.line(
      [
        [17, -32, 0.25],
        [40, -18, 1],
        [61, -4],
        [74, 2, 0.11],
      ],
      { width: 2.2 },
    );
    p.line(
      [
        [-17, 24, 0.14],
        [-3, 35],
        [27, 39],
        [57, 57, 0.1],
      ],
      { width: 2.42 },
    );
    p.hatch(
      [
        [5, 21],
        [24, 10],
        [42, 23],
        [62, 34],
        [57, 56],
        [20, 40],
        [-3, 36],
      ],
      { angle: -59, spacing: 2.4, width: 1.12, opacity: 0.64, bend: 2 },
    );
    for (let i = 3; i >= 0; i--) {
      const y = -27 + 16 * i,
        k = i === 3 ? 0.74 : 1;
      local(c, -9 + (i === 3 ? 6 : 0), y, 0.125 - i * 0.061, () => {
        c.scale(k, 1);
        const finger = 'M17 -9Q-20 -13 -21 -5Q-24 8 -14 9L11 10Q17 9 14 1L10 -4Z';
        paperShape(c, finger, '#f1ede2');
        p.hatch(
          [
            [-20, 1],
            [-8, 3],
            [13, 1],
            [17, 9],
            [-18, 9],
          ],
          { angle: -38, width: 0.94, spacing: 2, opacity: 0.67 },
        );
        p.line(
          [
            [16, -9, 0.12],
            [-12, -9, 0.88],
            [-21, -6, 1.07],
            [-19, 5],
            [0, 8],
            [12, 7, 0.8],
            [13, 2, 0.12],
          ],
          { width: 1.99 },
        );
        p.line(
          [
            [-17, -3, 0.1],
            [-12, -6],
            [-5, -4, 0.3],
          ],
          { width: 1.17, opacity: 0.57 },
        );
      });
    }
    paperShape(c, 'M41 8L32 -15L14 -35C8 -39 -4 -39 -5 -30Q-4 -19 10 -14L16 6L26 20Z');
    p.line(
      [
        [42, 8, 0.1],
        [33, -13],
        [15, -34],
        [7, -38],
        [-3, -35],
        [-4, -26],
        [2, -19],
        [11, -13],
        [15, 0],
        [24, 15, 0.22],
      ],
      { width: 2.2, rough: 0.48 },
    );
    p.line(
      [
        [0, -31, 0.1],
        [8, -33],
        [14, -26],
        [11, -22],
        [4, -22, 0.08],
      ],
      { width: 1.06 },
    );
    p.line(
      [
        [20, 21, 0.06],
        [29, 17],
        [40, 19, 0.08],
      ],
      { width: 1.36 },
    );
    p.line(
      [
        [28, 27, 0.19],
        [41, 30],
        [52, 39, 0.03],
      ],
      { width: 1.36 },
    );
    p.hatch(
      [
        [13, -4],
        [23, 5],
        [35, 9],
        [23, 17],
        [16, 11],
      ],
      { angle: 53, spacing: 2.3, opacity: 0.55 },
    );
  }

  // The free hand catches the runner. It releases before the edge swings down.
  function catchArm(c, x, y, lean, take) {
    const p = G.create(c, 614);
    const elbowX = 608 + lean,
      elbowY = 566 + 54 * (1 - take);
    const dx = elbowX - x,
      dy = elbowY - y,
      angle = Math.atan2(dy, dx);
    const distance = Math.hypot(dx, dy);
    local(c, x, y, angle, () => {
      const fore = [
        [27, -24],
        [95, -34],
        [147, -39],
        [distance * 0.79, -46],
        [distance - 8, -53],
        [distance + 32, -26],
        [distance + 36, 29],
        [distance - 2, 59],
        [distance * 0.61, 43],
        [116, 41],
        [47, 26],
      ];
      mass(c, fore, '#aaa6a0');
      p.hatch(fore, { angle: 46, spacing: 2.3, width: 1.4, bend: -4, opacity: 0.86 });
      p.hatch(fore, { angle: -45, spacing: 3.1, width: 1.4, bend: 7, opacity: 0.78 });
      p.line([...fore, fore[0]], { width: 2.71 });
      p.line(
        [
          [81, -16, 0.1],
          [116, -22],
          [distance * 0.72, -19],
          [distance, -39, 0.14],
        ],
        { width: 2.2 },
      );
      p.line(
        [
          [86, 29, 0.1],
          [117, 22],
          [distance * 0.61, 25],
          [distance - 20, 49, 0.1],
        ],
        { width: 2.1 },
      );
      p.lift(
        [
          [92, -25, 0.17],
          [134, -16, 0.84],
          [distance - 36, -31, 0.1],
        ],
        { width: 6, rough: 0.83, opacity: 0.5 },
      );
      const cuff = [
        [31, -28],
        [74, -35],
        [82, 34],
        [32, 34],
      ];
      mass(c, cuff, '#d4cfc5');
      p.hatch(cuff, { angle: 68, spacing: 2.5, width: 1.41, bend: 1, opacity: 0.83 });
      p.line([...cuff, cuff[0]], { width: 2.4, straight: true });
      p.line(
        [
          [68, -34],
          [76, 33],
        ],
        { width: 1.15 },
      );
      oval(c, 56, -19, 6.1, 6, lead);
      p.lift(
        [
          [54, -21],
          [56, -23],
        ],
        { width: 1.6 },
      );
    });
  }
  function catchHand(c, x, y, a) {
    const p = G.create(c, 113);
    local(c, x, y, a, () => {
      paperShape(c, 'M-9 -23L8 -30L25 -31L34 -11L58 16L26 47L5 33L-17 19Z');
      p.line(
        [
          [7, -28, 0.15],
          [17, -33],
          [25, -29],
          [34, -9],
          [58, 16, 0.21],
        ],
        { width: 2 },
      );
      p.line(
        [
          [-16, 17, 0.1],
          [-10, 24],
          [16, 35],
          [27, 47, 0.23],
        ],
        { width: 1.9 },
      );
      p.hatch(
        [
          [2, -3],
          [17, 12],
          [34, 22],
          [39, 34],
          [27, 47],
          [-16, 15],
        ],
        { angle: 61, spacing: 2.3, opacity: 0.66 },
      );
      for (let j = 0; j < 4; j++) {
        local(c, -4 + (j === 3 ? 4 : 0), -20 + 12 * j, -0.11 + j * 0.07, () => {
          const finger = 'M18 -6Q-5 -10 -16 -6Q-20 -4 -17 4Q-3 8 17 5Z';
          paperShape(c, finger, '#ece9e1');
          p.line(
            [
              [20, -6, 0.3],
              [-4, -8],
              [-15, -6],
              [-18, -1],
              [-14, 4],
              [8, 6],
              [18, 4, 0.15],
            ],
            { width: 1.92 },
          );
          p.hatch(
            [
              [-15, 1],
              [1, -1],
              [13, 2],
              [13, 6],
              [-12, 4],
            ],
            { angle: 43, width: 0.97, spacing: 1.91, opacity: 0.63 },
          );
        });
      }
      paperShape(c, 'M13 10Q12 -1 22 -12L20 -24Q16 -30 10 -26Q7 -23 9 -14Q2 -5 1 8Z');
      p.line(
        [
          [0, 12, 0.15],
          [3, -3],
          [9, -14],
          [10, -24],
          [18, -27],
          [24, -19],
          [23, -8],
          [17, 6],
          [20, 16, 0.14],
        ],
        { width: 2.05 },
      );
      p.line(
        [
          [6, 20, 0.11],
          [14, 18],
          [28, 24, 0.1],
        ],
        { width: 1.6 },
      );
    });
  }

  function paint(ctx, f) {
    const main = G.create(ctx, 15);
    main.paper({ color: stock, tooth: 0.25 });
    const c = G.sheet(960, 540, ctx.canvas.width / 960);
    const u = f / 144,
      t = tau * u;
    const wind = gliss(f, 19, 40) - gliss(f, 85, 119);
    const turn = gliss(f, 32, 50) - gliss(f, 88, 99);
    const pull = gliss(f, 66, 83) - gliss(f, 87, 106);
    const recoil = gliss(f, 94, 102) - gliss(f, 102, 121);
    const blink = Math.max(gliss(f, 36, 39) - gliss(f, 39, 43), gliss(f, 92, 95) - gliss(f, 95, 99));
    const x = 343 + wind * 12 + turn * 29 - pull * 40 - 25 * recoil + 5 * sin(t * 2);
    const y = 353 + 79 * turn - 6 * wind + pull * 17 + 31 * recoil + 4 * cos(t * 3);
    const angle = -0.092 + 0.147 * wind + 0.058 * turn - 0.25 * pull - 0.045 * recoil + 0.017 * cos(2 * t);
    const length = 258 - 26 * turn;
    const lean = wind * 19 + turn * 26 - pull * 42;
    weather(c, u, wind);
    // A drifting scarf and the head respond with different delays.
    local(c, lean, wind * 8 + 3 * sin(2 * t), 0, () => {
      local(c, 682, 404, 0.06 + 0.19 * turn - 0.14 * pull + 0.022 * sin(t * 2), () => {
        c.translate(-682, -404);
        head(c, t, turn, wind, blink);
      });
      coat(c, t, wind);
    });
    const take = gliss(f, 51, 67) - gliss(f, 88, 107);
    const ring = -length + 70 + 92 * gliss(f, 69, 88);
    const rx = x - ring * sin(angle) + (1 - take) * 222 + 92 * sin(take * Math.PI);
    const ry = y + ring * cos(angle) + (1 - take) * 429;
    if (take > 0.06) catchArm(c, rx, ry, lean, take);
    sleeve(c, x, y, 557 + lean, 533 + wind * 20, angle);
    local(c, x, y, angle, () => grip(c, length));
    if (take > 0.06) catchHand(c, rx, ry, angle);
    local(c, x, y, angle, () => local(c, 0, -length, 0, () => canopy(c, f, u, wind, turn)));
    ctx.drawImage(c.canvas, 0, 0, 960, 540);
    main.grainOver(0.89);
  }

  globalThis.RezicsTransfer = {
    title: 'Inside Out at Noon',
    frames: 144,
    hero: 69,
    events: [21, 33, 46, 55, 67, 88, 99, 117],
    paint,
  };
})();

// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const { create, sequence } = globalThis.RezicsEphemera;
  const tau = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos;
  const soft = '#f6e8c7',
    dark = '#342d25',
    ocean = '#184760',
    red = '#be422a';
  const mono = { family: 'monospace' },
    block = { family: 'sans-serif' },
    spaced = { ...block, tracking: 20 };
  function local(c, x, y, a, draw) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    draw();
    c.restore();
  }
  function rect(c, x, y, w, h, ink) {
    c.fillStyle = ink;
    c.fillRect(x, y, w, h);
  }
  function border(c, x, y, w, h, ink, n = 1) {
    c.lineWidth = n;
    c.strokeStyle = ink;
    c.strokeRect(x, y, w, h);
  }
  function mark(c, d, ink, width = 0) {
    const path = new Path2D(d);
    if (width) {
      c.lineWidth = width;
      c.strokeStyle = ink;
      c.stroke(path);
    } else {
      c.fillStyle = ink;
      c.fill(path, 'evenodd');
    }
  }
  function dot(c, x, y, r, ink, ry = r, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, r, ry, angle, 0, tau);
    c.fillStyle = ink;
    c.fill();
  }
  function clip(c, x, y, w, h, draw) {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    draw();
    c.restore();
  }
  function star(c, x, y, r, ink, n = 5) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const k = i % 2 ? r * 0.41 : r,
        a = (tau * i) / (n * 2);
      c.lineTo(x + k * sin(a), y - k * cos(a));
    }
    c.closePath();
    c.fillStyle = ink;
    c.fill();
  }

  // Hold the pose on twos. Entry and exit have separate marks so the
  // topmost scrap can come off first before the stack resets.
  const smooth = (n) => (n < 0 ? 0 : n > 1 ? 1 : n * n * (3 - 2 * n));
  function landing(frame, start, end, span = 14) {
    const f = 2 * Math.floor(frame / 2);
    return (1 - smooth((f - start) / span)) ** 2 + smooth((f - end) / span) ** 2;
  }
  function table(c, params, background) {
    rect(c, 0, 0, 960, 540, background);
    const p = create(c);
    const sheet = (opts, draw) =>
      p.sheet(
        {
          ...opts,
          rough: (opts.rough ?? 1.4) * params.rag,
          lift: (opts.lift || 0) * params.lift,
          shadow: (opts.shadow ?? 0.34) * Math.min(1, params.lift),
        },
        draw,
      );
    function cancel(opts) {
      p.cancel({ ...opts, opacity: (opts.opacity ?? 0.85) * params.pressure });
    }
    const finish = () => {
      const shade = c.createRadialGradient(396, 195, 112, 425, 214, 640);
      shade.addColorStop(0, 'rgba(255,245,209,.035)');
      shade.addColorStop(1, 'rgba(49,23,12,.22)');
      rect(c, 0, 0, 960, 540, shade);
      p.texture(params.fiber, 41);
    };
    return { ...p, sheet, cancel, finish };
  }

  // A linen cover with two signatures of ruled stock.
  function journal(c, p) {
    p.sheet({ x: 478, y: 276, w: 843, h: 506, rough: 0.6, paper: '#1f4544', lift: 8 });
    border(c, 63, 30, 828, 490, '#a78a50', 2);
    p.sheet({ x: 478, y: 274, w: 819, h: 487, rough: 1.7, paper: '#c4a67c', lift: 2 });
    for (let i = 0; i < 2; i++) {
      const x = 274 + 408 * i;
      p.sheet({ x: x - 2, y: 272, w: 405, h: 478, paper: '#e2cd9d', seed: 11 + i, rough: 2.7 });
      p.sheet(
        { x: x + 1, y: 268, w: 408, h: 477, paper: i ? '#f0dfb8' : '#eddbb5', seed: 17 + i, rough: 1.6 },
        (w, h) => {
          for (let y = 42; y < h - 20; y += 19) rect(c, 16, y, w - 32, 0.8, '#97a69c');
          rect(c, i ? 35 : 371, 16, 0.8, h - 34, '#c38762');
          const a = i ? 0 : w,
            b = i ? 40 : w - 40;
          const fade = c.createLinearGradient(a, 0, b, 0);
          fade.addColorStop(0, 'rgba(76,48,22,.38)');
          fade.addColorStop(0.4, 'rgba(76,48,22,.12)');
          fade.addColorStop(1, 'rgba(76,48,22,0)');
          rect(c, 0, 0, w, h, fade);
          p.text(i ? '29' : '28', i ? 366 : 19, 456, 16, 9, '#936642', mono);
        },
      );
    }
    for (let y = 56; y < 480; y += 44) {
      dot(c, 478, y, 2.6, '#4a3320');
      dot(c, 478, y + 23, 2.5, '#6e4f31');
      mark(c, 'M478 ' + y + 'q3 9 0 23', '#e8d3ad', 3);
    }
  }

  function lighthouse(c, p) {
    // Three layers of a hand-tinted postcard, clipped to the exposed emulsion.
    const sand = '#fcecc8',
      sky = '#75afb4',
      blue = '#245a6f',
      sea = '#368492';
    const rand = sequence(49);
    clip(c, 15, 14, 388, 268, () => {
      rect(c, 14, 13, 390, 271, sky);
      dot(c, 292, 101, 58, '#eec668');
      mark(c, 'M28 64L148 50L231 54L128 61Z M31 82L157 75L48 83Z M256 120L424 111L360 118Z', sand);
      mark(c, 'M-5 185L50 147L138 179L190 153L275 182L359 141L415 149V212H-5Z', '#557f81');
      rect(c, 10, 184, 410, 105, sea);
      for (let i = 0; i < 42; i++) {
        const x = rand() * 403,
          y = 187 + rand() * 99;
        rect(c, x, y, 7 + rand() * 56, 0.5 + rand() * 1.2, i % 3 ? '#8ec2b4' : sand);
      }
      mark(c, 'M-5 163L96 159L134 143L170 161L193 181L234 186L271 215L187 241L119 237L59 259L-5 248Z', blue);
      mark(
        c,
        'M-5 166L114 141L155 155L194 185L234 187L254 204L210 208L181 199L116 215L113 198L48 223L8 209Z',
        '#c7804c',
      );
      mark(c, 'M23 139L64 124L89 139L78 182L49 180L14 196Z', sand);
      mark(c, 'M20 140L63 114L94 137L65 128Z', red);
      rect(c, 32, 149, 10, 20, blue);
      rect(c, 56, 143, 9, 12, blue);
      mark(c, 'M52 165L100 139L135 159L135 185L97 193L52 201Z', sand);
      mark(c, 'M49 166L98 131L138 156L106 147Z', red);
      for (let i = 0; i < 4; i++) rect(c, 62 + 14 * i, 169 - i * 3, 7, 12, blue);
      // The tower is printed in alternating salt-white and oxide bands.
      mark(c, 'M125 169L137 76L175 76L188 170Z', sand);
      mark(c, 'M133 101L178 101L181 122L131 122Z M128 142L184 142L187 164L125 164Z', red);
      mark(c, 'M161 80L176 75L189 170L167 170Z', 'rgba(25,60,80,.21)');
      mark(c, 'M147 171V153Q155 144 162 153V171Z M149 89H158V98H149Z M149 128H158V138H149Z', blue);
      rect(c, 125, 71, 61, 7, ocean);
      rect(c, 141, 47, 29, 25, ocean);
      rect(c, 146, 50, 8, 18, '#e9bd69');
      rect(c, 157, 50, 8, 18, sand);
      mark(c, 'M134 48L155 32L178 48Z', red);
      rect(c, 154, 24, 2, 14, ocean);
      for (let i = 0; i < 7; i++) rect(c, 128 + i * 9, 63, 1, 9, ocean);
      rect(c, 127, 62, 56, 1, ocean);
      // Boat, mooring and white caps.
      mark(c, 'M242 228Q287 232 367 218L344 236L277 243Z', ocean);
      mark(c, 'M250 230L361 219L354 225L265 235Z', red);
      mark(c, 'M304 127L301 213L254 218Z M312 132Q345 178 354 210L309 211Z', sand);
      mark(c, 'M310 167L335 169L341 178L310 178Z M275 185L301 184V193L270 193Z', red);
      mark(c, 'M305 122L303 227', ocean, 2);
      mark(c, 'M305 122L279 128L305 131Z', red);
      mark(c, 'M217 244L352 237L309 243Z M261 255L330 247L395 250Z M12 259L123 242L94 255Z', sand);
      for (const [x, y, k] of [
        [224, 85, 1],
        [249, 66, 0.72],
        [262, 96, 0.6],
      ]) {
        local(c, x, y, -0.23, () => {
          c.scale(k, k);
          mark(c, 'M-20 -8Q-5 -10 0 0Q6 -8 22 -6Q5 -4 1 5Q-9 -5 -20 -8Z', ocean);
        });
      }
      for (let i = 0; i < 350; i++) {
        const x = rand() * 390 + 13,
          y = rand() * 272 + 13;
        rect(
          c,
          x,
          y,
          1 + rand() * 4,
          0.5 + rand() * 1.6,
          rand() > 0.3 ? 'rgba(253,238,202,.27)' : 'rgba(17,48,64,.21)',
        );
      }
    });
    border(c, 15, 14, 388, 268, '#9b7749', 1);
    p.text('ISOLA', 20, 295, 122, 20, ocean, { ...block, tracking: 6 });
    p.text('The island light', 160, 302, 151, 10, red, { italic: true, weight: 500 });
    star(c, 389, 305, 10, red, 8);
  }

  function routeMap(c, p, w, h) {
    rect(c, 0, 0, w, h, '#d8d4ad');
    const rand = sequence(4);
    for (let i = 0; i < 31; i++) {
      const x = rand() * w,
        y = rand() * h;
      dot(c, x, y, 32 + rand() * 44, '#c3c89a', 16 + rand() * 20, rand() * tau);
    }
    for (let i = 0; i < 17; i++) {
      const y = rand() * h;
      mark(c, 'M-5 ' + y + 'q80 -64 146 -18t205 10', '#8d8f67', 1);
    }
    mark(
      c,
      'M0 3L34 29L56 18L75 23L64 45L97 54L82 81L146 99L170 77L208 92L190 117L157 126L169 141L203 146L218 191L280 200L283 262H0Z',
      '#8fb9b6',
    );
    mark(
      c,
      'M0 3L34 29L56 18L75 23L64 45L97 54L82 81L146 99L170 77L208 92L190 117L157 126L169 141L203 146L218 191L280 200L283 262H0Z',
      '#295865',
      1.3,
    );
    for (let x = 15; x < w; x += 33) rect(c, x, 0, 0.65, h, 'rgba(32,77,84,.28)');
    for (let y = 20; y < h; y += 33) rect(c, 0, y, w, 0.65, 'rgba(32,77,84,.28)');
    mark(c, 'M50 139L70 101L100 117L118 141L109 159L81 166L62 177Z', '#ede0b2');
    mark(c, 'M50 139L70 101L100 117L118 141L109 159L81 166L62 177Z', '#2f5964', 1.2);
    p.text('V A L E', 116, 25, 71, 9, dark, mono);
    p.text('EAST PORT', 221, 143, 70, 7, dark, block);
    p.text('I S O L A', 28, 187, 96, 10, ocean, { italic: true });
    c.setLineDash([6, 4]);
    mark(c, 'M207 146Q156 194 104 142', red, 2.5);
    c.setLineDash([]);
    for (const [x, y] of [
      [207, 146],
      [104, 142],
    ]) {
      dot(c, x, y, 6.3, red);
      dot(c, x, y, 2.6, soft);
    }
    p.fold(w * 0.49, 0, h, Math.PI / 2, 12);
    p.fold(0, h * 0.48, w, 0, 9);
  }
  function postage(c, p) {
    rect(c, 7, 7, 88, 106, '#365e78');
    border(c, 11, 11, 80, 98, soft, 1);
    for (let y = 31; y < 96; y += 4) rect(c, 14, y, 74, 0.9, '#7ca1a9');
    dot(c, 53, 57, 25, '#eaae49');
    mark(
      c,
      'M16 59Q37 51 48 62Q59 42 84 44Q65 51 57 68L68 73L57 74L55 82L49 73L39 72L28 75L31 69L37 67Q31 59 16 59Z',
      soft,
    );
    mark(c, 'M27 69L37 69M37 68L39 68', ocean, 2);
    p.text('POSTE', 17, 17, 68, 9, soft, spaced);
    p.text('25', 17, 86, 26, 18, soft, block);
    p.text('ISOLA', 51, 96, 35, 6, soft, block);
  }
  function ferry(c, p) {
    const blue = '#193f50';
    border(c, 10, 9, 363, 125, blue, 2);
    border(c, 15, 14, 353, 115, blue, 0.8);
    p.text('I S L A N D   F E R R I E S', 35, 21, 235, 10, blue, block);
    rect(c, 35, 37, 235, 1.5, blue);
    for (let i = 0; i < 8; i++) {
      c.beginPath();
      c.ellipse(155, 69, 96 + i * 3, 19 + i * 2, 0.09 * i, 0, tau);
      c.strokeStyle = 'rgba(128,62,38,.26)';
      c.lineWidth = 0.7;
      c.stroke();
    }
    p.text('ISOLA', 39, 43, 227, 44, blue, { ...block, weight: 900, tracking: 5 });
    rect(c, 35, 94, 235, 1.5, blue);
    p.text('EAST PORT', 36, 105, 83, 10, blue, spaced);
    p.text('14 JUL  08.40', 140, 105, 127, 10, red, mono);
    rect(c, 282, 16, 1, 110, blue);
    for (let y = 18; y < 126; y += 9) rect(c, 287, y, 1, 5, blue);
    p.text('PIER', 304, 23, 46, 10, blue, spaced);
    p.text('3', 306, 42, 42, 44, red, { family: 'serif' });
    p.text('057614', 299, 105, 59, 10, blue, mono);
  }

  function voyage(c, frame, params, bad) {
    const p = table(c, params, '#294946');
    const map = landing(frame, 4, 126, 16),
      photo = landing(frame, 18, 117, 17);
    const ticket = landing(frame, 34, 108, 17),
      stamp = landing(frame, 44, 100, 14);
    const tape = landing(frame, 51, 99, 12),
      seal = landing(frame, 63, 97, 6);
    local(c, 480, 270, -0.022, () => {
      c.translate(-480, -270);
      journal(c, p);
      // Hand-lettered entry and a passport-sized chart.
      p.text('14 July', 521, 57, 93, 17, ocean, { italic: true });
      p.text('EAST PORT', 653, 63, 87, 9, red, spaced);
      mark(c, 'M521 83Q603 77 697 83L735 82M518 85L625 82', ocean, 1.2);
      p.text('Thursday', 108, 450, 86, 15, ocean, { italic: true, weight: 500 });
      p.text('the first boat', 207, 451, 121, 14, ocean, { italic: true, weight: 500 });
      mark(c, 'M110 476Q223 470 336 476L300 478', ocean, 1.5);
      p.sheet(
        {
          x: 695 + 523 * map,
          y: 234 - 85 * map,
          angle: 0.045 + 0.35 * map,
          w: 328,
          h: 242,
          seed: 72,
          rough: 4,
          paper: '#c0c9a2',
          lift: 1 + 28 * map,
        },
        (w, h) => routeMap(c, p, w, h),
      );
      p.sheet(
        {
          x: 263 - 558 * photo,
          y: 246 - 176 * photo,
          w: 418,
          h: 332,
          paper: '#fbf1d8',
          rough: 2.3,
          seed: 47,
          lift: 3 + 37 * photo,
          angle: -0.097 - 0.22 * photo,
        },
        () => lighthouse(c, p),
      );
      // A claim stub, then the boarding pass, each with its own punched holes.
      p.sheet(
        {
          x: 613 + 97 * ticket,
          y: 415 + 349 * ticket,
          w: 325,
          h: 114,
          rough: 1.4,
          paper: '#db8662',
          nick: 12,
          angle: 0.153 + 0.24 * ticket,
          lift: 3 + 24 * ticket,
          seed: 74,
        },
        () => {
          border(c, 12, 9, 301, 96, '#6a3629', 2);
          p.text('LUGGAGE', 26, 63, 146, 20, '#6a3629', block);
          p.text('No. 3917', 208, 74, 91, 14, '#6a3629', mono);
        },
      );
      p.sheet(
        {
          x: 603 + 390 * ticket,
          y: 392 + 370 * ticket,
          w: 393,
          h: 143,
          paper: '#efb554',
          rough: 0.6,
          nick: 14,
          angle: -0.13 + 0.41 * ticket,
          lift: 6 + 38 * ticket,
          seed: 79,
          punches: [[24, 109, 7], ...Array.from({ length: 6 }, (_, i) => [288, 18 + i * 21, 2.4])],
        },
        () => ferry(c, p),
      );
      const impression = () => {
        c.save();
        c.globalAlpha *= 1 - seal;
        p.cancel({
          x: 811,
          y: 169,
          r: 63,
          city: 'ISOLA MARINA',
          date: '14 JUL 38',
          code: 'POSTE  6',
          tail: -114,
          ink: '#352e2a',
          angle: 0.29,
        });
        c.restore();
      };
      if (bad) impression();
      p.sheet(
        {
          x: 811 + 243 * stamp,
          y: 119 - 245 * stamp,
          w: 102,
          h: 120,
          angle: 0.106 + 0.43 * stamp,
          pitch: 8.3,
          paper: '#fbefd3',
          lift: 1 + 13 * stamp,
          seed: 12,
        },
        () => postage(c, p),
      );
      if (!bad) impression();
      p.tape({ x: 115 - 194 * tape, y: 110 - 302 * tape, w: 141, h: 37, angle: -0.72 + 0.24 * tape, seed: 24 });
      p.tape({ x: 553 + 182 * tape, y: 122 - 211 * tape, w: 97, h: 28, angle: 0.28 - 0.62 * tape, seed: 71 });
      p.tape({ x: 806 + 234 * tape, y: 443 + 113 * tape, w: 139, h: 35, angle: -0.67 + 0.66 * tape, seed: 27 });
    });
    p.finish();
  }

  function botanicalCard(c, p) {
    const green = '#36564a';
    border(c, 15, 15, 508, 438, green, 0.9);
    border(c, 18, 18, 502, 432, '#a89a69', 0.6);
    p.text('F L O R A', 32, 29, 110, 17, green, { weight: 500 });
    p.text('OF THE COAST', 34, 51, 106, 8, green, spaced);
    p.text('PL.  17', 427, 33, 67, 13, green, { weight: 500 });
    p.text('Papaver', 64, 392, 134, 28, green, { italic: true, weight: 500 });
    p.text('FIELD POPPY', 72, 428, 121, 9, green, spaced);
    p.text('June  1932', 362, 423, 102, 11, '#8b422a', mono);
    rect(c, 67, 421, 135, 1, '#b68860');
    // A faint coordinate grid from the collecting press.
    for (let y = 80; y <= 380; y += 40) rect(c, 24, y, 490, 0.52, '#bfac83');
    for (let x = 70; x <= 480; x += 40) rect(c, x, 71, 0.52, 309, '#bfac83');
  }

  function specimen(c) {
    const rand = sequence(29);
    const stem = '#556332',
      olive = '#8e8a43',
      ink = '#344e37',
      pale = '#d5ab62';
    c.lineCap = 'round';
    const leaf = (x, y, a, s) => {
      local(c, x, y, a, () => {
        c.scale(s, s);
        const d =
          'M0 0Q-14 -7 -25 -33L-11 -29Q-36 -52 -34 -77L-12 -58Q-21 -79 -20 -105L-10 -93L-2 -141L12 -109L10 -97L24 -107L14 -70L30 -82L23 -58L14 -46L24 -51Q21 -28 0 0Z';
        mark(c, d, ink);
        mark(
          c,
          'M-2 -141L-10 -93L-20 -105Q-21 -79 -12 -58L-34 -77Q-36 -52 -11 -29L-25 -33Q-14 -7 0 0L-2 -80Z',
          stem,
        );
        mark(c, 'M0 0Q-5 -51 -2 -136', pale, 1.2);
        for (let j = 0; j < 11; j++) {
          const n = 10 + j * 8,
            h = 8 + 9 * sin(j * 0.4);
          mark(c, 'M-2 -' + n + 'l-' + h + ' -16M-2 -' + n + 'l' + h + ' -19', olive, 0.9);
        }
      });
    };
    // The taper and change of curvature continue through the taping point.
    mark(c, 'M307 420Q250 314 274 253Q298 195 259 115', ink, 6.2);
    mark(c, 'M308 420Q251 314 275 253Q299 195 260 115', olive, 2.5);
    mark(c, 'M271 285Q201 266 178 191Q160 125 135 177', stem, 4.3);
    mark(c, 'M283 359Q347 300 350 234Q359 131 404 186', stem, 4.7);
    mark(c, 'M283 354Q353 297 352 225', olive, 1.7);
    leaf(275, 324, -1.02, 1.06);
    leaf(269, 260, -0.64, 0.69);
    leaf(350, 263, 0.66, 0.8);
    leaf(288, 363, 1.05, 0.88);
    leaf(208, 246, -1.23, 0.72);
    leaf(300, 211, 0.56, 0.59);
    mark(c, 'M131 165C114 172 104 203 130 215C149 201 160 190 137 166Z', ink);
    mark(c, 'M132 165Q155 186 128 214Q140 192 132 165Z', olive);
    mark(c, 'M119 191L121 189M123 178L126 176M141 187L141 198', pale, 1.2);
    local(c, 402, 184, -0.55, () => {
      mark(c, 'M1 -5Q-18 0 -18 26L-11 45L0 37L10 43Q26 19 1 -5Z', stem);
      mark(c, 'M0 0Q16 11 7 42L-2 37Z', olive);
      mark(c, 'M-17 41Q-2 27 12 41L15 50L7 48L1 56L-8 49L-17 52Z', '#bc4529');
      mark(c, 'M-4 3L-9 35M6 7L5 29', pale, 0.9);
    });
    // Petals are individually engraved along the direction of their folds.
    local(c, 248, 141, -0.23, () => {
      for (let n = 0; n < 5; n++) {
        local(c, 0, 0, (n * tau) / 5, () => {
          c.scale(1 + rand() * 0.2, 0.86 + rand() * 0.26);
          const edge =
            'M-3 10C-28 1 -62 -30 -64 -62Q-63 -82 -50 -83Q-42 -96 -30 -91Q-20 -102 -9 -99L-2 -96Q10 -103 23 -96Q52 -101 59 -78Q70 -63 54 -34Q43 -12 8 9Z';
          mark(c, edge, ['#a93526', '#da4c2b', '#b73321', '#d9532e', '#ce4023'][n]);
          mark(
            c,
            'M-2 4Q-40 -14 -47 -79Q-15 -48 -7 -91Q-2 -49 12 -41L19 -85Q32 -37 -2 4Z',
            'rgba(255,155,70,.27)',
          );
          for (let i = 0; i < 27; i++) {
            const x = rand() * 96 - 48,
              y = -92 + rand() * 18;
            mark(
              c,
              'M' + x * 0.2 + ' -4Q' + x * 0.76 + ' -39 ' + x + ' ' + (y + Math.abs(x) * 0.39),
              i % 2 ? 'rgba(113,29,18,.52)' : 'rgba(252,169,93,.62)',
              rand() + 0.28,
            );
          }
          mark(c, 'M-5 6Q-42 -9 -35 -35Q-12 -19 1 -42L8 -18L19 -29Q15 4 -5 6Z', '#5a2623');
          mark(c, edge, '#a43f23', 0.8);
        });
      }
      dot(c, 0, 0, 23, '#372722');
      for (let i = 0; i < 37; i++) {
        const a = (tau * i) / 37,
          r = 20 + rand() * 13;
        const x = sin(a) * r,
          y = cos(a) * r;
        mark(c, 'M0 0L' + x + ' ' + y, '#855334', 1.7);
        dot(c, x, y, 1.8, '#d6994b', 2.4, -a);
      }
      dot(c, 0, 0, 15, olive);
      for (let n = 0; n < 12; n++) {
        local(c, 0, 0, (n * tau) / 12, () => {
          mark(c, 'M0 0L0 -13', pale, 2);
        });
      }
      dot(c, 0, 0, 4, stem);
    });
  }

  function seedPacket(c, p) {
    const ink = '#713a2b';
    border(c, 9, 8, 178, 240, ink, 1.4);
    border(c, 13, 12, 170, 232, ink, 0.6);
    p.text('SEEDS', 27, 36, 141, 27, ink, { weight: 900 });
    p.text('FIELD POPPY', 27, 71, 144, 10, ink, spaced);
    for (let i = 0; i < 15; i++) {
      const a = (tau * i) / 15;
      dot(c, 96 + 31 * sin(a), 135 + 32 * cos(a), 9, ink, 23, -a);
      dot(c, 96 + 32 * sin(a), 135 + 33 * cos(a), 6.5, '#d18d49', 21, -a);
    }
    dot(c, 96, 135, 19, ink);
    dot(c, 96, 135, 15, '#d18d49');
    star(c, 96, 135, 17, ink, 12);
    p.text('No.  17', 44, 199, 110, 16, ink, { italic: true });
    p.text('1 GRAM', 56, 224, 80, 9, ink, spaced);
    mark(c, 'M3 0L100 25L195 0', '#884828', 1.4);
    p.fold(0, 26, 198, 0, 7);
  }

  function fieldnotes(c, p) {
    const ink = '#413e2a';
    p.text('FIELD NOTES', 24, 23, 174, 18, ink, block);
    rect(c, 23, 49, 217, 1, ink);
    p.text('JUNE 1932', 24, 61, 120, 10, ink, mono);
    const lines = [
      'Poppies kept their color in the',
      'long grass beside the old mill.',
      'The upper slope was dry by noon.',
      'On the bend above the road the',
      'sun fell between the trees.',
      'A wind from the east pressed',
      'the first petals to the ground.',
    ];
    for (let i = 0; i < lines.length; i++) p.text(lines[i], 24, 274 + i * 14, lines[i].length * 6, 7, ink, mono);
    mark(c, 'M39 251Q92 172 149 95', ink, 2);
    for (let i = 0; i < 17; i++) {
      const x = 45 + i * 5.8,
        y = 245 - i * 8.9;
      local(c, x, y, 0.64, () => {
        const w = 9 + 30 * sin(i * 0.19);
        for (let j = 0; j < 2; j++) {
          c.scale(-1, 1);
          mark(c, 'M0 0Q' + w * 0.5 + ' -18 ' + w + ' -19Q' + w * 0.65 + ' -4 0 0Z', ink);
        }
      });
    }
  }

  const samples = new Map();
  function pressed(scale) {
    if (samples.has(scale)) return samples.get(scale);
    const stock = document.createElement('canvas');
    stock.width = Math.ceil(538 * scale);
    stock.height = Math.ceil(468 * scale);
    const c = stock.getContext('2d');
    c.scale(scale, scale);
    specimen(c);
    if (samples.size >= 2) samples.delete(samples.keys().next().value);
    samples.set(scale, stock);
    return stock;
  }
  function folio(c, frame, params, bad) {
    const p = table(c, params, '#57392e');
    const page = landing(frame, 4, 133),
      flower = landing(frame, 22, 119, 20);
    const tape = landing(frame, 43, 114, 10),
      packet = landing(frame, 48, 108),
      tag = landing(frame, 60, 101);
    const stamp = landing(frame, 75, 96, 6);
    const rand = sequence(94);
    for (let i = 0; i < 66; i++) {
      const x = rand() * 960,
        y = rand() * 540;
      rect(c, x, y, 73 + rand() * 211, rand() * 1.7, 'rgba(52,32,19,.28)');
    }
    p.sheet({ x: 527, y: 271, w: 743, h: 494, angle: -0.058, paper: '#253d35', rough: 1, lift: 8 }, (w, h) => {
      border(c, 12, 12, w - 24, h - 24, '#a98650', 2);
      border(c, 17, 17, w - 34, h - 34, '#a98650', 1);
      for (let i = 0; i < 3; i++) rect(c, 36 + i * 5, 0, 2, h, '#9a7a3e');
      local(c, w - 35, 261, -Math.PI / 2, () => p.text('HERBARIUM', -168, -16, 306, 17, '#cead65', spaced));
    });
    p.sheet({ x: 162, y: 286, w: 260, h: 392, paper: '#dfc69d', rough: 3, angle: -0.134, seed: 6, lift: 3 }, () =>
      fieldnotes(c, p),
    );
    local(c, 486 + 99 * page, 265 - 579 * page, 0.031 + 0.25 * page, () => {
      const width = 538,
        height = 468;
      c.translate(-width / 2, -height / 2);
      p.sheet(
        {
          x: width / 2,
          y: height / 2,
          w: width,
          h: height,
          paper: '#f0e3bb',
          rough: 2.8,
          lift: 4 + 18 * page,
          seed: 11,
        },
        () => botanicalCard(c, p),
      );
      const scale = c.canvas.width / 960;
      const sample = pressed(scale);
      local(c, 536 * flower, -469 * flower, -0.54 * flower, () => {
        const distance = (bad ? 46 : 2) + flower * 55;
        c.shadowColor = 'rgba(48,23,14,' + Math.min(0.46 * params.lift, 0.78) + ')';
        c.shadowBlur = (bad ? 2 : distance * 0.66 + 1) * scale;
        c.shadowOffsetX = distance * 0.82 * scale;
        c.shadowOffsetY = distance * scale;
        c.drawImage(sample, 0, 0, sample.width / scale, sample.height / scale);
      });
      if (tape < 1)
        p.tape({
          x: 281 - 121 * tape,
          y: 356 + 289 * tape,
          w: 112,
          h: 24,
          angle: -0.41 - 0.5 * tape,
          color: '#debb5d',
          opacity: 0.73,
          seed: 4,
        });
      if (tape < 1)
        p.tape({
          x: 178 - 462 * tape,
          y: 190 - 239 * tape,
          w: 61,
          h: 17,
          angle: -0.62 + 0.6 * tape,
          opacity: 0.69,
          seed: 2,
        });
    });
    p.sheet(
      {
        x: 807 + 335 * packet,
        y: 237 - 154 * packet,
        w: 196,
        h: 256,
        paper: '#dca65c',
        angle: 0.18 + 0.3 * packet,
        seed: 41,
        rough: 1.5,
        lift: 4 + 26 * packet,
      },
      () => seedPacket(c, p),
    );
    p.sheet(
      {
        x: 806 + 191 * tag,
        y: 414 + 293 * tag,
        w: 223,
        h: 120,
        paper: '#e6c393',
        rough: 0.75,
        angle: -0.104 - 0.59 * tag,
        punches: [[24, 60, 6.5]],
        lift: 6 + 30 * tag,
      },
      (w, h) => {
        border(c, 8, 8, w - 16, h - 16, red, 1);
        p.text('COLLECTED', 51, 22, 148, 12, dark, spaced);
        p.text('17', 50, 44, 54, 39, red);
        p.text('NORTH', 120, 48, 78, 10, dark, mono);
        p.text('BANK', 120, 67, 63, 10, dark, mono);
        rect(c, 52, 91, 143, 1, dark);
        mark(c, 'M11 60A13 13 0 1 0 37 60A13 13 0 1 0 11 60', '#af7136', 6);
        mark(c, 'M13 60A11 11 0 1 0 35 60A11 11 0 1 0 13 60', '#dbc083', 1);
      },
    );
    local(c, 806 + 191 * tag, 414 + 293 * tag, -0.104 - 0.59 * tag, () => {
      const loop = 'M-86 -2C-130 -41 -172 -25 -155 2C-140 28 -100 16 -88 1L-92 3Q-104 -2 -120 -11';
      mark(c, loop, '#775433', 3.5);
      mark(c, loop, '#d0ab6b', 1.8);
    });
    p.cancel({
      x: 214,
      y: 429,
      r: 61,
      city: 'BOTANIC GARDEN',
      date: '08 JUN 32',
      code: 'SPECIMEN',
      angle: -0.19,
      ink: '#992f1f',
      opacity: 0.91 * (1 - stamp),
    });
    p.finish();
  }

  function tiger(c) {
    const ink = '#282734',
      orange = '#dd6b25',
      ivory = '#fee4a9';
    const mirror = (draw) => {
      c.save();
      draw();
      c.scale(-1, 1);
      draw();
      c.restore();
    };
    // The ears disappear behind the cheek ruff.
    mirror(() => {
      dot(c, 98, -84, 47, ink, 49, 0.5);
      dot(c, 98, -83, 39, orange, 42, 0.5);
      dot(c, 98, -83, 31, ink, 32, 0.5);
      dot(c, 97, -79, 18, ivory, 23, 0.5);
    });
    const face =
      'M0 -131Q48 -131 86 -102L123 -61L137 -16L145 -2L134 -5L157 34L142 28L154 58L139 52L130 79L117 73L110 97L99 91L74 112L44 118L23 129L0 133L-23 129L-44 118L-74 112L-99 91L-110 97L-117 73L-130 79L-139 52L-154 58L-142 28L-157 34L-134 -5L-145 -2L-137 -16L-123 -61L-86 -102Q-48 -131 0 -131Z';
    mark(c, face, orange);
    mark(c, face, ink, 4);
    mirror(() => {
      mark(
        c,
        'M0 130L70 109L99 89L109 95L116 68L127 78L140 50L151 57L136 23L152 30L128 -7L118 12L109 9L101 35L95 29L77 43L64 29L53 47L25 15L4 42Z',
        ivory,
      );
      // The stripes turn with the bones under the fur.
      mark(c, 'M36 -122Q75 -109 95 -82L73 -88L86 -69L63 -80L77 -59Q47 -84 36 -122Z', ink);
      mark(c, 'M78 -106Q109 -82 125 -47L110 -59L115 -42L95 -75L98 -53L87 -65L85 -83Z', ink);
      mark(c, 'M125 -59L136 -26L126 -28L104 -44L108 -31L82 -56L119 -39Z', ink);
      mark(c, 'M138 -18L145 -2L119 -11L133 2L99 -10L68 1L95 -21Z', ink);
      mark(c, 'M144 21Q122 12 93 12L108 18L85 28L121 23L135 31L129 21Z', ink);
      mark(c, 'M151 55L113 38L91 42L119 46L101 53L123 51L131 66Z M106 93L91 81L74 86L96 65Z', ink);
      mark(c, 'M5 -70L61 -95L33 -64L61 -70L32 -51L28 -35L19 -43L6 -30Z', ink);
      mark(c, 'M22 -49Q62 -65 91 -38L65 -42Q53 -28 36 -20Z', ivory);
      mark(c, 'M30 6L22 -17L11 -31L30 -26Q60 -51 88 -35L110 -41L91 -27L97 -24L88 -22Q83 -6 48 -10L36 -8Z', ink);
      mark(c, 'M38 -23Q58 -39 81 -30Q74 -8 46 -15Z', '#f1b944');
      dot(c, 56, -24, 7, ink, 11);
      dot(c, 58, -29, 2.8, ivory);
      mark(c, 'M28 4Q50 -14 78 -6L50 1L79 5Q63 16 38 16L59 25L27 31L14 21Z', '#bd4520');
      mark(c, 'M7 -79L19 -111L22 -94L43 -100L21 -79Z', ink);
    });
    mark(c, 'M0 -129L-19 -126L-7 -111L-26 -117L-3 -102L0 -66L4 -99L20 -118L6 -112L15 -125Z', ink);
    mark(c, 'M-59 76Q-52 140 0 139Q54 136 57 77Z', ink);
    mark(c, 'M-36 99Q-22 107 0 98Q24 109 37 96Q9 147 -36 99Z', ivory);
    mirror(() => {
      dot(c, 36, 66, 47, ivory, 32, -0.15);
      mark(c, 'M0 62Q29 108 79 73L72 84Q32 114 0 83Z', ink);
      for (let i = 0; i < 7; i++) dot(c, 26 + 13 * (i % 3) + 3 * (i % 2), 52 + 11 * Math.floor(i / 3), 2.6, ink);
      for (let i = 0; i < 4; i++) {
        const y = 53 + i * 7;
        mark(c, 'M49 ' + y + 'Q92 ' + (27 + i * 13) + ' 155 ' + (55 + i * 16), ink, 1.4);
      }
    });
    mark(c, 'M-37 31Q0 23 37 31L26 49L5 61L2 78L-3 78L-5 61L-27 50Z', ink);
    mark(c, 'M-26 34Q0 29 26 34L0 51Z', '#b84c38');
    mark(c, 'M-26 34Q-3 31 13 35', '#e68758', 2);
  }

  function broadside(c, p) {
    const navy = '#292f3c',
      ivory = '#fce4ae',
      oxide = '#ba3b2e';
    rect(c, 11, 11, 432, 450, oxide);
    border(c, 16, 16, 422, 440, ivory, 2);
    border(c, 21, 21, 412, 430, navy, 1.5);
    clip(c, 24, 24, 406, 424, () => {
      for (let n = 0; n < 20; n++) {
        local(c, 227, 260, (n * tau) / 20, () => mark(c, 'M0 0L-20 -355L20 -355Z', '#d96539'));
      }
    });
    dot(c, 227, 259, 175, navy);
    dot(c, 227, 259, 169, ivory);
    dot(c, 227, 259, 162, '#386d72');
    for (let i = 0; i < 64; i++)
      dot(c, 227 + 165 * cos((tau * i) / 64), 259 + 165 * sin((tau * i) / 64), 2, oxide);
    local(c, 228, 258, 0.04, () => {
      c.scale(0.96, 0.99);
      tiger(c);
    });
    p.text('CIRCUS', 45, 47, 373, 61, navy, { weight: 900, tracking: 1 });
    p.text('CIRCUS', 42, 43, 373, 61, ivory, { weight: 900, tracking: 1 });
    p.text('THE AURORA COMPANY', 119, 28, 216, 9, navy, spaced);
    for (const x of [51, 402]) {
      for (const y of [135, 385]) star(c, x, y, 22, ivory);
    }
    rect(c, 64, 414, 290, 33, oxide);
    p.text('ONE NIGHT ONLY', 72, 422, 240, 17, ivory, spaced);
  }

  // Both halves share their actual tear line. Alternating semicircles leave
  // paired holes when laid together, even after a turn around the joint.
  function tornPass(c, p, gap, bad, rag) {
    const w = 460,
      h = 166,
      split = bad ? 256 : 342;
    const rand = sequence(330);
    const left = new Path2D(),
      right = new Path2D();
    left.moveTo(split, 0);
    right.moveTo(split, 0);
    for (let i = 0; i < 10; i++) {
      const y = 11 + i * 16;
      for (let j = 0; j < 4; j++) {
        const edge = split + rag * (rand() - 0.5) * 4;
        left.lineTo(edge, y - 9 + j * 2);
        right.lineTo(edge, y - 9 + j * 2);
      }
      left.arc(split, y, 2.5, -Math.PI / 2, Math.PI / 2, true);
      right.arc(split, y, 2.5, -Math.PI / 2, Math.PI / 2);
    }
    left.lineTo(split, h);
    left.lineTo(0, h);
    left.arc(0, h / 2, 14, Math.PI / 2, -Math.PI / 2, true);
    left.lineTo(0, 0);
    left.closePath();
    right.lineTo(split, h);
    right.lineTo(w, h);
    right.arc(w, h / 2, 14, Math.PI / 2, (Math.PI / 2) * 3);
    right.lineTo(w, 0);
    right.closePath();
    const ink = '#372b26',
      spot = '#aa3024';
    const print = () => {
      for (let i = 0; i < 34; i++) {
        c.beginPath();
        c.ellipse(181, 83, 112 + i, 24 + i, 0.19 * sin(i * 0.45), 0, tau);
        c.strokeStyle = 'rgba(178,68,25,.19)';
        c.lineWidth = 0.66;
        c.stroke();
      }
      border(c, 9, 8, 442, 150, ink, 1.9);
      border(c, 13, 12, 434, 142, ink, 0.9);
      p.text('AURORA CIRCUS', 69, 22, 220, 16, spot, spaced);
      star(c, 43, 30, 11, spot);
      star(c, 311, 30, 11, spot);
      rect(c, 32, 46, 289, 2, ink);
      p.text('ADMIT ONE', 31, 60, 289, 42, ink, { ...block, weight: 900, tracking: 1 });
      rect(c, 32, 112, 289, 2, ink);
      p.text('JUL 21', 34, 126, 84, 13, spot, mono);
      p.text('8.30 PM', 135, 126, 78, 13, ink, mono);
      p.text('No 0468', 238, 126, 80, 13, ink, mono);
      rect(c, 335, 13, 1.5, 140, ink);
      rect(c, 349, 13, 1.5, 140, ink);
      p.text('ROW', 366, 27, 62, 13, ink, spaced);
      p.text('B', 369, 50, 60, 54, spot);
      p.text('0468', 366, 125, 64, 15, ink, mono);
    };
    const options = { x: w / 2, y: h / 2, w, h, paper: '#f2b744', lift: 4 };
    p.sheet({ ...options, shape: left }, print);
    local(c, 351 + 34 * gap, 82 + 13 * gap, 0.34 * gap, () => {
      c.translate(-351, -82);
      p.sheet({ ...options, shape: right, lift: 5 + 17 * sin(Math.PI * gap) }, print);
    });
  }
  function circus(c, frame, params, bad) {
    const p = table(c, params, '#25363b');
    const poster = landing(frame, 7, 132, 18),
      blue = landing(frame, 21, 123, 17);
    const ticket = landing(frame, 36, 115, 15),
      seal = landing(frame, 52, 105, 10);
    const stub = 1 - landing(frame, 67, 92, 11);
    const rand = sequence(12);
    const navy = '#293747';
    // The house programme still shows its ornaments behind the pass.
    p.sheet(
      { x: 635, y: 227, w: 396, h: 396, paper: '#e4d4af', rough: 3, angle: 0.113, seed: 9, lift: 2 },
      (w, h) => {
        border(c, 13, 13, w - 26, h - 26, navy, 1);
        border(c, 16, 16, w - 32, h - 32, navy, 1);
        p.text('AURORA', 64, 36, 259, 37, navy);
        p.text('THE EVENING SHOW', 60, 88, 273, 14, navy, spaced);
        p.text('Programme', 89, 132, 205, 18, navy, { italic: true });
        for (let i = 0; i < 26; i++) star(c, 34 + i * 13, 117, 5, red);
        for (let i = 0; i < 4; i++) {
          const y = 183 + 38 * i;
          p.text(['Acrobats', 'Jugglers', 'Aerial troupe', 'Finale'][i], 60, y, 137, 14, navy, { italic: true });
          p.text('ACT  ' + (i + 1), 255, y, 77, 12, navy, mono);
          rect(c, 44, y + 24, 304, 0.9, navy);
        }
        p.fold(0, 197, w);
      },
    );
    p.sheet(
      {
        x: 701 + 540 * blue,
        y: 238 - 182 * blue,
        w: 411,
        h: 152,
        angle: -0.19 - 0.3 * blue,
        paper: '#83b8b0',
        seed: 36,
        lift: 3 + 33 * blue,
        nick: 12,
        rough: 0.8,
        punches: [[360, 75, 9]],
      },
      (w, h) => {
        border(c, 11, 9, w - 22, h - 18, navy, 2);
        border(c, 16, 14, w - 32, h - 28, navy, 0.8);
        p.text('BOX OFFICE', 43, 25, 231, 13, navy, spaced);
        p.text('BALCONY', 33, 52, 254, 35, navy, { ...block, weight: 900 });
        rect(c, 32, 95, 254, 2, navy);
        p.text('EVENING   •   8.30', 40, 106, 236, 14, navy, mono);
        local(c, 337, 125, -Math.PI / 2, () => p.text('No. 0468', 0, -23, 96, 14, navy, mono));
        for (let i = 0; i < 16; i++) dot(c, 296, i * 9 + 10, 1.4, navy);
        for (let i = 0; i < 4; i++) star(c, 359, i < 2 ? 29 + 19 * i : 101 + 18 * (i - 2), 9, navy);
      },
    );
    p.sheet(
      {
        x: 287 - 625 * poster,
        y: 269 + 76 * poster,
        w: 454,
        h: 472,
        paper: '#ebca85',
        rough: 2.8,
        seed: 51,
        lift: 5 + 46 * poster,
        angle: -0.076 - 0.27 * poster,
      },
      () => {
        broadside(c, p);
        p.fold(0, 253, 454, 0, 7);
        p.fold(178, 0, 472, Math.PI / 2, 11);
      },
    );
    local(c, 409 + 447 * ticket, 292 + 292 * ticket, 0.074 + 0.41 * ticket, () => {
      tornPass(c, p, stub, bad, params.rag);
    });
    p.cancel({
      x: 697,
      y: 281,
      r: 56,
      city: 'AURORA',
      date: '21 JUL',
      code: 'BOX OFFICE',
      ink: '#752927',
      angle: -0.23,
      opacity: (1 - seal) * 0.87,
    });
    // Punched dots and cut stars settle last.
    for (let i = 0; i < 37; i++) {
      const a = rand() * tau;
      const x = i % 2 ? 10 + rand() * 65 : 835 + rand() * 119;
      const y = 32 + rand() * 513;
      const h = landing(frame, 41 + (i % 23), 99 + (i % 11), 18);
      const ink = ['#dd6241', '#d39446', '#ecbe65', '#8dc1a7'][i % 4];
      local(c, x + sin(a + tau * h) * 22 * h, y - 605 * h, a + 4 * h, () => {
        if (i % 3 === 0) star(c, 0, 0, 6 + rand() * 9, ink);
        else dot(c, 0, 0, 2 + rand() * 3, ink);
      });
    }
    p.finish();
  }

  globalThis.RezicsStudy = {
    id: 'ephemera',
    number: '15',
    name: 'Printed ephemera',
    blurb: 'Torn edges, overlapping ink and a few scraps of paper piece together a memory.',
    controls: [
      { id: 'rag', label: 'Edge wear', min: 0, max: 3, step: 0.1, value: 1, unit: '×' },
      { id: 'lift', label: 'Paper lift', min: 0, max: 2, step: 0.1, value: 1, unit: '×' },
      { id: 'pressure', label: 'Stamp pressure', min: 0, max: 1, step: 0.05, value: 0.95, unit: '' },
      { id: 'fiber', label: 'Paper fibers', min: 0, max: 0.65, step: 0.01, value: 0.33, unit: '' },
    ],
    clips: [
      {
        id: 'isola',
        title: 'Post from Isola',
        frames: 156,
        hero: 80,
        events: [20, 36, 51, 58, 69, 99, 126],
        note: 'A ferry stub and a tinted postcard settle on the journal. Watch the last impression bridge the postage and the folded map.',
        fault: 'The stamp covers its own cancellation, breaking the date ring.',
        fix: 'Press the mark across both pieces after the stamp has landed.',
        paint: voyage,
      },
      {
        id: 'poppy',
        title: 'The June Specimen',
        frames: 156,
        hero: 88,
        events: [18, 42, 53, 62, 74, 81, 114],
        note: 'A pressed flower settles onto a collection card. Follow the short shadow beneath the stem as the tape goes down.',
        fault: 'A displaced shadow suspends the specimen above its tape.',
        fix: 'Shorten the cast shadow at contact and secure the stem before labeling.',
        paint: folio,
      },
      {
        id: 'aurora',
        title: 'Under the Big Top',
        frames: 168,
        hero: 85,
        events: [25, 38, 51, 62, 78, 92, 115],
        note: 'The evening programme fills with printed souvenirs. Watch the row stub peel away along the paired half circles.',
        fault: 'The tear crosses the admission line and carries part of the word away.',
        fix: 'Use the printed gutter as the shared cut for the ticket and its stub.',
        paint: circus,
      },
    ],
  };
})();

// SPDX-License-Identifier: AGPL-3.0-only
// REZICS • a gale on the promenade, drawn on separate stones
(() => {
  'use strict';
  const { create, recession } = globalThis.RezicsLithograph;
  const { sin, cos, PI } = Math,
    turn = 2 * PI;
  const inks = {
    key: '#10263a',
    blue: '#225771',
    sea: '#338292',
    sky: '#74b7c1',
    light: '#add5c9',
    paper: '#ffebbd',
    yellow: '#efad38',
    gold: '#d78732',
    skin: '#ed9c5d',
    fire: '#ef3826',
    red: '#cb2422',
    wine: '#941f2b',
    rust: '#70212d',
  };
  const press = (ctx) => create(ctx, { inks, shifts: { fire: [0.65, -0.3], yellow: [0.35, 0.15] } });
  const clamp = (t) => Math.max(0, Math.min(1, t));
  const ease = (x, a, b) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const pulse = (x, a, b, c, d) => ease(x, a, b) * (1 - ease(x, c, d));
  const pose = (ctx, x, y, a = 0) => {
    ctx.translate(x, y);
    ctx.rotate(a);
  };

  function coast(p) {
    const { fill, stroke, oval, wash } = p;
    fill('M0 0H960V540H0Z', 'sky');
    wash('M0 0H960V540H0Z', 'blue', 85, -180, 72, 224, 0.72);
    fill('M0 309L695 127L464 210L960 99V389H0Z', 'light');
    fill('M0 327L960 166V374H0Z', '#bfdac4');
    fill('M0 327L364 266L156 335L0 352Z', 'paper', 0.54);
    fill('M0 351L960 346V540H0Z', 'sea');
    wash('M0 351L960 346V540H0Z', 'blue', 0, 525, 0, 351, 0.89);
    for (let i = 0; i < 24; i++) {
      const x = (83 * i) % 510,
        y = 355 + ((17 * i) % 96),
        l = 11 + ((i * 61) % 119);
      fill([x, y, x + l, y - 0.63, x + 9, y + 3 + (i % 2) * 2], i % 4 ? 'light' : 'paper', 0.75);
    }
    fill('M0 327L32 319L70 323L89 324L117 332L217 344L258 354L0 360Z', 'blue');
    fill('M0 335L47 332L79 341L113 339L152 351L173 353L167 357L219 361L0 368Z', 'key');
    fill('M0 365L167 361L132 365L174 367L56 368Z', 'paper');
    fill('M12 332L17 307L49 296L72 323L68 337Z', 'paper');
    fill('M15 309L45 291L69 300L77 312L53 303Z', 'red');
    fill('M48 303L72 310L72 334L47 330Z', 'blue');
    fill('M27 328V313H34V328M38 318V312H43V318', 'key');
    fill('M60 329L74 239H95L104 331Z', 'paper');
    fill('M81 239L95 239L104 331L84 329Z', 'blue');
    fill('M65 300L69 272L98 273L101 301Z', 'red');
    fill('M83 272H98L101 301H83Z', 'wine');
    fill('M67 240L64 233H104L101 241ZM70 229V220L84 209L97 220V229H93V221H73V229Z', 'key');
    fill('M73 221H93V232H73Z', 'yellow');
    stroke('M84 210V198M64 233V227H103V233M76 220V232M90 220V232', 'key', 1.7);
    oval(84, 208, 3, 3, 'key');
    fill('M70 316H77V329H70ZM76 258H79V264H76Z', 'key');
    fill('M0 526L479 367L960 379V540H0Z', 'paper');
    fill('M0 527L469 371L579 378L217 540H0Z', 'blue');
    fill('M0 537L192 512L312 482L340 500L246 540H0Z', 'key');
    const project = recession(476, 353, 0.38);
    for (let i = 17; i >= 0; i--) {
      const [x, y, s] = project(14, 393, i);
      fill([x - 12 * s, y, x + 12 * s, y - 2 * s, x + 19 * s, y + 123 * s, x - 1 * s, y + 130 * s], 'key');
      fill([x - 12 * s, y + 3, x - 6 * s, y + 7, x + 5 * s, y + 127 * s, x - 1 * s, y + 130 * s], 'light');
      oval(x, y - 8 * s, 12 * s, 10 * s, 'key');
      oval(x - 3 * s, y - 11 * s, 5 * s, 2 * s, 'paper');
      fill(
        [x + 7 * s, y + 132 * s, x + 69 * s, y + 162 * s, x + 34 * s, y + 164 * s, x - 1 * s, y + 131 * s],
        'key',
        0.94,
      );
    }
    fill('M0 391L478 352V355L0 408ZM0 455L478 355V358L0 467Z', 'key');
    fill('M0 391L402 358L0 396Z', 'paper');
  }
  function windMarks(ctx, p, t, power) {
    const { fill, stroke } = p;
    for (let j = 0; j < 21; j++) {
      const k = (t * 2 + j * 0.316) % 1;
      const x = k * 1120 - 110,
        y = 49 + ((j * 131) % 336) - k * 57;
      const l = (27 + ((j * 79) % 119)) * power;
      fill([x, y, x + l, y - 0.21 * l, x + 12, y + 2], 'paper', power * 0.66);
    }
    for (let j = 0; j < 3; j++) {
      const x = 78 + j * 48 + t * 188 + power * 54,
        y = 207 + j * 24 + 14 * sin(turn * t * 2 + j) - power * 23;
      ctx.save();
      pose(ctx, x, y, -0.14 - 0.17 * power);
      ctx.scale(1 - j * 0.14, 1 - j * 0.14);
      ctx.globalAlpha *= ease(t, 0, 0.16) * (1 - ease(t, 0.84, 1));
      const wing = 10 * sin(t * turn * 7 + j);
      stroke('M-16 ' + wing + 'Q-6 -2 0 5Q5 -2 14 ' + wing, 'blue', 2.1);
      ctx.restore();
    }
  }
  function streamer(ctx, p, t, gust) {
    const { fill, stroke } = p;
    const bend = sin(turn * t * 3 + 0.3) * 14;
    const y = 43 - 116 * gust + bend;
    ctx.save();
    ctx.translate(710, 375);
    fill(
      'M-5 7Q51 -12 107 ' +
        y * 0.32 +
        'Q156 ' +
        (y * 0.73 - 10) +
        ' 188 ' +
        (y + 8) +
        'L281 ' +
        (y - 10) +
        'L247 ' +
        (y + 24) +
        'L300 ' +
        (y + 51) +
        'Q231 ' +
        (y + 58) +
        ' 183 ' +
        (y + 49) +
        'Q72 ' +
        (y * 0.9 + 60) +
        ' -5 45Z',
      'key',
    );
    fill(
      'M58 7Q95 ' +
        (y * 0.31 + 10) +
        ' 119 ' +
        (y * 0.3 + 6) +
        'Q180 ' +
        (y + 13) +
        ' 221 ' +
        (y + 10) +
        'L277 ' +
        y +
        'L240 ' +
        (y + 27) +
        'Q154 ' +
        (y + 51) +
        ' 58 7Z',
      'sea',
    );
    stroke('M112 ' + (y * 0.35 + 9) + 'Q184 ' + (y + 36) + ' 239 ' + (y + 16) + 'L262 ' + (y + 6), 'paper', 3.5);
    stroke('M178 ' + (y + 34) + 'Q218 ' + (y + 46) + ' 270 ' + (y + 39), 'paper', 1.4);
    ctx.restore();
  }
  function portrait(ctx, p, t, gust, pull, blink) {
    const { fill, oval, stroke, wash, mask } = p;
    const drift = gust * 37 - 29 * pull + 17 * pulse(t * 144, 29, 42, 47, 62);
    streamer(ctx, p, t, gust);
    ctx.save();
    ctx.translate(690 + drift, 379 + 11 * gust - 6 * pull);
    const shoulder = 'M-31 -26C18 -38 79 -35 109 -7Q174 8 198 64L257 187H-161L-145 99Q-115 22 -31 -26Z';
    fill(shoulder, 'yellow');
    mask(shoulder, () => {
      fill('M70 -1L132 -14Q151 55 122 73L200 196H17L66 96Z', 'gold');
      fill('M124 35Q165 48 177 72L232 186H169L139 104L179 124Z', 'key');
      fill('M-153 83L-88 36L-19 11L-81 87L-125 142L-188 164Z', 'paper');
      wash(shoulder, 'fire', 49, 63, 4, 158, 0.19);
    });
    fill('M-104 64L4 -7L51 36L-67 88L-17 82L-72 142L-154 184Z', 'key');
    fill('M-102 62L6 -15L25 10L-81 73L-59 77L-112 146L-77 76Z', 'yellow');
    // A neck shadow ties the turning profile to the collar.
    fill('M-57 -94L50 -87L42 21L-25 39L-68 1L-50 -25Z', 'skin');
    fill('M-58 -52L50 -92L42 1L13 -1L-42 18L-63 2Z', 'key');
    ctx.save();
    ctx.rotate(0.07 + gust * 0.19 - pull * 0.32);
    // Swept hair. The long silhouette follows the gust a little after the head.
    const end = sin(turn * t * 4) * 10 - gust * 41;
    fill(
      'M-96 -92C-145 -152 -77 -223 -12 -217C62 -217 87 -166 123 -133Q162 -94 213 ' +
        (-109 + end) +
        'Q201 ' +
        (-87 + end) +
        ' 164 -86Q208 -58 241 ' +
        (-76 + end) +
        'Q197 -15 143 -34L181 -9Q140 10 67 -16Q26 -32 1 -44Z',
      'key',
    );
    fill('M45 -156C120 -117 135 -64 208 ' + (-87 + end) + 'Q148 -36 86 -94Z', 'blue');
    fill('M-18 -198C33 -205 48 -188 86 -148Q25 -185 -18 -198Z', 'sea');
    fill(
      'M-100 -149Q-79 -196 -4 -187L56 -136L12 -33L-67 7L-55 -18L-91 -10Q-105 -11 -105 -26L-114 -36L-111 -42L-116 -47L-116 -56L-129 -59Q-137 -62 -129 -71L-108 -102L-110 -119Z',
      'paper',
    );
    stroke(
      'M-110 -119L-108 -102L-129 -71Q-137 -62 -129 -59L-116 -56L-116 -47L-111 -42L-114 -36L-105 -26Q-105 -11 -91 -10L-56 -18',
      'key',
      1.52,
    );
    fill(
      'M-75 -171Q-50 -101 -18 -98L-8 -57L-67 7L-53 -21L-96 -12Q-62 -27 -49 -69L-81 -70L-83 -88L-63 -106Z',
      'skin',
    );
    fill('M-79 -91L-100 -86L-109 -95L-107 -107L-79 -106L-61 -112Z', 'skin');
    fill('M-134 -65L-114 -68L-106 -60L-120 -56L-129 -59Z', 'skin');
    const surprise = pulse(t * 144, 34, 48, 66, 83);
    ctx.save();
    ctx.translate(-106, -43);
    ctx.scale(1 - surprise * 0.3, 1 + surprise * 0.42);
    ctx.translate(106, 43);
    fill('M-117 -49Q-109 -54 -103 -49L-86 -50L-105 -43L-114 -42Z', 'red');
    fill('M-112 -40L-103 -41L-91 -47Q-100 -32 -109 -33Z', 'fire');
    oval(-105, -42, 5.8, 3.65, 'wine', surprise, -0.34);
    ctx.restore();
    fill('M-110 -61Q-107 -64 -102 -62L-108 -59Z', 'key');
    const brow = -113 - 10 * gust + 8 * pull;
    fill(
      'M-108 ' +
        brow +
        'Q-87 ' +
        (brow - 16) +
        ' -65 ' +
        (brow + 1) +
        'L-89 ' +
        (brow - 6) +
        'L-109 ' +
        (brow + 5) +
        'Z',
      'key',
    );
    ctx.save();
    ctx.translate(-91, -99);
    ctx.scale(1, (1 - blink * 0.92) * (0.83 + 0.5 * gust - 0.35 * pull));
    const eye = 'M-15 0Q-5 -11 12 2Q-2 9 -15 0Z';
    fill(eye, 'paper');
    mask(eye, () => {
      oval(-6, -1, 5.7, 7, 'key');
      oval(-7.5, -3, 1.4, 1.5, 'paper');
    });
    fill('M-20 -6L-11 -4Q-1 -11 14 2Q-4 -4 -15 1Z', 'key');
    ctx.restore();
    fill(
      'M-85 -181Q-39 -143 -43 -121Q-47 -93 -14 -89L-4 -60Q-19 -63 -23 -32Q15 -48 43 -25L78 -81L54 -185L-50 -206Z',
      'key',
    );
    fill('M-102 -151Q-78 -172 -26 -156L-50 -190Q-92 -186 -102 -151Z', 'key');
    fill('M-66 -190Q-20 -188 -14 -157Q-12 -122 51 -95Q-20 -104 -29 -154Q-39 -182 -66 -190Z', 'blue');
    oval(-18, -76, 12, 17, 'skin', 1, 0.29);
    stroke('M-26 -78Q-20 -92 -12 -81L-19 -68', 'key', 2.5);
    oval(-22, -59, 5.5, 6, 'paper');
    fill('M-25 -52L-18 -37L-25 -21L-32 -39Z', 'fire');
    ctx.restore();
    fill('M-67 -13Q-8 4 35 -27L96 -39L103 -11L56 31L-31 50L-83 8Z', 'key');
    fill('M-57 1Q-12 15 59 -18L88 -20L34 10L-29 30Z', 'sea');
    stroke('M-48 3L-23 16Q18 10 80 -19', 'paper', 3.4);
    stroke('M-38 29Q7 40 61 12', 'paper', 2.3);
    fill('M5 42Q60 18 114 1L89 38L114 39L72 116L73 51L38 61L70 32Z', 'paper');
    ctx.restore();
  }
  function parasol(ctx, p, f, t, gust, pull) {
    const { fill, stroke, oval, wash } = p;
    const axis = -224;
    const shake = gust * (1 - pull) * sin(turn * t * 11) * 4;
    const ribs = [-1, -0.809, -0.309, 0.309, 0.809, 1].map((u, i) => {
      // The windward hem goes over first. Stretchers meet the cubic ribs at half length.
      const flip = ease(f, 37 + i * 1.67, 45 + i * 1.67) * (1 - ease(f, 92 + (5 - i) * 1.4, 100 + (5 - i) * 1.4));
      const bow = 1 - 2 * flip;
      const x = u * (228 + 11 * (1 - bow * bow));
      const depth = bow * 109 + flip * 9 + shake * sin(i * 1.7);
      const y = depth + 20 * (1 - u * u);
      const a = x * 0.48,
        b = depth * 0.02 + 3 * (1 - u * u);
      const c = x * 0.91,
        d = depth * 0.32 + 15 * (1 - u * u);
      return {
        u,
        x,
        y,
        a,
        b,
        c,
        d,
        bow,
        depth,
        flip,
        half: [0.375 * (a + c) + 0.125 * x, 0.375 * (b + d) + 0.125 * y],
        out: 'C' + [a, b, c, d, x, y].join(' '),
        back: 'C' + [c, d, a, b, 0, 0].join(' '),
      };
    });
    const flip = ribs[2].flip;
    ctx.save();
    ctx.translate(0, axis);
    const left = ribs[0],
      right = ribs.at(-1);
    const behind =
      'M0 0' +
      left.out +
      'Q0 ' +
      ((left.y + right.y) / 2 - 29 + 140 * flip) +
      ' ' +
      right.x +
      ' ' +
      right.y +
      right.back +
      'Z';
    fill(behind, 'rust');
    stroke('M0 -13V217', 'key', 8);
    stroke('M-2 -13V217', 'paper', 1.85);
    const runner = 73 + flip * 19 + pull * 9;
    for (const r of ribs) {
      const [x, y] = r.half;
      stroke('M0 ' + runner + 'L' + x + ' ' + y, 'key', 3.1);
      stroke('M0 ' + runner + 'L' + x + ' ' + y, 'paper', 0.79);
    }
    fill([-7, runner - 6, 7, runner - 6, 7, runner + 12, -7, runner + 12], 'key');
    fill([-5, runner - 3, 5, runner - 3, 5, runner + 1, -5, runner + 1], 'yellow');
    const light = ['red', 'fire', 'fire', 'red', 'wine'],
      shadow = ['wine', 'red', 'red', 'wine', 'rust'];
    for (let j = 0; j < 5; j++) {
      const a = ribs[j],
        b = ribs[j + 1];
      const midX = (b.x + a.x) / 2,
        midY = (b.y + a.y) / 2 - 22 * (b.bow + a.bow) * 0.5;
      const panel = 'M0 0' + a.out + 'Q' + [midX, midY, b.x, b.y].join(' ') + b.back + 'Z';
      fill(panel, light[j]);
      fill(panel, shadow[j], (a.flip + b.flip) * 0.39);
      if (j === 1 || j === 2) wash(panel, 'yellow', a.x, a.y, 0, 0, 0.19);
      if (j > 1) wash(panel, 'rust', b.x, b.y, 0, 0, 0.31);
      if (j > 0) stroke('M0 0' + a.out, 'wine', 1.66, 0.74);
      stroke('M' + a.x + ' ' + a.y + 'Q' + [midX, midY, b.x, b.y].join(' '), 'wine', 2.23);
      if (j === 1) stroke('M0 -1' + a.out, 'paper', 2.71, 0.84);
      if (j === 3) stroke('M0 0' + a.out, 'fire', 2.3);
    }
    for (const r of ribs) {
      const [x, y] = r.half;
      if (r.flip > 0) {
        stroke('M0 ' + runner + 'L' + x + ' ' + y, 'key', 2.57, r.flip);
        stroke('M0 0' + r.out, 'key', 2.34, r.flip);
        stroke('M0 ' + runner + 'L' + x + ' ' + y, 'paper', 0.84, r.flip);
        oval(x, y, 3.55, 3.55, 'key', r.flip);
      }
      oval(r.x, r.y, 3.43, 4.18, 'key');
    }
    fill('M-11 0L-4 -5L-2 -20L2 -20L4 -5L11 0V5H-11Z', 'key', 1 - flip);
    oval(0, 0, 9, 6, 'key', flip);
    oval(0, -20, 2.3, 2.3, 'paper', 1 - flip);
    stroke('M-5 2H4', 'paper', 1.1);
    ctx.restore();
  }
  function sleeve(ctx, p, gx, gy, angle, gust, pull) {
    const { fill, stroke, oval, mask } = p;
    // Keep the wrist point on the rotated grip. The elbow changes the fold at the cuff.
    const ax = gx + 43 * cos(angle) - 17 * sin(angle),
      ay = gy + 43 * sin(angle) + 17 * cos(angle);
    const elbowX = 675 + 42 * gust - 28 * pull,
      elbowY = 520 - 13 * gust + 15 * pull;
    const dx = elbowX - ax,
      dy = elbowY - ay;
    ctx.save();
    pose(ctx, ax, ay, Math.atan2(dy, dx));
    const span = Math.hypot(dx, dy);
    const coat =
      'M-8 -37L' +
      (span - 107) +
      ' -64L' +
      (span - 68) +
      ' -52Q' +
      (span - 5) +
      ' -95 ' +
      (span + 46) +
      ' -79L' +
      (span + 87) +
      ' -14L' +
      (span + 64) +
      ' 45Q' +
      (span + 17) +
      ' 83 ' +
      (span - 68) +
      ' 70L' +
      span * 0.32 +
      ' 64L-6 37Z';
    fill(coat, 'yellow');
    mask(coat, () => {
      fill([7, 15, span * 0.61, 20, span - 49, 13, span - 78, -22, span + 59, 11, span + 43, 69, 53, 73], 'gold');
      fill([1, 31, span - 74, 53, span - 39, 12, span - 55, 66, span + 58, 23, span - 12, 112, 0, 64], 'key');
      fill([12, -36, span - 125, -72, span - 73, -56, span - 119, -46, span * 0.64, -30, 14, -18], 'paper');
      fill([span - 94, -47, span - 69, -51, span - 35, -37, span - 13, -55, span - 30, -21], 'key');
      fill([span - 61, -43, span + 37, -91, span + 57, -67, span + 20, -73], 'paper');
    });
    fill([-13, -37, 18, -42, 29, 45, -14, 39], 'key');
    fill([-15, -33, 8, -35, 14, 37, -14, 36], 'paper');
    fill([6, -43, 36, -46, 49, 46, 15, 45], 'gold');
    fill([6, -43, 34, -46, 38, -36, 11, -25], 'paper');
    oval(27, 16, 6.5, 6.5, 'key');
    oval(25, 14, 1.7, 1.7, 'paper');
    ctx.restore();
    ctx.save();
    pose(ctx, gx, gy, angle);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    stroke('M0 -65V68C0 110 -61 106 -59 70', 'key', 16.5);
    stroke('M-4 36V72C-4 102 -54 104 -54 71', 'gold', 4.7);
    stroke('M-61 67L-56 67', 'paper', 3.8);
    const hand =
      'M-23 -25Q-21 -36 -6 -36L19 -30Q35 -27 45 -9L51 28L27 42L-6 30L-20 23Q-30 18 -26 10Q-35 4 -29 -5Q-34 -17 -23 -25Z';
    fill(hand, 'skin');
    stroke(hand, 'key', 2.34);
    fill(
      'M-28 -15Q-29 -26 -16 -30L-1 -28L-4 -13L-12 -11L-5 -9Q-3 0 -11 2L-20 1Q-8 3 -12 13L-26 12L-20 21L-2 21L6 31L-22 22L-27 12L-31 4L-27 -6Z',
      'paper',
    );
    fill('M-26 -13L-5 -12L-7 -9ZM-28 1L-8 2L-13 5ZM-25 12L-8 13L-11 16Z', 'key');
    fill('M-3 -29Q1 -42 11 -39L36 -26L47 -9L46 9L25 -8L20 -6L1 8Q-14 8 -12 -4L4 -22Z', 'paper');
    stroke('M-3 -29Q1 -42 11 -39L36 -26L47 -9', 'key', 1.94);
    fill('M11 -19Q15 -7 22 -7L2 9Q-10 12 -13 4Q-4 8 11 -19Z', 'gold');
    fill('M-10 -5Q-3 -11 1 -8L-4 1Q-12 3 -10 -5Z', 'red');
    fill('M25 -8L46 3L40 17L17 7Z', 'skin');
    ctx.restore();
  }
  globalThis.RezicsTransfer = {
    title: 'Gale on the promenade',
    frames: 144,
    hero: 66,
    events: [22, 42, 56, 83, 98, 114],
    paint(ctx, frame) {
      const p = press(ctx),
        t = frame / 144,
        f = frame;
      const gust = pulse(f, 22, 43, 81, 113),
        pull = pulse(f, 78, 94, 97, 116);
      const flick = sin(turn * t * 6) * pulse(f, 41, 49, 82, 106);
      const blink = pulse(f, 30, 33, 34, 38) + pulse(f, 92, 95, 97, 101) + pulse(f, 122, 124, 125, 128);
      const carry = pulse(f, 43, 62, 81, 113);
      const gx = 373 + 53 * carry - 21 * pull + 4 * sin(turn * t) + 3 * flick;
      const gy = 362 + 45 * gust + 14 * pull - 3 * sin(turn * t * 2) + 2 * flick;
      const angle = -0.237 + 0.425 * carry - 0.275 * pull + 0.014 * flick + 0.015 * sin(turn * t);
      coast(p);
      windMarks(ctx, p, t, gust);
      ctx.save();
      pose(ctx, gx, gy, angle);
      parasol(ctx, p, f, t, gust, pull);
      ctx.restore();
      portrait(ctx, p, t, gust, pull, blink);
      sleeve(ctx, p, gx, gy, angle, gust, pull);
      p.tooth(0.32, 1931);
    },
  };
})();

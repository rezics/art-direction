// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  const B = RezicsBlueprint;
  const { PI, cos, sin, sqrt } = Math,
    tau = PI * 2;
  const sat = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => ((x = sat(x)), x * x * (3 - 2 * x));
  const fade = (x, a, b) => ease((x - a) / (b - a));
  const strong = { role: 'outline' },
    fine = { role: 'fine' },
    hidden = { role: 'hidden' };
  const amber = { ink: 'measure' },
    axis = { role: 'center' };
  const metal = { ...strong, fill: 'face' },
    dark = { ...strong, fill: 'dark' };
  const polar = ([x, y], r, a) => [x + cos(a) * r, y + sin(a) * r];

  function stock(ctx, p, scale = 4) {
    const d = B.plate(ctx, { scale, pen: p.pen });
    d.paper({ pitch: 20, opacity: p.grid });
    return d;
  }
  function layer(ctx, alpha, fn) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha *= sat(alpha);
    fn();
    ctx.restore();
  }
  function bolt(d, x, y, r = 4, a = -0.65) {
    d.circle([x, y], r, { ...fine, fill: 'paper' });
    d.line(polar([x, y], r * 0.81, a), polar([x, y], r * 0.81, a + PI), fine);
  }
  function section(d, p, path, bounds, slant = -1, opts = {}) {
    d.path(path, { fill: 'paper', ...opts });
    d.hatch(path, bounds, { pitch: p.pitch, angle: (slant * PI) / 4, opacity: 0.8 });
  }
  function knurl(d, x, y, w, h, n) {
    d.rect(x, y, w, h, { r: 3, ...metal });
    d.rect(x, y + 4, w, h - 8, { ...fine, fill: 'paper' });
    for (let i = 1; i < n; i++) {
      const t = (1 - cos((PI * i) / n)) / 2,
        u = x + t * w;
      d.line([u, y + 5], [u, y + h - 5], fine);
    }
  }
  function trace(d, shape, t) {
    d.path(shape, { role: 'outline', ink: 'ink', reveal: sat(t), tip: 'measure' });
  }

  // Iris shoes meet the inscribed circle tangentially. Their inner ends and
  // the stops in the section are controlled by the same aperture radius.
  function diaphragm(ctx, d, c, r) {
    const [x, y] = c;
    const count = 9,
      step = tau / count,
      aperture = r / cos(step / 2);
    const angle = (-0.58 * r) / 65 - 0.2;
    for (let i = 0; i < count; i++) {
      const a = angle + step * i;
      const edge = (k) => {
        const s = a + k * step;
        return [polar(c, aperture, s), polar(c, aperture + 23, s + 0.45), polar(c, 87, s + 0.69)];
      };
      const [u, q, v] = edge(0),
        [a2, b2, c2] = edge(1);
      const shape = 'M' + u + ' Q' + q + ' ' + v + ' A87 87 0 0 1 ' + c2 + ' Q' + b2 + ' ' + a2 + ' Z';
      d.path(shape, { fill: ['#1b5874', '#164d6b', '#0f4366'][i % 3], ink: 'detail', width: 1.1 });
      d.line(u, a2, { ...amber, width: 2.15 });
      const rivet = polar(c, 80, a + 0.94);
      d.circle(rivet, 2.5, { ...fine, fill: 'dark' });
    }
    d.circle(c, r, { ...amber, dash: [1, 4], width: 0.8 });
    d.axis([x - 8, y], [x + 8, y], 0);
    d.axis([x, y - 8], [x, y + 8], 0);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    for (let i = 0; i < 9; i++) {
      d.line([88, 0], [93, 0], amber);
      ctx.rotate(step);
    }
    ctx.restore();
  }

  function cameraFace(ctx, d, p, r, progress) {
    const center = [350, 280],
      body = d.rectData(82, 151, 528, 248, 19);
    const roof = 'M231 165 L263 141 L280 100 Q283 92 294 92 H406 Q417 92 420 100 L437 141 L469 165 Z';
    d.path(body, { ...metal, ink: 'guide' });
    ctx.save();
    ctx.globalAlpha *= 0.35 + 0.65 * fade(progress, 0.2, 0.94);
    // A cast top plate with knurled advance, shutter and rewind controls.
    d.rect(119, 135, 70, 16, { fill: 'paper' });
    knurl(d, 110, 112, 88, 26, 23);
    d.rect(126, 106, 56, 6, { r: 2, fill: 'face' });
    d.rect(210, 133, 33, 18, metal);
    d.rect(215, 124, 23, 9, { r: 2, fill: 'paper' });
    knurl(d, 516, 121, 63, 29, 17);
    d.rect(529, 110, 37, 11, { r: 2, fill: 'paper' });
    d.rect(321, 82, 58, 11, { fill: 'paper' });
    d.rect(314, 76, 72, 6, { r: 1, fill: 'face' });
    d.rect(82, 197, 528, 176, { fill: 'dark' });
    const grip = d.rectData(94, 204, 504, 162, 9);
    d.path(grip, fine);
    d.hatch(grip, [94, 204, 504, 162], { pitch: p.pitch * 0.79, opacity: 0.21, width: 0.55 });
    d.line([83, 187], [609, 187], fine);
    d.line([83, 385], [609, 385], fine);
    for (const [x, y] of [
      [101, 169],
      [591, 169],
      [106, 386],
      [590, 386],
    ])
      bolt(d, x, y);
    d.path('M83 215 H69 L65 221 V244 L70 249 H83 Z', metal);
    d.path('M609 215 H622 L627 221 V244 L622 249 H609 Z', metal);
    d.path(roof, metal);
    d.path('M253 155 L291 103 H409 L447 155 Z', { fill: 'paper' });
    d.path('M270 148 L297 112 H403 L430 148 Z', fine);
    d.path('M306 125 H394 M312 134 H388', fine);
    d.rect(107, 211, 67, 146, { r: 15, fill: 'face' });
    for (let i = 0; i < 10; i++) {
      const x = 115 + i * 5.6,
        inset = (5 * Math.abs(i - 4.5)) / 5;
      d.line([x, 219 + inset], [x, 348 - inset], { ...fine, opacity: 0.75 });
    }
    // The timer lever pivots on a slotted shoulder.
    ctx.save();
    ctx.translate(534, 286);
    ctx.rotate((66 - r) * 0.017);
    ctx.translate(-534, -286);
    d.path('M542 283 L555 321 Q556 332 545 334 Q538 333 536 324 L526 290 Z', metal);
    d.circle([534, 286], 16, metal);
    bolt(d, 534, 286, 9);
    ctx.restore();
    d.circle([543, 230], 9, { ...fine, fill: 'paper' });
    d.circle([543, 230], 4, fine);
    d.rect(470, 158, 31, 20, { r: 3, fill: 'dark' });
    d.line([475, 168], [496, 168], fine);
    ctx.restore();
    for (const [radius, fill, role] of [
      [128, 'face', 'fine'],
      [122, 'dark', 'edge'],
      [113, 'paper', 'edge'],
      [103, 'face', 'outline'],
      [98, 'dark', 'fine'],
      [87, 'dark', 'edge'],
    ])
      d.circle(center, radius, { fill, role });
    for (let i = 0; i < 120; i++) {
      const a = (tau * i) / 120 - r * 0.013;
      d.line(polar(center, i % 5 === 0 ? 113 : 116, a), polar(center, 121, a), {
        role: i % 5 === 0 ? 'edge' : 'fine',
        opacity: i % 5 === 0 ? 1 : 0.85,
      });
    }
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6 + 0.18 - r * 0.013;
      bolt(d, ...polar(center, 108, a), 3.1, a);
    }
    d.poly(
      [
        [344, 142],
        [356, 142],
        [350, 149],
      ],
      { closed: true, role: null, fill: 'measure' },
    );
    diaphragm(ctx, d, center, r);
    trace(d, body, progress * 1.45);
    trace(d, d.ovalData(center, 128), progress);
    d.axis([350, 76], [350, 140], 16);
    d.axis([350, 411], [350, 417], 7);
  }

  function cameraSection(ctx, d, p, r, progress) {
    const outline = 'M667 170 H679 V151 H702 V92 H749 L772 151 H791 V399 H679 V198 H667 Z';
    d.path(outline, { ...metal, ink: 'guide' });
    ctx.save();
    ctx.globalAlpha *= 0.47 + 0.53 * fade(progress, 0.15, 0.95);
    d.rect(708, 76, 36, 16, { fill: 'paper' });
    d.path('M667 163 H678 V204 H667 Z', metal);
    d.rect(682, 161, 11, 221, { ...fine, fill: 'dark' });
    d.rect(698, 221, 49, 146, { ...fine, fill: 'paper' });
    d.path('M701 112 H741 L765 152 L736 175 H701 Z', { ...fine, fill: 'dark' });
    d.path('M667 183 H734 L756 160 V272 M700 275 H903', hidden);
    d.line([721, 338], [786, 228], { ...strong, ink: 'detail' });
    d.line([716, 338], [781, 228], fine);
    d.rect(791, 152, 22, 256, metal);
    d.rect(813, 165, 66, 230, { ...strong, fill: 'dark' });
    d.rect(879, 178, 24, 204, metal);
    d.rect(785, 203, 118, 154, { fill: 'paper' });
    for (const sign of [-1, 1]) {
      ctx.save();
      ctx.translate(0, 280);
      ctx.scale(1, sign);
      const cut = 'M784 77 H903 V102 H879 V115 H813 V128 H791 V93 H784 Z';
      section(d, p, cut, [784, 77, 119, 51]);
      d.rect(816, 99, 45, 16, { ...fine, fill: 'face' });
      for (let i = 0; i < 11; i++) d.line([817 + i * 4.3, 100], [817 + i * 4.3, 114], fine);
      d.rect(843, r, 6, 77 - r, { ...amber, fill: 'measure' });
      d.rect(837, 72, 18, 6, { ...amber, fill: 'dark' });
      d.line([693, 91], [790, 91], fine);
      ctx.restore();
    }
    // Paired curved elements leave a clear seat for the aperture stop.
    for (const [x, width] of [
      [803, 19],
      [827, 10],
      [868, 12],
      [889, 16],
    ]) {
      const a = String(x - 2),
        b = String(x + 2);
      d.path(
        'M' +
          a +
          ' 203 Q' +
          (x - width) +
          ' 280 ' +
          a +
          ' 357 H' +
          b +
          ' Q' +
          (x + width) +
          ' 280 ' +
          b +
          ' 203 Z',
        { fill: 'light', ink: 'detail' },
      );
    }
    d.axis([657, 280], [903, 280], 14);
    ctx.restore();
    trace(d, outline, progress);
  }

  function aperture(ctx, frame, p, bad) {
    const d = stock(ctx, p);
    const t = frame / 144;
    const r = 20 + 46 * p.travel * (1 - cos(2 * tau * t)) * 0.5;
    const progress = fade(t, 0, 0.165) * (1 - fade(t, 0.84, 1));
    layer(ctx, 0.81, () => {
      for (const y of [151, 280, 399]) d.line([50, y], [923, y], axis);
      d.line([350, 92], [710, 92], axis);
      d.line([350, 408], [813, 408], axis);
    });
    cameraFace(ctx, d, p, r, progress);
    const shift = bad ? 34 : 0;
    ctx.save();
    ctx.translate(0, shift);
    cameraSection(ctx, d, p, bad ? 18 : r, progress);
    ctx.restore();
    const opacity = 0.65 + 0.35 * progress;
    layer(ctx, opacity, () => {
      d.dimension([82, 399], [610, 399], 63);
      d.dimension([82, 151], [82, 399], 41);
      d.dimension([679, 399 + shift], [903, 382 + shift], 63 - shift, { axis: 'x' });
      d.dimension([847, 280 - r], [847, 280 + r], -82, { prefix: 'Ø', digits: 1 });
    });
  }

  // Exploded pen elevation with a second view of the slit and breather hole.
  function penPoint(ctx, d) {
    const feed = 'M25 2 Q39 21 64 23 H133 V17 H156 V-10 H64 Z';
    d.path(feed, dark);
    for (let i = 0; i < 14; i++) {
      const x = 51 + i * 5.7;
      d.line([x, 1], [x, Math.min(20, 16 + i * 1.2)], fine);
    }
    d.line([61, 8], [150, 8], fine);
    const nib = 'M0 -7 Q3 -12 8 -11 Q55 -19 70 -28 Q86 -21 116 -21 H152 V-8 H83 Q42 -8 5 -3 Z';
    d.path(nib, { ...strong, ...amber, fill: '#375966' });
    d.path('M8 -7 Q46 -17 68 -24 Q80 -18 101 -18 H152', { ...amber, width: 0.85 });
    d.path('M57 -14 Q67 -22 85 -14 Z', { ...amber, width: 0.8 });
    d.circle([4, -7], 3, { fill: 'measure', role: null });
    d.path('M119 -7 H156 V14 H141 V9 H119 Z', { ...fine });
  }
  function penGrip(ctx, d) {
    const seat = 'M0 -27 H9 Q57 -20 100 -36 H122 V36 H100 Q57 20 9 27 H0 Z';
    d.path(seat, metal);
    d.rect(0, -29, 9, 58, { r: 2, ...metal });
    d.rect(107, -38, 15, 76, { ...metal });
    d.rect(122, -28, 28, 56, { ...metal });
    d.path('M10 -22 Q62 -16 100 -31 M10 22 Q62 16 100 31', fine);
    for (let i = 0; i < 5; i++) {
      const x = 124 + i * 5.5;
      d.line([x, -28], [x + 4, 28], fine);
    }
    d.line([101, -36], [101, 36], fine);
    d.line([113, -38], [113, 38], fine);
    d.path('M1 -16 H69 V-8 H123 M1 16 H69 V8 H123', hidden);
    d.axis([0, 0], [150, 0], 0);
  }
  function inkSupply(ctx, d) {
    d.path('M0 -8 H18 V-16 H36 V-22 H155 Q174 -22 174 0 Q174 22 155 22 H36 V16 H18 V8 H0 Z', {
      ...strong,
      fill: 'dark',
    });
    d.path('M23 -9 H44 V-16 H154 Q168 -16 168 0 Q168 16 154 16 H44 V9 H23 Z', { fill: 'light', ...fine });
    d.rect(15, -15, 8, 30, metal);
    d.path('M57 -13 H153 Q163 -13 163 0 Q163 13 153 13 H57 Q47 0 57 -13 Z', { fill: '#675b41', ...amber });
    d.path('M63 -8 H145 M150 -8 Q157 -8 157 0', { ...amber, width: 0.8 });
    d.line([35, -16], [35, 16], fine);
  }
  function barrel(ctx, d, p, progress) {
    // The removed upper wall exposes the cartridge and the closed end.
    const cut = 'M0 -38 H144 Q231 -38 263 -28 L274 -20 Q282 -14 282 0 H239 Q239 -21 214 -22 H42 V-28 H0 Z';
    section(d, p, cut, [0, -38, 282, 38]);
    const body = 'M0 0 H282 Q282 19 263 28 Q231 38 144 38 H0 Z';
    d.path(body, metal);
    trace(d, body, progress);
    d.path('M0 28 H42 V22 H214 Q239 21 239 0', hidden);
    d.path('M12 33 H163 Q236 33 260 23', fine);
    d.path('M11 9 H206 Q246 9 268 6', fine);
    d.path('M0 -36 H42 V-28 H0 Z', { fill: 'dark' });
    for (let i = 0; i < 7; i++) {
      const x = 3 + i * 5.5;
      d.poly(
        [
          [x, -28],
          [x + 2.5, -34],
          [x + 5, -28],
        ],
        fine,
      );
    }
    for (const x of [7, 14, 252, 260]) {
      const end = x > 240 ? 29 : 38;
      d.line([x, 1], [x, end], fine);
    }
    d.axis([0, 0], [282, 0], 0);
  }
  function cap(ctx, d) {
    const shape = 'M0 -41 H242 Q292 -41 292 0 Q292 41 242 41 H0 Z';
    d.path(shape, metal);
    d.path('M0 -34 H224 Q265 -34 265 0 Q265 34 224 34 H0', hidden);
    d.rect(0, -42, 12, 84, { ...metal, r: 2 });
    d.rect(24, -41, 20, 82, { ...metal });
    d.rect(49, -41, 6, 82, { ...metal });
    d.line([27, -41], [27, 41], fine);
    d.line([41, -41], [41, 41], fine);
    d.rect(244, -42, 12, 84, { r: 3, ...metal });
    d.line([256, -35], [256, 35], fine);
    const clip = 'M250 -42 V-51 Q250 -59 236 -59 H121 Q109 -59 109 -50 V-45 H124 Q124 -50 132 -50 H232 V-42 Z';
    d.path(clip, { ...metal, ink: 'ink' });
    d.line([134, -55], [237, -55], fine);
    d.circle([116, -47], 5, { fill: 'dark' });
    d.axis([0, 0], [292, 0], 9);
  }
  function nibPlan(ctx, d, p, progress) {
    const a =
      'M0 0 Q11 -5 18 -4 Q84 -21 135 -54 Q163 -36 220 -36 H304 V36 H220 Q163 36 135 54 Q84 21 18 4 Q11 5 0 0 Z';
    d.path(a, { ...metal, fill: 'dark', ink: 'detail' });
    trace(d, a, progress);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(1, side);
      d.path('M32 5 Q86 22 135 46 Q165 30 220 30 H304', { ...amber });
      d.path('M72 15 L135 38 L187 26 H304', fine);
      d.path('M129 14 Q154 23 161 11 Q167 0 154 5 Q149 9 158 9', { ...amber, width: 0.95 });
      d.path('M165 13 Q181 9 196 17 Q174 13 165 13', fine);
      ctx.restore();
    }
    d.path('M129 0 L158 -21 L204 0 L158 21 Z', { ...fine, ink: 'measure' });
    d.path('M213 -18 H273 V18 H213 Z', hidden);
    d.line([225, -34], [225, 34], fine);
    d.line([248, 0], [312, 0], axis);
    d.circle([109, 0], 10, { ...amber, ...strong, fill: 'paper' });
    d.line([6, 0], [99, 0], { ...amber, width: 2 });
    d.line([219, -35], [219, 35], fine);
    d.dimension([135, -54], [135, 54], -197, { scale: 12 });
  }
  function exploded(ctx, frame, p, bad) {
    const t = frame / 168;
    const amount = p.travel * fade(t, 0.05, 0.46) * (1 - fade(t, 0.6, 0.96));
    const grip = 102 + 96 * amount,
      chamber = 220 + 178 * amount,
      rear = 224 + 408 * amount;
    const d = stock(ctx, p, 6);
    const traceProgress = fade(t, 0, 0.39) * (1 - fade(t, 0.78, 1));
    ctx.save();
    ctx.translate(62, 115);
    ctx.scale(0.95, 0.95);
    nibPlan(ctx, d, p, traceProgress);
    ctx.restore();
    ctx.save();
    ctx.translate(480, 266);
    ctx.rotate(-0.317);
    const zoom = 1.14 - 0.2 * amount;
    ctx.scale(zoom, zoom);
    ctx.save();
    ctx.translate(-(rear + 282) / 2, 0);
    d.axis([0, 0], [rear + 282, 0], 27);
    const part = (x, y, render) => {
      ctx.save();
      ctx.translate(x, y);
      render();
      ctx.restore();
    };
    part(0, 0, () => penPoint(ctx, d, p));
    part(grip, 0, () => penGrip(ctx, d, p));
    part(chamber, bad ? -65 * amount : 0, () => inkSupply(ctx, d, p));
    part(rear, bad ? 56 * amount : 0, () => barrel(ctx, d, p, traceProgress));
    layer(ctx, fade(amount, 0.53, 0.67), () => d.dimension([0, -7], [156, 15], 84, { axis: 'x' }));
    d.dimension([rear, -38], [rear + 282, 0], -52, { axis: 'x' });
    ctx.restore();
    ctx.translate(31, 146);
    cap(ctx, d);
    d.dimension([0, 41], [292, 0], 34, { axis: 'x', digits: 1 });
    ctx.restore();
  }

  function bed(ctx, d) {
    d.path('M62 431 H888 L905 451 V463 H47 V451 Z', metal);
    d.line([48, 451], [904, 451], fine);
    d.rect(68, 418, 817, 13, { ...metal, r: 3 });
    for (const x of [81, 318, 488, 856]) {
      d.rect(x - 8, 410, 16, 8, { ...metal, r: 1 });
      d.rect(x - 4, 405, 8, 5, metal);
      d.path('M' + (x - 5) + ' 432 v20 M' + (x + 5) + ' 432 v20', hidden);
    }
    const bridge = 'M101 418 L126 352 V331 H282 V354 L306 418 Z';
    d.path(bridge, metal);
    d.path('M134 403 L150 362 H259 L275 403 Z', { fill: 'dark' });
    d.path('M125 409 L144 356 H265 L284 409 Z', fine);
    d.path('M366 418 L403 300 H457 L472 418 Z', metal);
    d.path('M388 402 L415 319 H445 L455 402 Z', { fill: 'dark' });
    d.path('M585 418 L676 245 H752 L837 418 Z', dark);
    d.path('M612 404 L683 269 H744 L810 404 Z', fine);
  }

  function flywheel(ctx, d, angle, r, show) {
    ctx.save();
    ctx.translate(714, 258);
    ctx.rotate(angle);
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((tau * i) / 6);
      const shape = 'M29 -20 Q75 -5 124 -12 Q139 -13 147 -24 V24 Q139 13 124 12 Q75 5 29 20 Z';
      d.path(shape, metal);
      d.path('M40 -9 Q81 -2 124 -6 L132 0 L124 6 Q81 2 40 9 Z', fine);
      ctx.restore();
    }
    const rim = d.ovalData([0, 0], 168) + d.ovalData([0, 0], 144);
    d.path(rim, metal);
    for (const radius of [149, 162]) d.circle([0, 0], radius, fine);
    for (let i = 0; i < 12; i++) {
      const a = (tau * i) / 12;
      d.circle(polar([0, 0], 155, a), 3.7, { ...fine, fill: 'paper' });
    }
    d.circle([0, 0], 39, metal);
    d.circle([0, 0], 32, fine);
    d.circle([0, 0], 23, dark);
    d.circle([0, 0], r, { ...axis, ink: 'measure', opacity: 0.75 });
    d.path('M-10 -18 L' + r + ' -12 V12 L-10 18 Z', { ...strong, fill: 'paper' });
    d.circle([0, 0], 15, metal);
    bolt(d, 0, 0, 8);
    trace(d, d.ovalData([0, 0], 168), show);
    ctx.restore();
    d.axis([546, 258], [882, 258], 14);
    d.axis([714, 90], [714, 426], 13);
  }

  function cylinder(ctx, d, p, slider, r, angle) {
    const x = slider - 255;
    d.rect(96, 206, 218, 104, { fill: 'dark' });
    const left = (cos(angle) + 1) * 0.5;
    layer(ctx, 0.28 + 0.4 * left, () => d.rect(96, 206, x - 114, 104, { fill: '#775f38', role: null }));
    d.rect(78, 167, 25, 182, { ...metal, r: 3 });
    d.rect(305, 167, 20, 182, { ...metal, r: 3 });
    d.rect(71, 193, 11, 130, metal);
    for (const y of [181, 335])
      for (const x of [78, 326]) {
        d.rect(x - 17, y - 6, 30, 12, { ...metal, r: 2 });
        d.rect(x - 9, y - 9, 9, 18, { fill: 'face' });
      }
    // Two cut walls share the same bore. The end caps are adjacent parts.
    for (const sign of [-1, 1]) {
      ctx.save();
      ctx.translate(0, 258);
      ctx.scale(1, sign);
      const wall = 'M96 52 H309 V86 H293 V78 H112 V86 H96 Z';
      section(d, p, wall, [96, 52, 213, 34]);
      const end = 'M309 11 H350 V22 H328 V60 H309 Z';
      section(d, p, end, [309, 11, 41, 49], 1);
      d.line([111, 70], [294, 70], fine);
      ctx.restore();
    }
    d.rect(145, 144, 114, 36, metal);
    d.rect(136, 136, 132, 12, { ...metal, r: 2 });
    d.rect(177, 116, 51, 20, metal);
    d.rect(171, 109, 63, 7, metal);
    d.line([186, 116], [186, 136], hidden);
    d.line([219, 116], [219, 136], hidden);
    for (const x of [153, 251]) {
      d.rect(x - 6, 128, 12, 8, { ...metal, r: 1 });
      d.rect(x - 3, 124, 6, 4, metal);
    }
    d.path('M151 170 H246 V155 H151 Z', { fill: 'dark' });
    d.rect(184 - 21 * sin(angle), 155, 33, 15, { fill: 'face', ...fine });
    d.path('M114 206 V163 H145 M293 206 V163 H259', hidden);
    d.rect(327, 231, 13, 54, metal);
    d.rect(340, 236, 14, 44, metal);
    // Piston and guide shoes.
    d.rect(x, 249, slider - x, 18, metal);
    d.line([x, 253], [slider, 253], fine);
    d.rect(x - 18, 206, 36, 104, metal);
    section(d, p, d.rectData(x - 10, 208, 20, 100), [x - 10, 208, 20, 100], 1, { ink: 'detail' });
    for (const u of [x - 14, x + 12]) d.line([u, 207], [u, 309], fine);
    d.rect(x - 9, 245, 24, 26, metal);
    d.rect(350, 216, 215, 11, metal);
    d.rect(350, 289, 215, 11, metal);
    d.rect(slider - 21, 227, 42, 62, { ...metal, r: 5 });
    d.circle([slider, 258], 12, dark);
    d.axis([71, 258], [562, 258], 10);
    for (const u of [193 - r, 193 + r]) {
      d.line([u, 206], [u, 310], { ...hidden, ...amber, opacity: 0.65 });
    }
  }

  function coupling(ctx, d, small, big) {
    const a = Math.atan2(big[1] - small[1], big[0] - small[0]);
    const length = Math.hypot(big[0] - small[0], big[1] - small[1]);
    ctx.save();
    ctx.translate(...small);
    ctx.rotate(a);
    const bar =
      'M0 -18 L28 -9 L' + (length - 42) + ' -11 L' + length + ' -20 V20 L' + (length - 42) + ' 11 L28 9 L0 18 Z';
    const moving = { ...strong, ...amber, fill: '#315162' };
    d.path(bar, moving);
    d.rect(26, -4, length - 63, 8, { ...amber, fill: 'dark', r: 4 });
    for (const [x, r] of [
      [0, 18],
      [length, 24],
    ]) {
      d.circle([x, 0], r, moving);
      d.circle([x, 0], r * 0.65, { ...amber, fill: 'dark' });
      d.circle([x, 0], r * 0.29, { fill: 'light' });
      d.axis([x, -r - 4], [x, r + 4], 0);
    }
    d.axis([-22, 0], [length + 26, 0], 2);
    ctx.restore();
  }

  function piston(ctx, frame, p, bad) {
    const d = stock(ctx, p, 2);
    const a = (frame * tau) / 72;
    const r = 74 * p.travel,
      rod = 248;
    const joint = polar([714, 258], r, a);
    const slider = (angle) => 714 + r * cos(angle) - sqrt(rod * rod - (r * sin(angle)) ** 2);
    const small = [slider(a), 258];
    bed(ctx, d);
    flywheel(ctx, d, a, r, 1 - Math.pow(cos(a * 0.25), 14));
    cylinder(ctx, d, p, slider(bad ? a + 0.92 : a), r, a);
    coupling(ctx, d, small, joint);
    d.dimension([193 - r, 206], [193 + r, 206], -134, { digits: Number(!Number.isInteger(r)) });
    d.dimension([96, 206], [96, 310], 59);
    d.dimension([714, 90], [714, 426], -204, { prefix: 'Ø' });
  }

  globalThis.RezicsStudy = {
    id: 'blueprint',
    number: '06',
    name: 'Technical drawing',
    blurb: 'Measured lines reveal how hidden parts fit and move.',
    controls: [
      { id: 'pen', label: 'Line weight', min: 0.65, max: 1.6, value: 1, step: 0.05, unit: '×' },
      { id: 'pitch', label: 'Hatch spacing', min: 3, max: 12, value: 6, step: 0.5, unit: 'px' },
      { id: 'grid', label: 'Grid opacity', min: 0, max: 0.65, value: 0.24, step: 0.01, unit: '' },
      { id: 'travel', label: 'Travel', min: 0.5, max: 1, value: 1, step: 0.05, unit: '×' },
    ],
    clips: [
      {
        id: 'iris',
        title: 'Through the iris',
        frames: 144,
        hero: 25,
        events: [0, 36, 72, 108],
        note: 'The lens stops down and opens again. Follow the moving edges from the front elevation to the gold stops in section.',
        fault: 'The section misses the optical axis and shows a different opening.',
        fix: 'Project both views from the same center height and aperture radius.',
        paint: aperture,
      },
      {
        id: 'pen',
        title: 'The hidden reservoir',
        frames: 168,
        hero: 85,
        events: [8, 77, 100, 161],
        note: 'The barrel slides off the ink cartridge. The enlarged plan shows how the slit meets the breather hole.',
        fault: 'The barrel and cartridge separate across the thread axis.',
        fix: 'Slide all four parts along their common insertion line.',
        paint: exploded,
      },
      {
        id: 'piston',
        title: 'One fixed length',
        frames: 144,
        hero: 17,
        events: [0, 36, 72, 108],
        note: 'Watch the two gold bearings. The slider slows at each end while the flywheel turns at constant speed.',
        fault: 'A delayed slider leaves the rod hanging in midair.',
        fix: 'Solve the slider position from the crank pin and the fixed rod length.',
        paint: piston,
      },
    ],
  };
})();

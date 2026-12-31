// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const E = RezicsEditorial;
  const roman = '"Nimbus Roman", "Times New Roman", "Liberation Serif", serif';
  const sans = '"Inter", "Helvetica Neue", "Arial", sans-serif';
  const tau = Math.PI * 2;
  const { sin, cos } = Math;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const smooth = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n));
  const beat = (f, a, b, c, d) => smooth((f - a) / (b - a)) * smooth((d - f) / (d - c));
  const noise = (i) => (((sin(i * 271.193 + 1.19) * 1797.31) % 1) + 1) % 1;
  const box = (x, y, w, h) => ({ x, y, w, h });

  function paper(c, color) {
    c.fillStyle = color;
    c.fillRect(0, 0, 960, 540);
  }
  function path(c, data, fill, stroke, width = 1) {
    const p = typeof data === 'string' ? new Path2D(data) : data;
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke(p);
    }
  }
  function oval(c, x, y, w, h, fill, angle = 0) {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, w, h, angle, 0, tau);
    c.fill();
  }
  function label(c, copy, field, size, color, props = {}, motion = {}) {
    const layout = E.fit(c, copy, field, { family: roman, wrap: false, max: size, ...props });
    E.draw(c, layout, { fill: color, ...motion });
    return layout;
  }
  function small(c, text, field, ink, align = 'left', size = 12) {
    label(c, text, field, size, ink, { family: sans, weight: 650, tracking: 0.14, align });
  }

  // The same polar map defines a petal's silhouette and the veins sewn into it.
  function petal(c, angle, radius, spread, seed, hue, opening) {
    c.save();
    c.rotate(angle);
    c.scale(0.58 + opening * 0.42, 0.69 + opening * 0.31);
    function point(t, u = 1) {
      const ripple = sin(t * 10 + seed) * 0.039 + sin(19 * t + seed * 3) * 0.022 + cos(34 * t + seed) * 0.009;
      const r = u * radius * (1 - 0.21 * t * t + ripple + 0.006 * sin(t * 96 + seed));
      const a = spread * t + 0.085 * sin(4 * u + seed) + (1 - u) * 0.09 * t;
      return [r * sin(a), -r * cos(a)];
    }
    const red = (s, l, a = 1) => 'hsla(' + hue + ',' + s + '%,' + l + '%,' + a + ')';
    const p = new Path2D();
    p.moveTo(0, 0);
    p.bezierCurveTo(...point(-1.28, 0.19), ...point(-1.31, 0.72), ...point(-1));
    for (let i = 1; i <= 240; i++) p.lineTo(...point(i / 120 - 1));
    p.bezierCurveTo(...point(1.26, 0.94), ...point(1.28, 0.26), 0, 0);
    const dye = c.createRadialGradient(0, 0, 0, 0, 0, radius);
    dye.addColorStop(0, '#2c1823');
    dye.addColorStop(0.2, red(85, 24));
    dye.addColorStop(0.47, red(92, 39));
    dye.addColorStop(0.84, red(95, 52 + 4 * cos(seed)));
    dye.addColorStop(1, red(99, 59 + 3 * cos(seed)));
    path(c, p, dye, red(85, 31), 1.25);
    c.clip(p);
    for (let i = 0; i <= 66; i++) {
      const t = i / 33 - 1 + 0.015 * noise(i + seed);
      const crease = new Path2D();
      const tail = 0.25 + noise(i + 77) * 0.54;
      const weight = 0.002 + 0.035 * noise(i * 8 + seed) ** 4;
      crease.moveTo(...point(t, 1.03));
      crease.bezierCurveTo(...point(t + weight, 0.86), ...point(t - weight, 0.68), ...point(t * 0.96, tail));
      crease.quadraticCurveTo(...point(t + weight * 2, 0.83), ...point(t + weight, 1.06));
      path(c, crease, i % 4 ? red(84, 22, 0.15) : '#ffdfb452');
      const vein = new Path2D();
      vein.moveTo(...point(t, 0.12));
      vein.bezierCurveTo(...point(t + weight, 0.45), ...point(t - weight, 0.74), ...point(t, 1.05));
      path(c, vein, null, i % 3 ? '#69132555' : '#ffda9777', i % 7 === 0 ? 0.9 : 0.4);
    }
    for (const side of [-1, 1]) {
      const fold = new Path2D();
      fold.moveTo(0, 0);
      fold.bezierCurveTo(...point(side * 0.94, 0.15), ...point(side * 0.56, 0.78), ...point(side * 1.08, 1.1));
      fold.lineTo(side * radius * 1.3, 0);
      fold.lineTo(0, radius * 0.4);
      path(c, fold, side > 0 ? '#73071f57' : '#ff9a5c45');
    }
    const blot = new Path2D();
    blot.moveTo(0, 0);
    for (let i = 0; i <= 28; i++) {
      const t = i / 15 - 0.95;
      blot.lineTo(...point(t, (0.31 + 0.06 * noise(i)) * (1 - 0.6 * t * t)));
    }
    path(c, blot, '#291924');
    c.restore();
  }

  function heart(c, open) {
    for (let j = 0; j < 75; j++) {
      const a = (j * tau) / 75 + 0.02 * sin(j * 4);
      const len = (38 + 26 * noise(j * 177)) * (0.77 + 0.23 * open);
      const [x, y] = [len * cos(a), len * sin(a)];
      const thread = new Path2D();
      thread.moveTo(0, 0);
      thread.quadraticCurveTo(x * 0.67 - 6 * sin(a), y * 0.67 + 6 * cos(a), x, y);
      path(c, thread, null, j % 3 ? '#d89a51' : '#fff2b4', 1.15);
      oval(c, x, y, 5, 2.4, '#241c26', a + 1.1 + 0.5 * sin(13 * j));
      oval(c, x - 0.5, y - 1.4, 1.8, 0.65, '#fff4c8', a + 1.3);
    }
    oval(c, 0, 0, 24, 24, '#242326');
    oval(c, 0, -3, 22, 19, '#adb260');
    for (let j = 0; j < 12; j++) {
      c.rotate(tau / 12);
      path(c, 'M-1 0 Q-4 -10 -3 -21 Q1 -25 3 -21 Q3 -10 -1 0', '#3f4526');
      oval(c, -2, -21, 3, 1.6, '#f5d982');
    }
    oval(c, 0, 0, 4, 4, '#232525');
  }

  function leaf(c, x, y, angle, length, width, bend) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    function point(t, d = 0) {
      return [bend * t * t + d * width * sin(Math.PI * t) ** 0.7, -length * t];
    }
    const p = new Path2D();
    p.moveTo(0, 0);
    for (const side of [1, -1]) {
      for (let i = 0; i < 10; i++) {
        const t = side === 1 ? i / 10 : 1 - i / 10;
        const s = t + 0.055 * side;
        const u = t + 0.1 * side;
        const tooth = 0.6 + noise(side * i + 22) * 0.67;
        p.quadraticCurveTo(...point(s, side * tooth), ...point(Math.min(1, s + 0.035), side * tooth));
        p.quadraticCurveTo(...point(s, side * 0.68), ...point(Math.min(1, Math.max(0, u)), side * 0.45));
      }
    }
    path(c, p, '#35543a', '#2e442b', 0.8);
    c.clip(p);
    for (let i = 1; i < 50; i++) {
      const vein = new Path2D();
      const t = i / 50;
      vein.moveTo(...point(t));
      vein.lineTo(...point(Math.min(1, t + 0.16), 1.6));
      vein.moveTo(...point(t));
      vein.lineTo(...point(Math.min(1, t + 0.15), -1.6));
      path(c, vein, null, i % 5 ? '#839253' : '#f0d887', i % 5 ? 0.65 : 1.5);
    }
    const mid = new Path2D();
    mid.moveTo(0, 0);
    mid.quadraticCurveTo(0, -length / 2, bend, -length);
    path(c, mid, null, '#ede2a3', 1.3);
    c.restore();
  }

  function poppy(c, f, p, bad) {
    const green = '#162d24',
      paperInk = '#f5ebd6';
    const phase = (f * tau) / 144;
    const sway = sin(phase - 1.1);
    const open = beat(f, 5, 51, 102, 141);
    const hue = 7 + p.hue;
    paper(c, paperInk);
    small(c, 'THE HERBARIUM', box(52, 24, 230, 22), green);
    small(c, 'PLATE   VII', box(762, 24, 145, 22), green, 'right');
    E.rule(c, 52, 57, 907, 57, { ink: green });
    c.save();
    c.translate(480, 35);
    for (let i = 0; i < 8; i++) {
      c.rotate(tau / 8);
      oval(c, 0, -6, 1.9, 5.35, green);
    }
    c.restore();
    // Unfurl the two connected lines on separate breaths.
    const tracking = p.tracking / 1000;
    label(c, 'In full', box(52, bad ? 163 : 91, (393 * p.scale) / 100, 126), (188 * p.scale) / 100, green, {
      tracking,
      valign: 'bottom',
    });
    label(
      c,
      'bloom',
      box(52, bad ? 220 : 237, (410 * p.scale) / 100, 129),
      (187 * p.scale) / 100,
      green,
      { style: 'italic', tracking: tracking + 0.008, valign: 'top' },
      { progress: beat(f, 7 + p.lag, 33 + p.lag, 107, 138) },
    );
    E.rule(c, 52, 402, 363, 402, { ink: green, progress: 0.3 + 0.7 * beat(f, 14, 45, 105, 135) });
    label(
      c,
      'One day in the life of a poppy.',
      box(52, 416, 350, 36),
      26,
      green,
      { style: 'italic' },
      { progress: beat(f, 23, 52, 102, 128) },
    );
    small(c, 'PAPAVER RHOEAS', box(52, 467, 285, 24), green, 'left', 11);
    const x = 693 + sway * 7;
    const y = 244 + (1 - open) * 22 + 3 * cos(phase);
    const stem = new Path2D();
    stem.moveTo(587, 566);
    stem.bezierCurveTo(699, 473, 727, 396, x, y);
    path(c, stem, null, '#203b29', 10);
    path(c, stem, null, '#6c793e', 6);
    c.save();
    c.translate(-2, 0);
    path(c, stem, null, '#d9d398', 1.5);
    c.restore();
    leaf(c, 632, 520, -1.19 + 0.025 * sway, 201, 29, 51);
    leaf(c, 617, 536, -0.97 + 0.025 * sway, 131, 22, -24);
    leaf(c, 648, 505, 1.03 - 0.04 * sway, 164, 23, 57);
    leaf(c, 658, 504, 1.28 - 0.02 * sway, 129, 19, 50);
    c.save();
    c.translate(632, 532);
    c.rotate(0.038 * sway);
    const arc = 'M0 0 C70 -53 104 -176 202 -190 C264 -202 254 -156 239 -144';
    path(c, arc, null, '#31482a', 5.5);
    path(c, arc, null, '#859053', 2);
    c.translate(239, -145);
    c.rotate(0.47 + 0.12 * sin(phase - 0.8));
    path(c, 'M0 0 C32 4 31 53 -3 70 C-42 41 -22 4 0 0', '#435c34', '#284022', 1.5);
    path(c, 'M0 0 C-21 14 -19 42 -3 70 Q-41 23 0 0', '#a5ad60');
    path(c, 'M0 1 Q-13 29 -3 68 Q3 31 0 1', '#d9d991');
    for (let i = 0; i < 48; i++) {
      const a = (i * tau) / 48;
      const q = new Path2D();
      q.moveTo(21 * cos(a), 33 + 31 * sin(a));
      q.lineTo(26 * cos(a) - 1, 32 + 36 * sin(a));
      path(c, q, null, '#293e28', 0.65);
    }
    c.restore();
    c.save();
    c.translate(x, y);
    c.rotate(-0.19 + sway * 0.052 - 0.28 * (1 - open));
    c.scale(1, 0.78 - (1 - open) * 0.26);
    petal(c, -0.32, 210, 1.08, 1, hue, open);
    petal(c, -1.72, 189, 0.95, 6, hue - 4, open);
    petal(c, 1.25, 200, 1.1, 3, hue - 1, open);
    petal(c, 2.96, 184, 1.1, 15, hue + 1, open);
    heart(c, open);
    c.restore();
  }

  function lowTide(c, f, p, bad) {
    const phase = (f * tau) / 144;
    const awake = beat(f, 3, 53, 99, 143);
    const horizon = 274 + 10 * (1 - awake);
    const glow = 'hsl(' + (14 + p.hue) + ',97%,67%)';
    const pearl = '#f8f2da';
    const sky = c.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#071e32');
    sky.addColorStop(0.75, '#13445c');
    sky.addColorStop(1, '#32657a');
    paper(c, sky);
    const water = c.createLinearGradient(0, horizon, 0, 540);
    water.addColorStop(0, '#113e54');
    water.addColorStop(0.65, '#0b2c40');
    water.addColorStop(1, '#081f31');
    c.fillStyle = water;
    c.fillRect(0, horizon, 960, 540 - horizon);
    small(c, 'COASTAL ESSAYS', box(51, 28, 260, 23), pearl);
    small(c, 'VOL.   IV', box(761, 28, 148, 23), pearl, 'right');
    const width = (805 * p.scale) / 100;
    const title = E.fit(c, 'Low tide', box(480 - width / 2, horizon - 184, width, 173), {
      family: roman,
      max: (257 * p.scale) / 100,
      tracking: p.tracking / 1000,
      align: 'center',
      valign: 'bottom',
      wrap: false,
    });
    const { x, y } = title.lines[0];
    // Replace the dot with a setting sun while keeping the complete shaped line.
    c.save();
    c.font = title.font;
    c.letterSpacing = title.spacing + 'px';
    c.fontKerning = 'normal';
    const glyph = c.measureText('i');
    const sunX = x + c.measureText('Low t').width + (glyph.width - title.spacing) / 2;
    const dotY = y - glyph.actualBoundingBoxAscent + title.size * 0.055;
    c.restore();
    const rise = beat(f, 2 + p.lag, 38 + p.lag, 109, 143);
    const shift = 91 * (1 - rise);
    const radius = title.size * 0.155;
    const sunY = dotY - title.size * 0.09 + shift + 3 * cos(phase);
    function composeTitle(tint) {
      c.save();
      c.translate(0, shift);
      const cut = new Path2D();
      cut.rect(0, 0, 960, 540);
      cut.rect(sunX - title.size * 0.09, dotY - title.size * 0.09, title.size * 0.18, title.size * 0.175);
      c.clip(cut, 'evenodd');
      E.draw(c, title, { fill: tint });
      c.restore();
    }
    E.reveal(c, box(0, 0, 960, horizon), 1, 'down', () => {
      oval(c, sunX, sunY, radius, radius, glow);
      composeTitle(pearl);
      for (let i = 0; i < 3; i++) {
        c.save();
        const u = phase + 0.16 * sin(i * 4.17);
        c.translate(210 + 80 * sin(u - 0.8) + i * 39, 86 - 20 * cos(u + 0.3) + 13 * sin(4 * i));
        c.scale(1 - i * 0.17, 1 - i * 0.17);
        const flap = 4 * sin(phase * 7 + i * 1.4);
        const bird = new Path2D();
        bird.moveTo(-15, -6 + flap);
        bird.quadraticCurveTo(-6, -7, 0, 0);
        bird.quadraticCurveTo(6, -7, 15, -6 + flap);
        bird.quadraticCurveTo(5, -4, 0, 4);
        bird.quadraticCurveTo(-7, -4, -15, -6 + flap);
        path(c, bird, pearl);
        c.restore();
      }
    });
    c.save();
    c.translate(0, horizon);
    path(
      c,
      'M0 0 V-30 L37 -29 L65 -19 L82 -17 L93 -8 L152 0 M960 0 V-32 L938 -27 L914 -11 L885 -6 L843 0',
      '#09273a',
    );
    path(c, 'M0 0 V-15 L21 -15 L72 -8 L87 0 M960 0 V-17 L932 -6 L915 -5 L902 0', '#041b29');
    c.restore();
    E.rule(c, 0, horizon, 960, horizon, { ink: '#87b2ba', weight: 1.5 });
    function mirror(dx, level) {
      c.save();
      c.translate(dx, horizon * (1 + level));
      c.scale(1, -level);
      oval(c, sunX, sunY, radius, radius, glow);
      composeTitle(bad ? pearl : '#c2e0dc');
      c.restore();
    }
    E.reveal(c, box(0, horizon + 1, 960, 254), 1, 'down', () => {
      if (bad) mirror(0, 1);
      else {
        for (let j = 0; j < 42; j++) {
          const u = j / 42;
          const a = j * 2.4 + j * j * 0.065;
          const b = (j + 1) * 2.4 + (j + 1) ** 2 * 0.065;
          const dx = (2.1 + 26 * u * u) * (sin(phase * 2 + j * 1.32) + 0.5 * cos(phase + j * 4.3));
          const strip = box(0, horizon + a, 960, (b - a) * (0.92 - 0.43 * noise(j + 45)));
          E.reveal(c, strip, 1, 'down', () => {
            c.globalAlpha = 0.59 * (1 - u * 0.83);
            mirror(dx, 0.72 + 0.08 * sin(phase + j * 0.62));
          });
        }
      }
    });
    for (let i = 1; i < 192; i++) {
      const k = i / 192;
      const y = horizon + 6 + 219 * k * k;
      const x = noise(i * 19) * 960 + 20 * cos(phase + 0.76 * i);
      const w = 6 + noise(i * 27 + 9) * 78;
      const dash = new Path2D();
      dash.moveTo(x, y);
      dash.quadraticCurveTo(x + w / 2, y - 1 - 3 * k, x + w, y);
      dash.quadraticCurveTo(x + w / 3, y - 1.5 * k, x, y);
      path(c, dash, i % 4 ? '#93ced04f' : '#9ebfd980');
    }
    if (!bad) {
      for (let i = 0; i < 27; i++) {
        const w = 2 + noise(6 * i) * 31;
        const x = sunX + 26 * sin(i * 0.9 + phase * 2) - w / 2;
        const y = horizon + 100 + noise(9 * i) * 103 + 4 * cos(i + phase);
        c.save();
        c.globalAlpha = 0.1 + 0.4 * (0.5 + 0.5 * sin(i + phase * 2));
        E.rule(c, x, y, x + w, y, { ink: glow, weight: 1.8 });
        c.restore();
      }
    }
    label(
      c,
      'What the water leaves behind',
      box(173, 477, 614, 37),
      26,
      pearl,
      { style: 'italic', align: 'center', tracking: 0.01 },
      { progress: beat(f, 20 + p.lag, 44 + p.lag, 109, 138) },
    );
  }

  function star(c, x, y, r, ink) {
    const p = new Path2D();
    p.moveTo(x, y - r);
    p.quadraticCurveTo(x + 0.15 * r, y - 0.17 * r, x + 0.77 * r, y);
    p.quadraticCurveTo(x + 0.15 * r, y + 0.17 * r, x, y + r);
    p.quadraticCurveTo(x - 0.15 * r, y + 0.17 * r, x - 0.77 * r, y);
    p.quadraticCurveTo(x - 0.15 * r, y - 0.17 * r, x, y - r);
    path(c, p, ink);
  }

  function curtain(c, open, wave, velvet, gilt) {
    // A broad hem pinches down to a tie, then fans out again at the foot.
    const top = 506 - 286 * open;
    const pinch = 499 - 422 * open;
    const foot = 514 - 354 * open;
    const hem = (u, t) => {
      const a = u * top;
      const b = u * pinch;
      const d = u * foot;
      return [
        a,
        0,
        a - t * open,
        174,
        b + 42 * open,
        284,
        b,
        329,
        b + 16 * open,
        375,
        d + wave * 13 * open,
        497,
        d,
        558,
      ];
    };
    function rib(shape, u, t) {
      const m = hem(u, t);
      shape.moveTo(m[0], m[1]);
      shape.bezierCurveTo(...m.slice(2, 8));
      shape.bezierCurveTo(...m.slice(8));
    }
    path(c, 'M0 0 H' + top + ' L' + pinch + ' 329 L' + foot + ' 550 H0Z', velvet(18));
    for (let i = 0; i < 7; i++) {
      const u = (7 - i) / 7;
      const shade = new Path2D();
      rib(shade, u, i * 5);
      shade.lineTo(-10, 558);
      shade.lineTo(-10, 0);
      path(c, shade, velvet(19 + 3 * cos(i)));
      const light = new Path2D();
      rib(light, u - 0.021, i * 5 + 1);
      const reverse = hem(u - 0.11, i * 5 + 3);
      light.lineTo(...reverse.slice(12));
      light.bezierCurveTo(...reverse.slice(10, 12), ...reverse.slice(8, 10), ...reverse.slice(6, 8));
      light.bezierCurveTo(...reverse.slice(4, 6), ...reverse.slice(2, 4), ...reverse.slice(0, 2));
      path(c, light, velvet(35 + 6 * sin(i * 1.1)));
      const glint = new Path2D();
      rib(glint, u - 0.044, i * 5);
      path(c, glint, null, velvet(49 + 3 * sin(i)), 4);
    }
    for (const u of [0.97, 1]) {
      const p = new Path2D();
      rib(p, u, 0);
      path(c, p, null, gilt, u === 1 ? 5 : 1.25);
    }
    if (open < 0.38) return;
    c.save();
    c.globalAlpha = smooth((open - 0.38) / 0.4);
    const loop = new Path2D();
    loop.moveTo(-8, 350);
    loop.quadraticCurveTo(48, 347, pinch, 329);
    path(c, loop, null, '#641e19', 14);
    path(c, loop, null, gilt, 10);
    path(c, loop, null, '#fff0ac', 2);
    c.translate(pinch, 329);
    c.rotate(-0.44 + 0.105 * wave);
    path(c, 'M0 0 Q-7 53 0 67', null, gilt, 4);
    path(c, 'M0 66 Q9 66 15 112 Q1 117 -16 112 Q-11 66 0 66', '#d98e31');
    for (let i = -3; i <= 3; i++) {
      E.rule(c, 0, 70, i * 4.4, 112, { ink: i % 2 ? '#ffe094' : '#9e4923', weight: 1.3 });
    }
    oval(c, 0, 65, 9, 11, gilt);
    oval(c, -3, 62, 2.5, 4, '#fff4b9');
    c.restore();
  }

  function encore(c, f, p, bad) {
    const phase = (tau * f) / 144;
    const open = beat(f, 0, 38, 108, 144);
    const appear = beat(f, 6 + p.lag, 36 + p.lag, 108, 139);
    const ink = '#501325';
    const gold = '#efb759';
    const velvet = (l) => 'hsl(' + (349 + p.hue) + ',77%,' + l + '%)';
    paper(c, '#fbe5b6');
    const rays = new Path2D();
    for (let i = 0; i < 30; i++) {
      const a = (i * tau) / 30 + 0.035 * sin(phase);
      rays.moveTo(480, 280);
      rays.lineTo(480 + 655 * cos(a), 280 + 655 * sin(a));
      rays.lineTo(480 + 655 * cos(a + 0.1), 280 + 655 * sin(a + 0.1));
    }
    path(c, rays, bad ? ink : '#f8d698');
    c.save();
    c.translate(480, 253 + 35 * (1 - appear));
    c.rotate(-0.099 - 0.11 * (1 - appear));
    c.scale(0.73 + 0.27 * appear, 0.73 + 0.27 * appear);
    const w = (558 * p.scale) / 100;
    const headline = E.fit(c, 'Encore!', box(-w / 2, -92, w, 190), {
      family: roman,
      tracking: p.tracking / 1000,
      style: 'italic',
      weight: 700,
      max: (225 * p.scale) / 100,
      wrap: false,
      align: 'center',
    });
    for (let k = 13; k >= 0; k--) {
      c.save();
      c.translate(-0.36 * k, k);
      E.draw(c, headline, { fill: k > 9 ? ink : k > 3 ? '#de822e' : k ? '#fff1c5' : velvet(30) });
      c.restore();
    }
    c.restore();
    c.save();
    c.translate(480, 117);
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(sign, 1);
      path(c, 'M18 0 C35 -20 68 10 95 -1 C81 15 52 4 42 2 Q23 -4 18 0', ink);
      path(c, 'M26 5 Q49 15 61 11 Q37 23 26 5', ink);
      c.restore();
    }
    star(c, 0, 0, 23 + 2 * cos(phase * 2), ink);
    c.restore();
    for (const [x, y, r] of [
      [224, 177, 15],
      [260, 145, 8],
      [765, 335, 21],
      [718, 362, 12],
      [212, 382, 8],
    ]) {
      star(c, x, y, r * (1 + 0.26 * sin(phase * 3 + x)), velvet(38));
    }
    label(
      c,
      'A short history of the curtain call',
      box(185, 398, 590, 47),
      30,
      ink,
      { align: 'center', style: 'italic' },
      { progress: beat(f, 28 + p.lag, 50 + p.lag, 100, 120) },
    );
    for (const direction of [-1, 1]) {
      E.rule(c, 480 + direction * 13, 470, 480 + direction * 130, 470, {
        ink: velvet(34),
        weight: 1.5,
        progress: appear,
      });
    }
    star(c, 480, 470, 8, velvet(34));
    for (const sign of [1, -1]) {
      c.save();
      if (sign === -1) {
        c.translate(960, 0);
        c.scale(-1, 1);
      }
      curtain(c, open, sin(phase * 3 + sign * 0.53), velvet, gold);
      path(c, 'M0 0 Q105 190 262 11 Q365 130 483 -6 L483 -20 H0Z', velvet(25), gold, 5);
      path(c, 'M27 -4 Q149 154 262 6 Q376 99 489 -5 Q411 47 262 -5 Q145 85 27 -4', velvet(42));
      path(c, 'M70 0 Q162 100 262 0 Q388 80 462 0', null, velvet(48), 4);
      c.restore();
    }
  }

  globalThis.RezicsStudy = {
    id: 'editorial',
    number: '02',
    name: 'Editorial typography',
    blurb: 'Let a line break, a picture and a pause shape the way a title reads.',
    controls: [
      { id: 'scale', label: 'Type size', min: 76, max: 106, value: 100, step: 2, unit: '%' },
      { id: 'tracking', label: 'Tracking', min: -35, max: 20, value: -20, step: 5, unit: '‰' },
      { id: 'hue', label: 'Accent hue', min: -40, max: 40, value: 0, step: 2, unit: '°' },
      { id: 'lag', label: 'Line delay', min: 0, max: 20, value: 6, step: 1, unit: 'f' },
    ],
    clips: [
      {
        id: 'in-full-bloom',
        title: 'In full bloom',
        frames: 144,
        hero: 69,
        events: [20, 51, 103, 130],
        note: 'The roman line leads, then the italic opens with the poppy. Watch the slanted ascenders settle clear of the line above.',
        fault: 'The italic ascenders cut through the first line.',
        fix: 'Separate the baselines using the measured ink of both lines.',
        paint: poppy,
      },
      {
        id: 'low-tide',
        title: 'Low tide',
        frames: 144,
        hero: 63,
        events: [12, 48, 101, 132],
        note: 'The sun takes the place of a dot. Below the waterline, broken rows of ink let the eye return to the title.',
        fault: 'The mirror image demands as much attention as the title.',
        fix: 'Break the reflection into bands and lose contrast with depth.',
        paint: lowTide,
      },
      {
        id: 'encore',
        title: 'Encore!',
        frames: 144,
        hero: 76,
        events: [18, 40, 102, 130],
        note: 'Follow the curtain ties as the title swings up to take a bow. A pale sunburst gives the slanted type room to read.',
        fault: 'Dark rays cut the word into disconnected pieces.',
        fix: 'Keep the rays close in value to the paper behind the type.',
        paint: encore,
      },
    ],
  };
})();

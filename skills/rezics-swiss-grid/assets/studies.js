// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const S = RezicsSwiss;
  const sans = '"Inter Display", "Helvetica Neue", "Arial", "Liberation Sans", sans-serif';
  const tau = Math.PI * 2;
  const { sin, cos } = Math;
  const smooth = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
  const cue = (f, a, b, c, d) => smooth((f - a) / (b - a)) * smooth((d - f) / (d - c));
  const box = (x, y, w, h) => ({ x, y, w, h });
  function field(c, { x, y, w, h }, ink) {
    c.fillStyle = ink;
    c.fillRect(x, y, w, h);
  }
  function circle(c, x, y, r, ink) {
    c.fillStyle = ink;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function shape(c, points, ink) {
    c.fillStyle = ink;
    c.fill(typeof points === 'string' ? new Path2D(points) : points);
  }
  function type(c, copy, area, options) {
    return S.fit(c, copy, area, { weight: 690, tracking: -0.018, leading: 1.04, family: sans, ...options });
  }
  function facts(c, text, area, size, fill, props = {}) {
    const line = type(c, text, area, { max: size, wrap: false, valign: 'top', ...props });
    S.draw(c, line, { fill });
  }

  function takt(c, f, p, bad) {
    const g = S.grid(960, 540, { columns: 11, rows: 6, margin: 40, gutter: 20, step: 4 });
    const paper = '#f5f3e9',
      ink = '#111113',
      red = 'hsl(' + (9 + p.hue) + ',94%,53%)';
    const phase = (tau * (f - 61)) / 144;
    field(c, box(0, 0, 960, 540), paper);
    const heading = g.cell(0, 0, 5, 3);
    heading.w -= 26;
    const title = type(c, 'takt', heading, {
      weight: 790,
      max: 264,
      tracking: p.tracking / 1000,
      valign: 'top',
      wrap: false,
      step: g.step,
      origin: g.origin,
    });
    const enter = cue(f, 0, 28, 116, 144);
    if (enter >= 1) S.draw(c, title, { fill: ink });
    else
      S.strips(c, heading, { axis: 'y', count: 4, progress: enter, stagger: 0.46, travel: -125 }, (ctx) =>
        S.draw(ctx, title, { fill: ink }),
      );
    const copy = g.cell(0, 3, 5, 2);

    for (const [i, line] of ['Musik für', 'zwei Klaviere'].entries()) {
      const b = box(bad ? [107, 14][i] : copy.x, copy.y + 24 + i * 52, copy.w, 50);
      facts(c, line, b, 52, ink, { step: g.step, origin: g.origin, tracking: p.tracking / 1700 });
    }
    for (const [i, txt] of ['Basel', '17.05', '20 Uhr'].entries()) {
      const b = g.cell([0, 2, 4][i], 5, i === 2 ? 2 : 1, 1);
      b.w = 92;
      if (i === 2) b.x = heading.x + heading.w - b.w;
      if (bad) {
        b.x = [123, 236, 307][i];
        b.y -= [32, 0, 18][i];
      }
      facts(c, txt, b, 24, ink, {
        align: i === 2 ? 'right' : 'left',
        valign: 'bottom',
        step: g.step,
        origin: g.origin,
      });
    }

    const record = g.cell(5, 0, 6, 6);
    const radius = record.h / 2;
    const cx = record.x + record.w - radius,
      cy = record.y + radius;
    circle(c, cx, cy, radius, red);
    // The outer and inner grooves follow the same turn with a small phase offset.
    const spacing = 200 / (p.count - 1);
    const swing = p.offset / 100;
    c.strokeStyle = ink;
    c.lineCap = 'butt';
    c.lineWidth = spacing * 0.54;
    for (let i = 0; i < p.count; i++) {
      const u = i / (p.count - 1);
      const r = 224 - u * 200;
      const theta = phase + u * 3.12 - 1.19 + 0.23 * sin(phase * 2 + u * 3.14);
      const arc = 3.78 + 0.48 * sin(phase * 2 - 0.5 * u);
      const dx = -swing * (1 - u) * (53 + 8 * sin(phase));
      const dy = swing * 18 * (1 - u) * cos(phase);
      c.beginPath();
      c.arc(cx + dx, cy + dy, r, theta, theta + arc);
      c.stroke();
    }
    circle(c, cx, cy, 8, ink);
  }

  function stroke(c, data, ink, width) {
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.stroke(typeof data === 'string' ? new Path2D(data) : data);
  }

  function wheel(c, x, y, angle, front, ink, paper) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    circle(c, 0, 0, 86, ink);
    if (front) {
      circle(c, 0, 0, 70, paper);
      for (let i = 0; i < 3; i++) {
        c.rotate(tau / 3);
        shape(c, 'M-13 3 Q-9 -39 12 -77 L41 -65 Q6 -40 11 2Z', ink);
      }
    } else {
      for (let i = 0; i < 3; i++) {
        c.rotate(tau / 3);
        c.beginPath();
        c.arc(0, 0, 72, -0.68, 0.68);
        c.strokeStyle = paper;
        c.lineWidth = 4;
        c.stroke();
      }
    }
    circle(c, 0, 0, 13, ink);
    circle(c, 0, 0, 8, paper);
    c.restore();
  }

  function cyclist(c, crank, ink, paper) {
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const leg = (angle) => {
      const hip = [540, 111];
      const px = 581 + 40 * cos(angle),
        py = 241 + 40 * sin(angle);
      const dx = px - hip[0],
        dy = py - hip[1];
      const d = Math.hypot(dx, dy);
      const reach = Math.sqrt(96 ** 2 - (d * d) / 4);
      const knee = [hip[0] + dx / 2 + (dy * reach) / d, hip[1] + dy / 2 - (dx * reach) / d];
      const bone = new Path2D();
      bone.moveTo(...hip);
      bone.lineTo(...knee);
      bone.lineTo(px - 5, py - 6);
      bone.lineTo(px + 12, py - 3);
      const thigh = new Path2D();
      thigh.moveTo(...hip);
      thigh.lineTo(...knee);
      stroke(c, bone, paper, 27);
      stroke(c, thigh, paper, 42);
      stroke(c, bone, ink, 17);
      stroke(c, thigh, ink, 32);
      const pedal = new Path2D();
      pedal.moveTo(581, 241);
      pedal.lineTo(px, py);
      stroke(c, pedal, ink, 7);
    };
    leg(crank + Math.PI);
    wheel(c, 459, 236, crank * 3, false, ink, paper);
    wheel(c, 771, 236, crank * 3, true, ink, paper);
    const frame =
      'M459 236 L544 148 L581 241 Z M581 241 L700 149 L544 148 L536 122 M771 236 L688 129 L738 129 Q765 130 754 149';
    stroke(c, frame, paper, 17);
    stroke(c, frame, ink, 9);
    stroke(c, 'M518 126 L556 126', ink, 9);
    circle(c, 581, 241, 26, paper);
    circle(c, 581, 241, 21, ink);
    circle(c, 581, 241, 13, paper);
    leg(crank);
    circle(c, 581, 241, 5, ink);
    const torso = 'M521 116 Q509 97 528 81 Q568 47 637 47 Q670 46 689 68 L665 100 Q614 87 572 117 L558 128Z';
    stroke(c, torso, paper, 7);
    shape(c, torso, ink);
    shape(c, 'M552 65 Q568 75 579 114 L596 105 Q584 70 569 57Z', paper);
    const arm = 'M657 75 L632 119 Q631 126 642 126 L743 126';
    stroke(c, arm, paper, 29);
    stroke(c, arm, ink, 20);
    const head = 'M691 56 Q720 34 744 61 L753 90 L743 90 L738 105 L697 96 L686 81Z';
    shape(c, head, ink);
    const helmet = 'M649 57 Q733 2 767 64 L725 81 Q704 63 649 57Z';
    stroke(c, helmet, paper, 9);
    shape(c, helmet, ink);
    shape(c, 'M687 50 Q716 36 741 52 Q718 46 687 50Z', paper);
    shape(c, 'M718 84 L755 72 L758 79 L730 90Z', paper);
  }

  function velo(c, f, p, bad) {
    const ink = 'hsl(' + (233 + p.hue) + ',87%,38%)';
    const paper = '#ffe53d';
    const g = S.grid(960, 540, { columns: 12, rows: 6, margin: 38, gutter: 16, step: 4 });
    const phase = (tau * (f - 56)) / 120;
    const crank = phase * 3 + 0.48;
    const lead = 27 + 35 * sin(phase);
    field(c, box(0, 0, 960, 540), paper);
    const speed = g.cell(0, 0, 7, 4);
    const pitch = (speed.h - 6) / p.count;
    for (let i = 0; i < p.count; i++) {
      const y = speed.y + i * pitch;
      const v = i / p.count;
      const edge = y < 143 ? 526 - 132 * v : 431 - Math.sqrt(Math.max(0, 94 ** 2 - (y + pitch / 2 - 236) ** 2));
      const x = speed.x + (1 - v) * p.offset * 1.59 + (18 + 14 * cos(phase * 3 + i * 2));
      const thickness = pitch * (0.24 + 0.31 * sin(v * 3.14));
      const d = (f * 8 + i * 97) % 240;
      for (let j = 0; j < 4; j++) {
        const start = x + j * 240 - d;
        const a = Math.max(start, x);
        const w = Math.min(start + 215, edge + lead) - a;
        if (w > 7) field(c, box(a, y, w, thickness), ink);
      }
    }
    c.save();
    c.translate(lead, 0);
    cyclist(c, crank, ink, paper);
    c.restore();

    const heading = g.cell(0, 4, 7, 2);
    const title = type(c, 'Vélo', heading, {
      weight: 850,
      style: 'italic',
      max: 225,
      tracking: p.tracking / 1000,
      wrap: false,
      valign: 'bottom',
    });
    const enter = cue(f, 0, 27, 100, 120);
    if (enter >= 1 && !bad) S.draw(c, title, { fill: ink });
    else
      S.strips(c, heading, { axis: 'x', count: 7, stagger: 0.45, progress: enter, travel: 90 }, (ctx, i) => {
        S.draw(ctx, title, { fill: ink, dx: bad ? 33 * sin(2 * i + phase) : 0 });
      });
    const details = { max: 39, wrap: false, valign: 'bottom', step: g.step, origin: g.origin, leading: 1 };
    for (const [text, area] of [
      ['Poursuite\nsur piste', g.cell(7, 4, 3, 2)],
      ['02.06\nGenève', g.cell(10, 4, 2, 2)],
    ]) {
      const lines = type(c, text, area, details);
      S.draw(c, lines, { fill: ink, dy: g.snap(494) - lines.lines[1].y });
    }
  }

  function eye(c, b, phase, index, p, ink, white, violet) {
    const u = phase - index * 1.09;
    const open = 0.12 + 0.88 * smooth(0.5 + 0.65 * cos(u));
    const r = b.h * 0.56;
    const width = b.w / 2;
    const height = b.h * 0.5 * open;
    const look = (p.offset / 100) * b.w * 0.34 * sin(u);
    c.save();
    c.translate(b.x + width, b.y + b.h / 2);
    const lid = new Path2D();
    lid.moveTo(-width, 0);
    lid.quadraticCurveTo(0, -height * 2, width, 0);
    lid.quadraticCurveTo(0, height * 2, -width, 0);
    shape(c, lid, white);
    c.clip(lid);
    c.translate(look, 0);
    circle(c, 0, 0, r, ink);
    circle(c, 0, 0, r - 6, violet);
    c.rotate(phase + index * 0.39);
    const iris = new Path2D();
    const blades = p.count * 2;
    for (let j = 0; j < blades; j++) {
      const a = (j * tau) / blades;
      iris.moveTo(0, 0);
      iris.arc(0, 0, r - 9, a, a + (tau / blades) * 0.46);
    }
    shape(c, iris, ink);
    circle(c, 0, 0, r * 0.65, violet);
    circle(c, 0, 0, r * (0.37 + open * 0.17), ink);
    c.rotate(-phase - index * 0.39);
    circle(c, -r * 0.21, -r * 0.25, r * 0.105, white);
    c.restore();
  }

  function kino(c, f, p, bad) {
    const ink = '#121116',
      white = '#eaffe9';
    const violet = 'hsl(' + (258 + p.hue) + ',98%,75%)';
    const phase = ((f - 66) * tau) / 144 + 1.21;
    const g = S.grid(960, 540, { margin: 38, columns: 12, rows: 6, gutter: 18, gap: 14, step: 4 });
    field(c, box(0, 0, 960, 540), ink);
    for (let i = 0; i < 3; i++) {
      const cell = g.cell(0, i * 2, 6, 2);
      const appear = cue(f, 3 + i * 4, 21 + i * 4, 120 - i * 4, 140 - i * 4);
      if (appear === 1) eye(c, cell, phase, i, p, ink, white, violet);
      else
        S.strips(c, cell, { count: 5, stagger: 0.56, axis: 'y', progress: appear, alternate: true }, (ctx) =>
          eye(ctx, cell, phase, i, p, ink, white, violet),
        );
    }
    const fieldType = g.cell(6, 0, 6, 4);
    const title = type(c, bad ? 'nachtkino' : 'nacht\nkino', fieldType, {
      weight: 810,
      max: 182,
      wrap: false,
      leading: 0.89,
      tracking: p.tracking / 1000 - 0.02,
      valign: 'top',
    });
    if (bad) {
      c.save();
      c.translate(fieldType.x, fieldType.y);
      c.scale(1, 3.3);
      S.draw(c, title, { dx: -fieldType.x, dy: -fieldType.y, fill: violet });
      c.restore();
    } else S.draw(c, title, { fill: violet });
    for (const [text, area] of [
      ['Freitag\n21. Juni', g.cell(6, 4, 3, 2)],
      ['Luzern\n22 Uhr', g.cell(9, 4, 3, 2)],
    ]) {
      facts(c, text, area, 40, white, { valign: 'bottom', step: g.step, origin: g.origin, leading: 1 });
    }
  }

  globalThis.RezicsStudy = {
    id: 'swiss',
    number: '05',
    name: 'Swiss grid',
    blurb: 'Hold the facts on a grid while a single graphic sets the pace.',
    controls: [
      { id: 'count', label: 'Repeats', min: 6, max: 22, value: 16, step: 1, unit: '' },
      { id: 'offset', label: 'Displacement', min: 0, max: 100, value: 63, step: 1, unit: '%' },
      { id: 'tracking', label: 'Tracking', min: -40, max: 30, value: 0, step: 5, unit: '‰' },
      { id: 'hue', label: 'Signal hue', min: -30, max: 30, value: 0, step: 2, unit: '°' },
    ],
    clips: [
      {
        id: 'takt',
        title: 'Takt',
        frames: 144,
        hero: 61,
        events: [18, 37, 72, 114],
        note: 'The grooves turn at a steady pace. Read down the shared left edge from title to programme to city while the record spins.',
        fault: 'Wandering margins scatter the programme and date.',
        fix: 'Start the three levels on one edge and lock the details to one baseline.',
        paint: takt,
      },
      {
        id: 'velo',
        title: 'Vélo',
        frames: 120,
        hero: 56,
        events: [16, 27, 65, 103],
        note: 'A track cyclist pedals against a moving field of stripes. The title accelerates into place, then holds clear of the race.',
        fault: 'The motion strips keep slicing the title during the hold.',
        fix: 'Resolve the moving strips to one undistorted word before the hold.',
        paint: velo,
      },
      {
        id: 'nachtkino',
        title: 'Nachtkino',
        frames: 144,
        hero: 66,
        events: [14, 42, 87, 125],
        note: 'Three film frames catch successive instants of a blink. Opposite them, a long German compound resolves into two short lines.',
        fault: 'Squeezing the full title onto one line distorts the letters.',
        fix: 'Break at the join between words and preserve the original letter shapes.',
        paint: kino,
      },
    ],
  };
})();

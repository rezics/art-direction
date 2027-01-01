// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const { view, rect, ring, shade } = globalThis.RezicsAxonometric;
  const { sin, cos, PI, min, max, abs, hypot, sqrt } = Math;
  const tau = 2 * PI,
    rad = PI / 180;
  const camera = { heading: 69, tilt: 20, origin: [479, 410], unit: 1, light: 0.76 };
  const cream = '#fff4d4',
    ink = '#183844',
    iron = '#365666';
  const board = 42,
    sea = rect(0, 0, 707, 240, 35, 9);
  const saturate = (a) => min(1, max(0, a));
  function smooth(a, b, x) {
    const t = saturate((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  }
  const lerp = (x, y, t) => x + (y - x) * t;
  const mix = (a, b, s) => a.map((v, i) => lerp(v, b[i], s));
  const add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]);
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const seq = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n, i));
  const arc = (p, c, q, steps = 15) => seq(steps, (t) => mix(mix(p, c, t), mix(c, q, t), t));
  function colors(g, stops) {
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    return g;
  }
  function linear(ctx, x, y, w, h, ...c) {
    return colors(ctx.createLinearGradient(x, y, x + w, y + h), c);
  }
  function blend(a, b, t) {
    const value = (i) =>
      Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), saturate(t)));
    return 'rgb(' + value(1) + ',' + value(3) + ',' + value(5) + ')';
  }
  function water(ctx, v, t, f) {
    const bg = ctx.createRadialGradient(365, 235, 48, 490, 270, 652);
    ctx.fillStyle = colors(bg, ['#fff6db', '#e6efda', '#acd8d4', '#75b3ba']);
    ctx.fillRect(0, 0, 960, 540);
    const underside = sea.map(([x, y]) => v.project([x, y, -31]));
    ctx.save();
    const sh = new Path2D();
    underside.forEach(([x, y]) => sh.lineTo(x + 13, y + 8));
    sh.closePath();
    ctx.fillStyle = 'rgba(30,74,73,.35)';
    ctx.shadowBlur = 15 * ctx.getTransform().a;
    ctx.shadowColor = '#1d5353';
    ctx.fill(sh);
    ctx.restore();

    v.prism(rect(0, 0, 695, 232, 34), -34, -28, '#134356');
    v.prism(sea, -29, -25, '#d0ac69');
    v.prism(sea, -25, -3, '#157689');
    v.prism(sea, -4, 0, '#37afaf', linear(ctx, 380, 350, 62, 128, '#228d98', '#42bbba', '#8dded1'));
    // Caustic slivers follow the two exposed sides of the cutaway.
    for (let i = 0; i < 31; i++) {
      const y = -120,
        x = -295 + i * 20;
      const z = -10 + 4 * sin(i * 15 + t) + 3 * sin(i * 3.2 - 2 * t);
      v.line(
        [
          [x, y, z],
          [x + 8 + 6 * sin(i * 7), y, z],
        ],
        1.6,
        '#83e0ce63',
      );
      if (i % 2)
        v.line(
          [
            [x + 5, y, z - 5],
            [x + 9, y, z - 5],
          ],
          1.3,
          '#07354c54',
        );
    }
    for (let i = 0; i < 12; i++) {
      const y = -85 + 14 * i,
        z = -10 + 3 * sin(i * 3 + t);
      v.line(
        [
          [-353.5, y, z],
          [-353.5, y + 5 + 3 * cos(i * 8), z],
        ],
        1.4,
        '#70cabb68',
      );
    }
    ctx.save();
    ctx.beginPath();
    sea.forEach((p) => ctx.lineTo(...v.project([...p, 0])));
    ctx.clip();
    v.contact(rect(39, 6, 638, 140, 6), 0, [4, 0], 0.46);
    for (let j = 0; j < 11; j++) {
      const y = -115 + j * 22;
      for (let i = 0; i < 16; i++) {
        const x = -349 + 47 * i + 21 * sin(27 * j + i) + 9 * sin(2 * t + i * 9 + j * 2);
        if (x > -287 && y > -43) continue;
        const len = 17 + 13 * sin(2.4 * i + j * 13 + t) + 7 * f;
        const p = seq(10, (a) => [x + a * len, y + 5 * sin(a * 4 + j * 12 + i * 5 + t * 3), 0.2]);
        v.line(p, 5 + cos(i * 7) * 3, '#02597535');
        if ((j + i) % 3) v.line(p.slice(0, 6), 2.8, '#a1f5deaf');
        if ((i + 2 * j) % 4 == 1) v.line(p.slice(1, 4), 2.3, '#ffffec');
      }
    }
    for (let j = 0; j < 3; j++) {
      const p = seq(200, (a) => [
        -297 + a * 640,
        -58 - j * 10 + 4 * sin(a * 52 + j - t * 4) + 5 * sin(119 * a + 0.5 * j + t * 3),
        0,
      ]);
      v.line(p, 3, '#2889927d');
      for (let i = 0; i < 16; i++) {
        if ((i + j) % 3 === 0) continue;
        const n = 2 + i * 13;
        v.line(
          p.slice(n, n + 6).map((q) => add(q, [2 * sin(t * 2 + i + j), 0, 0])),
          1.8,
          '#dcfff0bb',
        );
      }
    }
    ctx.restore();
  }

  function piling(v, x, y, top, r, t, dry = false) {
    const p = (k = 1) => ring(x, y, k * r, k * r, 28);
    if (!dry) {
      for (let i = 0; i < 3; i++) {
        const radius = 1.15 + i * 0.44 + 0.09 * sin(t * 3 + i * 1.1 + x);
        v.floor(p(radius), 0, ['#168697', '#7ed7c7', '#19738899'][2 - i], 0);
      }
      v.floor(p(1.49), 0.1, '#d8ffea');
      v.floor(p(1.29), 0.2, '#378d90');
    }
    v.contact(p(), 0.1, [4, -4], 0.51);
    v.prism(p(), -0.2, top, '#ab6e42', '#eabe7b');
    v.prism(p(1.02), 0, 9, dry ? '#43535a' : '#285a56', null);
    for (let i = 0; i < 7; i++) {
      const a = (i * 23 + 199) * rad;
      const u = x + cos(a) * r,
        b = y + sin(a) * r;
      v.line(
        [
          [u, b, 11 + (i % 3) * 5],
          [u, b, top - 12 - (i % 4) * 2],
        ],
        1.25,
        i % 2 ? '#704632' : '#c1834b',
      );
    }
    v.prism(p(1.08), top - 12, top - 3, iron, null);
    v.prism(p(1.086), top - 6, top - 4, '#8da7a2', null);
    for (const a of [3.68, 4.82]) {
      v.ball([x + r * 1.08 * cos(a), y + r * 1.08 * sin(a), top - 8], 1.6, '#a8c9bd');
    }
    v.prism(p(1.015), top - 2, top, '#f2c984');
    for (let i = 0; i < 3; i++) {
      const a = 0.24 + i * 0.24;
      v.line(
        ring(x - 2, y - 1, a * r, a * r)
          .slice(i, 30)
          .map((q) => [...q, top + 0.1]),
        0.93,
        '#a061326d',
      );
    }
  }
  function binding(v, x, y, z, r, n = 4) {
    for (let j = 0; j < n; j++) {
      const p = seq(35, (a) => [
        x + r * cos(a * tau),
        y + r * sin(a * tau),
        z + j * 3.35 + 0.64 * sin(tau * a + j * 0.5),
      ]);
      v.line(p, 4.45, '#936235');
      v.line(p, 3.53, '#f2cc83');
      v.line(
        p.slice(15, 29).map((q) => add(q, [0, 0, 0.86])),
        1,
        '#fff5cc',
      );
      for (let i = 17; i < 30; i += 2) v.line([p[i], add(mix(p[i], p[i + 1], 0.5), [0, 0, -1.4])], 1, '#9c623d97');
    }
  }
  function pier(ctx, v, t, a, m) {
    const edge = -51;
    const timber = (x, y, z, w, d, h, c) => v.box(x, y, z, w, d, h, c, 0.75);
    // Pairs of joists seat in the posts. Plank ends overhang the outermost rail.
    for (const x of [-249, -60, 137, 306]) piling(v, x, 74, 42, 13, t);
    for (const y of [75, -34]) {
      timber(27, y, 17, 619, 16, 16, '#8a583e');
      timber(27, y, 19, 620, 16.5, 2.3, '#b17745');
    }
    for (let i = 0; i < 13; i++) timber(-273 + i * 50, 18, 28, 13, 130, 6, '#c28a54');
    for (const x of [-260, -45, 147, 306]) piling(v, x, -32, 36, 15, t);
    const woods = ['#efc887', '#f8d8a2', '#edba74', '#edc280', '#f9d896', '#f6ca8d', '#e8bc7c'];
    for (let i = 24; i >= 0; i--) {
      const x = -273 + 25 * i,
        y = edge + 69 + 1.29 * cos(435 * i);
      const color = woods[(3 * i + 6) % 7];
      v.box(x, y, 34, 24.38, 138, 8, '#bd8053', 0.95, color);
      for (let k = 1; k < 6; k++) {
        const u = x - 12 + 4 * k + 1.8 * sin(i * 133 + k);
        const a = y - 41 + 16 * cos(k * 5 + i) + 17 * cos(11 * k + i);
        const len = 38 + 26 * sin(i + k * 12);
        const grain = seq(7, (l) => [u + 0.75 * sin(k + l * 8 + i), a + len * l, board + 0.05]);
        if (k == 1 || k == 3) v.line(grain, 1.3, '#fff9d484');
        else v.line(grain, 0.75, '#9657385a');
      }
      if (i % 4 === 0) {
        const u = x + 5 * sin(i * 14),
          b = y + 29 * cos(i * 126);
        v.floor(ring(u, b, 2.7, 7), board, '#aa633d76', 0);
        v.floor(ring(u, b, 1.6, 4.9), board, '#8b4d373f', 0);
      }
      for (const h of [-54, 56])
        for (const u of [-6, 6]) {
          v.floor(ring(x + u, y + h, 1.27, 1.6, 10), board, '#8f6245', 0);
          v.floor(ring(x + u + 0.4, y + h - 0.2, 0.82, 0.88, 10), board, '#dbba8f', 0);
        }
      v.line(
        [
          [x - 10, y - 68.6, board],
          [x + 10, y - 68.6, board],
        ],
        1.18,
        '#fff0c0',
      );
      v.line(
        [
          [x - 11.5, y - 61, board],
          [x - 11.5, y + 62, board],
        ],
        0.93,
        '#fff0ba',
      );
    }
    shadeDeck(ctx, v, a, m);
    const posts = [
      [-265, 71, 121, 19],
      [-65, 75, 101, 13],
      [176, 75, 101, 13],
      [301, 75, 118, 17],
    ];
    for (let i = 0; i < posts.length - 1; i++) {
      const [a, y, h] = posts[i],
        [b, u, k] = posts[i + 1];
      const pts = seq(46, (t) => [
        lerp(a, b, t),
        lerp(y, u, t) - 5 * sin(t * PI),
        lerp(h, k, t) - 21 - 32 * t * (1 - t) * 4,
      ]);
      v.line(pts, 5.7, '#825b3f');
      v.line(pts, 4.55, '#ddb473');
      v.line(
        pts.map((p) => add(p, [0, 0, 1.4])),
        1.15,
        '#fff0ba',
      );
      for (let j = 1; j < 46; j += 2)
        v.line([add(pts[j], [0, 0, 1.2]), add(pts[j], [-1.5, 0, -1.8])], 1.12, '#8755328d');
    }
    for (const [x, y, z, r] of posts) {
      v.contact(ring(x, y, r * 1.16, r * 1.1), 42, [6, -8], 0.49);
      const top = v.child([x, y, board]);
      piling(top, 0, 0, z - board, r, t, true);
      binding(v, x, y, z - 28, r + 0.65);
    }
  }
  // The second hand travels from the brim to the shaft before the sailor pulls.
  function act(frame, t, gust) {
    function ease(...keys) {
      for (let i = 2; i < keys.length; i += 2)
        if (frame < keys[i]) return lerp(keys[i - 1], keys[i + 1], smooth(keys[i - 2], keys[i], frame));
      return keys.at(-1);
    }
    const snap = ease(
      0,
      0,
      35,
      0.02,
      40,
      0.1,
      44,
      0.44,
      49,
      1.07,
      54,
      0.98,
      61,
      1,
      79,
      1,
      85,
      0.925,
      88,
      0.755,
      94,
      -0.1,
      100,
      0.05,
      109,
      0,
    );
    const yank = ease(0, 0, 63, 0, 72, 1, 95, 1, 101, 1, 114, 0);
    const reach = ease(0, 0, 24, 0, 38, 1, 57, 1, 72, 0);
    const effort = ease(0, 0, 20, 0, 37, 0.8, 43, 0.9, 51, 0.2, 63, 0.56, 73, 0.6, 82, 1, 91, 0, 98, 0.15, 110, 0);
    const breath = 1.6 * sin(3 * t + 0.4);
    const crouch = ease(0, 0, 24, 0, 39, 7, 44, 8, 51, 24, 56, 16, 62, 19, 77, 21, 84, 26, 93, 7, 100, 13, 113, 0);
    const lean = ease(
      0,
      0,
      19,
      0,
      35,
      -12,
      42,
      -15,
      50,
      19,
      57,
      9,
      61,
      12,
      70,
      4,
      82,
      -13,
      91,
      22,
      101,
      4,
      114,
      0,
    );
    const hand = [
      ease(0, -76, 22, -76, 38, -91, 43, -89, 50, -44, 57, -63, 68, -59, 82, -93, 93, -59, 101, -72, 116, -76) +
        1.15 * sin(3 * t),
      -17,
      ease(
        0,
        142,
        23,
        142,
        38,
        133,
        44,
        116,
        50,
        88,
        56,
        90,
        64,
        88,
        79,
        84,
        85,
        80,
        94,
        132,
        102,
        121,
        118,
        142,
      ) + breath,
    ];
    const theta =
      rad *
      (ease(
        0,
        28,
        18,
        27,
        35,
        15,
        42,
        21,
        48,
        55,
        55,
        51,
        61,
        50,
        69,
        50,
        82,
        51,
        87,
        51,
        90,
        48,
        96,
        15,
        102,
        30,
        110,
        23,
        122,
        28,
      ) +
        sin(t * 3) +
        gust * 1.35 * sin(t * 12));
    const yaw = rad * ease(0, 9, 42, 8, 47, 27, 58, 24, 68, 24, 79, 23, 86, 27, 91, 7, 101, 11, 113, 9);
    const A = [-sin(theta) * cos(yaw), -sin(theta) * sin(yaw), cos(theta)];
    const X = [cos(theta) * cos(yaw), cos(theta) * sin(yaw), sin(theta)];
    const Y = [-sin(yaw), cos(yaw), 0];
    const lift = ease(0, 0, 44, 0, 49, 1, 59, 0, 89, 0, 95, 0.75, 101, 0);
    const look = ease(
      0,
      0,
      22,
      0,
      32,
      -0.3,
      43,
      -0.45,
      52,
      0.98,
      63,
      0.7,
      75,
      0.5,
      82,
      -0.18,
      88,
      0.24,
      95,
      0.92,
      105,
      0.45,
      126,
      0,
    );
    const blink = ease(
      0,
      0,
      8,
      0,
      10,
      1,
      12,
      0,
      29,
      0,
      35,
      1,
      43,
      1,
      48,
      0,
      75,
      0,
      80,
      1,
      92,
      1,
      97,
      0,
      107,
      0,
      109,
      1,
      112,
      0,
    );
    const gasp = ease(0, 0, 42, 0, 49, 1, 55, 0.78, 64, 0.9, 72, 0.14, 78, 0, 90, 0, 96, 0.68, 108, 0);
    return {
      t,
      frame,
      gust,
      hand,
      theta,
      lean,
      look,
      crouch,
      lift,
      breath,
      blink,
      gasp,
      X,
      Y,
      A,
      effort,
      reach,
      yank,
      snap,
    };
  }

  function ferrule(v, o, a, l, r, c) {
    const p = add(o, a, l),
      q = add(o, a, l - 6);
    v.line([p, q], r * 2, ink, 'butt');
    v.line([p, q], r * 1.75, c, 'butt');
    v.line([add(p, [-1.8, -2, 0]), add(q, [-1.8, -2, 0])], 1.4, '#ffeab3', 'butt');
  }
  function cane(v, m) {
    const { A, X, Y, hand } = m;
    const p = (z) => add(hand, A, z);
    v.line([p(-1), p(201)], 5, ink);
    v.line([add(p(2), X, -0.65), add(p(201), X, -0.65)], 1.7, '#accaaf');
    const base = p(-19);
    const hook = seq(27, (u) => add(add(base, X, 12 * (cos(u * PI * 1.1) - 1)), A, -12 * sin(u * PI * 1.1)));
    hook.unshift(p(17));
    v.line(hook, 9, '#5d3640');
    v.line(hook, 6.55, '#ad5931');
    v.line(
      hook.map((a) => add(add(a, Y, -2), X, -1)),
      1.7,
      '#ffb158',
    );
    ferrule(v, hand, A, 19, 5.5, '#dba74b');
    v.ball(hook.at(-1), 4.7, '#e7af57');
  }
  // The canopy uses constant-length circular ribs. Their signed curvature crosses
  // zero with a slight delay from windward to leeward. Both sides share each seam.
  function canopy(ctx, v, m) {
    const { A, X, Y, hand, snap, gust, t } = m;
    const ctr = add(hand, A, 188);
    const count = 10,
      divisions = 10;
    const tilt = camera.tilt * rad,
      viewer = [0, -cos(tilt), sin(tilt)];
    const wind = sin(PI * saturate(snap));
    const roll = 0.17 + 0.085 * sin(3 * t) + gust * 0.16 * sin(8 * t);
    const bend = 1.04 - 2.23 * snap;
    const ribs = [];
    const makeRib = (q, s, k) => {
      const a = 168;
      const r = abs(k) < 0.0003 ? a * s : (a * sin(s * k)) / k;
      const z = abs(k) < 0.0003 ? 0 : (a * (cos(s * k) - 1)) / k;
      return add(add(add(ctr, X, r * cos(q)), Y, r * sin(q)), A, z);
    };
    for (let i = 0; i < count; i++) {
      const q = (tau * i) / count + roll;
      const k =
        bend + wind * 0.49 * cos(q) + gust * (0.052 * sin(13 * t + 1.5 * cos(q)) + 0.052 * cos(17 * t + 3 * q));
      ribs.push({
        k,
        q,
        dot: dot(
          add(
            X.map((x) => x * cos(q)),
            Y,
            sin(q),
          ),
          viewer,
        ),
        p: (s) => makeRib(q, s, k),
      });
    }
    // The runner slides along the shaft. Equal-length stretchers remain
    // seated in their rib sockets as the canopy passes through the flat pose.
    const arm = 111,
      ribLength = 168;
    const k = bend;
    const radius = abs(k) < 0.0003 ? ribLength * 0.56 : (ribLength * sin(k * 0.56)) / k;
    const height = abs(k) < 0.0003 ? 0 : (ribLength * (cos(k * 0.56) - 1)) / k;
    const offset = sqrt(arm * arm - radius * radius) - height;
    const strut = add(ctr, A, -offset);
    for (let i = 0; i < count; i++) {
      const rib = ribs[i];
      const k = rib.k;
      const c = (arm * arm - offset * offset) / (2 * ribLength * (ribLength - k * offset));
      const socket = abs(k) < 0.0003 ? sqrt(2 * c) : Math.acos(max(-1, min(1, 1 - c * k * k))) / abs(k);
      const pin = rib.p(socket);
      v.line([strut, pin], 2.3, '#463942');
      v.line([strut, pin], 0.82, '#ebbf89');
      v.ball(pin, 2.45, '#e29a53');
    }
    v.line([add(strut, A, 7), add(strut, A, -7)], 8.2, ink);
    ferrule(v, strut, A, 7, 6, '#e6ac51');
    ferrule(v, strut, A, -4, 4, '#bb713e');

    const scraps = [];
    const dots = [];
    for (let j = 0; j < count; j++) {
      const b0 = ribs[j],
        b1 = ribs[(j + 1) % count];
      const q = b0.q + PI / count;
      const az = add(
        X.map((a) => a * cos(q)),
        Y,
        sin(q),
      );
      const dep = dot(az, viewer),
        per = dot(A, viewer);
      const shift = 0.5 * (b0.k + b1.k);
      const point = (s, l) => {
        const hem = s ** 7,
          billow = 4 * l * (1 - l);
        let r = mix(b0.p(s), b1.p(s), l);
        r = add(r, az, (6 * s - 10 * hem) * billow);
        r = add(r, A, Math.tanh(3 * bend) * (5 * hem + 4 * sin(s * PI)) * billow);
        return r;
      };
      const rim0 = seq(divisions, (l) => point(1, l));
      const rim1 = seq(divisions, (l) => point(0.958, l));
      // Each projected gore has at most one change of facing along its
      // central rib. Divide it at the silhouette before ordering the faces.
      const breaks = [0, 1];
      if (per * cos(shift) + dep * sin(shift) < 0) {
        breaks.splice(1, 0, Math.atan2(per, abs(dep)) / abs(shift));
      }
      for (let i = 1; i < breaks.length; i++) {
        const a = breaks[i - 1],
          b = breaks[i],
          s = (a + b) / 2;
        const back = i === 2;
        const outer = back === shift < 0;
        const inner = snap > 0.5 ? !outer : back;
        const light = (u) => {
          const angle = lerp(a, b, u) * shift;
          const norm = add(
            A.map((x) => x * cos(angle)),
            az,
            sin(angle),
          );
          const sun = dot(norm, [-0.67, -0.51, 0.54]) * (back ? -1 : 1);
          const seam = j % 2 === 1 ? 0.055 : -0.055;
          return saturate(0.45 + 0.54 * sun + seam);
        };
        const base = inner ? '#801633' : '#a60d2c';
        const highlight = inner ? '#ff5038' : '#ff6242';
        const near = point(a, 0.5),
          far = point(b, 0.5);
        const [x, y] = v.project(near),
          [x2, y2] = v.project(far);
        const color = linear(
          ctx,
          x,
          y,
          x2 - x,
          y2 - y,
          ...seq(5, (u) => blend(base, highlight, light(u) - 0.22 * (1 - u) ** 2)),
        );
        const [u, w] = v.project(point(s, 0.04)),
          [r, k] = v.project(point(s, 0.97));
        const silk = linear(ctx, u, w, r - u, k - w, '#73052032', '#800f210a', '#ff5c391e', '#ffbd6740');
        const seamA = seq(22, (u) => b0.p(lerp(a, b, u)));
        const seamB = seq(22, (u) => b1.p(lerp(a, b, u)));
        const top = seq(divisions, (l) => point(a, l));
        const bottom = seq(divisions, (l) => point(b, l));
        const poly = top.concat(seamB, bottom.slice().reverse(), seamA.slice().reverse());
        const glint = seq(16, (u) => point(lerp(a, b, u), 0.985 - 0.065 * sin(u * PI))).concat(
          seamB.slice().reverse(),
        );
        const shadow = seq(16, (u) => point(lerp(a, b, u), 0.036 + 0.085 * sin(u * PI))).concat(
          seamA.slice().reverse(),
        );
        const priority = v.depth(point(s, 0.5));
        const hem = b === 1 ? [rim0, rim1] : null;
        scraps.push({ poly, glint, shadow, silk, color, priority, outer, inner, seamA, seamB, hem });
      }
      const tip = b0.p(1);
      dots.push({ priority: v.depth(tip), outer: per * cos(b0.k) + b0.dot * sin(b0.k) < 0 === b0.k < 0, tip });
    }
    for (const s of scraps
      .concat(dots)
      .sort((a, b) => Number(a.outer) - Number(b.outer) || a.priority - b.priority)) {
      if (s.tip) {
        v.ball(s.tip, 3.65, '#7a2831');
        v.ball(add(s.tip, [-0.5, -0.5, 0.5]), 2.75, '#ffc35a');
        continue;
      }
      v.face(s.poly, s.color, 0.9);
      v.face(s.poly, s.silk, 0);
      v.face(s.glint, '#ffbe7647', 0);
      v.face(s.shadow, '#77041921', 0);
      for (const a of [s.seamA, s.seamB]) {
        v.line(a, s.inner ? 2.2 : 1.28, s.inner ? '#671f36' : '#b92334');
        if (!s.inner)
          v.line(
            a.map((p) => add(p, [-0.63, 0, 0.42])),
            0.77,
            '#ff9465',
          );
      }
      if (s.hem) {
        const [r, q] = s.hem;
        v.line(r, 2.3, '#b01c34');
        v.line(q, 1.4, '#ffcf8d');
        v.line(r, 1.15, '#ffba72');
      }
    }
    if (snap < 0.51) {
      v.ball(ctr, [9, 8, 5], '#a61731');
      v.line([ctr, add(ctr, A, 14)], 6.8, ink);
      ferrule(v, ctr, A, 6, 5.25, '#e49840');
      v.ball(add(ctr, A, 14), 4.1, '#ffcc6b');
    }
  }
  // A tapered sleeve is the projected convex hull of two round joints. Match
  // each cuff's section to the forearm instead of rotating it in screen space.
  function sleeve(ctx, v, p, q, r, s, stops) {
    const [x, y] = v.project(p),
      [u, w] = v.project(q);
    const h = hypot(u - x, w - y) || 0.001;
    const nx = -(w - y) / h,
      ny = (u - x) / h;
    const d = smooth(-0.27, 0.27, nx * 0.6 + ny * 0.8);
    const mixture = stops.map((c, i) => blend(stops[stops.length - 1 - i], c, d));
    const g = linear(ctx, x - nx * r, y - ny * r, nx * 2 * r, ny * 2 * r, ...mixture);
    const a = Math.atan2(ny, nx);
    ctx.beginPath();
    ctx.arc(x, y, r, a, a + PI);
    ctx.arc(u, w, s, a + PI, a + tau);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    return (t, width, c, k = 0) => {
      const x0 = lerp(x, u, t),
        y0 = lerp(y, w, t);
      const r0 = lerp(r, s, t) + k;
      const px = (u - x) / h,
        py = (w - y) / h;
      ctx.beginPath();
      ctx.moveTo(x0 + nx * r0, y0 + ny * r0);
      ctx.quadraticCurveTo(x0 + px * 5, y0 + py * 5, x0 - nx * r0, y0 - ny * r0);
      ctx.lineWidth = width;
      ctx.strokeStyle = c;
      ctx.stroke();
    };
  }
  const saffron = ['#fff296', '#ffcb35', '#ee8f16', '#9e4719'];
  const denim = ['#38727c', '#224c5d', '#132e42', '#0c2533'];
  function boots(ctx, v, m) {
    const { lean, lift, crouch } = m;
    for (const [i, x, y] of [
      [-1, -24, 4],
      [1, 27, -7],
    ]) {
      const step = lift * (i === -1 ? 1 : 0);
      const foot = v.child([x - 6 * step, y, 8 * step], i === 1 ? 9 : 12);
      const hip = [i * 15 + 0.4 * lean, 0, 69 - crouch * 0.38];
      const knee = [x - 6 - 0.34 * crouch, 0.5 * y, 44 - 0.16 * crouch + 5 * step];
      const ankle = [x - 3 * step, y, 24 + 6 * step];
      v.contact(ring(x - 5, y, 23, 14), 0, [1, -3], 0.82 - step * 0.39);
      sleeve(ctx, v, hip, knee, 12, 11, denim);
      sleeve(ctx, v, knee, ankle, 10.5, 10, denim);
      foot.box(-5, 0, 0, 39, 24, 4.2, '#10242d', 6);
      foot.box(-5, 0, 3.5, 38.5, 24, 3.7, '#a66a32', 6);
      foot.ball([-6, 0, 8.9], [18.7, 12, 8.5], '#155565');
      foot.loft(ring(0, 0, 10.5, 11.3), ring(0, 0, 12, 12), 7.5, 27, '#185465', null);
      foot.prism(ring(0, 0, 13, 12.8), 24, 29, '#103947', null);
      foot.prism(ring(0, 0, 12.1, 12), 21.8, 23.5, '#f6c358', null);
      foot.line(
        [
          [-8, -8.25, 13],
          [-8.6, -9, 20],
        ],
        1.78,
        '#539ca2',
      );
      foot.line(
        [
          [-19, -5, 14],
          [-16, -7, 15],
        ],
        2,
        '#74b7b9',
      );
      foot.panel([0.5, -12, 17], 6, 7.5, '#bb7834', 1.3);
      foot.ball([0.5, -12.5, 17.7], 1.3, '#ffed95');
    }
  }
  function scarf(v, m) {
    const { lean, crouch, breath, t, gust } = m;
    const z = 133 - crouch + breath;
    // Two wool tails lag behind the gust. Knit stripes bend across the same ribbon.
    for (const j of [1, 0]) {
      const length = 102 - j * 29;
      const p = (u, h) => {
        const tension = 0.41 + 0.59 * gust;
        const z0 =
          z +
          5 * j +
          length * u * (tension - 0.89) +
          7 * sin(3 * t - 7 * u + 1.8 * j) * u +
          gust * 10 * sin(10 * t - 7 * u + j) * u;
        return [
          lean + 24 + length * u * (0.41 + 0.59 * tension) + 6 * u * j,
          2 + u * 22 + 8 * j + 2 * sin(10 * u),
          z0 + h * (15 + 1.5 * sin(9 * u)),
        ];
      };
      for (let i = 0; i < 36; i++) {
        const a = i / 36,
          b = (i + 1) / 36;
        const color = i % 9 < 3 ? '#fff0c5' : '#177b88';
        const d = 0.78 + 0.18 * sin(a * 10 - 3 * t + j) + 0.14 * cos(a * 7 + t * 10) * gust;
        v.face([p(a, -0.57), p(b, -0.57), p(b, 0.53), p(a, 0.53)], shade(color, d), 0.64);
        v.line([p(a, 0.51), p(b, 0.51)], 1.7, shade(color, d + 0.2));
      }
      for (let i = 0; i < 6; i++) {
        const h = (i - 2.5) * 0.182;
        v.line([p(1, h), p(1.045 + 0.016 * sin(i * 6 + t), h - 0.08)], 2.5, cream);
      }
    }
  }
  function coat(ctx, v, m) {
    const { lean, breath, crouch, gust } = m;
    const lower = 57 - crouch * 0.5;
    const upper = 126 + breath - crouch;
    const hem = lean * 0.45 + gust * 6;
    const layer = (w, b, x) => ring(x, 0, w, b, 48);
    const waist = layer(39, 28, hem);
    const mid = layer(31, 24, lean);
    v.loft(layer(38, 27, hem + 0.5), waist, lower - 6, lower, '#c87c24');
    const [cx, cy] = v.project([hem, 0, lower]);
    const [tx, ty] = v.project([lean, 0, upper - 17]);
    const g = linear(
      ctx,
      cx - 39,
      cy,
      78,
      (78 * (cx - tx)) / (ty - cy),
      '#ffeb85',
      '#ffc032',
      '#e58c1a',
      '#ab5017',
    );
    v.face(
      waist
        .slice(24)
        .map((p) => [...p, lower])
        .concat(
          [
            [...waist[0], lower],
            [...mid[0], upper - 17],
          ],
          mid
            .slice(24)
            .reverse()
            .map((p) => [...p, upper - 17]),
        ),
      g,
    );
    const cap = layer(24, 21, lean);
    v.face(
      mid
        .slice(24)
        .map((p) => [...p, upper - 17])
        .concat(
          [
            [...mid[0], upper - 17],
            [...cap[0], upper],
          ],
          cap
            .slice(24)
            .reverse()
            .map((p) => [...p, upper]),
        ),
      g,
    );
    v.floor(cap, upper, '#ffce3f');
    v.ball([lean + 19, 8, upper - 4], [23, 21, 18], '#e29423');
    v.ball([lean + 20, 8, upper + 3], [20, 17, 10.5], '#ffb524');
    v.ball([lean, 0, upper + 1], [30, 25, 12], '#115462');
    v.prism(ring(lean, 0, 30, 24), upper + 2, upper + 8, '#117781');
    v.prism(ring(lean, 0, 29, 23), upper + 8, upper + 12, cream);
    const coatPoint = (s, c) => [
      lerp(hem, lean, s) + (39 - 8 * s) * sin(c),
      -(28 - 4 * s) * cos(c),
      lerp(lower, upper - 14, s),
    ];
    v.line(
      seq(27, (a) => coatPoint(0, -1.44 + a * 2.88)),
      1.35,
      '#ffdc63',
    );
    v.line([coatPoint(0.01, -0.48), coatPoint(1, -0.53)], 2.5, '#b46525');
    v.line([coatPoint(0.04, -0.42), coatPoint(1, -0.45)], 1.45, '#fff08c');
    for (const s of [0.24, 0.55, 0.86]) {
      const p = coatPoint(s, -0.46);
      v.line([coatPoint(s, -0.64), coatPoint(s, -0.31)], 3.8, '#7e4529');
      v.ball(add(p, [0, -1, 0]), [4.8, 2.9, 3.1], '#6d3c28');
      v.ball(add(p, [0, -2.2, 1]), [4.1, 2.3, 2.5], '#bb7139');
      v.line([add(p, [0, -4, -1.6]), add(p, [0, -4, 2.7])], 1.6, '#ffeaaa');
    }
    v.face([coatPoint(0.42, 0.02), coatPoint(0.53, 0.48), coatPoint(0.16, 0.5), coatPoint(0.1, 0.12)], '#dc841e');
    v.line([coatPoint(0.45, 0.03), coatPoint(0.55, 0.48)], 4.4, '#ffda53');
    for (let j = 0; j < 4; j++) {
      const u = 0.16 + j * 0.081;
      v.line([coatPoint(0.13 + u * 0.12, u), coatPoint(0.134 + u * 0.12, u + 0.037)], 0.94, '#ffd872');
    }
    v.ball(coatPoint(0.365, 0.29), 1.8, '#ffc660');
  }
  function head(v, m) {
    const { lean, look, breath, crouch, gasp, blink, effort, gust, t } = m;
    const origin = [lean * 1.25 - 3 - 4 * effort, 0, 166 + breath - crouch + look * 3],
      yaw = -11 + 4 * look;
    const h = v.child(origin, yaw);
    const skin = '#f39a58',
      wool = '#164c60';
    // Full round beard and cut locks, with the mouth tucked under the whiskers.
    h.ball([1, 0, -4], [38, 33, 36], '#98a99a');
    h.ball([0, -3, 1], [35.5, 31.5, 36], skin);
    h.ball([-11, -11, -17], [33, 28, 25], '#f2eccd');
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 7;
      h.ball(
        [-11 - 24 * cos(a), -14 - 14 * sin(a), -19 - 11 * sin(a)],
        [9.6, 9, 12 + 1.5 * sin(9 * i)],
        '#f3edcf',
      );
    }
    for (const [x, y, z, r] of [
      [24, -6, -17, 12],
      [28, -9, -8, 11],
      [24, -17, -11, 9],
      [18, -21, -16, 9],
      [19, -22, -1, 8],
      [32, 4, 3, 11],
    ]) {
      h.ball([x, y, z], r, '#f2edcf');
    }
    h.ball([26, -19, 3], [10, 8, 12], skin);
    h.ball([26, -24.5, 3], [5, 3.4, 6.5], '#c36744');
    h.ball([26, -27, 0], 3.5, '#f79d66');
    h.line(
      seq(16, (u) => [26 + 3.6 * cos(tau * u), -25, -7 + 5.6 * sin(tau * u)]),
      2.2,
      '#b86322',
    );
    h.line(
      seq(8, (u) => [26 + 3.6 * cos(PI + PI * u), -25.7, -7 + 5.6 * sin(PI + PI * u)]),
      2.1,
      '#ffcf61',
    );
    h.ball([-5, -29, -0.5 + look * 6], [14, 7, 10], '#ec744f');
    const lip = -19 + look * 7;
    if (gasp > 0.11) {
      h.ball([-18, -40, lip], [5 + gasp * 2, 3.8, 3 + gasp * 5.5], '#572d32');
      h.ball([-18, -43, lip - 3 * gasp], [3.6, 1.6, 1.65], '#e47759');
    } else {
      h.line(
        arc([-24, -40, lip], [-19, -41, lip - 8 + effort * 10], [-11, -40, lip + effort * -2]),
        2.4,
        '#6d4233',
      );
    }
    // Both lids keep their own contact with the cheek at a blink.
    for (const i of [-1, 1]) {
      const x = i < 0 ? -25 : -6,
        y = i < 0 ? -23 : -34;
      const z = 6 + look * 6;
      if (blink < 0.87) {
        h.ball([x, y, z], [i < 0 ? 4.2 : 5.6, 3.6, 6.8 * (1 - blink)], '#fff7da');
        h.ball([x - 1.2, y - 3, z + look * 1.8], [3.15, 2.25, (4.8 + gasp * 0.45) * (1 - blink)], '#132c34');
        if (blink < 0.5) h.ball([x - 2.3, y - 4.8, z + 1.5 + look * 1.8], 1.15, '#fffccd');
      } else {
        h.line(
          [
            [x - 4, y - 3, z + 0.5],
            [x + 2 * i, y - 4, z + 2.3],
            [x + 5, y - 3, z],
          ],
          2.7,
          '#57352c',
        );
      }
      const bz = z + 8.25 + gasp * 3.7;
      h.line(
        arc([x - 6, y - 1, bz - 2.5 * i * effort], [x, y - 3, bz + 3.1], [x + 6, y - 2, bz + 3 * i * effort]),
        3.9,
        '#533d30',
      );
    }
    const nz = -3 + look * 7;
    h.ball([-27, -37, nz - 8], [11.8, 9, 6.5], '#fffae0');
    h.ball([-9, -40, nz - 7.5], [13, 8, 7.1], '#fffae0');
    h.ball([-21, -41, nz + 1], [10.5, 10, 9.2], '#ea7448');
    h.ball([-24, -47, nz + 5], [3, 1.9, 1.9], '#ffbb7e');
    // The turned-up ribbed brim, knitted crown and bobble move together.
    const brim = 25 + look * 5 + gasp * 2;
    h.ball([2, 1, brim + 10], [38.5, 35.5, 26], wool);
    for (let i = 0; i < 12; i++) {
      const a = PI + (i * PI) / 11;
      h.line(
        seq(14, (u) => [
          2 + 38.55 * cos(a) * cos(u * 1.48),
          1 + 35.85 * sin(a) * cos(u * 1.48),
          brim + 10 + 26.3 * sin(u * 1.48),
        ]),
        1.5,
        '#28657a',
      );
    }
    h.prism(ring(1, 0, 40, 36, 45), brim - 1.9, brim + 2, '#0a3646', null);
    h.prism(ring(1, 0, 41, 37, 45), brim, brim + 13.6, '#21677c', null);
    for (let j = 0; j < 26; j++) {
      const a = PI + ((j + 0.3) * PI) / 26;
      const p = [1 + 41 * cos(a), 37.35 * sin(a), brim + 1];
      h.line([p, add(p, [1, 0.45, 11.4])], 2.3, '#123e54');
      h.line([add(p, [-1, 0, 0]), add(p, [0, 0.4, 11])], 0.92, '#377889');
    }
    h.panel([14, -35, brim + 7.3], 11, 11, '#e9ac50', 1.4);
    h.line(
      [
        [14, -36, brim + 10],
        [14, -36, brim + 4],
      ],
      1.15,
      ink,
    );
    h.line(arc([10.8, -36, brim + 7], [14, -36, brim + 0.5], [17.3, -36, brim + 7]), 1.13, ink);
    h.ball([14, -36, brim + 10], 1.35, ink);
    const p = [3 + gust * 12 + 2 * sin(5 * t), 0, brim + 39 + 2 * gust * sin(12 * t)];
    h.ball(p, [12, 12, 11], '#ffc74f');
    for (let i = 0; i < 7; i++) {
      const a = (tau * i) / 7;
      h.ball(add(p, [8.6 * cos(a), -3, 7.3 * sin(a)]), 4.5, '#ffcf5c');
    }
    return add(origin, [
      34 * cos(yaw * rad) + 25 * sin(yaw * rad),
      34 * sin(yaw * rad) - 25 * cos(yaw * rad),
      brim + 4,
    ]);
  }
  function mitt(v, p, d) {
    const c = '#e18a51';
    v.ball(add(p, [3, 2, 0]), [11, 10.5, 11], c);
    for (let i = 0; i < 3; i++) {
      const a = add(add(p, d, i * 5 - 5), [-2.4, -6.3, 0.4]);
      v.ball(a, [7.5, 5.3, 4.2], i === 2 ? '#ffb36e' : '#f39e60');
    }
    v.ball(add(p, [4, -7, 4.8]), [5.1, 4.85, 6.7], '#ffac68');
  }
  function arm(ctx, v, p, e, q) {
    sleeve(ctx, v, p, e, 15, 12.8, saffron);
    const wrist = mix(e, q, 1 - min(0.4, 12 / (1 + hypot(...add(e, q, -1)))));
    const stripe = sleeve(ctx, v, e, wrist, 12.8, 11.4, saffron);
    stripe(0.95, 6, '#115465', -1.5);
    stripe(0.74, 3, '#fff5cb', -0.2);
    stripe(0.55, 1.4, '#ae641d');
    v.line([wrist, q], 13.5, '#c57544');
  }
  function sailor(ctx, v, m) {
    const { lean, crouch, gust, t, hand, reach, A, yank, breath } = m;
    const shoulder = 115 - crouch + breath;
    scarf(v, m);
    boots(ctx, v, m);
    const e = [hand[0] * 0.65 + lean * 0.35 - 5, 1, hand[2] * 0.56 + shoulder * 0.44 - 19 - 11 * (1 - gust)];
    arm(ctx, v, [lean - 21, 4, shoulder], e, hand);
    coat(ctx, v, m);
    cane(v, m);
    canopy(ctx, v, m);
    const hat = head(v, m);
    const free = [lean + 37 + 3 * sin(t * 3), -27, 66 + breath - crouch * 0.57];
    const handle = add(hand, A, 33);
    const grip = mix(mix(free, hat, reach), handle, yank);
    const elbow = mix(
      mix([lean + 38, -19, shoulder - 14], [lean + 54, -28, shoulder + 36], reach),
      [lean - 42, -36, shoulder + 4],
      yank,
    );
    arm(ctx, v, [lean + 21 - yank * 22, -12 - 11 * yank, shoulder], elbow, grip);
    mitt(v, hand, A);
    mitt(v, grip, mix([0, 0, 1], A, yank));
  }

  function gull(v, m) {
    const { frame, t } = m;
    const duck = smooth(24, 41, frame) * (1 - smooth(87, 103, frame));
    const flap =
      smooth(14, 20, frame) * (1 - smooth(31, 38, frame)) +
      0.45 * smooth(87, 95, frame) * (1 - smooth(98, 104, frame));
    const seaLeg = v.child([-266, 71, 121], -24);
    const up = flap * (0.7 + 0.3 * sin(30 * t));
    const body = 24 - 9 * duck + 2 * sin(t * 2) + up * 6;
    seaLeg.contact(ring(0, 0, 12, 10), 0, [1, 0], 0.59);
    for (const i of [1, -1]) {
      const y = i * 5.4;
      seaLeg.line(
        [
          [0, y, 1.5],
          [2, y, body * 0.61],
        ],
        2.6,
        '#c56731',
      );
      seaLeg.face(
        [
          [-8, y + 2.6, 0.7],
          [-7, y, 0.7],
          [-10, y - 2, 0.7],
          [3, y - 1.9, 0.7],
          [3, y + 1, 0.7],
        ],
        '#ffac3a',
      );
    }
    function wing(i) {
      const d = body + 1;
      const root = [-9, i * 5, d];
      const elbow = [5, i * (12 + up * 10), d + 5 + up * 16];
      const tip = [31 + 7 * up, i * (4 + 16 * up), d + 2 + up * 26];
      const tip2 = add(tip, [-2, 2 * i, -3]);
      const base = [-4, i * 12, d - 4];
      seaLeg.face(
        arc(root, elbow, tip).concat(arc(tip2, add(elbow, [7, 4 * i, -15]), base)),
        i === 1 ? '#637a87' : '#98b6bf',
      );
      seaLeg.face([mix(elbow, tip, 0.54), tip, tip2, add(tip2, [-13, i * 4, -3])], ink);
      seaLeg.line(arc(root, elbow, tip), 1.4, '#eff9e9');
      for (let j = 0; j < 3; j++) {
        const p = add(mix(elbow, tip, 0.35 + j / 7), [-2, i * 4, -7 + j]);
        seaLeg.line([p, add(p, [7, i * 1, -2.3])], 1.35, '#f5f9e9');
      }
    }
    wing(1);
    seaLeg.line(
      [
        [8, 0, body],
        [29, 0, body + 3],
        [34, 0, body + 5],
      ],
      7,
      '#fffdeb',
    );
    seaLeg.ball([0, 0, body], [21, 12, 12], '#fffdf0');
    wing(-1);
    const head = seaLeg.child([-13 - duck * 8, 0, body + 11 - 6 * duck + 2 * sin(4 * t)], 7 + 15 * duck);
    head.ball([0, 0, 0], [11, 10.5, 11.5], '#fffef1');
    head.face(
      [
        [-7, -7, 1.7],
        [-19, -5, 0.1],
        [-24, -3.4, -4],
        [-16, -5, -4],
        [-8, -7, -5],
      ],
      '#d36e28',
    );
    head.face(
      [
        [-7, -7, 1.9],
        [-19, -5, 0.2],
        [-24, -3, -2.4],
        [-9, -8, -2],
      ],
      '#ffbc3f',
    );
    if (duck < 0.9) {
      head.ball([-3, -10, 1], 2.25, ink);
      head.ball([-3.55, -11, 1.8], 0.75, cream);
    } else
      head.line(
        [
          [-6, -10, 1],
          [-1, -10, 0.1],
        ],
        1.65,
        ink,
      );
  }
  function lifebelt(v) {
    const b = v.child([300, 45, board + 34], -6);
    const hoop = (start, len, r = 26, y = 0) =>
      seq(16, (u) => [r * cos(start + u * len), y, r * sin(start + u * len)]);
    b.contact(ring(0, 0, 30, 9), -34, [1, -1], 0.39);
    for (let i = 0; i < 4; i++) {
      const a = ((i + 0.15) * PI) / 2;
      const c = seq(20, (u) => {
        const q = a + (u * PI) / 2,
          r = 27 + 8 * sin(u * PI);
        return [r * cos(q), 2, r * sin(q)];
      });
      b.line(c, 3.3, '#845231');
      b.line(c, 1.9, '#ffdfa1');
    }
    b.line(
      seq(60, (u) => [26 * cos(u * tau), 0, 26 * sin(u * tau)]),
      16,
      '#9f6940',
    );
    b.line(
      seq(60, (u) => [26 * cos(u * tau), -2, 26 * sin(u * tau)]),
      14,
      '#ffefc2',
    );
    b.line(
      seq(60, (u) => [25 * cos(u * tau), -4, 2 + 25 * sin(u * tau)]),
      5,
      '#fffbe3',
    );
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2;
      b.line(hoop(a, 0.48, 26, -2), 14.4, '#cb5f23', 'butt');
      b.line(hoop(a, 0.47, 25, -4), 8.2, '#f18a2a', 'butt');
    }
  }
  function fishCrate(v) {
    const c = v.child([242, -7, board], -9);
    c.contact(rect(0, 0, 88, 52, 5), 0, [5, -5], 0.47);
    c.box(0, 0, 1, 86, 49, 5, '#885735', 1);
    c.box(0, 23, 5, 86, 3, 27, '#b96e3c', 0.7, '#ffcc80');
    c.box(41, 0, 5, 4, 48, 27, '#a96037', 0.4, '#ffcf80');
    c.box(0, 0, 5, 81, 43, 19, '#435150');
    for (let i = 0; i < 8; i++) {
      c.ball([-32 + i * 9, 7 + 8 * sin(i * 4), 26], [7.5, 7, 5.1], '#abcfc3');
    }
    for (let i = 0; i < 3; i++) {
      const f = c.child([-4, 12 - i * 12, 29 + (i % 2) * 3], -6 + i * 2);
      f.face(
        [
          [16, 0, 2],
          [32, 0, 13],
          [31, 0, 6],
          [26, 0, 2],
          [32, 0, -6],
          [18, 0, -3],
        ],
        '#398096',
      );
      f.face(
        [
          [-15, 0, 3],
          [6, 0, 16],
          [5, 0, 8],
          [13, 0, 0],
        ],
        '#2b8497',
      );
      f.ball([-2, 0, 1], [26, 8.8, 8.6], '#72b5bb');
      f.ball([-5, -3, -1], [22, 6.4, 6.2], '#cee3d4');
      for (let j = 0; j < 5; j++) {
        const a = (j - 2) * 5 + 4;
        f.line(
          [
            [a, -6, 7 - 0.008 * a * a],
            [a + 3, -8, 4 - 0.005 * a * a],
          ],
          1.4,
          '#38677b',
        );
      }
      f.ball([-20, -6, 4], 3.25, '#fbe8af');
      f.ball([-20, -8.1, 4], 2.15, ink);
    }
    for (let i = 0; i < 3; i++) {
      const z = 4 + 9.7 * i;
      c.box(0, -23, z, 85, 4, 8.5, '#df9b51', 0.4, '#ffdd8b');
      c.box(-41, 0, z, 3.7, 49, 8.5, '#ce8846', 0.5, '#ffcd79');
    }
    for (const i of [-1, 1]) {
      c.box(36 * i, -25, 1, 8, 3, 31, '#955531', 0.5, '#e49f5f');
      for (let z of [5, 27]) c.ball([36 * i, -26.5, z], 1.22, '#bcb397');
    }
    c.panel([0, -25, 18], 24, 5.7, '#54372a', 2.6);
  }
  function hawser(v) {
    const c = v.child([-203, 7, board]);
    c.contact(ring(0, 0, 31, 27), 0, [3, -4], 0.39);
    const rope = (p) => {
      c.line(p, 5.8, '#956736');
      c.line(p, 4.2, '#f1cd82');
      c.line(
        p.map((q) => add(q, [0, 0, 1.2])),
        1.5,
        '#ffefbc',
      );
      for (let j = 2; j < p.length; j += 4)
        c.line([p[j], add(mix(p[j], p[j - 1], 0.45), [0.5, 0, -1.7])], 1.05, '#a57344');
    };
    for (let i = 0; i < 3; i++) {
      const r = 26 - i * 0.7;
      rope(seq(90, (u) => [r * cos(tau * u), r * sin(tau * u), 3.5 + i * 4.1]));
    }
    rope(
      seq(120, (u) => {
        const r = 26 - u * 14;
        return [r * cos(3.7 * PI * u), r * sin(3.7 * PI * u), 15.5 - u * 4];
      }),
    );
    rope(arc([-1, -16, 12], [25, -50, 3], [52, -28, 3]).concat(arc([52, -28, 3], [75, -11, 3], [83, -31, 3])));
  }
  function shadeDeck(ctx, v, a, m) {
    ctx.save();
    ctx.beginPath();
    rect(27, 18, 624, 136, 2).forEach((p) => ctx.lineTo(...v.project([...p, board])));
    ctx.clip();
    // Cast the moving rim into the wooden landing in the actor's frame.
    const bend = 1.04 - 2.23 * m.snap;
    const radius = abs(bend) < 0.0003 ? 168 : (168 * sin(bend)) / bend;
    const rise = abs(bend) < 0.0003 ? 0 : (168 * (cos(bend) - 1)) / bend;
    const center = add(m.hand, m.A, 188 + rise);
    for (const factor of [0.94, 1.03]) {
      const shadow = ring(0, 0, factor * radius, factor * radius, 40).map(([u, w]) => {
        const [x, y, z] = add(add(center, m.X, u), m.Y, w);
        return [x + 0.28 * z, y + 0.16 * z];
      });
      a.floor(shadow, 0, '#4e2a4120', 0);
    }
    a.contact(ring(9, 1, 62, 26), 0.02, [18, 0], 0.33);
    a.contact(ring(23, 7, 41, 18), 0.02, [21, -6], 0.24);
    ctx.restore();
  }
  // A family of streamlines rises under the windward hem. Only a moving
  // section of each line is illuminated by spray at any given instant.
  function squall(ctx, v, m) {
    const { frame, t } = m;
    const shapes = [
      [16, 51, 121, 16, 0, 0.7],
      [20, 52, 82, 7, 25, 1.15],
      [24, 59, 119, 22, -32, 0.67],
      [30, 68, 73, 31, 3, 0.83],
      [39, 75, 131, 13, 34, 0.54],
      [51, 82, 110, 35, 5, 0.5],
      [59, 93, 49, 13, 61, 0.31],
    ];
    for (let i = 0; i < shapes.length; i++) {
      const [start, end, height, amp, phase, strength] = shapes[i];
      const p = (frame - start) / (end - start);
      if (p <= 0 || p >= 1) continue;
      const opacity = smooth(0, 0.16, p) * (1 - smooth(0.79, 1, p));
      const length = i % 2 ? 0.27 : 0.18;
      const line = (u) => {
        const a = p * 1.1 + 0.03 - length * u;
        const x = -460 + 916 * a;
        const z = height + a * 121 + amp * sin(a * tau * 2 + phase) + 8 * sin(3 * a + 4 * t);
        return [x, 11 * cos(a * 17 + phase), z];
      };
      ctx.save();
      ctx.globalAlpha = saturate(opacity * strength);
      const [x1, y1] = v.project(line(0)),
        [x2, y2] = v.project(line(1));
      const g = linear(ctx, x1, y1, x2 - x1, y2 - y1, '#fffff0bf', '#fffffff2', '#fbfffbb0', '#ffffff00');
      const wave = seq(32, line);
      v.line(
        wave.map((p) => add(p, [0, 0, -1.6])),
        3,
        '#568e9517',
      );
      v.line(wave, i % 2 ? 3.6 : 2.1, g);
      const bead = line(-0.036);
      v.ball(bead, [3.2, 1, 1.7], '#f9fff3');
      if (i % 2) {
        v.line(
          wave.slice(5, 24).map((p) => add(p, [16, -21, 18])),
          1.7,
          g,
        );
        for (let j = 0; j < 3; j++)
          v.ball(add(line(0.06 * j), [13 - j * 2, 0, 11 + 8 * j]), [3.8 - j * 0.6, 1, 1.4], '#ffffed');
      }
      ctx.restore();
    }
    // Two little whorls break off on the lee side.
    for (let i = 0; i < 2; i++) {
      const s = (frame - (31 + i * 16)) / 30;
      if (s <= 0 || s >= 1) continue;
      ctx.save();
      ctx.globalAlpha = 0.82 * sin(s * PI);
      const f = 0.54 + 0.36 * i;
      const p = (u) => {
        const q = 6.7 * u - 0.8;
        const r = (37 + 15 * s) * (1 - 0.69 * u);
        return [41 + 345 * s + f * r * sin(q), 0, 195 + 55 * s - 79 * i - f * r * cos(q)];
      };
      const stream = arc(add(p(0), [-141, 0, -32]), add(p(0), [-36, 0, 34]), p(0));
      const curl = seq(56, (u) => p(min(1, s * 2.7) * u));
      v.line(stream.concat(curl), 2.3, '#fffdf0ce');
      ctx.restore();
    }
  }
  function spray(v, m) {
    const { t, gust } = m;
    for (let j = 0; j < 4; j++) {
      const x = [-260, -45, 147, 306][j];
      for (let i = 0; i < 6; i++) {
        const a = ((m.frame / 144) * 3 + i / 6 + j * 0.23) % 1;
        const size = sin(a * PI) * (0.38 + 0.82 * gust) * (1.8 + 0.6 * cos(i * 13));
        const p = [
          x - 19 + (a - 0.4) * (41 + 27 * gust),
          -60 - 8 * cos(i * 16),
          21 * (0.1 + gust) * sin(a * PI) * (1 + 0.42 * sin(9 * i + t + j)),
        ];
        v.ball(p, [size * 1.1, size, size * 1.27], '#f2ffec');
      }
    }
  }
  function paint(ctx, frame) {
    ctx.save();
    const t = (tau * frame) / 144,
      gust = smooth(19, 43, frame) * (1 - smooth(65, 108, frame));
    const v = view(ctx, camera).child([0, 0, 0], 90);
    water(ctx, v, t, gust);
    const a = v.child([93, 4, board], -21);
    const m = act(frame, t, gust);
    squall(ctx, v.child([0, 0, board], -21), m);
    pier(ctx, v, t, a, m);
    spray(v, m);
    hawser(v);
    gull(v, m);
    lifebelt(v);
    fishCrate(v);
    sailor(ctx, a, m);
    ctx.restore();
  }
  globalThis.RezicsTransfer = {
    title: 'Hold Fast',
    frames: 144,
    hero: 55,
    events: [20, 38, 44, 49, 55, 72, 82, 91, 96, 116],
    paint,
  };
})();

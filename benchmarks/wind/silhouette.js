// SPDX-License-Identifier: AGPL-3.0-only
// A walker on the west embankment braces the crook and tugs the runner home.
(() => {
  'use strict';
  const S = globalThis.RezicsSilhouette;
  const { hinge, plate, disk, slit, reach, limb, cue, pin } = S;
  const ink = '#21162b',
    plum = '#351831',
    leather = '#31192e',
    brass = '#c27640';
  const pi = Math.PI,
    { sin, cos } = Math;
  const dot = (q, x, y, r, color = ink) => plate(q, disk(x, y, r), color);
  const path = (g, d, w, c = ink) => {
    g.save();
    g.lineWidth = w;
    g.strokeStyle = c;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.stroke(typeof d === 'string' ? new Path2D(d) : d);
    g.restore();
  };
  const turn = ([x, y], a, [u, v]) => [x + cos(a) * u - sin(a) * v, y + sin(a) * u + cos(a) * v];
  const lerp = (a, b, p) => a.map((v, i) => v + p * (b[i] - v));
  const hoop = (g, x, y, r, w, c = ink) => path(g, disk(x, y, r), w, c);
  const scroll = 'M0 0 C20 -1 31 -15 30 -32 C28 -49 7 -47 7 -34 C7 -24 17 -23 19 -30';
  function leaf(g, x, y, rotation, scale, color = ink) {
    hinge(
      g,
      x,
      y,
      rotation,
      () => {
        plate(g, 'M0 0 C8 -12 21 -8 33 -12 C27 2 14 10 0 0Z', color, [slit(4, 0, 25, -7, 1.9, 1)]);
      },
      scale,
    );
  }

  function skyline(g) {
    S.screen(g, 485, 210, 628, [
      [0, '#fff6c1'],
      [0.33, '#ffdf8d'],
      [0.64, '#f3924d'],
      [0.9, '#a34047'],
      [1, '#6a2941'],
    ]);
    S.project(g, 3.2, 0.18, (q) => {
      plate(q, 'M-24 380 Q210 292 428 362 T996 330 V570 H-24Z', plum);
      for (let i = 0; i < 27; i++) {
        const x = i * 39 - 16,
          y = 310 + 35 * sin(i * 1.07) + 55 * sin(i * 0.141);
        plate(q, `M${x} ${y + 12}l22 -34 29 26v90h-51Z`, plum);
        plate(q, `M${x + 32} ${y - 25}h7v43h-7Z`, plum);
      }
    });
    S.project(g, 1.65, 0.37, (q) => {
      for (let i = 0; i < 18; i++) {
        const x = i * 59 - 40,
          y = 332 + 27 * sin(i * 1.65) + 51 * sin(i * 0.169);
        const cuts = [];
        for (let j = 0; j < 8; j++)
          if (sin(j * 18 + i * 9) > 0.1) cuts.push(`M${x + 7 + 12 * (j % 4)} ${y + 12 + 19 * (j >> 2)}h5v10h-5Z`);
        plate(q, `M${x} ${y}l8 -23h38l11 23v131h-57Z`, plum, cuts);
        plate(q, `M${x + 12} ${y - 35}h10v17h-10Z`, plum);
      }
      hinge(q, 180, 252, 0, () => {
        plate(
          q,
          'M-28 110L-25 34L-31 29L-31 24L-25 24V-4H-34L-18 -24Q-14 -58 0 -67Q14 -58 18 -24L34 -4H25V24H31V29L25 34L28 110Z',
          plum,
          [
            disk(0, 10, 12),
            'M-11 -26V-38Q0 -56 11 -38V-26Z',
            'M-11 73V48Q-6 33 -2 48V73Z',
            'M2 73V48Q6 33 11 48V73Z',
          ],
        );
        path(q, 'M0 -65V-94M-13 -80H12', 3, plum);
        path(q, 'M-6 5L0 10L4 2', 2.5, plum);
        dot(q, 0, -69, 4, plum);
        plate(q, 'M0 -93Q-21 -100 -36 -85L-22 -81Q-7 -88 0 -84Z', plum);
      });
      plate(q, 'M-30 433 Q180 374 431 416 Q642 439 992 342V570H-30Z', plum);
    });
    // The cloth stays bright in the gap between the face and the runner.
    for (let i = 0; i < 12; i++) {
      const x = (881 - i * 123 + 1920) % 960,
        y = 90 + 23 * i + 12 * cos(i * 1.5);
      if (x > 258 && x < 735 && y < 202) continue;
      g.globalAlpha = 0.21;
      plate(g, slit(x - 31, y, x + 76, y + 5, 3 + 1.6 * cos(i), 4 * sin(i)), '#fff1ad');
      g.globalAlpha = 1;
    }
    S.project(g, 0.75, 0.38, (q) => {
      plate(q, 'M0 422H960V430H0Z M0 454H960V457H0Z', ink);
      for (let x = -12; x < 1000; x += 47) {
        plate(q, `M${x - 2} 392h4v76h-4Z`, ink);
        dot(q, x, 391, 4);
        path(q, `M${x} 399q23.5 -17 47 0`, 2);
      }
    });
  }

  function lamp(g) {
    hinge(g, 849, 451, 0, () => {
      plate(g, 'M-24 17L-20 6L-13 4L-10 -30L-6 -37L-4 -194H4L6 -37L10 -30L13 4L20 6L24 17Z', ink, [
        slit(0, -31, 0, 6, 4),
      ]);
      for (const s of [-1, 1]) hinge(g, 0, -136, 0, () => path(g, scroll, 3), s, 1);
      plate(g, 'M-25 -192L-44 -270H44L25 -192Z', ink, ['M-34 -263H-7L-4 -203H-20Z', 'M7 -263H34L20 -203H4Z']);
      for (const side of [-1, 1]) {
        hinge(
          g,
          0,
          -270,
          0,
          () => {
            plate(g, 'M6 7H34L20 67H3Z', S.lamp(g, 14, 38, 42, ['#fffacb', '#ffcc6b', '#d85432']));
            plate(g, 'M3 14Q30 -3 39 27Q28 9 3 32Z', ink);
            path(g, 'M18 -3V12', 3);
            dot(g, 18, 14, 3);
          },
          side,
          1,
        );
      }
      plate(g, 'M-50 -266L-49 -274Q-31 -275 -17 -299L-6 -304V-310H6V-304L17 -299Q31 -275 49 -274L50 -266Z', ink, [
        slit(-35, -274, -8, -293, 4, 4),
        slit(35, -274, 8, -293, 4, -4),
      ]);
      dot(g, 0, -313, 7);
      plate(g, 'M-6 -321L0 -339L6 -321L0 -312Z', ink);
      plate(g, 'M-30 -199H30L27 -190L12 -187L7 -173H-7L-12 -187L-27 -190Z', ink);
      for (const y of [-161, -156, -51, -42, -5]) plate(g, `M-10 ${y}h20v4h-20Z`, ink);
      for (const side of [-1, 1]) {
        hinge(
          g,
          0,
          -60,
          0,
          () => {
            path(g, 'M6 18C24 8 9 -9 27 -18C19 -9 29 5 6 18Z', 2.1);
            leaf(g, 6, 5, -0.82, 0.77);
          },
          side,
          1,
        );
      }
    });
  }

  // The architecture and glass stay fixed. Cache only that background at display scale.
  let scenery;
  function backdrop(g) {
    const m = g.getTransform();
    const scale = Math.hypot(m.a, m.b);
    const w = Math.max(1, Math.round(960 * scale)),
      h = Math.max(1, Math.round(540 * scale));
    if (!scenery || scenery.width !== w || scenery.height !== h) {
      scenery = document.createElement('canvas');
      scenery.width = w;
      scenery.height = h;
      const fixed = scenery.getContext('2d');
      fixed.scale(w / 960, h / 540);
      skyline(fixed);
      lamp(fixed);
    }
    g.drawImage(scenery, 0, 0, 960, 540);
  }

  function branches(g, t, wind) {
    plate(g, 'M-20 -20H204Q121 28 66 116L44 169Q33 260 -20 344Z', ink, [
      slit(30, 132, 122, 17, 9, -13),
      slit(20, 209, 35, 136, 4, -3),
    ]);
    const twigs = [
      [56, 84, -0.41, 1.25],
      [59, 69, 0.31, 0.89],
      [7, 234, -0.75, 0.82],
      [115, 25, 0.06, 1.16],
      [185, 2, -0.03, 0.53],
    ];
    for (const [i, [x, y, a, s]] of twigs.entries()) {
      hinge(
        g,
        x,
        y,
        a - 0.064 * wind * sin(t * 0.17 + i),
        () => {
          plate(g, 'M0 -7C33 -4 80 -9 127 24Q85 1 0 5Z', ink);
          for (let j = 0; j < 8; j++) {
            const u = 22 + j * 12;
            const turn = (j % 2 ? 1.44 : -0.64) + wind * 0.63 * sin(i + j + t * 0.21);
            leaf(g, u, -2 + u * u * 0.00154, turn, 0.94 - 0.043 * j);
          }
          leaf(g, 106, 15, 0.62 + wind * 0.32, 0.92);
          for (let j = 0; j < 3; j++) dot(g, 53 + j * 6, 8 + 3 * sin(j * 2), 3.8);
        },
        s,
      );
    }
    hinge(
      g,
      960,
      0,
      0,
      () => {
        plate(g, 'M0 0H175Q69 11 32 81Q11 118 0 162Z', ink);
        path(g, 'M7 118Q51 34 104 15', 4);
        for (let j = 0; j < 12; j++)
          leaf(g, 17 + j * 10, 102 - 15 * Math.sqrt(j * 4), 1.05 + sin(j * 23) * 0.75 - wind * 0.42, 0.8);
      },
      -1,
      1,
    );
  }

  function bridge(g) {
    plate(g, 'M-5 463H965V540H-5Z', ink, []);
    for (let i = -1; i < 11; i++) {
      const x = i * 95 + 7;
      hinge(g, x, 482, 0, () => {
        const c = '#a94b3b';
        for (let j = 0; j < 2; j++)
          hinge(
            g,
            46,
            0,
            0,
            () => {
              plate(g, 'M-4 0H-40Q-31 5 -23 24Q-14 7 -4 0Z', c, [disk(-23, 7, 4)]);
              plate(g, 'M-5 6Q-20 18 -20 37L-4 57Z', c, [slit(-10, 19, -12, 36, 4, 3)]);
            },
            j ? -1 : 1,
            1,
          );
        dot(g, 0, -10, 2.5, brass);
        dot(g, 46, -10, 2, brass);
      });
    }
    plate(g, 'M0 461H960V468H0Z', ink);
    path(g, 'M0 477H960', 1.6, '#8a473d');
  }

  function cat(g, t) {
    const flick = cue(t, [
      [0, -0.15],
      [30, -0.15],
      [48, -1.1],
      [73, -0.8],
      [101, -0.12],
      [111, -0.3],
      [144, -0.15],
    ]);
    hinge(g, 694, 461, 0, () => {
      path(
        g,
        `M-4 -8 C18 -12 45 -2 52 -24 S${71 + 19 * flick} ${-48 + 24 * flick} ${51 + 21 * flick} ${-55 + 28 * flick}`,
        8,
      );
      plate(g, 'M-22 1L-27 -8L-22 -21Q-28 -46 -19 -54L-11 -56Q-2 -45 4 -34Q21 -31 18 -12Q17 -2 11 2Z', ink, [
        slit(-13, -38, -12, -9, 2.5, -3),
        slit(-6, -15, 9, -26, 2, 4),
      ]);
      hinge(g, -17, -53, 0.09 + flick * 0.58, () => {
        plate(g, 'M-15 4L-21 -3L-17 -8L-20 -21L-9 -16L4 -17L12 -26L12 -13Q20 7 5 12L-7 9Z', ink, [
          slit(-15, -8, -9, -6, 3.3),
        ]);
        for (const v of [-2, 3]) path(g, `M-13 -2L-28 ${v}`, 1.3);
      });
      dot(g, -13, -38, 2.6, brass);
      dot(g, -25, -1, 5);
    });
  }

  function legs(g, hip) {
    for (const i of [-1, 1]) {
      const ankle = [i < 0 ? 300 : 435, 448];
      const pose = reach(hip, ankle, 68, 68, i < 0 ? 1 : -1);
      const color = i < 0 ? plum : ink;
      limb(g, pose, {
        upper(q, l) {
          plate(q, `M-7 -14L${l + 6} -9Q${l + 16} 0 ${l + 7} 11L-4 20Z`, color, [slit(18, -7, l - 4, -4, 2.2, 1)]);
        },
        lower(q, l) {
          plate(q, `M-3 -10Q35 -14 ${l} -7L${l + 4} 7Q23 7 9 12Q-8 15 -11 1Z`, color, [
            slit(9, 6, l - 12, 3, 2.7, -0.8),
          ]);
          pin(q, 0, 0, 4, brass);
          plate(q, `M${l - 13} -10h7v20h-7Z`, color);
        },
        end(q) {
          plate(q, 'M-9 -4H6Q12 5 22 3C39 0 47 7 38 12L5 14L-3 10L-3 15H-13Z', color, [
            slit(10, 7, 35, 6, 2.3, -1),
          ]);
          dot(q, 1, -0.5, 2, brass);
        },
      });
    }
  }

  function coat(g, f) {
    const tail = f.wind * 30 + 5 * sin(f.phase * 3);
    const hem = new Path2D('M-9 -94Q-44 -58 -25 -19L-54 9L-35 12');
    hem.bezierCurveTo(-66, 21 - tail * 0.5, -95, 27 - tail, -137, 38 - tail);
    hem.quadraticCurveTo(-101, 75 - tail, -21, 44);
    hem.lineTo(46, 34);
    hem.quadraticCurveTo(10, -6, 19, -48);
    hem.quadraticCurveTo(29, -74, 12, -95);
    hem.closePath();
    plate(g, hem, ink, [
      slit(-113, 40 - tail, -45, 39, 5, 7),
      slit(-93, 32 - tail, -51, 34, 2.5, 3),
      slit(-42, 12, -15, -12, 3, -3),
      slit(-19, -38, -14, -74, 4, -6),
      slit(5, 1, 28, 28, 4, 4),
    ]);
    plate(g, 'M-24 -105L-4 -99L18 -106L33 -94L14 -77L15 -67L1 -51L-17 -86Z', ink);
    for (let j = 0; j < 4; j++) dot(g, 11 - j * 0.72, -42 + j * 12, 2.15, brass);
    path(g, 'M14 -35Q-6 -7 -25 -23', 1.6, brass);
    pin(g, -25, -23, 3.3, brass);
    plate(g, 'M-8 -90L16 -99L5 -51Z', leather);
  }

  function head(g, t, wind, phase) {
    const blink = cue(t, [
      [0, 1],
      [13, 1],
      [14, 0.05],
      [16, 1],
      [37, 1],
      [40, 0],
      [47, 0],
      [50, 1],
      [85, 1],
      [92, 0.1],
      [98, 1],
      [144, 1],
    ]);
    plate(g, 'M-11 19L-13 4Q-31 1 -27 -22Q-26 -43 -7 -49Q21 -55 25 -26L39 -16L26 -13L27 -1L20 6L11 7L9 20Z', ink, [
      disk(15, -23, 6.5),
      slit(-18, -18, -8, -10, 4, -3),
    ]);
    hoop(g, 15, -23, 8, 1.7, brass);
    dot(g, 17, -24, 2.48, ink);
    if (blink < 0.97) {
      S.mask(g, disk(15, -23, 6.5), () => {
        plate(g, `M6 -31h20v${15 * (1 - blink)}H6Z`, ink);
      });
    }
    // A keen nose, a curled moustache and a vented bowler.
    path(g, 'M23 -10Q34 -3 43 -9Q47 -14 42 -15', 3.5);
    plate(g, 'M19 -10Q32 -9 39 -5Q26 0 15 -6Z', ink);
    path(g, 'M-15 -20Q-20 1 -39 -14M-12 -13Q-16 5 -33 -3', 5);
    const tilt = cue(t, [
      [0, -0.14],
      [28, -0.14],
      [40, -0.32],
      [49, -0.66],
      [61, -0.28],
      [76, -0.18],
      [100, -0.05],
      [112, -0.22],
      [144, -0.14],
    ]);
    hinge(g, -5, -37, tilt, () => {
      plate(
        g,
        'M-30 -4Q-33 -40 -4 -42Q23 -42 25 -4Q33 -3 42 -10C46 1 29 6 3 7Q-39 9 -51 -4Q-56 -12 -49 -9Z',
        ink,
        [slit(-25, -13, 23, -13, 4.5, 3), slit(-22, -18, -10, -37, 3, 4)],
      );
      dot(g, -22, -9, 3.2, brass);
      hinge(g, -23, -12, 0.15 + wind * 0.48 + 0.06 * sin(phase * 3), () => {
        plate(g, 'M0 0Q-17 -7 -33 -22Q-16 -27 0 0Z', ink, [slit(-23, -18, -7, -7, 1.8, 1)]);
      });
    });
  }

  function scarf(g, t, f) {
    const wind = f.wind;
    const a = 13 * sin(f.phase * 3) + wind * 18 * sin(f.phase * 6);
    const len = 113 + wind * 67;
    for (let i = 0; i < 2; i++) {
      const y = 36 - 66 * wind + a + i * 17;
      const l = len - i * 27;
      const fabric = new Path2D();
      fabric.moveTo(-5, 0);
      fabric.bezierCurveTo(-48, -16, -l * 0.62, y + 42 * sin(f.phase * 3 + 0.2 + i * 0.49), -l, y);
      fabric.lineTo(-l + 14, y + 13);
      fabric.lineTo(-l + 3, y + 22);
      fabric.bezierCurveTo(-l * 0.57, y + 23 + 37 * sin(f.phase * 3 + 0.2 + i * 0.49), -44, 10, -2, 16);
      fabric.closePath();
      plate(g, fabric, i ? '#6f233a' : leather, [slit(-l + 21, y + 9, -l + 38, y + 11, 3.5)]);
    }
    plate(g, 'M-22 -3Q3 6 19 -1L24 8Q4 20 -27 10Z', '#721f35', [slit(-18, 3, 15, 6, 2, 2)]);
    dot(g, -19, 8, 6, leather);
  }

  function sleeve(g, pose, near, tilt) {
    const cloth = near ? ink : leather;
    limb(g, pose, {
      upper(q, l) {
        plate(q, `M-6 -14Q14 -21 42 -14L${l + 4} -10L${l + 7} 12L32 14Q-14 24 -16 6Q-18 -6 -6 -14Z`, cloth, [
          slit(11, -10, l - 4, -6, 3.4, 2),
        ]);
        pin(q, 0, 0, 6.1, brass);
      },
      lower(q, l) {
        plate(q, `M4 -10L${l - 14} -13L${l - 8} 12L6 13Q-10 14 -12 1Q-12 -11 4 -10Z`, cloth, [
          slit(l - 19, -9, l - 15, 9, 2.8, 1),
        ]);
        pin(q, 0, 0, 4.4, brass);
        dot(q, l - 26, 6, 2, brass);
      },
      tilt,
      end(q) {
        plate(q, 'M-15 -5Q-10 -10 -6 -8Q1 -19 8 -12L10 -3L10 8L3 12L-9 9L-16 5Z', ink, [
          slit(2, -8, 10, -8, 1.8, 0.2),
          slit(2, -2, 11, -2, 1.8, 0.2),
          slit(2, 4, 11, 4, 1.8, 0.2),
        ]);
        path(q, 'M-8 -6Q-2 -12 4 -7', 3.2, ink);
      },
    });
  }

  function umbrella(g, t, f) {
    // The root of every rib stays on the same ferrule. The windward pair leads the snap.
    const shade = ['#84112c', '#c1192b', '#e1222b', '#f33a31', '#dc1b2b', '#ba112d', '#99132d', '#741831'];
    const crown = [-1, -0.886, -0.67, -0.357, 0, 0.357, 0.67, 0.886, 1];
    const sign = (x) =>
      cue(t, [
        [0, 1],
        [31 - 2 * x, 1],
        [39 - 3 * x, 0.56],
        [46 - 3 * x, -1.15],
        [52 - 3 * x, -0.94],
        [58, -1],
        [85, -1],
        [93 + 1.6 * x, -0.43],
        [100 + 1.8 * x, 1.14],
        [108, 0.94],
        [115, 1],
        [144, 1],
      ]);
    const point = (x, v) => {
      const k = sign(x),
        height = k * 78;
      const radius = Math.sqrt(185 * 185 - 0.93 * height * height);
      return [x * radius * (1.68 * v - 0.68 * v * v), height * (0.27 * v + 0.73 * v * v)];
    };
    const runner = f.runner + 13;
    const bent = (p, k, x) => [p[0] * 0.84, k * 12 + 0.1 * x];
    hinge(g, ...f.grip, f.angle, () => {
      path(g, 'M0 -199V23C0 43 27 46 27 23L27 19', 5.6);
      path(g, 'M-2 -169V-18', 1.2, brass);
      dot(g, 27, 20, 4);
      hinge(g, 0, -176, 0, () => {
        for (const x of [-1, -0.69, 0.69, 1]) {
          const [u, v] = point(x, 0.58);
          path(g, `M0 ${runner}L${u} ${v}`, 2.1, leather);
          pin(g, u, v, 3, brass);
        }
        plate(g, `M-7 ${runner - 4}h14v9h-14Z`, ink);
        pin(g, 0, runner, 4.7, brass);
        for (let i = 0; i < crown.length - 1; i++) {
          const a = crown[i],
            b = crown[i + 1],
            A = point(a, 1),
            B = point(b, 1);
          const k = sign((a + b) / 2),
            shaping = 14 * k;
          const segment = new Path2D();
          segment.moveTo(0, 0);
          segment.quadraticCurveTo(...bent(A, sign(a), a), ...A);
          segment.quadraticCurveTo((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - shaping, ...B);
          segment.quadraticCurveTo(...bent(B, sign(b), b), 0, 0);
          segment.closePath();
          const diamonds = [];
          if (Math.abs(k) > 0.15) {
            const center = point((a + b) / 2, 0.785);
            const dx = (B[0] - A[0]) * 0.19;
            for (const side of [-1, 1]) {
              diamonds.push(slit(...center, center[0] + side * dx * 0.77, center[1] - k * 8, 3.2 * Math.abs(k)));
            }
            diamonds.push(disk(center[0], center[1] + k * 6, 2.2 * Math.abs(k)));
          }
          plate(g, segment, shade[i], diamonds);
          path(g, segment, 1.78, '#5d1528');
          const mid = lerp(A, B, 0.5);
          const band = new Path2D();
          band.moveTo(A[0], A[1] - 5.5 * k);
          band.quadraticCurveTo(mid[0], mid[1] - shaping - 5.5 * k, B[0], B[1] - 5.5 * k);
          path(g, band, 1.55, '#ffab55');
          dot(g, ...A, 3.2, ink);
          dot(g, ...A, 1.52, brass);
          if (i === 7) {
            dot(g, ...B, 3.2, ink);
            dot(g, ...B, 1.52, brass);
          }
        }
        plate(g, 'M-8 1Q-8 -6 -3 -7L0 -22L3 -7Q8 -6 8 1Z', ink);
        dot(g, 0, -21, 3.8, ink);
        pin(g, 0, 0, 4.7, brass);
      });
    });
  }

  function actor(g, t, wind) {
    const q = (keys) => cue(t, keys);
    const phase = (t * pi) / 72;
    const hip = [
      q([
        [0, 368],
        [24, 368],
        [32, 373],
        [47, 341],
        [61, 349],
        [79, 366],
        [95, 377],
        [106, 360],
        [123, 368],
        [144, 368],
      ]),
      q([
        [0, 345],
        [22, 345],
        [33, 350],
        [46, 369],
        [56, 358],
        [72, 354],
        [92, 367],
        [101, 348],
        [112, 352],
        [126, 345],
        [144, 345],
      ]) +
        1.4 * sin(phase * 2),
    ];
    const tilt = q([
      [0, 0.16],
      [20, 0.16],
      [32, 0.29],
      [37, 0.24],
      [47, -0.12],
      [56, 0.01],
      [73, 0.22],
      [87, 0.3],
      [96, 0.34],
      [105, 0.15],
      [112, 0.11],
      [126, 0.16],
      [144, 0.16],
    ]);
    const shoulder = turn(hip, tilt, [5, -80]);
    const neck = turn(hip, tilt, [1, -110]);
    const angle =
      q([
        [0, 0.235],
        [18, 0.235],
        [32, 0.38],
        [39, 0.24],
        [48, -0.15],
        [55, -0.09],
        [65, -0.04],
        [82, 0.065],
        [90, 0.12],
        [97, 0.33],
        [102, 0.355],
        [112, 0.18],
        [122, 0.235],
        [144, 0.235],
      ]) +
      0.021 * sin(phase * 2);
    const grip = [
      shoulder[0] +
        q([
          [0, 109],
          [20, 109],
          [33, 122],
          [45, 99],
          [54, 108],
          [71, 111],
          [89, 97],
          [96, 95],
          [102, 114],
          [114, 105],
          [125, 109],
          [144, 109],
        ]),
      shoulder[1] +
        q([
          [0, 5],
          [20, 5],
          [34, 9],
          [40, 28],
          [48, 41],
          [62, 38],
          [79, 34],
          [90, 41],
          [96, 3],
          [101, 7],
          [112, 2],
          [126, 5],
          [144, 5],
        ]),
    ];
    const runner = q([
      [0, 62],
      [35, 62],
      [46, 49],
      [63, 58],
      [78, 58],
      [88, 79],
      [97, 117],
      [102, 98],
      [112, 62],
      [144, 62],
    ]);
    const f = { hip, phase, angle, wind, runner, grip };
    const rear = turn(hip, tilt, [5, -87]);
    const assisted = q([
      [0, 0],
      [51, 0],
      [71, 1],
      [99, 1],
      [119, 0],
      [144, 0],
    ]);
    const pull = turn(grip, angle, [0, runner - 163]);
    const rest = turn(hip, tilt, [23, -29]);
    const offHand = lerp(rest, pull, assisted);
    offHand[0] += sin(pi * assisted) * 20;
    legs(g, hip);
    hinge(g, ...hip, tilt, () => coat(g, f));
    hinge(
      g,
      ...neck,
      tilt +
        q([
          [0, -0.19],
          [21, -0.19],
          [34, -0.11],
          [44, -0.34],
          [57, -0.37],
          [66, -0.43],
          [86, -0.21],
          [96, 0.04],
          [104, -0.4],
          [118, -0.28],
          [133, -0.19],
          [144, -0.19],
        ]),
      () => head(g, t, wind, phase),
    );
    hinge(g, ...neck, tilt, () => scarf(g, t, f));
    umbrella(g, t, f);
    sleeve(g, reach(rear, offHand, 71, 72, 1), false, angle);
    sleeve(g, reach(shoulder, grip, 67, 65, 1), true, angle);
  }
  function gust(g, t) {
    for (let i = 0; i < 18; i++) {
      const age = (t - 17 - i * 2.4) / (48 + 12 * cos(i * 3.8));
      if (age < 0 || age >= 1) continue;
      const x = 973 - 1060 * age + 31 * cos(i * 3.62 + age * pi * 2);
      const y = (i % 2 ? 349 : 139) + 54 * cos(i * 5.2 + age * 7) - 100 * age + 41 * sin(age * 8 + i * 2);
      const c = i % 3 === 0 ? '#732537' : '#95402f';
      const k = sin(age * pi);
      g.globalAlpha = k * 0.96;
      if (i % 3 === 0)
        plate(g, slit(x + 21, y + 5, x + 162, y + 5 + 21 * sin(i), 3.2, -14 * cos(i + age * 9)), '#fff3b4');
      leaf(g, x, y, 4 * pi * age + i * 4.21, 0.56 + 0.24 * sin(i * 2.8 + age * 8), c);
      g.globalAlpha = 1;
    }
  }

  globalThis.RezicsTransfer = {
    title: 'The West Wind',
    frames: 144,
    hero: 71,
    events: [0, 23, 35, 45, 53, 71, 92, 101, 122],
    paint(g, frame) {
      const t = ((frame % 144) + 144) % 144;
      const wind = cue(t, [
        [0, 0.02],
        [17, 0.02],
        [32, 0.54],
        [42, 1],
        [54, 0.92],
        [72, 0.66],
        [96, 0.47],
        [122, 0.02],
        [144, 0.02],
      ]);
      g.save();
      backdrop(g);
      gust(g, t);
      cat(g, t);
      actor(g, t, wind);
      branches(g, t, wind);
      bridge(g);
      S.gauze(g, 0.19);
      g.restore();
    },
  };
})();

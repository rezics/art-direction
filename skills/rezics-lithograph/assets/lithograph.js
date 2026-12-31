// SPDX-License-Identifier: AGPL-3.0-only
// A sign painter's alphabet. Outlines use 70 units of cap height and even-odd counters.
(() => {
  'use strict';
  const alphabet = {
    A: [52, 'M0 70L17 0H35L52 70H36L33 54H18L15 70ZM20 42H31L25.5 13Z'],
    B: [
      47,
      'M2 0H24Q44 0 44 18Q44 30 34 34Q46 37 46 51Q46 70 25 70H2ZM17 12V29H22Q29 29 29 20Q29 12 22 12ZM17 40V58H23Q31 58 31 49Q31 40 23 40Z',
    ],
    C: [
      47,
      'M46 23H31Q31 12 24 12Q16 12 16 35Q16 58 24 58Q31 58 31 46H46Q46 71 24 71Q1 71 1 35Q1 -1 24 -1Q46 -1 46 23Z',
    ],
    D: [49, 'M2 0H22Q48 0 48 35Q48 70 22 70H2ZM17 12V58H21Q32 58 32 35Q32 12 21 12Z'],
    E: [42, 'M2 0H41V13H17V28H37V41H17V57H41V70H2Z'],
    F: [41, 'M2 0H41V13H17V29H37V42H17V70H2Z'],
    G: [
      49,
      'M47 21H32Q32 12 25 12Q16 12 16 35Q16 58 25 58Q30 58 33 56V43H24V31H47V64Q38 71 24 71Q1 71 1 35Q1 -1 25 -1Q46 -1 47 21Z',
    ],
    H: [49, 'M2 0H17V28H32V0H47V70H32V41H17V70H2Z'],
    I: [19, 'M2 0H17V70H2Z'],
    J: [40, 'M23 0H38V49Q38 71 17 71Q6 71 0 66L3 54Q8 58 15 58Q23 58 23 48Z'],
    K: [50, 'M2 0H17V29L33 0H49L30 32L50 70H33L20 43L17 48V70H2Z'],
    L: [40, 'M2 0H17V57H40V70H2Z'],
    M: [62, 'M2 0H22L31 42L40 0H60V70H46V24L36 70H26L16 24V70H2Z'],
    N: [51, 'M2 0H18L35 42V0H49V70H33L16 28V70H2Z'],
    O: [
      50,
      'M25 -1Q49 -1 49 35Q49 71 25 71Q1 71 1 35Q1 -1 25 -1ZM25 12Q16 12 16 35Q16 58 25 58Q34 58 34 35Q34 12 25 12Z',
    ],
    P: [46, 'M2 0H23Q45 0 45 22Q45 45 23 45H17V70H2ZM17 12V33H22Q30 33 30 22Q30 12 22 12Z'],
    Q: [
      51,
      'M25 -1Q49 -1 49 35Q49 55 42 63L52 72L43 81L31 70Q28 71 25 71Q1 71 1 35Q1 -1 25 -1ZM25 12Q16 12 16 35Q16 58 25 58Q34 58 34 35Q34 12 25 12Z',
    ],
    R: [48, 'M2 0H23Q45 0 45 21Q45 35 34 40L48 70H31L20 43H17V70H2ZM17 12V31H22Q30 31 30 21Q30 12 22 12Z'],
    S: [
      45,
      'M2 20Q2 -1 23 -1Q36 -1 44 7L37 18Q30 12 23 12Q16 12 16 18C16 28 44 29 44 50Q44 71 22 71Q9 71 0 62L7 51Q15 58 22 58Q29 58 29 52C29 41 2 39 2 20Z',
    ],
    T: [45, 'M0 0H45V13H30V70H15V13H0Z'],
    U: [49, 'M2 0H17V47Q17 58 24.5 58Q32 58 32 47V0H47V47Q47 71 24.5 71Q2 71 2 47Z'],
    V: [51, 'M0 0H16L26 52L35 0H51L35 70H17Z'],
    W: [68, 'M0 0H15L22 47L28 0H40L47 47L54 0H68L56 70H39L34 34L29 70H12Z'],
    X: [49, 'M0 0H17L25 22L33 0H49L33 34L49 70H32L24 47L16 70H0L16 34Z'],
    Y: [49, 'M0 0H16L25 28L34 0H49L32 43V70H17V43Z'],
    Z: [45, 'M2 0H44V11L18 57H44V70H1V59L27 13H2Z'],
    ' ': [19, ''],
    '-': [28, 'M2 30H26V40H2Z'],
    '.': [17, 'M2 56H15V70H2Z'],
    0: [
      45,
      'M23 -1Q44 -1 44 35Q44 71 23 71Q1 71 1 35Q1 -1 23 -1ZM23 11Q16 11 16 35Q16 59 23 59Q30 59 30 35Q30 11 23 11Z',
    ],
    1: [31, 'M0 10L14 0H27V70H12V17L0 24Z'],
    2: [42, 'M1 10Q8 -1 22 -1Q41 -1 41 19Q41 31 18 57H41V70H1V59Q26 29 26 20Q26 12 20 12Q14 12 8 20Z'],
    3: [
      41,
      'M2 5Q9 -1 21 -1Q39 -1 39 17Q39 29 30 34Q40 37 40 51Q40 71 19 71Q7 71 0 64L5 53Q10 58 17 58Q25 58 25 49Q25 40 16 40H12V28H16Q24 28 24 20Q24 12 18 12Q11 12 6 17Z',
    ],
    4: [46, 'M1 42L19 0H39V42H46V54H39V70H25V54H1ZM13 42H25V13Z'],
    5: [42, 'M4 0H39V13H17L16 27Q41 24 41 48Q41 71 19 71Q8 71 0 64L6 53Q13 58 18 58Q26 58 26 48Q26 34 2 40Z'],
    6: [
      44,
      'M39 2L35 14Q16 8 16 32Q20 26 28 26Q43 26 43 48Q43 71 22 71Q1 71 1 39Q1 -1 27 -1Q34 -1 39 2ZM22 38Q16 38 16 48Q16 59 22 59Q29 59 29 48Q29 38 22 38Z',
    ],
    7: [39, 'M0 0H39V11L19 70H3L24 13H0Z'],
    8: [
      44,
      'M22 -1Q41 -1 41 18Q41 28 33 34Q43 39 43 50Q43 71 22 71Q1 71 1 50Q1 39 11 34Q3 28 3 18Q3 -1 22 -1ZM22 11Q16 11 16 20Q16 28 22 28Q28 28 28 20Q28 11 22 11ZM22 40Q15 40 15 49Q15 59 22 59Q29 59 29 49Q29 40 22 40Z',
    ],
    9: [
      44,
      'M5 68L9 56Q28 62 28 38Q24 44 16 44Q1 44 1 22Q1 -1 22 -1Q43 -1 43 31Q43 71 17 71Q10 71 5 68ZM22 32Q28 32 28 22Q28 11 22 11Q15 11 15 22Q15 32 22 32Z',
    ],
  };

  function lettering(text, x, y, w, h, { tracking = 4, lean = 0, rise = 0 } = {}) {
    const glyphs = Array.from(text.toUpperCase(), (ch) => {
      if (!Object.hasOwn(alphabet, ch)) throw new RangeError('No sign letter for ' + ch);
      return alphabet[ch];
    });
    const extent = glyphs.reduce((sum, [advance]) => sum + advance + tracking, -tracking);
    const path = new Path2D();
    let cursor = 0;
    for (const [advance, d] of glyphs) {
      const transform = new DOMMatrix([
        w / extent,
        -rise / extent,
        (-lean * h) / 70,
        h / 70,
        x + (cursor * w) / extent + lean * h,
        y - (cursor * rise) / extent,
      ]);
      path.addPath(new Path2D(d), transform);
      cursor += advance + tracking;
    }
    return path;
  }

  // A world-space step of one divides the remaining gap by 1 + rate.
  function recession(vx, vy, rate) {
    return (x, y, depth) => {
      const scale = 1 / (1 + rate * depth);
      if (!Number.isFinite(scale) || scale <= 0) throw new RangeError('Point behind the eye');
      return [vx + (x - vx) * scale, vy + (y - vy) * scale, scale];
    };
  }

  function contour(d) {
    if (typeof d === 'string') return new Path2D(d);
    if (!Array.isArray(d)) return d;
    const p = new Path2D();
    p.moveTo(d[0], d[1]);
    for (let i = 2; i < d.length; i += 2) p.lineTo(d[i], d[i + 1]);
    p.closePath();
    return p;
  }

  const paperTiles = new Map();
  function stone(seed) {
    if (paperTiles.has(seed)) return paperTiles.get(seed);
    const tile = document.createElement('canvas');
    tile.width = tile.height = 512;
    const c = tile.getContext('2d');
    const dots = c.createImageData(512, 512);
    let n = seed >>> 0;
    const next = () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < dots.data.length; i += 4) {
      const light = next() > 0.48,
        a = next();
      dots.data[i] = light ? 255 : 21;
      dots.data[i + 1] = light ? 239 : 22;
      dots.data[i + 2] = light ? 195 : 29;
      dots.data[i + 3] = a * a * a * 230;
    }
    c.putImageData(dots, 0, 0);
    for (let i = 0; i < 3600; i++) {
      c.fillStyle = next() > 0.55 ? 'rgba(255,241,199,.75)' : 'rgba(24,19,32,.45)';
      c.fillRect(next() * 512, next() * 512, 0.5 + 2 * next(), 0.6 + 1.8 * next());
    }
    if (paperTiles.size >= 6) paperTiles.delete(paperTiles.keys().next().value);
    paperTiles.set(seed, tile);
    return tile;
  }

  function create(ctx, { inks = {}, shifts = {} } = {}) {
    function print(ink, opacity, draw) {
      const [dx, dy] = shifts[ink] || [0, 0];
      ctx.save();
      try {
        ctx.translate(dx, dy);
        ctx.globalAlpha *= opacity;
        ctx.fillStyle = ctx.strokeStyle = inks[ink] || ink;
        draw();
      } finally {
        ctx.restore();
      }
    }

    function fill(d, ink, opacity = 1) {
      print(ink, opacity, () => ctx.fill(contour(d), 'evenodd'));
    }
    function oval(x, y, rx, ry, ink, opacity = 1, angle = 0) {
      const p = new Path2D();
      p.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      fill(p, ink, opacity);
      return p;
    }
    function stroke(d, ink, width = 1, opacity = 1) {
      print(ink, opacity, () => {
        ctx.lineWidth = width;
        ctx.stroke(contour(d));
      });
    }
    function mask(d, draw) {
      ctx.save();
      try {
        ctx.clip(contour(d), 'evenodd');
        draw();
      } finally {
        ctx.restore();
      }
    }
    function title(text, x, y, w, h, ink, options) {
      const p = lettering(text, x, y, w, h, options);
      fill(p, ink);
      return p;
    }
    function wash(d, ink, x0, y0, x1, y1, opacity = 1) {
      print(ink, opacity, () => {
        const grad = ctx.createLinearGradient(x0, y0, x1, y1);
        grad.addColorStop(0, ctx.fillStyle);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fill(contour(d), 'evenodd');
      });
    }
    function tooth(amount = 0.22, seed = 71) {
      if (amount <= 0) return;
      ctx.save();
      try {
        const { a, b } = ctx.getTransform();
        const scale = Math.hypot(a, b);
        ctx.resetTransform();
        const repeat = ctx.createPattern(stone(seed), 'repeat');
        repeat.setTransform(new DOMMatrix().scale(scale * 0.63));
        ctx.fillStyle = repeat;
        ctx.globalAlpha *= amount;
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      } finally {
        ctx.restore();
      }
    }
    return { fill, oval, stroke, mask, title, wash, tooth };
  }

  globalThis.RezicsLithograph = Object.freeze({ create, lettering, recession, contour });
})();

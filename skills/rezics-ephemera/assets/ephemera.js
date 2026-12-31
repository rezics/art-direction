// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const tau = Math.PI * 2;
  function sequence(seed = 1) {
    let n = seed >>> 0;
    return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
  }

  // Trace the outer edge clockwise. Positive normal distance cuts into the stock.
  function cut(w, h, { seed = 1, rough = 1.4, nick = 0, pitch = 0, punches = [] } = {}) {
    const p = new Path2D(),
      rand = sequence(seed);
    p.moveTo(0, 0);
    const side = (x, y, u, v, length) => {
      const point = (s, d) => p.lineTo(x + u * s - v * d, y + v * s + u * d);
      const inc = 2.2,
        count = Math.max(1, Math.ceil(length / inc));
      let drift = 0;
      const half = length * 0.5;
      const lobes = pitch > 0 ? Math.max(1, Math.round(length / pitch)) : 0;
      const step = length / lobes;
      const radius = Math.min(nick, half * 0.85, w * 0.4);
      if (lobes) {
        for (let n = 0; n < lobes; n++) {
          const centre = (n + 0.5) * step,
            r = step * 0.34;
          for (let i = 0; i <= 10; i++) {
            const a = (Math.PI * i) / 10;
            point(centre - r * Math.cos(a), r * Math.sin(a) + rough * (rand() - 0.5) * 0.55);
          }
        }
      } else if (rough || (v && radius)) {
        let haveNotch = false;
        for (let i = 1; i < count; i++) {
          const along = (length * i) / count;
          if (v && radius && Math.abs(half - along) < radius) {
            if (!haveNotch) {
              for (let j = 0; j <= 22; j++)
                point(half - radius * Math.cos((j * Math.PI) / 22), radius * Math.sin((j * Math.PI) / 22));
              haveNotch = true;
            }
          } else {
            drift = drift * 0.75 + (rand() - 0.5) * 0.85;
            point(along, rough * (drift + rand() - 0.5));
          }
        }
      }
      point(length, 0);
    };
    side(0, 0, 1, 0, w);
    side(w, 0, 0, 1, h);
    side(w, h, -1, 0, w);
    side(0, h, 0, -1, h);
    p.closePath();
    for (const [x, y, r] of punches) {
      if (r <= 0 || x < r || y < r || w - x < r || h - y < r)
        throw new RangeError('A punch must fit inside the sheet');
      p.moveTo(x + r, y);
      p.arc(x, y, r, 0, tau);
      p.closePath();
    }
    return p;
  }

  const textures = new Map();
  function fibers(seed) {
    if (textures.has(seed)) return textures.get(seed);
    const rand = sequence(seed),
      tile = document.createElement('canvas');
    const size = 512;
    tile.width = tile.height = size;
    const g = tile.getContext('2d'),
      pixels = g.createImageData(size, size);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const light = rand() > 0.49;
      pixels.data[i] = light ? 255 : 53;
      pixels.data[i + 1] = light ? 248 : 36;
      pixels.data[i + 2] = light ? 217 : 20;
      pixels.data[i + 3] = rand() ** 2 * 191;
    }
    g.putImageData(pixels, 0, 0);
    for (let i = 0; i < 2400; i++) {
      const x = rand() * size,
        y = rand() * size,
        dx = rand() * 8 - 4,
        dy = rand() * 6 - 3;
      g.strokeStyle = rand() > 0.53 ? 'rgba(255,253,236,.55)' : 'rgba(86,49,28,.34)';
      g.lineWidth = rand() + 0.4;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + dx * 0.6 + rand() - 1, y + dy * 0.65 + rand() - 0.5, x + dx, y + dy);
      g.stroke();
    }
    if (textures.size >= 6) textures.delete(textures.keys().next().value);
    textures.set(seed, tile);
    return tile;
  }

  function create(ctx) {
    function local(x, y, angle, draw) {
      ctx.save();
      try {
        ctx.translate(x, y);
        ctx.rotate(angle);
        draw();
      } finally {
        ctx.restore();
      }
    }
    function sheet(
      { x, y, w, h, angle = 0, paper = '#f6e3bd', lift = 0, shadow = 0.34, shape, ...edge },
      draw = () => {},
    ) {
      const path = shape || cut(w, h, edge);
      local(x, y, angle, () => {
        ctx.translate(-w / 2, -h / 2);
        if (shadow > 0) {
          const { a, b } = ctx.getTransform(),
            scale = Math.hypot(a, b);
          ctx.save();
          ctx.shadowColor = 'rgba(25,15,12,' + shadow + ')';
          ctx.shadowOffsetX = (0.9 + 0.34 * lift) * scale;
          ctx.shadowOffsetY = (2.3 + 0.9 * lift) * scale;
          ctx.shadowBlur = (2.6 + 0.9 * lift) * scale;
          ctx.fillStyle = paper;
          ctx.fill(path, 'evenodd');
          ctx.restore();
        } else {
          ctx.fillStyle = paper;
          ctx.fill(path, 'evenodd');
        }
        ctx.clip(path, 'evenodd');
        draw(w, h);
      });
      return path;
    }
    function text(str, x, y, w, h, ink, { family = 'serif', weight = 700, italic = false, tracking = 0 } = {}) {
      local(x, y, 0, () => {
        ctx.font = (italic ? 'italic ' : '') + weight + ' 100px ' + family;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        const letters = Array.from(str);
        const advance = tracking
          ? letters.reduce((sum, l) => sum + ctx.measureText(l).width + tracking, -tracking)
          : ctx.measureText(str).width;
        if (!advance) return;
        const cap = ctx.measureText('H').actualBoundingBoxAscent || 70;
        ctx.scale(w / advance, h / cap);
        ctx.fillStyle = ink;
        if (!tracking) ctx.fillText(str, 0, cap);
        else {
          let shift = 0;
          for (const letter of letters) {
            ctx.fillText(letter, shift, cap);
            shift += ctx.measureText(letter).width + tracking;
          }
        }
      });
    }
    function tape({ x, y, w, h, angle = 0, color = '#e0bd6a', opacity = 0.61, seed = 2 }) {
      const rand = sequence(seed);
      local(x, y, angle, () => {
        ctx.translate(-w / 2, -h / 2);
        const p = new Path2D();
        p.moveTo(0, 0);
        p.lineTo(w, 0);
        const count = Math.max(3, Math.round(h / 1.6));
        for (let i = 1; i <= count; i++) p.lineTo(w + (rand() - 0.5) * 6, (i * h) / count);
        p.lineTo(0, h);
        for (let i = count; i > 0; i--) p.lineTo((rand() - 0.5) * 6, ((i - 1) * h) / count);
        p.closePath();
        ctx.globalAlpha *= opacity;
        ctx.fillStyle = color;
        ctx.fill(p);
        ctx.clip(p);
        ctx.fillStyle = 'rgba(255,249,219,.62)';
        ctx.fillRect(-4, 0, w + 8, 1.3);
        ctx.fillStyle = 'rgba(78,53,26,.27)';
        ctx.fillRect(-4, h - 1, w + 8, 1);
        for (let i = 0; i < h * 0.85; i++) {
          ctx.fillStyle = rand() > 0.45 ? 'rgba(255,249,219,.14)' : 'rgba(78,53,26,.13)';
          ctx.fillRect(-5, rand() * h, w + 12, rand() * 0.8 + 0.25);
        }
        ctx.fillStyle = 'rgba(251,246,219,.25)';
        ctx.fillRect(w * 0.8, 0, 1.8, h);
        ctx.fillRect(w * 0.82, 0, 0.9, h);
      });
    }
    function fold(x, y, length, angle = 0, depth = 9) {
      local(x, y, angle, () => {
        const g = ctx.createLinearGradient(0, -depth, 0, depth);
        g.addColorStop(0, 'rgba(59,34,20,0)');
        g.addColorStop(0.48, 'rgba(59,34,20,.16)');
        g.addColorStop(0.52, 'rgba(255,252,225,.58)');
        g.addColorStop(1, 'rgba(255,252,225,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, -depth, length, 2 * depth);
      });
    }
    function cancel({
      x,
      y,
      r,
      city,
      date,
      code = '',
      ink = '#41312c',
      angle = -0.2,
      tail = 0,
      opacity = 0.8,
      seed = 39,
    }) {
      const rand = sequence(seed);
      local(x, y, angle, () => {
        ctx.scale(r / 50, r / 50);
        ctx.globalAlpha *= opacity;
        ctx.strokeStyle = ink;
        ctx.fillStyle = ink;
        for (const radius of [49, 45.4, 30.3]) {
          ctx.lineWidth = radius === 49 ? 2.3 : 1.2;
          for (let i = 0; i < 60; i++) {
            ctx.beginPath();
            ctx.arc(0, 0, radius, (tau * i) / 60, (tau * (i + 0.8 + rand() * 0.35)) / 60);
            ctx.stroke();
          }
        }
        const arc = (str, bottom) => {
          const letters = Array.from(str);
          const step = Math.min(0.32, 2.72 / Math.max(1, letters.length));
          for (const [i, letter] of letters.entries()) {
            const a = (i - (letters.length - 1) / 2) * step * (bottom ? -1 : 1);
            local(0, 0, a, () => {
              text(letter, -step * 15, bottom ? 32.5 : -43.5, step * 30, 10.5, ink, { family: 'sans-serif' });
            });
          }
        };
        arc(city, false);
        arc(code, true);
        text(date, -27, -4.8, 54, 9.6, ink, { family: 'monospace' });
        for (const sign of [-1, 1]) {
          ctx.fillRect(-27, sign * 12 - 0.8, 54, 1.6);
          ctx.beginPath();
          ctx.arc(38 * sign, 0, 2.6, 0, tau);
          ctx.fill();
        }
        if (tail) {
          ctx.lineWidth = 1.8;
          for (let row = -2; row <= 2; row++) {
            ctx.beginPath();
            for (let i = 0; i < (Math.abs(tail) * 50) / r; i += 1.5) {
              ctx.lineTo(Math.sign(tail) * (53 + i), row * 8.5 + Math.sin(i * 0.137) * 3.4);
            }
            ctx.stroke();
          }
        }
      });
    }
    function texture(amount = 0.25, seed = 81) {
      if (amount <= 0) return;
      ctx.save();
      try {
        const { a, b } = ctx.getTransform(),
          scale = Math.hypot(a, b);
        ctx.resetTransform();
        const pattern = ctx.createPattern(fibers(seed), 'repeat');
        pattern.setTransform(new DOMMatrix().scale(0.72 * scale));
        ctx.fillStyle = pattern;
        ctx.globalAlpha *= amount;
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      } finally {
        ctx.restore();
      }
    }
    return { sheet, text, tape, fold, cancel, texture };
  }
  globalThis.RezicsEphemera = Object.freeze({ create, cut, sequence });
})();

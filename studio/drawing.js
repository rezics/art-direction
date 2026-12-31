// SPDX-License-Identifier: AGPL-3.0-only
// The stage is 960 × 540. Only this adapter knows all four brush APIs.
(() => {
  'use strict';
  const W = 960,
    H = 540,
    fps = 24;
  const { PI, cos, sin, min, max } = Math,
    tau = 2 * PI;
  const styles = {
    pixel: { id: '01', name: 'Pixel art', skill: 'rezics-pixel-art' },
    paper: { id: '07', name: 'Cut paper', skill: 'rezics-cut-paper' },
    cel: { id: '16', name: 'Cel animation', skill: 'rezics-cel-animation' },
    riso: { id: '13', name: 'Risograph', skill: 'rezics-risograph' },
  };
  const scenes = {};
  const inks = {
    pixel: {
      ink: '#292238',
      night: '#343454',
      shade: '#544461',
      plum: '#914354',
      rust: '#ba4b37',
      red: '#e24f36',
      coral: '#fd7754',
      orange: '#ee8b3f',
      peach: '#ffad70',
      sand: '#ffd69b',
      gold: '#ffc052',
      sun: '#ffdf74',
      cream: '#fff0bd',
      paper: '#fffae0',
      white: '#fffcf1',
      sea: '#155663',
      teal: '#227476',
      blue: '#39959e',
      mint: '#6bbaaa',
      foam: '#a7ded1',
      sky: '#60abcc',
      mist: '#a3d2d3',
      pale: '#dce7c9',
      lilac: '#9391af',
      slate: '#516788',
      leaf: '#96b566',
      grass: '#4a9560',
      wood: '#733d48',
      umber: '#a25b45',
      rose: '#f6a395',
      blush: '#ffd2ad',
    },
    paper: {
      ink: '#102e3a',
      night: '#153c45',
      shade: '#1a5153',
      plum: '#693441',
      rust: '#a13731',
      red: '#d94736',
      coral: '#ef6642',
      orange: '#e88034',
      peach: '#ffa064',
      sand: '#ffcd8a',
      gold: '#ffb344',
      sun: '#ffd879',
      cream: '#ffe9b5',
      paper: '#fff3cf',
      white: '#fff8dd',
      sea: '#13505a',
      teal: '#1d706a',
      blue: '#2d9590',
      mint: '#66bf9e',
      foam: '#a2d9b2',
      sky: '#6ababb',
      mist: '#b1d6bd',
      pale: '#d8e1ad',
      lilac: '#a1879a',
      slate: '#3f707a',
      leaf: '#adb85c',
      grass: '#598a56',
      wood: '#73312c',
      umber: '#a25132',
      rose: '#f58068',
      blush: '#ffd5ad',
    },
    cel: {
      ink: '#242133',
      night: '#242d43',
      shade: '#3d475f',
      plum: '#7c3446',
      rust: '#ae3636',
      red: '#e94735',
      coral: '#ff7351',
      orange: '#f8903a',
      peach: '#ffb476',
      sand: '#ffda99',
      gold: '#ffc449',
      sun: '#ffe380',
      cream: '#fff0c2',
      paper: '#fff9e5',
      white: '#fffef3',
      sea: '#005577',
      teal: '#008293',
      blue: '#0c9bb0',
      mint: '#64ccbc',
      foam: '#acebea',
      sky: '#4bb6e6',
      mist: '#a6def5',
      pale: '#d6eff1',
      lilac: '#9eabd0',
      slate: '#577dad',
      leaf: '#adce5f',
      grass: '#4f9d60',
      wood: '#774036',
      umber: '#b45c3b',
      rose: '#ff9286',
      blush: '#ffd9b8',
    },
    // Spot coverage on the vermilion and blue drums, respectively.
    riso: {
      ink: [1, 1],
      night: [0.72, 1],
      shade: [0.45, 1],
      plum: [1, 0.72],
      rust: [1, 0.46],
      red: [1, 0],
      coral: [0.85, 0],
      orange: [0.69, 0],
      peach: [0.43, 0],
      sand: [0.24, 0],
      gold: [0.52, 0],
      sun: [0.31, 0],
      cream: [0.09, 0],
      paper: [0, 0],
      white: [0, 0],
      sea: [0.23, 1],
      teal: [0, 1],
      blue: [0, 0.73],
      mint: [0, 0.45],
      foam: [0, 0.19],
      sky: [0, 0.31],
      mist: [0, 0.14],
      pale: [0, 0.07],
      lilac: [0.26, 0.39],
      slate: [0, 0.58],
      leaf: [0, 0.38],
      grass: [0.28, 0.68],
      wood: [1, 0.85],
      umber: [1, 0.29],
      rose: [0.84, 0],
      blush: [0.17, 0],
    },
  };
  const clamp = (v) => min(1, max(0, v));
  const mix = (x, y, s) => x + (y - x) * s;
  const ease = (x, a, b) => {
    const s = clamp((x - a) / (b - a));
    return s * s * (3 - 2 * s);
  };
  const bump = (x, a, b, c, d) => ease(x, a, b) * (1 - ease(x, c, d));
  function noise(key) {
    let s = key >>> 0;
    return (low = 0, high = 1) => {
      s = (Math.imul(16807, s) + 12345) >>> 0;
      return mix(low, high, s / 4294967296);
    };
  }
  function path(shape) {
    if (shape instanceof Path2D) return shape;
    if (typeof shape === 'string') return new Path2D(shape);
    const p = new Path2D();
    for (let i = 0; i < shape.length; i += 2) p.lineTo(shape[i], shape[i + 1]);
    return p;
  }
  function ellipse(x, y, a, b = a, r = 0) {
    const p = new Path2D();
    p.ellipse(x, y, max(a, 0.001), max(b, 0.001), r, 0, tau);
    return p;
  }
  function rect(x, y, w, h, r = 0) {
    const p = new Path2D();
    if (r) p.roundRect(x, y, w, h, r);
    else p.rect(x, y, w, h);
    return p;
  }
  function star(x, y, r, n = 5, inner = 0.46, turn = 0) {
    const p = new Path2D();
    for (let i = 0; i < n * 2; i++) {
      const t = turn + (i * PI) / n,
        d = i % 2 ? r * inner : r;
      p.lineTo(x + d * sin(t), y - d * cos(t));
    }
    p.closePath();
    return p;
  }
  function surface(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  function drawing(ctx, style, plate, pixels) {
    const pixel = style === 'pixel',
      paper = style === 'paper',
      cel = style === 'cel',
      riso = style === 'riso';
    const scale = ctx.canvas.width / W;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    function color(name) {
      if (typeof name !== 'string' || name[0] === '#') return name;
      const v = inks[style][name];
      if (!v) throw Error('Unknown swatch ' + name);
      return riso ? plate.ink(v[plate.index]) : v;
    }
    function fill(c, p) {
      ctx.fillStyle = color(c);
      ctx.fill(path(p));
    }
    function line(c, size, p) {
      ctx.strokeStyle = color(c);
      ctx.lineWidth = size;
      ctx.stroke(path(p));
    }
    const box = (c, x, y, w, h, r = 0) => fill(c, rect(x, y, w, h, r));
    const dot = (c, x, y, a, b = a, angle = 0) => fill(c, ellipse(x, y, a, b, angle));
    function at(x, y, angle, draw, sx = 1, sy = sx) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(sx, sy);
      try {
        draw();
      } finally {
        ctx.restore();
      }
    }
    function clip(p, draw) {
      ctx.save();
      ctx.clip(path(p));
      try {
        draw();
      } finally {
        ctx.restore();
      }
    }
    function sheet(c, p, height = 5, width = 2.8, edge = 'ink') {
      if (paper) {
        RezicsPaper.cut(ctx, path(p), color(c), { gap: height, texture: 0, thickness: height > 0 ? 1.2 : 0 });
      } else {
        fill(c, p);
        if (width > 0) line(edge, pixel ? max(2.1, width * 1.12) : riso ? width * 1.3 : width, p);
      }
    }
    function gradient(x, y, u, v, list) {
      const gradient = ctx.createLinearGradient(x, y, u, v);
      for (const [n, c] of list.entries()) gradient.addColorStop(n / (list.length - 1), color(c));
      return gradient;
    }
    function glitter(x, y, r, c = 'white', edge = 'gold') {
      if (r <= 0) return;
      if (pixel) {
        const pt = new DOMPoint(x, y).matrixTransform(ctx.getTransform());
        pixels.glint(pt.x, pt.y, r / 2, color(edge), color(c));
      } else sheet(c, star(x, y, r, 4, 0.28), 3, 0);
    }
    return {
      ctx,
      pixel,
      paper,
      riso,
      cel,
      color,
      plate,
      scale,
      pixels,
      fill,
      line,
      box,
      dot,
      at,
      clip,
      sheet,
      gradient,
      glitter,
    };
  }
  function create(canvas, style) {
    if (!Object.hasOwn(styles, style)) throw Error('Unknown style ' + style);
    if (canvas.width * 9 !== canvas.height * 16) throw Error('The example stage is 16:9');
    const ctx = canvas.getContext('2d');
    const w = canvas.width,
      h = canvas.height;
    const grid = style === 'pixel' ? RezicsPixel.create(480, 270, Object.values(inks.pixel)) : null;
    const press =
      style === 'riso'
        ? RezicsRiso.create(w, h, {
            colors: ['#ff553c', '#204bbc'],
            stock: '#fff4d9',
            pitch: 7,
            pixelRatio: w / W,
          })
        : null;
    let cached, previous;
    function paint(key, frame, options = {}) {
      const scene = scenes[key];
      if (!Object.hasOwn(scenes, key) || !Number.isFinite(frame))
        throw Error('Provide a scene and a finite frame');
      const n = ((Math.floor(frame) % scene.frames) + scene.frames) % scene.frames;
      const time = n / fps;
      if (previous !== key) {
        cached = new Map();
        previous = key;
      }
      function pass(layer) {
        const g = layer?.ctx || grid?.ctx || ctx;
        const d = drawing(g, style, layer, grid);
        const id = layer?.index || 0;
        // Cache only the static, opaque part of this particular scene and plate.
        if (cached.has(id)) g.drawImage(cached.get(id), 0, 0, W, H);
        else {
          scene.background(d);
          const back = surface(g.canvas.width, g.canvas.height);
          back.getContext('2d').drawImage(g.canvas, 0, 0);
          cached.set(id, back);
        }
        scene.paint(d, time, d.cel ? RezicsCel.hold(time) : time);
        if (d.riso) {
          d.box('paper', 0, 0, W, 16);
          d.box('paper', 0, H - 16, W, 16);
          d.box('paper', 0, 0, 16, H);
          d.box('paper', W - 16, 0, 16, H);
          for (const x of [14, W - 14])
            for (const y of [14, H - 14]) RezicsRiso.registration(g, x, y, 9, layer.color);
        }
      }
      if (press) {
        press.run(pass);
        press.print(ctx, {
          offsets: [
            [0, 0],
            [w / 460, -h / 480],
          ],
          only: options.plate,
        });
      } else {
        pass();
        if (grid) grid.present(ctx);
      }
      if (press || style === 'paper') {
        ctx.save();
        ctx.setTransform(w / W, 0, 0, w / W, 0, 0);
        RezicsPaper.fibre(ctx, press ? 0.16 : 0.13, 13);
        ctx.restore();
      }
    }
    return { paint, canvas, style };
  }
  globalThis.RezicsStage = {
    W,
    H,
    fps,
    styles,
    scenes,
    create,
    clamp,
    mix,
    ease,
    bump,
    noise,
    path,
    ellipse,
    rect,
    star,
    tau,
  };
})();

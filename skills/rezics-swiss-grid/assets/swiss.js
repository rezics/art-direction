// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const face = '"Helvetica Neue", "Arial", "Liberation Sans", sans-serif';
  // Work in graphemes so that a fallback break keeps combining marks and emoji intact.
  const segmenter = new Intl.Segmenter('und', { granularity: 'grapheme' });
  const clusters = (text) => Array.from(segmenter.segment(text), (part) => part.segment);
  const eastern = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}、。！？：；，]/u;
  const opens = /[「『（〔［【《〈“‘([]/u;
  const closes = /[、。！？：；，」』）〕］】》〉”’.,!?;:)\]ー]/u;
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const smooth = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n));

  function words(paragraph) {
    const result = [];
    let gap = '',
      prev = '';
    for (const char of clusters(paragraph)) {
      if (/^[ \t]$/.test(char)) {
        gap = result.length ? ' ' : '';
        continue;
      }
      const boundary = eastern.test(prev) || eastern.test(char) || /[-/]/u.test(prev);
      if (!result.length || gap || (boundary && !opens.test(prev) && !closes.test(char))) {
        result.push({ gap, value: char });
      } else {
        result[result.length - 1].value += char;
      }
      prev = char;
      gap = '';
    }
    return result;
  }

  function compose(ctx, { font, spacing }) {
    ctx.font = font;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fontKerning = 'normal';
    ctx.letterSpacing = spacing + 'px';
    ctx.wordSpacing = '0px';
  }

  function checkBox({ x, y, w, h }) {
    if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) {
      throw new RangeError('Use finite coordinates and positive field dimensions');
    }
  }

  function fit(ctx, text, box, options = {}) {
    checkBox(box);
    const {
      family = face,
      weight = 400,
      style = 'normal',
      tracking = 0,
      leading = 1.08,
      align = 'left',
      valign = 'center',
      step = 0,
      origin = 0,
      wrap = true,
      min = 8,
      max = 2 * box.h,
      maxLines = Infinity,
    } = options;
    if (
      ![min, max, tracking, leading, step, origin].every(Number.isFinite) ||
      min <= 0 ||
      leading <= 0 ||
      step < 0 ||
      Math.floor(max) < Math.ceil(min) ||
      (maxLines !== Infinity && !(Number.isInteger(maxLines) && maxLines >= 1))
    ) {
      throw new RangeError('Invalid type range, leading or baseline grid');
    }
    const paragraphs = String(text).replace(/\r\n?/g, '\n').split('\n');
    const tokens = wrap ? paragraphs.map(words) : null;

    function attempt(size) {
      const type = { font: style + ' ' + weight + ' ' + size + 'px ' + family, spacing: tracking * size, size };
      compose(ctx, type);
      function measure(value) {
        const m = ctx.measureText(value);
        return {
          text: value,
          left: m.actualBoundingBoxLeft,
          advance: m.width,
          w: m.actualBoundingBoxRight + m.actualBoundingBoxLeft,
          above: Math.max(0, m.actualBoundingBoxAscent),
          below: Math.max(0, m.actualBoundingBoxDescent),
        };
      }
      const lines = [];
      const lineLimit = Math.min(maxLines, 1 + Math.floor(box.h / (size * leading)));
      for (let index = 0; index < paragraphs.length; index++) {
        const raw = paragraphs[index];
        if (!wrap || !tokens[index].length || measure(raw).w <= box.w) {
          const single = measure(raw);
          if (single.w > box.w) return null;
          lines.push(single);
        } else {
          let current = '',
            join = '';
          const push = () => lines.push({ ...measure(current), join });
          for (const { gap, value } of tokens[index]) {
            const next = current ? current + gap + value : value;
            if (measure(next).w <= box.w) {
              current = next;
              continue;
            }
            if (current) push();
            join = gap;
            current = value;
            if (measure(value).w > box.w) {
              current = '';
              for (const char of clusters(value)) {
                if (measure(current + char).w > box.w) {
                  if (!current || opens.test(current.at(-1)) || closes.test(char)) return null;
                  push();
                  join = '';
                  current = '';
                }
                current += char;
                if (lines.length >= lineLimit) return null;
              }
            }
            if (lines.length >= lineLimit) return null;
          }
          push();
        }
        if (lines.length > lineLimit) return null;
      }
      if (lines.some((line) => line.w > box.w)) return null;
      const gap = lines.reduce(
        (distance, line, i) => (i ? Math.max(distance, lines[i - 1].below + line.above) : distance),
        leading * size,
      );
      const pitch = step ? Math.ceil(gap / step) * step : gap;
      const span = (lines.length - 1) * pitch;
      const first = box.y + lines[0].above;
      const last = box.y + box.h - lines[lines.length - 1].below - span;
      if (last < first) return null;
      const anchor = valign === 'top' ? first : valign === 'bottom' ? last : (first + last) / 2;
      let baseline = anchor;
      if (step) {
        const start = Math.ceil((first - origin) / step);
        const end = Math.floor((last - origin) / step);
        if (end < start) return null;
        baseline = origin + step * Math.min(end, Math.max(start, Math.round((anchor - origin) / step)));
      }
      for (let index = 0; index < lines.length; index++) {
        const line = lines[index];
        const free = box.w - line.w;
        const x = box.x + (align === 'center' ? free / 2 : align === 'right' ? free : 0);
        line.x = x + line.left;
        line.y = baseline + index * pitch;
        line.ink = { x, y: line.y - line.above, w: line.w, h: line.above + line.below };
      }
      return { ...type, pitch, lines, box: { ...box } };
    }

    ctx.save();
    try {
      let lo = Math.ceil(min),
        hi = Math.floor(max);
      let best = attempt(hi);
      if (best) return best;
      hi--;
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        const layout = attempt(mid);
        if (layout) {
          best = layout;
          lo = mid + 1;
        } else hi = mid - 1;
      }
      if (!best)
        throw new RangeError('Copy exceeds its field at the minimum size. Increase the field or reflow the copy.');
      return best;
    } finally {
      ctx.restore();
    }
  }

  function grid(
    w,
    h,
    {
      columns = w < h ? 6 : 12,
      rows = w < h ? 12 : 6,
      margin = Math.min(w, h) / 15,
      gutter = margin / 2,
      gap = gutter,
      step = 6,
    } = {},
  ) {
    const field = { x: margin, y: margin, w: w - 2 * margin, h: h - 2 * margin };
    checkBox(field);
    const cw = (field.w - (columns - 1) * gutter) / columns;
    const rh = (field.h - (rows - 1) * gap) / rows;
    if (!(
      Number.isInteger(columns) &&
      Number.isInteger(rows) &&
      columns > 0 &&
      rows > 0 &&
      margin >= 0 &&
      gutter >= 0 &&
      gap >= 0 &&
      cw > 0 &&
      rh > 0 &&
      Number.isFinite(step) &&
      step > 0
    )) {
      throw new RangeError('Invalid grid count, margin, gutter or baseline');
    }
    function cell(col, row, wide = 1, tall = 1) {
      if (
        ![col, row, wide, tall].every(Number.isInteger) ||
        col < 0 ||
        row < 0 ||
        wide < 1 ||
        tall < 1 ||
        col + wide > columns ||
        row + tall > rows
      ) {
        throw new RangeError('Cell falls outside the grid');
      }
      return {
        x: margin + col * (cw + gutter),
        y: margin + row * (rh + gap),
        w: wide * cw + (wide - 1) * gutter,
        h: tall * rh + (tall - 1) * gap,
      };
    }
    const snap = (y) => margin + step * Math.round((y - margin) / step);
    return { field, cell, snap, columns, rows, margin, gutter, gap, cw, rh, step, origin: margin };
  }

  function draw(ctx, layout, { fill = '#19191a', dx = 0, dy = 0 } = {}) {
    ctx.save();
    try {
      compose(ctx, layout);
      ctx.fillStyle = fill;
      for (const line of layout.lines) ctx.fillText(line.text, line.x + dx, line.y + dy);
    } finally {
      ctx.restore();
    }
  }

  function overprint(ctx, box, paint) {
    checkBox(box);
    const clip = new Path2D();
    clip.rect(box.x, box.y, box.w, box.h);
    ctx.save();
    try {
      ctx.clip(clip);
      paint(ctx);
    } finally {
      ctx.restore();
    }
  }

  function strips(ctx, box, options, paint) {
    checkBox(box);
    const {
      count = 6,
      axis = 'x',
      progress = 1,
      stagger = 0.48,
      reverse = false,
      alternate = false,
      travel = 0,
    } = options;
    if (
      !Number.isInteger(count) ||
      count < 1 ||
      !['x', 'y'].includes(axis) ||
      ![progress, stagger, travel].every(Number.isFinite) ||
      stagger < 0 ||
      stagger >= 1
    ) {
      throw new RangeError('Invalid strip count, axis, progress, stagger or travel');
    }
    if (progress <= 0) return;
    const vertical = axis === 'y';
    const distance = vertical ? box.h : box.w;
    const depth = vertical ? box.w : box.h;
    // Snap only the joins. The outer edges must respect the supplied field.
    const m = ctx.getTransform();
    const scale = vertical ? m.a : m.d;
    const start = vertical ? box.x * m.a + m.e : box.y * m.d + m.f;
    function edge(i) {
      const u = (i * depth) / count;
      if (m.b || m.c || !scale || !i || i === count) return u;
      return Math.min(depth, Math.max(0, (Math.round(start + u * scale) - start) / scale));
    }
    const lag = count > 1 ? stagger : 0;
    for (let i = 0; i < count; i++) {
      const order = reverse ? count - 1 - i : i;
      const t = smooth((progress - (lag * order) / Math.max(count - 1, 1)) / (1 - lag));
      if (!t) continue;
      const back = alternate && i % 2 === 1;
      const offset = back ? distance * (1 - t) : 0;
      const a = edge(i);
      const b = edge(i + 1);
      if (b <= a) continue;
      const slice = vertical
        ? { x: box.x + a, y: box.y + offset, w: b - a, h: t * distance }
        : { x: box.x + offset, y: box.y + a, w: t * distance, h: b - a };
      overprint(ctx, slice, (c) => {
        const shift = (back ? 1 : -1) * travel * (1 - t);
        c.translate(vertical ? 0 : shift, vertical ? shift : 0);
        paint(c, i, t);
      });
    }
  }

  globalThis.RezicsSwiss = Object.freeze({ grid, fit, draw, overprint, strips });
})();

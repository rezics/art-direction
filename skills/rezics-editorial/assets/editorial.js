// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const face = '"Times New Roman", "Liberation Serif", serif';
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
          const from = lines.length;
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
          // Move complete tokens across a soft break only when both lines improve together.
          if (options.balance !== false) {
            for (let i = lines.length - 1; i > from; i--) {
              let lower = lines[i];
              const parts = words(lines[i - 1].text);
              while (parts.length > 1) {
                const moved = parts.pop();
                const upper = measure(parts.map((p) => p.gap + p.value).join(''));
                const trial = measure(moved.value + lower.join + lower.text);
                if (trial.w > box.w || Math.abs(upper.w - trial.w) >= Math.abs(lines[i - 1].w - lower.w)) break;
                upper.join = lines[i - 1].join;
                trial.join = moved.gap;
                lines[i - 1] = upper;
                lines[i] = lower = trial;
              }
            }
          }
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

  function folio(
    w,
    h,
    {
      margin = Math.round(Math.min(w, h) / 12),
      columns = w < h ? 4 : 8,
      gutter = Math.round(margin * 0.44),
      step = 6,
    } = {},
  ) {
    const field = { x: margin, y: margin, w: w - margin * 2, h: h - margin * 2 };
    checkBox(field);
    const width = (field.w - gutter * (columns - 1)) / columns;
    if (!(
      Number.isInteger(columns) &&
      columns >= 1 &&
      margin >= 0 &&
      gutter >= 0 &&
      width > 0 &&
      Number.isFinite(step) &&
      step > 0
    )) {
      throw new RangeError('Invalid margins, columns or baseline step');
    }
    const rows = Math.floor(field.h / step);
    function span(first = 0, count = columns - first, row = 0, height = rows - row) {
      if (
        ![first, count, row, height].every(Number.isInteger) ||
        first < 0 ||
        count < 1 ||
        row < 0 ||
        height < 1 ||
        first + count > columns ||
        row + height > rows
      ) {
        throw new RangeError('Span falls outside the folio');
      }
      return {
        x: margin + first * (width + gutter),
        y: margin + step * row,
        w: count * width + (count - 1) * gutter,
        h: height * step,
      };
    }
    return {
      field,
      columns,
      rows,
      gutter,
      width,
      step,
      origin: margin,
      span,
      snap: (y) => margin + Math.round((y - margin) / step) * step,
    };
  }

  function reveal(ctx, box, fraction, direction, paint) {
    checkBox(box);
    const t = clamp(fraction);
    if (t === 0) return;
    const { x, y, w, h } = box;
    const vertical = direction === 'up' || direction === 'down';
    const path = new Path2D();
    path.rect(
      direction === 'left' ? x + w * (1 - t) : x,
      direction === 'up' ? y + h * (1 - t) : y,
      vertical ? w : w * t,
      vertical ? h * t : h,
    );
    ctx.save();
    try {
      ctx.clip(path);
      paint(ctx);
    } finally {
      ctx.restore();
    }
  }

  function draw(
    ctx,
    layout,
    { fill = '#241c1a', progress = 1, trail = 0.3, lift = 0.75, stroke, lineWidth = 1 } = {},
  ) {
    ctx.save();
    try {
      compose(ctx, layout);
      if (fill) ctx.fillStyle = fill;
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
      }
      const lag = layout.lines.length > 1 ? clamp(trail) * 0.98 : 0;
      for (const [i, line] of layout.lines.entries()) {
        const t = smooth((progress - (lag * i) / Math.max(1, layout.lines.length - 1)) / (1 - lag));
        if (t === 0 || !line.ink.h) continue;
        function print() {
          const y = line.y + (1 - t) * lift * line.ink.h;
          if (stroke) ctx.strokeText(line.text, line.x, y);
          if (fill) ctx.fillText(line.text, line.x, y);
        }
        if (t === 1) print();
        else {
          const { x, y, w, h } = line.ink;
          const pad = 1 + (stroke ? lineWidth : 0);
          reveal(ctx, { x: x - pad, y: y - pad, w: w + 2 * pad, h: h + 2 * pad }, t, 'up', print);
        }
      }
    } finally {
      ctx.restore();
    }
  }

  function rule(ctx, x1, y1, x2, y2, { ink = '#241c1a', weight = 1, progress = 1 } = {}) {
    const t = clamp(progress);
    const path = new Path2D();
    path.moveTo(x1, y1);
    path.lineTo(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.lineWidth = weight;
    ctx.stroke(path);
    ctx.restore();
  }

  globalThis.RezicsEditorial = Object.freeze({ folio, fit, draw, reveal, rule });
})();

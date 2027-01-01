// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const { Pattern, contour, resample, rows, crossbars } = globalThis.RezicsEmbroidery;
  function check(condition, detail) {
    if (!condition) throw Error('Embroidery · ' + detail);
  }
  const arch = contour('M0 0 Q10 -10 20 0 C30 10 40 10 50 0Z', 0.5);
  check(
    arch.some((p) => p[1] < -4.95) && arch.some((p) => p[1] > 7.45) && arch.at(-1)[0] === 0,
    'flattened contours must keep quadratic and cubic extrema and the closing point',
  );

  const seam = resample(
    [
      [0, 0],
      [1, 0],
      [1, 0],
      [20, 0],
      [20, 20],
    ],
    5,
  );
  check(
    seam.length === 9 && seam[4][0] === 20 && seam[5][1] === 5,
    'a duplicate anchor changed the piercing distances',
  );
  const bars = crossbars('M12 10 L42 10', { pitch: 3, width: (t) => 4 + 8 * t });
  check(
    bars[0][0][1] === 8 && bars.at(-1)[1][1] === 16 && bars.every(([a, b]) => a[0] === b[0]),
    'satin bars should stay normal while the seam tapers',
  );

  const field = 'M0 0 L12 0 L12 20 L24 20 L24 0 L36 0 L36 32 L0 32Z';
  const horizontal = rows(field, { angle: 0, pitch: 2, span: 100 });
  check(
    horizontal.length === 26 && !horizontal.some(([a, b]) => a[1] < 20 && a[0] < 24 && b[0] > 12),
    'a fill bridged the open bay in a concave contour',
  );
  const vertical = rows(field, { angle: 90, pitch: 2, span: 9 });
  check(
    vertical.length && vertical.every(([a, b]) => Math.abs(a[0] - b[0]) < 1e-8 && b[1] - a[1] < 14),
    'turning the grain lost the span limit',
  );

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 48;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  const cloth = new Pattern(2)
    .fill(field, '#cf6238', { when: [4, 10] })
    .satin(field, '#2b4b65', { when: [10, 12], closed: true, width: 4 });
  const panelCopy = cloth.paths();
  const startX = panelCopy[0].lines[0][0][0];
  panelCopy[0].lines[0][0][0] += 20;
  panelCopy[1].when[1] = 99;
  const rest = cloth.paths();
  check(
    rest[0].lines[0][0][0] === startX &&
      rest[1].when[1] === 12 &&
      rest[0].color === '#cf6238' &&
      rest[0].thread === 2,
    'reprojecting a moving panel changed the original piercing plan',
  );
  function sew(progress) {
    g.clearRect(0, 0, 48, 48);
    g.save();
    g.translate(6, 6);
    cloth.paint(g, { progress });
    g.restore();
    return g.getImageData(0, 0, 48, 48).data;
  }
  const empty = sew(1),
    partial = sew(6),
    full = sew(12),
    back = sew(6);
  const coverage = (data) => data.filter((value, i) => i % 4 === 3 && value > 0).length;
  check(
    coverage(empty) === 0 && coverage(partial) > 0 && coverage(full) > coverage(partial),
    'scheduled stitches should add coverage in sequence',
  );
  check(
    partial.every((v, i) => v === back[i]),
    'seeking backward altered an earlier stitch pass',
  );
  const panel = new Pattern(3).fill(field, '#773d45');
  function lit(angle) {
    g.clearRect(0, 0, 48, 48);
    panel.paint(g, { cacheScale: 2, light: angle });
    return g.getImageData(0, 0, 48, 48).data;
  }
  const across = lit(90),
    along = lit(0),
    restored = lit(90);
  check(
    across.some((v, i) => v !== along[i]) && across.every((v, i) => v === restored[i]),
    'a finished panel must update its glints when the light turns',
  );
};

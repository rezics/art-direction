// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const { create, sheet } = globalThis.RezicsGraphite;
  const c = sheet(160, 80, 2);
  const clear = () => c.clearRect(0, 0, 160, 80);
  const alpha = (x, y, w, h) => c.getImageData(x * 2, y * 2, w * 2, h * 2).data.filter((_, i) => i % 4 === 3);
  const total = (...box) => alpha(...box).reduce((a, b) => a + b, 0);
  const draw = (progress) =>
    create(c, 69).line(
      [
        [8, 40, 0.08],
        [80, 40, 1],
        [152, 40, 0],
      ],
      { progress, width: 12 },
    );
  draw(0.5);
  if (total(90, 0, 70, 80) || total(60, 0, 10, 80) < 2 * total(8, 0, 10, 80))
    throw Error('The stroke lost pressure or ran past the playhead');
  clear();
  const polygon = [
    [10, 10],
    [142, 10],
    [10, 70],
  ];
  const hatch = () => create(c, 47).hatch(polygon, { spacing: 2 });
  hatch();
  const first = alpha(0, 0, 160, 80);
  if (!total(20, 20, 32, 25) || total(115, 40, 40, 30)) throw Error('Hatching failed to follow the triangle');
  clear();
  draw(1);
  clear();
  hatch();
  if (alpha(0, 0, 160, 80).some((v, i) => v !== first[i]))
    throw Error('Replaying seeded hatching changed the marks');
  clear();
  const p = create(c, 6);
  p.smudge([
    [40, 40],
    [140, 40],
  ]);
  if (total(0, 0, 160, 80)) throw Error('A clean blending stump generated pigment');
  p.line(
    [
      [30, 40],
      [130, 40],
    ],
    { width: 3, opacity: 1 },
  );
  p.smudge(
    [
      [30, 44],
      [130, 44],
    ],
    { width: 22, drag: [0, 7], blur: 1 },
  );
  if (!total(40, 46, 70, 3)) throw Error('A smudge did not transfer graphite in the drag direction');
  const dark = total(30, 37, 80, 6);
  p.lift(
    [
      [20, 40],
      [145, 40],
    ],
    { width: 12, opacity: 1 },
  );
  if (total(30, 37, 80, 6) > dark * 0.4 || c.globalCompositeOperation !== 'source-over')
    throw Error('A lift must erase pigment and release the eraser');
};

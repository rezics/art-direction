// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const { create } = globalThis.RezicsInk;
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 80;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  const clear = () => c.clearRect(0, 0, 160, 80);
  const alpha = (x, y, w, h) => c.getImageData(x, y, w, h).data.filter((_, i) => i % 4 === 3);
  const total = (...box) => alpha(...box).reduce((a, b) => a + b, 0);
  const pen = (dry, progress = 1) =>
    create(c, 82).stroke(
      [
        [6, 40, 2],
        [84, 40, 34],
        [150, 40, 0],
      ],
      { dry, progress, bleed: 0 },
    );
  pen(0, 0.5);
  if (total(90, 0, 70, 80) || total(65, 0, 10, 80) < 4 * total(6, 0, 10, 80))
    throw Error('Travel or pressure was lost');
  clear();
  pen(0);
  const wet = total(0, 0, 160, 80);
  clear();
  pen(0.97);
  const dry = total(0, 0, 160, 80);
  if (!(dry > 0 && dry < wet * 0.72)) throw Error('Dry ink must expose paper between the hairs');
  const bloom = (seed) => create(c, seed).bloom(80, 40, 43, 24, { bleed: 4 });
  clear();
  bloom(17);
  const first = alpha(0, 0, 160, 80);
  clear();
  bloom(99);
  if (alpha(0, 0, 160, 80).every((a, i) => a === first[i])) throw Error('The bloom edge ignored the seed');
  clear();
  bloom(17);
  if (alpha(0, 0, 160, 80).some((a, i) => a !== first[i])) throw Error('Replaying a bloom changed its edge');
  clear();
  const bank = [
    [40, 20],
    [120, 20],
    [120, 60],
    [40, 60],
  ];
  create(c).wash(bank, { edge: 0, bleed: 0 });
  if (total(10, 5, 30, 65)) throw Error('An unbled edge spread beyond its bank');
  clear();
  create(c).wash(bank, { edge: 0, bleed: 5 });
  if (!total(10, 5, 30, 65)) throw Error('A wet edge must spread beyond its bank');
};

// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const { block, bokashi, mask, knife, grain } = globalThis.RezicsWoodblock;
  const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const read = (x, y) => g.getImageData(x, y, 1, 1).data;
  const box = [0, 0, 50, 40];
  const path = 'M5 4h20v30H5Z';
  g.fillStyle = 'white';
  g.fillRect(...box);
  const ink = bokashi(
    g,
    [0, 5, 0, 32],
    [
      [0, '#f00'],
      [1, '#00f'],
    ],
  );
  block(g, path, ink, { register: [8, 0], key: 'black', weight: 2 });
  if (read(5, 12)[0] || read(8, 12)[1] !== 255 || read(29, 7)[0] < 200 || read(29, 28)[2] < 200)
    throw Error('Colour and gradient must travel together while the key stays fixed');
  mask(g, path, () =>
    block(
      g,
      knife([
        [0, 20, 0],
        [15, 20, 12],
        [35, 20, 0],
      ]),
      'lime',
    ),
  );
  if (read(15, 24)[1] < 250 || read(27, 20)[1] || read(15, 10)[1]) throw Error('Blade width or clipping is wrong');
  block(g, 'M0 0h50v40H0Z', 'yellow', { overprint: true });
  if (read(29, 28)[2] || read(29, 28)[0] > 80 || read(45, 12)[2])
    throw Error('Overprint must multiply pigments and respect clip restoration');
  function sheet(seed) {
    g.clearRect(...box);
    grain(g, box, 1, seed);
    return g.getImageData(...box).data;
  }
  const a = sheet(8),
    b = sheet(9),
    c = sheet(8);
  if (!a.some((v, i) => v !== b[i]) || !a.every((v, i) => v === c[i]))
    throw Error('Paper must be repeatable across unrelated impressions');
};

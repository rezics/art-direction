// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const { plate, cut, hatch, roll } = globalThis.RezicsLinocut;
  const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const pixel = (x, y) => g.getImageData(x, y, 1, 1).data;
  const box = [0, 0, 100, 80];
  const ground = 'M10 10h80v60H10Z';
  g.fillStyle = 'red';
  g.fillRect(...box);
  const swath = (tool) => cut([11, 30], [48, 30], [85, 30], 20, { tool, chatter: 0 });
  plate(g, ground, 'black', () => {
    plate(g, swath('v'), 'white');
    plate(g, cut([0, 60], [40, 60], [100, 60], 10, { tool: 'flat' }), 'white');
  });
  if (pixel(13, 36)[0] || !pixel(65, 36)[0] || pixel(5, 60)[1] || !pixel(50, 60)[1])
    throw Error('The V should widen inside the silhouette and the flat edge should clip');
  plate(g, swath('u'), 'white');
  if (!pixel(13, 36)[1] || !pixel(8, 30)[1]) throw Error('U tool needs an open shoulder and a rounded end');
  function impression(seed, shift) {
    g.clearRect(0, 0, 150, 100);
    g.save();
    g.translate(shift, 0);
    hatch(g, ground, box, 'black', { seed, angle: 0.28 });
    g.restore();
    return g.getImageData(shift, 0, 100, 80).data;
  }
  const a = impression(2, 0),
    b = impression(3, 0),
    c = impression(2, 28);
  if (!a.some((v, i) => v !== b[i]) || !a.every((v, i) => Math.abs(v - c[i]) < 4))
    throw Error('Cuts must depend on seed and travel with a translated block');
  let caught = false;
  try {
    hatch(g, ground, box, 'black', { spacing: 0 });
  } catch (error) {
    caught = error instanceof RangeError;
  }
  if (!caught) throw Error('Zero spacing must fail before generating a field');
  g.clearRect(...box);
  roll(g, box, 0);
  if (g.getImageData(...box).data.some((v) => v)) throw Error('Zero wear must leave the surface intact');
};

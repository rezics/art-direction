// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  globalThis.verifyBrush = () => {
    const { create, recession } = globalThis.RezicsLithograph;
    const canvas = document.createElement('canvas');
    canvas.width = 146;
    canvas.height = 80;
    const c = canvas.getContext('2d', { willReadFrequently: true });
    const p = create(c, { inks: { red: '#ff0000' }, shifts: { red: [5, 2] } });
    const px = (x, y) => c.getImageData(x, y, 1, 1).data;
    const assert = (ok, why) => {
      if (!ok) throw new Error(why);
    };
    p.title('O', 0, 0, 50, 70, 'red');
    assert(px(9, 35)[0] === 255 && px(3, 35)[3] === 0, 'The red stone must move by five units.');
    assert(px(30, 37)[3] === 0, 'The letter counter must expose the paper.');
    p.mask([62, 0, 100, 0, 100, 80, 62, 80], () => p.oval(99, 40, 20, 20, '#000'));
    assert(px(95, 40)[3] === 255 && !px(105, 40)[3], 'The edge of a masked ink bled.');
    p.fill('M110 0h5v80h-5Z', '#012345');
    assert(px(111, 4)[2] === 69, 'A previous mask or registration leaked.');
    const project = recession(100, 20, 0.5);
    const [x, y, k] = project(20, 60, 2);
    assert(x === 60 && y === 40 && k === 0.5, 'Incorrect projected position or size.');
    function impression(seed) {
      c.clearRect(0, 0, 146, 80);
      p.tooth(0.35, seed);
      return canvas.toDataURL();
    }
    const first = impression(7);
    assert(first !== impression(9) && first === impression(7), 'Stone grain must depend only on the seed.');
  };
})();

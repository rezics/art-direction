// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  globalThis.verifyBrush = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 140;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const p = globalThis.RezicsEphemera.create(ctx);
    const px = (x, y) => ctx.getImageData(x, y, 1, 1).data;
    const assert = (ok, why) => {
      if (!ok) throw new Error(why);
    };
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(0, 0, 160, 140);
    p.sheet({ x: 80, y: 70, w: 100, h: 80, punches: [[50, 40, 11]], shadow: 0, nick: 12 }, () => {
      ctx.fillStyle = '#00ff00';
      ctx.fillRect(-40, -40, 180, 160);
    });
    assert(px(80, 70)[0] === 255 && px(94, 70)[1] === 255, 'A punched sheet must reveal the layer below.');
    assert(px(34, 70)[0] === 255 && px(33, 47)[1] === 255, 'The ticket bite must clip its own printing.');
    assert(px(16, 40)[0] === 255, 'The sheet allowed ink outside the edge.');
    p.tape({ x: 80, y: 70, w: 50, h: 20, color: '#0000ff', opacity: 0.45 });
    const mix = px(80, 70);
    assert(mix[0] > 60 && mix[2] > 60, 'The tape should let underprinting through.');
    function impression(seed) {
      ctx.clearRect(0, 0, 160, 140);
      p.sheet({ x: 80, y: 70, w: 95, h: 100, rough: 7, seed, angle: 0.25 });
      p.cancel({ x: 50, y: 60, r: 35, city: 'FERRY', date: '24 MAY', tail: 70, seed });
      return canvas.toDataURL();
    }
    const first = impression(11);
    assert(first !== impression(24) && first === impression(11), 'The cut must repeat exactly for the same seed.');
    assert(
      ctx.getTransform().isIdentity && ctx.globalAlpha === 1,
      'The brush changed the outer transform or opacity.',
    );
  };
})();

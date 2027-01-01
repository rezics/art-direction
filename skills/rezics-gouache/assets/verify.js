// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const { plate, mix, ramp } = globalThis.RezicsGouache;
  const check = (ok, message) => {
    if (!ok) throw Error('Gouache ' + message);
  };
  check(mix('#517c83', '#b7c88f', -0.5) === '#517c83', 'clamp at cool stop');
  check(ramp(['#923800', '#c15404', '#ffd27f'], 0.5) === '#c15404', 'middle pigment');
  const pixels = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  const make = (seed) =>
    pixels(
      plate(
        128,
        80,
        1,
        (p) => {
          p.wash(
            [
              [-10, -10],
              [142, -10],
              [142, 95],
              [-10, 95],
            ],
            ['#2e495c', '#fad19b'],
            { angle: 0.23, size: 14 },
          );
          p.fan(48, 60, -1.6, 38, 8, ['#578353', '#c5c857']);
          p.shaft(8, -4, 118, 88, 19, '#fce2ba');
        },
        seed,
      ),
    );
  const one = make(1),
    again = make(1),
    other = make(2);
  check(
    one.every((v, i) => v === again[i]),
    'same seed must rebuild the same plate',
  );
  check(
    one.some((v, i) => v !== other[i]),
    'tooth must vary with seed',
  );
  check(
    one.every((v, i) => i % 4 !== 3 || v === 255),
    'opaque ground has holes',
  );
  // Bristle density and animated widths must never scramble the layout.
  function position(tooth, width) {
    let next;
    plate(
      60,
      60,
      1,
      (p) => {
        p.wash(
          [
            [1, 0],
            [55, 4],
            [39, 44],
            [5, 50],
          ],
          '#bf4348',
        );
        p.pull(14, 37, 52, 8, width, '#2b3a53');
        next = p.random();
      },
      31,
      tooth,
    );
    return next;
  }
  check(position(0.25, 6) === position(1.4, 19), 'surface changes moved the next landmark');
  const tapered = pixels(
    plate(100, 64, 1, (p) => {
      p.pull(10, 32, 90, 32, 27, '#1c374e', { heel: 1, tip: 0, dry: 0 });
    }),
  );
  const load = (x) => {
    let total = 0;
    for (let y = 0; y < 64; y++) total += tapered[(100 * y + x) * 4 + 3] / 255;
    return total;
  };
  check(load(22) > 20 && load(84) < 9 && load(96) === 0, 'pressure release failed');
};

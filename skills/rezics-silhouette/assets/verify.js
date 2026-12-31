// SPDX-License-Identifier: AGPL-3.0-only
globalThis.verifyBrush = () => {
  const S = globalThis.RezicsSilhouette;
  const check = (ok, why) => {
    if (!ok) throw Error(why);
  };
  const close = (a, b) => Math.abs(a - b) < 1e-7;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 84;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  const alpha = (x, y) => g.getImageData(x, y, 1, 1).data[3];

  // The rim stays clean where an opening passes through the leather.
  S.plate(g, 'M12 12 H48 V48 H12Z', '#123', [S.disk(44, 26, 12), S.slit(13, 18, 30, 18, 8)]);
  check(
    alpha(24, 37) === 255 && !alpha(44, 26) && !alpha(52, 26) && !alpha(22, 18),
    'A pierce left an island or failed to transmit light',
  );

  for (const side of [-1, 1]) {
    for (const [x, y, a, b, clamped] of [
      [25, 28, 16, 20, false],
      [8, 10, 14, 14, false],
      [11, 10, 11, 21, true],
      [80, 50, 12, 12, true],
    ]) {
      const p = S.reach([8, 10], [x, y], a, b, side);
      check(p.clamped === clamped, 'Reach reported the wrong domain');
      if (!clamped) check(close(p.tip[0], x) && close(p.tip[1], y), 'The contact moved');
      const joint = (v) => (c) => {
        const m = c.getTransform();
        check(close(m.e, v[0]) && close(m.f, v[1]), 'The rendered pivot differs from the solved pivot');
      };
      S.limb(g, p, {
        upper: joint(p.root),
        lower: joint(p.elbow),
        tilt: 0.42,
        end(c) {
          joint(p.tip)(c);
          check(close(c.getTransform().b, Math.sin(0.42)), 'The end inherited the elbow angle');
        },
      });
    }
  }

  g.clearRect(0, 0, 84, 84);
  g.scale(2, 2);
  S.mask(g, 'M0 0 H24 V42 H0 Z', () =>
    S.project(g, 0, 0.5, (q) => {
      q.fillRect(4, 6, 14, 5);
      q.fillRect(12, 6, 20, 5);
    }),
  );
  check(
    Math.abs(alpha(10, 17) - 128) <= 1 && alpha(10, 17) === alpha(30, 17) && !alpha(56, 17),
    'Shadow opacity, transforms or masking failed at a joint',
  );
  g.clearRect(0, 0, 42, 42);
  S.project(g, 0, 1, () => {});
  check(!alpha(30, 17), 'Stale shadow persisted after a seek');
  const key = [
    [0, 0],
    [3, 7],
    [9, 7],
    [14, -1],
  ];
  check(
    S.cue(4.2, key) === 7 && S.cue(1.5, key) === 3.5 && S.cue(27, key) === -1,
    'Timing missed a hold, midpoint or final pose',
  );
};

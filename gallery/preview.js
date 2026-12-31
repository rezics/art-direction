// SPDX-License-Identifier: AGPL-3.0-only
// Keep only one active canvas in the catalogue. A short hover makes no requests.
(() => {
  'use strict';
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = new Map();
  let token = 0,
    job = Promise.resolve(),
    active,
    pending,
    request;
  function script(src) {
    return new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      tag.src = src;
      tag.onload = resolve;
      tag.onerror = () => reject(Error('Failed to open ' + src));
      document.head.append(tag);
    });
  }
  function load(p) {
    if (!scenes.has(p.id)) {
      const path = 'skills/' + p.folder + '/assets/';
      const ready = job.then(async () => {
        await script(path + p.id + '.js');
        await script(path + 'studies.js');
        const d = globalThis.RezicsStudy;
        if (d.id !== p.id) throw Error('Unexpected study');
        return d;
      });
      scenes.set(p.id, ready);
      job = ready.catch(() => scenes.delete(p.id));
    }
    return scenes.get(p.id);
  }
  function stop() {
    clearTimeout(pending);
    cancelAnimationFrame(request);
    token++;
    active = null;
    canvas.remove();
  }
  function start(plate, p) {
    stop();
    if (media.matches) return;
    active = plate;
    const call = token;
    pending = setTimeout(async () => {
      try {
        const d = await load(p);
        if (call !== token) return;
        const clip = d.clips[0],
          params = Object.fromEntries(d.controls.map((c) => [c.id, c.value]));
        const start = performance.now();
        let frame;
        const paint = (now) => {
          if (call !== token) return;
          const count = Math.floor((now - start) * 0.024);
          if (count >= clip.frames) {
            stop();
            return;
          }
          const n = (clip.hero + count) % clip.frames;
          if (frame !== n) {
            ctx.save();
            ctx.beginPath();
            try {
              clip.paint(ctx, n, params, false);
            } finally {
              ctx.restore();
            }
            frame = n;
          }
          request = requestAnimationFrame(paint);
        };
        plate.querySelector('.image').append(canvas);
        paint(start);
      } catch (e) {
        if (active === plate) stop();
        console.error(e);
      }
    }, 180);
  }
  for (const p of globalThis.ArtLibrary.index) {
    const plate = document.getElementById(p.id);
    const button = plate.querySelector('.work');
    for (const event of ['pointerenter', 'focus'])
      button.addEventListener(event, (e) => {
        if (e.pointerType === 'touch') return;
        start(plate, p);
      });
    for (const event of ['pointerleave', 'blur'])
      button.addEventListener(event, () => {
        if (active === plate) stop();
      });
  }
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') stop();
  });
  document.addEventListener('visibilitychange', stop);
  media.addEventListener('change', stop);
})();

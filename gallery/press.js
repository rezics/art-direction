// SPDX-License-Identifier: AGPL-3.0-only
// Each frame packs twelve viewpoints of one exposure. Both halves read the
// same decoded frame even when a slow machine cannot present all 24 pictures.
(() => {
  'use strict';
  const names = [
    'Cycles',
    'Cel',
    'Ink',
    'Graphite',
    'Woodblock',
    'Silhouette',
    'Depth',
    'Normals',
    'Objects',
    'Motion',
    'Direct light',
    'Occlusion',
  ];
  const $ = (id) => document.getElementById(id);
  const film = $('film'),
    sheet = $('sheet'),
    left = $('left'),
    right = $('right'),
    slider = $('split'),
    seek = $('seek');
  const ctx = sheet.getContext('2d', { alpha: false });
  const cards = names.map((name, index) => {
    for (const input of [left, right]) input.add(new Option(name, String(index)));
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Show ' + name + ' on the right');
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 180;
    button.append(canvas, document.createTextNode(name));
    button.onclick = () => {
      right.value = String(index);
      compare();
      if ($('picture').getBoundingClientRect().top < 0) {
        document.querySelector('.choose').scrollIntoView({ block: 'start' });
        right.focus({ preventScroll: true });
      }
    };
    $(index < 6 ? 'views' : 'passes').append(button);
    return { button, thumb: canvas.getContext('2d', { alpha: false }) };
  });
  left.value = '0';
  right.value = '4';
  let image,
    preview,
    moving,
    job = 0,
    token = 0;
  const assets = 'https://github.com/rezics/art-direction/releases/download/';
  if (location.protocol.startsWith('http'))
    $('instructions').href = 'https://github.com/rezics/art-direction/blob/v0.7.0/packages/blender/README.md';
  function sample(source, id, pen) {
    if (!source) return;
    const w = (source.videoWidth || source.naturalWidth) / 4,
      h = (source.videoHeight || source.naturalHeight) / 3;
    if (w && h)
      pen.drawImage(source, (id % 4) * w, Math.floor(id / 4) * h, w, h, 0, 0, pen.canvas.width, pen.canvas.height);
  }
  function paint() {
    if (!image) return;
    sample(image, Number(right.value), ctx);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, (sheet.width * Number(slider.value)) / 100, sheet.height);
    ctx.clip();
    sample(image, Number(left.value), ctx);
    ctx.restore();
  }
  function compare() {
    paint();
    cards.forEach(({ button }, i) => button.setAttribute('aria-pressed', String(i === Number(right.value))));
    sheet.setAttribute('aria-label', names[left.value] + ' on left, ' + names[right.value] + ' on right');
    slider.setAttribute('aria-valuetext', slider.value + ' percent ' + names[left.value]);
  }
  function counter(t) {
    const n = Math.min(48, Math.floor(t * 24 + 0.0005) + 1);
    seek.value = String(n);
    $('frame').value = String(n).padStart(2, '0') + ' / 48';
  }
  function show(t) {
    if (!moving || film.seeking || film.readyState < 2) return;
    image = film;
    paint();
    counter(t);
  }
  function stop() {
    if (film.requestVideoFrameCallback) film.cancelVideoFrameCallback(job);
    else cancelAnimationFrame(job);
    $('play').textContent = 'Play';
  }
  function run() {
    stop();
    if (!moving || film.paused) return;
    $('play').textContent = 'Pause';
    const next = (_, meta) => {
      if (!moving || film.paused) return;
      show(meta?.mediaTime ?? film.currentTime);
      job = film.requestVideoFrameCallback ? film.requestVideoFrameCallback(next) : requestAnimationFrame(next);
    };
    next();
  }
  function explain(message) {
    $('problem').hidden = false;
    $('problem').textContent = message;
  }
  function video() {
    if (!film.hasAttribute('src')) {
      film.preload = 'auto';
      film.src = 'prints/crane.mp4';
    }
  }
  function choose() {
    const request = ++token;
    moving = location.hash !== '#finch';
    const slug = moving ? 'crane' : 'finch';
    film.pause();
    stop();
    film.removeAttribute('src');
    film.load();
    image = null;
    ctx.fillStyle = '#e4e1d7';
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    cards.forEach(({ thumb }) => thumb.clearRect(0, 0, thumb.canvas.width, thumb.canvas.height));
    document.title = (moving ? 'The Reed Gate' : 'Wind-up finch') + ' / Five prints';
    $('problem').hidden = true;
    $('timeline').hidden = !moving;
    $('crane').setAttribute('aria-current', String(moving));
    $('finch').setAttribute('aria-current', String(!moving));
    $('project').href = assets + (moving ? 'v0.7.0/reed-gate-scene.zip' : 'v0.6.0/painted-wood-scene.zip');
    $('archive').href = assets + 'v0.7.0/' + (moving ? 'reed-gate-48-frames.zip' : 'finch-prints.zip');
    $('observe').textContent = moving
      ? 'Drag the divider to compare the same instant. Play the wingbeat and follow the dark edge of a single feather. Switch to Motion to inspect its path.'
      : 'Frame 21 of the wooden finch. Slide across the foot and its shadow. This model uses the same print tools as the crane, with no special material tags.';
    counter(0);
    preview = new Image();
    const poster = preview;
    poster.onload = () => {
      if (request !== token) return;
      cards.forEach(({ thumb }, i) => sample(poster, i, thumb));
      if (image !== film) image = poster;
      compare();
    };
    poster.onerror = () => {
      if (request === token) explain('Could not open the proof sheet. Keep the prints folder beside this page.');
    };
    poster.src = 'prints/' + slug + '.webp';
    compare();
  }
  left.onchange = right.onchange = compare;
  $('swap').onclick = () => {
    const a = left.value;
    left.value = right.value;
    right.value = a;
    compare();
  };
  slider.oninput = () => {
    $('picture').style.setProperty('--split', slider.value + '%');
    compare();
  };
  $('play').onclick = async () => {
    if (!film.paused) {
      film.pause();
      return;
    }
    video();
    try {
      await film.play();
    } catch (e) {
      if (e.name !== 'AbortError')
        explain('The animation needs H.264 playback. The stills and downloadable comparison remain available.');
    }
  };
  film.onplaying = run;
  film.onpause = stop;
  film.onseeked = () => show(film.currentTime);
  film.onerror = () => {
    if (moving && film.hasAttribute('src')) explain('Video unavailable. Try the downloadable PNG sequence.');
  };
  seek.oninput = () => {
    film.pause();
    const value = Number(seek.value);
    video();
    film.currentTime = (value - 1 + 0.25) / 24;
    counter((value - 1) / 24);
  };
  window.addEventListener('hashchange', choose);
  choose();
})();

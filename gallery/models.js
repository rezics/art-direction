// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const { index } = globalThis.ArtLibrary;
  const shots = globalThis.MaterialStudies;
  const $ = (id) => document.getElementById(id);
  const video = $('movie'),
    seek = $('frame'),
    screen = $('screen');
  // This is the edition that owns the editable models and the 1080p masters.
  const asset = 'https://github.com/rezics/art-direction/releases/download/v0.6.0/';
  const pad = (n) => String(n).padStart(3, '0');
  const cards = new Map();
  let ready = false,
    shot,
    initial = true,
    ticket;
  function setFrame(frame) {
    const n = Math.min(120, Math.max(1, frame));
    seek.value = String(n);
    $('counter').value = pad(n) + ' / 120';
    for (const button of $('cues').children)
      button.setAttribute('aria-pressed', String(Number(button.value) === n));
  }
  function still(n) {
    if (!ready) return;
    video.pause();
    initial = false;
    screen.classList.add('inspect');
    setFrame(n);
    // Seek just inside a frame, clear of the previous presentation interval.
    video.currentTime = (Number(seek.value) - 1 + 0.25) / 24;
  }
  function sync() {
    if (!initial && !video.seeking) setFrame(1 + Math.floor(video.currentTime * 24 + 0.0001));
    const playing = !video.paused && !video.ended;
    screen.classList.toggle('playing', playing);
    const label = playing ? 'Pause' : 'Play';
    screen.setAttribute('aria-label', label);
    $('play').textContent = label;
  }
  async function toggle() {
    if (!video.paused) {
      video.pause();
      return;
    }
    if (initial || video.ended || Number(seek.value) >= 120) video.currentTime = 0;
    initial = false;
    screen.classList.add('inspect');
    try {
      await video.play();
    } catch (err) {
      if (err.name !== 'AbortError') $('failure').hidden = false;
    }
  }
  function choose(s) {
    video.pause();
    shot = s;
    initial = true;
    ready = false;
    $('failure').hidden = true;
    screen.classList.remove('inspect');
    const info = index.find((x) => x.id === s.id);
    for (const [k, el] of cards) el.setAttribute('aria-pressed', String(k === s.id));
    $('name').textContent = info.number + '  /  ' + s.material;
    $('title').textContent = s.title;
    document.title = s.title + ' / REZICS';
    $('idea').textContent = s.description;
    $('build').textContent = s.build;
    $('project').href = asset + s.slug + '-scene.zip';
    $('movieFile').href = asset + s.slug + '.mp4';
    const dir = '../skills/' + info.folder + '/';
    $('lab').href = dir + 'playground.html?from=gallery';
    $('python').href = dir + 'scripts/build.py';
    video.setAttribute('aria-label', s.alt);
    video.poster = 'materials/' + s.id + '.webp';
    video.src = 'materials/' + s.id + '.mp4';
    $('cues').replaceChildren();
    for (const [n, title] of s.cues) {
      const btn = document.createElement('button'),
        tag = document.createElement('span');
      btn.type = 'button';
      btn.value = String(n);
      btn.onclick = () => still(n);
      tag.textContent = pad(n);
      btn.append(tag, document.createTextNode(title));
      $('cues').append(btn);
    }
    setFrame(s.hero);
    sync();
  }
  ['play', 'pause', 'timeupdate', 'ended', 'seeked'].forEach((name) => video.addEventListener(name, sync));
  function follow() {
    cancelAnimationFrame(ticket);
    if (!video.paused && !video.ended) {
      sync();
      ticket = requestAnimationFrame(follow);
    }
  }
  video.onplaying = follow;
  video.onloadedmetadata = () => {
    ready = true;
  };
  video.onerror = () => {
    $('failure').hidden = false;
  };
  $('back').onclick = () => still(Number(seek.value) - 1);
  $('next').onclick = () => still(Number(seek.value) + 1);
  seek.oninput = () => still(Number(seek.value));
  $('play').onclick = screen.onclick = toggle;
  const box = document.querySelector('.viewer');
  if (!document.fullscreenEnabled) $('expand').hidden = true;
  $('expand').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen());
  const byHash = () => shots.find((x) => x.id === location.hash.slice(1)) || shots[0];
  window.addEventListener('hashchange', () => {
    if (shot !== byHash()) choose(byHash());
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('a,button,input')) return;
    if (e.key === ' ') {
      e.preventDefault();
      toggle();
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      still(Number(seek.value) + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  for (const s of shots) {
    const btn = document.createElement('button'),
      image = new Image(320, 180);
    btn.type = 'button';
    image.src = 'materials/' + s.id + '.webp';
    image.alt = '';
    btn.onclick = () => {
      location.hash = s.id;
    };
    btn.append(
      image,
      document.createTextNode({ wood: 'Finch', embroidery: 'Moth', axonometric: 'Station' }[s.id]),
    );
    btn.setAttribute('aria-label', s.material);
    $('models').append(btn);
    cards.set(s.id, btn);
  }
  choose(byHash());
})();

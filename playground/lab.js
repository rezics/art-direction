// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const study = globalThis.RezicsStudy;
  const { clips, controls } = study;
  const el = (id) => document.getElementById(id);
  const defaults = () => Object.fromEntries(controls.map((c) => [c.id, c.value]));
  const params = defaults();
  const fmt = (n) => String(n).padStart(3, '0');
  const setRange = (input) => {
    const fraction = (input.valueAsNumber - Number(input.min)) / (input.max - input.min);
    input.style.setProperty('--at', 100 * fraction + '%');
  };
  if (new URLSearchParams(location.search).get('from') === 'gallery') {
    document.querySelector('.collection').href = '../../index.html#' + study.id;
  }
  const selectors = [];
  let clip,
    frame = 0,
    wrong = false,
    playing = false,
    request,
    start,
    origin;
  const seek = el('seek'),
    speed = el('speed'),
    play = el('play');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tabs = el('clips');
  const sliders = [];
  el('medium').textContent = ['wood', 'embroidery', 'axonometric'].includes(study.id)
    ? '2D study · Blender source included'
    : 'Motion studies / 03';

  function draw(canvas, action, n, incorrect = false, settings = params) {
    const ctx = canvas.getContext('2d');
    const k = canvas.width / 960;
    ctx.save();
    try {
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.beginPath();
      action.paint(ctx, n, settings, incorrect);
    } finally {
      ctx.restore();
    }
  }
  function paint(n = frame) {
    frame = ((n % clip.frames) + clip.frames) % clip.frames;
    draw(el('film'), clip, frame);
    if (wrong) draw(el('mistake'), clip, frame, true);
    seek.value = frame;
    setRange(seek);
    el('count').textContent = fmt(frame) + ' / ' + fmt(clip.frames - 1);
  }
  function tick(now) {
    if (!playing) return;
    const n = Math.floor(Math.max(0, now - start) * 0.024 * Number(speed.value)) + origin;
    if (n % clip.frames !== frame) paint(n);
    request = requestAnimationFrame(tick);
  }
  function run(active) {
    cancelAnimationFrame(request);
    playing = active;
    play.textContent = active ? 'Ⅱ' : '▶';
    play.setAttribute('aria-label', active ? 'Pause' : 'Play');
    if (active) {
      start = performance.now();
      origin = frame;
      request = requestAnimationFrame(tick);
    }
  }
  function step(n) {
    run(false);
    paint(n);
  }
  function message(text = '') {
    el('notice').textContent = text;
    el('settings').hidden = true;
  }
  function choose(i, n) {
    clip = clips[i];
    message();
    selectors.forEach((sel, j) => sel.setAttribute('aria-pressed', j === i));
    el('shot').textContent = clip.title;
    el('film').setAttribute('aria-label', clip.note);
    for (const id of ['note', 'fault', 'fix']) el(id).textContent = clip[id];
    seek.max = clip.frames - 1;
    el('ticks').replaceChildren(
      ...clip.events.map((event) => {
        const tick = document.createElement('i');
        tick.style.left = (event * 100) / (clip.frames - 1) + '%';
        return tick;
      }),
    );
    paint(n ?? clip.hero);
    run(playing);
  }
  for (const c of controls) {
    const label = document.createElement('label');
    const out = document.createElement('output');
    const input = document.createElement('input');
    const id = 'setting-' + c.id;
    label.htmlFor = input.id = id;
    out.setAttribute('for', id);
    input.setAttribute('aria-label', c.label);
    Object.assign(input, { type: 'range', min: c.min, max: c.max, step: c.step, value: c.value });
    function update() {
      params[c.id] = input.valueAsNumber;
      out.value = input.value + (c.unit ?? '');
      input.setAttribute('aria-valuetext', out.value);
      setRange(input);
    }
    input.oninput = () => {
      update();
      message();
      paint();
    };
    update();
    sliders.push(() => {
      input.value = c.value;
      update();
    });
    label.append(out, document.createTextNode(c.label), input);
    el('controls').append(label);
  }
  for (const [i, action] of clips.entries()) {
    const button = document.createElement('button');
    const image = document.createElement('canvas');
    image.width = 320;
    image.height = 180;
    image.setAttribute('aria-hidden', 'true');
    button.append(image, document.createTextNode(action.title));
    tabs.append(button);
    selectors.push(button);
    draw(image, action, action.hero, false, defaults());
    button.onclick = () => {
      choose(i);
      if (location.protocol === 'file:') location.hash = action.id;
      else history.replaceState(null, '', '#' + action.id);
    };
  }
  function fromAddress() {
    const [hash, cue] = location.hash.slice(1).split('/');
    const i = Math.max(
      0,
      clips.findIndex((c) => c.id === hash),
    );
    const f = /^\d{1,3}$/.test(cue) ? Number(cue) : undefined;
    if (f != null) run(false);
    if (clip !== clips[i] || f != null) choose(i, f);
    return f;
  }
  function compare() {
    wrong = !wrong;
    const switcher = el('compare');
    switcher.setAttribute('aria-pressed', wrong);
    switcher.textContent = wrong ? 'Hide fault' : 'Show fault';
    for (const id of ['split', 'mistake', 'diagnosis']) el(id).hidden = !wrong;
    if (wrong) {
      step(clip.hero);
      el('wipe').value = 48;
      el('wipe').oninput();
    }
  }
  el('wipe').oninput = () => el('stage').style.setProperty('--wipe', el('wipe').value + '%');
  el('compare').onclick = compare;
  el('reset').onclick = () => {
    for (const reset of sliders) reset();
    message();
    paint();
  };
  play.onclick = () => run(!playing);
  speed.onchange = () => run(playing);
  el('prev').onclick = () => step(frame - 1);
  el('next').onclick = () => step(frame + 1);
  seek.oninput = () => step(seek.valueAsNumber);
  window.onhashchange = fromAddress;
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,select,textarea,a')) return;
    if (e.key === ' ' && !e.target.closest('button')) run(!playing);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') step(frame + (e.key === 'ArrowLeft' ? -1 : 1));
    else return;
    e.preventDefault();
  });
  el('copy').onclick = async () => {
    const settings = JSON.stringify({ style: study.id, clip: clip.id, frame, params }, null, 2);
    try {
      await navigator.clipboard.writeText(settings);
      message('Settings copied.');
    } catch {
      message('Copy these settings.');
      const area = el('settings');
      area.hidden = false;
      area.value = settings;
      area.select();
    }
  };
  el('save').onclick = () => {
    const rendered = document.createElement('canvas');
    rendered.width = 1920;
    rendered.height = 1080;
    draw(rendered, clip, frame);
    const link = document.createElement('a');
    link.download = [study.id, clip.id, fmt(frame)].join('-') + '.png';
    link.href = rendered.toDataURL();
    link.click();
    message('Saved the corrected frame at 1920 × 1080.');
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) run(playing);
  });
  if (fromAddress() == null && !reduced.matches) run(true);
})();

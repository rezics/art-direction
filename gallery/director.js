// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const { index, profiles, version } = globalThis.ArtLibrary;
  const { shortlist } = globalThis.RezicsDirector;
  const source = 'https://github.com/rezics/art-direction';
  const find = (id) => document.getElementById(id);
  const form = find('brief');
  const candidates = new Map(profiles.map((p) => [p.id, p]));
  const byId = new Map(index.map((p) => [p.id, p]));
  const label = (s) => s[0].toUpperCase() + s.slice(1);
  find('repo').href = source + '/tree/v' + version;
  find('get').href = source + '/releases/download/v' + version + '/rezics-art-director.zip';
  for (const [field, first] of [
    ['content', 'character'],
    ['mood', 'playful'],
  ]) {
    const words = Array.from(new Set(profiles.flatMap((p) => p[field]))).sort();
    for (const word of words)
      form.elements[field].add(new Option(label(word), word, word === first, word === first));
  }
  function make(tag, content, cls) {
    const node = document.createElement(tag);
    if (content) node.textContent = content;
    if (cls) node.className = cls;
    return node;
  }
  function result(p) {
    const d = byId.get(p.id);
    const item = make('article');
    const image = new Image(960, 540);
    image.src = 'plates/' + d.id + '.webp';
    image.alt = d.clips[0].title;
    const poster = make('a');
    poster.href = '../skills/' + d.folder + '/playground.html?from=gallery';
    poster.append(image);
    const body = make('div');
    const heading = make('a', d.name + ' ↗');
    heading.href = poster.href;
    const h2 = make('h2');
    h2.append(heading);
    body.append(make('span', d.number + ' / ' + p.fit.effort + ' effort', 'eyebrow'), h2, make('p', p.trial));
    body.append(make('p', p.cautions[0]));
    if (p.cautions.length > 1) body.append(make('p', p.cautions.slice(1).join(' '), 'caveat'));
    item.append(poster, body);
    return item;
  }
  function refresh() {
    const fields = Object.fromEntries(new FormData(form));
    const { picks } = shortlist(candidates, fields, { mood: [fields.mood], density: fields.density });
    find('results').replaceChildren(...picks.map(result));
    find('pair').href =
      'compare.html#wind?pair=' +
      picks
        .slice(0, 2)
        .map((p) => p.id)
        .join(',') +
      '&frame=60';
    find('summary').textContent =
      'Try ' + new Intl.ListFormat('en').format(picks.map((p) => byId.get(p.id).name)) + '.';
  }
  form.addEventListener('change', refresh);
  form.addEventListener('reset', () => queueMicrotask(refresh));
  refresh();
})();

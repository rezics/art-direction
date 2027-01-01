// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const { index, version } = globalThis.ArtLibrary;
  const byId = (id) => document.getElementById(id);
  const link = 'https://github.com/rezics/art-direction';
  byId('total').textContent =
    index.length + ' directions / ' + index.reduce((sum, p) => sum + p.clips.length, 0) + ' motion studies';
  byId('edition').textContent = 'v' + version;
  byId('source').href = link + '/tree/v' + version;
  byId('download').href = link + '/releases/tag/v' + version;
  const files = link + '/releases/download/v' + version + '/';
  byId('starters').href = files + 'editable-shots.zip';
  byId('toolkit').href = files + 'rezics-art-direction-' + version + '.tgz';
  for (const p of index) {
    const plate = document.createElement('article');
    plate.id = p.id;
    const a = document.createElement('a');
    a.className = 'work';
    a.href = 'skills/' + p.folder + '/playground.html?from=gallery';
    const image = new Image(960, 540);
    image.src = 'gallery/plates/' + p.id + '.webp';
    image.alt = p.clips[0].title;
    const art = document.createElement('div');
    art.className = 'image';
    art.append(image);
    const name = document.createElement('h2');
    const number = document.createElement('span');
    number.textContent = p.number;
    const arrow = document.createElement('span');
    arrow.textContent = '↗';
    arrow.setAttribute('aria-hidden', 'true');
    name.append(number, document.createTextNode(p.name), arrow);
    a.append(art, name);
    const intro = document.createElement('p');
    intro.textContent = p.blurb;
    plate.append(a, intro);
    if (['wood', 'embroidery', 'axonometric'].includes(p.id)) {
      const model = document.createElement('a');
      model.className = 'model-link';
      model.href = 'gallery/models.html#' + p.id;
      model.textContent = 'See the Blender model →';
      plate.append(model);
    }
    byId('plates').append(plate);
  }
})();

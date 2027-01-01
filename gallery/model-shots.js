// SPDX-License-Identifier: AGPL-3.0-only
// These are frame numbers on each Blender timeline. The browser studies have separate timing.
globalThis.MaterialStudies = [
  {
    id: 'wood',
    slug: 'painted-wood',
    title: 'The wind-up finch',
    alt: 'An orange-breasted wooden finch hops across a mint tabletop towards a red berry.',
    description:
      'A brass key turns, a joint closes and the whole bird lifts. Watch the space between the foot and its shadow just before landing.',
    material: 'Painted wood',
    build:
      'The shaped wings, feet, key and body have separate pivots. The paint and grain stay attached to each moving part.',
    hero: 1,
    cues: [
      [1, 'At rest'],
      [12, 'Wind up'],
      [22, 'Jump'],
      [29, 'Land'],
      [45, 'Peck'],
      [57, 'Chirp'],
      [91, 'Touch down'],
    ],
  },
  {
    id: 'embroidery',
    slug: 'embroidery',
    title: 'Moon moth',
    alt: 'Turquoise thread traces a moth with coral markings and gold eyespots on midnight blue cloth.',
    description:
      'A pale border traces the dark felt silhouette. The wing fills in bands. Notice how the glint turns with the angle of each row.',
    material: 'Embroidered patch',
    build:
      'The felt supports 6,388 laid stitches. Each run has a direction, a height and a place in the sewing order.',
    hero: 108,
    cues: [
      [1, 'Foundation'],
      [24, 'Hindwings'],
      [43, 'Wing fill'],
      [60, 'Eyespots'],
      [83, 'Body'],
      [102, 'Tie off'],
      [108, 'Portrait'],
    ],
  },
  {
    id: 'axonometric',
    slug: 'axonometric',
    title: 'The coastal station',
    alt: 'A railway station, train, trees and shoreline arranged on a small three-dimensional base.',
    description:
      'The track goes in before the train. Inspect the roof line and the platform edge as the station rises around the clock.',
    material: 'Axonometric miniature',
    build:
      'The orthographic camera holds the axes still. Separate solids let the station cast its own shadow across the platform.',
    hero: 112,
    cues: [
      [1, 'Coast'],
      [25, 'Track'],
      [51, 'Clock'],
      [82, 'Train'],
      [112, 'Arrival'],
    ],
  },
];

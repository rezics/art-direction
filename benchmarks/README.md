# One gust, new hands

The [shared scene stage](../studio/drawing.js) answers a narrow question. How do four different mark-making systems describe the same pose? It keeps the camera, props and actors in common. The independent exercise here removes that convenience.

## Brief

A gust turns a red umbrella inside out. Its owner pulls it back into shape. Keep the handle in the hand throughout. Make a silent, six-second loop at 24 frames per second.

Each transfer uses a copy of a different author's Skill, its brush and its technical notes. We withheld the original studies, existing scene source, suggested staging, art assets and other submissions from the new assignment. The paper maker had previously seen the common kitten and coastal shots while working on the director. The exercise tests reuse, and does not establish a scientific blind comparison.

## Notes from the transfer

| Direction | Tool that carried over | Work still needed |
| --- | --- | --- |
| [Pixel art](wind/pixel.js) | Indexed clusters, stamps, palette cycling and native-grid presentation | A common anchor for the two hands, shaft and moving ribs. The trial's sampler and grip are now available in the brush. The reflections remain local to this shot. |
| [Cut paper](wind/paper.js) | Die cuts, holes, joint projection, stacking and tearing | A five-panel mechanism and a separate far edge carry the canopy through the reversal. |
| [Cel animation](wind/cel.js) | Held poses, stroke pressure, smears, impacts and spray | New character keys, a sliding collar and two connected paws. The animator owns the grip. |
| [Risograph](wind/riso.js) | Spot screens, knockouts, independent plates and registration | The dog, rib geometry, cloth lag and recovery are separate drawings. The preview simulates inks on an RGB display. |
| [Editorial typography](wind/editorial.js) | Folio spans, measured type, rules and masked reveals | Two headlines change the meaning at the reversal. Layout still needs review when fallback fonts change. |
| [Constellations of type](wind/constellations.js) | Type along a track, oriented glyphs, seeded stars and punctuation | Letterforms describe the canopy. The locations of the collar, shaft and fingers come from the new drawing. |
| [Swiss grid](wind/swiss.js) | Twelve columns, baseline grid, fitted copy and strong diagonals | Placing the shaft on the grid left the grip clear. A separate brace model keeps the canopy connected. |
| [Technical drawing](wind/blueprint.js) | Construction lines, line weights and a linked section view | The cutaway explains a fictional sliding collar. Projected dimensions are illustrative. |
| [Railway lithograph](wind/lithograph.js) | Stone grain, masks, ink offsets, washes and perspective | The profile and the umbrella mechanism move against the fixed seafront. The ribs reverse in sequence. |
| [Ink landscape](wind/ink.js) | Seeded pressure, washes, blooms and stock | The new hands, hinged canopy and sliding runner carry the action. The landscape is cached to keep wet edges still. |
| [Graphite](wind/graphite.js) | Pencil pressure, tooth, tone and lifted marks | Separate shoulder, elbow and finger poses bring the grip through the turn. A single red accent distinguishes the cloth. |
| [Colour woodblock](wind/woodblock.js) | Plate masks, knife paths, paper grain and graded washes | Fixed rain marks would look stuck to the print. The cut rain travels across the sheet with a periodic gust. |
| [Linocut](wind/linocut.js) | Two relief plates, hatching, carved gaps and rolling ink | The Last Ferry needs its own black face and hand shapes to read over the moving vermilion block. |
| [Printed ephemera](wind/ephemera.js) | Deckled cards, type, folds, ticket stock, tape and a cancellation mark | A new character and canopy act on a moving postcard. Two-frame holds keep the paper still between changes. |
| [Silhouette theatre](wind/silhouette.js) | Shadow projection, hinges, reach and gauze | Two arms move a sliding runner on the west embankment. Flexible panels are timed by hand and snap at the turn. |
| [Painted wood](wind/wood.js) | Shaped panels, wood grain, brass fittings and simulated lighting | The new sailor duck uses a jointed sleeve and a hand-linked shaft. Side-view boards reverse independently. |
| [Embroidered patch](wind/embroidery.js) | Felt, fill, satin, crossbars and running stitches | The moving canopy needed projected stitch endpoints. The public paths() method now exposes independent copies for the next drawing. |
| [Axonometric miniature](wind/axonometric.js) | Axonometric projection, solids, faces and contact shadows | The pier, sailor, gripping arms, spray and curved ribs use new geometry. The 2D artist still controls the order of surfaces. |
| [Dry ink animation](wind/dryink.js) | Pressure, dry brush tails and timed exposure | The sailor keeps the shaft in a moving hand. The arm, collar and trailing fibres have different stopping times. |
| [Gouache backgrounds](wind/gouache.js) | Painted planes, layered brush marks and a moving light | The courier and red scarf needed clean space between grasses and spray. Caching the painted layers adds an initial pause on slower devices. |
| [Motion manga](wind/manga.js) | Pressure strokes, hatching, screens, gutters and abrupt panel cuts | Eye, grip and rib close-ups carry the snap. The curved handle briefly leaves the crop, while the gripping hand remains attached. |

## Watch all twenty-one

[One Gust](https://github.com/rezics/art-direction/releases/download/v0.8.0/one-gust.mp4) shows three complete six-second films at a time. The seven chapters run for 42 seconds. Each begins at frame 0 of its three studies. The timing and camera inside each drawing belong to its author.

![Six takes on the same umbrella](../gallery/compare/one-gust.webp)

## Reproduce a result

Open [Compare](../gallery/compare.html#wind) locally or run `npm run study -- --style pixel --clip wind` after installing the [render tools](../docs/production.md). Each file defines a single `RezicsTransfer` object. Load the corresponding brush first. The scene receives only the scaled canvas context and a zero-based frame.

Before releasing, run `npm run test:deep`, then check the grip and arc on both sides of the inversion and across the loop boundary. For a new test, choose an unreleased subject and record the tools and missing decisions before showing any examples. Never score a copy of these public studies as independent work.

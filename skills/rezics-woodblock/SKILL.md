---
name: rezics-woodblock
description: Design and animate colour woodblock prints using a carved key block, separately registered pigment shapes, bokashi gradients and exposed paper. Use for multicolour relief illustrations, printed landscapes and moving woodcut scenes.
license: AGPL-3.0-only
---

# REZICS Colour Woodblock

## Plan the impression

1. Take the subject, crop, delivery size and action from the brief. Choose the instant when the action makes the clearest silhouette. Sketch that pose as three touching shapes at thumbnail size.
2. Mark the brightest passages as exposed paper. Give each remaining plane a pigment and decide where two can overlap to make a third. Test a quiet area against one concentrated group of marks. If the outline carries all the depth, change the values first.
3. Draw a continuous key contour only where two planes would merge. Turn the blade inside corners and taper the trailing edge to zero. Leave gaps in sunlit edges. Give a broad face one graded ink pass in the direction of light.

## Cut and move

Use [the printing guide](references/printing.md) for a worked example, palette and registration details. Load [the brush](assets/woodblock.js) as a browser script when drawing in Canvas. The same separation plan works with physical plates or vector layers.

Pose the key first. Move its colour, interior cuts and clip together in local coordinates. Measure registration in fractions of a key line. Keep each block's offset consistent across the shot. Tie adjoining forms to a shared contact curve. Animate loose details a few frames behind the main force.

## Proof the result

- Compare the action at its start, extreme and first recovery frame. Watch the contact edge without texture, then add the sheet grain once in page coordinates.
- Render at delivery size and one small preview. If distant detail breaks into specks, join fine cuts into larger groups. If a colour fringe flashes, check the block transform and seed before increasing line weight.
- For loops, render one full cycle without a duplicate end frame. Step through the join. For stills, retain one clear pose and a few directional cuts.

Inspect the three examples and their fault switches in [the playground](playground.html). Their paint functions live in [the studies](assets/studies.js).

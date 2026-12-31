---
name: rezics-risograph
description: Design two-ink Risograph illustrations, posters and animated print loops. Use for spot separations, sheet-locked halftones, paper knockouts, overprint and registration proofs on a browser canvas.
license: AGPL-3.0-only
---

# REZICS Risograph

## Plan a print

1. Capture the subject, one action or reading order, required words, crop, delivery size and any specified paper or ink colors. Decide what the viewer must still recognize from across a room.
2. Sketch the largest silhouette and the paper around it at thumbnail size. Sketch two small separations beside it. Assign the gesture to one ink, a crossing shape to the other and the most important contact to their overlap. Reserve a clean opening through both plates.
3. Print a swatch of paper, ink A, ink B, A over B and a screened tint at output size. If the overlap reads like one of its parents, change the ink pair or the area of contact. See [art direction](references/art-direction.md) for typography, shape rhythm and motion choices.

## Draw the masters

- Load [the press](assets/riso.js) as a classic script. Use [the working example and API](references/press.md) for a complete two-plate render. Keep drawing calls in one repeatable function evaluated for each plate.
- Give every shape two coverage decisions. A value of `0` clears earlier ink. A value of `null` leaves it in place. For example, print a red petal with `[1, 0]`, cross it with a blue line in `[null, 1]` and carve a highlight through both in `[0, 0]`.
- For motion, block the contact and release first. Evaluate both masters at the same integer frame. Move the outlines and keep the dot pitch, phase and angle tied to the sheet. Compute any register shift once per plate. Avoid redrawing the paper noise each frame.
- For a still, select the most legible hold. For a loop, render a full cycle without duplicating its first frame at the end. Render directly at final resolution and retain the two masters when requested.

## Proof and repair

Inspect the composite at thumbnail and actual size, then print each separation alone. Check letter counters, small paper gaps, facial features and the first frame on either side of contact. Temporarily zero the offsets. If the focal detail still fails, redraw its shape or change its knockout. If zeroing fixes it, adjust the whole plate or widen the contact. Reduce hatching or increase pitch if dots shimmer at delivery size.

Use [the playground](playground.html) for interactive comparisons and [the three studies](assets/studies.js) for drawing order and timing. When modifying the press, load [the checks](assets/verify.js) after it on a blank browser page and call `verifyBrush()`. The checks throw on broken separations, transforms, screen density or registration.

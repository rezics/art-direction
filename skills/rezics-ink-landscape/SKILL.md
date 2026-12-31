---
name: rezics-ink-landscape
description: Compose and animate original ink wash landscapes or other subjects on absorbent paper, with graded distance, reserved mist, pressure strokes, dry bristles and wet edges. Use for ink painting, brushwork studies and atmospheric reveals.
license: AGPL-3.0-only
---

# REZICS ink landscape

1. Identify the action, its scale cue and the patch of bare paper it needs. On a new subject, choose what the paper can stand for, such as steam between two hands or air under a bird.
2. Sketch three masses in diluted grey, middle grey and near black. Leave one continuous route of untouched paper from an edge to the action. At thumbnail size check that the largest dark leans toward that opening.
3. Read [Brush and composition](references/brush.md) for the pressure notation and a worked example. Load [ink.js](assets/ink.js) as a classic script. Lay the distant wash first. Bring one edge forward with broken hairs and finish the scale cue with the smallest darks.
4. Map the action to a contact, a change in pressure or direction, then a delayed response. Animate the obstruction when something emerges from fog. Register the paper and settled ink to the page. Seed moving marks by subject so the bristles travel with the gesture.
5. Render the first, contact, hero and last frames at delivery size. Check the same frames at phone width and in motion. In a loop, compare the last two frames with the first two. Open [playground.html](playground.html) for moving examples and deliberate faults.
6. If the middle distance turns muddy, remove one glaze and widen the reserve before adding detail. If edges crawl, isolate random streams for the moving parts and redraw a frame after seeking backward. To diagnose a brush issue, load [verify.js](assets/verify.js) after the brush and call `verifyBrush()` in a blank browser page.

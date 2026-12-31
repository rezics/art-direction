---
name: rezics-cut-paper
description: "Design, animate and critique cut-paper illustration, layered shadow boxes, pop-up cards and hinged collage. Use for die-cut silhouettes, deckled edges, folded stock, paper grain or physically anchored cutout motion in a still, sequence or Canvas scene."
license: AGPL-3.0-only
---

# REZICS Cut paper

## Plan the cut

1. Identify the subject, its one readable action, the delivery size and any copy that must stay legible. Preserve the requested tools and output. For a still, choose the instant when the action changes the silhouette most.
2. Sketch three values at thumbnail size. Cut the hero out of the middle value. Use one opening in the foreground to frame a specific feature. Check that the subject still reads when every detail smaller than a fingertip disappears.
3. Draw an assembly plan from the backing forward. Record each sheet’s color, height, pierced holes and attachment points. Follow the light from a high edge down through a window and mark where the shadow lands. Choose which edges a knife, a tear or a score would make.
4. Choose the stock, lettering treatment and motion accents with the [art direction notes](references/direction.md). Keep the smallest saturated accent for the point of contact.

## Build and animate

For Canvas, load [the brush](assets/paper.js) as a classic script. The [API and working example](references/brush.md) cover independent pieces, nested layers and moving folds. In a different medium, transfer the same flat patterns, pins and light geometry to its masks and transforms.

- Start with broad opaque stock. Cut out the negative spaces before adding smaller pieces. Clip painted detail and grain in each sheet’s own coordinates.
- Anchor a rotating part at its seam. Sketch the closed, halfway and open silhouettes. At each pose, project the shadow from the same pin and change the visible face when the stock turns over. Let a lighter tip or tab settle a few frames after the main motion.
- For a still, render the selected pose at delivery resolution. For a loop, derive every pose from its frame index, omit the duplicate endpoint and test the join. Inspect a clean export free of playback controls. Keep the editable flat patterns and the timing with the requested deliverable.

## Review and repair

Compare the intended read at thumbnail size with the edges at full output size. Trace one moving notch through the sequence. Its grain should stay attached, its shadow should separate at the tip and its pin should stay seated. If the illusion breaks, isolate the sheet over plain stock and use the [repair table](references/direction.md#repair-a-broken-illusion). Recheck the instant before and after the failure.

For moving examples open [the playground](playground.html) locally and compare the alternate takes at their marked poses. The [three studies](assets/studies.js) demonstrate different constructions. A new subject needs its own cut plan.

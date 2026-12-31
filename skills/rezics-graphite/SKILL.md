---
name: rezics-graphite
description: Draw and animate original graphite pencil illustrations on textured paper with construction lines, variable pressure, directional hatching, blended shadows and lifted highlights. Use for sketchbook reveals, observational studies and pencil shading.
license: AGPL-3.0-only
---

# REZICS graphite

1. Find the subject's load-bearing axis and the feature that makes it recognizable from a distance. Ask which single change the drawing should record. Pick one light source and a final crop that holds the action.
2. Block the silhouette and cast shadow in three values. Place faint construction marks through the joints and major changes of plane. Remove any guide that describes neither a proportion nor a movement.
3. Read [Pencil handling](references/pencil.md) and load [graphite.js](assets/graphite.js). Draw on a transparent sheet over the stock. Roll the point through the contour, shade with the side, turn the hatch around the form and reserve the darkest pressure for a contact or aperture.
4. Animate in plausible drawing order. Let searches precede a committed edge, broad tone precede crosshatching and the eraser recover a narrow light. For moving forms, tie the hatch to the local plane. Keep the page still.
5. Render first, contact, darkest and final frames at delivery resolution. Compare at thumbnail size, inspect the lifted edges at full size, then play across the join. See [playground.html](playground.html) for comparisons and [studies.js](assets/studies.js) for scene construction.
6. If the drawing feels flat, change the angle and spacing on one plane. If whites turn grey, lift on the drawing layer before compositing onto the sheet. For flicker, reseed each part independently and check a repeated seek. Load [verify.js](assets/verify.js) after the brush and call `verifyBrush()` to isolate tool problems.

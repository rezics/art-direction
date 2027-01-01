---
name: rezics-dry-ink
description: Design and animate original dry-ink action illustrations in Canvas with flat color planes, selectively broken contours, splintering bristle trails, staggered exposures and held contact. Use for character gestures, impact shots, wind, leaps or fluid movement where a sparse pen describes depth and force.
license: AGPL-3.0-only
---

# REZICS Dry Ink

Draw the force first. Choose the few places where a line makes depth, weight or motion clearer. Keep the other edges quiet.

1. **Brief the shot.** Name the moving mass, what arrests it, the direction of the effort and one loose part that can carry on after the stop. Pick a camera that shows the gap closing. Keep the requested subject and format.
2. **Thumbnail three poses.** Draw the load, fastest transit and contact as two-value cutouts. Fit a clear wedge of background between the active limbs. Place the contact on a recognizable edge. Test the silhouettes at a quarter size before inking.
3. **Separate planes.** Block the subject with an unoutlined shape and clip a single shadow cut to it. Let that cut cross a seam. Reserve the highest contrast for a hand, eye or bearing surface. Use the [art direction notes](references/direction.md) to choose colors, scale and line hierarchy.
4. **Draw with a missing edge.** Mark an overlap with the heel of the pen. Follow the form a short distance, split into bristles and lift. Leave the open, light-facing side to the color plane. In a dark shot, switch just the lit strokes to paper color.
5. **Set exposure before effects.** Pin the contact in world space. Use two-frame poses through measured motion, single frames at the catch and a short hold under weight. Let the loose part follow on its own track. Draw the fastest trail along the actual route. Stop drawing it once the subject settles.
6. **Render and inspect.** Load [the brush](assets/dryink.js) as a classic script. See the [drawing and exposure API](references/brush.md) for a working shot and reusable controls. Seek the contact from both directions. Compare the preceding and following frames, then play at delivery speed. Inspect the silhouette small and the fibre ends at output size.

Use the bundled `playground.html` to step through three directed examples. For their frame ranges see the [exposure sheets](references/exposure.md). For a new subject, carry over the decisions about overlaps and contact, and invent the shapes and motion from the brief.

If the image reads as a sticker, erase the longest contour and deepen a single undercut. If the ink crawls during a hold, keep its seed and local path attached to the drawing. If an impact feels soft, move the preceding pose farther away, register the contact exactly and delay the rebound of the free end.

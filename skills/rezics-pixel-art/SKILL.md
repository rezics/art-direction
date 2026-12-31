---
name: rezics-pixel-art
description: Draw and animate original low-resolution pixel art. Use for grid-aligned sprites, environmental loops, character cycles, tile work, limited palettes, or repairing shimmer and blurred pixel edges in Canvas art.
license: AGPL-3.0-only
---

# REZICS Pixel Art

Design in cells. A cluster is a connected patch of one colour. Give each major cluster a role in describing the pose, light or depth.

1. **Set the shot.** Extract the subject, action, viewing size, loop or endpoint, and delivery format from the brief. Choose a grid with integer enlargement at the requested size. At 960 × 540, try 240 × 135 for scenery or 160 × 90 for larger marks. Reserve a few cells for the smallest action the viewer needs to see.
2. **Sketch the decisive frame.** Block the subject, its support and distant masses in three values. Inspect at native size. Open a gap between touching shapes that need separate identities. Establish an anchor such as a hip, axle, hinge or resting foot and measure other positions from it.
3. **Cut the shapes.** Follow [Clusters and timing](references/direction.md) for contour rhythm, ramps, lettering, staging and motion. Draw the light plane and subtract pockets of shadow. Assign the sharpest value change to the action. Limit scattered single cells to cues that earn attention.
4. **Animate by exposure.** Draw contact and extreme poses first. Record how long each holds. Move rigid clusters as units and redraw bending edges. Check the track of the anchor against the surrounding world. For a loop, compute each position from a frame index and include the wrap in the timing chart.
5. **Render.** For a browser deliverable, load [the brush](assets/pixel.js) and use the [Canvas recipes](references/brush.md). Draw on one native board and enlarge once. In other tools use an indexed or hard-edged brush and nearest-neighbour export. Preserve the requested file format, dimensions and alpha.
6. **Review and recover.** Check a native-size still, an enlarged still, and playback at delivery speed. Scrub in reverse across the cut. For crawling edges, isolate the silhouette and round one root before adding local offsets. For muddy light, remove intermediate colours until foreground and distance separate. If only the export is soft, inspect backing dimensions, transform and resampling before redrawing.

To study specific failures, open [the offline playground](playground.html). Compare the fire's light bands, the runner's foot plant and the street's reflections in motion. The [study source](assets/studies.js) gives complete frame functions. The brush works independently.

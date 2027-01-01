---
name: rezics-painted-wood
description: Design and animate painted wooden toys, wind-up mechanisms and carved miniature scenes in Blender or as Canvas side views. Use for lathe work, sawn silhouettes, milk paint, visible end grain, brass pivots and grounded mechanical motion.
license: AGPL-3.0-only
---

# REZICS Painted Wood

Give the subject a construction a toymaker could explain. Pick one moving part whose action communicates the brief even in silhouette.

1. Decide the deliverable, scale and viewing angle. For a lit sculptural scene or editable animation, use [the Blender tools](references/blender.md). For a fast side elevation or an interactive study, use [the browser tools](references/canvas.md). The browser studies are drawn interpretations of wooden toys.
2. Sketch a rest pose, the widest excursion and a contact. Mark the floor, weight-bearing points, pivot centres and travel of the leading tip. Preserve the subject's distinctive contour while reducing it to rigid pieces.
3. Assign each piece a cut. Turn the thick masses, saw the expressive profiles, drill the openings and fit the hardware. Choose where raw timber and paint meet. Use [the art direction notes](references/direction.md) to plan grain, ornament, lettering, lens and light.
4. Hang each moving assembly from its own pivot. Attach painted marks to that same piece. Solve the contact first, then add a short wind-up, follow-through and a quiet hold.
5. Render a small proof. Inspect the silhouette, clearances and shadow at both contacts, the extremes and one intermediate frame. Check at final size for floating paint, clipped highlights and grain crawling across a moving part.
6. Deliver the requested scene or artwork with its reproduction command and any limitations. Use fresh output folders to keep earlier renders recoverable.

For a working example, open `playground.html` locally or build the wind-up finch from the skill directory in a fresh headless Blender process.

```sh
blender -b --factory-startup -t 6 --python-exit-code 1 --python scripts/build.py -- --out .temp/finch --draft
```

## Inspect the scene

With MCP for Blender connected, open a copy of the built scene. Confirm the active camera with `get_scene_info`. Compare frames 1, 22, 45, 57 with `look` in frames mode, camera view, first solid and then rendered. Check heel clearance at the jump, beak contact and key rotation. Without the add-on, inspect the same frames from the saved project. Run the builder in a fresh background process to protect open work.

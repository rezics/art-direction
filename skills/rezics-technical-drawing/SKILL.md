---
name: rezics-technical-drawing
description: Create or animate precise REZICS blueprint illustrations with orthographic projections, exploded assemblies, mechanical sections, measured dimensions, and progressive line drawing on Prussian blue.
license: AGPL-3.0-only
---

# Technical drawing

State the question the plate answers, such as where a part seats or how far a linkage moves. Distinguish supplied dimensions from an illustrative model. For an invented object, use consistent drawing units and avoid implying manufacturing tolerances.

1. Sketch the smallest set of views that explains the action. Establish a datum, axes, moving centers and clearances. Use the same part geometry for the view and its dimensions.
2. Block envelopes and reserve space for extension lines before adding internal detail. Follow [plate design](references/direction.md) for line weights, sections, projection choices and motion.
3. Load [the local brush](assets/blueprint.js) as a classic script. [Drawing recipes](references/brush.md) covers construction, projection, hatching, progressive strokes and measurements. Build the new subject in a separate scene.
4. Solve part positions from one driving value per mechanism. Draw hidden work first, then exposed faces, cuts, centerlines and dimensions. Trace contours in assembly order when showing construction. Keep each moving mark attached to its feature.
5. Render the assembled view, maximum separation and the frame with least clearance. At delivery size, check arrow tips, values, occlusion and moving joints. Compare matching coordinates across views. If a witness crosses another label, move the entire dimension line or change projection.
6. Deliver the requested still or motion piece and editable geometry when useful. State the scale convention and any illustrative assumptions.

[The playground](playground.html) runs the [worked studies](assets/studies.js) at 960 × 540 and 24 frames per second. Use the brush independently at the requested resolution and cadence.

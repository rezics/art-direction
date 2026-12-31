---
name: rezics-constellations
description: Compose or animate pictures made of flowing type. Use for calligrams, text along contours, silhouettes sampled into glyphs, and letter fields that migrate between shapes in a REZICS night sky.
license: AGPL-3.0-only
---

# Constellations of type

Ask what the audience should recognize first, then what they should be able to read. Preserve supplied wording. For an open brief, write a short line whose cadence follows the subject's action. Choose a second form only when the transition carries meaning.

1. Sketch the subject in silhouette. Pick one defining gap, a long gesture and a hinge or fixed point. Leave room along the gesture for motion. Draw a few smaller curves to describe volume.
2. Set the essential words on the long curve. Use the small curves for shorter phrases or punctuation. Keep holes open and ends tapered. [Composition and motion](references/direction.md) explains hierarchy, color and transitions.
3. Load [the local brush](assets/constellations.js) as a classic script. Use [the drawing recipes](references/brush.md) to build routes, sample a transparent mask or bind two fields. Draw the new subject in its own scene. The brush works on its own.
4. Animate a structural change first. Attach each glyph to its path, then vary a few star accents. Calculate positions from frame number and fixed seeds so scrubbing is repeatable.
5. Render the two clearest frames, the hardest transition and adjacent frames across the loop seam. Check the silhouette at thumbnail scale and spacing at delivery size. If the phrase vanishes, shorten secondary copy or enlarge its path. If a transition flashes, preserve pair order and make unlike letters exchange while dim.
6. Deliver the requested still or sequence with an editable scene when useful. Describe which phrase leads and any legibility tradeoff.

Open [the local playground](playground.html) to compare repairs or inspect [the studies](assets/studies.js) for worked scenes. The playground uses a 960 × 540 drawing at 24 frames per second. Adapt framing and timing to the brief.

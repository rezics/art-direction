---
name: rezics-gouache
description: Direct original hand-painted gouache backgrounds, animated landscape studies, and atmospheric illustrations. Use for opaque brushwork, broken foliage, shifting sun or weather, depth by color temperature and multiplane camera movement. Includes standalone Canvas 2D brushes.
license: AGPL-3.0-only
---

# REZICS Gouache

Build a place the story can act upon. Keep the painting still wherever a change would distract from that action.

## Plan the shot

1. Write the subject's verb, the place, what the light reveals and the moment it changes. Preserve the requested format and constraints. For a still, pick the instant when the change reads in silhouette.
2. Sketch three thumbnail values. Connect one dark mass to a frame edge. Use a quiet middle value behind the action and save the smallest high-contrast break for its leading edge. Resolve the camera height and contact line before adding texture.
3. Locate the key light outside or inside the frame. Name one receiving surface and one solid that interrupts the beam. Compare a cool key with warm bounce and the opposite arrangement. Pick the one that explains the action at thumbnail size.
4. Assign the sky, distant forms, stage, subject and foreground to as few independent planes as the shot needs. Draw through occlusions, allowing for the entire travel of the camera. See [field notes](references/direction.md) for palette, scale, type and motion decisions.

## Paint and move

- Load [the brush](assets/gouache.js) as a classic browser script. Use [the working example and API](references/brush.md) to build original shapes at the target aspect ratio. The included [studies](assets/studies.js) demonstrate staging and timing. Recompose around the new subject.
- Lay an opaque ground beyond all four edges. Turn the flat with each surface. Group exposed marks by plane and keep some broad passages unbroken. Cut back excess foliage by repainting sky holes. Leave the cleanest silhouette around the moving subject.
- Hold seed and pigment choices stable on each plane. Cache completed layers by resolution and all inputs that change their paint. Move the layers from absolute frame time. Animate only the necessary contact, overlap, reflected light and secondary motions. Keep the same seed on moving forms.
- Render the key moment and both extremes, then a loop or the requested duration. Inspect at delivery size and as a small thumbnail. Scrub backwards to catch crawling bristles, gaps between planes, sliding contacts and jumps across the seam. Test the least and most saturated views.
- When the picture goes flat, remove detail from the far plane and compress its value range. When the action gets lost, repaint its immediate surround before adding accents. When light feels detached, break the receiving patch across surface changes and occlude the beam. Recheck the original brief after each correction.

For browser verification load [the invariants](assets/verify.js) after the brush and run `verifyBrush()`. The test covers pressure, pigment stops, full coverage and repeatability. It cannot judge the story or painting.

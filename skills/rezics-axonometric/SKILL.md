---
name: rezics-axonometric
description: Build or revise cutaway miniatures, axonometric maps and animated tabletop dioramas with parallel projection. Use for a Blender scene with assembled geometry, an offline Canvas study of its moving parts, or both. Suitable for small landscapes, architecture, transport and mechanical exhibits.
license: AGPL-3.0-only
---

# REZICS • Axonometric miniature

A model earns its scale when a small, familiar thing fits the place made for it. Give the viewer a handle for judging size, such as a handrail beside a gate. Then show how something works.

## Set the view

1. Extract a subject, a support, one moving connection and the requested deliverables. Pick a repeatable unit from the subject. A stair tread, wheel diameter or crate width can set the rest of the model.
2. Sketch the footprint from above. Draw the moving part at both limits, include its swept area, and reserve a strip of open ground on the viewing side. Mark where supports must meet.
3. Choose an orthographic view from positive X and negative Y, with Z up. Start at 31° heading and 27° elevation. Raise the eye to show a route, lower it to show a façade. If true isometry matters, use 45° and approximately 35.26439°.
4. Frame the union of all poses. Keep two visible edges of the support, the highest moving tip and the cast shadow inside the image. Lock the view for the shot.

## Make the place

- Build the support in two or three readable courses. Carry the same plan through the layers or deliberately step it back. Break long mechanical runs with one curved boundary or irregular planting.
- Block the landmark, then add the actor, its seat or guides, and a single scale cue. Work back to front on Canvas. In Blender, group pieces that share a pivot before adding bevels.
- Separate the top, front and side by value. Keep one saturated accent moving against a quieter field. Spend fine detail on the connection the viewer should follow. See [art direction and review](references/direction.md) for color, small inscriptions and motion.
- Establish contact numerically. For a wheel, add its radius to the top of the rail. For a hinge, rotate all connected points in the local plane around the pin. Verify that a swept blade clears the nearest fixed railing.
- For a build sequence, show the bare support, fit the structures in dependency order, then operate the finished model. For a loop, match position and velocity at the wrap and omit the duplicate end frame.

## Choose the deliverable

- For editable solids, lights and keyframes, read [Blender workshop](references/blender.md). Reuse the tools in [scripts/build.py](scripts/build.py) in a fresh headless process. Its stage function resets the current file. Adapt a working copy for a new subject.
- For a quick projected motion study, read [Canvas workshop](references/canvas.md). Load [assets/axonometric.js](assets/axonometric.js) directly. The browser diagrams use manually ordered drawing passes. Open [playground.html](playground.html) when bundled to compare the three studies and their faults.

## Proof and delivery

Inspect the blank support, first contact, furthest reach and settled pose at thumbnail size. Trace one edge through every adjacent face. Move an occluding prop before changing the camera. If a part floats, check its local origin and support height. If the frame breathes, fit one envelope for the entire shot. If faces flicker in Blender, remove coincident surfaces and reduce bevel widths.

Render the agreed output, reopen the source, and check one moving part at two different frames. Deliver the editable model or runnable source alongside any requested images or movie. State which outputs are rendered solids and which are projected diagrams.
## Inspect the scene

With MCP for Blender connected, open a copy of the built scene. Confirm the active camera with `get_scene_info`. Compare frames 1, 51, 82, 112 with `look` in frames mode, camera view, first solid and then rendered. Check roof clearance, track contact and the unchanging projection. Without the add-on, inspect the same frames from the saved project. Run the builder in a fresh background process to protect open work.

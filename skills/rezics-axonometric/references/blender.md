# Blender workshop

The included script builds an original 120-frame station assembly at 24 fps. Use Blender 5.3 in a fresh headless process. It uses Cycles on CPU and builds its own meshes, materials, lights and actions. No downloaded assets are required.

## Reproduce

Run from the skill directory, with a separate output directory for each version. Paths containing spaces need quotes.

```sh
blender -b --factory-startup -t 6 --python-exit-code 1 --python scripts/build.py -- --out ./proof --draft
blender -b --factory-startup -t 6 --python-exit-code 1 --python scripts/build.py -- --out ./final
blender -b ./proof/axonometric.blend -t 6 -o "//motion-###" -F PNG -f 1,27,51,75,84,112
```

Each build writes `axonometric.blend` and `axonometric.png`. Draft size is 640 × 360, production size 1440 × 810. Pass `--frame 51` after the separator to save and render a different frame from 1 through 120. Frame 112 is the hero. Use `--no-save` for an image only. To render all frames from the saved file, replace `-f 1,27,51,75,84,112` with `-a` and keep a numbered output path. The assembly ends on the completed scene.

## Build a different subject

In a working copy, replace the contents of `build()` and update the timeline marker names in `main()`. The default stage has its floor at Z = −0.76. It looks toward `focus` and shows `span` world units horizontally. Change the call to `stage(args.draft, focus=(0,0,1), span=10)` for this smaller example of a rotating observation arm.

```python
def build():
    stand = Part('Observation base')
    stand.slab(round_plan(6,4,.4),-.76,0,'teal',.04)
    stand.slab(round_plan(5.86,3.86,.37),0,.12,'sand',.025)
    stand.rod((0,0,.12),(0,0,1.36),.35,'ivory',.21,n=24)
    stand.bake()
    head = Part('Turning head',(0,0,1.36))
    head.box((.45,0,.18),(2.16,.42,.36),'vermilion',.052)
    head.rod((1.53,0,.18),(1.67,0,.18),.173,'glass',n=24)
    head.drop((-.51,0,.18),.271,'gold')
    head.arrive(8,23,(0,0,.65),settle=0).bake()
    for f,a in [(24,-.8),(72,.84),(120,-.8)]:
        key(head.root,'rotation_euler',f,(0,0,a))
```

## Part conventions

- `Part(name, origin=(0,0,0), parent=None)` stores local geometry under one empty. Supply another Part as parent for nested pivots. `bake()` creates one mesh per bevel width, clears the pending arrays and leaves the pivot editable.
- `box(center, size, color, edge=0, turn=0)` uses full XYZ extents and a Z angle in radians. `panel(center,(width,depth,height),radius,color,side=False)` is a rounded elevation in XZ. Set `side=True` for YZ.
- `slab(plan, low, high, color, edge=0)` takes a counterclockwise XY polygon without a duplicated closing point. `round_plan(w,d,r)` makes one. For a more complex hull, give `loft(rings,color)` equal-length 3D rings in matching order, progressing along the outward normal of the first ring.
- `rod(a,b,r,color,top=None,n=12)` tapers when a second radius is given. `beam(a,b,w,d,color)` spans an oriented rectangular section. `pipe(points,r,color)` joins straight rods. `drop(center,radii,color)` accepts a radius or XYZ radii. Add `facets=True` for rock faces.
- Use keys from `PALETTE`, or call `finish('enamel','327e92',rough=.4)` after stage creation. The color is six hexadecimal sRGB digits without a hash.
- `arrive(start,end,offset=(0,0,0),axes='xyz',settle=.045)` animates local scale and optional translation. Anchor the origin on a contact face. Use positive durations of at least four frames. A permanently supported component should use a fixed pivot and animate only its free axis.

## Recovery

Avoid two solids occupying the same outside plane. Start the upper course exactly at the lower course’s top. Give thin trim a bevel smaller than half its width. A beveled batch shares one width, so use a smaller value for tiny bars. Check an unexpected black patch with the bevel disabled, then inspect winding and coincident faces.

At the station, frame 1 shows the empty coast. Frames 27, 51 and 75 reveal track, roof and carriage assembly. Frame 84 shows the train before its last roll. Open the saved draft and scrub those frames before spending time on production samples.

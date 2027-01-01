# SPDX-License-Identifier: AGPL-3.0-only
"""Draw an embroidered silhouette in Cycles. Coordinates are in the sketch plane, y down."""
import argparse
import math
import re
import sys
from collections import defaultdict
from pathlib import Path

import bpy
from mathutils import Vector

TAU = math.tau
HERO = 108
UNIT = 0.01
COLORS = {
    "ink": "16233B", "night": "222042", "wine": "522441", "brick": "AC3945",
    "verm": "EA5644", "salmon": "FF9266", "peach": "FFC28C", "honey": "F5AE40",
    "wheat": "FFDA7A", "bone": "FFEFCC", "ice": "CAEFDF", "mint": "6AD6BA",
    "lagoon": "1AA6A9", "lake": "126285", "deep": "103454", "pine": "074859",
}


def rgb(code):
    code = COLORS.get(code, code).lstrip("#")
    values = (int(code[i:i+2], 16) / 255 for i in (0, 2, 4))
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055)**2.4 for x in values)


def lerp(p, q, t):
    return tuple(x + (y - x) * t for x, y in zip(p, q))


def outline(path, step=4):
    """One contour of absolute SVG M, L, Q, C, Z, or a sequence of pairs."""
    if not isinstance(path, str):
        return list(path)
    tokens = re.findall(r"[A-Za-z]|[-+]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?", path)
    result, cmd, i = [], "", 0
    while i < len(tokens):
        if tokens[i].isalpha():
            cmd, i = tokens[i], i + 1
        if cmd == "Z":
            if i != len(tokens):
                raise ValueError("Pass each contour separately")
            if result[-1] != result[0]:
                result.append(result[0])
            break
        if cmd not in ("M", "L", "Q", "C") or (cmd == "M" and result):
            raise ValueError("Use one absolute M, L, Q, C, Z contour")
        count = {"M": 1, "L": 1, "Q": 2, "C": 3}[cmd]
        pts = [(float(tokens[j]), float(tokens[j+1])) for j in range(i, i + count*2, 2)]
        i += count*2
        if count == 1:
            result.extend(pts)
            cmd = "L"
            continue
        pts.insert(0, result[-1])
        length = sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))
        steps = max(3, math.ceil(length / step))
        for k in range(1, steps+1):
            curve = pts
            while len(curve) > 1:
                curve = [lerp(a, b, k / steps) for a, b in zip(curve, curve[1:])]
            result.append(curve[0])
    return result


def mirror(path, side):
    return [(x * side, y) for x, y in outline(path)]


def wing_pair(half):
    return outline(half) + mirror(half, -1)[-2:0:-1]


def oval(x, y, rx, ry, tilt=0, steps=64):
    u, v = math.cos(math.radians(tilt)), math.sin(math.radians(tilt))
    return [(x + rx*u*math.cos(a) - ry*v*math.sin(a),
             y + rx*v*math.cos(a) + ry*u*math.sin(a))
            for a in (TAU*k/steps for k in range(steps))]


def sample(path, pitch, closed=False):
    """Space piercings uniformly in arc length, absorbing the residual at the seam."""
    points = outline(path)
    if pitch <= 0 or len(points) < 2:
        raise ValueError("Pass a positive pitch and at least two points")
    if closed and points[-1] != points[0]:
        points.append(points[0])
    result = []
    distances = [math.dist(p, q) for p, q in zip(points, points[1:])]
    length = sum(distances)
    if not length:
        raise ValueError("A stitch path needs finite length")
    count = max(3 if closed else 1, round(length / pitch))
    j, start = 0, 0
    for k in range(count):
        s = length*k/count
        while j < len(distances)-1 and s >= start + distances[j]:
            start += distances[j]
            j += 1
        result.append(lerp(points[j], points[j+1], (s-start) / distances[j]))
    if not closed:
        result.append(points[-1])
    return result


def rows(path, angle, pitch, span):
    """Clip staggered parallel stitches to the inside of a simple or concave contour."""
    if pitch <= 0 or span <= 0:
        raise ValueError("Pitch and span must be positive")
    u, v = math.cos(math.radians(angle)), math.sin(math.radians(angle))
    points = [(x*u + y*v, -x*v + y*u) for x, y in outline(path)]
    lower, upper = min(y for _, y in points), max(y for _, y in points)
    count = max(1, round((upper-lower) / pitch))
    lines = []
    for k in range(count):
        y = lower + (upper-lower) * (k + 0.5) / count
        crossings = sorted(x0 + (x1-x0)*(y-y0)/(y1-y0)
                           for (x0, y0), (x1, y1) in zip(points, points[1:] + points[:1])
                           if (y0 <= y < y1 or y1 <= y < y0))
        row = []
        for x0, x1 in zip(crossings[::2], crossings[1::2]):
            cut = (math.floor(x0/span) + k*0.413 % 1)*span
            if cut < x0 + span*0.25:
                cut += span
            stops = [x0]
            while cut < x1 - span*0.25:
                stops.append(cut)
                cut += span
            stops.append(x1)
            for a, b in zip(stops, stops[1:]):
                if b-a > pitch*0.34:
                    row.append(((a*u - y*v, a*v + y*u), (b*u - y*v, b*v + y*u)))
        lines.extend(row if k % 2 == 0 else reversed(row))
    return lines


def crossbars(path, width, pitch, closed=False):
    """Normals along a path for satin work, with optional variable column width."""
    points = sample(path, pitch, closed)
    result = []
    for i, (x, y) in enumerate(points):
        prev = points[i-1] if i or closed else points[0]
        nxt = points[(i+1) % len(points)] if i < len(points)-1 or closed else points[-1]
        w = width(i / (len(points)-1)) if callable(width) else width
        scale = w * 0.5 / max(0.001, math.dist(nxt, prev))
        dx, dy = (prev[1]-nxt[1]) * scale, (nxt[0]-prev[0]) * scale
        result.append(((x-dx, y-dy), (x+dx, y+dy)))
    # Fan extra columns across an outside corner before it opens a hole.
    fan = []
    for j, pair in enumerate(result):
        fan.append(pair)
        if not closed and j == len(result)-1:
            break
        nxt = result[(j+1) % len(result)]
        distance = max(math.dist(a, b) for a, b in zip(pair, nxt))
        count = max(1, math.ceil(distance / (1.32*pitch)))
        for k in range(1, count):
            fan.append(tuple(lerp(a, b, k/count) for a, b in zip(pair, nxt)))
    return fan


def world(x, y, z):
    return (x*UNIT, -y*UNIT, z*UNIT)


def add_object(name, data):
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    return obj


def material(name, color, roughness=0.58, metal=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb(color), 1)
    if mat.node_tree is None:
        mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = mat.diffuse_color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metal
    return mat, bsdf


def floss():
    """Rayon with direction-dependent glints and a small dye variation per filament."""
    mat, bsdf = material("Twisted rayon", "bone", 0.43, 0.08)
    nt = mat.node_tree
    dye = nt.nodes.new("ShaderNodeAttribute")
    dye.attribute_name = "dye"
    dye.location = (-480, 250)
    nt.links.new(dye.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Anisotropic"].default_value = 0.77
    bsdf.inputs["Sheen Weight"].default_value = 0.09
    bsdf.inputs["Specular IOR Level"].default_value = 0.34
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    geo.location = (-480, -50)
    nt.links.new(geo.outputs["Tangent"], bsdf.inputs["Tangent"])
    return mat


def strand_group(name, paths, shader):
    """One native hair object for many dyed strands with variable radii."""
    curves = bpy.data.hair_curves.new(name)
    curves.add_curves([len(points) for points, _, _ in paths])
    curves.set_types(type="CATMULL_ROM")
    curves.attributes["position"].data.foreach_set("vector", [
        coord for points, _, _ in paths for point in points for coord in point])
    radius = curves.attributes.new("radius", "FLOAT", "POINT")
    radius.data.foreach_set("value", [r*UNIT for _, radii, _ in paths for r in radii])
    dye = curves.attributes.new("dye", "FLOAT_COLOR", "POINT")
    dye.data.foreach_set("color", [c for points, _, color in paths for _ in points for c in (*color, 1)])
    curves.materials.append(shader)
    return add_object(name, curves)


def plate(name, path, face, height, bevel, shader):
    """Padded textile cutout with a rolled edge. Place the straight top at face."""
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "2D"
    data.fill_mode = "BOTH"
    data.extrude = (height / 2 - bevel) * UNIT
    data.bevel_depth = bevel*UNIT
    data.bevel_resolution = 3
    points = outline(path)
    spline = data.splines.new('POLY')
    spline.points.add(len(points)-1)
    spline.points.foreach_set("co", [c for p in points for c in (*world(*p, 0), 1)])
    spline.use_cyclic_u = True
    data.materials.append(shader)
    obj = add_object(name, data)
    obj.location.z = UNIT*(face-height/2)
    return obj


class Needlework:
    """Schedule individual stitches by first visible frame. Each stitch has a bowed crown."""

    def __init__(self, gauge=2.1, twisted=True):
        self.twisted = twisted
        self.gauge = gauge
        self.batches = defaultdict(list)
        self.index = 0

    def lay(self, lines, color, z, when, rise=1.4, width=None, plunge=1.4):
        width = width or self.gauge*1.18
        start, end = when
        for i, (a, b) in enumerate(lines):
            self.index += 1
            frame = round(start + (end-start)*i/max(1, len(lines)-1))
            # Small variations in tension keep neighboring rows from fusing.
            jitter = math.sin(732.65*self.index)
            shade = 0.955 + 0.14*math.sin(81.9342*self.index) + 0.07*jitter
            radius = width*(0.51 + 0.023*jitter)
            h = min(rise, math.dist(a, b)*0.22) * (1 + 0.11*jitter)
            dye = rgb(color)
            if self.twisted:
                distance = math.dist(a, b)
                ux, uy = ((q-p)/max(0.001, distance) for p, q in zip(a, b))
                count = max(6, math.ceil(distance/2.25))
                strands = [[], []]
                radii = []
                for j in range(count+1):
                    t = j/count
                    x, y = lerp(a, b, t)
                    crown = z + h*math.sin(math.pi*t)
                    tip = j in (0, count)
                    if tip:
                        crown -= plunge
                    angle = t*distance*0.53 + self.index*0.53
                    r = radius*(0.52 if tip else 1.0)
                    offset = 0.33*r
                    cross = offset*math.cos(angle)
                    lift = offset*math.sin(angle)
                    strands[0].append(world(x-uy*cross, y+ux*cross, crown+lift))
                    strands[1].append(world(x+uy*cross, y-ux*cross, crown-lift))
                    radii.append(r*0.83)
                for strand, value in zip(strands, (1.07, 0.92)):
                    self.batches[frame].append((strand, radii, tuple(c*shade*value for c in dye)))
            else:
                edge = min(0.26, 1.55/max(1, math.dist(a, b)))
                pts = [world(*lerp(a, b, t), z+dz) for t, dz in (
                    (0, -plunge), (edge, 0), (0.5, h), (1-edge, 0), (1, -plunge))]
                radii = [radius*v for v in (0.45, 0.97, 1, 0.97, 0.45)]
                self.batches[frame].append((pts, radii, tuple(c*shade for c in dye)))

    def fill(self, path, color, angle, z, when, span=36):
        self.lay(rows(path, angle, self.gauge, span), color, z, when)

    def satin(self, path, color, width, z, when, closed=False, rise=2.0, plunge=2.5):
        self.lay(crossbars(path, width, self.gauge, closed), color, z, when,
                 rise=rise, plunge=plunge)

    def run(self, path, color, z, when, length=12, width=2, gap=0.08, closed=False):
        points = sample(path, length, closed)
        if closed:
            points.append(points[0])
        self.lay([(a, lerp(a, b, 1-gap)) for a, b in zip(points, points[1:])],
                 color, z, when, rise=0.75, width=width)

    def finish(self, shader):
        for frame, paths in sorted(self.batches.items()):
            obj = strand_group(f"Pass {frame:03} · {len(paths)} stitches", paths, shader)
            if frame <= 1:
                continue
            for attr in ("hide_render", "hide_viewport"):
                setattr(obj, attr, True)
                obj.keyframe_insert(data_path=attr, frame=frame-1)
                setattr(obj, attr, False)
                obj.keyframe_insert(data_path=attr, frame=frame)


def fabric(name, dark, light):
    mat, bsdf = material(name, dark, 0.91)
    bsdf.inputs["Sheen Weight"].default_value = 0.09
    nt = mat.node_tree

    def node(type_name, x, y):
        n = nt.nodes.new("ShaderNode" + type_name)
        n.location = (x, y)
        return n

    coords = node("TexCoord", -1420, 180)
    # A diagonal wale interrupts the smaller warp and weft.
    mapping = node("Mapping", -1210, 390)
    mapping.inputs["Rotation"].default_value.z = 0.76
    nt.links.new(coords.outputs["Object"], mapping.inputs["Vector"])

    def bands(direction, scale, vector, y):
        n = node("TexWave", -970, y)
        n.bands_direction = direction
        n.inputs["Scale"].default_value = scale
        n.inputs["Distortion"].default_value = 0.28
        n.inputs["Detail Scale"].default_value = 0.6
        nt.links.new(vector, n.inputs["Vector"])
        return n.outputs["Fac"]

    def combine(op, a, b, y, x):
        n = node("Math", x, y)
        n.operation = op
        nt.links.new(a, n.inputs[0])
        nt.links.new(b, n.inputs[1])
        return n.outputs[0]

    twill = bands("X", 11, mapping.outputs["Vector"], 780)
    warp = bands("X", 19, coords.outputs["Object"], 320)
    weft = bands("Y", 19, coords.outputs["Object"], -130)
    yarn = combine("MULTIPLY", warp, weft, 310, -740)
    weave = combine("ADD", twill, yarn, 520, -540)
    mix = node("MixRGB", -330, 510)
    mix.inputs[1].default_value = (*rgb(dark), 1)
    mix.inputs[2].default_value = (*rgb(light), 1)
    mix.use_clamp = True
    nt.links.new(weave, mix.inputs[0])
    nt.links.new(mix.outputs[0], bsdf.inputs["Base Color"])
    bump = node("Bump", -330, 170)
    bump.inputs["Strength"].default_value = 0.45
    bump.inputs["Distance"].default_value = 0.013
    nt.links.new(weave, bump.inputs["Height"])
    nt.links.new(bump.outputs[0], bsdf.inputs["Normal"])
    return mat


def cloth_z(x, y):
    return -1.0 + 0.8*math.sin(x/42 + y/77) + 0.9*math.cos(x/66-y/22) + (
        14*math.sin(x/54 + y/81) + 6.8*math.sin(x/21+y/31)
    ) * max(0, min(1, (math.hypot(x, 1.42*y)-345)/90))


def cloth():
    points, faces = [], []
    nx, ny = 161, 121
    for j in range(ny):
        for i in range(nx):
            x, y = (i-nx//2)*9, (j-ny//2)*9
            points.append(world(x, y, cloth_z(x, y)))
            if i and j:
                a = j*nx+i
                faces.append((a-nx-1, a-1, a, a-nx))
    mesh = bpy.data.meshes.new("Worn twill")
    mesh.from_pydata(points, [], faces)
    for poly in mesh.polygons:
        poly.use_smooth = True
    mesh.materials.append(fabric("Indigo twill", "11243A", "344967"))
    add_object("Sleeve", mesh)


def stage(draft):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.render.fps = 24
    scene.frame_start, scene.frame_end = 1, 120
    scene.render.resolution_x, scene.render.resolution_y = (640, 360) if draft else (1600, 900)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 6
    scene.cycles.samples = 8 if draft else 24
    scene.cycles.use_denoising = False
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.max_bounces = 0 if draft else 1
    scene.cycles.sample_clamp_direct = 5
    scene.cycles_curves.shape = "THICK"
    scene.cycles_curves.subdivisions = 1
    scene.render.use_persistent_data = True
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.world = bpy.data.worlds.new("Open window")
    scene.world.color = (0.48, 0.58, 0.78)
    camera = bpy.data.cameras.new("Macro")
    camera.type = "ORTHO"
    camera.ortho_scale = 9.42
    obj = add_object("Macro", camera)
    scene.camera = obj
    obj.location = (0, -5.5, 17.8)
    obj.rotation_euler = (Vector((0, 0.05, 0.1)) - obj.location).to_track_quat("-Z", "Y").to_euler()
    for frame, tilt, zoom in [(1, -0.135, 8.73), (76, -0.038, 9.4), (120, 0.06, 9.1)]:
        obj.rotation_euler.rotate_axis("Z", tilt)
        obj.keyframe_insert(data_path="rotation_euler", frame=frame)
        obj.rotation_euler.rotate_axis("Z", -tilt)
        camera.ortho_scale = zoom
        camera.keyframe_insert(data_path="ortho_scale", frame=frame)
    for name, pos, size, power, color in [
        ("Warm window", (-4.5, 2.5, 6.4), 4.2, 920, (1, 0.86, 0.73)),
        ("Sky", (4, -1, 4.8), 5, 295, (0.68, 0.82, 1)),
    ]:
        data = bpy.data.lights.new(name, "AREA")
        data.energy, data.size, data.color = power, size, color
        lamp = add_object(name, data)
        lamp.location = pos
        lamp.rotation_euler = (-lamp.location).to_track_quat("-Z", "Y").to_euler()
        if name == "Warm window":
            for f, p in [(1, (-5.8, -0.5, 5.8)), (83, pos), (120, (-3.2, 4.9, 5.2))]:
                lamp.location = p
                lamp.rotation_euler = (-lamp.location).to_track_quat("-Z", "Y").to_euler()
                lamp.keyframe_insert(data_path="location", frame=f)
                lamp.keyframe_insert(data_path="rotation_euler", frame=f)
    return scene


def render(scene, out, frame=HERO, save=True):
    out = Path(out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    scene.frame_set(frame)
    scene.render.filepath = "//frames/embroidery-####"
    if save:
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=str(out / "embroidery.blend"), compress=True)
    scene.render.filepath = str(out / "embroidery.png")
    bpy.ops.render.render(write_still=True)


# The moon moth is an example pattern. Each half uses the same paper template,
# but the pitch residual, tension and direction of its stitches can vary.
HALF = """M0 -220 C57 -220 81 -178 103 -144
 C144 -168 220 -184 271 -184 C308 -184 355 -191 352 -153
 C349 -131 348 -119 337 -97 C339 -66 319 -50 305 -36
 C303 -10 267 1 248 10 Q239 32 202 35 Q186 48 172 52
 C196 73 207 112 181 144 C175 159 204 166 190 194
 C165 239 111 198 105 161 C86 160 62 150 50 136
 C36 149 30 180 0 180"""
FORE = """M34 -65 C95 -121 165 -159 295 -154
 Q322 -154 323 -140 C303 -105 302 -84 273 -70
 Q278 -45 231 -27 Q218 -5 190 -1
 Q166 22 129 20 C91 20 56 -4 34 -32 Z"""
HIND = """M33 -1 C79 -1 156 20 170 78
 C179 113 154 125 151 148 C150 165 165 171 166 178
 Q139 183 130 133 Q102 145 89 120
 C46 119 30 69 33 -1 Z"""


def star(x, y, radius):
    return [(x+radius*w, y+radius*h) for w, h in (
        (0, -1.35), (0.25, -0.26), (1, 0), (0.25, 0.26),
        (0, 1.35), (-0.25, 0.26), (-1, 0), (-0.25, -0.26))]


def moon_moth(w):
    edge = wing_pair(HALF)
    plate("Midnight felt", edge, 10, 11, 4, fabric("Wool crepe", "10172D", "201C37"))
    w.satin(edge, "bone", 20, 8.5, (1, 19), True, rise=5.9, plunge=5)
    piping = [b for _, b in crossbars(edge, 26, 3.2, closed=True)]
    w.run(piping, "honey", 10.8, (3, 21), length=8, width=3.5, closed=True)
    for side in (-1, 1):
        def fill(shape, color, angle, z, when, span=36):
            w.fill(mirror(shape, side), color, angle*side, z, when, span)

        def satin(path, color, width, z, when, closed=False):
            w.satin(mirror(path, side), color, width, z, when, closed)

        def run(path, color, z, when, width=2.8, length=10):
            w.run(mirror(path, side), color, z, when, length=length, width=width)

        # Hindwing and two trailing lobes, worked from the shoulder down.
        fill(HIND, "brick", 39, 10.6, (10, 28))
        fill("""M41 2 Q132 15 156 68 Q121 120 77 100
              Q39 83 41 2 Z""", "verm", 77, 13.1, (24, 36))
        fill("""M43 8 Q105 14 125 50 Q87 48 62 74 Q44 58 43 8 Z""",
             "salmon", 19, 15.6, (33, 39))
        fill("""M158 77 C167 112 128 124 151 169 C119 138 131 102 158 77 Z""",
             "honey", -66, 13.3, (37, 43))
        satin("M135 132 Q138 172 165 181", "wheat", 5, 15, (42, 48))
        satin("M42 33 Q62 114 113 122", "honey", 7.5, 15, (39, 44))
        for x, y, r in [(66, 74, 4), (75, 88, 5), (88, 98, 5), (104, 103, 4)]:
            fill(oval(x, y, r, r), "bone", 80, 16.5, (47, 53))
        # A dark, gold-rimmed seed with an azurite catchlight.
        fill(oval(109, 62, 32, 30, -16), "ink", 34, 16.7, (48, 54))
        satin(oval(109, 62, 31, 29, -16), "wheat", 6, 18, (53, 58), True)
        fill(oval(111, 64, 16, 18, 17), "lagoon", -70, 19, (56, 60))
        fill(oval(103, 56, 7, 7), "bone", 20, 21.3, (61, 64))
        # Forewing cells fan away from the thorax.
        fill(FORE, "pine", -36, 11, (17, 36))
        fill("""M36 -59 Q175 -159 305 -149
              Q265 -88 222 -72 Q154 -38 56 -35 Z""",
             "lagoon", -17, 13.6, (31, 45))
        fill("""M60 -31 Q201 -42 269 -71 Q183 42 60 -31 Z""",
             "lake", -65, 13.8, (37, 46))
        fill("""M47 -67 Q168 -151 295 -150
              Q275 -125 217 -112 Q149 -105 47 -67 Z""",
             "mint", -50, 16.2, (44, 50))
        fill("""M244 -122 Q252 -147 302 -145
              Q295 -124 278 -119 Q256 -111 244 -122 Z""",
             "verm", -33, 18.5, (52, 55))
        fill(oval(274, -134, 14, 5, -17), "wheat", 76, 21, (57, 60))
        # Dark vein lines converge at the wing root.
        run("M44 -53 Q136 -91 254 -107", "pine", 17.2, (49, 55), 4)
        run("M45 -40 Q166 -39 225 -73", "deep", 16.6, (49, 55), 4)
        run("M183 -49 Q203 -48 222 -35", "deep", 16.5, (53, 55), 4)
        run("M130 -40 Q149 -29 151 -10", "deep", 16.5, (53, 55), 4)
        run("M244 -112 Q225 -96 222 -73", "pine", 16.5, (51, 55), 4)
        satin("M33 -63 C106 -128 195 -164 310 -155", "ice", 6.5, 13.8, (52, 60))
        satin("M52 -12 Q110 36 184 5", "lagoon", 6, 13.5, (52, 57))
        # Scalloped border repeats the dark clefts in the felt.
        for x, y, rx, ry, tilt, color in [
            (298, -84, 14, 6, -48, "bone"), (272, -50, 14, 6, -41, "bone"),
            (243, -21, 13, 6, -31, "bone"), (209, 3, 12, 6, -28, "bone"),
            (176, 21, 9, 5, -22, "bone"), (148, 32, 6, 4, -12, "honey"),
        ]:
            fill(oval(x, y, rx, ry, tilt), color, tilt+90, 13, (58, 64))
        # The large upper eyespots repeat the lower seeds at a different scale.
        fill(oval(158, -77, 53, 41, -19), "ink", 52, 18.7, (57, 64))
        satin(oval(158, -77, 52, 40, -19), "wheat", 7.8, 19.8, (63, 71), True)
        fill(oval(158, -78, 34, 29, -19), "verm", -20, 21.4, (67, 73))
        fill(oval(161, -75, 25, 21, -19), "night", 63, 24, (72, 76))
        fill(star(158, -76, 14), "bone", 0, 26.4, (76, 81))
        fill(oval(174, -87, 4, 4), "wheat", 56, 26.2, (80, 81))
        for x, y, r in [(214, -119, 3.5), (223, -126, 4.5), (233, -134, 3.5),
                        (82, -41, 4), (95, -32, 3)]:
            fill(oval(x, y, r, r), "bone", 90, 19, (70, 77))
        # Amber combs soften the rigid geometry of the wings.
        satin("M12 -84 Q35 -139 83 -129", "honey", 5.5, 11.5, (80, 87))
        for j in range(7):
            u = j/7
            x = 25+49*u
            y = -104-26*math.sin(u*1.65)
            run([(x, y), (x-4+6*u, y-14+3*u)], "wheat", 12.3, (82+j, 82+j), 3.8, 18)
        fill(oval(84, -129, 5, 5), "bone", 27, 12, (89, 90))
        fill(star(56, -161, 8), "bone", 0, 11, (91, 95))
        fill(star(47, 110, 8), "honey", 0, 11, (91, 95))
    # The head, thorax and segmented abdomen close the center seam.
    w.fill(wing_pair("M0 -23 Q33 -28 24 66 Q18 125 0 147"),
           "lake", 80, 11, (66, 74))
    for j, (y, width) in enumerate([(19, 42), (42, 38), (64, 34), (85, 29),
                                    (104, 24), (121, 17), (136, 10)]):
        half = width/2
        path = f"M{-half} {y-4} Q0 {y+13} {half} {y-4}"
        w.satin(path, "honey" if j % 2 == 0 else "wheat", 12-j*0.8,
                13.7, (74+j, 75+j))
    w.fill(oval(0, -77, 23, 24), "honey", -48, 11.5, (79, 85))
    for x in (-17, 17):
        w.fill(oval(x, -79, 9, 11), "night", 90, 14, (84, 87))
        w.fill(oval(x-2, -83, 3.8, 3.8), "ice", 0, 16, (87, 88))
    thorax = wing_pair("M0 -65 Q35 -65 29 -26 C26 -8 16 6 0 14")
    w.fill(thorax, "verm", -30, 14.5, (82, 90))
    w.satin(thorax, "honey", 7, 15, (87, 93), True)
    w.fill(star(0, -32, 18), "bone", 0, 17, (91, 95))
    # An open crescent at the crown leaves the dark felt visible through it.
    w.fill("""M-27 -182 C-21 -148 21 -148 27 -182
              C37 -152 19 -135 0 -135 C-19 -135 -37 -152 -27 -182 Z""",
           "wheat", -4, 10.8, (90, 99))
    w.fill(star(0, -184, 9), "bone", 0, 11, (99, 102))
    for x, y in [(-29, -128), (29, -128), (0, -117)]:
        w.fill(oval(x, y, 3.3, 3.3), "bone", 45, 11, (100, 102))


def loose_floss(name, path, color, shader, lift=0):
    """Rest a three-ply thread on the same folds as the cloth mesh."""
    points = sample(path, 1.7)
    strands = []
    for k in range(3):
        strand = []
        for j, (x, y) in enumerate(points):
            a, b = points[max(j-1, 0)], points[min(j+1, len(points)-1)]
            angle = TAU*k/3 + j*0.73
            offset = math.cos(angle)/max(0.01, math.dist(a, b))
            height = cloth_z(x, y) + 2.2 + math.sin(angle) + lift*math.exp(-j/7)
            strand.append(world(x+(a[1]-b[1])*offset, y+(b[0]-a[0])*offset, height))
        strands.append((strand, [1.23]*len(points), tuple(c*(1.13-0.1*k) for c in rgb(color))))
    return strand_group(name, strands, shader)


def needle(shader):
    """Turn a tapered steel shaft and model a hollow eye for the loose thread."""
    chrome, bsdf = material("Polished steel", "DBEEFF", 0.19, 0.85)
    bsdf.inputs["Anisotropic"].default_value = 0.2
    tip = Vector(world(242, 185, 0.45))
    eye = Vector(world(365, 71, 9))
    axis = (eye-tip).normalized()
    side = Vector((axis.y, -axis.x, 0)).normalized()
    up = side.cross(axis).normalized()
    vertices, faces = [], []
    section = 14

    def ring(center, direction, normal, width, height, join):
        start = len(vertices)
        for j in range(section):
            ang = j*TAU/section
            vertices.append(center + direction*(width*math.cos(ang)*UNIT)
                            + normal*(height*math.sin(ang)*UNIT))
            if join:
                a = j+start
                b = (j+1) % section+start
                faces.append((a-section, a, b, b-section))

    for t, w in [(0, 0.04), (0.14, 1.55), (0.29, 2.15), (0.84, 2.6), (0.91, 2.9),
                 (0.928, 3.2), (0.936, 2.5), (0.939, 0.3)]:
        ring(tip.lerp(eye, t), side, up, w, min(2.6, w), t != 0)
    for k in range(61):
        angle = TAU*k/60
        pos = eye + axis*(0.134*math.cos(angle)) + side*(0.042*math.sin(angle))
        radial = (axis*(0.042*math.cos(angle)) + side*(0.134*math.sin(angle))).normalized()
        ring(pos, radial, up, 1.55, 1.95, k != 0)
    mesh = bpy.data.meshes.new("Needle")
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(chrome)
    for poly in mesh.polygons:
        poly.use_smooth = True
    mesh.update()
    add_object("Needle", mesh)
    loose_floss("Gold strand", """M365 71 C348 45 351 3 392 -3
                C445 -10 452 46 426 67 C397 92 400 133 438 153
                C474 175 522 128 579 156""", "honey", shader, 8)
    loose_floss("Thread end", "M365 71 C395 99 373 148 336 155", "honey", shader)
    loose_floss("Coral offcut", """M-562 -64 C-410 -65 -391 11 -403 89
                C-410 168 -340 200 -305 151 C-282 121 -320 98 -338 128
                C-371 189 -276 258 -247 305""", "verm", shader)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--draft", action="store_true")
    parser.add_argument("--frame", type=int, default=HERO)
    parser.add_argument("--no-save", action="store_true")
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
    if not 1 <= args.frame <= 120:
        parser.error("Choose --frame between 1 and 120")
    scene = stage(args.draft)
    cloth()
    thread = floss()
    patch = Needlework(gauge=2.3)
    moon_moth(patch)
    patch.finish(thread)
    needle(thread)
    for f, label in [(1, "Bind the felt"), (24, "Hindwings"), (43, "Fan the primaries"),
                     (60, "Eyespots"), (83, "Close center"), (102, "Tie off"), (HERO, "Portrait")]:
        scene.timeline_markers.new(label, frame=f)
    print(f"Moon moth · {patch.index:,} laid stitches")
    render(scene, args.out, args.frame, save=not args.no_save)


if __name__ == "__main__":
    main()

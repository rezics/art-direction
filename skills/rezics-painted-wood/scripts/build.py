# SPDX-License-Identifier: AGPL-3.0-only
"""Build a wind-up orchard finch, or import the stock, panel and paint tools in Blender."""
import argparse
import math
from math import cos, pi, radians, sin, tau
from pathlib import Path
import sys

import bpy
from mathutils import Vector
from mathutils.geometry import tessellate_polygon


def color(hex_code):
    """Convert an sRGB paint chip to scene-linear RGBA."""
    triplet = bytes.fromhex(hex_code.lstrip("#"))
    if len(triplet) != 3:
        raise ValueError("Use a six-digit sRGB chip")
    return (*(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
              for v in (x / 255 for x in triplet)), 1.0)


def finish(name, chip, grain=0.15, roughness=0.38, coat=0.12, metallic=0.0, axis="Z"):
    """Pigment with long, irregular growth lines in the part's own coordinates."""
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = color(chip)
    graph = mat.node_tree
    nodes, link = graph.nodes, graph.links.new
    paint = nodes.get("Principled BSDF")
    paint.inputs["Base Color"].default_value = mat.diffuse_color
    paint.inputs["Roughness"].default_value = roughness
    paint.inputs["Coat Weight"].default_value = coat
    paint.inputs["Coat Roughness"].default_value = 0.25
    paint.inputs["Metallic"].default_value = metallic
    if grain <= 0.0:
        return mat

    def node(kind, x, y, label):
        n = nodes.new("ShaderNode" + kind)
        n.location = (x, y)
        n.label = label
        return n

    coord = node("TexCoord", -1200, 150, "Move with the cut")
    scale = node("VectorMath", -1000, 150, "Stretch along the fibre")
    scale.operation = "MULTIPLY"
    scale.inputs[1].default_value = (0.48, 0.69, 1.0) if axis == "Z" else (0.48, 1, 0.7)
    link(coord.outputs["Object"], scale.inputs[0])
    lines = node("VectorMath", -790, 380, "Long growth lines")
    lines.operation = "MULTIPLY"
    lines.inputs[1].default_value = (2.1, 3.1, 22.0) if axis == "Z" else (2.1, 22.0, 3.1)
    link(scale.outputs[0], lines.inputs[0])
    wave = node("TexNoise", -580, 380, "Cambium")
    wave.inputs["Scale"].default_value = 1
    wave.inputs["Distortion"].default_value = 0.34
    wave.inputs["Detail"].default_value = 3.1
    link(lines.outputs[0], wave.inputs["Vector"])
    fibres = node("VectorMath", -790, -50, "Short pores")
    fibres.operation = "MULTIPLY"
    fibres.inputs[1].default_value = (9, 28, 99) if axis == "Z" else (9, 99, 28)
    link(scale.outputs[0], fibres.inputs[0])
    speck = node("TexNoise", -580, -50, "Sawn grain")
    speck.inputs["Scale"].default_value = 1
    speck.inputs["Detail"].default_value = 2
    link(fibres.outputs[0], speck.inputs[0])
    mix = node("MixRGB", -375, 340, "Flecks in paint")
    mix.inputs[0].default_value = 0.38
    link(wave.outputs["Fac"], mix.inputs[1])
    link(speck.outputs["Fac"], mix.inputs[2])
    ramp = node("ValToRGB", -155, 420, "Milk paint over beech")
    low, high = ramp.color_ramp.elements
    low.position, high.position = 0.34, 0.66
    low.color = tuple(v * (1 - grain) for v in mat.diffuse_color[:3]) + (1,)
    high.color = tuple(v * (1 + grain * 0.55) for v in mat.diffuse_color[:3]) + (1,)
    link(mix.outputs[0], ramp.inputs[0])
    link(ramp.outputs[0], paint.inputs["Base Color"])
    bump = node("Bump", -140, 25, "Waxed ridges")
    bump.inputs["Strength"].default_value = 0.22
    bump.inputs["Distance"].default_value = 0.0035
    link(mix.outputs[0], bump.inputs["Height"])
    link(bump.outputs[0], paint.inputs["Normal"])
    paint.location.x += 180
    nodes.get("Material Output").location.x += 180
    return mat


def mount(name, parent=None, at=(0, 0, 0), angles=(0, 0, 0), data=None):
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.location = at
    obj.rotation_euler = angles
    if data is None:
        obj.empty_display_type = "PLAIN_AXES"
        obj.empty_display_size = 0.13
    return obj


def carve(name, parent, at, points, faces, mat, *, smooth=False, angles=(0, 0, 0)):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], faces)
    mesh.update()
    item = mount(name, parent, at, angles, mesh)
    mesh.materials.append(mat)
    for face in mesh.polygons:
        face.use_smooth = smooth
    return item


def strip(start, end, sides, close=True):
    """Join rings in counterclockwise order from the foot of a spindle upwards."""
    return [(start + i, start + (i+1) % sides, end + (i+1) % sides, end + i)
            for i in range(sides if close else sides-1)]


def turn(name, parent, at, profile, mat, *, sides=56, angles=(0, 0, 0)):
    """Revolve sections (height, radius[, depth radius, x shift, y shift]) around Z."""
    verts, faces = [], []
    for i, section in enumerate(profile):
        z, x_radius, *extras = section
        y_radius, x, y = (extras + [x_radius, 0, 0][len(extras):])
        if x_radius <= 0 or y_radius <= 0:
            raise ValueError("Use a small positive end radius for a closed spindle")
        for k in range(sides):
            a = tau * k / sides
            verts.append((x + cos(a)*x_radius, y + sin(a)*y_radius, z))
        if i:
            faces.extend(strip((i-1)*sides, i*sides, sides))
    faces += [list(reversed(range(sides))), list(range(len(verts)-sides, len(verts)))]
    obj = carve(name, parent, at, verts, faces, mat, smooth=True, angles=angles)
    for cap in obj.data.polygons[-2:]:
        cap.use_smooth = False
    return obj


def disc(name, parent, at, radius, depth, mat, *, bevel=0.018, angles=(0, 0, 0), aspect=1):
    b = min(bevel, 0.48 * depth, 0.48 * radius)
    def rim(top):
        z = (depth / 2 - b) * (1 if top else -1)
        for i in range(5):
            a = pi/2 * ((i / 4) if top else i / 4 - 1)
            r = radius - b + b*cos(a)
            yield z + b*sin(a), r, r * aspect
    return turn(name, parent, at, [*rim(False), *rim(True)], mat, angles=angles)


def round_stock(name, parent, at, radii, mat, *, bend=0, fullness=0,
                cap=None, seam=None, sides=96, levels=36):
    """Return a carved oval and its local surface map, parameterised in radians.

    The map takes azimuth from -X toward -Y, latitude up from the equator
    and outward paint thickness. A callable seam can separate two pigments.
    """
    x, y, z = radii

    def point(a, b, lift=0.0):
        breadth = cos(b)*(1 - fullness*sin(b))
        return Vector((bend*sin(b) - (x+lift)*cos(a)*breadth,
                       -(y+lift)*sin(a)*breadth, (z+lift)*sin(b)))

    verts, faces = [], []
    half = levels // 2
    for i in range(levels+1):
        for j in range(sides):
            a = -pi + tau*j/sides
            cut = seam(a) if seam else 0
            t = (i - half) / (half if i <= half else levels-half)
            b = cut + t * (pi/2 - 0.001 - (cut if t > 0 else -cut))
            verts.append(point(a, b))
        if i:
            faces.extend(strip((i-1)*sides, i*sides, sides))
    faces += [list(reversed(range(sides))), list(range(len(verts)-sides, len(verts)))]
    obj = carve(name, parent, at, verts, faces, mat, smooth=True)
    if cap:
        obj.data.materials.append(cap)
        for face in obj.data.polygons[half*sides:-2]:
            face.material_index = 1
        obj.data.polygons[-1].material_index = 1
    return obj, point


def oval(name, parent, at, radii, mat, *, angles=(0, 0, 0)):
    obj, _ = round_stock(name, parent, at, radii, mat, sides=48, levels=24)
    obj.rotation_euler = angles
    return obj


def daub(name, owner, surface, center, radii, mat, *, tilt=0, taper=0, lift=0.007):
    """Paint a fitted oval or petal on curved stock. Taper pulls the positive Y tip."""
    def sample(x, y):
        u = radii[0] * x * (1 - taper*y)
        v = radii[1] * y
        return surface(center[0] + u*cos(tilt) - v*sin(tilt),
                       center[1] + v*cos(tilt) + u*sin(tilt), lift)
    verts, faces = [sample(0, 0)], []
    rings = max(5, math.ceil(max(radii)*22))
    sides = max(36, rings*4)
    for k in range(1, rings+1):
        for i in range(sides):
            a = tau * i / sides
            verts.append(sample(k*cos(a)/rings, k*sin(a)/rings))
        if k == 1:
            faces.extend((0, i+1, (i+1) % sides+1) for i in range(sides))
        else:
            faces.extend(strip(1+(k-1)*sides, 1+(k-2)*sides, sides))
    return carve(name, owner, (0, 0, 0), verts, faces, mat, smooth=True)


def contour(first, *curves, steps=10):
    """Sample a closed sequence of cubic segments given their two handles and end."""
    points = [first]
    for p1, p2, end in curves:
        start = points[-1]
        for i in range(1, steps+1):
            t = i/steps
            points.append(tuple((1-t)**3*a + 3*t*(1-t)**2*b + 3*t*t*(1-t)*c + t**3*d
                                for a, b, c, d in zip(start, p1, p2, end)))
    if points[0] == points[-1]:
        points.pop()
    return points


def ring(radius, center=(0, 0), count=56):
    return [(center[0]+radius*cos(i*tau/count), center[1]+radius*sin(i*tau/count))
            for i in range(count)]


def panel(name, parent, at, outline, depth, mat, *, bevel=0.025, bores=(), angles=(0, 0, 0)):
    """Scroll-saw a local XY outline, optional through holes, and sand both rims."""
    if depth <= 0 or bevel < 0 or 2 * bevel >= depth:
        raise ValueError("The panel needs a positive core between the bevels")
    paths, faces, verts = [], [], []
    for i, path in enumerate([outline, *bores]):
        area = sum(a[0]*b[1]-a[1]*b[0] for a, b in zip(path, path[1:]+path[:1]))
        ordered = path if (area > 0) == (i == 0) else path[::-1]
        points = [Vector((x, y)) for x, y in ordered]
        offsets = []
        for j, pos in enumerate(points):
            prev = (pos-points[j-1]).normalized()
            nxt = (points[(j+1) % len(points)]-pos).normalized()
            bisect = prev+nxt
            offsets.append(Vector((-bisect.y, bisect.x))/max(0.58, 1+prev.dot(nxt)))
        paths.append((points, offsets))

    # Roll the edge first. Bevels applied to a triangulated perforated face can
    # collapse against invisible diagonals and leave the bow without a highlight.
    layers = [(0, -depth/2), (0, depth/2)]
    if bevel:
        layers = []
        for sign in (-1, 1):
            for step in range(6):
                a = pi/2 * (step/5 if sign > 0 else 1-step/5)
                layers.append((bevel*(1-cos(a)), sign*(depth/2-bevel+bevel*sin(a))))
    n = sum(len(path) for path, _ in paths)
    for i, (inset, z) in enumerate(layers):
        loops = []
        for path, offsets in paths:
            start = len(verts)
            loop = [Vector((*(pos+inset*offset), z)) for pos, offset in zip(path, offsets)]
            loops.append(loop)
            verts.extend(loop)
            if i:
                faces.extend(strip(start-n, start, len(loop)))
    last = len(verts)-n
    for tri in tessellate_polygon(loops):
        faces += [tri[::-1], tuple(v+last for v in tri)]
    item = carve(name, parent, at, verts, faces, mat, angles=angles)
    if bevel:
        for face in item.data.polygons[:last]:
            face.use_smooth = True
    return item


def orchard_palette():
    return {
        "ink": finish("Petrol blue", "123E4D", 0.255),
        "blue": finish("Kingfisher", "087985", 0.22, axis="Y"),
        "pine": finish("Aged teal", "105A66", 0.314, axis="Y"),
        "sky": finish("Eau de nil", "84D5C0", 0.12, axis="Y"),
        "coral": finish("Red lead", "E64825", 0.29),
        "red": finish("Currant", "AE2825", 0.23),
        "pink": finish("Rose hip", "FB6842", 0.16),
        "honey": finish("Egg yolk", "FAAD23", 0.28),
        "amber": finish("Ochre", "DE761A", 0.24),
        "milk": finish("Warm ivory", "FFF3CD", 0.175),
        "wood": finish("Clear beech", "E6A362", 0.55, axis="Y"),
        "toast": finish("End grain", "9F512C", 0.63),
        "black": finish("Polished ebony", "211721", 0, 0.18, 0.46),
        "brass": finish("Satin brass", "FABC58", 0, 0.27, 0.08, 0.84),
        "patina": finish("Aged brass", "835124", 0, 0.38, 0.12, 0.67),
    }


def make_head(hinge, p):
    def cap_line(a):
        t = abs(a)
        return -0.63 + 0.73*math.exp(-(t/1.6)**6) + 0.46*math.exp(-((t-0.75)/0.55)**2)
    head, surface = round_stock("Ivory cheeks", hinge, (0, 0, 0.51), (1.02, 0.98, 0.923),
                                p["milk"], fullness=0.074, cap=p["ink"], seam=cap_line,
                                sides=144, levels=64)
    for side in [-1, 1]:
        a, b = side*0.845, 0.084
        normal = (surface(a+0.01, b)-surface(a-0.01, b)).cross(
            surface(a, b+0.01)-surface(a, b-0.01)).normalized()
        socket = mount("Eye socket", head, surface(a, b))
        socket.rotation_euler = normal.to_track_quat("Z", "Y").to_euler()
        disc("Ebony rim", socket, (0, 0, -0.008), 0.131, 0.036, p["toast"], bevel=0.015)
        oval("Bright eye", socket, (0, 0, 0.005), (0.123, 0.13, 0.063), p["black"])
        daub("Blush", head, surface, (side*1.132, -0.15), (0.152, 0.148), p["pink"])
        for j in range(3):
            daub("Cheek fleck", head, surface, (side*(1.073+j*0.057), -0.137+0.029*cos(j*3)),
                 (0.011, 0.013), p["milk"], lift=0.013)
        for j in range(3):
            daub("Crown brush", head, surface, (side*(1.65+j*0.189), 0.27-j*0.094),
                 (0.049, 0.122-0.017*j), p["sky" if j < 2 else "honey"],
                 tilt=side*0.61, taper=0.48)

    beak = mount("Bill", head, (-0.946, 0, -0.102))
    turn("Upper bill", beak, (0, 0, 0), [
        (-0.075, 0.134, 0.234, 0.035), (-0.026, 0.148, 0.262, 0.047),
        (0.026, 0.155, 0.265, 0.051), (0.118, 0.146, 0.241, 0.049),
        (0.23, 0.119, 0.193, 0.035), (0.355, 0.078, 0.131, 0.007),
        (0.454, 0.044, 0.073, -0.026), (0.497, 0.022, 0.037, -0.046),
        (0.508, 0.006, 0.012, -0.052),
    ], p["honey"], angles=(0, -pi/2, 0))
    jaw = mount("Chirp", beak, (0, 0, -0.128))
    turn("Lower bill", jaw, (0, 0, 0), [
        (-0.064, 0.096, 0.18, -0.04), (-0.02, 0.101, 0.23, -0.039),
        (0.025, 0.109, 0.238, -0.038), (0.153, 0.088, 0.191, -0.025),
        (0.311, 0.051, 0.113, 0.004), (0.391, 0.027, 0.053, 0.024),
        (0.404, 0.01, 0.017, 0.032),
    ], p["amber"], angles=(0, -pi/2, 0))
    for i, (x, y, length, tint) in enumerate([
        (-0.239, 0.037, 0.484, "coral"), (0.136, -0.054, 0.416, "honey")
    ]):
        tuft = turn("Carved crown", head, (x, y, 0.796), [
            (length*t, 0.042 + 0.101*sin(pi*t)**0.57, 0.028 + 0.093*sin(pi*t)**0.54,
             0.228*t**2 - 0.034*sin(pi*t)) for t in (u/20 for u in range(21))
        ], p[tint])
        tuft.rotation_euler.y = 0.23+i*0.38
    return jaw


def make_wing(hinge, p, side):
    # The pin sits at the centre of the daisy. The board and its paint turn together.
    board = mount("Pinion", hinge, (-0.12, -side*0.906, 0.54), (side*pi/2, 0, 0))
    wing = mount("Wing bearing", board)
    shape = contour(
        (-0.485, -0.074),
        ((-0.563, 0.292), (-0.218, 0.539), (0.177, 0.48)),
        ((0.573, 0.428), (0.98, 0.146), (1.389, 0.102)),
        ((1.635, 0.075), (1.547, -0.135), (1.223, -0.252)),
        ((1.38, -0.348), (1.139, -0.515), (0.892, -0.486)),
        ((0.984, -0.622), (0.707, -0.68), (0.453, -0.6)),
        ((0.175, -0.578), (-0.402, -0.53), (-0.485, -0.074)),
    )
    def cut(tint, depth, offset, scale, bevel):
        path = [((x-0.39)*scale+0.39, y*scale*side) for x, y in shape]
        panel("Flight feather", wing, (0, 0, offset), path, depth, p[tint], bevel=bevel)
    cut("wood", 0.174, 0, 1, 0.042)
    cut("pine", 0.13, 0.085, 0.984, 0.039)
    front = 0.151
    for i, (u, v, width, angle) in enumerate([
        (0.957, -0.012, 0.319, -0.144), (0.824, -0.201, 0.251, -0.212),
        (0.641, -0.381, 0.198, -0.28)
    ]):
        oval("Quill mark", wing, (u, side*v, front), (width, 0.046, 0.009),
             p["sky" if i != 1 else "milk"], angles=(0, 0, side*angle))
    for i in range(8):
        a = tau*i/8+0.18
        oval("Daisy petal", wing, (0.276*cos(a), 0.276*sin(a), front),
             (0.102, 0.055, 0.01), p["milk"], angles=(0, 0, a))
    disc("Painted washer", wing, (0, 0, front+0.009), 0.163, 0.032, p["honey"])
    disc("Recess", board, (0, 0, front+0.03), 0.116, 0.026, p["patina"])
    oval("Pivot", board, (0, 0, front+0.058), (0.091, 0.091, 0.052), p["brass"])
    for i in range(4):
        oval("Seed", wing, (0.46+i*0.075, side*(0.224-i*0.031), front),
             (0.022, 0.023, 0.01), p["honey"])
    return wing


def make_tail(parent, p):
    base = mount("Tail fan", parent, (0.749, 0, 0.48))
    for i, (y, length, lift, tint) in enumerate([
        (0.246, 1.56, 0.45, "ink"), (-0.015, 1.71, 0.311, "blue"),
        (-0.247, 1.41, 0.155, "ink")
    ]):
        vane = mount("Tail pivot", base, (0, y, 0), (0, pi/2-lift, y*0.425))
        profile = [(0, 0.073, 0.148), (length*0.72, 0.137, 0.242),
                   (length*0.829, 0.138, 0.245), (length*0.919, 0.122, 0.22),
                   (length*0.976, 0.073, 0.143), (length, 0.018, 0.047)]
        turn("Tail", vane, (0, 0, 0), profile, p[tint])
        for j, f in enumerate([0.681, 0.754]):
            width = 0.019 if j == 0 else 0.047
            disc("Tail band", vane, (0, 0, length*f), 0.144, width,
                 p["honey" if not j else "milk"], aspect=1.73, bevel=0.004)
    return base


def make_key(parent, p):
    stock = mount("Wind-up barrel", parent, (0.60, 0.02, 1.051), (0, 0.708, 0))
    turn("Socket", stock, (0, 0, 0), [
        (0.01, 0.159), (0.233, 0.173), (0.294, 0.179), (0.322, 0.173),
        (0.351, 0.155), (0.361, 0.131)
    ], p["patina"])
    disc("Socket lip", stock, (0, 0, 0.302), 0.186, 0.072, p["brass"])
    key = mount("Winding key", stock, (0, 0, 0.101))
    turn("Stem", key, (0, 0, 0), [
        (0.283, 0.084), (0.402, 0.112), (0.444, 0.105), (0.48, 0.088),
        (0.815, 0.085), (0.879, 0.117), (0.91, 0.129), (0.974, 0.127),
        (1.064, 0.091), (1.168, 0.088)
    ], p["brass"])
    for z in (0.459, 0.878, 0.944):
        disc("Knurl", key, (0, 0, z), 0.135 if z > 0.5 else 0.112, 0.032, p["brass"])
    bow = contour(
        (0, 0.228),
        ((-0.108, 0.228), (-0.126, 0.361), (-0.337, 0.361)),
        ((-0.777, 0.361), (-0.797, -0.341), (-0.342, -0.341)),
        ((-0.172, -0.341), (-0.123, -0.192), (0, -0.192)),
        ((0.123, -0.192), (0.172, -0.341), (0.342, -0.341)),
        ((0.797, -0.341), (0.777, 0.361), (0.337, 0.361)),
        ((0.126, 0.361), (0.108, 0.228), (0, 0.228)), steps=16)
    panel("Double bow", key, (0, 0, 1.265), bow, 0.128, p["brass"], bevel=0.033,
          bores=(ring(0.18, (-0.327, 0.013)), ring(0.18, (0.327, 0.013))),
          angles=(pi/2, 0, 0))
    return key



def make_feet(root, p):
    for side in [-1, 1]:
        foot = mount("Rocker", root, (0, side*0.32, 0), (0, 0, -side*0.17))
        turn("Varnished sole", foot, (0, 0, 0), [
            (0, 0.38, 0.156, -0.161), (0.015, 0.438, 0.182, -0.16),
            (0.052, 0.478, 0.204, -0.171), (0.084, 0.47, 0.204, -0.179),
            (0.108, 0.451, 0.195, -0.172)
        ], p["wood"])
        turn("Clog", foot, (0, 0, 0), [
            (0.072, 0.458, 0.195, -0.178), (0.09, 0.489, 0.213, -0.175),
            (0.137, 0.501, 0.22, -0.18), (0.201, 0.472, 0.213, -0.166),
            (0.264, 0.39, 0.192, -0.112), (0.292, 0.288, 0.172, -0.058),
            (0.318, 0.19, 0.151, -0.015), (0.325, 0.135, 0.121)
        ], p["honey"])
        turn("Shank", foot, (0, 0, 0), [
            (0.25, 0.088), (0.346, 0.088), (0.392, 0.064),
            (0.73, 0.064), (0.88, 0.094), (0.923, 0.096)
        ], p["patina"])
        disc("Anklet", foot, (0, 0, 0.331), 0.112, 0.082, p["brass"])
        disc("Spring housing", foot, (0, 0, 0.68), 0.092, 0.391, p["brass"])


def make_berry(p):
    base = mount("Orchard berry", at=(-2.79, -0.19, 0.045))
    fruit, globe = round_stock("Crab apple", base, (0, 0, 0.245), (0.32, 0.303, 0.296),
                               p["red"], fullness=-0.094)
    for i, (u, v) in enumerate([(1.98, 0.409), (2.13, 0.157), (2.347, 0.33)]):
        daub("Lenticel", fruit, globe, (u, v), (0.044, 0.05), p["honey"], lift=0.004)
    stem = turn("Twig", fruit, (0, 0, 0.23), [
        (0, 0.029), (0.187, 0.019, 0.02, -0.042), (0.268, 0.033, 0.029, -0.097)
    ], p["toast"])
    leaf = mount("Leaf joint", stem, (-0.053, 0, 0.174), (1.12, -0.36, 0.48))
    panel("Leaf", leaf, (0, 0, 0), contour((0, 0),
          ((-0.178, -0.149), (-0.364, -0.105), (-0.561, 0.118)),
          ((-0.361, 0.236), (-0.161, 0.222), (0, 0))), 0.061, p["blue"], bevel=0.023)
    oval("Midrib", leaf, (-0.235, 0.058, 0.031), (0.17, 0.014, 0.006), p["sky"],
         angles=(0, 0, -0.221))
    return base


def make_finch(p):
    root = mount("Orchard finch")
    make_feet(root, p)
    hip = mount("Spring", root, (0, 0, 1))
    body, breast = round_stock("Breast", hip, (0, 0, 0.495), (1.29, 0.966, 0.994),
                               p["coral"], bend=-0.167, fullness=0.018, sides=128, levels=60)
    daub("Bib", body, breast, (0, -0.044), (0.826, 0.804), p["honey"])
    for row, count in enumerate((6, 5, 4)):
        for i in range(count):
            a = (i - (count-1)*0.5) * 0.212
            daub("Bib seed", body, breast, (a, 0.152-row*0.223),
                 (0.048, 0.074), p["milk"], tilt=-0.32*a, taper=-0.36, lift=0.015)
    disc("Collar", hip, (-0.497, 0, 1.113), 0.631, 0.126, p["red"])
    neck = mount("Neck", hip, (-0.543, 0, 1.136))
    jaw = make_head(neck, p)
    wings = [make_wing(hip, p, side) for side in (1, -1)]
    tail = make_tail(hip, p)
    key = make_key(hip, p)
    return root, hip, neck, jaw, wings, tail, key


def smooth(keys, f):
    """Sample keys with zero endpoint velocity. Values before or after the run hold."""
    if f <= keys[0][0]:
        return keys[0][1]
    for (a, start), (b, end) in zip(keys, keys[1:]):
        if a <= f <= b:
            t = (f-a)/(b-a)
            return start + (end-start)*t*t*(3-2*t)
    return keys[-1][1]


def hop(f, start, end, height):
    """Return horizontal progress and ballistic lift. Both contacts sit at zero."""
    t = min(1.0, max(0.0, (f-start)/(end-start)))
    return t, height * 4*t*(1-t)


def animate(rig, berry):
    root, hip, neck, jaw, wings, tail, key = rig

    def pose(item, attr, k, value):
        getattr(item, attr)[k] = value
        item.keyframe_insert(data_path=attr, index=k, frame=f, group="Clockwork")

    for f in range(1, 122):
        outward, z1 = hop(f, 15, 29, 0.421)
        back, z2 = hop(f, 76, 91, 0.405)
        pose(root, "location", 0, -0.461*(outward-back))
        pose(root, "location", 2, z1+z2)
        compress = smooth([(1, 0), (12, -0.129), (15, 0.069), (28, 0.044), (31, -0.139),
                           (35, 0.03), (38, 0), (45, -0.107), (53, 0.05), (58, 0),
                           (72, -0.124), (76, 0.068), (90, 0.043), (93, -0.13),
                           (98, 0.03), (104, 0), (121, 0)], f)
        pitch = smooth([(1, -3), (11, -12), (17, 7), (25, -3), (31, -14), (36, 3),
                        (39, -4), (45, -37.20), (47, -37.1), (54, 6), (60, 1),
                        (68, 5), (73, -9), (80, -5), (87, 6), (94, -9),
                        (99, 2), (106, -3), (121, -3)], f)
        nod = smooth([(1, -2), (10, 4), (15, -4), (23, 0), (31, -6), (35, 4),
                      (40, -1), (45, -13), (47, -12), (54, 9), (58, 3), (64, 8),
                      (68, 6), (74, 2), (81, -6), (87, 2), (93, -4), (99, 0),
                      (106, -2), (121, -2)], f)
        pose(hip, "location", 2, 1+compress)
        pose(hip, "rotation_euler", 1, radians(pitch))
        pose(neck, "rotation_euler", 1, radians(nod))
        pose(neck, "rotation_euler", 2, radians(smooth([
            (1, 4), (10, 2), (33, 1), (45, 6), (56, 9), (68, 8),
            (78, 2), (99, 4), (109, 9), (119, 4)], f)))
        pose(jaw, "rotation_euler", 1, radians(smooth([
            (1, 0), (42, 0), (45, -8), (49, 0), (54, 0), (57, -17),
            (60, 0), (63, -14), (66, 0), (121, 0)], f)))
        for side, wing in zip((1, -1), wings):
            flap = smooth([(1, 0), (13, -9), (18, 31), (23, -9), (28, 22), (32, -8),
                           (38, 1), (46, 9), (54, -4), (58, 0), (72, -7), (78, 33),
                           (84, -7), (90, 28), (94, -8), (101, 4), (107, 0)], f)
            pose(wing, "rotation_euler", 2, radians(side*flap))
        pose(tail, "rotation_euler", 1, radians(smooth([
            (1, 2), (12, -7), (19, 6), (28, 8), (31, -8), (36, 4), (45, 15),
            (54, -3), (59, 2), (73, -8), (82, 7), (92, -9), (98, 4), (105, 2)], f)))
        pose(key, "rotation_euler", 2, radians(-6+smooth([
            (1, 0), (10, 55), (14, 56), (25, 147), (32, 180), (50, 180),
            (55, 184), (65, 180), (72, 226), (75, 229), (91, 352), (96, 361),
            (103, 360)], f)))
        pose(berry, "rotation_euler", 1, radians(smooth([
            (1, 0), (45, 0), (49, -14), (54, 5), (59, -1.8), (64, 0)], f)))


def studio(draft=False, *, eye=(-6.3, -13.8, 5.18), aim=(-0.25, 0, 1.94),
           focus=(-0.6, -0.62, 2.13), focal_mm=59, paper="90CDC1"):
    """Set up a seamless paper sweep, three soft boxes and a close-focus lens."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 3 if draft else 36
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.cycles.use_denoising = True
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.06 if draft else 0.023
    scene.render.resolution_x, scene.render.resolution_y = (640, 360) if draft else (1440, 810)
    scene.render.resolution_percentage = 100
    scene.render.fps = 24
    scene.frame_start, scene.frame_end = 1, 120
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    world = bpy.data.worlds.new("Window light")
    scene.world = world
    world.node_tree.nodes["Background"].inputs["Color"].default_value = color("D7E3FF")
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.35

    def point_to(obj, spot):
        obj.rotation_euler = (Vector(spot)-obj.location).to_track_quat("-Z", "Y").to_euler()

    def softbox(name, location, chip, watts, width, target):
        source = bpy.data.lights.new(name, "AREA")
        source.shape = "DISK"
        source.size = width
        source.energy = watts
        source.color = color(chip)[:3]
        lamp = mount(name, at=location, data=source)
        point_to(lamp, target)

    softbox("Main scrim", (-5.6, -3.8, 7.2), "FFF0D9", 1010, 2.91, (0, 0, 1.3))
    softbox("Skylight", (3.9, -3.7, 5.4), "DDEFFF", 201, 4, (0, 0, 1.5))
    softbox("Warm bounce", (2, 3.7, 5.87), "FFE7C7", 631, 3.8, (0, 0, 1.8))

    sweep = [(-15, 0), (3.8, 0)] + [
        (3.8 + 2.8*sin(a*pi/40), 2.8-2.8*cos(a*pi/40)) for a in range(1, 21)
    ] + [(6.6, 20)]
    verts = [(x, y, z) for y, z in sweep for x in (-24, 24)]
    floor = finish("Backing paper", paper, 0, 0.89, 0)
    carve("Studio cove", None, (0, 0, 0), verts,
          [(i, i+1, i+3, i+2) for i in range(0, len(verts)-2, 2)], floor, smooth=True,
          angles=(0, 0, -0.434))
    lens = bpy.data.cameras.new("Portrait lens")
    camera = mount("Portrait", at=eye, data=lens)
    point_to(camera, aim)
    lens.lens = focal_mm
    lens.dof.use_dof = True
    lens.dof.focus_distance = (camera.location - Vector(focus)).length
    lens.dof.aperture_fstop = 0.38
    lens.dof.aperture_blades = 9
    scene.camera = camera
    return scene


def build(draft=False):
    """Replace the active startup scene with the sample illustration."""
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    studio_scene = studio(draft)
    paints = orchard_palette()
    animate(make_finch(paints), make_berry(paints))
    for frame, label in [(1, "Curious"), (12, "Wind up"), (15, "Release"), (22, "Apex"),
                         (29, "Land"), (45, "Tap"), (57, "Chirp"), (76, "Return"),
                         (91, "Land again"), (106, "Settle")]:
        studio_scene.timeline_markers.new(label, frame=frame)
    return studio_scene


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--draft", action="store_true")
    parser.add_argument("--no-save", action="store_true")
    parser.add_argument("--frame", type=int, default=1)
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
    if not 1 <= args.frame <= 120:
        parser.error("--frame must be between 1 and 120")
    dest = args.out.expanduser().resolve()
    dest.mkdir(parents=True, exist_ok=True)
    scene = build(args.draft)
    scene.frame_set(args.frame)
    scene.render.filepath = "//frames/painted-wood-####"
    if not args.no_save:
        bpy.ops.wm.save_as_mainfile(filepath=str(dest / "painted-wood.blend"), compress=True)
    scene.render.filepath = str(dest / "painted-wood.png")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()

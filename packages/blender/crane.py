# SPDX-License-Identifier: AGPL-3.0-only
"""The Reed Gate. A small, fully editable kinetic sculpture made from lofted sections."""
from math import cos, sin, pi, radians, tan
from random import Random

import bpy
from mathutils import Vector

TAU = 2 * pi
CYCLE = 48
AZ = radians(29)
DIP = radians(4)
PALETTE = {
    'porcelain': 'fff1d8', 'moon': 'fffbe9', 'pearl': 'e2d8bf', 'silver': 'acbeb8',
    'slate': '374857', 'charcoal': '182439', 'carbon': '101728', 'gilt': 'd59534',
    'amber': 'ffb33b', 'scarlet': 'd22e22', 'cinnabar': 'fd5531', 'umbra': '773c2c',
    'celadon': '547d69', 'pine': '1c544d', 'bottle': '103839', 'moss': '80a274',
    'rose': 'e76765', 'peach': 'ffada0', 'petal': 'ffe2cc', 'wheat': 'e5b262',
    'shadow': '315363', 'stone': '587582',
}
materials = {}


def linear(code):
    def convert(c):
        return c / 12.92 if c < .04045 else ((c + .055) / 1.055) ** 2.4
    return tuple(convert(int(code[n:n + 2], 16) / 255) for n in (0, 2, 4)) + (1,)


def material(name, code, glow=False, top=None):
    m = bpy.data.materials.new(name.title())
    m.diffuse_color = linear(code)
    if glow:
        m.cycles.emission_sampling = 'NONE'
    nodes, links = m.node_tree.nodes, m.node_tree.links
    nodes.clear()
    shader = nodes.new('ShaderNodeEmission' if glow else 'ShaderNodeBsdfDiffuse')
    shader.inputs['Color'].default_value = linear(code)
    if top:
        coordinates = nodes.new('ShaderNodeTexCoord')
        coordinates.location = (-730, 0)
        unpack = nodes.new('ShaderNodeSeparateXYZ')
        unpack.location = (-510, 0)
        ramp = nodes.new('ShaderNodeValToRGB')
        ramp.location = (-300, 0)
        ramp.color_ramp.elements[0].color = linear(code)
        ramp.color_ramp.elements[1].color = linear(top)
        links.new(coordinates.outputs['Generated'], unpack.inputs[0])
        links.new(unpack.outputs['Z'], ramp.inputs[0])
        links.new(ramp.outputs[0], shader.inputs['Color'])
    out = nodes.new('ShaderNodeOutputMaterial')
    out.location = (240, 0)
    links.new(shader.outputs[0], out.inputs['Surface'])
    materials[name] = m


def group(name, parent=None, location=(0, 0, 0)):
    obj = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(obj)
    obj.empty_display_size = .25
    obj.parent = parent
    obj.location = location
    return obj


def geometry(name, vertices, faces, color, parent=None, smooth=True, matte=False):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    colors = [color] if isinstance(color, str) else list(dict.fromkeys(color))
    for shade in colors:
        mesh.materials.append(materials[shade])
    for poly in mesh.polygons:
        poly.use_smooth = smooth
        if len(colors) > 1:
            poly.material_index = colors.index(color[poly.index])
    if matte:
        obj.visible_shadow = obj.visible_diffuse = obj.visible_glossy = False
    return obj


def sample(points, t):
    """Uniform cubic through artist-placed control rings."""
    u = min(1, max(0, t)) * (len(points) - 1)
    i = min(int(u), len(points) - 2)
    f = u - i
    p, q, r, s = (points[max(0, min(len(points) - 1, j))] for j in range(i - 1, i + 3))
    return tuple(b + .5 * f * ((c - a) + f * ((2*a - 5*b + 4*c - d) +
                 f * (3*(b-c) + d-a))) for a, b, c, d in zip(p, q, r, s))


def loft(name, controls, color, parent=None, axis=(0, 1, 0), steps=20, sides=12):
    """Center / half-width / half-height. Axis gives a stable first cross direction."""
    vertices, faces, paint = [], [], []
    for i in range(steps + 1):
        u = i / steps
        position = sample(controls, u)
        center = Vector(position[:3])
        tangent = (Vector(sample(controls, u+.0001)[:3]) -
                   Vector(sample(controls, u-.0001)[:3])).normalized()
        up = tangent.cross(Vector(axis)).normalized()
        span = up.cross(tangent)
        w, h = (max(.0004, v) for v in position[3:])
        for j in range(sides):
            angle = TAU*j/sides
            vertices.append(tuple(center + span*(w*sin(angle)) + up*(h*cos(angle))))
            if i < steps:
                a = i*sides + j
                b = i*sides + (j+1) % sides
                faces.append((a, a+sides, b+sides, b))
                if callable(color):
                    paint.append(color(position, angle+pi/sides))
    faces.extend([tuple(range(sides)), tuple(range(len(vertices)-1, len(vertices)-sides-1, -1))])
    if paint:
        paint += [paint[0], paint[-1]]
    return geometry(name, vertices, faces, paint or color, parent)


def stem(name, path, radius, shade, parent, **kwargs):
    return loft(name, [(*point, radius, radius) for point in path], shade, parent, **kwargs)


def ball(name, center, scales, color, parent, n=16):
    x, y, z = center
    a, b, c = scales
    shape = [(x+a*cos(t), y, z, b*sin(t), c*sin(t))
             for t in [pi*i/10 for i in range(10, -1, -1)]]
    return loft(name, shape, color, parent, steps=n, sides=n)


def loop(obj, attribute, function):
    # Include neighbouring keys for the vector pass at the seam.
    for f in range(-6, CYCLE+7, 3):
        setattr(obj, attribute, function(f * TAU / CYCLE))
        obj.keyframe_insert(data_path=attribute, frame=f+1)


def crane():
    bird = group('01  |  Crane · keel')
    loop(bird, 'location', lambda p: (.27*sin(p), 0, 4.03-.13*cos(p)))
    loop(bird, 'rotation_euler', lambda p: (.05*sin(p), -.037*cos(p+.3), .045*sin(p)))
    loft('Throat · mantle · breast', [
        (-2.09, 0, .04, .03, .02), (-1.70, 0, .03, .30, .21),
        (-1.10, 0, 0, .53, .43), (-.38, 0, 0, .68, .53),
        (.23, 0, .03, .64, .49), (.70, 0, .11, .45, .34),
        (1.08, 0, .21, .26, .234), (1.57, 0, .32, .19, .18),
        (2.13, 0, .35, .15, .15), (2.80, 0, .385, .135, .134),
        (3.23, 0, .47, .136, .144), (3.47, 0, .56, .177, .177),
        (3.72, 0, .584, .225, .23), (3.94, 0, .576, .178, .165),
        (4.09, 0, .539, .047, .054)],
        lambda pt, a: ('porcelain' if pt[0] < 1.39+.43*cos(a) or cos(a) >
                       .36+.43*max(0, 1-abs(pt[0]-3.8)*3) else 'charcoal'),
        bird, steps=132, sides=48)
    ball('Crown · lacquer', (3.75, 0, .752), (.247, .164, .085), 'scarlet', bird, 32)
    ball('Crown · lip', (3.82, -.035, .80), (.13, .10, .035), 'cinnabar', bird)
    for side in (-1, 1):
        for label, y, r, shade in [('Orbit', .199, .082, 'umbra'), ('Iris', .211, .067, 'amber'),
                                   ('Pupil', .222, .044, 'carbon')]:
            ball(label, (3.811, y*side, .614), (r, .026, r), shade, bird)
        ball('Catchlight', (3.832, .244*side, .636), (.014, .009, .014), 'moon', bird)
        loft('Cheek', [(3.19, .091*side, .48, 0, 0), (3.46, .157*side, .558, .019, .051),
                       (3.58, .186*side, .593, .019, .055), (3.72, .209*side, .669, 0, 0)],
             'moon', bird, steps=16)
    loft('Upper mandible', [(3.92, 0, .565, .139, .082), (4.16, 0, .558, .10, .072),
                             (4.66, 0, .535, .055, .042), (5.43, 0, .496, 0, 0)],
         lambda pt, a: 'slate' if pt[0] > 5.11 else ('amber' if cos(a) > 0 else 'gilt'), bird)
    loft('Lower mandible', [(3.95, 0, .489, .106, .056), (4.23, 0, .465, .087, .041),
                             (5.395, 0, .485, 0, 0)], 'umbra', bird)
    for s in (-1, 1):
        ball('Naris', (4.17, .097*s, .568), (.087, .009, .016), 'umbra', bird)
        leg = group('Trailing legs', bird, (-.96, .18*s, -.16))
        loop(leg, 'rotation_euler', lambda p: (0, .033*s+.03*sin(p+s), .035*s))
        loft('Shin', [(0, 0, 0, .123, .12), (-.62, 0, -.16, .072, .074),
                      (-1.95, .06*s, -.24, .042, .041), (-3.52, .14*s, -.14, .031, .028)],
             'charcoal', leg)
        ball('Joint', (-1.95, .06*s, -.24), (.12, .048, .061), 'slate', leg)
        ball('Knuckle', (-3.52, .14*s, -.14), (.069, .049, .041), 'gilt', leg)
        for k in range(-1, 2):
            loft('Toe', [(-3.53, .14*s, -.14, .026, .026), (-3.83, .14*s+.05*k, -.17+.036*k, .015, .018),
                         (-4.16+abs(k)*.1, .14*s+.19*k, -.22+.058*k, 0, 0)],
                 'charcoal', leg, steps=9, sides=7)
    for i in range(-5, 6):
        t = i/5
        loft('Train', [(-1, t*.18, .06, .12, .15), (-1.66, t*.35, .07+.14*t, .185, .118),
                       (-2.32, t*.54, .078+.195*t, .115, .10),
                       (-2.91+.27*abs(t), t*.59, .22+.225*t, .002, .002)],
             ('pearl', 'porcelain', 'moon')[i % 3], bird, steps=15)
    for side in (1, -1):
        wing(bird, side)
    return bird


def wing(bird, side):
    """Build two banks of remiges under three overlapping rows of coverts."""
    joint = group(('Far' if side == 1 else 'Near')+' wing · shoulder', bird, (-.18, .16*side, .16))
    loop(joint, 'rotation_euler', lambda p: (
        side*radians(11+30*cos(p)+side*1.9), radians(3*sin(p)), radians(-9-2*side+4*sin(p))))
    # x along keel, s across span. The raised leading edge rolls into the wrist.
    def point(x, s, relief=0):
        return (x, s*side, .129*s - .029*s*s + .066*x + relief)
    loft('Wing · arm', [(*point(x, s, z), r, h) for x, s, z, r, h in [
        (.0, .0, -.04, .81, .30), (.015, .8, .01, .82, .245),
        (.191, 1.6, .109, .742, .192), (.476, 2.41, .115, .554, .144),
        (.368, 3.09, .04, .42, .108), (.172, 3.47, 0, .167, .071),
        (.068, 3.67, 0, .003, .005)]], 'porcelain', joint, axis=(1, 0, 0), steps=42, sides=28)

    loft('Wing · carpal', [(*point(x, s, z*side), r, h) for x, s, z, r, h in [
        (.18, .11, .225, .18, .047), (.20, .86, .27, .44, .114),
        (.37, 1.64, .24, .407, .112), (.55, 2.28, .22, .396, .152),
        (.54, 2.86, .211, .33, .101), (.31, 3.45, .13, .08, .062),
        (.13, 3.61, .12, .002, .004)]],
        'porcelain', joint, axis=(1, 0, 0), steps=32, sides=22)

    def plume(name, start, end, width, color, curve=.1, lift=.01, spine=False):
        x, s = start
        u, v = end
        ax = Vector((v-s, (x-u)*side, 0)).normalized()
        knots = []
        for t, breadth in [(0, .12), (.26,.81), (.60, 1.0), (.86, .7), (.97, .245), (1, 0)]:
            bow = sin(pi*t)
            center = point(x+(u-x)*t+curve*bow, s+(v-s)*t, (lift+.086*bow)*(-side))
            knots.append((*center, breadth*width, breadth*width*.30))
        loft(name, knots, color, joint, axis=ax, steps=22, sides=12)
        if spine:
            # Low-contrast quill runs down the shadow side.
            points = [(p[0], p[1], p[2]+p[4]*side) for p in knots[1:-1]]
            stem('Quill', points, .009, 'slate', joint, axis=ax, steps=12, sides=6)

    primary = [(.76, 5.74), (.26, 6.13), (-.36, 6.09), (-.91, 6.00), (-1.46, 5.80),
               (-2.01, 5.48), (-2.42, 5.08), (-2.84, 4.63), (-3.10, 4.16), (-3.23, 3.63)]
    for i, end in enumerate(primary):
        plume('Primary', (.58-.087*i, 2.73-.025*i), end, .191+.011*i,
              ('charcoal', 'carbon', 'charcoal', 'slate')[i%4], .205-.051*i, .062-.019*i, True)
    for i in range(13):
        t = i/12
        plume('Secondary', (.30-.58*t, 2.65-2.35*t),
              (-3.18+1.36*t, 3.27-3.01*t), .258-.036*t, ('charcoal','slate','carbon')[i%3],
              -.16, -.111+.009*i)
    for row, count in enumerate((20, 18, 15)):
        for i in range(count):
            t = i/(count-1)
            x, s = .57-.52*t, 2.89-2.68*t
            a = t*pi*.5
            length = (1-.265*row)*(1.67+.78*sin(2*a))
            end = (x-length*sin(min(pi*.495, .125+t*2.50)),
                   s+length*max(.10, cos(.185+t*2.085)))
            shade = ('moon', 'porcelain', 'pearl', 'porcelain')[i%4]
            plume('Covert', (x, s), end, .248-.015*row, shade, .04,
                  -.185-row*.078+.035*sin(4*t)+.012*(i%2))


def stage(x, depth, z):
    return (x*cos(AZ)-depth*sin(AZ), x*sin(AZ)+depth*cos(AZ), z-depth*tan(DIP))


def flat(name, depth, points, color, role=None):
    obj = geometry(name, [stage(x, depth, z) for x, z in points],
                   [tuple(range(len(points)))], color, smooth=False, matte=True)
    if role:
        obj['print_role'] = role
    return obj


def horizon():
    material('sky', 'fff0ce', True, '80b5be')
    material('sun', 'ec562e', True, 'ffb050')
    material('cloud', 'fff2cc', True)
    material('bank I', 'dce3d0', True, '90b1b8')
    material('bank II', 'c1d2c4', True, '699299')
    material('bank III', '8ab2a4', True, '285567')
    material('lake', '4a8c8c', True, 'c4d3b4')
    material('shine', 'ffe9ae', True)
    material('wave', '528791', True)
    flat('Sky', 27, [(-23, -3), (23, -3), (23, 12), (-23, 12)], 'sky', 'sky')
    flat('Sun', 24, [(5.48+1.54*cos(i*.01*TAU), 6.12+1.54*sin(i*.01*TAU))
                     for i in range(100)], 'sun', 'light')
    for x, z, length in [(-6.92, 7.19, 1.49), (-5.89, 7.33, 1.16), (-6.11, 7.47, .58),
                         (6.94, 5.50, 1.92), (6.75, 5.67, 1.03), (6.88, 5.58, .64),
                         (-6.62, 5.77, 1.89), (-6.38, 5.90, .99), (1.83, 3.32, 1.4)]:
        flat('Ribbon of mist', 22, [(x-length, z), (x-.25*length, z+.055), (x+.45*length, z+.063),
                                    (x+length, z), (x, z-.048)], 'cloud')
    rng = Random(9129)
    for depth, color, ridge in [
        (20, 'bank I', [(-17, 3), (-8.1, 4.8), (-4.4, 2.8), (-2.9, 3.28), (-.8, 2.4),
                        (1.3, 2.88), (3.9, 2.64), (6.82, 4.11), (9, 3.4), (16, 3)]),
        (15, 'bank II', [(-16, 3), (-7, 2.3), (-5.4, 2.87), (-2.7, 2.14), (-.3, 1.87),
                         (2.4, 2.36), (3.82, 2.16), (5.84, 2.82), (8, 3.55), (16, 3.7)]),
        (11, 'bank III', [(-13, 3.6), (-8, 2.87), (-6.38, 2.18), (-4, 2), (-1, 1.42),
                          (2.56, 1.5), (5.30, 1.9), (6.9, 2.47), (8.91, 2.66), (12, 4)])]:
        path = []
        for i in range(310):
            x, z = sample(ridge, i/309)
            path.append((x, z+.048*sin(5*x)+.018*sin(13*x)+rng.uniform(-.029, .023)))
        flat('Ridge · '+color, depth, path+[(13, -4), (-13, -4)], color)
    flat('Lake', 9.5, [(-14, -4), (14, -4), (14, 1.39), (-14, 1.39)], 'lake', 'water')
    for i in range(100):
        x, z, r = rng.uniform(-10, 10), rng.uniform(-.6, 1.35), rng.uniform(.11, .72)
        flat('Glint', 9-i*.02, [(x-r, z), (x, z+.023), (x+r, z), (x+.125*r, z-.016)],
             'shine' if abs(x-4.4) < 1.65 or i%6 == 0 else 'wave', 'water')



def lotus(parent, center, scale, phase):
    pod = group('Lotus', parent, center)
    pod.rotation_euler = (radians(7), radians(phase), 0)
    pod.scale = (scale,)*3
    for row, petals in enumerate((9, 8, 7)):
        for i in range(petals):
            angle = (i + row*.43)*TAU/petals
            taper = .04*sin(angle*4+phase)
            radius = .88-.263*row + taper
            size = .55+.155*row + .096*cos(5*angle+row)
            path = []
            for f, r, w in [(0, .018, .022), (.22, .429, .228), (.49, .696, .245),
                            (.75, .882, .155), (.92, .961, .052), (1, 1, 0)]:
                dist = radius*r
                z = size*f + (.126 if row != 0 else -.135)*sin(pi*f)
                path.append((dist*cos(angle), dist*sin(angle), z,
                             w*(1-.14*row), w*.29))
            shade = ('rose', 'peach', 'petal')[row]
            loft('Lotus · petal', path, lambda pt, a:
                 'rose' if pt[2] > size*.88 else shade,
                 pod, axis=(-sin(angle), cos(angle), 0), steps=18, sides=14)
    ball('Heart', (0, 0, .505), (.176, .17, .11), 'wheat', pod)


def leaf(parent, center, radius, pitch, roll, shade):
    """A folded parasol, with a slit and eight raised veins."""
    node = group('Parasol', parent, center)
    node.rotation_euler = (radians(pitch), radians(roll), .44*roll)
    def position(a, r):
        d = radius * r * (1+.046*sin(6*a)+.016*cos(9*a))
        return (d*cos(a), d*.81*sin(a), radius*(.21*r**1.3+.061*cos(a*6)*r*r+.044*sin(3*a)*r))
    vertices, faces = [], []
    for k in range(57):
        a = k/56*(TAU-.41)
        for j in range(8):
            vertices.append(position(a, .01+j*.99/7))
            if j > 0 and k > 0:
                c = k*8+j
                faces.append((c-9, c-8, c, c-1))
        if k % 7 == 0:
            stem('Leaf · rib', [position(a, r) for r in (.02,.37,.67,.945)],
                 .008*radius, 'celadon' if shade != 'celadon' else 'moss', node, steps=9,
                 axis=(0, 0, 1), sides=5)
    geometry('Leaf', vertices, faces, shade, node)


def reeds():
    rng = Random(63)
    for side in (-1, 1):
        bank = group('02  |  Reeds · west' if side < 0 else '03  |  Reeds · east')
        bank.location = stage(side*6.54, -6.36, 0)
        bank.rotation_euler.z = AZ
        for i in range(24):
            x = rng.uniform(-1.75, 1.54)
            offset = rng.uniform(-1, 1)
            h = rng.uniform(.58, 2.47) + (.61 if x > .56 else 0)
            width = rng.uniform(.04,.112)
            sweep = rng.uniform(-1.53, .59)
            path = [((x+sweep*t**1.32)*side, offset+.16*sin(5*t),
                     h*t-.26*abs(sweep)*t**3-.27, width*w, .009*w)
                    for t, w in [(0,.62),(.35,1),(.68,.69),(.91,.29),(1,0)]]
            loft('Sedge', path, rng.choice(('pine','bottle','celadon')),
                 bank, axis=(1, 0, .18), steps=16, sides=8)
        for i in range(7):
            x = rng.uniform(-2.48, 1.28)
            z = rng.uniform(.04, .69)
            y = rng.uniform(-1.5, .51)
            leaf(bank, (x*side, y, z), rng.uniform(.47,1.35), rng.uniform(-33,44),
                 rng.uniform(-34,41), rng.choice(('bottle','celadon','pine')))
        for x, y, z, size in [(1.21, -.1, 1.12, .83), (-.38, -.97, .81, .9), (-1.92, .11, .53, .59)]:
            offset = (x+.16*sin(x))*side
            stem('Pedicel', [(x*side, y, -.3), (x*side-.16, y, .41),
                              (offset, y, z)], .026, 'pine', bank, steps=13)
            leaf(bank, (offset, y, z), size, -38, side*(14-8*x), 'celadon')
        if side == -1:
            bloom = [(.55, .21, 1.64, .78), (-1.36, -.33, 1.13, .43)]
        else:
            bloom = [(-.79, -.48, 1.51, .95), (.88, .38, 2.02, .49)]
        for x, y, z, size in bloom:
            stem('Flower · stalk', [((x+.48)*side, y, -.5), ((x+.17)*side, y, z*.55), (x*side, y, z)],
                 .037, 'pine', bank)
            lotus(bank, (x*side, y, z), size, side*(-22+6*x))
        for x, z, tilt in [(.04, 2.64, -.13), (1.06, 2.85, .05), (-1.65, 1.67, -.22)]:
            if side > 0:
                z -= .32
            tip = (x*side, .48, z)
            stem('Bud · stalk', [((x+.83)*side, .48, -.5), ((x+.12)*side, .48, z*.51), tip],
                 .023, 'pine', bank)
            loft('Bud', [(*tip, .016, .016), ((x+tilt*.56)*side, .48, z+.17, .135, .143),
                         ((x+tilt)*side, .48, z+.34, .102, .102),
                         ((x+tilt*1.17)*side, .48, z+.56, 0, 0)],
                 lambda p, a: 'moss' if p[2] < z+.157+.048*cos(a) else 'rose', bank)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = 'The Reed Gate'
    for name, code in PALETTE.items():
        material(name, code)
    scene.render.engine = 'CYCLES'
    scene.cycles.max_bounces = 1
    scene.render.resolution_x = 960
    scene.render.resolution_y = 540
    scene.render.resolution_percentage = 100
    scene.render.fps = 24
    scene.frame_start = 1
    scene.frame_end = CYCLE
    scene.world = bpy.data.worlds.new('Sky fill')
    scene.world.color = (.25, .32, .39)
    scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.25, .32, .39, 1)
    for name, vector, color, power in [
        ('Ochre', (3, -5, 7.5), (1, .893, .714), 2.85),
        ('Bounce', (-1, -9, .54), (.68, .84, 1), 1.58),
        ('Skylight', (-4, 3, 4.5), (.63, .79, 1), 1.43)]:
        sun = bpy.data.lights.new(name, 'SUN')
        sun.energy = power
        sun.angle = .075
        sun.color = color
        lamp = bpy.data.objects.new(name, sun)
        scene.collection.objects.link(lamp)
        lamp.location = vector
        lamp.rotation_euler = Vector(vector).to_track_quat('Z', 'Y').to_euler()
    camera = bpy.data.cameras.new('Reed Gate')
    camera.type = 'ORTHO'
    camera.ortho_scale = 16
    scene.camera = bpy.data.objects.new('Camera', camera)
    scene.collection.objects.link(scene.camera)
    def position(p):
        az = AZ+.046*sin(p)
        return (31*sin(az), -31*cos(az), 4.52+31*tan(DIP))
    loop(scene.camera, 'location', position)
    loop(scene.camera, 'rotation_euler', lambda p:
         (Vector((0, 0, 4.52))-Vector(position(p))).to_track_quat('-Z', 'Y').to_euler())
    crane()
    horizon()
    reeds()
    scene.frame_set(1)
    return scene

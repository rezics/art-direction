# SPDX-License-Identifier: AGPL-3.0-only
"""Headless Blender studio and an animated coastal station built from its parts."""

import argparse
import math
from math import atan2, cos, pi, radians, sin, sqrt, tau
from pathlib import Path
from random import Random
import sys

import bpy
from mathutils import Vector

HERO = 112
PALETTE = {
    'stage': 'f6e7ce', 'clay': 'a45c40', 'rock': '766455', 'sandstone': 'cf9560',
    'sand': 'f1c285', 'shell': 'ffe0a0', 'earth': '6c7941', 'grass': 'a6bd4b',
    'leaf': '608c36', 'lime': 'bed84d', 'hedge': '37774a', 'pine': '195445',
    'spruce': '278566', 'olive': '8d9b34', 'dark': '222f36', 'teal': '115057',
    'paint': '307e71', 'roof': '236872', 'seam': '428586', 'copper': '71ac95',
    'ivory': 'fff1cb', 'white': 'fffbed', 'stucco': 'f4c979', 'brick': 'b1462e',
    'vermilion': 'e3381f', 'red': 'a32320', 'melon': 'ff6c36', 'gold': 'ffaf12',
    'glass': '224558', 'glint': '74b8bc', 'steel': '657580', 'metal': 'a6b3ac',
    'plank': 'bf7940', 'wood': '80482d', 'timber': '593521', 'tie': '553935',
    'ballast': '84736a', 'concrete': 'daad85', 'slate': '625858',
    'deep': '05607e', 'sea': '069bab', 'lagoon': '27c7bf', 'surf': '87e4cf',
    'foam': 'd7fff0', 'peach': 'ffb575', 'berry': 'd82c33', 'indigo': '323958',
    'light': 'fff296', 'pearl': 'c4d5db',
}


def rgb(code):
    def linear(n):
        x = int(n, 16) / 255
        return x / 12.92 if x < .04045 else ((x + .055) / 1.055) ** 2.4
    return tuple(linear(code[i:i+2]) for i in (0, 2, 4)) + (1,)


def finish(name, code, rough=.58, metal=0, glow=0):
    mat = bpy.data.materials.new(name)
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = mat.diffuse_color = rgb(code)
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Metallic'].default_value = metal
    if glow:
        shader.inputs['Emission Color'].default_value = rgb(code)
        shader.inputs['Emission Strength'].default_value = glow
    return mat


def round_plan(w, d, r, n=6, x=0, y=0):
    """Counterclockwise XY plan with circular corners. Reuse for inset courses."""
    if min(w, d) <= 0 or r < 0 or r * 2 > min(w, d):
        raise ValueError('Check rectangle dimensions and radius')
    a, b = w / 2 - r, d / 2 - r
    if not r:
        return [(x-a, y-b), (x+a, y-b), (x+a, y+b), (x-a, y+b)]
    return [(x+u+r*cos(t), y+v+r*sin(t))
            for k, (u, v) in enumerate(((a,b), (-a,b), (-a,-b), (a,-b)))
            for j in range(n+1) if (j < n or (a if k % 2 == 0 else b) > 0)
            for t in [(k+j/n)*pi/2]]


def key(ob, channel, f, value):
    setattr(ob, channel, value)
    ob.keyframe_insert(data_path=channel, frame=f)


class Part:
    """Batch local solids into one mesh per bevel size. One pivot steers a whole part."""

    def __init__(self, name, origin=(0, 0, 0), parent=None):
        self.root = bpy.data.objects.new(name, None)
        self.root.empty_display_size = .18
        bpy.context.scene.collection.objects.link(self.root)
        if parent:
            self.root.parent = parent.root
        self.root.location = origin
        self.batches = {}

    def arrive(self, start, end, offset=(0, 0, 0), axes='xyz', settle=.045):
        """Plant from the local pivot, optionally sliding down into a keyed socket."""
        p = self.root.location.copy()
        delta = Vector(offset)
        for t, size, shift in ((0, .0001, 1), (.74, 1+settle, .04), (1, 1, 0)):
            f = round(start+(end-start)*t)
            key(self.root, 'scale', f, tuple(size if c in axes else 1 for c in 'xyz'))
            if delta.length:
                key(self.root, 'location', f, p + delta*shift)
        return self

    def mesh(self, verts, faces, color, edge=0, smooth=False):
        v, f, labels = self.batches.setdefault(edge, ([], [], []))
        base = len(v)
        v.extend(verts)
        f.extend(tuple(base+i for i in face) for face in faces)
        labels.extend([(color, smooth)] * len(faces))

    def bake(self):
        for width, (verts, faces, labels) in self.batches.items():
            geom = bpy.data.meshes.new(self.root.name)
            geom.from_pydata(verts, [], faces)
            slots = {}
            for poly, (name, smooth) in zip(geom.polygons, labels):
                if name not in slots:
                    slots[name] = len(slots)
                    geom.materials.append(bpy.data.materials[name])
                poly.material_index = slots[name]
                poly.use_smooth = smooth
            geom.update()
            ob = bpy.data.objects.new(self.root.name+' • solids', geom)
            bpy.context.scene.collection.objects.link(ob)
            ob.parent = self.root
            if width:
                bevel = ob.modifiers.new('Edge light', 'BEVEL')
                bevel.width = width
                bevel.segments = 3 if width > .035 else 2
                bevel.limit_method = 'ANGLE'
                bevel.use_clamp_overlap = False
                bevel.harden_normals = True
                ob.modifiers.new('Flat faces', 'WEIGHTED_NORMAL')
        self.batches.clear()
        return self

    def loft(self, rings, color, edge=0, smooth=False):
        n = len(rings[0])
        faces = []
        for k in range(len(rings)-1):
            for i in range(n):
                a, b = k*n+i, k*n+(i+1)%n
                faces.append((a, b, b+n, a+n))
        outer = list(reversed(range(n))), list(range((len(rings)-1)*n, len(rings)*n))
        faces.extend(outer)
        self.mesh([v for ring in rings for v in ring], faces, color, edge, smooth)

    def slab(self, plan, low, high, color, edge=0):
        """Extrude a simple counterclockwise plan along local Z."""
        self.loft([[(x, y, z) for x, y in plan] for z in (low, high)], color, edge)

    def box(self, p, size, color, edge=0, turn=0):
        x, y, z = p
        a, b, h = size
        c, s = cos(turn), sin(turn)
        self.slab([(x+u*c-v*s, y+v*c+u*s) for u,v in round_plan(a,b,0)],
                  z-h/2, z+h/2, color, edge)

    def panel(self, p, size, radius, color, side=False, edge=0):
        """Rounded window or trim in the XZ plane. Side places it in YZ."""
        x,y,z = p
        w,d,h = size
        face = round_plan(w,h,radius)
        self.loft([[(x+v,y+u,z+t) if side else (x+u,y-v,z+t) for u,t in face]
                   for v in (-d/2,d/2)], color, edge)

    def beam(self, a, b, w, d, color, edge=0):
        """Span endpoints with a rectangular section. Width stays horizontal."""
        vec = (Vector(b)-Vector(a)).normalized()
        u = Vector((-vec.y,vec.x,0)).normalized() if abs(vec.z) < .99999 else Vector((1,0,0))
        v = vec.cross(u)
        self.loft([[Vector(p)+u*i+v*j for i,j in round_plan(w,d,0)]
                   for p in (a,b)], color, edge)

    def rod(self, a, b, r, color, top=None, n=12, edge=0):
        vec = (Vector(b)-Vector(a)).normalized()
        u = vec.orthogonal().normalized()
        v = vec.cross(u)
        self.loft([[Vector(p)+rad*(u*cos(i*tau/n)+v*sin(i*tau/n)) for i in range(n)]
                   for p,rad in ((a,r),(b,r if top is None else top))], color, edge)

    def pipe(self, points, r, color, n=8):
        for a,b in zip(points,points[1:]):
            self.rod(a,b,r,color,n=n)

    def drop(self, p, radii, color, n=12, rings=8, facets=False, taper=0):
        """Ovoid. Positive taper narrows the crown. A faceted profile catches sun."""
        x,y,z = p
        a,b,h = (radii,)*3 if isinstance(radii,(int,float)) else radii
        strips = []
        for j in range(1,rings):
            t = j*pi/rings-pi/2
            radius = cos(t)*(1-sin(t)*taper)
            strips.append([(x+a*radius*cos(k*tau/n), y+b*radius*sin(k*tau/n), z+h*sin(t))
                           for k in range(n)])
        strips.insert(0,[(x+.001*cos(k*tau/n),y+.001*sin(k*tau/n),z-h) for k in range(n)])
        strips.append([(x+.001*cos(k*tau/n),y+.001*sin(k*tau/n),z+h) for k in range(n)])
        self.loft(strips,color,smooth=not facets)


def stage(draft, focus=(0, 0, 1), span=18.2, azimuth=31, elevation=27):
    """Create a clean CPU scene in the current file. Call in a fresh Blender process."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for name, code in PALETTE.items():
        shiny = name in {'lagoon','sea','glass','glint','vermilion','steel','gold'}
        finish(name, code, .32 if shiny else .64, .35 if name in {'steel','metal'} else 0,
               .8 if name == 'light' else 0)
    scene = bpy.context.scene
    scene.frame_start, scene.frame_end, scene.render.fps = 1, 120, 24
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 3 if draft else 40
    scene.cycles.use_denoising = True
    scene.cycles.use_adaptive_sampling = not draft
    scene.cycles.adaptive_threshold = .025
    scene.cycles.max_bounces = 1 if draft else 3
    scene.cycles.sample_clamp_indirect = 2
    scene.render.resolution_x = 640 if draft else 1440
    scene.render.resolution_y = 360 if draft else 810
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.view_settings.view_transform = 'Khronos PBR Neutral'
    world = bpy.data.worlds.new('Pale sky')
    scene.world = world
    sky = world.node_tree.nodes.get('Background')
    sky.inputs['Color'].default_value = rgb('e1eeff')
    sky.inputs['Strength'].default_value = .65
    cam = bpy.data.cameras.new('Measured view')
    cam.type = 'ORTHO'
    cam.ortho_scale = span
    eye = bpy.data.objects.new('Measured view', cam)
    scene.collection.objects.link(eye)
    scene.camera = eye
    a, e = radians(azimuth), radians(elevation)
    toward = Vector((sin(a)*cos(e),-cos(a)*cos(e),sin(e)))
    eye.location = Vector(focus) + toward*30
    eye.rotation_euler = (-toward).to_track_quat('-Z','Y').to_euler()
    for name,p,watts,size,hue in [
        ('Afternoon',(-5,-7,12), 1850, 5, 'fff0d4'),
        ('Sea bounce',(7,-1,8), 620, 6, 'e6f4ff'),
        ('Rim',(1,7,9), 1200, 5, 'fff4d9'),
    ]:
        lamp = bpy.data.lights.new(name, 'AREA')
        lamp.shape, lamp.size, lamp.energy = 'DISK',size,watts
        lamp.color = rgb(hue)[:3]
        obj = bpy.data.objects.new(name,lamp)
        scene.collection.objects.link(obj)
        obj.location = p
        obj.rotation_euler = (-Vector(p)).to_track_quat('-Z','Y').to_euler()
    floor = Part('Paper stage')
    floor.box((0,0,-.82),(120,120,.12),'stage')
    floor.bake()
    return scene

WIDTH = 13.2
LAND = .56


def coast(x):
    return -2.08 + .26*sin(.86*x-.5) + .13*sin(x*1.65+1) - .36*cos(.48*x+2.1)


def ground():
    base = Part('Cutaway • open shore')
    for r,z1,z2,c in [(.5,-.76,-.65,'teal'),(.5,-.65,-.19,'deep'),(.5,-.19,0,'sea')]:
        base.slab(round_plan(WIDTH,8,r),z1,z2,c,.028)
    # Arc samples from both rear corners close each contour across the back.
    back = round_plan(WIDTH,8,.5)[:14]
    for k,(border,elev,c) in enumerate([
        (-.91,.016,'lagoon'),(-.53,.035,'surf'),(-.43,.05,'foam'),
        (-.33,.115,'sand'),(-.22,.16,'shell'),(-.11,.23,'sandstone'),
        (0,.46,'clay'),(.034,.501,'earth'),(.05,LAND,'grass')
    ]):
        front = []
        for i in range(81):
            x = (i/80-.5)*WIDTH
            y = coast(x) + border*(.93+.12*sin(2.7*x)) + (.01*k)
            if i in (0,80):
                y = max(y,-3.4)
            front.append((x,y))
        lo = 0 if k==0 else last
        base.slab(front+back, lo, elev, c, .009 if k >= 3 else 0)
        last = elev
    base.bake()
    for k,(x,y,w,d,h) in enumerate([(-4.68,2.68,3.44,2.48,.25),
                                   (3.59,2.69,5.7,2.47,.31),
                                   (4.1,3.04,4.48,1.76,.63)]):
        p = Part('Rising meadow',(x,y,LAND+(.31 if k==2 else 0)))
        # One irregular edge faces the tracks, two rounded corners meet the back.
        plan = round_plan(w,d,.66)
        plan = [(x1,y1+(.095*sin(x1*3.05) if y1<-.25 else 0)) for x1,y1 in plan]
        p.slab(plan,-.04,h-.09,'earth',.03)
        p.slab(plan,h-.09,h,'leaf' if k==2 else 'grass',.032)
        p.arrive((4,9,20)[k],(18,23,32)[k]).bake()


def garden():
    rng = Random(81)
    for j,x0 in enumerate((-5.51,-3.17,-.83,1.51,3.85,5.84)):
        p = Part('Small beach stones',(x0,coast(x0),0))
        for i in range(24):
            x = rng.uniform(max(-6.3-x0,-1.15),min(6.32-x0,1.15))
            y = coast(x+x0)-coast(x0)
            s = rng.uniform(.07,.225)
            p.drop((x,y+rng.uniform(-.26,.04),.19+s*.27),(s,s*.77,s*.85),
                   rng.choice(['rock','sandstone','slate','concrete']),7,4,True)
        for i in range(14):
            x = rng.uniform(max(-6.3-x0,-1.1),min(6.28-x0,1.1))
            y = coast(x+x0)-coast(x0)
            if coast(x+x0) > -1.97:
                continue
            s = rng.uniform(.04,.151)
            p.drop((x,y+.21,LAND),(s,s,s*1.13),rng.choice(['leaf','hedge','lime']),8,5)
            if i%2==0:
                p.drop((x,y+.21,LAND+s),s*.34,rng.choice(['gold','white']),6,4)
        p.arrive(22+j*5,36+j*5).bake()


def broadleaf(x, y, z, size, seed, late, tones=('pine','hedge','spruce')):
    """Asymmetric wind-shaped pine. A branch fork under each puff keeps crowns legible."""
    rng = Random(seed)
    p = Part('Coastal pine',(x,y,z))
    def pos(a,b,c):
        return (a*size,b*size,c*size)
    p.rod((0,0,-.04),pos(.05,0,.76),.046*size,'wood',.018*size,9)
    for j in range(5):
        t = tau*j/4+.31*seed
        d = .24 if j < 4 else .09
        q = pos(d*cos(t),d*sin(t),.52+j*.088)
        p.rod(pos(.026,0,.21+j*.113),q,.019*size,'timber',.009*size,7)
        rad = rng.uniform(.198,.284)
        p.drop(q,pos(rad*1.09,rad*.876,rad*.72),tones[1 if j<3 else 2],10,7)
        q = Vector(q)
        p.drop(q+Vector(pos(rng.uniform(-.12,.12),-.102,.072)),pos(.157,.114,.1),tones[2],10,7)
        p.drop(q+Vector(pos(-.125,.04,-.046)),pos(.168,.132,.093),tones[0 if j<2 else 1],9,6)
    p.arrive(late,late+13,settle=.08).bake()


def cypress(x,y,z,h,seed,late):
    p = Part('Cypress',(x,y,z))
    p.rod((0,0,0),(0,0,h*.59),h*.046,'timber',h*.022)
    p.drop((0,0,h*.58),(h*.155,h*.146,h*.45),('pine','hedge','spruce')[seed%3],
           12,10,taper=.39)
    p.arrive(late,late+12,settle=.085).bake()


def orchard():
    rng = Random(12)
    for i,(x,y,z,h) in enumerate([
        (-5.83,2.22,.81,1.73),(-4.54,2.55,.81,1.92),(-5.02,.74,.56,1.42),
        (1.9,2.82,.87,1.88),(3.31,3.04,1.5,1.99),
        (4.9,2.8,1.5,2.23),(5.69,1.56,.87,1.32),(3.5,1.15,.56,1.33)
    ]):
        tones = [('pine','hedge','spruce'),('hedge','leaf','lime'),('leaf','olive','grass')][i%3]
        broadleaf(x,y,z,h,30+i,30+i*4,tones)
    for i,(x,y,z,h) in enumerate([
        (-6.13,1.21,.56,1.62),(-5.58,3.09,.81,1.96),(-4.08,3.34,.81,1.35),
        (2.52,3.27,1.5,1.78),(4.06,3.49,1.5,2.14),(4.49,2.25,1.5,1.49),
        (5.69,3.28,1.5,2.5),(6.09,2.43,1.5,1.55),(2.98,1.52,.87,1.8)
    ]):
        cypress(x,y,z,h,i,25+i*5)
    for j,(x,y,z) in enumerate([
        (-6.12,1.36,.56),(-4.86,.86,.56),(-3.98,1.1,.56),
        (2.5,1.35,.56),(3.8,1.5,.59),(4.8,1.34,.58),(5.98,1.67,.84),
        (3,2.15,1.02),(4,2.15,1.01),(5.24,2.27,1.05)
    ]):
        p = Part('Hedgerow',(x,y,z))
        for i in range(9):
            a,b,s = rng.uniform(-.43,.35),rng.uniform(-.31,.26),rng.uniform(.12,.31)
            p.drop((a,b,s*.6),(s,s*.8,s),rng.choice(['olive','leaf','grass','hedge','lime']),10,6)
            for k in range(3):
                p.drop((a+sin(k)*s*.41,b+cos(k)*s*.4,s*1.43),.04,
                       rng.choice(['gold','white','melon']),7,4)
        p.arrive(38+j*4,50+j*4).bake()


def route(x):
    """Course and tangent angle along a straight platform with eased approaches."""
    bend = max(abs(x)-3.4,0)
    return -.89+.068*bend**2, atan2(.136*math.copysign(bend,x),1)


def railway():
    for k in range(11):
        x0 = -6 + k*1.2
        p = Part('Railway • course %02d' % (k+1),(x0,route(x0)[0],LAND))
        def at(dx,dy):
            y,a = route(x0+dx)
            return dx, y-route(x0)[0]+dy/cos(a)
        for sign in (-1,1):
            d = .304*sign
            for size,lo,hi,color in ((.047,.118,.17,'dark'),(.028,.17,.214,'metal')):
                plan = [at(i*.15-.6,d-size) for i in range(9)]
                plan += [at(i*.15-.6,d+size) for i in reversed(range(9))]
                p.slab(plan,lo,hi,color,.007)
        plan = [at(i*.15-.6,-.612) for i in range(9)]
        plan += [at(i*.15-.6,.612) for i in reversed(range(9))]
        p.slab(plan,0,.061,'ballast',.016)
        for i in range(6):
            dx = -.5+i*.2
            x,y = at(dx,0)
            a = route(x+x0)[1]
            p.box((x,y,.094),(.102,1.01,.075),'tie',.012,a)
            for side in [-1,1]:
                p.box((x-sin(a)*.386*side,y+cos(a)*.386*side,.137),
                      (.064,.06,.02),'steel',.007,a)
        p.arrive(9+2*k,20+2*k,(0,0,.52)).bake()
    deck = Part('Platform',(0,1.31,LAND))
    deck.box((0,0,.112),(8.3,2.72,.224),'slate',.046)
    deck.box((0,0,.247),(8.4,2.76,.088),'concrete',.024)
    for i in range(35):
        deck.box((-4.08+i*.24,-1.31,.292),(.228,.142,.039),'ivory',.009)
    deck.box((0,-1.16,.298),(8.31,.067,.02),'gold',.006)
    for side in (-1,1):
        for j in range(3):
            deck.box(((4.26+j*.138)*side,-.66,.12-.04*j),(.14,.94,.24-.08*j),'sandstone',.012)
    deck.arrive(11,27,(0,0,.42)).bake()

PLATFORM = .851


def gable(part,w,d,base,rise,wall,side=False):
    plan = [(-w/2,base),(w/2,base),(0,base+rise)]
    part.loft([[(v,u,z) if side else (u,-v,z) for u,z in plan] for v in (-d/2,d/2)],wall)


def roof(part,w,d,rise,side=False,finish='roof',ridge='seam',pitch=.235):
    """Standing seams follow the fall, trim boards follow the rakes."""
    def xyz(u,v,z):
        return (v,u,z) if side else (u,v,z)
    for s in (-1,1):
        part.beam(xyz(0,0,rise),xyz(s*w/2,0,0),d,.114,finish,.016)
        n = round(d/pitch)
        for i in range(n):
            v = d*((i+.5)/n-.5)
            part.beam(xyz(0,v,rise+.058),xyz(s*w/2,v,.058),.031,.044,ridge,.009)
        for v in (-d/2,d/2):
            part.beam(xyz(0,v,rise),xyz(s*w/2,v,0),.093,.158,'ivory',.012)
        part.rod(xyz(s*w/2,-d*.51,-.025),xyz(s*w/2,d*.51,-.025),.059,'teal',edge=.01)
    part.rod(xyz(0,-d*.52,rise+.055),xyz(0,d*.52,rise+.055),.083,ridge,edge=.012)


def casement(part,point,w,h,side=False,door=False):
    x,y,z = point
    def rect(u,v,t,a,b,d,c,edge=.005):
        pos = (x+v,y+u,z+t) if side else (x+u,y-v,z+t)
        size = (d,a,b) if side else (a,d,b)
        part.box(pos,size,c,edge)
    rect(0,0,0,w+.136,h+.139,.08,'ivory',.015)
    rect(0,.053,0,w+.04,h+.042,.073,'paint',.014)
    rect(0,.097,0,w-.104,h-.088,.028,'glass')
    rect(0,.12,0,.042,h-.06,.04,'copper')
    rect(0,.12,h*.21,w-.07,.044,.041,'ivory')
    rect(0,.08,h/2+.096,w+.21,.057,.18,'ivory',.01)
    rect(0,.077,-h/2-.03,w+.23,.086,.216,'ivory',.014)
    if door:
        rect(0,.132,-h*.307,w-.05,h*.347,.046,'teal')
        for s in (-1,1):
            rect(s*w*.224,.159,-h*.303,w*.32,h*.244,.024,'paint')
            rect(s*.075,.166,-.11,.044,.135,.052,'gold')
    else:
        for s in (-1,1):
            rect(s*(w/2-.098),.119,-.127,.069,h*.53,.032,'glint')


def clock(part,center,r):
    x,y,z = center
    for depth,rad,mat in [(0,1.14,'teal'),(.052,1.03,'gold'),(.082,.924,'ivory')]:
        part.rod((x,y-depth,z),(x,y-.06-depth,z),rad*r,mat,n=36,edge=.011)
    def point(t,length):
        return x+sin(t)*length*r,y-.151,z+cos(t)*length*r
    for i in range(12):
        a = i*pi/6
        part.rod(point(a,.69),point(a,.845),.018 if i%3==0 else .012,'dark',n=7)
    for a,ratio in ((-pi/3,.53),(pi/6,.72)):
        part.rod(point(a,0),point(a,ratio),.021,'dark',n=8)
    part.drop((x,y-.17,z),.039,'red')


def station():
    west = Part('Ticket hall',(-1.06,1.72,PLATFORM))
    west.box((0,0,.81),(5,1.88,1.62),'stucco',.038)
    gable(west,1.88,4.99,1.59,.668,'stucco',True)
    for z,h,c in [(.109,.19,'brick'),(.238,.061,'ivory'),(1.408,.085,'ivory'),(1.575,.11,'teal')]:
        west.box((0,0,z),(5.061,1.943,h),c,.017)
    for x in [-2.454,-1.76,-.156,.9,2.433]:
        west.box((x,-.954,.819),(.085,.102,1.481),'ivory',.012)
    for x,w in [(-2.127,.405),(.396,.671),(1.369,.51),(2.004,.497)]:
        casement(west,(x,-.946,.862),w,.816)
    for y in [-.548,.438]:
        casement(west,(2.5,y,.889),.582,.846,side=True)
    for s in [-1,1]:
        west.box((2.531,s*.874,.822),(.085,.107,1.542),'ivory',.011)
        west.beam((2.552,s*.8,1.69),(2.552,0,2.161),.046,.066,'ivory')
    for i in range(4):
        west.box((2.547,0,1.764+.069*i),(.088,.58-.07*i,.042),'teal',.009)
    west.arrive(17,34).bake()
    canopy = Part('Hall roof',(-1.06,1.72,PLATFORM+1.555))
    roof(canopy,2.53,5.39,.842,True)
    canopy.arrive(30,46,(0,0,.86)).bake()
    tower = Part('Clock room',(-1.965,1.34,PLATFORM))
    tower.box((0,0,1.289),(1.61,1.924,2.578),'stucco',.047)
    gable(tower,1.61,1.92,2.553,.679,'stucco')
    for z,h,c in [(.14,.237,'brick'),(.266,.045,'ivory'),(1.517,.11,'ivory'),
                   (1.778,.055,'ivory'),(1.879,.06,'paint'),(2.507,.079,'ivory')]:
        tower.box((0,0,z),(1.675,1.992,h),c,.015)
    for s in (-1,1):
        tower.box((.765*s,-.96,1.28),(.098,.136,2.532),'ivory',.011)
        tower.box((.517*s,-.963,2.23),(.047,.069,.595),'ivory',.011)
    casement(tower,(0,-.981,.695),.889,1.315,door=True)
    clock(tower,(0,-1.004,2.392),.39)
    for j in range(3):
        tower.box((.817,-.145+.222*j,2.414),(.054,.122,.25),'teal',.014)
    tower.arrive(26,43).bake()
    peak = Part('Clock cap',(-1.965,1.34,PLATFORM+2.492))
    roof(peak,2.045,2.388,.884)
    peak.rod((0,-.802,.947),(0,-.802,1.26),.035,'gold',.022)
    peak.drop((0,-.802,1.207),.073,'gold')
    peak.arrive(39,53,(0,0,.61)).bake()
    chimney = Part('Chimney',(.414,2.126,PLATFORM+1.68))
    chimney.box((0,0,.613),(.372,.373,1.226),'brick',.025)
    for z,w,c in [(.927,.39,'clay'),(1.092,.408,'ivory'),(1.228,.48,'sandstone'),(1.269,.275,'dark')]:
        chimney.box((0,0,z),(w,w,.082),c,.011)
    chimney.arrive(39,55).bake()
    awning = Part('Platform awnings',(-1.06,.696,PLATFORM))
    for x in (-2.43,.065,.886,2.366):
        awning.box((x,-.45,.687),(.076,.076,1.374),'paint',.009)
        awning.box((x,-.45,.132),(.118,.114,.26),'teal',.012)
        for s in [-1,1]:
            awning.beam((x,-.45,1.021),(x+s*.228,-.45,1.357),.042,.045,'teal')
    for x,w in [(-2.185,.89),(-.904,1.708),(1.331,2.825)]:
        awning.beam((x,.11,1.535),(x,-.707,1.347),w,.079,'paint',.018)
        awning.box((x,-.712,1.302),(w,.083,.119),'ivory',.012)
        for i in range(round(w/.144)):
            awning.box((x-w/2+.073+i*.144,-.76,1.302),(.082,.024,.11),'gold',.006)
    awning.arrive(44,60,(0,0,.34)).bake()


def figure(p,x,y,z,jacket,hat='gold',turn=0):
    for s in [-1,1]:
        p.rod((x+s*.049,y,z+.023),(x+s*.041,y,z+.23),.034,'indigo')
        p.drop((x+s*.046,y-.016,z+.028),(.051,.073,.032),'dark')
        p.rod((x+s*.095,y,z+.304),(x+s*.13,y-.04,z+.176),.034,jacket)
    p.rod((x,y,z+.185),(x,y,z+.371),.105,jacket,.083,12,.014)
    p.drop((x,y,z+.435),(.084,.08,.098),'peach')
    p.drop((x,y,z+.492),(.098,.107,.068),hat)
    p.rod((x,y-.022,z+.482),(x,y-.022,z+.499),.122,hat)


def furniture():
    p = Part('Waiting passengers',(2.62,.89,PLATFORM))
    for y in (.067,.184,.301):
        p.box((.422,y,.183),(.99,.095,.055),'plank',.012)
    for z in (.294,.397):
        p.box((.422,.341,z),(.99,.064,.092),'plank',.011)
    for x in (.045,.791):
        p.box((x,.173,.087),(.052,.304,.175),'teal',.01)
        p.box((x,.354,.26),(.052,.044,.353),'teal',.01)
    for x,h,c in [(-.53,.246,'brick'),(-.19,.321,'gold')]:
        p.box((x,-.29,h/2),(.314,.162,h),c,.029)
        p.box((x,-.29,h+.017),(.103,.05,.047),'timber',.013)
        for s in [-1,1]:
            p.box((x+s*.093,-.29,h/2),(.031,.175,h+.011),'wood',.006)
    figure(p,-.86,-.39,0,'teal','red')
    figure(p,.556,-.321,0,'gold','ivory')
    p.arrive(50,67).bake()
    p = Part('Signal box and porter',(-3.59,.283,PLATFORM))
    figure(p,.524,0,0,'indigo','indigo')
    figure(p,-.334,-.106,0,'gold','red')
    p.box((-.052,-.098,.107),(.204,.136,.214),'wood',.022)
    p.box((-.052,-.098,.227),(.08,.047,.043),'timber',.009)
    p.box((-.151,.432,.541),(.379,.28,1.083),'vermilion',.049)
    p.box((-.151,.432,1.083),(.438,.334,.081),'red',.021)
    p.box((-.151,.281,.762),(.244,.04,.119),'ivory',.015)
    p.box((-.151,.273,.88),(.23,.042,.034),'dark',.008)
    p.arrive(48,64).bake()
    for j,(x,y,n) in enumerate([(1.64,1.868,6),(-.719,.41,4),(-3.122,.463,3)]):
        p = Part('Flower box',(x,y,PLATFORM))
        p.box((0,0,.116),(n*.125,.234,.231),'brick',.023)
        p.box((0,0,.211),(n*.133,.265,.067),'plank',.012)
        for i in range(n):
            u = (i-(n-1)/2)*.12
            p.drop((u,0,.29),.107,'hedge')
            p.drop((u,-.05,.377),.059,('gold','white','vermilion')[i%3],7,5)
        p.arrive(51+j*3,63+j*3).bake()

def carriage():
    carrier = Part('Local train',(.29,-.89,.774))
    for frame,x in [(71,.29),(85,.41),(105,1.904),(110,1.898),(120,1.898)]:
        key(carrier.root,'location',frame,(x,-.89,.774))
    bogie = Part('Running gear',(0,0,0),carrier)
    for x in (-1.676,-1.096,1.096,1.676):
        for sign in (-1,1):
            y = sign*.304
            bogie.rod((x,y-.047,.16),(x,y+.047,.16),.16,'dark',n=20,edge=.007)
            bogie.rod((x,y-sign*.086,.16),(x,y+sign*.086,.16),.089,'steel',n=16,edge=.009)
        bogie.rod((x,-.368,.16),(x,.368,.16),.042,'dark')
    for s in (-1,1):
        bogie.box((s*1.39,0,.245),(.99,.886,.158),'dark',.039)
        bogie.box((s*2.15,0,.283),(.17,1.045,.194),'steel',.024)
        bogie.box((s*2.322,0,.242),(.245,.214,.114),'dark',.021)
        for x in (-.671,0,.671):
            bogie.box((x,.27*s,.241),(.524,.404,.238),'steel',.023)
    bogie.box((0,0,.369),(4.29,1.077,.118),'dark',.043)
    bogie.arrive(58,74,(0,0,.96)).bake()
    car = Part('Tangerine express',(0,0,.404),carrier)
    for a,b,w,d,c in [
        (-.037,.409,4.48,1.221,'vermilion'),(.409,.478,4.49,1.229,'gold'),
        (.478,1.12,4.483,1.223,'ivory'),(1.12,1.239,4.481,1.22,'vermilion')
    ]:
        car.slab(round_plan(w,d,.239),a,b,c,.012)
    for sign in (-1,1):
        for x in (-1.704,1.704):
            y = sign*.619
            car.panel((x,y,.545),(.458,.037,1.067),.041,'red')
            car.panel((x,y+sign*.021,.55),(.414,.029,1.033),.026,'melon')
            car.panel((x,y+sign*.039,.785),(.32,.019,.47),.049,'ivory')
            car.panel((x,y+sign*.054,.785),(.267,.018,.395),.039,'glass')
            car.box((x+.127,y+sign*.064,.436),(.025,.032,.136),'metal',.006)
            car.box((x,y,-.02),(.483,.135,.068),'steel',.009)
        for j in range(5):
            x,y = (j-2)*.557,sign*.618
            car.panel((x,y,.809),(.513,.026,.497),.061,'teal')
            car.panel((x,y+sign*.013,.809),(.458,.03,.441),.046,'glass')
            car.panel((x,y+sign*.037,.962),(.443,.014,.076),.023,'glint')
            car.box((x,y+sign*.038,.909),(.476,.025,.027),'ivory',.004)
            if j in (0,2,3):
                car.drop((x-.081,y+sign*.034,.694),(.067,.029,.087),'wood',9,7)
                car.drop((x-.089,y+sign*.034,.644),(.097,.026,.053),'teal',8,6)
        car.box((0,sign*.618,.134),(2.811,.024,.028),'ivory',.006)
        for s in (-1,1):
            car.panel((sign*2.243,s*.248,.809),(.448,.029,.514),.061,'teal',True)
            car.panel((sign*2.257,s*.248,.809),(.395,.033,.451),.054,'glass',True)
            car.panel((sign*2.28,s*.248,.967),(.37,.024,.082),.033,'glint',True)
            car.rod((2.231*sign,s*.33,.323),(2.289*sign,s*.33,.323),.099,'dark',n=18)
            car.rod((2.28*sign,s*.33,.323),(2.303*sign,s*.33,.323),.072,
                    'light' if sign>0 else 'berry',n=18)
            car.rod((2.298*sign,s*.24,.591),(2.297*sign,s*.381,.829),.012,'steel')
        car.panel((sign*2.247,0,1.158),(.469,.04,.122),.041,'dark',True)
        for i in (-1,0,1):
            car.box((sign*2.271,i*.089,1.155),(.021,.059,.045),'light')
        car.rod((2.23*sign,0,.266),(2.26*sign,0,.266),.114,'gold',n=20)
        car.rod((2.25*sign,0,.266),(2.272*sign,0,.266),.079,'red',n=20)
        for y in (-.422,.422):
            car.rod((2.19*sign,y,1.213),(2.298*sign,y*1.47,1.147),.015,'dark')
            car.panel((2.298*sign,y*1.47,1.119),(.099,.039,.143),.043,'teal',True)
    car.arrive(66,81,(0,0,1.15)).bake()
    top = Part('Collector and vents',(0,0,1.63),carrier)
    top.slab(round_plan(4.545,1.284,.261),-.03,.046,'dark',.016)
    top.loft([[(x,y,z) for x,y in round_plan(w,d,r)]
              for w,d,r,z in [(4.504,1.247,.251,.04),(4.462,1.175,.251,.133),
                              (4.333,.987,.243,.203),(4.184,.71,.217,.239)]],
             'metal',.023)
    for x in (-1.69,-.385,.831,1.523):
        top.box((x,0,.255),(.301,.498,.11),'steel',.033)
        for j in range(4):
            top.box((x-.09+.063*j,0,.317),(.031,.397,.025),'metal',.006)
    for s in [-1,1]:
        top.rod((-1.29,.205*s,.224),(-1.29,.205*s,.343),.058,'brick',.031)
        top.rod((-.805,.205*s,.224),(-.805,.205*s,.343),.058,'brick',.031)
        top.pipe([(-.82,.204*s,.346),(-1.337,.199*s,.611),(-.816,.145*s,.976)],.028,'dark')
    top.rod((-.816,-.432,.987),(-.816,.432,.987),.035,'steel')
    top.arrive(72,87,(0,0,1.18)).bake()


def post(x,y,late,signal=False):
    p = Part('Semaphore' if signal else 'Line mast',(x,y,LAND))
    p.rod((0,0,0),(0,0,.277),.133,'slate',.109)
    p.rod((0,0,.14),(0,0,2.931),.064,'ivory' if signal else 'wood',.045,12)
    if signal:
        for z in (.4,.9,1.4,1.9):
            p.rod((0,0,z),(0,0,z+.235),.069,'red')
        p.rod((0,0,2.849),(0,0,2.936),.131,'teal')
        p.drop((0,0,2.987),.066,'gold')
        arm = Part('Clear signal',(0,-.089,2.635),p)
        arm.box((-.376,0,0),(.968,.089,.169),'red',.018)
        arm.box((-.689,0,0),(.131,.097,.181),'white',.012)
        arm.rod((0,-.062,0),(0,-.144,0),.11,'dark')
        arm.rod((0,-.138,0),(0,-.159,0),.074,'light')
        for f,a in [(73,.0),(81,.685),(85,.625),(106,.625),(113,0)]:
            key(arm.root,'rotation_euler',f,(0,a,0))
        arm.bake()
    else:
        p.box((0,-.426,2.724),(.095,1.473,.096),'wood',.013)
        p.beam((0,0,2.047),(0,-.922,2.705),.05,.05,'steel')
        for y1 in [-1.096,-.88,.165]:
            p.rod((0,y1,2.735),(0,y1,2.899),.061,'copper',.038)
        p.box((0,.11,2.24),(.929,.065,.075),'wood',.012)
        for x1 in [-.354,.354]:
            p.rod((x1,.11,2.259),(x1,.11,2.403),.052,'copper',.034)
    p.arrive(late,late+14).bake()


def jetty():
    p = Part('Tide pier',(-3.73,-2.141,0))
    for side in (-1,1):
        p.box((side*.324,-.569,.28),(.1,1.949,.15),'timber',.012)
    for j in range(15):
        p.box((0,.347-j*.133,.378),(.814,.12,.101),'plank' if j%4 else 'sandstone',.013)
    for side in [-1,1]:
        for j in range(3):
            y = -.101-j*.653
            p.rod((side*.36,y,0),(side*.36,y,.609),.065,'wood',.058,11)
            p.rod((side*.36,y,.599),(side*.36,y,.648),.068,'ivory',n=12)
    p.arrive(30,45,(0,0,.46)).bake()
    p = Part('Swim ring',(-3.728,-3.109,.515))
    points = [(.17*cos(i*tau/24),.17*sin(i*tau/24),0) for i in range(25)]
    for i in range(24):
        p.rod(points[i],points[i+1],.049,'white' if i%6<3 else 'vermilion',n=10)
    p.arrive(47,59,(0,0,.51)).bake()


def boat():
    p = Part('Day sailer',(-1.41,-3.247,.051))
    plan = [(-.749,-.19),(-.399,-.303),(.1,-.32),(.511,-.213),(.842,0),
            (.511,.213),(.1,.32),(-.399,.303),(-.749,.19)]
    for a,b,k,l,c in [(-.089,.149,.68,1,'red'),(.149,.203,1,1.015,'white'),
                      (.203,.23,1.015,1.038,'wood'),(.229,.238,.902,.902,'sand')]:
        p.loft([[(x*f,y*f,z) for x,y in plan] for z,f in [(a,k),(b,l)]],c,.008)
    for x in (-.556,-.257,.244):
        p.box((x,0,.249),(.117,.474,.046),'plank',.016)
    p.rod((.031,0,.205),(.031,0,1.425),.025,'wood',.016)
    p.pipe([(-.657,0,.462),(.036,0,.465)],.022,'wood')
    for i in range(6):
        v = i/6
        shape = []
        for t in (v,v+1/6):
            w = -.606+.565*t
            shape.append([(u*w-.015,-.111*sin(pi*u)*(1-t),.49+t*.821) for u in [0,.33,.66,1]])
        p.mesh(shape[0]+shape[1],[(k,k+1,k+5,k+4) for k in range(3)],
               'melon' if i in (2,3) else 'white')
    p.mesh([(.101,0,.49),(.635,0,.439),(.131,0,1.147)],[(0,1,2)],'ivory')
    p.mesh([(.03,0,1.326),(.03,0,1.46),(-.266,0,1.417)],[(0,1,2)],'vermilion')
    p.arrive(55,71,(0,0,.536))
    for f in range(71,122,5):
        t = tau*(f-71)/35
        key(p.root,'rotation_euler',f,(.032*sin(t),.041*cos(t),.103+.043*sin(t)))
        key(p.root,'location',f,(-1.41,-3.247+.023*sin(t),.061+.024*cos(t)))
    p.bake()


def ocean():
    rng = Random(65)
    for i in range(4):
        x0 = -4.8+3.2*i
        p = Part('Tide marks',(x0,-3.261,.015))
        for j in range(29):
            x = rng.uniform(-1.41,1.41)
            y = rng.uniform(-.582,min(.73,coast(x+x0)+2.61))
            r = rng.uniform(.047,.269)
            p.drop((x,y,.018),(r,r*.101,.013),rng.choice(['foam','lagoon','surf']),8,4)
        p.arrive(13+6*i,31+6*i).bake()
    for i,(x,y) in enumerate([(-5.91,-3.142),(3.303,-2.992),(5.928,-3.394)]):
        p = Part('Foam and rocks',(x,y,0))
        for j in range(5):
            u,v,s = rng.uniform(-.381,.33),rng.uniform(-.182,.167),rng.uniform(.06,.23)
            p.drop((u,v,.041),(s*1.34,s,.022),'foam')
            p.drop((u,v,.044),(s,s*.789,s*1.27),'slate' if j%2 else 'rock',7,4,True,.23)
        p.arrive(36+i*5,53+i*5).bake()
    for i,(x,y) in enumerate([(1.687,-3.25),(4.826,-3.383)]):
        p = Part('Bell buoy',(x,y,0))
        p.drop((0,0,.02),(.204,.162,.013),'foam')
        p.drop((0,0,.065),(.133,.133,.11),'vermilion')
        p.rod((0,0,.114),(0,0,.285),.084,'ivory',.058)
        p.rod((0,0,.28),(0,0,.325),.059,'vermilion',.045)
        p.arrive(48+i*4,64+i*4).bake()


def gull(x,y,z,size,delay):
    """A gliding bank and a separate flap hinge on each wing."""
    p = Part('Herring gull')
    p.drop((0,0,0),(.197,.069,.076),'white')
    p.drop((.144,0,.042),.071,'white')
    p.rod((.197,0,.039),(.302,0,.021),.031,'gold',.004)
    p.rod((-.109,0,0),(-.299,0,.039),.024,'white',.069)
    for side in [-1,1]:
        p.drop((.164,side*.062,.058),.013,'dark')
        wing = Part('Wing',(0,.039*side,.012),p)
        # Cross sections narrow towards the tips and sweep back after the wrist.
        sections = []
        for a,b,h,r in [(-.019,0,0,.103),(.036,.191,.172,.095),
                        (.025,.31,.243,.087),(-.016,.45,.239,.069),
                        (-.079,.587,.187,.056),(-.224,.731,.034,.006)]:
            sections.append([(a+r*cos(t),side*b,h-side*r*.4*sin(t))
                             for t in [tau*i/8 for i in range(8)]])
        wing.loft(sections[:4],'pearl',smooth=True)
        wing.loft(sections[3:],'steel',smooth=True)
        for f in range(66,125,3):
            wave = sin((f-delay)*.272)*.491
            key(wing.root,'rotation_euler',f,(side*wave,0,0))
        wing.bake()
    p.bake()
    for f in range(65,123,3):
        t = (f-112)/46
        into = max(.0001,min(1,(f-66-delay)/11))
        key(p.root,'scale',f,(size*into*into*(3-2*into),)*3)
        key(p.root,'location',f,(x+t*3.83,y-t*1.309,z+t*1.327+.06*sin(.279*f+delay)))
        key(p.root,'rotation_euler',f,(.088*cos(t*4),.049,radians(-21-delay*3)+t*.45))



def build():
    ground()
    garden()
    orchard()
    railway()
    station()
    furniture()
    post(-5.35,.109,41)
    post(5.576,.32,49,True)
    jetty()
    boat()
    ocean()
    carriage()
    gull(3.39,2.15,5.19,1.03,5)
    gull(4.55,2.494,4.94,.81,1)
    gull(1.976,1.846,4.355,.662,0)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--out', type=Path, required=True)
    ap.add_argument('--draft',action='store_true')
    ap.add_argument('--frame',type=int,default=HERO)
    ap.add_argument('--no-save',action='store_true')
    args = ap.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    if not 1 <= args.frame <= 120:
        ap.error('--frame must be between 1 and 120')
    out = args.out.resolve()
    out.mkdir(parents=True,exist_ok=True)
    scene = stage(args.draft)
    build()
    for f,name in [(1,'Bare coast'),(25,'Lay track'),(51,'Clock cap'),(82,'All aboard'),
                   (HERO,'At the platform')]:
        scene.timeline_markers.new(name,frame=f)
    scene.frame_set(args.frame)
    bpy.context.preferences.filepaths.save_version = 0
    scene.render.filepath = '//frames/axonometric-####'
    if not args.no_save:
        bpy.ops.wm.save_as_mainfile(filepath=str(out/'axonometric.blend'),compress=True)
    scene.render.filepath = str(out/'axonometric.png')
    bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    main()

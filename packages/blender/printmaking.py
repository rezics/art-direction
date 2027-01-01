# SPDX-License-Identifier: AGPL-3.0-only
"""Print five plates from a common set of Cycles arrays, with no Blender state."""
from functools import cached_property

import numpy as np

from passes import depth_map, luma, srgb, unit

STYLES = ('cel', 'ink', 'graphite', 'woodblock', 'silhouette')


def rgb(code):
    return np.array(list(bytes.fromhex(code)), np.float32) / 255


def mix(a, b, weight):
    return a + (b-a)*weight[..., None]


def ramp(lo, hi, value):
    t = unit((value-lo)/(hi-lo))
    return t*t*(3-2*t)


def shift(a, dy=0, dx=0):
    """Move samples without wrapping ink from one edge to the other."""
    b = np.roll(a, (dy, dx), axis=(0, 1))
    if dy > 0:
        b[:dy] = a[0]
    if dy < 0:
        b[dy:] = a[-1]
    if dx > 0:
        b[:, :dx] = b[:, dx:dx+1]
    if dx < 0:
        b[:, dx:] = b[:, dx-1:dx]
    return b


def smooth(a):
    return (.25*(shift(a, 0, 1)+shift(a, 0, -1)+shift(a, 1)+shift(a, -1)) + a)*.5


def spread(seed, width):
    """An initial one-pixel line gains fractional width through a soft maximum."""
    result = seed * min(1, width)
    radius = (width-1)/2
    for i in range(max(0, int(np.ceil(radius)))):
        grown = np.maximum.reduce((result, shift(result, -1), shift(result, 1),
                                  shift(result, 0, -1), shift(result, 0, 1)))
        result += (grown-result) * min(1., radius-i)
    return result


def length2(delta):
    return sum(delta[..., i]**2 for i in range(delta.shape[2]))


def clean_light(light, ids, steps):
    """Denoise direct illumination without letting a neighbouring object bleed in."""
    same = [(dy, dx, shift(ids, dy, dx) == ids) for dy, dx in ((-1,0),(1,0),(0,-1),(0,1))]
    for _ in range(steps):
        result = light.copy()
        for dy, dx, mask in same:
            result += (shift(light, dy, dx)-light)*mask*.185
        light = result
    return light


def stabilize(frame, data, previous, light, strength):
    """Reproject only light. Reject occlusions, gaps and camera cuts."""
    coverage = 0.
    if strength and previous and frame == previous['frame']+1:
        h, w = light.shape[:2]
        dx, dy = data['motion'][..., 0], -data['motion'][..., 1]
        x = np.rint(dx+np.arange(w, dtype=np.float32)).astype(np.int32)
        y = np.rint(dy+np.arange(h, dtype=np.float32)[:, None]).astype(np.int32)
        valid = (x >= 0) & (y >= 0) & (x < w) & (y < h) & (data['id'] != 0)
        np.clip(x, 0, w-1, out=x)
        np.clip(y, 0, h-1, out=y)
        valid &= previous['id'][y, x] == data['id']
        valid &= np.abs(previous['z'][y, x]-data['depth']) < .055*data['depth']
        valid &= length2(previous['normal'][y, x]-data['normal']) < .18
        # Cycles stores previous-current then current-next, with positive Y pointing up.
        back = previous['reverse'][y, x]
        valid &= (dx-back[..., 0])**2+(dy+back[..., 1])**2 < 2.25
        old = previous['light'][y, x]
        light += valid[..., None] * strength * np.clip(old-light, -.13, .13)
        coverage = int(valid.sum())/max(1, int(np.count_nonzero(data['id'])))
    state = dict(id=data['id'], z=data['depth'], normal=data['normal'],
                 reverse=data['motion'][..., 2:].copy(), light=light, frame=frame)
    return light, state, coverage


class Paper:
    """A fixed sheet under the entire shot. The marks never reseed between frames."""
    def __init__(self, width, height, seed):
        self.height = height
        self.width = width
        self.scale = height/540
        self.x = np.arange(width, dtype=np.float32)[None, :]/self.scale
        self.y = np.arange(height, dtype=np.float32)[:, None]/self.scale
        self.seed = seed

    def noise(self, key, pitch_x, pitch_y):
        def coordinates(steps, pitch):
            pos = np.arange(steps, dtype=np.float32) / max(1, pitch*self.scale)
            cell = pos.astype(np.int32)
            return cell, pos-np.floor(pos)
        x, dx = coordinates(self.width, pitch_x)
        y, dy = coordinates(self.height, pitch_y)
        # Separate streams make a plate reproducible when rendered by itself.
        grid = np.random.default_rng([self.seed, key]).standard_normal(
            (y[-1]+2, x[-1]+2), dtype=np.float32)
        row = grid[:, x]*(1-dx)+grid[:, x+1]*dx
        return row[y]*(1-dy[:, None])+row[y+1]*dy[:, None]

    @cached_property
    def tooth(self):
        return self.noise(1, .74, .7)

    @cached_property
    def wash(self):
        return self.noise(2, 15, 22)*.64+self.noise(3, 5, 7)*.36

    @cached_property
    def wood(self):
        x, y = self.x, self.y
        path = y+1.51*np.sin(x*.029+y*.023)+2.8*np.sin(x*.003-y*.08)
        return (self.noise(7, 34, 1.04) + .71*self.noise(8, 12, .81)
                + .6*np.sin(path*2.09+.72*np.sin(path*.81)))


class Plate:
    def __init__(self, data, roles, limits, paper, frame, previous=None, *,
                 weight=1., stability=.54, exposure=0):
        self.paper = paper
        self.pen = weight*paper.scale
        self.ids = data['id']
        self.depth = depth_map(data, limits)
        self.roles = {key: np.isin(self.ids, values) for key, values in roles.items()}
        self.sky = self.roles['sky'] | (self.ids == 0)
        self.beacon = self.roles['light']
        self.water = self.roles['water']
        self.z = data['depth']
        self.normal = data['normal']
        self.air = unit(1.26-self.depth*2.23)
        self.air[self.sky] = 1
        factor = 2.**exposure
        self.beauty = unit(srgb(data['beauty'][..., :3]*factor+(1-data['beauty'][..., 3:4])*.88))
        self.value = luma(self.beauty)
        albedo = unit(srgb(data['albedo']))
        self.diffuse = luma(albedo) > .018
        self.base = np.where(self.diffuse[..., None], albedo, self.beauty)
        direct = unit(luma(data['light'])*factor*.72)
        ao = unit(luma(data['occlusion']))
        shade = clean_light(direct*.86+ao*.14, self.ids, 3)
        tone = self.value + np.clip(clean_light(self.value, self.ids, 1)-self.value, -.06, .06)
        stable, self.history, self.coverage = stabilize(
            frame, data, previous, np.stack((shade, tone), -1), stability)
        self.shade, self.value = stable[..., 0], stable[..., 1]
        self.red = ramp(.14, .46, self.base[..., 0]-self.base[..., 1])
        self.outer, self.detail = self.edges()

    def edges(self):
        outer, detail = np.zeros_like(self.z), np.zeros_like(self.z)
        for dy, dx in ((1, 0), (0, 1)):
            other = lambda a: shift(a, dy, dx)
            ids = other(self.ids) != self.ids
            # A boundary receives one seed on its darker side, not two parallel lines.
            dark = self.value < other(self.value)
            z = other(self.z)
            jump = np.abs(self.z-z)/np.maximum(np.minimum(self.z, z), .0001)
            facing = ramp(.19, 1.4, length2(self.normal-other(self.normal)))
            tonal = ramp(.086, .49, np.abs(other(self.value)-self.value))
            contrast = np.maximum(tonal, facing)
            border = np.maximum(ramp(.018, .15, jump), (self.sky != other(self.sky))*1.)
            close = 1-.89*np.minimum(self.air, other(self.air))
            boundary = (ids*border*close).astype(np.float32)
            crease = np.maximum(ids*(.29+.63*contrast), .67*contrast)*close
            for field, value in ((outer, boundary), (detail, crease)):
                np.maximum(field, value*dark, out=field)
                np.maximum(field, shift(value*(~dark), -dy, -dx), out=field)
        return outer, detail

    def line(self, outer, detail):
        return np.maximum(spread(self.outer, self.pen*outer), spread(self.detail, self.pen*detail))

    def cel(self):
        """Three light families, a warm key and a cool ink line."""
        shade = self.shade
        dark = self.base*rgb('7188ac')+rgb('0b0e1c')
        middle = self.base*rgb('d1e3ef')+rgb('02070a')
        lit = self.base*rgb('fffbef')+rgb('1d1409')
        color = mix(dark, middle, ramp(.36, .40, shade))
        color = mix(color, lit, ramp(.62, .66, shade))
        color = np.where(self.diffuse[..., None], color, self.beauty)
        color = mix(luma(color)[..., None], color, np.array(1.18, np.float32))
        sky = mix(rgb('6bb9db'), rgb('fff1c2'), unit(self.paper.y/435))
        color = np.where(self.sky[..., None], sky, color)
        line = self.line(1.85, .85) * (.94-.21*self.shade)
        return mix(color, rgb('182034'), line)

    def ink(self):
        """Ink pools on the contour and breaks across the paper tooth."""
        p = self.paper
        wash = p.wash
        fiber = p.noise(5, 1.8, 4.6)
        mist = p.noise(10, 62, 23)
        perimeter = p.noise(11, 2.4, 2.4)
        tone = unit(1.-self.value+.086*wash+.022*fiber+.058*mist)
        tone *= 1-.35*self.air
        tone[self.sky] *= .13
        line = self.line(2.86, 1.02)*(.98-.68*self.air)
        body = ramp(.39, .82, tone)
        dry = unit(.89+.19*wash+.083*fiber+.098*p.tooth)
        ink = unit(.39*tone+.66*body+.16*smooth(smooth(line))+line*(.28+dry*.71))
        ink *= unit(.97+.042*p.tooth+.059*fiber+.13*wash)
        # Damp paper diffuses small pools. Interrupt the brush in dry patches.
        direction = max(1, round(p.scale*.95))
        bleed = shift(ink, direction, direction)
        ink = ink+unit(.04+.31*perimeter)*(bleed-ink)
        ink *= 1-.58*self.air*ramp(.0, .96, wash+.29*mist)
        ink = .85*ink+.15*smooth(ink)
        paper = rgb('f4eedb') + (.012*p.tooth+.018*wash)[..., None]
        ground = mix(paper, rgb('2d4350'), ink**.78)
        ground = mix(ground, rgb('0f1d23'), ramp(.58, .99, ink))
        accent = np.maximum(self.red*.76, self.beacon)
        return mix(ground, rgb('d23e27')+(.029*wash+.041*p.tooth)[..., None], accent*dry)

    def graphite(self):
        """Layered hatching. Dark values pick up a second and third pencil direction."""
        p = self.paper
        x, y = p.x, p.y
        jitter = (.58*p.wash+.21*p.tooth+.33*p.noise(9, 4.2, 2.9)
                  +.98*self.normal[..., 0]-.67*self.normal[..., 2])
        tone = unit(1-self.value+.057*p.wash)*(1-.18*self.air)
        tone[self.sky] *= .28
        def hatch(a, b, pitch, strength):
            phase = (x*a+y*b+jitter)/pitch
            distance = np.abs(phase-np.round(phase))
            return unit((strength*.245+.085-distance)*6.8)
        first = hatch(.89, .52, 3.23, tone)
        second = hatch(.76, -.65, 4.18, tone)
        third = hatch(.32, .84, 2.8, tone)
        hatch_value = (first*ramp(.06, .55, tone)+.83*second*ramp(.27, .79, tone) +
                       .72*third*ramp(.54, .96, tone))
        line = self.line(1.36, .84)
        retrace = shift(line, max(1, round(p.scale*1.6)), -max(1, round(p.scale*.7)))
        powder = .61*tone+.46*hatch_value+.59*line+.16*retrace+.12*smooth(line)
        powder *= .92+.17*p.tooth+.068*p.wash
        return mix(rgb('f2eddd'), rgb('32343a'), unit(powder)) + (.021*p.tooth)[..., None]

    def woodblock(self):
        """A carved key plate over three offset colour impressions and a graded sky."""
        p = self.paper
        grain = p.wood
        value = unit(.77*self.value+.23*luma(self.base)+.008*grain)
        # Sharpen the four inks into bands. Reserve a sliver of exposed stock at misregisters.
        base = mix(rgb('152e44'), rgb('237074'), ramp(.24, .31, value))
        base = mix(base, rgb('72ab9c'), ramp(.52, .58, value))
        base = mix(base, rgb('f5dfac'), ramp(.72, .78, value))
        base = mix(base, rgb('fff4d0'), ramp(.89, .94, value))
        sun = np.maximum(self.red, self.beacon)
        base = mix(base, mix(rgb('b62d24'), rgb('ff8d3b'), value), sun)
        sky = mix(rgb('2b647b'), rgb('eacb8c'), ramp(-20, 307, p.y))
        base = np.where(self.sky[..., None], sky, base)
        offset = max(1, round(1.48*p.scale))
        plate = shift(base, 0, offset)
        plate[..., 0] = shift(base[..., 0], offset, -offset)
        paper = rgb('ffeac0')
        wear = unit(.023+.038*grain+.025*p.tooth+.011*p.wash)
        plate = mix(plate, paper, wear)
        line = self.line(2.05, 1.16)
        key = line*(1-.62*wear)
        return mix(plate, rgb('102638'), key) + (.017*grain+.021*p.tooth)[..., None]

    def silhouette(self):
        """Cut one uninterrupted dark shape per near object, then stack distant planes."""
        ids = self.ids.ravel()
        counts = np.maximum(np.bincount(ids), 1)
        depths = (np.bincount(ids, weights=self.depth.ravel())/counts).astype(np.float32)
        distance = depths[self.ids]
        color = mix(rgb('b85643'), rgb('783549'), ramp(.19, .31, distance))
        color = mix(color, rgb('3b2940'), ramp(.33, .42, distance))
        color = mix(color, rgb('181b30'), ramp(.42, .49, distance))
        sky = mix(rgb('b93e46'), rgb('ffbf65'), ramp(-70, 389, self.paper.y))
        color = np.where(self.sky[..., None], sky, color)
        color = np.where(self.beacon[..., None], rgb('fff6c9'), color)
        horizon = mix(rgb('743345'), rgb('ffae58'), ramp(.41, .94, self.value))
        color = np.where(self.water[..., None], horizon, color)
        return color + (self.paper.tooth*.006)[..., None]

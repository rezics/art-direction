# SPDX-License-Identifier: AGPL-3.0-only
"""Convert our interleaved, float32 Cycles EXR into screen-space arrays and maps."""
import hashlib
from io import BytesIO
from pathlib import Path
import struct
import zlib

import numpy as np

LAYOUT = {
    'beauty': ('Combined', 'RGBA'),
    'depth': ('Depth', 'Z'),
    'normal': ('Normal', 'XYZ'),
    'id': ('Object Index', 'X'),
    'motion': ('Vector', 'XYZW'),
    'light': ('Diffuse Direct', 'RGB'),
    'albedo': ('Diffuse Color', 'RGB'),
    'occlusion': ('Ambient Occlusion', 'RGB'),
}


def _name(stream):
    raw = bytearray()
    for _ in range(256):
        byte = stream.read(1)
        if byte == b'\0':
            return raw.decode('utf-8')
        if not byte:
            break
        raw.extend(byte)
    raise ValueError('Invalid EXR name')


def read_exr(path, layer, width, height):
    """Narrow reader for this pipeline's own files. Reject other layouts."""
    with Path(path).open('rb') as f:
        magic, version = struct.unpack('<II', f.read(8))
        if magic != 20000630 or version & ~0x400 != 2:
            raise ValueError('Expected single-part scanline EXR')
        header = {}
        while key := _name(f):
            _name(f)
            size, = struct.unpack('<I', f.read(4))
            if size > 16*1024*1024:
                raise ValueError('Unexpected EXR metadata size')
            header[key] = f.read(size)
        if header['compression'] != b'\0' or struct.unpack('<4i', header['dataWindow']) != (
                0, 0, width-1, height-1):
            raise ValueError('EXR size or compression differs from the requested render')
        channels = BytesIO(header['channels'])
        names = []
        while key := _name(channels):
            if struct.unpack('<i4xii', channels.read(16)) != (2, 1, 1):
                raise ValueError('Expected float32 EXR channels at full resolution')
            names.append(key)
        pick = {}
        for key, (name, suffixes) in LAYOUT.items():
            pick[key] = [names.index(f'{layer}.{name}.{s}') for s in suffixes]
        result = {key: np.empty((height, width, len(cols)), np.float32)
                  for key, cols in pick.items()}
        offsets = np.fromfile(f, dtype='<u8', count=height)
        seen = set()
        for offset in offsets:
            f.seek(int(offset))
            y, size = struct.unpack('<ii', f.read(8))
            if y in seen or not 0 <= y < height or size != len(names)*width*4:
                raise ValueError('Bad or duplicate EXR scanline')
            seen.add(y)
            row = np.frombuffer(f.read(size), dtype='<f4').reshape(len(names), width)
            for key, cols in pick.items():
                result[key][y] = row[cols].T
        if len(seen) != height:
            raise ValueError('Missing EXR scanlines')
    for key, value in result.items():
        if not np.isfinite(value).all():
            raise ValueError(f'Nonfinite values in {key}')
    result['depth'] = result['depth'][:, :, 0]
    ids = result['id'][:, :, 0]
    if np.any((ids < 0) | (ids > 32767) | (ids != np.rint(ids))):
        raise ValueError('Invalid unfiltered Object Index pass')
    result['id'] = ids.astype(np.uint16)
    if not result['id'].any():
        raise ValueError('No indexed geometry in this frame. Check the camera and view layer.')
    return result


def digest(file):
    with Path(file).open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def png(path, pixels):
    """Display RGB / grayscale or exact 16-bit scalar. No view transform on data."""
    def chunk(kind, data):
        return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind+data))
    h, w = pixels.shape[:2]
    bits = 16 if pixels.dtype == np.uint16 else 8
    if pixels.ndim == 3 and (pixels.shape[2] != 3 or bits != 8):
        raise ValueError('Expected RGB8, grayscale8 or grayscale16')
    data = pixels.astype('>u2') if bits == 16 else np.rint(unit(pixels)*255).astype(np.uint8)
    header = struct.pack('>IIBBBBB', w, h, bits, 2 if pixels.ndim == 3 else 0, 0, 0, 0)
    rows = b''.join(b'\0'+row.tobytes() for row in data)
    Path(path).write_bytes(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', header) +
                           chunk(b'IDAT', zlib.compress(rows, 4)) + chunk(b'IEND', b''))


def unit(value):
    return np.clip(value, 0., 1.)


def srgb(value):
    positive = np.maximum(value, 0)
    return np.where(positive < .0031308, positive*12.92, 1.055*positive**(1/2.4)-.055)


def luma(rgb):
    return rgb[..., 0]*.2126 + rgb[..., 1]*.7152 + rgb[..., 2]*.0722


def downsample(image, scale):
    if scale == 1:
        return image
    h, w, *tail = image.shape
    return image.reshape(h//scale, scale, w//scale, scale, *tail).mean((1, 3))


def bounds(data):
    z = data['depth'][data['id'] != 0]
    low, high = float(z.min()), float(z.max())
    extent = max(high-low, high*.02, .001)
    return [max(0, low-.10*extent), high+.10*extent]


def depth_map(data, limits):
    near, far = limits
    return np.where(data['id'] != 0, unit((far-data['depth'])/(far-near)), 0)


def maps(folder, data, limits, motion_range):
    """The map PNGs retain the full source grid when the print is downsampled."""
    z = depth_map(data, limits)
    save = lambda name, value: png(folder / (name+'.png'), value)
    save('depth', np.rint(z*65535).astype(np.uint16))
    save('normal', .5+.5*data['normal'])
    save('object-id', data['id'])
    ranks = np.arange(32768, dtype=np.float32)[:, None]
    lookup = .51+.45*np.cos(ranks*2.39996+np.array([[0, 2.09, 4.19]], np.float32))
    lookup[0] = .06
    save('objects', lookup[data['id']])
    dx, dy = data['motion'][:, :, 0], -data['motion'][:, :, 1]
    speed = np.hypot(dx, dy)
    save('motion', np.stack((.5+dx/(2*motion_range), .5+dy/(2*motion_range),
                             speed/motion_range), axis=-1))
    phase = np.arctan2(dy, dx)[..., None]
    wheel = .54+.44*np.cos(phase+np.array([0., 2.0944, 4.1888], np.float32))
    save('direction', .06+wheel*unit(np.sqrt(4*speed/motion_range))[..., None])
    light = np.maximum(luma(data['light']), 0)
    save('light', light/(1+light))
    save('occlusion', luma(data['occlusion']))
    save('albedo', srgb(data['albedo']))
    return dict(visible_ids=int(np.count_nonzero(np.unique(data['id']))),
                motion_peak=float(speed.max()), motion_pixels=int((speed > .2).sum()),
                direct_peak=float(light.max()), depth_bounds=bounds(data))

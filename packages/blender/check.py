# SPDX-License-Identifier: AGPL-3.0-only
"""Verify the output directory. --smoke builds disposable real renders and compares them."""
import argparse
import array
import hashlib
import json
from pathlib import Path
import struct
import subprocess
import sys
from tempfile import TemporaryDirectory
import zlib

HERE = Path(__file__).resolve().parent
MAPS = {'depth', 'normal', 'object-id', 'objects', 'motion', 'direction',
        'light', 'occlusion', 'albedo'}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def verify_png(path, size, return_samples=False):
    """Read this writer's grayscale16 / gray8 / RGB8, checking CRC and scanline length."""
    raw = path.read_bytes()
    require(raw[:8] == b'\x89PNG\r\n\x1a\n', f'Invalid PNG signature in {path}')
    offset = 8
    chunks = {}
    while offset < len(raw):
        length, = struct.unpack_from('>I', raw, offset)
        kind = raw[offset+4:offset+8]
        end = offset+8+length
        crc, = struct.unpack_from('>I', raw, end)
        require(crc == zlib.crc32(raw[offset+4:end]), f'Invalid CRC in {path}')
        chunks[kind] = raw[offset+8:end]
        offset = end+4
    w, h, depth, mode, *_ = struct.unpack('>IIBBBBB', chunks[b'IHDR'])
    require([w, h] == size and b'IEND' in chunks, f'Unexpected dimensions or incomplete {path}')
    expected = (16, 0) if path.stem in {'object-id', 'depth'} else (
        (8, 0) if path.stem in {'light', 'occlusion'} else (8, 2))
    require((depth, mode) == expected, f'Wrong channel format for {path}')
    rows = zlib.decompress(chunks[b'IDAT'])
    stride = 1+w*(3 if mode else 1)*depth//8
    require(len(rows) == stride*h and not any(rows[::stride]), f'Invalid scanlines in {path}')
    if path.stem == 'object-id':
        ids = array.array('H')
        for i in range(0, len(rows), stride):
            ids.frombytes(rows[i+1:i+stride])
        if sys.byteorder == 'little':
            ids.byteswap()
        return ids if return_samples else set(ids)-{0}
    if return_samples:
        return b''.join(rows[i+1:i+stride] for i in range(0, len(rows), stride))


def audit(directory, motion=False):
    manifest = json.loads((directory/'manifest.json').read_text())
    require(manifest['format'] == 'rezics-print-1', 'Unknown format')
    info = manifest['source']
    images = [*manifest['styles'], 'beauty']
    required = {name+'.png' for name in [*MAPS, *images]}
    if manifest['keep_exr']:
        required.add('passes.exr')
    size = info['size']
    grid = [n*info['scale'] for n in size]
    known_ids = set(map(int, info['objects']))
    records = manifest['frames']
    require(records and (directory/'index.html').is_file(), 'Missing frames or offline viewer')
    previous = None
    for record in records:
        n = record['frame']
        folder = directory/f'{n:04d}'
        require(record['folder'] == folder.name and (previous is None or n > previous),
                f'Invalid frame sequence at {n}')
        files = record['files']
        require(set(files) == required, f'Incomplete file inventory for frame {n}')
        for name, digest in files.items():
            path = folder/name
            with path.open('rb') as stream:
                require(hashlib.file_digest(stream, 'sha256').hexdigest() == digest,
                        f'Content changed in {path}')
            if path.suffix == '.png':
                ids = verify_png(path, grid if path.stem in MAPS else size)
                if ids is not None:
                    require(ids and ids <= known_ids and len(ids) == record['visible_ids'],
                            f'Object ID inventory mismatch in {path}')
        linked = previous is not None and n == previous+1 and manifest['settings']['stability']
        require(0 <= record['history'] <= 1 and (linked or record['history'] == 0),
                f'History crossed a discontinuity at frame {n}')
        previous = n
    if motion:
        require(len(records) > 1 and any(r['motion_pixels'] > 0 for r in records),
                'No motion above 0.2 pixels')
        require(len({r['files']['beauty.png'] for r in records}) > 1, 'Beauty image is frozen')
    print(f'Checked {len(records)} frames · {len(required)} files per frame · {directory}')
    return records


def confirm_motion(source):
    # At uncovered pixels, following the vector should find the same object more
    # often than using the wrong X or Y sign. Static background cannot earn credit.
    meta = json.loads((source/'manifest.json').read_text())
    w, h = meta['source']['size']
    prior, current = [verify_png(source/f'{n:04d}'/'object-id.png', [w, h], True) for n in (9, 10)]
    motion = verify_png(source/'0010'/'motion.png', [w, h], True)
    hits = [0]*4
    for i, key in enumerate(current):
        if key == 0 or prior[i] == key:
            continue
        x, y = i%w, i//w
        dx, dy = [round((c/127.5-1)*meta['motion_range']) for c in motion[3*i:3*i+2]]
        if min(x, w-1-x) < abs(dx) or min(y, h-1-y) < abs(dy):
            continue
        for j, (sx, sy) in enumerate(((1,1), (-1,1), (1,-1), (-1,-1))):
            hits[j] += prior[i+sx*dx+sy*dy*w] == key
    require(hits[0] > max(hits[1:]), f'Motion vector orientation failed · {hits}')


def smoke(target):
    target.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=target) as scratch:
        root = Path(scratch)
        def run(name, *options, motion=False):
            path = root/name
            subprocess.run([sys.executable, str(HERE/'render.py'), '--out', str(path), *options],
                           check=True)
            return audit(path, motion)
        source = root/'take'
        original = run('take', '--demo', '--size', '320x180', '--samples', '4', '--frames', '9:11',
                       '--keep-exr', '--save-demo', motion=True)
        confirm_motion(source)
        first = original[0]['files']
        require(len({v for k, v in first.items() if k.endswith('.png')}) == len(first)-1,
                'Two demo plates or maps are identical')
        require(all(f['history'] > .7 for f in original[1:]), 'Unexpectedly low reprojection coverage')
        replay = run('replay', '--restyle', str(source))
        for a, b in zip(original, replay, strict=True):
            require(all(a['files'][k] == v for k, v in b['files'].items()),
                    'EXR replay changed a PNG')
        # Extend a real prefix with an unfinished next plate. It must produce
        # the same pixels and history as a continuous single-worker render.
        run('resume', '--resume', '--restyle', str(source), '--frames', '9:10', '--workers', '2')
        incomplete = root/'resume'/'0011'
        incomplete.mkdir()
        (incomplete/'cel.png').write_bytes(b'incomplete')
        continued = run('resume', '--resume', '--restyle', str(source), '--workers', '3', motion=True)
        require(continued == replay, 'Restoring the light history or parallel prints changed the result')
        for options, message in [(('--exposure', '1'), 'settings changed'), (('--frames', '10:11'), 'sequence')]:
            attempt = subprocess.run([sys.executable, str(HERE/'render.py'), '--out', str(root/'resume'),
                                      '--resume', '--restyle', str(source), *options],
                                     text=True, capture_output=True)
            require(attempt.returncode and message in attempt.stdout+attempt.stderr,
                    'Resume accepted a mismatched source or range')
        changed = run('no-lines', '--restyle', str(source), '--weight', '0', '--frames', '9:11:2',
                      '--styles', 'cel', 'silhouette')
        require(first['cel.png'] != changed[0]['files']['cel.png'], 'Weight has no effect')
        require(first['silhouette.png'] == changed[0]['files']['silhouette.png'],
                'Line adjustment changed the solid cutout')
        loaded = run('loaded', '--scene', str(source/'reed-gate.blend'), '--size', '320x180',
                     '--frames', '9', '--samples', '4', '--styles', 'cel')
        require(first['object-id.png'] == loaded[0]['files']['object-id.png'],
                'Saved project changed the object assignments')
        # Deliberately damage only a disposable replay, never an artist’s files.
        with (root/'replay'/'0009'/'cel.png').open('ab') as stream:
            stream.write(b'edited')
        try:
            audit(root/'replay')
        except ValueError as error:
            require('Content changed' in str(error), str(error))
        else:
            raise AssertionError('Undetected file change')
    print('Demo, parallel replay, resume, line control, scene import and file-integrity checks passed.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    parser.add_argument('--motion', action='store_true', help='require a moving sequence')
    parser.add_argument('--smoke', action='store_true', help='use the directory for scratch files')
    args = parser.parse_args()
    if args.smoke:
        smoke(args.directory)
    else:
        audit(args.directory, args.motion)

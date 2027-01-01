# SPDX-License-Identifier: AGPL-3.0-only
"""Encode the pictures of one consecutive print run as separate silent H.264 movies."""
import argparse
from fractions import Fraction
import hashlib
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

CHOICES = ('beauty', 'cel', 'ink', 'woodblock', 'graphite', 'silhouette')


def encode(source, destination, selected):
    log = json.loads((source/'manifest.json').read_text())
    if log.get('format') != 'rezics-print-1':
        raise ValueError('Expected a Cycles print directory.')
    info = log['source']
    frames = log['frames']
    order = [entry['frame'] for entry in frames]
    if len(order) < 2 or order != list(range(order[0], order[0]+len(order))):
        raise ValueError('Render at least two consecutive pictures to preserve the shot timing.')
    width, height = info['size']
    if width % 2 or height % 2:
        raise ValueError('H.264 4:2:0 delivery requires even dimensions.')
    fps = Fraction(str(info['fps'])).limit_denominator(100_000)
    if fps <= 0:
        raise ValueError('Invalid frame rate.')
    available = ['beauty', *log['styles']]
    names = list(dict.fromkeys(selected or available))
    if any(name not in CHOICES or name not in available for name in names):
        raise ValueError('Choose from the printed views in this run.')
    destination.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=destination) as work:
        for name in names:
            target = Path(work)/(name+'.mp4')
            command = [os.environ.get('FFMPEG_PATH', 'ffmpeg'), '-nostdin', '-loglevel', 'error',
                       '-xerror', '-f', 'image2pipe', '-framerate', str(fps), '-c:v', 'png',
                       '-threads', '2', '-i', 'pipe:0', '-filter_threads', '2', '-an',
                       '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
                       '-color_primaries', 'bt709', '-colorspace', 'bt709', '-color_trc', 'bt709',
                       '-c:v', 'libx264', '-threads', '4', '-preset', 'slow', '-crf', '14',
                       '-movflags', 'faststart', str(target)]
            with subprocess.Popen(command, stdin=subprocess.PIPE) as process:
                with process.stdin as pipe:
                    for entry in frames:
                        key = name+'.png'
                        path = source/f"{entry['frame']:04d}"/key
                        data = path.read_bytes()
                        if hashlib.sha256(data).hexdigest() != entry['files'][key]:
                            raise ValueError(f'Image changed after printing at {path}')
                        pipe.write(data)
            if process.returncode:
                raise subprocess.CalledProcessError(process.returncode, command)
            stream, = json.loads(subprocess.check_output([
                os.environ.get('FFPROBE_PATH', 'ffprobe'), '-v', 'error', '-show_streams',
                '-of', 'json', str(target)]))['streams']
            if (int(stream['nb_frames']) != len(frames) or Fraction(stream['avg_frame_rate']) != fps
                    or [stream['width'], stream['height']] != [width, height]):
                raise ValueError(f'Encoded dimensions, duration or frame rate changed for {name}')
        for name in names:
            path = destination/(name+'.mp4')
            (Path(work)/path.name).replace(path)
            print(f'{path} · {len(frames)} frames · {fps} fps')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--views', nargs='+', choices=CHOICES)
    options = parser.parse_args()
    encode(options.source, options.out, options.views)

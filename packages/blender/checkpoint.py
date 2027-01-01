# SPDX-License-Identifier: AGPL-3.0-only
"""Keep one complete temporal state until its successor is safely recorded."""
import hashlib
import json
from pathlib import Path
import numpy as np

from passes import digest


def identity(args, log, limits):
    modules = ('render.py', 'passes.py', 'printmaking.py', 'checkpoint.py')
    if args.demo:
        modules += ('crane.py',)
    data = dict(settings=log, limits=limits, scene=digest(args.scene) if args.scene else None,
                implementation=[digest(Path(__file__).with_name(name)) for name in modules])
    return hashlib.sha256(json.dumps(data, sort_keys=True).encode()).hexdigest()


class Checkpoint:
    """Resume a matching prefix, including the previous frame's projected light."""
    def __init__(self, args, log, limits):
        self.root = args.out
        self.cache = args.out/'.resume'
        self.file = self.cache/'progress.json'
        self.key = identity(args, log, limits)
        self.cache.mkdir(exist_ok=True)
        if not self.file.exists() and (args.out/'manifest.json').exists():
            raise ValueError('Existing edition has no checkpoint. Choose a fresh output directory.')

    def state_path(self, count):
        return self.cache/f'light-{count % 2}.npz'

    def restore(self, sequence, log, limits, entries=None):
        if not self.file.exists():
            return None, limits
        progress = json.loads(self.file.read_text())
        if progress['identity'] != self.key:
            raise ValueError('Scene, renderer or print settings changed. Choose a fresh output directory.')
        records = progress['frames']
        if not records or [r['frame'] for r in records] != list(sequence[:len(records)]):
            raise ValueError('The requested frames must start with the complete saved sequence.')
        for record in records:
            n = record['frame']
            folder = self.root/f'{n:04d}'
            if entries is not None and (
                    n not in entries or record.get('source_exr') != entries[n]['files']['passes.exr']):
                raise ValueError(f'The source for completed frame {n} changed.')
            for name, value in record['files'].items():
                if Path(name).name != name or digest(folder/name) != value:
                    raise ValueError(f'Completed image changed at frame {n}. Choose a fresh output directory.')
        path = self.state_path(len(records))
        if digest(path) != progress['state']:
            raise ValueError('Incomplete history checkpoint. Choose a fresh output directory.')
        with np.load(path, allow_pickle=False) as saved:
            state = {k: saved[k] for k in ('id', 'z', 'normal', 'reverse', 'light')}
        state['frame'] = records[-1]['frame']
        log['frames'].extend(records)
        print(f"Verified {len(records)} completed frames through {state['frame']}", flush=True)
        return state, progress['limits']

    def save(self, log, state, limits):
        records = log['frames']
        current = self.state_path(len(records))
        # Alternate two slots. Until the rename, the previous state remains usable.
        np.savez(current, **{k: state[k] for k in ('id', 'z', 'normal', 'reverse', 'light')})
        progress = dict(identity=self.key, limits=limits, frames=records, state=digest(current))
        temp = self.file.with_suffix('.tmp')
        temp.write_text(json.dumps(progress, indent=2)+'\n')
        temp.replace(self.file)
        self.state_path(len(records)-1).unlink(missing_ok=True)

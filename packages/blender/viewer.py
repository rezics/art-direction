# SPDX-License-Identifier: AGPL-3.0-only
"""Write an offline comparison with a bounded image working set."""
import json
from pathlib import Path


def build(directory, log):
    info = log['source']
    frames = [(entry['frame'], entry['folder']) for entry in log['frames']]
    setup = dict(title=info['scene'], size=info['size'], scale=info['scale'], fps=info['fps'],
                 views=log['styles'], sequence=frames, exr=log['keep_exr'])
    template = Path(__file__).with_name('viewer.html').read_text()
    payload = json.dumps(setup).replace('<', '\\u003c')
    (directory/'index.html').write_text(template.replace('__PRINT_RUN__', payload))

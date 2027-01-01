# SPDX-License-Identifier: AGPL-3.0-only
"""Render one set of Cycles passes, then print any selection of plates on the CPU."""
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))


def inside_blender():
    return 'bpy' in sys.modules


def frames(spec):
    try:
        numbers = list(map(int, spec.split(':')))
        if len(numbers) == 1:
            return numbers
        if len(numbers) == 2:
            numbers.append(1)
        start, end, stride = numbers
        if stride > 0 and start <= end:
            return range(start, end+1, stride)
    except ValueError:
        pass
    raise argparse.ArgumentTypeError('Use N or FIRST:LAST[:STEP] with a positive step')


def size(spec):
    try:
        w, h = map(int, spec.lower().split('x'))
        if min(w, h) >= 16:
            return w, h
    except ValueError:
        pass
    raise argparse.ArgumentTypeError('Expected WIDTHxHEIGHT, minimum 16 on both axes')


def arguments():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument('--demo', action='store_true', help='build The Reed Gate')
    source.add_argument('--scene', type=Path, help='open this .blend without running embedded scripts')
    source.add_argument('--restyle', type=Path, help='replay a previous --keep-exr directory')
    parser.add_argument('--out', type=Path, required=True, help='dedicated output directory')
    parser.add_argument('--save-demo', action='store_true', help='also save the editable example')
    parser.add_argument('--layer', help='view layer in the active scene')
    parser.add_argument('--frames', type=frames, help='N or FIRST:LAST[:STEP], inclusive')
    parser.add_argument('--size', type=size, help='print dimensions, e.g. 960x540')
    parser.add_argument('--scale', type=int, choices=(1, 2, 3), help='supersampling per axis')
    parser.add_argument('--samples', type=int, help='Cycles samples per pixel (default 8)')
    parser.add_argument('--resume', action='store_true',
                        help='checkpoint each frame or continue a matching sequence')
    parser.add_argument('--workers', type=int, default=1, choices=(1, 2, 3),
                        help='simultaneous print jobs per frame, each requiring additional memory')
    parser.add_argument('--keep-exr', action='store_true', help='retain raw passes for replay')
    parser.add_argument('--styles', nargs='+', choices=('cel', 'ink', 'graphite', 'woodblock', 'silhouette'))
    parser.add_argument('--weight', type=float, default=1., help='line multiplier, 0 to 4')
    parser.add_argument('--stability', type=float, default=.54, help='history influence, 0 to 1')
    parser.add_argument('--exposure', type=float, default=0., help='exposure adjustment in stops')
    parser.add_argument('--seed', type=int, default=803, help='fixed paper texture seed')
    argv = sys.argv[sys.argv.index('--')+1:] if inside_blender() and '--' in sys.argv else sys.argv[1:]
    args = parser.parse_args(argv)
    if args.save_demo and not args.demo:
        parser.error('--save-demo requires --demo')
    if args.restyle and any(v is not None for v in
                            (args.layer, args.size, args.scale, args.samples)):
        parser.error('Replay preserves the original layer, dimensions, scale and samples')
    if args.restyle and args.out.resolve() == args.restyle.resolve():
        parser.error('Use a new directory for replay')
    if args.seed < 0 or not 0 <= args.stability <= 1 or not 0 <= args.weight <= 4:
        parser.error('Expected a nonnegative seed, stability in [0,1], weight in [0,4]')
    if not -20 <= args.exposure <= 20 or (args.samples is not None and args.samples < 1):
        parser.error('Use an exposure within ±20 stops and positive samples')
    return args


def configure(args):
    import bpy
    if args.demo:
        import crane
        scene = crane.build()
    else:
        path = args.scene.resolve(strict=True)
        if path.suffix.lower() != '.blend':
            raise ValueError('Please provide a .blend scene')
        bpy.ops.wm.open_mainfile(filepath=str(path), load_ui=False, use_scripts=False)
        scene = bpy.context.scene
    if not scene.camera:
        raise ValueError('The active scene needs a camera')
    if args.save_demo and not (args.resume and (args.out/'reed-gate.blend').exists()):
        bpy.context.preferences.filepaths.save_version = 0
        scene.render.filepath = '//frames/reed-gate-####'
        bpy.ops.wm.save_as_mainfile(filepath=str(args.out/'reed-gate.blend'), compress=True)
    r = scene.render
    layer = scene.view_layers[args.layer] if args.layer else bpy.context.view_layer
    for item in scene.view_layers:
        item.use = item == layer
    if args.size:
        width, height = args.size
    else:
        width, height = (max(16, n*r.resolution_percentage//100)
                         for n in (r.resolution_x, r.resolution_y))
    scale = args.scale or 1
    r.engine = 'CYCLES'
    r.threads_mode = 'FIXED'
    r.threads = 5
    r.resolution_percentage = 100
    r.resolution_x, r.resolution_y = width*scale, height*scale
    r.use_compositing = r.use_sequencer = r.use_motion_blur = r.use_border = False
    r.use_multiview = r.use_stamp = False
    r.use_file_extension = True
    scene.cycles.device = 'CPU'
    scene.cycles.samples = args.samples or 8
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.use_denoising = False
    scene.cycles.use_animated_seed = False
    scene.cycles.seed = 0
    layer.samples = 0
    fmt = r.image_settings
    fmt.media_type = 'MULTI_LAYER_IMAGE'
    fmt.file_format = 'OPEN_EXR_MULTILAYER'
    fmt.color_mode = 'RGBA'
    fmt.color_depth = '32'
    fmt.exr_codec = 'NONE'
    fmt.use_exr_interleave = True
    for key in ['combined', 'z', 'normal', 'object_index', 'vector', 'diffuse_direct',
                'diffuse_color', 'ambient_occlusion']:
        setattr(layer, 'use_pass_'+key, True)
    # Deterministic IDs include hidden and instanced geometry that may appear later in the shot.
    objects = sorted((o for o in bpy.data.objects if o.type not in
                      {'EMPTY', 'CAMERA', 'LIGHT', 'SPEAKER', 'ARMATURE', 'LATTICE', 'LIGHT_PROBE'}),
                     key=lambda o: o.name_full)
    if len(objects) > 32767:
        raise ValueError('More than 32767 objects. Split the shot into view layers or smaller files.')
    roles = {'sky': [], 'light': [], 'water': []}
    index = {}
    for key, obj in enumerate(objects, 1):
        if obj.library:
            raise ValueError(f'Make linked object {obj.name} local in a copy for Object Index assignment')
        obj.pass_index = key
        index[key] = obj.name_full
        role = obj.get('print_role')
        if role in roles:
            roles[role].append(key)
    scene.frame_set(scene.frame_current)
    return scene, dict(scene=scene.name, blender=bpy.app.version_string, layer=layer.name,
                       size=[width, height], scale=scale, fps=r.fps/r.fps_base, samples=scene.cycles.samples,
                       roles=roles, objects=index)


def render(scene, number, target):
    import bpy
    scene.frame_set(number)
    scene.render.filepath = str(target)
    status = bpy.ops.render.render(write_still=True, scene=scene.name)
    if 'FINISHED' not in status or not target.is_file():
        raise RuntimeError(f'Failed to render frame {number}')


def print_frame(data, folder, plate, styles, scale, limits, motion_range, workers):
    # Only independent NumPy and PNG work runs here. Join before using Blender again.
    import passes

    def draw(name):
        if name == 'maps':
            return passes.maps(folder, data, limits, motion_range)
        pixels = plate.beauty if name == 'beauty' else getattr(plate, name)()
        passes.png(folder/(name+'.png'), passes.downsample(pixels, scale))

    jobs = ['maps', 'beauty', *styles]
    if workers == 1:
        return list(map(draw, jobs))[0]
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(max_workers=workers) as pool:
        return list(pool.map(draw, jobs))[0]


def main(args):
    import passes
    from printmaking import Paper, Plate, STYLES

    args.out = args.out.resolve()
    args.out.mkdir(parents=True, exist_ok=True)
    if args.restyle:
        source = json.loads((args.restyle/'manifest.json').read_text())
        if source['format'] != 'rezics-print-1' or not source['keep_exr']:
            raise ValueError('Replay requires a render made with --keep-exr')
        info = source['source']
        entries = {item['frame']: item for item in source['frames']}
        sequence = args.frames or list(entries)
        limits = source['depth_limits']
    else:
        scene, info = configure(args)
        sequence = args.frames or [scene.frame_current]
        limits = None
    w, h = info['size']
    scale = info['scale']
    W, H = w*scale, h*scale
    motion_range = max(4, H*.075)
    paper = Paper(W, H, args.seed)
    styles = list(dict.fromkeys(args.styles or STYLES))
    settings = dict(weight=args.weight, stability=args.stability, exposure=args.exposure)
    log = dict(format='rezics-print-1', source=info, styles=styles, keep_exr=args.keep_exr,
               seed=args.seed, settings=settings, motion_range=motion_range, frames=[])
    history, checkpoint = None, None
    if args.resume:
        from checkpoint import Checkpoint
        checkpoint = Checkpoint(args, log, limits)
        history, limits = checkpoint.restore(sequence, log, limits, entries if args.restyle else None)
    with TemporaryDirectory(dir=args.out) as scratch:
        for number in sequence[len(log['frames']):]:
            folder = args.out/f'{number:04d}'
            folder.mkdir(exist_ok=True)
            if args.restyle:
                raw = args.restyle/f'{number:04d}'/'passes.exr'
                if number not in entries or passes.digest(raw) != entries[number]['files']['passes.exr']:
                    raise ValueError(f'No matching EXR for requested frame {number}')
            else:
                raw = Path(scratch)/'passes.exr'
                render(scene, number, raw)
            data = passes.read_exr(raw, info['layer'], W, H)
            if limits is None:
                limits = passes.bounds(data)
            plate = Plate(data, info['roles'], limits, paper, number, history, **settings)
            history = plate.history
            report = print_frame(data, folder, plate, styles, scale, limits, motion_range, args.workers)
            files = ['beauty', *styles, 'depth', 'normal', 'object-id', 'objects', 'motion', 'direction',
                     'light', 'occlusion', 'albedo']
            files = [name+'.png' for name in files]
            if args.keep_exr:
                if args.restyle:
                    shutil.copyfile(raw, folder/'passes.exr')
                else:
                    raw.replace(folder/'passes.exr')
                files.append('passes.exr')
            record = dict(frame=number, folder=folder.name, history=plate.coverage, **report,
                          files={name: passes.digest(folder/name) for name in files})
            if args.restyle:
                record['source_exr'] = entries[number]['files']['passes.exr']
            log['frames'].append(record)
            if checkpoint:
                checkpoint.save(log, history, limits)
            print(f'Frame {number}, {report["visible_ids"]} object IDs, '
                  f'{plate.coverage:.1%} valid history · {folder}', flush=True)
            del data, plate
    log['depth_limits'] = limits
    (args.out/'manifest.json').write_text(json.dumps(log, indent=2)+'\n')
    from viewer import build
    build(args.out, log)


if __name__ == '__main__':
    args = arguments()
    if not inside_blender():
        command = [os.environ.get('BLENDER', 'blender'), '--background', '--factory-startup',
                   '--disable-autoexec', '-t', '5', '--python-exit-code', '1',
                   '--python', str(HERE/'render.py'), '--', *sys.argv[1:]]
        sys.exit(subprocess.call(command))
    main(args)

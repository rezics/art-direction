// SPDX-License-Identifier: AGPL-3.0-only
// Compiled from a fresh installation of the tarball.
import { directions, loadBrush, loadStudies, loadWind, fps } from '@rezics/art-direction';
import type { Brush, Clip, DirectionId, Studies } from '@rezics/art-direction';

declare const canvas: HTMLCanvasElement;
declare const ctx: CanvasRenderingContext2D;

const pixel: Brush<'pixel'> = await loadBrush('pixel');
const grid = pixel.create(96, 54);
grid.stamp(pixel.sprite(['.#.', '###']), 5, 6, { '#': '#fe9241' }, { scale: 2 });
grid.present(ctx);
const paper = await loadBrush('paper');
const hinge = paper.hinge(ctx, new Path2D(), 'red', { x: 20, lift: Math.PI / 8 });
hinge.face.transformPoint({ x: 2, y: 6 });
const press = (await loadBrush('riso')).create(960, 540);
press.run((layer) => layer.fill(new Path2D(), [0.4, null]));
press.print(ctx);

const id: DirectionId = directions[0].id;
const study: Studies = await loadStudies(id);
const [scene] = study.clips;
const control = study.controls[0];
const frame: number = scene.render(canvas, scene.hero + fps, {
  params: { [control.id]: control.min },
  fault: true,
});
const wind = await loadWind(id);
const queue: Clip[] = [scene, wind];
queue.forEach((clip) => clip.render(canvas, frame));

// @ts-expect-error Load by catalogue ID.
await loadBrush('no-such-direction');
// @ts-expect-error Paper joints are not on a pixel brush.
pixel.hinge(ctx, new Path2D(), 'red');
// @ts-expect-error Wind has no fault variant.
wind.render(canvas, 0, { fault: true });
// @ts-expect-error Numeric controls cannot take strings.
scene.render(canvas, 0, { params: { light: 'high' } });
// @ts-expect-error Clip metadata is read-only.
scene.events.push(45);

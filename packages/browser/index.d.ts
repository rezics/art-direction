// SPDX-License-Identifier: AGPL-3.0-only
import type { DirectionId } from './catalogue.js';
import type { Brushes as BrushCollection } from './brushes.js';
export type { DirectionId };
export type Brushes = Pick<BrushCollection, DirectionId>;

export interface Direction {
  readonly id: DirectionId;
  readonly number: string;
  readonly slug: string;
  readonly name: string;
  readonly since: string;
}
export const directions: readonly Direction[];
export const fps: 24;
export type Brush<Id extends DirectionId> = Readonly<Brushes[Id]>;
export function loadBrush<Id extends DirectionId>(id: Id): Promise<Brush<Id>>;

export interface Control {
  readonly id: string;
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly value: number;
  readonly unit: string;
}
export interface RenderOptions {
  /** Override any subset of the controls for just this frame. */
  readonly params?: Readonly<Record<string, number>>;
  /** Show the deliberate mistake in a study. */
  readonly fault?: boolean;
}
export interface Clip {
  readonly id: string;
  readonly title: string;
  readonly frames: number;
  readonly hero: number;
  readonly events: readonly number[];
  /** Replace a 16:9 canvas with the selected frame and return its wrapped index. Defaults to hero. */
  readonly render: (canvas: HTMLCanvasElement, frame?: number) => number;
}
export interface Wind extends Clip {
  readonly id: 'wind';
}
export interface StudyClip extends Clip {
  readonly note: string;
  readonly fault: string;
  readonly fix: string;
  readonly render: (canvas: HTMLCanvasElement, frame?: number, options?: RenderOptions) => number;
}
export interface Studies<Id extends DirectionId = DirectionId> {
  readonly id: Id;
  readonly number: string;
  readonly name: string;
  readonly blurb: string;
  readonly controls: readonly Control[];
  readonly clips: readonly [StudyClip, StudyClip, StudyClip];
}
export function loadStudies<Id extends DirectionId>(id: Id): Promise<Studies<Id>>;
export function loadWind(id: DirectionId): Promise<Wind>;

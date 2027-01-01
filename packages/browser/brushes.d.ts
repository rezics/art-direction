// SPDX-License-Identifier: AGPL-3.0-only
/** The drawing API returned by loadBrush(id). Each medium keeps its native tools. */
export interface Brushes {
  pixel: Pixel;
  paper: Paper;
  cel: Cel;
  riso: Riso;
  editorial: Editorial;
  constellations: Constellations;
  swiss: Swiss;
  blueprint: Blueprint;
  lithograph: Lithograph;
  ink: Ink;
  graphite: Graphite;
  woodblock: Woodblock;
  linocut: Linocut;
  ephemera: Ephemera;
  silhouette: Silhouette;
  wood: Wood;
  embroidery: Embroidery;
  axonometric: Axonometric;
  dryink: DryInk;
  gouache: Gouache;
  manga: Manga;
}

type Context = CanvasRenderingContext2D;
type Draw = (ctx: Context) => void;
type Color = Context['fillStyle'];
type Point = [x: number, y: number];
type XYZ = [x: number, y: number, z: number];
type Points = readonly Point[];
type Bounds = [x: number, y: number, width: number, height: number];
type Box = { x: number; y: number; w: number; h: number };
type Shape = string | Path2D;
type Keys = ReadonlyArray<readonly number[]>;
type Numbers<K extends string> = Partial<Record<K, number>>;
type Strings<K extends string> = Partial<Record<K, string>>;
type Sequence = (seed: number) => () => number;
type Oval = (x: number, y: number, rx: number, ry?: number, angle?: number) => Path2D;

interface Sprite {
  width: number;
  height: number;
  runs: [number, number, number, string][];
}
interface Pixel {
  cycle<T>(colors: readonly T[], frame: number, hold?: number): T;
  paletteMap(swatches: readonly string[]): (data: Uint8ClampedArray) => void;
  sprite(rows: readonly string[]): Sprite;
  sample(keys: Keys, frame: number, options?: { loop?: boolean; hold?: number }): number[];
  grip(x: number, y: number, angle: number): (along: number, across?: number) => Point;
  create(
    width: number,
    height: number,
    palette?: readonly string[],
  ): {
    ctx: Context;
    width: number;
    height: number;
    rect(x: number, y: number, w: number, h: number, ink: Color): void;
    stamp(
      tile: Sprite,
      x: number,
      y: number,
      inks: Record<string, Color>,
      options?: { flipX?: boolean; flipY?: boolean; scale?: number },
    ): void;
    line(x: number, y: number, u: number, v: number, ink: Color, size?: number): void;
    oval(x: number, y: number, rx: number, ry: number, ink: Color): void;
    poly(points: readonly number[], ink: Color): void;
    dither(
      x: number,
      y: number,
      w: number,
      h: number,
      ink: Color,
      amount?: number,
      originX?: number,
      originY?: number,
    ): void;
    glint(x: number, y: number, radius: number, base: Color, core: Color): void;
    present(out: Context, x?: number, y?: number, w?: number, h?: number): void;
  };
}

type Stock = Numbers<'gap' | 'softness' | 'texture' | 'seed' | 'thickness'> & {
  shade?: string | null;
  direction?: Point;
  rule?: CanvasFillRule;
  edge?: Color;
  underside?: Color;
};
type Joint = { face: DOMMatrix; shadow: DOMMatrix };
type Crease = { width?: number; ridge?: string; valley?: string };
type Lift = Stock & { back?: Color; lift?: number; blur?: number };
interface Paper {
  cut(ctx: Context, profile: Path2D, stock: Color, options?: Stock, inside?: Draw): void;
  pierce(profile: Shape, ...holes: Path2D[]): Path2D;
  stack(
    ctx: Context,
    layers: (Stock & { profile: Path2D; stock: Color; height?: number; inside?: Draw })[],
    options?: Stock,
  ): void;
  shadow(ctx: Context, profile: Path2D, options?: Stock): void;
  bevel(ctx: Context, profile: Path2D, options?: Stock): void;
  fibre(ctx: Context, opacity?: number, seed?: number): void;
  tear(from: Point, to: Point, options?: Numbers<'spacing' | 'roughness' | 'seed'>): Point[];
  jointMatrix(x: number, y: number, angle: number, lift?: number, direction?: Point, floor?: number): Joint;
  hinge(
    ctx: Context,
    profile: Path2D,
    stock: Color,
    options?: Lift & Numbers<'x' | 'y' | 'angle'>,
    inside?: Draw,
  ): Joint;
  crease(ctx: Context, from: Point, to: Point, options?: Crease): void;
  fold(
    ctx: Context,
    profile: Path2D,
    stock: Color,
    options: Lift & Crease & { from: Point; to: Point },
    inside?: (ctx: Context, face: 'fixed' | 'front' | 'back') => void,
  ): Joint;
}

type Sweep = (u: number, t: number) => Point;
type Wake = Numbers<'seed' | 'spacing' | 'minimum' | 'reach'> & { ink?: Color };
interface Cel {
  stroke(ctx: Context, points: [Point, Point, Point, Point], ink: Color, weight?: number, pressure?: number): void;
  paint(
    ctx: Context,
    outline: Path2D,
    color: Color,
    options?: {
      ink?: Color;
      line?: number;
      shade?: Path2D;
      shadeColor?: Color;
      light?: Path2D;
      lightColor?: Color;
      depth?: number;
    },
  ): void;
  hold(seconds: number, drawings?: number): number;
  pose(frame: number, keys: Keys): number[];
  sweep(
    ctx: Context,
    point: Sweep,
    options?: Numbers<'reach' | 'end' | 'steps' | 'taper' | 'alpha'> & { ink?: Color },
  ): void;
  wake(ctx: Context, point: Sweep, width: number, options?: Wake): void;
  arc(
    ctx: Context,
    pivot: Point,
    inner: number,
    outer: number,
    previous: number,
    current: number,
    options?: Wake,
  ): void;
  trail(ctx: Context, from: Point, to: Point, width: number, options?: Wake): void;
  impact(
    ctx: Context,
    x: number,
    y: number,
    age: number,
    options?: Numbers<'seed' | 'count' | 'radius' | 'life' | 'turn'> & { ink?: Color },
  ): void;
  spray(
    ctx: Context,
    x: number,
    y: number,
    age: number,
    options?: Numbers<
      'seed' | 'count' | 'angle' | 'spread' | 'speed' | 'gravity' | 'life' | 'size' | 'floor' | 'line'
    > & { ink?: Color; shade?: Color; edge?: Color },
  ): void;
}

type Screen = Numbers<'pitch' | 'angle' | 'pixelRatio'> & { anchor?: 'sheet' | 'object'; phase?: Point };
type Coverage = [number | null, number | null];
interface Drum {
  ctx: Context;
  plate: HTMLCanvasElement;
  color: string;
  index: 0 | 1;
  ink(coverage?: number, options?: Screen): string | CanvasPattern;
  fill(path: Path2D, pair: Coverage, options?: Screen): void;
  stroke(path: Path2D, pair: Coverage, lineWidth: number, options?: Screen): void;
}
interface Riso {
  screen(ctx: Context, color: string, coverage: number, options?: Screen): string | CanvasPattern;
  registration(ctx: Context, x: number, y: number, radius: number, color: Color): void;
  create(
    width: number,
    height: number,
    options?: {
      colors?: [string, string];
      stock?: string;
      angles?: Point;
      pitch?: number;
      pixelRatio?: number;
    },
  ): {
    plates: [Drum, Drum];
    run(draw: (layer: Drum) => void): void;
    print(
      ctx: Context,
      options?: { offsets?: [Point, Point]; reveal?: Point; only?: 0 | 1; angle?: number; grain?: number },
    ): void;
  };
}

type Fit = Numbers<'tracking' | 'leading' | 'step' | 'origin' | 'min' | 'max' | 'maxLines'> & {
  family?: string;
  weight?: string | number;
  style?: string;
  wrap?: boolean;
  align?: 'left' | 'center' | 'right';
  valign?: 'top' | 'center' | 'bottom';
};
interface Layout {
  font: string;
  spacing: number;
  size: number;
  pitch: number;
  box: Box;
  lines: {
    text: string;
    x: number;
    y: number;
    w: number;
    left: number;
    advance: number;
    above: number;
    below: number;
    ink: Box;
  }[];
}
type Grid = {
  field: Box;
  columns: number;
  rows: number;
  gutter: number;
  step: number;
  origin: number;
  snap(y: number): number;
};
type GridOptions = Numbers<'columns' | 'margin' | 'gutter' | 'step'>;
interface Editorial {
  folio(
    w: number,
    h: number,
    options?: GridOptions,
  ): Grid & {
    width: number;
    span(first?: number, count?: number, row?: number, height?: number): Box;
  };
  fit(ctx: Context, text: string, box: Box, options?: Fit & { balance?: boolean }): Layout;
  draw(
    ctx: Context,
    layout: Layout,
    options?: Numbers<'progress' | 'trail' | 'lift' | 'lineWidth'> & { fill?: Color | null; stroke?: Color },
  ): void;
  reveal(ctx: Context, box: Box, fraction: number, direction: 'up' | 'down' | 'left' | 'right', paint: Draw): void;
  rule(
    ctx: Context,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    options?: { ink?: Color; weight?: number; progress?: number },
  ): void;
}
interface Swiss {
  grid(
    w: number,
    h: number,
    options?: GridOptions & Numbers<'rows' | 'gap'>,
  ): Grid & {
    margin: number;
    gap: number;
    cw: number;
    rh: number;
    cell(col: number, row: number, wide?: number, tall?: number): Box;
  };
  fit(ctx: Context, text: string, box: Box, options?: Fit): Layout;
  draw(ctx: Context, layout: Layout, options?: { fill?: Color; dx?: number; dy?: number }): void;
  overprint(ctx: Context, box: Box, paint: Draw): void;
  strips(
    ctx: Context,
    box: Box,
    options: Numbers<'count' | 'progress' | 'stagger' | 'travel'> & {
      axis?: 'x' | 'y';
      reverse?: boolean;
      alternate?: boolean;
    },
    paint: (ctx: Context, index: number, t: number) => void,
  ): void;
}
interface Track {
  points: Point[];
  length: number;
  at(distance: number, wrap?: boolean): { x: number; y: number; angle: number };
}
type Letter = { size: number; angle: number; alpha: number; color: Color; font: string };
type Glyph = Letter & { char: string; x: number; y: number; basis?: number[] };
interface Constellations {
  track(points: Points): Track;
  curve(fn: (t: number) => Point, steps?: number): Track;
  route(start: Point, ...segments: (Point | Bounds | [number, number, number, number, number, number])[]): Track;
  glyph(char: string, x: number, y: number, style?: Partial<Letter>): Glyph;
  along(
    ctx: Context,
    path: Track,
    text: string,
    options?: Partial<Letter> &
      Numbers<'tracking' | 'inset' | 'offset' | 'lift' | 'start' | 'end'> & {
        fit?: boolean;
        repeat?: boolean;
        wrap?: boolean;
      },
  ): Glyph[];
  sample(
    image: ImageData,
    text: string,
    options?: Partial<Letter> &
      Numbers<'step' | 'seed' | 'threshold' | 'scale'> & {
        origin?: Point;
        field?: (x: number, y: number, alpha: number, angle: number) => number;
      },
  ): Glyph[];
  correspond(source: Glyph[], target: Glyph[]): [Glyph, Glyph][];
  transit(pairs: [Glyph, Glyph][], progress: number, options?: Numbers<'bow' | 'stagger' | 'seed'>): Glyph[];
  project(letter: Glyph, warp: (x: number, y: number) => Point): Glyph;
  draw(ctx: Context, letters: Glyph[], stamps?: ReadonlyMap<string, Path2D>): void;
  star(ctx: Context, x: number, y: number, radius: number, color?: string, glow?: number): void;
  noise(index: number, seed?: number): number;
}

type Axis = 'x' | 'y' | 'aligned';
type Role = 'outline' | 'edge' | 'fine' | 'center' | 'hidden' | 'measure';
type Pen = {
  role?: Role | null;
  fill?: string;
  ink?: string;
  width?: number;
  opacity?: number;
  reveal?: number;
  dash?: number[];
  tip?: string;
};
interface Blueprint {
  palette: Record<'paper' | 'dark' | 'face' | 'light' | 'ink' | 'detail' | 'guide' | 'measure', string>;
  weights: Record<Role, number>;
  span(
    a: Point,
    b: Point,
    offset?: number,
    axis?: Axis,
  ): {
    p: Point;
    q: Point;
    mid: Point;
    direction: Point;
    normal: Point;
    length: number;
    angle: number;
  };
  project(options?: {
    origin?: Point;
    azimuth?: number;
    elevation?: number;
    scale?: number;
  }): (point: Point | XYZ) => Point;
  pathData(points: Points, closed?: boolean): string;
  plate(
    ctx: Context,
    settings?: { colors?: Record<string, string>; pen?: number; font?: string; scale?: number },
  ): {
    colors: Record<string, string>;
    paper(options?: Numbers<'width' | 'height' | 'pitch' | 'opacity'>): void;
    path(data: string, options?: Pen): void;
    poly(points: Points, options?: Pen & { closed?: boolean }): void;
    line(a: Point, b: Point, options?: Pen): void;
    rectData(x: number, y: number, w: number, h: number, r?: number): string;
    rect(x: number, y: number, w: number, h: number, options?: Pen & { r?: number }): void;
    ovalData(center: Point, rx: number, ry?: number): string;
    oval(center: Point, rx: number, ry?: number, options?: Pen): void;
    circle(center: Point, radius: number, options?: Pen): void;
    hatch(
      data: string,
      box: Bounds,
      options?: Numbers<'pitch' | 'angle' | 'opacity' | 'width'> & { ink?: string },
    ): void;
    axis(a: Point, b: Point, extension?: number, options?: Pen): void;
    label(
      at: Point,
      text: string,
      options?: { size?: number; angle?: number; ink?: string; align?: CanvasTextAlign; background?: string },
    ): number;
    head(tip: Point, direction: Point, options?: { length?: number; ink?: string }): void;
    dimension(
      a: Point,
      b: Point,
      offset?: number,
      options?: Numbers<'digits' | 'size' | 'gap' | 'scale'> &
        Strings<'ink' | 'unit' | 'prefix'> & { axis?: Axis; before?: boolean },
    ): number;
    leader(
      at: Point,
      elbow: Point,
      text: string,
      options?: { ink?: string; size?: number; length?: number },
    ): void;
  };
}

type Lettering = Numbers<'tracking' | 'lean' | 'rise'>;
type Contour = Shape | readonly number[];
interface Lithograph {
  lettering(text: string, x: number, y: number, w: number, h: number, options?: Lettering): Path2D;
  recession(
    vx: number,
    vy: number,
    rate: number,
  ): (x: number, y: number, depth: number) => [x: number, y: number, scale: number];
  contour(path: Contour): Path2D;
  create(
    ctx: Context,
    options?: { inks?: Record<string, string>; shifts?: Record<string, Point> },
  ): {
    fill(path: Contour, ink: string, opacity?: number): void;
    oval(x: number, y: number, rx: number, ry: number, ink: string, opacity?: number, angle?: number): Path2D;
    stroke(path: Contour, ink: string, width?: number, opacity?: number): void;
    mask(path: Contour, draw: () => void): void;
    title(text: string, x: number, y: number, w: number, h: number, ink: string, options?: Lettering): Path2D;
    wash(path: Contour, ink: string, x0: number, y0: number, x1: number, y1: number, opacity?: number): void;
    tooth(amount?: number, seed?: number): void;
  };
}
type Taper = readonly [x: number, y: number, width?: number][];
type Wash = Numbers<'opacity' | 'edge' | 'bleed'> & { color?: Color };
type Background = { width?: number; height?: number; color?: Color };
interface Ink {
  random(seed?: number): () => number;
  create(
    ctx: Context,
    seed?: number,
  ): {
    paper(options?: Background & { grain?: number }): void;
    tooth(strength?: number, width?: number, height?: number): void;
    stroke(points: Taper, options?: Numbers<'opacity' | 'dry' | 'bleed' | 'progress'> & { color?: Color }): void;
    wash(points: Points, options?: Wash): void;
    bloom(x: number, y: number, rx: number, ry: number, options?: Wash & { angle?: number }): void;
  };
}
type Pencil = Numbers<'width' | 'opacity' | 'rough' | 'progress'>;
interface Graphite {
  random(seed?: number): () => number;
  sheet(width?: number, height?: number, scale?: number): Context;
  outline(points: Points): Path2D;
  create(
    ctx: Context,
    seed?: number,
  ): {
    paper(options?: Background & { tooth?: number }): void;
    grainOver(alpha?: number, width?: number, height?: number): void;
    line(points: Taper, options?: Pencil & { color?: Color; straight?: boolean }): void;
    hatch(polygon: Points, options?: Pencil & Numbers<'angle' | 'spacing' | 'bend'> & { color?: Color }): void;
    shade(
      x: number,
      y: number,
      rx: number,
      ry: number,
      options?: { opacity?: number; color?: string; angle?: number },
    ): void;
    smudge(points: Points, options?: Numbers<'width' | 'blur' | 'opacity'> & { drag?: Point }): void;
    lift(points: Taper, options?: Pencil & { straight?: boolean }): void;
  };
}

type Stop = [offset: number, color: string];
interface Woodblock {
  sequence: Sequence;
  bokashi(ctx: Context, axis: [number, number, number, number], stops: Stop[]): CanvasGradient;
  block(
    ctx: Context,
    shape: Shape,
    pigment: Color | null,
    options?: {
      register?: Point;
      opacity?: number;
      overprint?: boolean;
      key?: Color;
      weight?: number;
      rule?: CanvasFillRule;
    },
  ): void;
  mask(ctx: Context, shape: Shape, draw: Draw, rule?: CanvasFillRule): void;
  knife(points: [x: number, y: number, width: number][]): Path2D;
  grain(ctx: Context, box: Bounds, amount?: number, seed?: number): void;
}
type Gouge = { tool?: 'v' | 'u' | 'flat'; chatter?: number; seed?: number };
interface Linocut {
  sequence: Sequence;
  plate(ctx: Context, shape: Shape, ink: Color | null, cuts?: Draw, rule?: CanvasFillRule): void;
  cut(from: Point, control: Point, to: Point, width: number, options?: Gouge): Path2D;
  hatch(
    ctx: Context,
    shape: Shape,
    box: Bounds,
    paper: Color,
    options?: Gouge & Numbers<'angle' | 'spacing' | 'width' | 'length' | 'bow' | 'gap'>,
  ): void;
  roll(ctx: Context, box: Bounds, amount?: number, seed?: number): void;
}
type Edge = Numbers<'seed' | 'rough' | 'nick' | 'pitch'> & { punches?: [x: number, y: number, radius: number][] };
interface Ephemera {
  sequence(seed?: number): () => number;
  cut(w: number, h: number, options?: Edge): Path2D;
  create(ctx: Context): {
    sheet(
      options: Box & Edge & Numbers<'angle' | 'lift' | 'shadow'> & { paper?: Color; shape?: Path2D },
      draw?: (w: number, h: number) => void,
    ): Path2D;
    text(
      text: string,
      x: number,
      y: number,
      w: number,
      h: number,
      ink: Color,
      options?: { family?: string; weight?: string | number; italic?: boolean; tracking?: number },
    ): void;
    tape(options: Box & Numbers<'angle' | 'opacity' | 'seed'> & { color?: Color }): void;
    fold(x: number, y: number, length: number, angle?: number, depth?: number): void;
    cancel(
      options: {
        x: number;
        y: number;
        r: number;
        city: string;
        date: string;
        code?: string;
        ink?: Color;
      } & Numbers<'angle' | 'tail' | 'opacity' | 'seed'>,
    ): void;
    texture(amount?: number, seed?: number): void;
  };
}

type Arm = {
  root: Point;
  elbow: Point;
  tip: Point;
  angle: number;
  fold: number;
  a: number;
  b: number;
  clamped: boolean;
};
type Link = (ctx: Context, length: number) => void;
interface Silhouette {
  hinge(ctx: Context, x: number, y: number, angle: number, draw: Draw, sx?: number, sy?: number): void;
  mask(ctx: Context, outline: Shape, draw: Draw): void;
  slit(x: number, y: number, u: number, v: number, width: number, camber?: number): Path2D;
  disk(x: number, y: number, r: number): Path2D;
  plate(ctx: Context, outline: Shape, ink: Color, holes?: Shape[]): void;
  pin(ctx: Context, x: number, y: number, r: number, metal?: Color, ink?: Color): void;
  reach(root: Point, target: Point, a: number, b: number, bend?: number): Arm;
  limb(ctx: Context, pose: Arm, options: { upper?: Link; lower?: Link; end?: Draw; tilt?: number }): void;
  cue(t: number, keys: Points): number;
  lamp(ctx: Context, x: number, y: number, radius: number, colors: (string | Stop)[]): CanvasGradient;
  screen(
    ctx: Context,
    x: number,
    y: number,
    radius: number,
    colors: (string | Stop)[],
    width?: number,
    height?: number,
  ): void;
  project(ctx: Context, softness: number, opacity: number, draw: Draw): void;
  gauze(ctx: Context, strength?: number, width?: number, height?: number): void;
}

type Panel = Numbers<'depth' | 'bevel' | 'angle' | 'seed' | 'dome'> & {
  metal?: boolean;
  endgrain?: string;
  cut?: boolean;
};
interface Wood {
  oval: Oval;
  spindle(sections: [height: number, radius: number][]): Path2D;
  hop(frame: number, start: number, end: number, travel: number, height: number): { x: number; y: number };
  roll(angle: number, radius: number): { dx: number; contactX: number; contactY: number };
  crank(angle: number, radius: number, length: number): { x: number; y: number; slider: number };
  bench(
    ctx: Context,
    options?: Numbers<'grain' | 'edge' | 'lamp'> & { flat?: boolean },
  ): {
    pose<T>(x: number, y: number, angle: number, draw: () => T, sx?: number, sy?: number): T;
    paint(shape: Shape, color: Color): void;
    line(shape: Shape, color: Color, width: number): void;
    spot(x: number, y: number, rx: number, ry: number, color: Color, angle?: number): void;
    shade(x: number, y: number, rx: number, ry: number, alpha?: number): void;
    panel(shape: Shape, bounds: Bounds, chip: Color, options?: Panel, marks?: () => void): void;
    bead(x: number, y: number, rx: number, ry: number, chip: Color, options?: Panel, marks?: () => void): void;
    rivet(x: number, y: number, r: number, slot?: number | null): void;
    studio(top: string, floor: string, horizon?: number): void;
  };
}

type Seam = string | Points;
type Stitches = [Point, Point][];
type Thread = { when?: [start: number, finish: number]; thread?: number };
type Rows = Numbers<'angle' | 'pitch' | 'span'>;
type Bars = { width?: number | ((t: number) => number); pitch?: number; closed?: boolean };
interface Pattern {
  pitch: number;
  paths(): { lines: Stitches; color: Color; when: Point; thread: number }[];
  lay(lines: Stitches, color: Color, options?: Thread): this;
  fill(path: Seam, color: Color, options?: Thread & Rows): this;
  satin(path: Seam, color: Color, options?: Thread & Bars): this;
  run(path: Seam, color: Color, options?: Thread & { length?: number; gap?: number; closed?: boolean }): this;
  paint(ctx: Context, options?: Numbers<'progress' | 'loft' | 'light' | 'shine' | 'cacheScale'>): void;
}
interface Embroidery {
  contour(path: Seam, step?: number): Point[];
  ellipse(x: number, y: number, rx: number, ry?: number, tilt?: number): Point[];
  resample(path: Seam, pitch: number, closed?: boolean): Point[];
  rows(path: Seam, options?: Rows): Stitches;
  crossbars(path: Seam, options?: Bars): Stitches;
  Pattern: new (pitch?: number) => Pattern;
  cloth(
    ctx: Context,
    x: number,
    y: number,
    w: number,
    h: number,
    color: Color,
    grain?: number,
    texture?: number,
  ): void;
  pad(ctx: Context, path: Seam, color: Color, options?: { height?: number; edge?: Color; shadow?: number }): void;
}

type CameraOptions = Numbers<'heading' | 'tilt' | 'unit'> & { origin?: Point };
type Vertex = Point | XYZ;
interface Projection {
  unit: number;
  project(point: Vertex): Point;
  depth(point: Vertex): number;
}
interface View extends Projection {
  world(point: Vertex): Vertex;
  child(point: Vertex, yaw?: number, factor?: number): View;
  face(points: Vertex[], color: Color, rim?: number): void;
  line(points: Vertex[], width: number, color: Color, cap?: CanvasLineCap): void;
  floor(plan: Points, z: number, color: Color, rim?: number): void;
  loft(bottom: Points, top: Points, low: number, high: number, color: string, lid?: Color | null): void;
  prism(plan: Points, low: number, high: number, color: string, lid?: Color | null): void;
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    depth: number,
    h: number,
    color: string,
    r?: number,
    lid?: Color | null,
  ): void;
  panel(center: XYZ, w: number, h: number, color: Color, r?: number, side?: boolean): void;
  ball(center: XYZ, radii: number | XYZ, color: string, gloss?: number): void;
  contact(plan: Points, z: number, offset?: Point, opacity?: number): void;
}
interface Axonometric {
  camera(
    options?: CameraOptions,
  ): Projection & { ground(screen: Point, z?: number): XYZ; heading: number; tilt: number };
  fit(points: Vertex[], options?: CameraOptions, bounds?: Bounds): CameraOptions & { unit: number; origin: Point };
  view(ctx: Context, options?: CameraOptions & { light?: number }): View;
  rect(x: number, y: number, w: number, depth: number, radius?: number, steps?: number): Point[];
  ring(x: number, y: number, a: number, b: number, n?: number): Point[];
  shade(hex: string, value: number): string;
}

type Rail = { length: number; at(t: number, offset?: number): Point; angle(t: number): number };
type Profile = number | readonly number[] | ((t: number) => number);
type Bristle = { color?: Color; width?: number; pressure?: Profile; offset?: Profile };
type Ease = 'hold' | 'in' | 'out' | 'linear';
type Keyframes<T> = [frame: number, value: T, easing?: Ease | 'smooth'][];
interface DryInk {
  rail(points: Points, options?: Numbers<'bend' | 'steps'>): Rail;
  planes(ctx: Context, silhouette: Shape, color: Color, layers?: [fill: Color, shape: Shape][]): void;
  band(ctx: Context, line: Rail | Points, options?: Bristle & Numbers<'from' | 'to'>): void;
  stroke(
    ctx: Context,
    line: Rail | Points,
    options?: Bristle & { dry?: number; spans?: Points; seed?: number },
  ): void;
  drag(
    ctx: Context,
    line: Rail | Points,
    options?: Numbers<'width' | 'spread' | 'count' | 'dry' | 'seed' | 'from' | 'to'> & { color?: Color },
  ): void;
  expose(frame: number, options?: { step?: number; ones?: Points; holds?: Points; loop?: number }): number;
  key(frame: number, keys: Keyframes<number>): number;
  key(frame: number, keys: Keyframes<number[]>): number[];
  mount(
    at: Point,
    pivot?: Point,
    angle?: number,
    scale?: number | Point,
  ): { point(p: Point): Point; draw(ctx: Context, paint: Draw): void };
}

type Ramp = string | readonly string[];
interface Paintbox {
  ctx: Context;
  random(lo?: number, hi?: number): number;
  pick<T>(values: readonly T[]): T;
  pull(
    x: number,
    y: number,
    u: number,
    v: number,
    width: number,
    color: Color,
    options?: Numbers<'dry' | 'tip' | 'heel' | 'bow'> & { trace?: Color },
  ): void;
  line(points: Points, width: number, color: Color, endWidth?: number, dry?: number): void;
  wash(
    points: Points,
    colors: Ramp,
    options?: Numbers<'angle' | 'size' | 'edge' | 'grain' | 'dry'> & Strings<'warm' | 'cool'>,
  ): void;
  fan(
    x: number,
    y: number,
    angle: number,
    length: number,
    width: number,
    colors: Ramp,
    options?: Numbers<'count' | 'spread' | 'sweep' | 'jitter' | 'scatter' | 'heel' | 'tip' | 'dry'>,
  ): void;
  shaft(
    x: number,
    y: number,
    u: number,
    v: number,
    width: number,
    color: string,
    strength?: number,
    spread?: number,
  ): void;
}
interface Gouache {
  brush(ctx: Context, seed?: number, tooth?: number): Paintbox;
  plate(
    width: number,
    height: number,
    scale: number,
    draw: (brush: Paintbox) => void,
    seed?: number,
    tooth?: number,
  ): HTMLCanvasElement;
  mix(a: string, b: string, t: number): string;
  ramp(stops: Ramp, t: number): string;
}

type PanelShape = Shape | Points;
type Nib = [x: number, y: number, width: number][];
type Marks = Numbers<'width' | 'seed'> & { color?: Color };
interface Manga {
  path(shape: PanelShape): Path2D;
  box(x: number, y: number, w: number, h: number): Point[];
  ellipse: Oval;
  split(polygon: Points, from: Point, to: Point, gap?: number): [Point[], Point[]];
  key(frame: number, keys: [frame: number, value: number, easing?: Ease | 'soft'][]): number;
  expose(frame: number, every?: number, start?: number): number;
  stroke(points: Nib, weight?: number): Path2D;
  page(
    ctx: Context,
    options?: { ink?: string; paper?: string; weight?: number; pitch?: number },
  ): {
    ink: string;
    paper: string;
    layer<T>(draw: () => T): T;
    fill(shape: PanelShape, color?: Color): void;
    line(shape: PanelShape, width?: number, color?: Color): void;
    pen(points: Nib, color?: Color): void;
    clip<T>(shape: PanelShape, draw: () => T): T;
    panel(
      shape: PanelShape,
      draw: () => void,
      options?: { ground?: Color | null; rule?: number; color?: Color },
    ): void;
    camera<T>(options: Numbers<'x' | 'y' | 'cx' | 'cy' | 'zoom' | 'angle'>, draw: () => T): T;
    tone(shape: PanelShape, coverage: number, options?: { step?: number; angle?: number; color?: Color }): void;
    hatch(shape: PanelShape, box: Bounds, options?: Marks & Numbers<'step' | 'angle'>): void;
    rays(origin: Point, options?: Marks & Numbers<'inner' | 'outer' | 'count' | 'from' | 'to'>): void;
    streaks(box: Bounds, options?: Marks & Numbers<'angle' | 'length' | 'count' | 'travel'>): void;
  };
}

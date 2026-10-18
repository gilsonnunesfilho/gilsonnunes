/**
 * A quiet office floor as a point cloud, in a 160 × 100 plan.
 * Every layer is one SVG path of zero-length segments with round caps, so
 * a couple of thousand scan points cost a handful of DOM nodes.
 * Colours are IPX Model Colors: architecture recedes, building systems advance.
 */

type Segment = readonly [x1: number, y1: number, x2: number, y2: number]

export type PlanLayer = {
  id: string
  label: string
  /** Elements the viewer would list for this discipline */
  count: number
  /** Model Color, for the viewer only */
  color: string
  paths: { d: string; color: string; width: number; opacity?: number }[]
}

/** Seeded, so the server and the browser draw the same cloud */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(57)
const jitter = (amount: number) => (rand() - 0.5) * 2 * amount
const dot = (x: number, y: number) => `M${x.toFixed(1)} ${y.toFixed(1)}h0`

/** Points along each segment, `spacing` apart, scattered by up to `noise` */
function sample(segments: Segment[], spacing: number, noise: number) {
  let d = ''
  for (const [x1, y1, x2, y2] of segments) {
    const steps = Math.max(
      1,
      Math.round(Math.hypot(x2 - x1, y2 - y1) / spacing),
    )
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      d += dot(
        x1 + (x2 - x1) * t + jitter(noise),
        y1 + (y2 - y1) * t + jitter(noise),
      )
    }
  }
  return d
}

/** Points strewn across a rectangle, like the floor returns of a scan */
function scatter(x: number, y: number, w: number, h: number, count: number) {
  let d = ''
  for (let i = 0; i < count; i++) d += dot(x + rand() * w, y + rand() * h)
  return d
}

function box(x: number, y: number, w: number, h: number): Segment[] {
  return [
    [x, y, x + w, y],
    [x + w, y, x + w, y + h],
    [x + w, y + h, x, y + h],
    [x, y + h, x, y],
  ]
}

const WALLS: Segment[] = [
  // Exterior, with gaps where the windows are
  [8, 8, 20, 8],
  [36, 8, 62, 8],
  [78, 8, 104, 8],
  [120, 8, 152, 8],
  [8, 92, 20, 92],
  [34, 92, 52, 92],
  [66, 92, 96, 92],
  [110, 92, 152, 92],
  [8, 8, 8, 60],
  [8, 76, 8, 92],
  [152, 8, 152, 62],
  [152, 78, 152, 92],
  // Rooms along the corridor, doors left open
  [8, 40, 56, 40],
  [66, 40, 152, 40],
  [8, 54, 30, 54],
  [40, 54, 100, 54],
  [110, 54, 152, 54],
  [48, 8, 48, 40],
  [112, 8, 112, 40],
  [44, 54, 44, 92],
  [88, 54, 88, 66],
  [88, 74, 88, 92],
  [124, 54, 124, 92],
  // Stair core
  ...box(120, 14, 26, 20),
  ...[124, 127.5, 131, 134.5, 138].map((x): Segment => [x, 14, x, 24]),
]

const WINDOWS: Segment[] = [
  [20, 8, 36, 8],
  [62, 8, 78, 8],
  [104, 8, 120, 8],
  [20, 92, 34, 92],
  [52, 92, 66, 92],
  [96, 92, 110, 92],
  [8, 60, 8, 76],
  [152, 62, 152, 78],
]

const DUCTS: Segment[] = [
  [14, 47, 146, 47],
  [28, 47, 28, 22],
  [80, 47, 80, 20],
  [66, 47, 66, 74],
  [106, 47, 106, 76],
  [140, 47, 140, 72],
]

const CABLES: Segment[] = [
  [12, 43, 108, 43],
  [36, 43, 36, 16],
  [96, 43, 96, 28],
  [22, 58, 22, 86],
]

const PIPES: Segment[] = [
  [12, 51, 150, 51],
  [56, 51, 56, 84],
  [132, 51, 132, 84],
  [100, 51, 100, 30],
]

const FURNITURE: Segment[] = [
  ...box(14, 14, 12, 7),
  ...box(14, 27, 12, 7),
  ...box(30, 14, 12, 7),
  ...box(60, 18, 36, 12),
  ...box(14, 62, 10, 6),
  ...box(28, 62, 10, 6),
  ...box(14, 77, 10, 6),
  ...box(28, 77, 10, 6),
  ...box(52, 64, 28, 14),
  ...box(96, 62, 20, 6),
  ...box(96, 79, 20, 6),
  ...box(130, 64, 16, 20),
]

const ARCHITECTURE = '#FBFBFB'

/** Floor returns sit under everything and are not a discipline you can hide */
export const FLOOR = {
  d: scatter(8, 8, 144, 84, 520),
  color: '#B5C6D1',
}

export const LAYERS: PlanLayer[] = [
  {
    id: 'architecture',
    label: 'Architecture',
    count: 214,
    color: ARCHITECTURE,
    paths: [
      { d: sample(WALLS, 1.2, 0.25), color: ARCHITECTURE, width: 1.1 },
      // A looser second pass, the stray returns a real scan picks up
      {
        d: sample(WALLS, 2.6, 0.9),
        color: ARCHITECTURE,
        width: 0.7,
        opacity: 0.45,
      },
      { d: sample(WINDOWS, 1.6, 0.2), color: '#B8D4E8', width: 0.9 },
    ],
  },
  {
    id: 'hvac',
    label: 'HVAC & Ductwork',
    count: 38,
    color: '#65BCFD',
    paths: [{ d: sample(DUCTS, 1.1, 0.3), color: '#65BCFD', width: 1.2 }],
  },
  {
    id: 'electrical',
    label: 'Electrical & Data',
    count: 61,
    color: '#66EC4C',
    paths: [{ d: sample(CABLES, 1.6, 0.2), color: '#66EC4C', width: 0.8 }],
  },
  {
    id: 'piping',
    label: 'Fire & Piping',
    count: 27,
    color: '#ED3F3F',
    paths: [{ d: sample(PIPES, 1.3, 0.2), color: '#ED3F3F', width: 0.9 }],
  },
  {
    id: 'furniture',
    label: 'Furniture',
    count: 46,
    color: '#898989',
    paths: [{ d: sample(FURNITURE, 1.4, 0.2), color: '#898989', width: 0.8 }],
  },
]

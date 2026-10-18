/**
 * The pure half of Scan to Plan: a seeded scan, points sampled along the
 * plan's walls, and the per-point timing that makes walls fill in rather
 * than land all at once. No DOM, no React, so it is the same on the server
 * and the client and can be tested on its own.
 */

export type Point = { x: number; y: number }
export type Segment = { from: Point; to: Point; length: number }

/** Model Colors categories the plan uses, plus scan noise that gets cleaned away */
export const DISCIPLINES = [
  'architecture',
  'ducts',
  'piping',
  'clutter',
] as const
export type Discipline = (typeof DISCIPLINES)[number]

export type PlanLevel = {
  /** Walls, stairs and outline, drawn in a 120×80 plan */
  walls: string
  ducts: string
  piping: string
}

/** Latest a point may start moving within a stage, as a share of that stage */
export const MAX_DELAY = 0.55
/** Intensity buckets for the raw scan, darkest first */
export const SHADES = 4

/** Points per plan unit of length, by discipline */
const DENSITY = { architecture: 1.6, ducts: 2.2, piping: 2.2 } as const
/** Loose points per level that are not part of any element */
const CLUTTER = 220
/** Plan units of noise: the raw scan, after levels are split, and on the wall */
const SCAN_NOISE = 5
const OUTLIER_NOISE = 16
const OUTLIER_SHARE = 0.06
const LEVEL_NOISE = 2.2
const WALL_NOISE = 0.3
const PLAN = { width: 120, height: 80, inset: 4 }

/** Mulberry32: a tiny seeded PRNG, so every render scatters the same scan */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Standard normal noise from two uniforms (Box–Muller) */
export function gaussian(rand: () => number) {
  const u = 1 - rand()
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

/** Absolute `M L H V Z` paths, the subset the plans are written in */
export function parsePath(d: string): Segment[] {
  const tokens = d.match(/[a-z]|-?\d*\.?\d+/gi) ?? []
  const segments: Segment[] = []
  let cursor: Point = { x: 0, y: 0 }
  let start: Point = cursor
  let command = ''
  let i = 0

  const num = () => {
    const value = Number(tokens[i++])
    if (Number.isNaN(value)) throw new Error(`Bad number in path: ${d}`)
    return value
  }
  const lineTo = (to: Point) => {
    const length = Math.hypot(to.x - cursor.x, to.y - cursor.y)
    if (length > 0) segments.push({ from: cursor, to, length })
    cursor = to
  }

  while (i < tokens.length) {
    if (/[a-z]/i.test(tokens[i])) {
      command = tokens[i++]
      if (!'MLHVZ'.includes(command))
        throw new Error(`Unsupported path command "${command}"`)
      if (command === 'Z') {
        lineTo(start)
        continue
      }
    }
    if (command === 'M') {
      cursor = { x: num(), y: num() }
      start = cursor
      // Pairs after a move are implicit lines
      command = 'L'
    } else if (command === 'L') lineTo({ x: num(), y: num() })
    else if (command === 'H') lineTo({ x: num(), y: cursor.y })
    else if (command === 'V') lineTo({ x: cursor.x, y: num() })
    else throw new Error(`Path data before a command: ${d}`)
  }
  return segments
}

/** One path per `M`, so each wall run can draw in on its own */
export function splitSubpaths(d: string) {
  return d
    .split(/(?=M)/)
    .map((part) => part.trim())
    .filter(Boolean)
}

/** Points spread evenly along the segments by length, with a little jitter */
export function samplePath(
  segments: Segment[],
  count: number,
  rand: () => number,
): Point[] {
  const total = segments.reduce((sum, s) => sum + s.length, 0)
  if (total === 0 || count <= 0) return []
  const points: Point[] = []
  let index = 0
  let passed = 0
  for (let n = 0; n < count; n++) {
    // Stratified: one sample per equal slice, so no stretch of wall is bare
    const at = ((n + rand()) / count) * total
    while (
      index < segments.length - 1 &&
      passed + segments[index].length < at
    ) {
      passed += segments[index].length
      index++
    }
    const { from, to, length } = segments[index]
    const f = Math.min(1, Math.max(0, (at - passed) / length))
    points.push({
      x: from.x + (to.x - from.x) * f,
      y: from.y + (to.y - from.y) * f,
    })
  }
  return points
}

export type Cloud = {
  count: number
  /** Which level each point belongs to */
  level: Uint8Array
  /** Index into DISCIPLINES */
  discipline: Uint8Array
  /** Scan intensity bucket, 0 to SHADES - 1 */
  shade: Uint8Array
  /** x,y pairs in plan units: the raw scan, every level on top of each other */
  scan: Float32Array
  /** x,y pairs in plan units: split into levels, still noisy */
  split: Float32Array
  /** x,y pairs in plan units: settled on the element */
  settled: Float32Array
  /** When each point starts moving in the split stage, 0 to MAX_DELAY */
  splitDelay: Float32Array
  /** When each point starts settling, 0 to MAX_DELAY; sweeps left to right */
  settleDelay: Float32Array
}

/** Every point of the demo, from scan to wall, for a seed */
export function buildCloud(levels: PlanLevel[], seed: number): Cloud {
  const rand = mulberry32(seed)
  type Row = {
    level: number
    discipline: number
    target: Point
  }
  const rows: Row[] = []

  levels.forEach((plan, level) => {
    for (const name of ['architecture', 'ducts', 'piping'] as const) {
      const d = name === 'architecture' ? plan.walls : plan[name]
      const segments = parsePath(d)
      const length = segments.reduce((sum, s) => sum + s.length, 0)
      const points = samplePath(
        segments,
        Math.round(length * DENSITY[name]),
        rand,
      )
      for (const target of points)
        rows.push({ level, discipline: DISCIPLINES.indexOf(name), target })
    }
    for (let n = 0; n < CLUTTER; n++) {
      const target = {
        x: PLAN.inset + rand() * (PLAN.width - PLAN.inset * 2),
        y: PLAN.inset + rand() * (PLAN.height - PLAN.inset * 2),
      }
      rows.push({ level, discipline: DISCIPLINES.indexOf('clutter'), target })
    }
  })

  const count = rows.length
  const cloud: Cloud = {
    count,
    level: new Uint8Array(count),
    discipline: new Uint8Array(count),
    shade: new Uint8Array(count),
    scan: new Float32Array(count * 2),
    split: new Float32Array(count * 2),
    settled: new Float32Array(count * 2),
    splitDelay: new Float32Array(count),
    settleDelay: new Float32Array(count),
  }

  rows.forEach(({ level, discipline, target }, i) => {
    const clutter = DISCIPLINES[discipline] === 'clutter'
    const scanNoise = rand() < OUTLIER_SHARE ? OUTLIER_NOISE : SCAN_NOISE
    const settled = clutter
      ? target
      : {
          x: target.x + gaussian(rand) * WALL_NOISE,
          y: target.y + gaussian(rand) * WALL_NOISE,
        }
    const split = clutter
      ? target
      : {
          x: target.x + gaussian(rand) * LEVEL_NOISE,
          y: target.y + gaussian(rand) * LEVEL_NOISE,
        }
    cloud.level[i] = level
    cloud.discipline[i] = discipline
    cloud.shade[i] = Math.floor(rand() * SHADES)
    cloud.scan[i * 2] = split.x + gaussian(rand) * scanNoise
    cloud.scan[i * 2 + 1] = split.y + gaussian(rand) * scanNoise
    cloud.split[i * 2] = split.x
    cloud.split[i * 2 + 1] = split.y
    cloud.settled[i * 2] = settled.x
    cloud.settled[i * 2 + 1] = settled.y
    cloud.splitDelay[i] = rand() * 0.35
    // A sweep across the plan, loosened so it reads as filling in, not a wipe
    const sweep = Math.min(1, Math.max(0, target.x / PLAN.width))
    cloud.settleDelay[i] = Math.min(MAX_DELAY, sweep * 0.42 + rand() * 0.13)
  })

  return cloud
}

/** A point's own progress through a stage, given when it starts moving */
export function pointProgress(stage: number, delay: number) {
  return Math.min(1, Math.max(0, (stage - delay) / (1 - MAX_DELAY)))
}

export function easeInOutCubic(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2
}

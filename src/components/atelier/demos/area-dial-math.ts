/**
 * The pure side of the Area Dial: where a value sits on a log10 ruler, how
 * it rounds, where it settles after a flick, and which size band it reads as.
 * Areas are always square feet; `factor` is the display unit (1 for sq ft,
 * `SQM` for m²), so rounding lands on round numbers in the unit you read.
 */

export const MIN_AREA = 100
export const MAX_AREA = 10_000_000
/** Square feet in a square metre, as IPX converts */
export const SQM = 10.764
/** Pixels per power of ten: five decades make a 1,400 px ruler */
export const DECADE = 280
/** Pixels either side of a band boundary that pull the dial onto it */
export const DETENT_WINDOW = 12
/** Momentum: how far a flick carries, in seconds of release velocity */
export const POWER = 0.325
/** Milliseconds; matched to `POWER` so the coast keeps the release speed */
export const TIME_CONSTANT = 325
/** Rubber-band stiffness, as in iOS scroll views */
const ELASTICITY = 0.55

export type Band = { id: string; label: string; min: number; max: number }

/** IPX's size categories, in square feet */
export const BANDS: Band[] = [
  { id: 'small', label: 'Small', min: 100, max: 25_000 },
  { id: 'medium', label: 'Medium', min: 25_000, max: 100_000 },
  { id: 'large', label: 'Large', min: 100_000, max: 1_000_000 },
  { id: 'xlarge', label: 'X-Large', min: 1_000_000, max: 10_000_000 },
]

/** Where the bands meet; the dial sticks to these */
export const DETENTS = BANDS.slice(1).map((band) => band.min)

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** Pixels from the start of the ruler for an area */
export function positionOf(area: number) {
  return Math.log10(area / MIN_AREA) * DECADE
}

/** The area under a ruler position */
export function areaAt(x: number) {
  return MIN_AREA * 10 ** (x / DECADE)
}

/** One rounded unit, coarser per decade: 10, 100, 500, 5,000, 50,000 */
export function stepFor(value: number) {
  if (value < 1_000) return 10
  if (value < 10_000) return 100
  if (value < 100_000) return 500
  if (value < 1_000_000) return 5_000
  return 50_000
}

/** Rounds to the step of its decade, in the display unit */
export function roundArea(area: number, factor = 1) {
  const value = area / factor
  const step = stepFor(value)
  return Math.round(value / step) * step * factor
}

/** Float noise from unit conversion must not skip or repeat a step */
const EPSILON = 1e-6

/** One rounded unit up or down from any value, landing on the grid */
export function stepArea(
  area: number,
  direction: 1 | -1,
  ceiling = MAX_AREA,
  factor = 1,
) {
  const value = area / factor
  let next: number
  if (direction > 0) {
    const step = stepFor(value)
    next = (Math.floor(value / step + EPSILON) + 1) * step
  } else {
    // Stepping down from 1,000 takes the finer step of the decade below
    const step = stepFor(value * (1 - EPSILON))
    next = (Math.ceil(value / step - EPSILON) - 1) * step
  }
  return clamp(next * factor, MIN_AREA, ceiling)
}

/** To the next band boundary up or down (PageUp, PageDown) */
export function bandStep(area: number, direction: 1 | -1, ceiling = MAX_AREA) {
  const edges = [MIN_AREA, ...DETENTS, MAX_AREA]
  const next =
    direction > 0
      ? edges.find((edge) => edge > area * (1 + EPSILON))
      : edges.findLast((edge) => edge < area * (1 - EPSILON))
  return clamp(next ?? area, MIN_AREA, ceiling)
}

/**
 * The band an area reads as. At the ceiling it reads as the band the ceiling
 * falls in, so 100,000 under a 100,000 cap is still Medium, as in IPX.
 */
export function bandOf(area: number, ceiling = MAX_AREA): Band {
  if (area >= ceiling) {
    const capped = BANDS.find((b) => b.min < ceiling && b.max >= ceiling)
    if (capped) return capped
  }
  return BANDS.find((b) => area < b.max) ?? BANDS[BANDS.length - 1]
}

/** A band is out of reach when it starts at or above the ceiling */
export function isBlocked(band: Band, ceiling = MAX_AREA) {
  return band.min >= ceiling
}

/** Detent positions still inside the ceiling */
export function detentsBelow(ceiling = MAX_AREA) {
  return DETENTS.filter((d) => d < ceiling).map(positionOf)
}

/**
 * Magnetic detent: inside the window the dial moves slower near the boundary,
 * so it sticks there, then catches up with the finger at the window's edge.
 */
export function attract(x: number, detents: number[], window = DETENT_WINDOW) {
  for (const d of detents) {
    const offset = x - d
    if (Math.abs(offset) < window)
      return d + (offset * Math.abs(offset)) / window
  }
  return x
}

/** The finger position that `attract` turned into `x` */
export function release(x: number, detents: number[], window = DETENT_WINDOW) {
  for (const d of detents) {
    const offset = x - d
    if (Math.abs(offset) < window)
      return d + Math.sign(offset) * Math.sqrt(Math.abs(offset) * window)
  }
  return x
}

/** iOS rubber-banding: resistance grows with the overshoot, never past `size` */
export function rubberband(overshoot: number, size: number) {
  return (1 - 1 / ((overshoot * ELASTICITY) / size + 1)) * size
}

export function unrubberband(offset: number, size: number) {
  const ratio = Math.min(offset / size, 0.999)
  return (size / ELASTICITY) * (1 / (1 - ratio) - 1)
}

/** From the finger's raw position to where the ruler is drawn */
export function follow(
  raw: number,
  end: number,
  size: number,
  detents: number[],
) {
  if (raw < 0) return -rubberband(-raw, size)
  if (raw > end) return end + rubberband(raw - end, size)
  return attract(raw, detents)
}

/** The inverse of `follow`, to catch the ruler mid-flight from where it is */
export function unfollow(
  x: number,
  end: number,
  size: number,
  detents: number[],
) {
  if (x < 0) return -unrubberband(-x, size)
  if (x > end) return end + unrubberband(x - end, size)
  return release(x, detents)
}

/** Where a flick would come to rest with no snapping (px, px/s) */
export function project(x: number, velocity: number) {
  return x + velocity * POWER
}

/**
 * Where the dial comes to rest: on a band boundary if it lands near one,
 * otherwise on the round value of its decade, inside the ceiling.
 */
export function settle(x: number, ceiling = MAX_AREA, factor = 1) {
  const end = positionOf(ceiling)
  const clamped = clamp(x, 0, end)
  for (const d of detentsBelow(ceiling))
    if (Math.abs(clamped - d) < DETENT_WINDOW) return d
  const area = clamp(roundArea(areaAt(clamped), factor), MIN_AREA, ceiling)
  return positionOf(area)
}

/**
 * The momentum target. A flick past either end is left alone, so the coast
 * runs into the wall and springs back off it instead of stopping short.
 */
export function landing(ideal: number, ceiling = MAX_AREA, factor = 1) {
  if (ideal < 0 || ideal > positionOf(ceiling)) return ideal
  return settle(ideal, ceiling, factor)
}

/** The rounded value shown under the notch */
export function readout(x: number, ceiling = MAX_AREA, factor = 1) {
  const clamped = clamp(x, 0, positionOf(ceiling))
  return clamp(roundArea(areaAt(clamped), factor), MIN_AREA, ceiling)
}

export type Tick = {
  x: number
  /** Value in the display unit */
  value: number
  kind: 'decade' | 'major' | 'mid' | 'minor'
}

/**
 * Slide-rule ticks in tenths: every 0.1 from 1 to 2, 0.2 to 5, 0.5 to 10.
 * On a log scale they bunch up toward each power of ten, then open again.
 */
const MANTISSAS = [
  ...Array.from({ length: 10 }, (_, i) => 10 + i),
  ...Array.from({ length: 15 }, (_, i) => 20 + i * 2),
  ...Array.from({ length: 10 }, (_, i) => 50 + i * 5),
]

export function ticks(factor = 1): Tick[] {
  const low = MIN_AREA / factor
  const high = MAX_AREA / factor
  const result: Tick[] = []
  for (
    let d = Math.floor(Math.log10(low));
    d <= Math.floor(Math.log10(high));
    d++
  ) {
    for (const tenths of MANTISSAS) {
      // Integer maths first, so 1.1 × 10⁵ is exactly 110,000
      const value = d >= 1 ? tenths * 10 ** (d - 1) : (tenths * 10 ** d) / 10
      const area = value * factor
      if (area < MIN_AREA * (1 - EPSILON) || area > MAX_AREA * (1 + EPSILON))
        continue
      const kind =
        tenths === 10
          ? 'decade'
          : tenths === 20 || tenths === 50
            ? 'major'
            : tenths % 10 === 0
              ? 'mid'
              : 'minor'
      // Rounded: log10 can differ in the last digit between server and browser
      const x = Math.round(positionOf(area) * 100) / 100
      result.push({ x, value, kind })
    }
  }
  return result
}

const compact = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

/** "25K", "1M", "9.3" */
export function formatCompact(value: number) {
  return compact.format(value)
}

/** "100 to 25K", in the display unit */
export function formatRange(band: Band, factor = 1) {
  return `${formatCompact(band.min / factor)} to ${formatCompact(band.max / factor)}`
}

/** "6,028" */
export function formatArea(area: number, factor = 1) {
  return Math.round(area / factor).toLocaleString('en-US')
}

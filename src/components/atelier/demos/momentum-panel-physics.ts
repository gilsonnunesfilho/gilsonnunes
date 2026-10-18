/**
 * The maths behind a panel you can throw: where a flick would coast to,
 * which corner that lands nearest, and how hard the edges push back.
 * Positions are the panel's top-left offset inside the viewer, in pixels.
 */

export type Point = { x: number; y: number }

/** A pointer position at a moment, from `PointerEvent.timeStamp` */
export type Sample = Point & { t: number }

/** The viewer's size and how far the panel can travel before it overshoots */
export type Bounds = {
  width: number
  height: number
  maxX: number
  maxY: number
}

/** iOS scroll deceleration: velocity keeps 99.8% of itself every millisecond */
export const DECAY = 0.998
/** How stiff the edges feel; 0.55 is the constant UIScrollView uses */
const RESISTANCE = 0.55
/** Only the last stretch of a drag says where the finger was heading */
const VELOCITY_WINDOW = 80

/** Top left, top right, bottom left, bottom right: index = row × 2 + column */
export const CORNER_NAMES = [
  'Top left',
  'Top right',
  'Bottom left',
  'Bottom right',
] as const

/**
 * Where a value moving at `velocity` (px/ms) comes to rest under DECAY.
 * The geometric series of every frame's travel sums to v × d / (1 − d)
 */
export function project(position: number, velocity: number) {
  return position + (velocity * DECAY) / (1 - DECAY)
}

/** Pixels per millisecond over the last few samples, so a pause before letting go reads as still */
export function releaseVelocity(samples: Sample[]): Point {
  const last = samples.at(-1)
  if (!last) return { x: 0, y: 0 }
  const recent = samples.filter((s) => last.t - s.t <= VELOCITY_WINDOW)
  const first = recent[0]
  const dt = last.t - first.t
  if (dt <= 0) return { x: 0, y: 0 }
  return { x: (last.x - first.x) / dt, y: (last.y - first.y) / dt }
}

/** Resting spots for the panel, `inset` pixels in from each corner */
export function corners(bounds: Bounds, inset: number): Point[] {
  // A viewer too small for two columns stacks them on the same spot
  const right = Math.max(inset, bounds.maxX - inset)
  const bottom = Math.max(inset, bounds.maxY - inset)
  return [
    { x: inset, y: inset },
    { x: right, y: inset },
    { x: inset, y: bottom },
    { x: right, y: bottom },
  ]
}

export function nearestCorner(point: Point, spots: Point[]) {
  let best = 0
  let bestDistance = Infinity
  spots.forEach((spot, i) => {
    const distance = Math.hypot(spot.x - point.x, spot.y - point.y)
    if (distance < bestDistance) {
      best = i
      bestDistance = distance
    }
  })
  return best
}

/** The corner a throw lands in: nearest to where it would coast, not where it was let go */
export function landingCorner(release: Point, velocity: Point, spots: Point[]) {
  return nearestCorner(
    { x: project(release.x, velocity.x), y: project(release.y, velocity.y) },
    spots,
  )
}

/** One corner over in the arrow's direction; at an edge it stays put */
export function stepCorner(corner: number, key: string) {
  const column = corner % 2
  const row = Math.floor(corner / 2)
  switch (key) {
    case 'ArrowLeft':
      return row * 2
    case 'ArrowRight':
      return row * 2 + 1
    case 'ArrowUp':
      return column
    case 'ArrowDown':
      return 2 + column
    default:
      return corner
  }
}

/** How far a pull of `overshoot` pixels past an edge actually travels; never more than `dimension` */
export function rubberBandOffset(overshoot: number, dimension: number) {
  if (dimension <= 0) return 0
  return (1 - 1 / ((overshoot * RESISTANCE) / dimension + 1)) * dimension
}

/** Follows the finger inside [min, max] and resists more the further past it goes */
export function rubberBand(
  value: number,
  min: number,
  max: number,
  dimension: number,
) {
  if (value < min) return min - rubberBandOffset(min - value, dimension)
  if (value > max) return max + rubberBandOffset(value - max, dimension)
  return value
}

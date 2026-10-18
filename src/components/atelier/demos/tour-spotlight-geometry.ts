/**
 * Pure geometry for the tour spotlight: where the cutout goes, how round it
 * is, and which side of it the step card sits on. No DOM in here, so it can
 * be tested without a browser
 */

export type Rect = { x: number; y: number; width: number; height: number }
export type Side = 'top' | 'right' | 'bottom' | 'left'
/** What `getBoundingClientRect()` gives back, minus the fields we never read */
type ClientRect = { left: number; top: number; width: number; height: number }

/** Sides tried in order when a step has no preference, or its pick has no room */
const FALLBACK: Side[] = ['bottom', 'top', 'right', 'left']

/**
 * A target's box relative to its container. `offset` is any translation the
 * target is still travelling through (a drawer mid-slide), taken off so the
 * spotlight aims for where it will settle, not where it is this frame
 */
export function relativeRect(
  target: ClientRect,
  container: Pick<ClientRect, 'left' | 'top'>,
  offset = { x: 0, y: 0 },
): Rect {
  return {
    x: target.left - container.left - offset.x,
    y: target.top - container.top - offset.y,
    width: target.width,
    height: target.height,
  }
}

/** Grows a rect by `padding` on every side, then keeps it inside `bounds` */
export function padRect(rect: Rect, padding: number, bounds?: Rect): Rect {
  let left = rect.x - padding
  let top = rect.y - padding
  let right = rect.x + rect.width + padding
  let bottom = rect.y + rect.height + padding
  if (bounds) {
    left = Math.max(left, bounds.x)
    top = Math.max(top, bounds.y)
    right = Math.min(right, bounds.x + bounds.width)
    bottom = Math.min(bottom, bounds.y + bounds.height)
  }
  return {
    x: left,
    y: top,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  }
}

/** `getComputedStyle().borderTopLeftRadius` to pixels; `%` and junk read as 0 */
export function parseRadius(value: string) {
  if (!value.endsWith('px')) return 0
  const px = Number.parseFloat(value)
  return Number.isFinite(px) ? px : 0
}

/**
 * Concentric corners: the cutout's radius is the target's plus the padding
 * around it, so a pill stays a pill and a card keeps its curve. Capped at half
 * the short side, which is as round as a rect gets
 */
export function holeRadius(targetRadius: number, padding: number, hole: Rect) {
  const max = Math.min(hole.width, hole.height) / 2
  return Math.max(0, Math.min(targetRadius + padding, max))
}

/** Free space between the hole and each edge of the bounds */
export function roomAround(hole: Rect, bounds: Rect): Record<Side, number> {
  return {
    top: hole.y - bounds.y,
    right: bounds.x + bounds.width - (hole.x + hole.width),
    bottom: bounds.y + bounds.height - (hole.y + hole.height),
    left: hole.x - bounds.x,
  }
}

type Placement = { x: number; y: number; side: Side }

/**
 * Puts the card beside the hole on the first side where it fits whole,
 * starting with the step's preference. If no side fits, it takes the roomiest
 * one and overlaps the target rather than leave the frame. Either way it is
 * clamped `margin` inside the bounds
 */
export function placeCard({
  hole,
  card,
  bounds,
  prefer,
  gap = 12,
  margin = 12,
}: {
  hole: Rect
  card: { width: number; height: number }
  bounds: Rect
  prefer?: Side
  gap?: number
  margin?: number
}): Placement {
  const room = roomAround(hole, bounds)
  const need: Record<Side, number> = {
    top: card.height + gap + margin,
    bottom: card.height + gap + margin,
    left: card.width + gap + margin,
    right: card.width + gap + margin,
  }
  const order = prefer
    ? [prefer, ...FALLBACK.filter((side) => side !== prefer)]
    : FALLBACK
  const side =
    order.find((s) => room[s] >= need[s]) ??
    order.reduce((best, s) => (room[s] > room[best] ? s : best))

  const centerX = hole.x + hole.width / 2 - card.width / 2
  const centerY = hole.y + hole.height / 2 - card.height / 2
  const spot = {
    top: { x: centerX, y: hole.y - gap - card.height },
    bottom: { x: centerX, y: hole.y + hole.height + gap },
    left: { x: hole.x - gap - card.width, y: centerY },
    right: { x: hole.x + hole.width + gap, y: centerY },
  }[side]

  return {
    x: clamp(
      spot.x,
      bounds.x + margin,
      bounds.x + bounds.width - margin - card.width,
    ),
    y: clamp(
      spot.y,
      bounds.y + margin,
      bounds.y + bounds.height - margin - card.height,
    ),
    side,
  }
}

/** Like `Math.min(Math.max())`, but a card wider than the bounds pins to `min` */
function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max))
}

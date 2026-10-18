import { describe, expect, test } from 'vite-plus/test'
import {
  holeRadius,
  padRect,
  parseRadius,
  placeCard,
  relativeRect,
  roomAround,
} from './tour-spotlight-geometry'

const bounds = { x: 0, y: 0, width: 600, height: 400 }
const card = { width: 240, height: 120 }

describe('relativeRect', () => {
  test('measures from the container’s corner', () => {
    expect(
      relativeRect(
        { left: 130, top: 260, width: 80, height: 24 },
        { left: 100, top: 200 },
      ),
    ).toEqual({ x: 30, y: 60, width: 80, height: 24 })
  })

  test('takes off a translation still in flight', () => {
    // A drawer 90px short of open: aim for where it lands
    expect(
      relativeRect(
        { left: 490, top: 50, width: 100, height: 40 },
        { left: 0, top: 0 },
        { x: 90, y: 0 },
      ),
    ).toEqual({ x: 400, y: 50, width: 100, height: 40 })
  })
})

describe('padRect', () => {
  test('grows every side by the padding', () => {
    expect(padRect({ x: 50, y: 50, width: 100, height: 20 }, 6)).toEqual({
      x: 44,
      y: 44,
      width: 112,
      height: 32,
    })
  })

  test('stays inside the bounds', () => {
    expect(
      padRect({ x: 0, y: 380, width: 600, height: 20 }, 8, bounds),
    ).toEqual({ x: 0, y: 372, width: 600, height: 28 })
  })

  test('never goes negative', () => {
    expect(
      padRect({ x: 700, y: 0, width: 10, height: 10 }, 4, bounds).width,
    ).toBe(0)
  })
})

describe('parseRadius', () => {
  test('reads pixels', () => {
    expect(parseRadius('12px')).toBe(12)
    expect(parseRadius('9999px')).toBe(9999)
  })

  test('treats anything else as square', () => {
    expect(parseRadius('0')).toBe(0)
    expect(parseRadius('50%')).toBe(0)
    expect(parseRadius('')).toBe(0)
  })
})

describe('holeRadius', () => {
  const hole = { x: 0, y: 0, width: 120, height: 40 }

  test('adds the padding, so corners stay concentric', () => {
    expect(holeRadius(8, 6, hole)).toBe(14)
  })

  test('caps a pill at half its height', () => {
    expect(holeRadius(9999, 6, hole)).toBe(20)
  })

  test('a square target still gets soft corners', () => {
    expect(holeRadius(0, 6, hole)).toBe(6)
  })
})

describe('roomAround', () => {
  test('measures each side', () => {
    expect(
      roomAround({ x: 100, y: 50, width: 200, height: 100 }, bounds),
    ).toEqual({ top: 50, right: 300, bottom: 250, left: 100 })
  })
})

describe('placeCard', () => {
  test('goes below a target near the top, centered on it', () => {
    const hole = { x: 200, y: 20, width: 200, height: 40 }
    expect(placeCard({ hole, card, bounds })).toEqual({
      x: 180,
      y: 72,
      side: 'bottom',
    })
  })

  test('goes above when there is no room below', () => {
    const hole = { x: 200, y: 330, width: 200, height: 40 }
    expect(placeCard({ hole, card, bounds }).side).toBe('top')
  })

  test('honours the preferred side when it fits', () => {
    const hole = { x: 360, y: 100, width: 220, height: 80 }
    expect(placeCard({ hole, card, bounds, prefer: 'left' })).toEqual({
      x: 108,
      y: 80,
      side: 'left',
    })
  })

  test('falls back when the preferred side is too tight', () => {
    const hole = { x: 40, y: 100, width: 100, height: 40 }
    expect(placeCard({ hole, card, bounds, prefer: 'left' }).side).toBe(
      'bottom',
    )
  })

  test('takes the roomiest side and overlaps when nothing fits', () => {
    const hole = { x: 10, y: 60, width: 580, height: 300 }
    const placed = placeCard({ hole, card, bounds })
    expect(placed.side).toBe('top')
    // Clamped inside the frame, over the target
    expect(placed.y).toBe(12)
  })

  test('clamps to the frame edges', () => {
    const hole = { x: 0, y: 20, width: 40, height: 40 }
    expect(placeCard({ hole, card, bounds }).x).toBe(12)
  })

  test('a frame narrower than the card pins it to the left margin', () => {
    const narrow = { x: 0, y: 0, width: 200, height: 400 }
    const hole = { x: 50, y: 20, width: 100, height: 30 }
    expect(placeCard({ hole, card, bounds: narrow }).x).toBe(12)
  })
})

import { describe, expect, test } from 'vite-plus/test'
import {
  type Bounds,
  corners,
  DECAY,
  landingCorner,
  nearestCorner,
  project,
  releaseVelocity,
  rubberBand,
  rubberBandOffset,
  stepCorner,
} from './momentum-panel-physics'

/** A 700 × 448 viewer holding a 240 × 260 panel */
const bounds: Bounds = { width: 700, height: 448, maxX: 460, maxY: 188 }
const spots = corners(bounds, 12)
const centre = { x: bounds.maxX / 2, y: bounds.maxY / 2 }
const [TL, TR, BL, BR] = [0, 1, 2, 3]

describe('project', () => {
  test('a still release stays where it is', () => {
    expect(project(120, 0)).toBe(120)
  })

  test('coasts v × 0.998 / 0.002, so 1 px/ms travels 499 px', () => {
    expect(project(0, 1)).toBeCloseTo(DECAY / (1 - DECAY))
    expect(project(0, 1)).toBeCloseTo(499)
    expect(project(100, -0.5)).toBeCloseTo(100 - 249.5)
  })
})

describe('releaseVelocity', () => {
  test('reads a steady drag in px/ms', () => {
    const samples = [0, 16, 32, 48].map((t) => ({ t, x: t * 2, y: -t }))
    expect(releaseVelocity(samples)).toEqual({ x: 2, y: -1 })
  })

  test('ignores movement older than the last 80 ms', () => {
    const samples = [
      { t: 0, x: 0, y: 0 },
      { t: 10, x: 500, y: 0 },
      { t: 200, x: 500, y: 0 },
      { t: 216, x: 516, y: 0 },
    ]
    expect(releaseVelocity(samples).x).toBeCloseTo(1)
  })

  test('a finger that stopped before lifting has no velocity', () => {
    const samples = [
      { t: 0, x: 0, y: 0 },
      { t: 16, x: 40, y: 40 },
      { t: 300, x: 40, y: 40 },
    ]
    expect(releaseVelocity(samples)).toEqual({ x: 0, y: 0 })
  })

  test('one sample, or none, is still', () => {
    expect(releaseVelocity([])).toEqual({ x: 0, y: 0 })
    expect(releaseVelocity([{ t: 5, x: 3, y: 4 }])).toEqual({ x: 0, y: 0 })
  })
})

describe('corners', () => {
  test('sit inset from each edge, in reading order', () => {
    expect(spots).toEqual([
      { x: 12, y: 12 },
      { x: 448, y: 12 },
      { x: 12, y: 176 },
      { x: 448, y: 176 },
    ])
  })

  test('collapse onto one column when the viewer is too narrow', () => {
    const narrow = corners({ width: 200, height: 400, maxX: 8, maxY: 100 }, 12)
    expect(narrow[TL].x).toBe(12)
    expect(narrow[TR].x).toBe(12)
  })
})

describe('landing', () => {
  test('a slow drop goes to the nearest corner', () => {
    const still = { x: 0, y: 0 }
    expect(landingCorner({ x: 400, y: 150 }, still, spots)).toBe(BR)
    expect(landingCorner({ x: 40, y: 30 }, still, spots)).toBe(TL)
    expect(nearestCorner({ x: 300, y: 20 }, spots)).toBe(TR)
  })

  test('a flick from the centre reaches the corner it points at, even from a short drag', () => {
    const flicks = [
      { v: { x: -0.6, y: -0.4 }, corner: TL },
      { v: { x: 0.6, y: -0.4 }, corner: TR },
      { v: { x: -0.6, y: 0.4 }, corner: BL },
      { v: { x: 0.6, y: 0.4 }, corner: BR },
    ]
    for (const { v, corner } of flicks) {
      // The finger moved only 8 px before letting go
      const release = {
        x: centre.x + Math.sign(v.x) * 6,
        y: centre.y + 5 * Math.sign(v.y),
      }
      expect(landingCorner(release, v, spots)).toBe(corner)
    }
  })

  test('the projected point wins over the release point', () => {
    // Let go nearer the top right, but flicked toward the bottom left
    const release = { x: 300, y: 40 }
    expect(nearestCorner(release, spots)).toBe(TR)
    expect(landingCorner(release, { x: -0.5, y: 0.4 }, spots)).toBe(BL)
  })

  test('a sideways flick along the top edge crosses to the other top corner', () => {
    expect(landingCorner(spots[TL], { x: 0.5, y: 0 }, spots)).toBe(TR)
  })
})

describe('stepCorner', () => {
  test('moves one corner over and stops at the edges', () => {
    expect(stepCorner(TL, 'ArrowRight')).toBe(TR)
    expect(stepCorner(TL, 'ArrowDown')).toBe(BL)
    expect(stepCorner(BR, 'ArrowUp')).toBe(TR)
    expect(stepCorner(BR, 'ArrowLeft')).toBe(BL)
    expect(stepCorner(TL, 'ArrowLeft')).toBe(TL)
    expect(stepCorner(BR, 'ArrowDown')).toBe(BR)
    expect(stepCorner(TR, 'Enter')).toBe(TR)
  })
})

describe('rubberBand', () => {
  test('follows the finger inside the bounds', () => {
    expect(rubberBand(50, 0, 100, 400)).toBe(50)
    expect(rubberBand(0, 0, 100, 400)).toBe(0)
    expect(rubberBand(100, 0, 100, 400)).toBe(100)
  })

  test('matches (1 − 1 / (o × 0.55 / d + 1)) × d', () => {
    const o = 120
    const d = 400
    expect(rubberBandOffset(o, d)).toBeCloseTo(
      (1 - 1 / ((o * 0.55) / d + 1)) * d,
    )
    expect(rubberBand(100 + o, 0, 100, d)).toBeCloseTo(
      100 + rubberBandOffset(o, d),
    )
    expect(rubberBand(-o, 0, 100, d)).toBeCloseTo(-rubberBandOffset(o, d))
  })

  test('resists more the further it is pulled, and never passes one dimension', () => {
    const d = 400
    const overshoots = [10, 50, 200, 1000, 100000]
    const pulls = overshoots.map((o) => rubberBandOffset(o, d))
    for (let i = 1; i < pulls.length; i++) {
      expect(pulls[i]).toBeGreaterThan(pulls[i - 1])
      // Each extra pixel of pull moves the panel less than a pixel
      expect(pulls[i] - pulls[i - 1]).toBeLessThan(
        overshoots[i] - overshoots[i - 1],
      )
    }
    expect(pulls.at(-1)).toBeLessThan(d)
    // Right at the edge it moves at 0.55 of the finger, so there is no jolt
    expect(rubberBandOffset(0.01, d) / 0.01).toBeCloseTo(0.55, 2)
  })

  test('a zero-size viewer does not divide by zero', () => {
    expect(rubberBandOffset(40, 0)).toBe(0)
  })
})

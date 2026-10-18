import { describe, expect, test } from 'vite-plus/test'
import {
  buildCloud,
  DISCIPLINES,
  easeInOutCubic,
  MAX_DELAY,
  mulberry32,
  parsePath,
  pointProgress,
  samplePath,
  SHADES,
  splitSubpaths,
} from './scan-to-plan-cloud'

const PLAN = {
  walls: 'M2 2H118V78H2ZM60 2V40',
  ducts: 'M8 40H56',
  piping: 'M6 52V74H24',
}

describe('mulberry32', () => {
  test('repeats for the same seed', () => {
    const a = mulberry32(42)
    const b = mulberry32(42)
    for (let i = 0; i < 100; i++) expect(a()).toBe(b())
  })

  test('differs between seeds', () => {
    expect(mulberry32(1)()).not.toBe(mulberry32(2)())
  })

  test('stays in [0, 1)', () => {
    const rand = mulberry32(7)
    for (let i = 0; i < 10_000; i++) {
      const value = rand()
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })
})

describe('parsePath', () => {
  test('reads moves, horizontal and vertical lines', () => {
    const segments = parsePath('M0 0H10V5')
    expect(segments.map((s) => s.length)).toEqual([10, 5])
    expect(segments[1].to).toEqual({ x: 10, y: 5 })
  })

  test('closes a subpath back to its move', () => {
    const segments = parsePath('M0 0H10V10H0Z')
    expect(segments).toHaveLength(4)
    expect(segments.at(-1)?.to).toEqual({ x: 0, y: 0 })
  })

  test('reads diagonal lines and several subpaths', () => {
    const segments = parsePath('M104 7L114 24M114 7L104 24')
    expect(segments).toHaveLength(2)
    expect(segments[0].length).toBeCloseTo(Math.hypot(10, 17))
    expect(segments[1].from).toEqual({ x: 114, y: 7 })
  })

  test('rejects commands the plans do not use', () => {
    expect(() => parsePath('M0 0C1 1 2 2 3 3')).toThrow()
  })
})

describe('splitSubpaths', () => {
  test('one path per move', () => {
    expect(splitSubpaths('M0 0H4M2 2V8 M1 1L3 3')).toEqual([
      'M0 0H4',
      'M2 2V8',
      'M1 1L3 3',
    ])
  })
})

describe('samplePath', () => {
  test('puts every point on a segment', () => {
    const segments = parsePath('M0 0H10V10')
    const points = samplePath(segments, 200, mulberry32(3))
    expect(points).toHaveLength(200)
    for (const { x, y } of points) {
      const onTop = y === 0 && x >= 0 && x <= 10
      const onSide = x === 10 && y >= 0 && y <= 10
      expect(onTop || onSide).toBe(true)
    }
  })

  test('spreads points by length', () => {
    const segments = parsePath('M0 0H30V10')
    const points = samplePath(segments, 400, mulberry32(5))
    const onTop = points.filter((p) => p.y === 0 && p.x < 30).length
    // The top run is three quarters of the length
    expect(onTop / points.length).toBeCloseTo(0.75, 1)
  })

  test('returns nothing for an empty path', () => {
    expect(samplePath([], 10, mulberry32(1))).toEqual([])
  })
})

describe('buildCloud', () => {
  test('is deterministic for a seed', () => {
    const a = buildCloud([PLAN], 11)
    const b = buildCloud([PLAN], 11)
    expect(a.count).toBe(b.count)
    expect(Array.from(a.scan)).toEqual(Array.from(b.scan))
    expect(Array.from(a.settleDelay)).toEqual(Array.from(b.settleDelay))
  })

  test('labels points by level, discipline and shade', () => {
    const cloud = buildCloud([PLAN, PLAN], 11)
    const levels = new Set(cloud.level)
    expect([...levels].toSorted((a, b) => a - b)).toEqual([0, 1])
    const disciplines = new Set(cloud.discipline)
    expect(disciplines.size).toBe(DISCIPLINES.length)
    for (const shade of cloud.shade) expect(shade).toBeLessThan(SHADES)
  })

  test('settles element points close to their path', () => {
    const cloud = buildCloud(
      [{ walls: 'M10 10H110', ducts: '', piping: '' }],
      9,
    )
    for (let i = 0; i < cloud.count; i++) {
      if (DISCIPLINES[cloud.discipline[i]] === 'clutter') continue
      expect(Math.abs(cloud.settled[i * 2 + 1] - 10)).toBeLessThan(2)
    }
  })

  test('keeps every delay inside the stage', () => {
    const cloud = buildCloud([PLAN], 4)
    for (let i = 0; i < cloud.count; i++) {
      expect(cloud.splitDelay[i]).toBeLessThanOrEqual(MAX_DELAY)
      expect(cloud.settleDelay[i]).toBeGreaterThanOrEqual(0)
      expect(cloud.settleDelay[i]).toBeLessThanOrEqual(MAX_DELAY)
    }
  })
})

describe('pointProgress', () => {
  test('waits for its delay, then lands by the end of the stage', () => {
    for (const delay of [0, 0.2, MAX_DELAY]) {
      expect(pointProgress(0, delay)).toBe(0)
      expect(pointProgress(delay, delay)).toBe(0)
      expect(pointProgress(1, delay)).toBe(1)
    }
  })

  test('later points trail earlier ones', () => {
    expect(pointProgress(0.5, 0.1)).toBeGreaterThan(pointProgress(0.5, 0.4))
  })
})

describe('easeInOutCubic', () => {
  test('starts at 0, ends at 1, crosses the middle', () => {
    expect(easeInOutCubic(0)).toBe(0)
    expect(easeInOutCubic(1)).toBe(1)
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5)
  })

  test('never goes backwards', () => {
    let last = 0
    for (let x = 0; x <= 1; x += 0.01) {
      const y = easeInOutCubic(x)
      expect(y).toBeGreaterThanOrEqual(last)
      last = y
    }
  })
})

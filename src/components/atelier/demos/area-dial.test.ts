import { describe, expect, test } from 'vite-plus/test'
import {
  DECADE,
  DETENT_WINDOW,
  MAX_AREA,
  MIN_AREA,
  SQM,
  areaAt,
  attract,
  bandOf,
  bandStep,
  detentsBelow,
  follow,
  formatRange,
  isBlocked,
  landing,
  positionOf,
  project,
  readout,
  release,
  roundArea,
  rubberband,
  settle,
  stepArea,
  ticks,
  unfollow,
  unrubberband,
  BANDS,
} from './area-dial-math'

const CAP = 100_000

describe('log mapping', () => {
  test('one decade per DECADE pixels, from 100 to 10M', () => {
    expect(positionOf(MIN_AREA)).toBe(0)
    expect(positionOf(1_000)).toBeCloseTo(DECADE)
    expect(positionOf(MAX_AREA)).toBeCloseTo(5 * DECADE)
  })

  test('areaAt inverts positionOf', () => {
    for (const area of [100, 6_028, 25_000, 734_500, 10_000_000])
      expect(areaAt(positionOf(area))).toBeCloseTo(area, 6)
  })
})

describe('adaptive rounding', () => {
  test('per decade: 10, 100, 500, 5,000, 50,000', () => {
    expect(roundArea(437)).toBe(440)
    expect(roundArea(6_028)).toBe(6_000)
    expect(roundArea(26_260)).toBe(26_500)
    expect(roundArea(734_500)).toBe(735_000)
    expect(roundArea(2_420_000)).toBe(2_400_000)
  })

  test('rounds in the display unit', () => {
    expect(Math.round(roundArea(26_000, SQM) / SQM)).toBe(2_400)
  })

  test('arrows step one unit and land on the grid', () => {
    expect(stepArea(6_028, 1)).toBe(6_100)
    expect(stepArea(6_028, -1)).toBe(6_000)
    expect(stepArea(990, 1)).toBe(1_000)
    expect(stepArea(1_000, 1)).toBe(1_100)
    expect(stepArea(1_000, -1)).toBe(990)
    expect(stepArea(100, -1)).toBe(MIN_AREA)
  })

  test('arrows stop at the ceiling', () => {
    expect(stepArea(99_500, 1, CAP)).toBe(CAP)
    expect(stepArea(CAP, 1, CAP)).toBe(CAP)
  })

  test('arrows in m² step whole m² units', () => {
    const up = stepArea(2_500 * SQM, 1, MAX_AREA, SQM)
    expect(Math.round(up / SQM)).toBe(2_600)
    const down = stepArea(2_500 * SQM, -1, MAX_AREA, SQM)
    expect(Math.round(down / SQM)).toBe(2_400)
  })

  test('page keys jump between band boundaries', () => {
    expect(bandStep(6_028, 1)).toBe(25_000)
    expect(bandStep(25_000, 1)).toBe(100_000)
    expect(bandStep(25_000, -1)).toBe(100)
    expect(bandStep(40_000, 1, CAP)).toBe(CAP)
    expect(bandStep(CAP, 1, CAP)).toBe(CAP)
  })
})

describe('bands', () => {
  test('band ranges', () => {
    expect(bandOf(5_000).label).toBe('Small')
    expect(bandOf(25_000).label).toBe('Medium')
    expect(bandOf(500_000).label).toBe('Large')
    expect(bandOf(5_000_000).label).toBe('X-Large')
    expect(bandOf(MAX_AREA).label).toBe('X-Large')
  })

  test('at a 100K ceiling the value still reads Medium', () => {
    expect(bandOf(CAP, CAP).label).toBe('Medium')
    expect(BANDS.filter((b) => isBlocked(b, CAP)).map((b) => b.label)).toEqual([
      'Large',
      'X-Large',
    ])
  })

  test('range labels follow the unit', () => {
    expect(formatRange(BANDS[0])).toBe('100 to 25K')
    expect(formatRange(BANDS[0], SQM)).toBe('9.3 to 2.3K')
  })
})

describe('detents', () => {
  const detents = detentsBelow()

  test('only boundaries under the ceiling', () => {
    expect(detentsBelow(CAP)).toEqual([positionOf(25_000)])
  })

  test('sticky near a boundary, continuous at the window edge', () => {
    const d = positionOf(25_000)
    expect(attract(d + 1, detents)).toBeCloseTo(d + 1 / DETENT_WINDOW)
    expect(attract(d + DETENT_WINDOW - 1e-9, detents)).toBeCloseTo(
      d + DETENT_WINDOW,
    )
    expect(attract(d + 40, detents)).toBe(d + 40)
  })

  test('release inverts attract', () => {
    const d = positionOf(1_000_000)
    for (const offset of [-11, -4, 0.5, 7])
      expect(release(attract(d + offset, detents), detents)).toBeCloseTo(
        d + offset,
      )
  })

  test('landing near a boundary settles exactly on it', () => {
    const d = positionOf(100_000)
    expect(settle(d - 8)).toBe(d)
    expect(areaAt(settle(d + 5))).toBeCloseTo(100_000)
  })
})

describe('rubber-banding', () => {
  test('resists more the further you pull, never past the size', () => {
    expect(rubberband(0, 300)).toBe(0)
    expect(rubberband(100, 300)).toBeLessThan(100)
    expect(rubberband(10_000, 300)).toBeLessThan(300)
  })

  test('unrubberband inverts it', () => {
    expect(unrubberband(rubberband(140, 320), 320)).toBeCloseTo(140)
  })

  test('follow and unfollow round-trip across the wall', () => {
    const end = positionOf(CAP)
    const detents = detentsBelow(CAP)
    for (const raw of [-60, 30, positionOf(25_000) + 3, end + 90]) {
      const x = follow(raw, end, 320, detents)
      expect(unfollow(x, end, 320, detents)).toBeCloseTo(raw)
    }
    expect(follow(end + 90, end, 320, detents)).toBeLessThan(end + 90)
  })
})

describe('momentum', () => {
  test('projects with release velocity', () => {
    expect(project(100, 0)).toBe(100)
    expect(project(100, 1_000)).toBeGreaterThan(300)
    expect(project(100, -1_000)).toBeLessThan(-100)
  })

  test('a flick lands on a round value', () => {
    const x = landing(project(positionOf(2_000), 900))
    const area = areaAt(x)
    expect(roundArea(area)).toBeCloseTo(area, 6)
  })

  test('a flick past the ceiling runs into the wall', () => {
    const end = positionOf(CAP)
    expect(landing(end + 200, CAP)).toBe(end + 200)
    expect(settle(end + 200, CAP)).toBeCloseTo(end)
  })

  test('readout clamps a rubber-banded dial', () => {
    expect(readout(positionOf(CAP) + 50, CAP)).toBe(CAP)
    expect(readout(-30)).toBe(MIN_AREA)
  })
})

describe('ticks', () => {
  test('a long tick at every power of ten', () => {
    const decades = ticks()
      .filter((t) => t.kind === 'decade')
      .map((t) => t.value)
    expect(decades).toEqual([
      100, 1_000, 10_000, 100_000, 1_000_000, 10_000_000,
    ])
  })

  test('denser toward each power of ten', () => {
    const xs = ticks()
      .filter((t) => t.value >= 100 && t.value < 1_000)
      .map((t) => t.x)
    const gaps = xs.slice(1).map((x, i) => x - xs[i])
    expect(gaps[0]).toBeGreaterThan(gaps[8])
  })

  test('m² ticks stay inside the ruler', () => {
    for (const t of ticks(SQM)) {
      expect(t.x).toBeGreaterThanOrEqual(-1e-6)
      expect(t.x).toBeLessThanOrEqual(5 * DECADE + 1e-6)
    }
  })
})

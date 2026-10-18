import { describe, expect, test } from 'vite-plus/test'
import {
  cell,
  meterGlyphs,
  meterSteps,
  rateTone,
  SPINNER_FRAMES,
} from './braille-meter-cells'

describe('cell', () => {
  test('raises dots column-wise: left top to bottom, then right', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8].map(cell).join('')).toBe('⠀⠁⠃⠇⡇⡏⡟⡿⣿')
  })

  test('clamps past eight dots', () => {
    expect(cell(12)).toBe('⣿')
  })

  test('stays inside the braille block', () => {
    for (let i = 0; i <= 8; i++) {
      const code = cell(i).codePointAt(0)!
      expect(code).toBeGreaterThanOrEqual(0x2800)
      expect(code).toBeLessThanOrEqual(0x28ff)
    }
  })
})

describe('meterGlyphs', () => {
  test('fills cells left to right', () => {
    expect(meterGlyphs(0, 3)).toBe('⠀⠀⠀')
    expect(meterGlyphs(4, 3)).toBe('⡇⠀⠀')
    expect(meterGlyphs(8, 3)).toBe('⣿⠀⠀')
    expect(meterGlyphs(11, 3)).toBe('⣿⠇⠀')
    expect(meterGlyphs(24, 3)).toBe('⣿⣿⣿')
  })

  test('always renders every cell', () => {
    for (let s = 0; s <= 80; s++) expect(meterGlyphs(s, 10)).toHaveLength(10)
  })
})

describe('meterSteps', () => {
  test('ten cells give 80 steps', () => {
    expect(meterSteps(0, 10)).toBe(0)
    expect(meterSteps(0.5, 10)).toBe(40)
    expect(meterSteps(0.42, 10)).toBe(33)
    expect(meterSteps(1, 10)).toBe(80)
  })

  test('every exact step round-trips', () => {
    for (let s = 0; s <= 80; s++) expect(meterSteps(s / 80, 10)).toBe(s)
  })

  test('any progress shows, and only done is full', () => {
    expect(meterSteps(0.001, 10)).toBe(1)
    expect(meterSteps(0.999, 10)).toBe(79)
  })

  test('clamps out-of-range values', () => {
    expect(meterSteps(-1, 10)).toBe(0)
    expect(meterSteps(2, 10)).toBe(80)
  })
})

describe('rateTone', () => {
  test('amber under 75%, red under 50%', () => {
    expect(rateTone(0.92)).toBe('primary')
    expect(rateTone(0.75)).toBe('primary')
    expect(rateTone(0.74)).toBe('warning')
    expect(rateTone(0.5)).toBe('warning')
    expect(rateTone(0.49)).toBe('critical')
  })
})

test('spinner frames are single braille cells', () => {
  for (const frame of SPINNER_FRAMES) expect(frame).toHaveLength(1)
})

/** U+2800, the empty braille cell; every pattern is this plus a dot mask */
const BLANK = 0x2800

/**
 * Dot bits in fill order, column-wise like IPX's `fill` loader: the left
 * column top to bottom (dots 1, 2, 3, 7), then the right one (4, 5, 6, 8)
 */
const FILL_ORDER = [0x01, 0x02, 0x04, 0x40, 0x08, 0x10, 0x20, 0x80]

export const DOTS_PER_CELL = FILL_ORDER.length

/** The classic braille spinner: one dot missing, walking round the cell */
export const SPINNER_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏']

/** One cell with its first `dots` dots raised, 0–8 */
export function cell(dots: number) {
  let mask = 0
  for (let i = 0; i < Math.min(dots, DOTS_PER_CELL); i++) mask |= FILL_ORDER[i]
  return String.fromCodePoint(BLANK + mask)
}

/**
 * Dots raised for a value 0–1. Floors, so a full row only ever means done,
 * but any progress at all raises the first dot.
 */
export function meterSteps(value: number, cells: number) {
  const total = cells * DOTS_PER_CELL
  const v = Math.min(Math.max(value, 0), 1)
  if (v === 0 || v === 1) return v * total
  // The epsilon keeps 33 / 80 from flooring to 32 on float error
  return Math.min(Math.max(Math.floor(v * total + 1e-9), 1), total - 1)
}

/** A row of `cells` cells with `steps` dots raised, filling left to right */
export function meterGlyphs(steps: number, cells: number) {
  let text = ''
  for (let i = 0; i < cells; i++)
    text += cell(
      Math.min(Math.max(steps - i * DOTS_PER_CELL, 0), DOTS_PER_CELL),
    )
  return text
}

export type MeterTone = 'primary' | 'warning' | 'critical'

/** Meter Bar's rule for a "high is good" rate: amber under 75%, red under 50% */
export function rateTone(value: number): MeterTone {
  if (value < 0.5) return 'critical'
  if (value < 0.75) return 'warning'
  return 'primary'
}

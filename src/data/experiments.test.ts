import { describe, expect, test } from 'vite-plus/test'
import { experiments, liveExperiments } from './experiments'

describe('liveExperiments', () => {
  test('keeps only live experiments, in their original order', () => {
    expect(liveExperiments).toEqual(
      experiments.filter((e) => e.status === 'live'),
    )
  })

  test('hides the in-progress placeholders', () => {
    const slugs = liveExperiments.map((e) => e.slug)
    expect(slugs).not.toContain('ios-menu')
    expect(slugs).not.toContain('layout-components')
  })
})

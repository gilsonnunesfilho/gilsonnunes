import { describe, expect, test } from 'vite-plus/test'
import { experiments, liveExperiments } from './experiments'

describe('liveExperiments', () => {
  test('keeps only live experiments, in their original order', () => {
    expect(liveExperiments).toEqual(
      experiments.filter((e) => e.status === 'live'),
    )
  })

  test('hides ESC 25 Years and Fluted Glass for now', () => {
    const slugs = liveExperiments.map((e) => e.slug)
    expect(slugs).not.toContain('esc-25-years')
    expect(slugs).not.toContain('fluted-glass')
  })
})

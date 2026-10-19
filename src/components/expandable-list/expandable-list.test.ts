import { describe, it, expect } from 'vite-plus/test'
import {
  expandableReducer as reduce,
  initialExpandableState,
  selectors,
  cardGeometry,
  springSamples,
  settleSamples,
  resolveSheet,
  shouldDismiss,
  type ExpandableEvent,
  type ExpandableState,
} from './expandable-list'

const rect = { x: 10, y: 20, width: 100, height: 150 }
const run = (
  events: ExpandableEvent[],
  start: ExpandableState = initialExpandableState(5),
) => events.reduce(reduce, start)
const opened = (index = 0, count = 5) =>
  run(
    [{ type: 'OPEN', index, rect }, { type: 'ANIMATION_END' }],
    initialExpandableState(count),
  )

describe('expandableReducer', () => {
  it('starts idle', () => {
    expect(initialExpandableState(3)).toEqual({
      status: 'idle',
      activeIndex: null,
      rect: null,
      count: 3,
    })
  })

  it('opens through the opening state and keeps the origin rect for the morph', () => {
    const s = run([{ type: 'OPEN', index: 2, rect }])
    expect(s).toEqual({ status: 'opening', activeIndex: 2, rect, count: 5 })
    expect(reduce(s, { type: 'ANIMATION_END' })).toEqual({
      status: 'open',
      activeIndex: 2,
      rect: null,
      count: 5,
      peek: null,
      sheet: 'card',
      dragging: null,
    })
  })

  it('ignores OPEN for an index that does not exist', () => {
    const start = initialExpandableState(2)
    expect(reduce(start, { type: 'OPEN', index: 7, rect })).toBe(start)
  })

  it('navigates and clamps at both ends, returning the same object when nothing changes', () => {
    const s = opened(0)
    expect(reduce(s, { type: 'PREV' })).toBe(s)
    expect(reduce(s, { type: 'NEXT' }).activeIndex).toBe(1)
    const last = opened(4)
    expect(reduce(last, { type: 'NEXT' })).toBe(last)
    expect(reduce(s, { type: 'SELECT', index: 99 }).activeIndex).toBe(4)
  })

  it('closes from whichever item is active', () => {
    const s = run(
      [{ type: 'NEXT' }, { type: 'NEXT' }, { type: 'CLOSE', rect: null }],
      opened(0),
    )
    expect(s).toEqual({
      status: 'closing',
      activeIndex: 2,
      rect: null,
      count: 5,
    })
    expect(reduce(s, { type: 'ANIMATION_END' })).toEqual(
      initialExpandableState(5),
    )
  })

  it('guards transitions while animating', () => {
    const opening = run([{ type: 'OPEN', index: 1, rect }])
    for (const e of [
      { type: 'CLOSE', rect: null },
      { type: 'NEXT' },
      { type: 'OPEN', index: 3, rect },
    ] as ExpandableEvent[]) {
      expect(reduce(opening, e)).toBe(opening)
    }
    const closing = reduce(opened(1), { type: 'CLOSE', rect })
    expect(reduce(closing, { type: 'OPEN', index: 0, rect })).toBe(closing)
  })

  it('re-clamps the active index when items are removed, and resets when the list empties', () => {
    const s = reduce(opened(4), { type: 'SET_COUNT', count: 3 })
    expect(s.activeIndex).toBe(2)
    expect(reduce(s, { type: 'SET_COUNT', count: 0 })).toEqual(
      initialExpandableState(0),
    )
  })

  it('peeks only at neighbours that exist', () => {
    const first = opened(0)
    expect(reduce(first, { type: 'PEEK', side: 'prev' })).toBe(first)
    const peeking = reduce(first, { type: 'PEEK', side: 'next' })
    expect(peeking.status === 'open' && peeking.peek).toBe('next')
    expect(reduce(peeking, { type: 'PEEK_END' })).toEqual(first)
  })

  it('drops the peek when paging reaches the end', () => {
    const s = run([{ type: 'PEEK', side: 'next' }, { type: 'NEXT' }], opened(3))
    expect(s.activeIndex).toBe(4)
    expect(s.status === 'open' && s.peek).toBe(null)
  })

  it('keeps the peek while there is still a neighbour, so hovering a chevron and clicking keeps the hint', () => {
    const s = run([{ type: 'PEEK', side: 'next' }, { type: 'NEXT' }], opened(0))
    expect(s.status === 'open' && s.peek).toBe('next')
  })

  it('only settles in card or full: a resize drag must resolve to one of them', () => {
    const dragging = reduce(opened(1), {
      type: 'DRAG_START',
      gesture: 'resize',
    })
    expect(dragging.status === 'open' && dragging.dragging).toBe('resize')
    const full = reduce(dragging, { type: 'DRAG_END', sheet: 'full' })
    expect(full.status === 'open' && [full.sheet, full.dragging].join()).toBe(
      'full,',
    )
    const back = run(
      [
        { type: 'DRAG_START', gesture: 'resize' },
        { type: 'DRAG_END', sheet: 'card' },
      ],
      full,
    )
    expect(back.status === 'open' && back.sheet).toBe('card')
  })

  it('does not page or peek while full screen or mid-drag', () => {
    const full = reduce(opened(1), { type: 'EXPAND' })
    const dragging = reduce(opened(1), {
      type: 'DRAG_START',
      gesture: 'dismiss',
    })
    for (const s of [full, dragging]) {
      for (const e of [
        { type: 'NEXT' },
        { type: 'PREV' },
        { type: 'SELECT', index: 3 },
        { type: 'PEEK', side: 'next' },
      ] as ExpandableEvent[]) {
        expect(reduce(s, e)).toBe(s)
      }
    }
    expect(
      reduce(reduce(full, { type: 'COLLAPSE' }), { type: 'NEXT' }).activeIndex,
    ).toBe(2)
  })

  it('dismisses only a card, never a full panel', () => {
    const full = reduce(opened(1), { type: 'EXPAND' })
    expect(reduce(full, { type: 'DRAG_START', gesture: 'dismiss' })).toBe(full)
    const dismissing = reduce(opened(1), {
      type: 'DRAG_START',
      gesture: 'dismiss',
    })
    expect(reduce(dismissing, { type: 'CLOSE', rect })).toEqual({
      status: 'closing',
      activeIndex: 1,
      rect,
      count: 5,
    })
    // A dismiss that falls short springs back without changing size.
    const back = reduce(dismissing, { type: 'DRAG_END', sheet: 'full' })
    expect(back.status === 'open' && [back.sheet, back.dragging].join()).toBe(
      'card,',
    )
  })

  it('ignores EXPAND / COLLAPSE while a finger is down', () => {
    const dragging = reduce(opened(1), {
      type: 'DRAG_START',
      gesture: 'resize',
    })
    expect(reduce(dragging, { type: 'EXPAND' })).toBe(dragging)
  })

  it('exposes selectors for the view', () => {
    const s = opened(0)
    expect(selectors.isLifted(s, 0)).toBe(true)
    expect(selectors.canGoPrev(s)).toBe(false)
    expect(selectors.canGoNext(s)).toBe(true)
    expect(selectors.canGoNext(reduce(s, { type: 'EXPAND' }))).toBe(false)
    expect(selectors.position(s, 1)).toBe('next')
    expect(selectors.position(s, 3)).toBe('after')
  })

  it('brings the list copy back at once when a close has nothing to land on', () => {
    const s = opened(0)
    expect(selectors.leavesGap(s, 0)).toBe(true)
    expect(selectors.leavesGap(reduce(s, { type: 'CLOSE', rect }), 0)).toBe(
      true,
    )
    const dropped = reduce(s, { type: 'CLOSE', rect: null })
    expect(selectors.isLifted(dropped, 0)).toBe(true)
    expect(selectors.leavesGap(dropped, 0)).toBe(false)
  })
})

describe('motion helpers', () => {
  const m = { top: 48, inset: 30, radius: 32 }

  it('rises first while widening only halfway, then widens and squares off', () => {
    expect(cardGeometry(0, m)).toEqual({ y: 48, inset: 30, radius: 32 })
    const atTop = cardGeometry(0.6, m)
    expect([atTop.y, atTop.inset, atTop.radius]).toEqual([0, 15, 32])
    expect(cardGeometry(1, m)).toEqual({ y: 0, inset: 0, radius: 0 })
  })

  it('springs land exactly on target with only a hair of overshoot, fast', () => {
    const s = springSamples(0, 1, 0)
    expect(s[s.length - 1]).toBe(1)
    expect(Math.max(...s) < 1.03).toBe(true)
    expect(s.length < 36).toBe(true) // well under 0.6s at 60fps
  })

  it('committing to a new size winds up first (anticipation), then lands exactly', () => {
    const s = settleSamples(0.35, 1, 0, 0.06)
    expect(Math.min(...s) < 0.35).toBe(true)
    expect(s[s.length - 1]).toBe(1)
    expect(settleSamples(0.35, 1, 0, 0)[0] > 0.35).toBe(true)
  })

  it('commits past the threshold or on a flick, snaps back otherwise', () => {
    expect(resolveSheet('card', 0.2, 0)).toBe('card')
    expect(resolveSheet('card', 0.4, 0)).toBe('full')
    expect(resolveSheet('card', 0.1, 3)).toBe('full')
    expect(resolveSheet('full', 0.8, 0)).toBe('full')
    expect(resolveSheet('full', 0.9, -3)).toBe('card')
  })

  it('dismisses on distance or a quick flick, not on a slow short drag', () => {
    expect(shouldDismiss(60, 1500, 800)).toBe(false)
    expect(shouldDismiss(60, 200, 800)).toBe(true)
    expect(shouldDismiss(200, 2000, 800)).toBe(true)
  })
})

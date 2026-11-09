'use client'
'use no memo'

/*
 * Opted out of the React Compiler on purpose: this primitive drives its animations through
 * refs and direct DOM writes (WAAPI, clip-path, scrollTop) outside React's render cycle, the
 * same way Radix or Motion do internally. Consumers of it are still compiled normally.
 */
/* eslint-disable react-hooks-js/refs, react-hooks-js/immutability, react-hooks-js/use-memo, react-hooks-js/exhaustive-deps */

/**
 * ExpandableList — a headless, layout-agnostic "tap to expand into a pager" primitive,
 * inspired by the Apple Books store sheet. API shape follows Radix / Base UI conventions:
 * compound parts, `asChild`, `data-state` / `data-status` attributes for styling.
 *
 *   <ExpandableList.Root count={items.length}>
 *     <AnyLayout>
 *       {items.map((it, i) => (
 *         <ExpandableList.Trigger index={i}>
 *           <ExpandableList.Shared name="cover"><img … /></ExpandableList.Shared>
 *           {it.title}
 *         </ExpandableList.Trigger>
 *       ))}
 *     </AnyLayout>
 *     <ExpandableList.Portal>
 *       <ExpandableList.Backdrop />
 *       <ExpandableList.Viewport grow={isMobile ? 160 : 0}>
 *         {items.map((it, i) => (
 *           <ExpandableList.Panel index={i}>
 *             <ExpandableList.Reveal><ExpandableList.Close>×</ExpandableList.Close></ExpandableList.Reveal>
 *             <ExpandableList.Shared name="cover"><img … /></ExpandableList.Shared>
 *             …
 *           </ExpandableList.Panel>
 *         ))}
 *       </ExpandableList.Viewport>
 *       <ExpandableList.Prev /> <ExpandableList.Next />
 *     </ExpandableList.Portal>
 *   </ExpandableList.Root>
 *
 * Opening is four tracks: the card's own clip grows from the trigger's first Shared element,
 * each Shared element flies to its twin in the panel, Content fades in late, and Reveal'd
 * chrome arrives last. Closing plays it back, chrome leaving first.
 *
 * Lists nest: a Root rendered inside a Panel opens its own layer on top of the current one.
 * The layer underneath recedes (`data-stack="behind"`) and anything deeper hides
 * (`data-stack="hidden"`), so at most two cards show at once. Keys only reach the top layer.
 * A hidden layer skips rendering altogether once two layers above it have finished opening.
 *
 * All behaviour lives in `expandableReducer`, a pure function you can unit test without a DOM.
 * The components only translate DOM events into machine events and machine states into DOM.
 */
import * as React from 'react'
import { createPortal } from 'react-dom'

/** Default durations in ms; Root's duration prop can override them. */
const DEFAULT_OPEN_DURATION_MS = 380
const DEFAULT_CLOSE_DURATION_MS = 400
/** Opening easing for shared elements; the card and closing keep their own curves. */
const EASE_SHARED = 'cubic-bezier(0.36, 1.16, 0.37, 1.05)'

/* ────────────────────────────── State machine (pure) ────────────────────────────── */

export type Rect = { x: number; y: number; width: number; height: number }
export type Side = 'prev' | 'next'
/** The two resting sizes of the active panel. */
export type Sheet = 'card' | 'full'
/** What a vertical drag on the active panel is doing. */
export type Gesture = 'resize' | 'dismiss'

export type ExpandableState =
  | { status: 'idle'; activeIndex: null; rect: null; count: number }
  | { status: 'opening'; activeIndex: number; rect: Rect | null; count: number }
  | {
      status: 'open'
      activeIndex: number
      rect: null
      count: number
      /** Which neighbour is peeking in (desktop hover on a chevron). */
      peek: Side | null
      /** Resting size. Only ever "card" or "full": the in-between exists only under a finger. */
      sheet: Sheet
      /** A vertical drag in progress, or null. */
      dragging: Gesture | null
    }
  | { status: 'closing'; activeIndex: number; rect: Rect | null; count: number }

export type ExpandableStatus = ExpandableState['status']

export type ExpandableEvent =
  /** Expand item `index`. `rect` is where the card grows from (null = fade in). */
  | { type: 'OPEN'; index: number; rect: Rect | null }
  /** Collapse. `rect` is where the card shrinks back to (null = fade out). Allowed mid-drag: that's a dismiss. */
  | { type: 'CLOSE'; rect: Rect | null }
  /** The enter/exit choreography finished (or was skipped). */
  | { type: 'ANIMATION_END' }
  | { type: 'NEXT' }
  | { type: 'PREV' }
  /** Make `index` the active panel: a swipe settled or a peeking neighbour was tapped. */
  | { type: 'SELECT'; index: number }
  /** Show a hint of the neighbour on `side`. */
  | { type: 'PEEK'; side: Side }
  | { type: 'PEEK_END' }
  /** A vertical drag took over the panel. */
  | { type: 'DRAG_START'; gesture: Gesture }
  /** The finger lifted. `sheet` is where the panel settles (omit to stay put). */
  | { type: 'DRAG_END'; sheet?: Sheet }
  /** Programmatic size changes, e.g. from a button. */
  | { type: 'EXPAND' }
  | { type: 'COLLAPSE' }
  | { type: 'SET_COUNT'; count: number }

export const initialExpandableState = (count: number): ExpandableState => ({
  status: 'idle',
  activeIndex: null,
  rect: null,
  count: Math.max(0, count),
})

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n))

type OpenState = Extract<ExpandableState, { status: 'open' }>

const hasNeighbour = (index: number, count: number, side: Side) =>
  side === 'next' ? index < count - 1 : index > 0

/** Paging and peeking only make sense for a resting card. */
const isLocked = (s: OpenState) => s.sheet === 'full' || s.dragging !== null

function settlePeek(state: OpenState): OpenState {
  return state.peek && !hasNeighbour(state.activeIndex, state.count, state.peek)
    ? { ...state, peek: null }
    : state
}

function withIndex(state: OpenState, index: number): ExpandableState {
  if (isLocked(state)) return state
  const next = clamp(index, 0, state.count - 1)
  return next === state.activeIndex
    ? state
    : settlePeek({ ...state, activeIndex: next })
}

/**
 * idle ──OPEN──▶ opening ──ANIMATION_END──▶ open ──CLOSE──▶ closing ──ANIMATION_END──▶ idle
 *
 * Inside `open`:
 *   sheet:  card ⇄ full     via DRAG_START(resize) … DRAG_END(sheet), or EXPAND / COLLAPSE
 *   dismiss                 DRAG_START(dismiss) … CLOSE, or DRAG_END to spring back
 *   NEXT / PREV / SELECT    page, only while a card is resting (not full, not dragging)
 *   PEEK / PEEK_END         reveal a neighbour under the same conditions, if it exists
 *
 * Any event not listed for the current status is ignored and the same object is
 * returned, so React bails out of the render.
 */
export function expandableReducer(
  state: ExpandableState,
  event: ExpandableEvent,
): ExpandableState {
  if (event.type === 'SET_COUNT') {
    const count = Math.max(0, event.count)
    if (count === state.count) return state
    if (state.status === 'idle') return { ...state, count }
    if (count === 0) return initialExpandableState(0)
    const activeIndex = clamp(state.activeIndex, 0, count - 1)
    if (state.status === 'open')
      return settlePeek({ ...state, count, activeIndex })
    return { ...state, count, activeIndex }
  }

  switch (state.status) {
    case 'idle':
      if (
        event.type === 'OPEN' &&
        event.index >= 0 &&
        event.index < state.count
      ) {
        return {
          status: 'opening',
          activeIndex: event.index,
          rect: event.rect,
          count: state.count,
        }
      }
      return state

    case 'opening':
      if (event.type === 'ANIMATION_END') {
        return {
          status: 'open',
          activeIndex: state.activeIndex,
          rect: null,
          count: state.count,
          peek: null,
          sheet: 'card',
          dragging: null,
        }
      }
      return state

    case 'open':
      switch (event.type) {
        case 'CLOSE':
          return {
            status: 'closing',
            activeIndex: state.activeIndex,
            rect: event.rect,
            count: state.count,
          }
        case 'NEXT':
          return withIndex(state, state.activeIndex + 1)
        case 'PREV':
          return withIndex(state, state.activeIndex - 1)
        case 'SELECT':
          return withIndex(state, event.index)
        case 'PEEK':
          if (
            isLocked(state) ||
            state.peek === event.side ||
            !hasNeighbour(state.activeIndex, state.count, event.side)
          )
            return state
          return { ...state, peek: event.side }
        case 'PEEK_END':
          return state.peek === null ? state : { ...state, peek: null }
        case 'DRAG_START':
          if (state.dragging) return state
          // Only a full panel can be dragged back to a card, and only a card can be dismissed.
          if (event.gesture === 'dismiss' && state.sheet === 'full')
            return state
          return { ...state, dragging: event.gesture, peek: null }
        case 'DRAG_END':
          if (!state.dragging) return state
          if (state.dragging === 'dismiss') return { ...state, dragging: null }
          return { ...state, dragging: null, sheet: event.sheet ?? state.sheet }
        case 'EXPAND':
          return state.dragging || state.sheet === 'full'
            ? state
            : { ...state, sheet: 'full', peek: null }
        case 'COLLAPSE':
          return state.dragging || state.sheet === 'card'
            ? state
            : { ...state, sheet: 'card' }
        default:
          return state
      }

    case 'closing':
      if (event.type === 'ANIMATION_END')
        return initialExpandableState(state.count)
      return state
  }
}

/** Derived flags so views never re-implement the rules. */
export const selectors = {
  isMounted: (s: ExpandableState) => s.status !== 'idle',
  isInteractive: (s: ExpandableState) => s.status === 'open',
  isLifted: (s: ExpandableState, index: number) =>
    s.status !== 'idle' && s.activeIndex === index,
  /** Whether item `index`'s list copy leaves a gap for its twin. A close with no rect lands nothing there. */
  leavesGap: (s: ExpandableState, index: number) =>
    selectors.isLifted(s, index) && !(s.status === 'closing' && !s.rect),
  canGo: (s: ExpandableState, side: Side) =>
    s.status === 'open' &&
    !isLocked(s) &&
    hasNeighbour(s.activeIndex, s.count, side),
  canGoNext: (s: ExpandableState) => selectors.canGo(s, 'next'),
  canGoPrev: (s: ExpandableState) => selectors.canGo(s, 'prev'),
  sheet: (s: ExpandableState): Sheet =>
    s.status === 'open' ? s.sheet : 'card',
  /** Where panel `index` sits relative to the active one. */
  position: (s: ExpandableState, index: number) => {
    if (s.activeIndex === null) return 'current' as const
    const d = index - s.activeIndex
    return d === 0
      ? ('current' as const)
      : d === -1
        ? ('prev' as const)
        : d === 1
          ? ('next' as const)
          : d < 0
            ? ('before' as const)
            : ('after' as const)
  },
}

/* ────────────────────────────── Motion (pure) ────────────────────────────── */

/** Card metrics in px, measured once per gesture. */
export type CardMetrics = { top: number; inset: number; radius: number }

/** Progress at which the card has reached the top of the screen and starts widening fully. */
export const GROW_SPLIT = 0.6

/**
 * Where the card is at grow progress `p` (0 = card, 1 = full screen). Two phases:
 *   0 → 0.6  rises to the top of the screen while widening only halfway
 *   0.6 → 1  widens the rest of the way and squares its corners
 * Values slightly outside 0…1 (spring overshoot) nudge the card a few px past its rest.
 */
export function cardGeometry(p: number, m: CardMetrics) {
  const t = clamp(p, 0, 1)
  const rise = Math.min(1, t / GROW_SPLIT)
  const late = Math.max(0, (t - GROW_SPLIT) / (1 - GROW_SPLIT))
  const widen = t <= GROW_SPLIT ? 0.5 * rise : 0.5 + 0.5 * late
  const overshoot = (p - t) * 160 // px per unit of progress beyond the ends
  return {
    y: m.top * (1 - rise) - overshoot,
    inset: m.inset * (1 - widen),
    radius: m.radius * (1 - late),
  }
}

/** Under-damped spring: a hair of bounce (~1%), settles in about a third of a second. */
export const SPRING = { stiffness: 320, dampingRatio: 0.82 }

/**
 * Samples a spring from `from` to `to` at 60fps, with an initial velocity in units/second.
 * Returns positions; the last one is exactly `to`.
 */
export function springSamples(
  from: number,
  to: number,
  velocity = 0,
  spring = SPRING,
): number[] {
  const distance = to - from
  if (Math.abs(distance) < 1e-6 && Math.abs(velocity) < 1e-3) return [to]
  const span = Math.abs(distance) > 1e-6 ? distance : 1
  const k = spring.stiffness
  const c = 2 * spring.dampingRatio * Math.sqrt(k)
  let x = 0 // normalised: 0 = from, 1 = to
  let v = velocity / span
  const target = Math.abs(distance) > 1e-6 ? 1 : 0
  const out: number[] = []
  const dt = 1 / 60
  const substeps = 8
  for (let frame = 0; frame < 120; frame++) {
    for (let i = 0; i < substeps; i++) {
      const a = -k * (x - target) - c * v
      v += a * (dt / substeps)
      x += v * (dt / substeps)
    }
    out.push(from + x * span)
    if (Math.abs(x - target) < 0.0015 && Math.abs(v) < 0.02) break
  }
  out[out.length - 1] = to
  return out
}

/**
 * A settle that commits to a new size: a short wind-up away from the target (anticipation),
 * then the spring. `amount` is the wind-up as a fraction of the travel; fast releases skip it.
 */
export function settleSamples(
  from: number,
  to: number,
  velocity = 0,
  amount = 0,
): number[] {
  const travel = to - from
  if (amount <= 0 || Math.abs(travel) < 1e-3)
    return springSamples(from, to, velocity)
  const frames = 5 // ~80ms
  const back = from - Math.sign(travel) * Math.abs(travel) * amount
  const windUp = Array.from(
    { length: frames },
    (_, i) =>
      from + (back - from) * Math.sin(((i + 1) / frames) * (Math.PI / 2)),
  )
  return windUp.concat(springSamples(back, to, 0))
}

/**
 * The settle target after a resize drag: projects the release velocity a little ahead
 * and compares against a threshold, so a flick commits and a hesitant drag snaps back.
 */
export function resolveSheet(
  from: Sheet,
  progress: number,
  velocity: number,
  threshold = 0.3,
): Sheet {
  const projected = progress + velocity * 0.15
  return from === 'card'
    ? projected > threshold
      ? 'full'
      : 'card'
    : projected < 1 - threshold
      ? 'card'
      : 'full'
}

/**
 * Whether a downward drag should dismiss: far enough, or fast enough (Emil's 0.11px/ms
 * momentum rule, so a short flick is enough).
 */
export function shouldDismiss(
  distance: number,
  elapsedMs: number,
  viewportHeight: number,
) {
  if (distance <= 12) return false
  return (
    distance > viewportHeight * 0.22 || distance / Math.max(1, elapsedMs) > 0.11
  )
}

/* ────────────────────────────── Small utilities ────────────────────────────── */

type PossibleRef<T> = React.Ref<T> | undefined

function setRef<T>(ref: PossibleRef<T>, value: T | null) {
  if (typeof ref === 'function') ref(value)
  else if (ref && typeof ref === 'object')
    (ref as React.MutableRefObject<T | null>).current = value
}

function composeRefs<T>(...refs: PossibleRef<T>[]) {
  return (node: T | null) => refs.forEach((r) => setRef(r, node))
}

function useComposedRefs<T>(...refs: PossibleRef<T>[]) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return React.useCallback(composeRefs(...refs), refs)
}

function useLatest<T>(value: T) {
  const ref = React.useRef(value)
  ref.current = value
  return ref
}

const useIsoLayoutEffect =
  typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
}

function toRect(r: DOMRect): Rect {
  return { x: r.left, y: r.top, width: r.width, height: r.height }
}

function measureIfVisible(el: HTMLElement | undefined): Rect | null {
  if (!el) return null
  const r = el.getBoundingClientRect()
  const visible =
    r.width > 0 &&
    r.height > 0 &&
    r.bottom > 0 &&
    r.right > 0 &&
    r.top < window.innerHeight &&
    r.left < window.innerWidth
  return visible ? toRect(r) : null
}

/**
 * Measures `el` where it will be once its layer stops receding: a nested list closing back
 * onto its trigger has to land where the trigger ends up, not where it is mid-transition.
 */
function measureAtRest(el: HTMLElement | undefined): Rect | null {
  const layer = el?.closest<HTMLElement>(
    '[data-expandable-viewport][data-stack]',
  )
  if (!layer) return measureIfVisible(el)
  const { transform, transition } = layer.style
  layer.style.transition = 'none'
  layer.style.transform = 'none'
  const rect = measureIfVisible(el)
  layer.style.transform = transform
  void getComputedStyle(layer).transform // commit the jump back before transitions resume
  layer.style.transition = transition
  return rect
}

/** A card's own parts, skipping those inside the triggers of a list nested in it. */
function partsOf(card: HTMLElement, attribute: string) {
  return Array.from(
    card.querySelectorAll<HTMLElement>(`[${attribute}]`),
  ).filter((el) => !el.closest('[data-expandable-trigger]'))
}

/* Page scroll stays locked while any layer is mounted. */
let scrollLocks = 0
let unlockedOverflow = ''

function lockScroll() {
  const html = document.documentElement
  if (scrollLocks++ === 0) {
    unlockedOverflow = html.style.overflow
    html.style.overflow = 'hidden'
  }
  return () => {
    if (--scrollLocks === 0) html.style.overflow = unlockedOverflow
  }
}

/*
 * Open layers, bottom to top. A layer counts while opening or open, so the one beneath
 * starts coming back as soon as the one above starts closing.
 */
type Layer = { settled: boolean }
const layers: Layer[] = []
const layerListeners = new Set<() => void>()

function notifyLayers() {
  layerListeners.forEach((fn) => fn())
}

function subscribeLayers(fn: () => void) {
  layerListeners.add(fn)
  return () => {
    layerListeners.delete(fn)
  }
}

/** How many open layers sit above `layer` (0 when it's on top or not open). */
function layersAbove(layer: Layer) {
  const i = layers.indexOf(layer)
  return i < 0 ? 0 : layers.length - 1 - i
}

/** Like `layersAbove`, counting only layers that have finished opening. */
function settledLayersAbove(layer: Layer) {
  const i = layers.indexOf(layer)
  if (i < 0) return 0
  let n = 0
  for (let j = i + 1; j < layers.length; j++) if (layers[j].settled) n++
  return n
}

type AnyProps = Record<string, any>

function mergeSlotProps(slotProps: AnyProps, childProps: AnyProps) {
  const merged: AnyProps = { ...slotProps, ...childProps }
  for (const key in slotProps) {
    const s = slotProps[key]
    const c = childProps[key]
    if (
      /^on[A-Z]/.test(key) &&
      typeof s === 'function' &&
      typeof c === 'function'
    ) {
      merged[key] = (...args: unknown[]) => {
        c(...args)
        s(...args)
      }
    } else if (key === 'style') {
      merged.style = { ...s, ...c }
    } else if (key === 'className') {
      merged.className = [s, c].filter(Boolean).join(' ')
    }
  }
  return merged
}

const REACT_19 = parseInt(React.version, 10) >= 19

/** Minimal Radix-style Slot: merges its props onto its only child. */
const Slot = React.forwardRef<HTMLElement, AnyProps>(function Slot(
  { children, ...props },
  forwardedRef,
) {
  if (!React.isValidElement(children)) return null
  const child = children as React.ReactElement<AnyProps>
  const childRef = REACT_19 ? child.props.ref : (child as any).ref
  return React.cloneElement(child, {
    ...mergeSlotProps(props, child.props),
    ref: forwardedRef ? composeRefs(forwardedRef, childRef) : childRef,
  })
})

/* ────────────────────────────── Context ────────────────────────────── */

type Ctx = {
  state: ExpandableState
  send: (event: ExpandableEvent) => void
  open: (index: number) => void
  close: () => void
  triggers: Map<number, HTMLElement>
  /** The visual cards (what users style). */
  panels: Map<number, HTMLElement>
  /** The layout slots the cards sit in (what the pager snaps to). */
  slots: Map<number, HTMLElement>
  backdrop: React.MutableRefObject<HTMLElement | null>
  ids: { base: string; panel: (i: number) => string }
  duration: { open: number; close: number }
  reduced: boolean
  /** How many lists this one is nested in (0 = top level). */
  depth: number
  /** How many open layers sit above this one. */
  covered: number
  /** How many layers above this one have finished opening. */
  buried: number
}

const ExpandableContext = React.createContext<Ctx | null>(null)

/** Tells Shared whether it lives in a trigger or a panel, and for which item. */
const ItemContext = React.createContext<{
  index: number
  kind: 'trigger' | 'panel'
} | null>(null)

function useCtx(part: string) {
  const ctx = React.useContext(ExpandableContext)
  if (!ctx)
    throw new Error(
      `<ExpandableList.${part}> must be rendered inside <ExpandableList.Root>.`,
    )
  return ctx
}

/** Read the machine and its commands from anywhere inside Root. */
export function useExpandableList() {
  const { state, send, open, close } = useCtx('useExpandableList')
  return {
    state,
    send,
    open,
    close,
    next: () => send({ type: 'NEXT' }),
    prev: () => send({ type: 'PREV' }),
  }
}

/** The card grows out of the trigger's first Shared element, or the trigger itself. */
function originOf(trigger: HTMLElement | undefined) {
  return (
    trigger?.querySelector<HTMLElement>('[data-expandable-shared]') ?? trigger
  )
}

/**
 * The radius a round corner would need to look like this element's corner. Percentages
 * resolve against the width, and squircle corners are authored larger than they look
 * (see the squircle utility), so they scale back down for the card's circular clip.
 */
function cornerRadius(el: HTMLElement) {
  const raw = getComputedStyle(el).borderTopLeftRadius.split(' ')[0] ?? ''
  const n = parseFloat(raw) || 0
  return raw.endsWith('%') ? (n / 100) * el.offsetWidth : n
}

function visualRadius(el: HTMLElement) {
  const px = cornerRadius(el)
  const shape = getComputedStyle(el).getPropertyValue('corner-top-left-shape')
  return /squircle|superellipse\(2\)/.test(shape) ? px / 1.84 : px
}

/* ────────────────────────────── Root ────────────────────────────── */

export interface RootProps extends React.HTMLAttributes<HTMLDivElement> {
  /** How many items the list holds. Triggers and panels are addressed by index. */
  count: number
  /** Called after every transition with the new state and the event that caused it. */
  onStateChange?: (state: ExpandableState, event: ExpandableEvent) => void
  /** Open/close durations in ms. Reduced-motion users get a short cross-fade instead. */
  duration?: { open?: number; close?: number }
  asChild?: boolean
}

const Root = React.forwardRef<HTMLDivElement, RootProps>(function Root(
  { count, onStateChange, duration, asChild, children, ...props },
  forwardedRef,
) {
  const [state, dispatch] = React.useReducer(
    expandableReducer,
    count,
    initialExpandableState,
  )
  const stateRef = useLatest(state)
  const lastEvent = React.useRef<ExpandableEvent | null>(null)
  const onStateChangeRef = useLatest(onStateChange)

  const triggers = React.useRef(new Map<number, HTMLElement>()).current
  const panels = React.useRef(new Map<number, HTMLElement>()).current
  const slots = React.useRef(new Map<number, HTMLElement>()).current
  const backdrop = React.useRef<HTMLElement | null>(null)
  const base = 'expandable-' + React.useId().replace(/:/g, '')

  const send = React.useCallback((event: ExpandableEvent) => {
    lastEvent.current = event
    dispatch(event)
  }, [])

  const open = React.useCallback(
    (index: number) =>
      send({
        type: 'OPEN',
        index,
        rect: measureAtRest(originOf(triggers.get(index))),
      }),
    [send, triggers],
  )

  const close = React.useCallback(() => {
    const s = stateRef.current
    if (s.status !== 'open') return
    const trigger = triggers.get(s.activeIndex)
    // If the user paged to an item that is off-screen in the list, bring it into view
    // so the card can land on it. Instant: the overlay hides the jump.
    trigger?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    // Content scrolled away from the top would send the covers flying from wherever the
    // scroll left them. Close without a rect instead: the group slides down, nothing lands.
    const scrolled = (panels.get(s.activeIndex)?.scrollTop ?? 0) > 0.5
    send({
      type: 'CLOSE',
      rect: scrolled ? null : measureAtRest(originOf(trigger)),
    })
  }, [send, stateRef, triggers, panels])

  React.useEffect(() => {
    if (count !== state.count) send({ type: 'SET_COUNT', count })
  }, [count, state.count, send])

  React.useEffect(() => {
    if (lastEvent.current) onStateChangeRef.current?.(state, lastEvent.current)
  }, [state, onStateChangeRef])

  // Join the layer stack while opening or open, so lists opened from inside a panel stack up.
  const layer = React.useRef<Layer>({ settled: false }).current
  const covering = state.status === 'opening' || state.status === 'open'
  useIsoLayoutEffect(() => {
    if (!covering) return
    layers.push(layer)
    notifyLayers()
    return () => {
      layers.splice(layers.indexOf(layer), 1)
      notifyLayers()
    }
  }, [covering, layer])
  // Layers below wait for this one to finish opening before they put anything away.
  const settled = state.status === 'open'
  useIsoLayoutEffect(() => {
    layer.settled = settled
    notifyLayers()
  }, [settled, layer])
  const covered = React.useSyncExternalStore(
    subscribeLayers,
    () => layersAbove(layer),
    () => 0,
  )
  const buried = React.useSyncExternalStore(
    subscribeLayers,
    () => settledLayersAbove(layer),
    () => 0,
  )

  // While the overlay is mounted: lock page scroll and listen to keys. The list goes inert below.
  const mounted = selectors.isMounted(state)
  React.useEffect(() => {
    if (!mounted) return
    const unlockScroll = lockScroll()
    const onKey = (e: KeyboardEvent) => {
      if (stateRef.current.status !== 'open' || layersAbove(layer) > 0) return
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') send({ type: 'NEXT' })
      else if (e.key === 'ArrowLeft') send({ type: 'PREV' })
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      unlockScroll()
      window.removeEventListener('keydown', onKey)
    }
  }, [mounted, close, send, stateRef, layer])

  // Return focus to the trigger we landed on.
  const prevStatus = React.useRef(state.status)
  const lastActive = React.useRef<number | null>(null)
  React.useEffect(() => {
    if (state.activeIndex !== null) lastActive.current = state.activeIndex
    if (
      prevStatus.current === 'closing' &&
      state.status === 'idle' &&
      lastActive.current !== null
    ) {
      triggers.get(lastActive.current)?.focus({ preventScroll: true })
    }
    prevStatus.current = state.status
  }, [state, triggers])

  const parent = React.useContext(ExpandableContext)
  const reduced = prefersReducedMotion()
  const ctx: Ctx = {
    state,
    send,
    open,
    close,
    triggers,
    panels,
    slots,
    backdrop,
    ids: { base, panel: (i) => `${base}-panel-${i}` },
    duration: {
      open: duration?.open ?? DEFAULT_OPEN_DURATION_MS,
      close: duration?.close ?? DEFAULT_CLOSE_DURATION_MS,
    },
    reduced,
    depth: parent ? parent.depth + 1 : 0,
    covered,
    buried,
  }

  const Comp: any = asChild ? Slot : 'div'
  return (
    <ExpandableContext.Provider value={ctx}>
      <Comp
        ref={forwardedRef}
        data-status={state.status}
        // Set while rendering, not in an effect, so it lands in the same style pass as the overlay.
        inert={mounted || undefined}
        {...props}>
        {children}
      </Comp>
    </ExpandableContext.Provider>
  )
})

/* ────────────────────────────── Trigger ────────────────────────────── */

export interface TriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  index: number
  asChild?: boolean
}

const Trigger = React.forwardRef<HTMLButtonElement, TriggerProps>(
  function Trigger({ index, asChild, onClick, ...props }, forwardedRef) {
    const ctx = useCtx('Trigger')
    const { triggers } = ctx
    const register = React.useCallback(
      (el: HTMLButtonElement | null) => {
        if (el) triggers.set(index, el)
        else triggers.delete(index)
      },
      [index, triggers],
    )
    const ref = useComposedRefs(forwardedRef, register)
    const lifted = selectors.isLifted(ctx.state, index)
    const item = React.useMemo(
      () => ({ index, kind: 'trigger' as const }),
      [index],
    )
    const Comp: any = asChild ? Slot : 'button'

    return (
      <ItemContext.Provider value={item}>
        <Comp
          ref={ref}
          type={asChild ? undefined : 'button'}
          aria-haspopup="dialog"
          aria-expanded={lifted}
          aria-controls={lifted ? ctx.ids.panel(index) : undefined}
          data-expandable-trigger=""
          data-state={lifted ? 'open' : 'closed'}
          data-status={ctx.state.status}
          {...props}
          onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
            onClick?.(e)
            if (e.defaultPrevented) return
            // As a link (asChild + <a href>), modified clicks keep their native meaning: new tab, window…
            if (
              e.metaKey ||
              e.ctrlKey ||
              e.shiftKey ||
              e.altKey ||
              e.button !== 0
            )
              return
            e.preventDefault()
            ctx.open(index)
          }}
        />
      </ItemContext.Provider>
    )
  },
)

/* ────────────────────────────── Shared ────────────────────────────── */

export interface SharedProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Pairs a Shared in a Trigger with the Shared of the same name in its Panel. */
  name: string
  asChild?: boolean
}

/**
 * A shared element. It flies on its own track between the list and the panel,
 * independently of the card that grows behind it. The first Shared in a Trigger is
 * also where the card grows from.
 */
const Shared = React.forwardRef<HTMLDivElement, SharedProps>(function Shared(
  { name, asChild, style, ...props },
  ref,
) {
  const ctx = useCtx('Shared')
  const item = React.useContext(ItemContext)
  // While its twin is in flight or in the panel, the list copy leaves a gap.
  const hidden =
    item?.kind === 'trigger' && selectors.leavesGap(ctx.state, item.index)
  const Comp: any = asChild ? Slot : 'div'
  return (
    <Comp
      ref={ref}
      data-expandable-shared={name}
      style={hidden ? { ...style, visibility: 'hidden' } : style}
      {...props}
    />
  )
})

/* ────────────────────────────── Reveal ────────────────────────────── */

export interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
}

/** Chrome (close, actions…) that appears after the card has opened and leaves first. */
const Reveal = React.forwardRef<HTMLDivElement, RevealProps>(function Reveal(
  { asChild, ...props },
  ref,
) {
  const Comp: any = asChild ? Slot : 'div'
  return <Comp ref={ref} data-expandable-reveal="" {...props} />
})

/* ────────────────────────────── Content ────────────────────────────── */

export interface ContentProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
}

/**
 * The panel's foreground (text, buttons). It fades in once the card has nearly opened and
 * fades out first on close. Everything outside it (the card's and sections' backgrounds) is
 * revealed by the card's own clip-path, so the growing card always shows its real colours.
 */
const Content = React.forwardRef<HTMLDivElement, ContentProps>(function Content(
  { asChild, ...props },
  ref,
) {
  const Comp: any = asChild ? Slot : 'div'
  return <Comp ref={ref} data-expandable-content="" {...props} />
})

/* ────────────────────────────── Portal ────────────────────────────── */

export interface PortalProps {
  children?: React.ReactNode
  container?: Element | null
}

function Portal({ children, container }: PortalProps) {
  const ctx = useCtx('Portal')
  if (!selectors.isMounted(ctx.state) || typeof document === 'undefined')
    return null
  // Each layer is its own stacking context, so a nested list sits wholly above its parent's.
  return createPortal(
    <div data-expandable-layer="" style={{ position: 'relative', zIndex: 50 }}>
      {children}
    </div>,
    container ?? document.body,
  )
}

/* ────────────────────────────── Backdrop ────────────────────────────── */

const Backdrop = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function Backdrop({ style, ...props }, forwardedRef) {
  const ctx = useCtx('Backdrop')
  const ref = useComposedRefs(
    forwardedRef,
    ctx.backdrop as React.Ref<HTMLDivElement>,
  )
  return (
    <div
      ref={ref}
      aria-hidden
      data-status={ctx.state.status}
      data-nested={ctx.depth > 0 ? '' : undefined}
      onClick={() => ctx.close()}
      style={{ position: 'fixed', inset: 0, zIndex: 49, ...style }}
      {...props}
    />
  )
})

/* ────────────────────────────── Viewport (the pager) ────────────────────────────── */

/** iOS-like ease for the card. */
const EASE_CARD = 'cubic-bezier(0.32, 0.72, 0, 1)'
/** Closing starts gently so the content has faded before the card visibly shrinks. */
const EASE_CLOSE = 'cubic-bezier(0.4, 0, 0.15, 1)'
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'

const PANEL_WIDTH = 'var(--expandable-panel-width, min(88vw, 440px))'
const CARD_TOP = 'var(--expandable-card-top, 48px)'
const CARD_RADIUS = 'var(--expandable-card-radius, 32px)'
/** How far the card's visible edge sits inside its full-width box. Constant, so content never reflows. */
const CARD_INSET = `calc((100vw - ${PANEL_WIDTH}) / 2)`
/** Resting card shape, as responsive CSS (no JS needed while nothing moves). */
const REST_CARD = {
  transform: `translateY(${CARD_TOP})`,
  clipPath: `inset(0px ${CARD_INSET} 0px ${CARD_INSET} round ${CARD_RADIUS})`,
}
const REST_FULL = {
  transform: 'translateY(0px)',
  clipPath: 'inset(0px 0px 0px 0px round 0px)',
}
/** A layer with another one open on top: shrinks a little and peeks out above it. */
const RECEDED = `translateY(calc(-1 * var(--expandable-stack-offset, 12px))) scale(var(--expandable-stack-scale, 0.95))`

const FRAME_MS = 1000 / 60
/** Wheel deltas are bigger than finger travel; this maps one to the other. */
const WHEEL_GAIN = 0.6

/** Resistance past an end: moves less the further you pull (max `limit`). */
const rubber = (overflow: number, limit: number) =>
  limit * (1 - Math.exp(-overflow / limit))

function centerScrollLeft(viewport: HTMLElement, slot: HTMLElement) {
  return slot.offsetLeft - (viewport.clientWidth - slot.offsetWidth) / 2
}

function nearestSlot(viewport: HTMLElement, slots: Map<number, HTMLElement>) {
  const center = viewport.scrollLeft + viewport.clientWidth / 2
  let best = -1
  let bestDistance = Infinity
  slots.forEach((el, i) => {
    const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - center)
    if (d < bestDistance) {
      bestDistance = d
      best = i
    }
  })
  return best
}

function cloneForFlight(el: HTMLElement, at: DOMRect) {
  const computed = getComputedStyle(el)
  const clone = el.cloneNode(true) as HTMLElement
  clone.removeAttribute('id')
  // Strip HTML ids (no duplicates for assistive tech), but keep SVG ones: masks and
  // gradients inside the clone resolve by id, and duplicates render identically.
  clone.querySelectorAll('[id]').forEach((n) => {
    if (!(n instanceof SVGElement)) n.removeAttribute('id')
  })
  clone.setAttribute('aria-hidden', 'true')
  clone.setAttribute('data-expandable-flying', '')
  Object.assign(clone.style, {
    position: 'fixed',
    left: `${at.left}px`,
    top: `${at.top}px`,
    width: `${at.width}px`,
    height: `${at.height}px`,
    margin: '0',
    // Percentages would resolve against the window once the clone is fixed; freeze them.
    padding: computed.padding,
    boxSizing: 'border-box',
    zIndex: '2147483000',
    pointerEvents: 'none',
    visibility: 'visible',
    transformOrigin: '0 0',
  })
  document.body.appendChild(clone)
  return clone
}

const ViewportContext = React.createContext<{ grow: number }>({ grow: 0 })

export interface ViewportProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Accessible name for the dialog. */
  label?: string
  /**
   * Drag distance (px) that grows the active card to full screen. 0 turns growing off
   * (desktop): the card keeps its size and its content scrolls inside it.
   */
  grow?: number
}

type Live = { p: number; y: number }
type Settle = {
  /** The card's animation doubles as the clock for everything else in the settle. */
  clock: Animation
  animations: Animation[]
  ps: number[]
  ys: number[]
  index: number
  m: CardMetrics
  raf: number
}
type Drag = {
  /** The finger that owns this drag (Touch.identifier); -1 for wheel. */
  id: number
  card: HTMLElement
  index: number
  gesture: Gesture | null
  x0: number
  y0: number
  startY: number
  t0: number
  live0: Live
  from: Sheet
  m: CardMetrics
  trail: { t: number; y: number }[]
  caughtSettle: boolean
}

/** iOS-like scroll deceleration per ms. */
const DECELERATION = 0.998

const Viewport = React.forwardRef<HTMLDivElement, ViewportProps>(
  function Viewport(
    { style, label = 'Item details', grow = 0, onClick, children, ...props },
    forwardedRef,
  ) {
    const ctx = useCtx('Viewport')
    const {
      state,
      send,
      panels,
      slots,
      triggers,
      backdrop,
      duration,
      reduced,
    } = ctx
    const vpRef = React.useRef<HTMLDivElement | null>(null)
    const ref = useComposedRefs(forwardedRef, vpRef)
    const stateRef = useLatest(state)
    const growRef = useLatest(grow)
    const closeRef = useLatest(ctx.close)

    /*
     * Live geometry outside React. `p` is the active card's grow progress (0 card → 1 full),
     * written as `transform` + `clip-path` on that card only. `y` is the dismiss offset,
     * written as a `transform` on the slots of the card and its two neighbours, so the
     * whole group travels together. Nothing reflows; no inherited variable changes.
     */
    const live = React.useRef<Live>({ p: 0, y: 0 })
    const settling = React.useRef<Settle | null>(null)
    const momentum = React.useRef(0)
    const release = React.useRef({ vp: 0, vy: 0, anticipate: false })

    const metricsOf = React.useCallback(
      (index: number): CardMetrics => {
        const slot = slots.get(index)
        const card = panels.get(index)
        const probe = slot?.querySelector<HTMLElement>(
          '[data-expandable-probe]',
        )
        if (!slot || !card || !probe) return { top: 0, inset: 0, radius: 0 }
        return {
          top: probe.offsetHeight,
          radius: probe.offsetWidth,
          inset: (card.offsetWidth - slot.offsetWidth) / 2,
        }
      },
      [panels, slots],
    )

    const groupOf = (index: number) =>
      [index - 1, index, index + 1]
        .map((i) => slots.get(i))
        .filter((el): el is HTMLElement => !!el)

    const frameAt = (m: CardMetrics, p: number) => {
      const g = cardGeometry(p, m)
      return {
        transform: `translateY(${g.y.toFixed(2)}px)`,
        clipPath: `inset(0px ${g.inset.toFixed(2)}px 0px ${g.inset.toFixed(2)}px round ${g.radius.toFixed(2)}px)`,
      }
    }

    const paint = (index: number, m: CardMetrics) => {
      const card = panels.get(index)
      if (card) Object.assign(card.style, frameAt(m, live.current.p))
      const t =
        Math.abs(live.current.y) > 0.01
          ? `translateY(${live.current.y.toFixed(2)}px)`
          : ''
      groupOf(index).forEach((slot) => (slot.style.transform = t))
    }

    const rest = (index: number, sheet: Sheet) => {
      live.current = { p: sheet === 'full' ? 1 : 0, y: 0 }
      const card = panels.get(index)
      if (card)
        Object.assign(card.style, sheet === 'full' ? REST_FULL : REST_CARD)
      groupOf(index).forEach((slot) => (slot.style.transform = ''))
    }

    const stopMomentum = () => {
      cancelAnimationFrame(momentum.current)
      momentum.current = 0
    }

    /** Content keeps gliding after a flick that grew the card, like a native scroll. */
    const startMomentum = (
      card: HTMLElement,
      velocity: number /* px/ms, + = content moves up */,
    ) => {
      stopMomentum()
      if (reduced || Math.abs(velocity) < 0.05) return
      let v = velocity
      let last = performance.now()
      const step = (now: number) => {
        const dt = Math.min(32, now - last)
        last = now
        const before = card.scrollTop
        card.scrollTop = before + v * dt
        v *= Math.pow(DECELERATION, dt)
        if (Math.abs(v) < 0.02 || card.scrollTop === before)
          return void (momentum.current = 0)
        momentum.current = requestAnimationFrame(step)
      }
      momentum.current = requestAnimationFrame(step)
    }

    const frameIndex = (s: Settle) =>
      clamp(
        Math.round(Number(s.clock.currentTime ?? 0) / FRAME_MS),
        0,
        s.ps.length - 1,
      )

    /** Freezes a running settle where it is, so a finger can catch the card mid-flight. */
    const stopSettle = () => {
      const s = settling.current
      if (!s) return false
      const i = frameIndex(s)
      live.current = { p: s.ps[i], y: s.ys[i] }
      paint(s.index, s.m)
      s.animations.forEach((a) => a.cancel())
      cancelAnimationFrame(s.raf)
      settling.current = null
      return true
    }

    /** Springs the active card (and its group) to rest. Pre-sampled spring → WAAPI keyframes. */
    const settle = () => {
      const s = stateRef.current
      if (s.status !== 'open' || s.dragging) return
      const index = s.activeIndex
      const card = panels.get(index)
      if (!card) return
      stopSettle()
      const sheet = s.sheet
      const targetP = sheet === 'full' ? 1 : 0
      const { p, y } = live.current
      // A card that snaps back also scrolls its content back to the top, on the same curve.
      const scroll0 = sheet === 'card' ? card.scrollTop : 0
      const r = release.current
      release.current = { vp: 0, vy: 0, anticipate: false }
      restoreBackdrop()
      if (Math.abs(p - targetP) < 1e-3 && Math.abs(y) < 0.5 && scroll0 < 0.5) {
        rest(index, sheet)
        return
      }
      const m = metricsOf(index)
      const windUp = r.anticipate
        ? 0.06 * (1 - Math.min(1, Math.abs(r.vp) / 3))
        : 0
      let ps = reduced
        ? [p, targetP]
        : settleSamples(p, targetP, windUp > 0 ? 0 : r.vp, windUp)
      let ys = reduced ? [y, 0] : springSamples(y, 0, r.vy)
      const n = Math.max(ps.length, ys.length)
      const pad = (arr: number[]) =>
        arr.concat(Array(n - arr.length).fill(arr[arr.length - 1]))
      ps = pad(ps)
      ys = pad(ys)
      const timing: KeyframeAnimationOptions = reduced
        ? { duration: 180, easing: EASE_OUT, fill: 'forwards' }
        : {
            duration: Math.max(1, (n - 1) * FRAME_MS),
            easing: 'linear',
            fill: 'forwards',
          }
      const clock = card.animate(
        ps.map((pi) => frameAt(m, pi)),
        timing,
      )
      const animations = [clock]
      if (Math.abs(y) > 0.5) {
        groupOf(index).forEach((slot) =>
          animations.push(
            slot.animate(
              ys.map((yi) => ({ transform: `translateY(${yi.toFixed(2)}px)` })),
              timing,
            ),
          ),
        )
      }
      const settle: Settle = { clock, animations, ps, ys, index, m, raf: 0 }
      if (scroll0 > 0.5) {
        const span = p - targetP
        const follow = () => {
          if (settling.current !== settle) return
          const i = frameIndex(settle)
          const k = reduced
            ? 0
            : Math.abs(span) > 1e-3
              ? (ps[i] - targetP) / span
              : 1 - i / (n - 1)
          card.scrollTop = Math.max(0, scroll0 * k)
          settle.raf = requestAnimationFrame(follow)
        }
        follow()
      }
      settling.current = settle
      clock.finished
        .then(() => {
          if (settling.current !== settle) return
          cancelAnimationFrame(settle.raf)
          settling.current = null
          rest(index, sheet) // hand back to responsive CSS, then drop the animations
          animations.forEach((a) => a.cancel())
        })
        .catch(() => {})
    }
    const settleRef = useLatest(settle)

    const restoreBackdrop = () => {
      const bd = backdrop.current
      if (!bd || !bd.style.opacity) return
      const from = bd.style.opacity
      bd.style.opacity = ''
      bd.animate([{ opacity: from }, { opacity: 1 }], {
        duration: reduced ? 180 : 320,
        easing: EASE_OUT,
      })
    }

    const isOpen = state.status === 'open'
    const sheet = selectors.sheet(state)
    const dragging = state.status === 'open' ? state.dragging : null
    useIsoLayoutEffect(() => {
      if (isOpen && !dragging) settleRef.current()
    }, [isOpen, sheet, dragging, state.activeIndex, settleRef])

    /*
     * Enter / exit choreography. The active card morphs to or from its book in the list
     * (neighbours peeking in just fade and slide in from the side), on four tracks:
     *   1. card     – the card's own clip-path grows from the book's rect to its resting
     *                 shape, so its real backgrounds show; on exit the card also fades out
     *                 early, so only the covers are left landing
     *   2. shared   – each Shared element flies between its list twin and its panel spot
     *   3. content  – Content parts fade in late on enter, out first on exit
     *   4. reveal   – the active card's chrome arrives last and leaves first
     * Only clip-path, transform and opacity animate, and only on the elements that move.
     */
    useIsoLayoutEffect(() => {
      const vp = vpRef.current
      if (!vp || (state.status !== 'opening' && state.status !== 'closing'))
        return
      const active = state.activeIndex
      const activeSlot = slots.get(active)
      if (!panels.get(active) || !activeSlot) {
        send({ type: 'ANIMATION_END' })
        return
      }

      const entering = state.status === 'opening'
      const ms = entering ? duration.open : duration.close
      const flip = <T,>(a: T, b: T) => (entering ? [a, b] : [b, a])
      const animations: Animation[] = []
      const cleanups: (() => void)[] = []
      const vw = window.innerWidth

      if (entering) {
        vp.scrollLeft = centerScrollLeft(vp, activeSlot)
        live.current = { p: 0, y: 0 }
      } else {
        stopSettle()
        stopMomentum()
      }

      /** The full morph for the active card. Returns false when it can't (nothing to morph from). */
      const morph = () => {
        const card = panels.get(active)
        const trigger = triggers.get(active)
        const from = state.rect
        if (!card || reduced || !from) return false
        const box = card.getBoundingClientRect()
        const g = cardGeometry(live.current.p, metricsOf(active))
        if (box.left + g.inset >= vw || box.right - g.inset <= 0) return false // off screen
        const origin = originOf(trigger)
        const r0 = origin ? visualRadius(origin) : 0

        // 1. Card: clip-path in the card's own box. Insets never go negative, which some
        // engines reject outright (and an invalid keyframe means no clip at all).
        const px = (v: number) => `${Math.max(0, v).toFixed(2)}px`
        const atBook = `inset(${px(from.y - box.top)} ${px(box.right - from.x - from.width)} ${px(box.bottom - from.y - from.height)} ${px(from.x - box.left)} round ${r0}px)`
        const atRest = `inset(0px ${px(g.inset)} 0px ${px(g.inset)} round ${g.radius.toFixed(2)}px)`
        animations.push(
          card.animate(flip({ clipPath: atBook }, { clipPath: atRest }), {
            duration: ms,
            easing: entering ? EASE_CARD : EASE_CLOSE,
            fill: 'both',
          }),
        )
        if (!entering) {
          // Leaving: the card is gone well before the end, so only the covers land.
          animations.push(
            card.animate(
              [
                { opacity: 1 },
                { opacity: 1, offset: 0.2 },
                { opacity: 0, offset: 0.7 },
                { opacity: 0 },
              ],
              { duration: ms, easing: 'linear', fill: 'both' },
            ),
          )
        }

        // 3. Content
        partsOf(card, 'data-expandable-content').forEach((el) => {
          animations.push(
            el.animate(
              entering
                ? [
                    { opacity: 0 },
                    { opacity: 0, offset: 0.28 },
                    { opacity: 1, offset: 0.72 },
                    { opacity: 1 },
                  ]
                : [
                    { opacity: 1 },
                    { opacity: 0, offset: 0.16 },
                    { opacity: 0 },
                  ],
              { duration: ms, easing: 'linear', fill: 'both' },
            ),
          )
        })

        // 4. Chrome
        partsOf(card, 'data-expandable-reveal').forEach((el) => {
          animations.push(
            entering
              ? el.animate(
                  [
                    { opacity: 0, transform: 'scale(0.86)' },
                    { opacity: 1, transform: 'scale(1)' },
                  ],
                  {
                    duration: Math.min(240, ms * 0.45),
                    delay: ms * 0.7,
                    easing: EASE_CARD,
                    fill: 'both',
                  },
                )
              : el.animate([{ opacity: 1 }, { opacity: 0 }], {
                  duration: Math.min(120, ms * 0.25),
                  easing: EASE_OUT,
                  fill: 'both',
                }),
          )
        })

        // 2. Shared elements: fly a clone of the panel's (larger) copy so it stays crisp.
        partsOf(card, 'data-expandable-shared').forEach((dest) => {
          const name = dest.dataset.expandableShared ?? ''
          const src = trigger?.querySelector<HTMLElement>(
            `[data-expandable-shared="${CSS.escape(name)}"]`,
          )
          const a = measureAtRest(src ?? undefined)
          const b = dest.getBoundingClientRect()
          if (!src || !a || b.width === 0 || b.height === 0) return
          const clone = cloneForFlight(dest, b)
          const sx = a.width / b.width
          const sy = a.height / b.height
          const atSource = `translate(${a.x - b.left}px, ${a.y - b.top}px) scale(${sx}, ${sy})`
          // The scale squashes the clone's corners too. Counter it so they read as the
          // list copy's radius at the start and the panel copy's at the end.
          const rSrc = cornerRadius(src)
          const rDest = cornerRadius(dest)
          const radiusAt = (r: number) =>
            `${(r / sx).toFixed(2)}px / ${(r / sy).toFixed(2)}px`
          animations.push(
            clone.animate(
              flip(
                { transform: atSource, borderRadius: radiusAt(rSrc) },
                { transform: 'none', borderRadius: `${rDest}px` },
              ),
              {
                duration: ms,
                easing: entering ? EASE_SHARED : EASE_CLOSE,
                fill: 'both',
              },
            ),
          )
          const hidden = [{ visibility: 'hidden' }, { visibility: 'hidden' }]
          // The list copy is hidden by React while the item is lifted.
          animations.push(dest.animate(hidden, { duration: ms, fill: 'both' }))
          cleanups.push(() => clone.remove())
        })
        return true
      }

      const morphed = morph()
      // Leaving with nothing to land on: the group slides down off the screen, like a dismiss.
      const drop = !entering && !morphed && !reduced
      // A touch longer than the morph: it travels a whole screen.
      const dropMs = ms * 1.25
      if (drop) {
        groupOf(active).forEach((slot) =>
          animations.push(
            slot.animate(
              [
                { translate: '0 0' },
                { translate: `0 ${window.innerHeight}px` },
              ],
              { duration: dropMs, easing: EASE_CLOSE, fill: 'both' },
            ),
          ),
        )
      }

      panels.forEach((card, i) => {
        if (i === active && morphed) return
        if (drop) return // rides along with its slot; already off screen when it unmounts

        if (i === active) {
          // Reduced motion, or nothing to grow from: a short cross-fade, plus a rise if motion is allowed.
          animations.push(
            card.animate(flip({ opacity: 0 }, { opacity: 1 }), {
              duration: reduced ? (entering ? 220 : 160) : ms,
              easing: EASE_OUT,
              fill: 'both',
            }),
          )
          if (!reduced) {
            animations.push(
              card.animate(
                flip(
                  { translate: '0 48px', scale: '0.96' },
                  { translate: '0 0', scale: '1' },
                ),
                { duration: ms, easing: EASE_CARD, fill: 'both' },
              ),
            )
          }
          return
        }
        // Other cards: fade toward whatever opacity their CSS gives them, sliding in from the side.
        const restingOpacity = getComputedStyle(card).opacity
        const opts: KeyframeAnimationOptions = {
          duration: reduced ? 200 : ms,
          easing: EASE_CARD,
          fill: 'both',
        }
        animations.push(
          card.animate(flip({ opacity: 0 }, { opacity: restingOpacity }), opts),
        )
        if (!reduced) {
          const dir = Math.sign(i - active)
          animations.push(
            card.animate(
              flip(
                { transform: `translateX(${dir * 72}px)` },
                { transform: 'translateX(0px)' },
              ),
              { ...opts, composite: 'add' },
            ),
          )
        }
      })

      if (backdrop.current) {
        const bd = backdrop.current
        const current = bd.style.opacity || '1'
        bd.style.opacity = ''
        animations.push(
          entering
            ? bd.animate([{ opacity: 0 }, { opacity: 1 }], {
                duration: reduced ? 200 : ms,
                easing: 'ease-out',
                fill: 'both',
              })
            : bd.animate([{ opacity: current }, { opacity: 0 }], {
                duration: reduced ? 200 : drop ? dropMs : ms,
                easing: EASE_OUT,
                fill: 'both',
              }),
        )
      }

      let cancelled = false
      Promise.all(animations.map((a) => a.finished))
        .then(() => !cancelled && send({ type: 'ANIMATION_END' }))
        .catch(() => {})

      return () => {
        cancelled = true
        animations.forEach((a) => a.cancel())
        cleanups.forEach((fn) => fn())
      }
    }, [state.status]) // eslint-disable-line react-hooks/exhaustive-deps

    // Paging (keys, chevrons) scrolls the pager to the active slot.
    React.useEffect(() => {
      const vp = vpRef.current
      if (!vp || state.status !== 'open') return
      const slot = slots.get(state.activeIndex)
      if (!slot) return
      const left = centerScrollLeft(vp, slot)
      if (Math.abs(vp.scrollLeft - left) > 2)
        vp.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' })
    }, [state.status, state.activeIndex, slots, reduced])

    // A layer with another one on top keeps its state but takes no focus or input (inert, below).
    const covered = ctx.covered

    // Focus the close button (or the first [data-autofocus]) once open.
    React.useEffect(() => {
      if (state.status !== 'open') return
      const panel = panels.get(state.activeIndex)
      const target =
        panel?.querySelector<HTMLElement>(
          '[data-autofocus], [data-expandable-close]',
        ) ?? panel
      target?.focus({ preventScroll: true })
    }, [state.status]) // eslint-disable-line react-hooks/exhaustive-deps

    // Horizontal paging: report where a swipe settled; flag "scrolling" so hidden neighbours can show.
    const settleTimer = React.useRef<number | undefined>(undefined)
    React.useEffect(() => {
      const vp = vpRef.current
      if (!vp) return
      const settled = () => {
        delete vp.dataset.scrolling
        if (stateRef.current.status !== 'open') return
        const index = nearestSlot(vp, slots)
        if (index >= 0) send({ type: 'SELECT', index })
      }
      const supportsScrollEnd = 'onscrollend' in window
      const onScroll = () => {
        if (stateRef.current.status !== 'open') return
        vp.dataset.scrolling = ''
        if (!supportsScrollEnd) {
          window.clearTimeout(settleTimer.current)
          settleTimer.current = window.setTimeout(settled, 120)
        }
      }
      vp.addEventListener('scroll', onScroll, { passive: true })
      if (supportsScrollEnd) vp.addEventListener('scrollend', settled)
      return () => {
        vp.removeEventListener('scroll', onScroll)
        vp.removeEventListener('scrollend', settled)
        window.clearTimeout(settleTimer.current)
      }
    }, [slots, send, stateRef])

    /*
     * Vertical gestures on the active card, from touch or wheel:
     *   card  + up            → resize: the card grows over the first `grow` px while the
     *                           content stays under the finger, then the same drag keeps
     *                           scrolling, with momentum after release
     *   card  + down at top   → dismiss: the card and its neighbours travel together
     *   full  + down at top   → resize back to card
     * Anything else (horizontal swipes, scrolling content) stays native.
     */
    React.useEffect(() => {
      const vp = vpRef.current
      if (!vp) return
      let drag: Drag | null = null

      const activeIndex = () => {
        const s = stateRef.current
        return s.status === 'open' ? s.activeIndex : -1
      }
      const growDistance = () => Math.max(60, growRef.current)

      /** dy/dx are finger movement: dy < 0 means the finger moved up. */
      const decide = (
        dx: number,
        dy: number,
        atTop: boolean,
      ): Gesture | null => {
        const s = stateRef.current
        if (s.status !== 'open' || Math.abs(dx) > Math.abs(dy)) return null
        if (s.sheet === 'card') {
          if (dy < 0 && growRef.current > 0) return 'resize'
          if (dy > 0 && atTop) return 'dismiss'
          return null
        }
        return dy > 0 && atTop ? 'resize' : null
      }

      const pending = (
        id: number,
        index: number,
        x: number,
        y: number,
        t: number,
        caughtSettle: boolean,
      ): Drag => ({
        id,
        card: panels.get(index)!,
        index,
        gesture: null,
        x0: x,
        y0: y,
        startY: y,
        t0: t,
        live0: { ...live.current },
        from: (stateRef.current as OpenState).sheet,
        m: metricsOf(index),
        trail: [{ t, y }],
        caughtSettle,
      })

      const begin = (d: Drag, gesture: Gesture, y: number, t: number) => {
        d.gesture = gesture
        d.startY = y
        d.t0 = t
        d.trail = [{ t, y }]
        d.live0 = { ...live.current }
        send({ type: 'DRAG_START', gesture })
      }

      const move = (d: Drag, y: number, t: number) => {
        const dy = y - d.startY
        const G = growDistance()
        if (d.gesture === 'resize' && d.from === 'card') {
          // How far the content has travelled with the finger.
          const travelled = d.live0.p * G - dy
          const p =
            travelled >= 0
              ? Math.min(1, travelled / G)
              : -rubber(-travelled / G, 0.08)
          live.current = { p, y: 0 }
          // Keep the content under the finger: the card's own rise accounts for part of the travel.
          const rise = Math.min(1, Math.max(0, p) / GROW_SPLIT)
          d.card.scrollTop = Math.max(0, travelled - d.m.top * rise)
        } else if (d.gesture === 'resize') {
          let p = d.live0.p - dy / G
          if (p > 1) p = 1 + rubber(p - 1, 0.04)
          else if (p < 0) p = -rubber(-p, 0.08) // a full panel can't be dismissed: resist past card size
          live.current = { p, y: 0 }
        } else {
          const off = d.live0.y + dy
          live.current = {
            p: live.current.p,
            y: off >= 0 ? off : -rubber(-off, 24),
          }
          // The backdrop lightens as the group travels, so you can see it's on its way out.
          if (backdrop.current)
            backdrop.current.style.opacity = String(
              1 -
                0.6 * clamp(live.current.y / (window.innerHeight * 0.6), 0, 1),
            )
        }
        paint(d.index, d.m)
        d.trail.push({ t, y })
        while (d.trail.length > 2 && t - d.trail[0].t > 100) d.trail.shift()
      }

      const end = (d: Drag, t: number, fromWheel: boolean) => {
        const first = d.trail[0]
        const last = d.trail[d.trail.length - 1]
        const vy = fromWheel
          ? 0
          : ((last.y - first.y) / Math.max(1, last.t - first.t)) * 1000 // px/s, + = down
        if (d.gesture === 'resize') {
          const vp = -vy / growDistance()
          const target = resolveSheet(d.from, Math.min(1, live.current.p), vp)
          release.current = {
            vp,
            vy: 0,
            anticipate: target !== d.from && live.current.p < 1,
          }
          send({ type: 'DRAG_END', sheet: target })
          if (target === 'full' && d.from === 'card')
            startMomentum(d.card, -vy / 1000)
          return
        }
        const elapsed = fromWheel ? Infinity : t - d.t0 // wheel speed is not finger speed: distance only
        if (shouldDismiss(live.current.y, elapsed, window.innerHeight)) {
          closeRef.current()
        } else {
          release.current = { vp: 0, vy, anticipate: false }
          send({ type: 'DRAG_END' })
        }
      }

      // Touch. A drag follows the one finger that started it, so adding, swapping or
      // lifting other fingers never makes the panel jump or let go.
      const ownTouch = (list: TouchList, id: number) => {
        for (let i = 0; i < list.length; i++)
          if (list[i].identifier === id) return list[i]
        return undefined
      }
      const onTouchStart = (e: TouchEvent) => {
        if (drag?.gesture) return // ignore extra fingers once dragging
        if (drag) {
          // A second finger before the gesture was decided: a pinch, not a drag.
          if (drag.caughtSettle) settleRef.current()
          drag = null
          return
        }
        const index = activeIndex()
        const card = panels.get(index)
        if (!card || e.touches.length > 1 || !card.contains(e.target as Node))
          return
        stopMomentum()
        const caught = stopSettle() // a finger on a moving card catches it
        const t = e.changedTouches[0]
        drag = pending(
          t.identifier,
          index,
          t.clientX,
          t.clientY,
          e.timeStamp,
          caught,
        )
      }
      const onTouchMove = (e: TouchEvent) => {
        if (!drag) return
        const t = ownTouch(e.touches, drag.id)
        if (!t) return
        if (!drag.gesture) {
          const dx = t.clientX - drag.x0
          const dy = t.clientY - drag.y0
          if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return
          const gesture = decide(dx, dy, drag.card.scrollTop <= 0)
          if (!gesture) {
            if (drag.caughtSettle) settleRef.current() // never leave a caught card in between
            drag = null
            return
          }
          begin(drag, gesture, t.clientY, e.timeStamp)
        }
        if (e.cancelable) e.preventDefault()
        move(drag, t.clientY, e.timeStamp)
      }
      const onTouchEnd = (e: TouchEvent) => {
        if (!drag || !ownTouch(e.changedTouches, drag.id)) return
        if (drag.gesture) end(drag, e.timeStamp, false)
        else if (drag.caughtSettle) settleRef.current()
        drag = null
      }

      // Wheel / trackpad: a stream of deltas acts as a finger; a 140ms pause is the release.
      let wheelPos = 0
      let wheelIdle: number | undefined
      let lastWheel = -Infinity
      let streamStartedAtTop = false
      let lockUntil = 0
      const onWheel = (e: WheelEvent) => {
        const index = activeIndex()
        const card = panels.get(index)
        if (!card || !card.contains(e.target as Node)) return
        const now = e.timeStamp
        const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
        const dx = e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX
        // Only a stream that *began* at the top may dismiss or shrink, so momentum from
        // scrolling back up never carries past the top into a dismissal.
        if (now - lastWheel > 150) streamStartedAtTop = card.scrollTop <= 0
        lastWheel = now
        if (!drag?.gesture) {
          const gesture = decide(
            -dx,
            -dy,
            streamStartedAtTop && card.scrollTop <= 0,
          )
          if (!gesture) return // native scrolling
          if (now < lockUntil) {
            // The momentum tail of a gesture we just resolved must not start another one.
            lockUntil = now + 80
            if (e.cancelable) e.preventDefault()
            return
          }
          stopMomentum()
          stopSettle()
          wheelPos = 0
          drag = pending(-1, index, 0, 0, now, false)
          begin(drag, gesture, 0, now)
        }
        if (e.cancelable) e.preventDefault()
        wheelPos -= dy * WHEEL_GAIN
        move(drag!, wheelPos, now)
        window.clearTimeout(wheelIdle)
        wheelIdle = window.setTimeout(() => {
          if (drag?.gesture) end(drag, performance.now(), true)
          drag = null
          lockUntil = performance.now() + 250
        }, 140)
      }

      vp.addEventListener('touchstart', onTouchStart, { passive: true })
      vp.addEventListener('touchmove', onTouchMove, { passive: false })
      vp.addEventListener('touchend', onTouchEnd)
      vp.addEventListener('touchcancel', onTouchEnd)
      vp.addEventListener('wheel', onWheel, { passive: false })
      return () => {
        vp.removeEventListener('touchstart', onTouchStart)
        vp.removeEventListener('touchmove', onTouchMove)
        vp.removeEventListener('touchend', onTouchEnd)
        vp.removeEventListener('touchcancel', onTouchEnd)
        vp.removeEventListener('wheel', onWheel)
        window.clearTimeout(wheelIdle)
        stopMomentum()
      }
    }, [panels, send, stateRef, growRef, metricsOf, settleRef, closeRef]) // eslint-disable-line react-hooks/exhaustive-deps

    const pageable =
      selectors.canGo(state, 'next') || selectors.canGo(state, 'prev')
    const viewportContext = React.useMemo(() => ({ grow }), [grow])
    return (
      <ViewportContext.Provider value={viewportContext}>
        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          data-expandable-viewport=""
          data-status={state.status}
          data-nested={ctx.depth > 0 ? '' : undefined}
          data-stack={
            covered === 0 ? undefined : covered === 1 ? 'behind' : 'hidden'
          }
          data-peek={
            state.status === 'open' && state.peek ? state.peek : undefined
          }
          data-sheet={state.status === 'open' ? state.sheet : undefined}
          data-dragging={dragging ?? undefined}
          inert={covered > 0 || undefined}
          onClick={(e: React.MouseEvent<HTMLDivElement>) => {
            onClick?.(e)
            // A tap on the empty area around the cards closes, like tapping outside a sheet.
            if (!e.defaultPrevented && e.target === e.currentTarget) ctx.close()
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            display: 'flex',
            alignItems: 'stretch',
            gap: 'var(--expandable-gap, 12px)',
            overflowX: pageable ? 'auto' : 'hidden',
            overflowY: 'hidden',
            scrollSnapType: 'x mandatory',
            overscrollBehavior: 'contain',
            scrollbarWidth: 'none',
            paddingInline: `calc((100% - ${PANEL_WIDTH}) / 2)`,
            boxSizing: 'border-box',
            pointerEvents:
              state.status === 'open' && covered === 0 ? 'auto' : 'none',
            // Receding under a nested layer, in step with it opening or closing.
            transformOrigin: `50% ${CARD_TOP}`,
            transform: covered > 0 && !reduced ? RECEDED : undefined,
            opacity: covered > 1 ? 0 : undefined,
            // Two finished layers above: this one has faded out, so the browser skips rendering
            // it. Its DOM and scroll positions stay; nested layers are portals, so they're unaffected.
            contentVisibility: ctx.buried > 1 ? 'hidden' : undefined,
            transition: `transform ${covered > 0 ? duration.open : duration.close}ms ${EASE_CARD}, opacity ${reduced ? 200 : covered > 0 ? duration.open : duration.close}ms ${EASE_OUT}`,
            ...style,
          }}
          {...props}>
          {children}
        </div>
      </ViewportContext.Provider>
    )
  },
)

/* ────────────────────────────── Panel ────────────────────────────── */

export interface PanelProps extends React.HTMLAttributes<HTMLDivElement> {
  index: number
  asChild?: boolean
  /**
   * Render this panel's content even when it is far from the active one. By default only
   * the active panel and its two neighbours render content (the others keep their slot,
   * so paging and snapping are unaffected), which keeps opening cheap for long lists.
   */
  keepMounted?: boolean
}

/**
 * A pager slot holding the visual card. Props go to the card. The card is as wide as the
 * window and clipped down to the slot, so growing to full screen is a clip-path change,
 * never a reflow. Pad content with `var(--expandable-inset)` to keep it inside the card.
 */
const Panel = React.forwardRef<HTMLDivElement, PanelProps>(function Panel(
  {
    index,
    asChild,
    keepMounted = false,
    style,
    onClickCapture,
    children,
    ...props
  },
  forwardedRef,
) {
  const ctx = useCtx('Panel')
  const { panels, slots, state, send } = ctx
  const { grow } = React.useContext(ViewportContext)
  const registerCard = React.useCallback(
    (el: HTMLDivElement | null) => {
      if (el) panels.set(index, el)
      else panels.delete(index)
    },
    [index, panels],
  )
  const registerSlot = React.useCallback(
    (el: HTMLDivElement | null) => {
      if (el) slots.set(index, el)
      else slots.delete(index)
    },
    [index, slots],
  )
  const ref = useComposedRefs(forwardedRef, registerCard)
  const active = state.activeIndex === index
  const sheet = active ? selectors.sheet(state) : 'card'
  const growable = grow > 0 && sheet === 'card'
  const near =
    keepMounted ||
    state.activeIndex === null ||
    Math.abs(index - state.activeIndex) <= 1
  // With asChild the child element is the card itself, so it always renders; we only drop its children.
  const content = near
    ? children
    : asChild && React.isValidElement(children)
      ? React.cloneElement(children as React.ReactElement<AnyProps>, {
          children: null,
        })
      : null
  const item = React.useMemo(() => ({ index, kind: 'panel' as const }), [index])

  const Comp: any = asChild ? Slot : 'div'
  return (
    <div
      ref={registerSlot}
      data-expandable-slot=""
      style={{
        position: 'relative',
        flex: 'none',
        width: PANEL_WIDTH,
        scrollSnapAlign: 'center',
        scrollSnapStop: 'always',
        pointerEvents: 'none',
        zIndex: active ? 1 : 0,
      }}>
      {/* Resolves the card's CSS variables to px for the gesture math. */}
      <div
        data-expandable-probe=""
        aria-hidden
        style={{
          position: 'absolute',
          visibility: 'hidden',
          pointerEvents: 'none',
          width: CARD_RADIUS,
          height: CARD_TOP,
        }}
      />
      <ItemContext.Provider value={item}>
        <Comp
          ref={ref}
          id={ctx.ids.panel(index)}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${state.count}`}
          data-state={active ? 'active' : 'inactive'}
          data-position={selectors.position(state, index)}
          data-status={state.status}
          data-sheet={sheet}
          // Peeking neighbours are visible but not focusable.
          inert={!active || undefined}
          tabIndex={-1}
          onClickCapture={(e: React.MouseEvent<HTMLDivElement>) => {
            onClickCapture?.(e)
            // Tapping a peeking neighbour brings it to the centre instead of activating its content.
            if (!active && state.status === 'open') {
              e.preventDefault()
              e.stopPropagation()
              send({ type: 'SELECT', index })
            }
          }}
          style={{
            ...style,
            position: 'absolute',
            top: 0,
            left: `calc((${PANEL_WIDTH} - 100vw) / 2)`,
            width: '100vw',
            height: '100%',
            boxSizing: 'border-box',
            pointerEvents: 'auto',
            outline: 'none',
            ...REST_CARD,
            // A growable card doesn't scroll: vertical drags resize it, horizontal ones page.
            overflowY: growable ? 'hidden' : 'auto',
            overscrollBehavior: 'contain',
            touchAction: growable ? 'pan-x' : 'pan-y',
            '--expandable-inset': CARD_INSET,
          }}
          {...props}>
          {content}
        </Comp>
      </ItemContext.Provider>
    </div>
  )
})

/* ────────────────────────────── Close ────────────────────────────── */

export interface CloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

const Close = React.forwardRef<HTMLButtonElement, CloseProps>(function Close(
  { asChild, onClick, ...props },
  ref,
) {
  const ctx = useCtx('Close')
  const Comp: any = asChild ? Slot : 'button'
  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : 'button'}
      aria-label="Close"
      data-expandable-close=""
      {...props}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e)
        if (!e.defaultPrevented) ctx.close()
      }}
    />
  )
})

/* ────────────────────────────── Prev / Next ────────────────────────────── */

export interface NavProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

function createNav(side: Side) {
  const label = side === 'next' ? 'Next item' : 'Previous item'
  return React.forwardRef<HTMLButtonElement, NavProps>(function Nav(
    { asChild, onClick, onPointerEnter, onPointerLeave, ...props },
    ref,
  ) {
    const ctx = useCtx(side === 'next' ? 'Next' : 'Prev')
    const { state, send } = ctx
    const enabled = selectors.canGo(state, side) && ctx.covered === 0
    const Comp: any = asChild ? Slot : 'button'
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : 'button'}
        aria-label={label}
        disabled={!enabled}
        data-side={side}
        data-status={state.status}
        data-disabled={enabled ? undefined : ''}
        data-peeking={
          state.status === 'open' && state.peek === side ? '' : undefined
        }
        {...props}
        onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
          onClick?.(e)
          if (!e.defaultPrevented)
            send({ type: side === 'next' ? 'NEXT' : 'PREV' })
        }}
        onPointerEnter={(e: React.PointerEvent<HTMLButtonElement>) => {
          onPointerEnter?.(e)
          if (e.pointerType === 'mouse') send({ type: 'PEEK', side })
        }}
        onPointerLeave={(e: React.PointerEvent<HTMLButtonElement>) => {
          onPointerLeave?.(e)
          send({ type: 'PEEK_END' })
        }}
      />
    )
  })
}

const Prev = createNav('prev')
const Next = createNav('next')

/* ────────────────────────────── Export ────────────────────────────── */

export const ExpandableList = {
  Root,
  Trigger,
  Shared,
  Portal,
  Backdrop,
  Viewport,
  Panel,
  Content,
  Reveal,
  Close,
  Prev,
  Next,
}
export {
  Root,
  Trigger,
  Shared,
  Portal,
  Backdrop,
  Viewport,
  Panel,
  Content,
  Reveal,
  Close,
  Prev,
  Next,
}

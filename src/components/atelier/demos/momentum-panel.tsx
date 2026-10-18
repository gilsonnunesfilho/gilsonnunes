'use client'

import {
  ArrowLineDownIcon,
  DotsSixVerticalIcon,
  EyeSlashIcon,
  StackIcon,
} from '@/components/icon'
import { cn } from '@/utils/cn'
import { haptic } from '@/utils/haptics'
import {
  animate,
  AnimatePresence,
  motion,
  MotionConfig,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from 'motion/react'
import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from 'react'
import { flushSync } from 'react-dom'
import {
  type Bounds,
  CORNER_NAMES,
  corners,
  landingCorner,
  nearestCorner,
  type Point,
  releaseVelocity,
  rubberBand,
  type Sample,
  stepCorner,
} from './momentum-panel-physics'
import { FLOOR, LAYERS } from './momentum-panel-plan'

/** Pixels between the panel and the viewer's edges at rest */
const INSET = 12
/** The settle inherits the throw, so it never starts from a standstill */
const SETTLE = { type: 'spring', duration: 0.5, bounce: 0.2 } as const
const EASE_OUT = [0.23, 1, 0.32, 1] as const
const FADE = { duration: 0.2, ease: EASE_OUT }
/** Pixels a press travels before it becomes a drag, so taps still reach the list */
const SLOP = 4
/** Pixels the finger pulls past the bottom edge before letting go tucks the panel away */
const TRAY_PULL = 64
/** Raw pixels past the bottom edge a tucked panel sinks toward */
const SINK = 160
/** Pixels from the target that count as landed, for the haptic tick */
const LANDED = 3

type Drag = {
  id: number
  start: Point
  /** Where the panel was when caught, before any rubber-banding */
  from: Point
  moved: boolean
  /** Caught mid-settle: a plain tap still has to finish the trip */
  settling: boolean
  samples: Sample[]
}

type Tray = 'hidden' | 'near' | 'armed'

/** A floating panel over a scan that you throw into a corner, like picture-in-picture */
export function MomentumPanel() {
  const hintId = useId()
  // Settled corner only: during a drag the panel lives in motion values, never in state
  const [corner, setCorner] = useState(0)
  const [tray, setTray] = useState<Tray>('hidden')
  const [collapsed, setCollapsed] = useState(false)
  const [hidden, setHidden] = useState<string[]>([])
  const reduce = useReducedMotion()

  const stage = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const header = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLButtonElement>(null)
  const drag = useRef<Drag | null>(null)
  const bounds = useRef<Bounds>({ width: 0, height: 0, maxX: 0, maxY: 0 })
  const suppressClick = useRef(false)

  // Where the finger has put the panel, and where it shows after the edges push back
  const rawX = useMotionValue(INSET)
  const rawY = useMotionValue(INSET)
  const x = useMotionValue(INSET)
  const y = useMotionValue(INSET)
  const scale = useMotionValue(1)
  const opacity = useMotionValue(1)
  const transform = useMotionTemplate`translate3d(${x}px, ${y}px, 0) scale(${scale})`

  function measure() {
    const s = stage.current
    const p = panel.current
    if (!s || !p) return
    bounds.current = {
      width: s.clientWidth,
      height: s.clientHeight,
      maxX: s.clientWidth - p.offsetWidth,
      maxY: s.clientHeight - p.offsetHeight,
    }
  }

  /** Rubber-bands the raw position into the viewer; the spring overshoots through it too */
  function show() {
    const b = bounds.current
    x.set(rubberBand(rawX.get(), 0, b.maxX, b.width))
    y.set(rubberBand(rawY.get(), 0, b.maxY, b.height))
  }

  const onResize = useEffectEvent(() => {
    measure()
    if (!drag.current && !collapsed) {
      const spot = corners(bounds.current, INSET)[corner]
      rawX.stop()
      rawY.stop()
      rawX.jump(spot.x)
      rawY.jump(spot.y)
    }
    show()
  })

  const onRawChange = useEffectEvent(show)

  useEffect(() => {
    const offX = rawX.on('change', onRawChange)
    const offY = rawY.on('change', onRawChange)
    const observer = new ResizeObserver(onResize)
    if (stage.current) observer.observe(stage.current)
    if (panel.current) observer.observe(panel.current)
    return () => {
      offX()
      offY()
      observer.disconnect()
    }
  }, [rawX, rawY])

  // The sheet listens for touches to page and dismiss; a throw must not reach it
  useEffect(() => {
    const el = panel.current
    const stop = (e: TouchEvent) => e.stopPropagation()
    el?.addEventListener('touchstart', stop, { passive: true })
    return () => el?.removeEventListener('touchstart', stop)
  }, [])

  /**
   * Springs to a corner from wherever the panel is, carrying `velocity` in px/ms.
   * Without one, Motion keeps whatever speed the panel already has
   */
  function settle(to: number, velocity?: Point) {
    setCorner(to)
    const spot = corners(bounds.current, INSET)[to]
    if (reduce) {
      rawX.jump(spot.x)
      rawY.jump(spot.y)
      animate(opacity, [0, 1], FADE)
      haptic()
      return
    }
    let landed = false
    const onUpdate = () => {
      if (landed) return
      if (Math.hypot(rawX.get() - spot.x, rawY.get() - spot.y) > LANDED) return
      landed = true
      haptic()
    }
    // Motion takes velocity per second
    const vx = velocity && { velocity: velocity.x * 1000 }
    const vy = velocity && { velocity: velocity.y * 1000 }
    animate(rawX, spot.x, { ...SETTLE, ...vx, onUpdate })
    animate(rawY, spot.y, { ...SETTLE, ...vy, onUpdate })
  }

  /** Sinks the panel into the tray and leaves a pill in its place */
  function collapse(velocity: Point = { x: 0, y: 0 }) {
    const hadFocus = panel.current?.contains(document.activeElement)
    flushSync(() => {
      setCollapsed(true)
      setTray('hidden')
    })
    if (hadFocus) pill.current?.focus()
    haptic()
    const b = bounds.current
    animate(opacity, 0, FADE)
    if (reduce) return
    animate(scale, 0.85, FADE)
    // Aims below the edge, so it keeps sinking (rubber-banded) while it fades
    animate(rawX, b.maxX / 2, { ...SETTLE, velocity: velocity.x * 1000 })
    animate(rawY, b.maxY + SINK, { ...SETTLE, velocity: velocity.y * 1000 })
  }

  function restore() {
    const hadFocus = document.activeElement === pill.current
    flushSync(() => setCollapsed(false))
    measure()
    if (hadFocus) header.current?.focus()
    animate(opacity, 1, FADE)
    animate(scale, 1, FADE)
    // Rises out of the tray back to the corner it left
    settle(corner)
  }

  /** `pull` is how far the finger has taken the panel past the bottom edge */
  function updateTray(pull: number) {
    const next: Tray = pull > TRAY_PULL ? 'armed' : pull > 0 ? 'near' : 'hidden'
    if (next === tray) return
    if (next === 'armed') haptic()
    setTray(next)
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (collapsed || (e.pointerType === 'mouse' && e.button !== 0)) return
    const settling = rawX.isAnimating() || rawY.isAnimating()
    // Catch it where it is: stopping keeps the current value, so the drag picks up from there
    rawX.stop()
    rawY.stop()
    measure()
    suppressClick.current = false
    drag.current = {
      id: e.pointerId,
      start: { x: e.clientX, y: e.clientY },
      from: { x: rawX.get(), y: rawY.get() },
      moved: false,
      settling,
      samples: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }],
    }
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    d.samples.push({ t: e.timeStamp, x: e.clientX, y: e.clientY })
    if (d.samples.length > 16) d.samples.shift()
    const dx = e.clientX - d.start.x
    const dy = e.clientY - d.start.y
    if (!d.moved) {
      if (Math.hypot(dx, dy) < SLOP) return
      d.moved = true
      // Capture only once it is a drag, so a tap still clicks the row under it
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    rawX.set(d.from.x + dx)
    rawY.set(d.from.y + dy)
    updateTray(d.from.y + dy - bounds.current.maxY)
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>, cancelled = false) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    const here = { x: rawX.get(), y: rawY.get() }
    const spots = corners(bounds.current, INSET)
    if (!d.moved) {
      if (d.settling) settle(nearestCorner(here, spots), { x: 0, y: 0 })
      return
    }
    suppressClick.current = true
    d.samples.push({ t: e.timeStamp, x: e.clientX, y: e.clientY })
    const velocity = cancelled ? { x: 0, y: 0 } : releaseVelocity(d.samples)
    if (tray === 'armed' && !cancelled) {
      collapse(velocity)
      return
    }
    setTray('hidden')
    settle(landingCorner(here, velocity, spots), velocity)
  }

  /** A drag that ends over a row must not toggle it */
  function onClickCapture(e: MouseEvent) {
    if (!suppressClick.current) return
    suppressClick.current = false
    e.preventDefault()
    e.stopPropagation()
  }

  function onHeaderKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget || !e.key.startsWith('Arrow')) return
    e.preventDefault()
    const next = stepCorner(corner, e.key)
    if (next === corner) return
    measure()
    // A new target mid-settle retargets the spring and keeps its speed
    settle(next)
  }

  function toggle(id: string) {
    haptic()
    setHidden((ids) =>
      ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id],
    )
  }

  const shown = LAYERS.filter((layer) => !hidden.includes(layer.id))
  const elements = shown.reduce((sum, layer) => sum + layer.count, 0)

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid gap-3">
        {/* The viewer stays dark in both themes, so the scan's Model Colors read; the panel is regular UI */}
        <div
          ref={stage}
          className="relative h-[26rem] overflow-hidden rounded-xl bg-black bg-[radial-gradient(color-mix(in_srgb,var(--color-white)_9%,transparent)_1px,transparent_1px)] bg-size-[16px_16px] select-none sm:h-[28rem]">
          <svg
            aria-hidden
            viewBox="-6 -6 172 112"
            className="absolute inset-0 size-full"
            fill="none"
            strokeLinecap="round">
            <path
              d={FLOOR.d}
              stroke={FLOOR.color}
              strokeWidth={0.6}
              opacity={0.22}
            />
            {shown.flatMap((layer) =>
              layer.paths.map((path, i) => (
                <path
                  key={`${layer.id}-${i}`}
                  d={path.d}
                  stroke={path.color}
                  strokeWidth={path.width}
                  opacity={path.opacity}
                />
              )),
            )}
          </svg>

          {/* Where the panel tucks away; shows once you pull past the bottom edge */}
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            {tray !== 'hidden' && !collapsed && (
              <div
                className={cn(
                  'text-caption-1 bg-background-tertiary/90 rounded-full border border-dashed px-4 py-1.5 font-medium',
                  tray === 'armed'
                    ? 'border-mint text-mint'
                    : 'border-gray text-label-secondary',
                )}>
                {tray === 'armed'
                  ? 'Let go to tuck away'
                  : 'Pull down to tuck away'}
              </div>
            )}
            <AnimatePresence>
              {collapsed && (
                <motion.button
                  ref={pill}
                  type="button"
                  initial={{
                    opacity: 0,
                    transform: 'translateY(8px) scale(0.96)',
                  }}
                  animate={{
                    opacity: 1,
                    transform: 'translateY(0px) scale(1)',
                  }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={FADE}
                  onClick={restore}
                  className="text-footnote bg-background-tertiary ring-separator focus-visible:ring-mint pointer-events-auto flex items-center gap-2 rounded-full py-1.5 pr-3.5 pl-3 font-medium shadow-[0_8px_24px_rgb(0_0_0/0.35)] ring-1 focus-visible:ring-2 focus-visible:outline-none">
                  <StackIcon className="size-4" />
                  Classifications
                  <span className="text-label-secondary tabular-nums">
                    {elements}
                  </span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          <motion.div
            ref={panel}
            inert={collapsed}
            style={{ transform, opacity }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => onPointerUp(e)}
            onPointerCancel={(e) => onPointerUp(e, true)}
            onClickCapture={onClickCapture}
            className={cn(
              'bg-background-tertiary/90 ring-separator absolute top-0 left-0 w-48 origin-bottom touch-none rounded-xl shadow-[0_10px_30px_rgb(0_0_0/0.4)] ring-1 will-change-transform sm:w-60',
              collapsed && 'pointer-events-none',
            )}>
            <div
              ref={header}
              tabIndex={0}
              role="group"
              aria-roledescription="movable panel"
              aria-label={`Classifications, ${CORNER_NAMES[corner].toLowerCase()}`}
              aria-describedby={hintId}
              onKeyDown={onHeaderKeyDown}
              className="focus-visible:ring-mint flex cursor-grab items-center gap-1.5 rounded-t-xl py-2 pr-1.5 pl-2 focus-visible:ring-2 focus-visible:outline-none active:cursor-grabbing">
              <DotsSixVerticalIcon
                aria-hidden
                weight="bold"
                className="text-label-tertiary size-4 shrink-0"
              />
              <span className="text-subhead flex-1 truncate font-semibold">
                Classifications
              </span>
              <span className="text-caption-1 text-label-secondary tabular-nums">
                {elements}
              </span>
              <button
                type="button"
                aria-label="Tuck away"
                onClick={() => collapse()}
                className="text-label-secondary hover:bg-fill-tertiary focus-visible:ring-mint grid size-7 place-items-center rounded-lg focus-visible:ring-2 focus-visible:outline-none">
                <ArrowLineDownIcon className="size-4" />
              </button>
            </div>
            <span id={hintId} className="sr-only">
              Arrow keys move the panel to another corner.
            </span>

            <fieldset className="border-separator grid border-t p-1.5">
              <legend className="sr-only">Show in viewer</legend>
              {LAYERS.map((layer) => {
                const on = !hidden.includes(layer.id)
                return (
                  <label
                    key={layer.id}
                    className="hover:bg-fill-tertiary has-focus-visible:ring-mint flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 has-focus-visible:ring-2">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={on}
                      onChange={() => toggle(layer.id)}
                    />
                    <span
                      aria-hidden
                      className="size-2.5 shrink-0 rounded-full"
                      // The hairline keeps Architecture's near-white visible on a light panel
                      style={
                        on
                          ? {
                              background: layer.color,
                              boxShadow:
                                'inset 0 0 0 1px var(--color-separator)',
                            }
                          : {
                              boxShadow:
                                'inset 0 0 0 1.5px var(--color-gray-2)',
                            }
                      }
                    />
                    <span
                      className={cn(
                        'text-footnote flex-1 truncate',
                        !on && 'text-label-tertiary',
                      )}>
                      {layer.label}
                    </span>
                    {on ? (
                      <span className="text-caption-1 text-label-secondary tabular-nums">
                        {layer.count}
                      </span>
                    ) : (
                      <EyeSlashIcon
                        aria-hidden
                        className="text-label-tertiary size-3.5"
                      />
                    )}
                  </label>
                )
              })}
            </fieldset>
          </motion.div>

          <p role="status" className="sr-only">
            {collapsed
              ? 'Classifications tucked away'
              : `Classifications, ${CORNER_NAMES[corner].toLowerCase()}`}
          </p>
        </div>

        <p className="text-footnote text-label-secondary text-pretty">
          Throw the panel and it settles in the nearest corner. Pull it down
          past the edge to tuck it away.
        </p>
      </div>
    </MotionConfig>
  )
}

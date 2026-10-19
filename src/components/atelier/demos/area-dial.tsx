'use client'

import { cn } from '@/utils/cn'
import { haptic } from '@/utils/haptics'
import {
  animate,
  motion,
  MotionConfig,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from 'motion/react'
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from 'react'
import {
  BANDS,
  DECADE,
  MAX_AREA,
  MIN_AREA,
  POWER,
  SQM,
  TIME_CONSTANT,
  bandOf,
  bandStep,
  detentsBelow,
  follow,
  formatArea,
  formatCompact,
  formatRange,
  landing,
  positionOf,
  readout,
  stepArea,
  ticks,
  unfollow,
  type Tick,
} from './area-dial-math'

/** Where the demo opens: in Medium */
const START = 40_000
/** Rare jumps (band tap): a quick spring */
const SNAP = { type: 'spring', visualDuration: 0.3, bounce: 0.15 } as const
/** The ends: a firm spring with a small bounce */
const BOUNCE = { bounceStiffness: 400, bounceDamping: 36 } as const
/** Pixels the ruler nudges when a key pushes against an end */
const NUDGE = 8
/** Milliseconds without wheel events before a trackpad swipe settles */
const WHEEL_IDLE = 140
/** Room for the first and last labels */
const PAD = 28
const WIDTH = 5 * DECADE + 2 * PAD
const HEIGHT = 64

type Unit = 'sqft' | 'sqm'

/** A sideways picker on a log scale, with detents where the size bands meet */
export function AreaDial() {
  const reduceMotion = useReducedMotion()
  const [unit, setUnit] = useState<Unit>('sqft')
  // The value under the notch: the readout, the band and aria all read this
  const [area, setArea] = useState(START)

  const factor = unit === 'sqm' ? SQM : 1
  const unitLabel = unit === 'sqm' ? 'm²' : 'sq ft'
  const end = positionOf(MAX_AREA)
  const detents = detentsBelow()
  const band = bandOf(area)

  // Ruler position in pixels; drag, momentum and bounce never touch React state
  const pos = useMotionValue(positionOf(START))
  const transform = useTransform(pos, (x) => `translateX(${-x}px)`)

  const viewport = useRef<HTMLDivElement>(null)
  const drag = useRef<{
    x: number
    from: number
    size: number
    moved: boolean
  } | null>(null)
  /** An exact value set on purpose (keys, chip, band); rounding leaves it be */
  const pinned = useRef<number | null>(null)
  const lastBand = useRef(bandOf(START).id)

  function show(next: number) {
    setArea(next)
    const id = bandOf(next).id
    // A tick per band crossed, where the browser supports it
    if (id !== lastBand.current) haptic()
    lastBand.current = id
  }

  useMotionValueEvent(pos, 'change', (x) => {
    if (pinned.current === null) show(readout(x, MAX_AREA, factor))
  })

  /** Coast with the release velocity, then come to rest on a round value */
  function glide(velocity: number) {
    animate(pos, pos.get(), {
      type: 'inertia',
      velocity,
      power: POWER,
      timeConstant: TIME_CONSTANT,
      min: 0,
      max: end,
      modifyTarget: (ideal) => landing(ideal, MAX_AREA, factor),
      ...BOUNCE,
    })
  }

  /** Rare jumps animate; the readout shows the destination straight away */
  function moveTo(target: number) {
    pos.stop()
    pinned.current = target
    show(target)
    if (reduceMotion) pos.jump(positionOf(target))
    else animate(pos, positionOf(target), SNAP)
  }

  /** Keys are frequent: the ruler jumps, except for a nudge against an end */
  function stepTo(next: number, direction: 1 | -1) {
    pos.stop()
    pinned.current = next
    if (next !== area) {
      show(next)
      pos.jump(positionOf(next))
    } else if (!reduceMotion) {
      const x = positionOf(next)
      animate(pos, [x, x + direction * NUDGE, x], {
        duration: 0.25,
        ease: [0.23, 1, 0.32, 1],
      })
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const keys: Record<string, [number, 1 | -1]> = {
      ArrowRight: [stepArea(area, 1, MAX_AREA, factor), 1],
      ArrowUp: [stepArea(area, 1, MAX_AREA, factor), 1],
      ArrowLeft: [stepArea(area, -1, MAX_AREA, factor), -1],
      ArrowDown: [stepArea(area, -1, MAX_AREA, factor), -1],
      PageUp: [bandStep(area, 1), 1],
      PageDown: [bandStep(area, -1), -1],
      Home: [MIN_AREA, -1],
      End: [MAX_AREA, 1],
    }
    const key = keys[e.key]
    if (!key) return
    e.preventDefault()
    stepTo(...key)
  }

  /** Drag with mouse, touch or pen; grabbing mid-coast catches it where it is */
  const dial = {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      pos.stop()
      const size = e.currentTarget.clientWidth
      drag.current = {
        x: e.clientX,
        from: unfollow(pos.get(), end, size, detents),
        size,
        moved: false,
      }
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      const d = drag.current
      if (!d) return
      const dx = d.x - e.clientX
      if (!d.moved && Math.abs(dx) < 3) return
      d.moved = true
      pinned.current = null
      pos.set(follow(d.from + dx, end, d.size, detents))
    },
    onPointerUp: () => letGo(),
    onPointerCancel: () => letGo(),
  }

  function letGo() {
    const d = drag.current
    drag.current = null
    if (!d) return
    // A tap keeps an exact value, finishing any jump it interrupted
    if (!d.moved && pinned.current !== null) moveTo(pinned.current)
    else glide(d.moved ? pos.getVelocity() : 0)
  }

  // Trackpads: a horizontal swipe turns the dial, then it settles when idle
  const onWheel = useEffectEvent((dx: number) => {
    pos.stop()
    pinned.current = null
    const size = viewport.current?.clientWidth ?? 320
    const raw = unfollow(pos.get(), end, size, detents) + dx
    pos.set(follow(raw, end, size, detents))
  })
  const onWheelEnd = useEffectEvent(() => glide(0))

  // The sheet listens for touches to page and dismiss; a drag must not reach it
  useEffect(() => {
    const el = viewport.current
    if (!el) return
    let idle: ReturnType<typeof setTimeout> | undefined
    const stop = (e: TouchEvent) => e.stopPropagation()
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      onWheel(e.deltaX)
      clearTimeout(idle)
      idle = setTimeout(() => onWheelEnd(), WHEEL_IDLE)
    }
    el.addEventListener('touchstart', stop, { passive: true })
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      clearTimeout(idle)
      el.removeEventListener('touchstart', stop)
      el.removeEventListener('wheel', wheel)
    }
  }, [])

  const shown = formatArea(area, factor)

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto grid w-full max-w-xl gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-subhead font-medium">Floor area</h3>
          <Segmented
            label="Unit"
            value={unit}
            onChange={setUnit}
            options={[
              { value: 'sqft', label: 'ft²' },
              { value: 'sqm', label: 'm²' },
            ]}
          />
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <p className="flex items-baseline gap-1.5">
            <span className="text-large-title font-semibold tracking-tight tabular-nums">
              {shown}
            </span>
            <span className="text-body text-label-secondary">{unitLabel}</span>
          </p>
          <span className="text-subhead text-label-secondary font-medium">
            {band.label}
          </span>
        </div>

        <div
          ref={viewport}
          role="slider"
          tabIndex={0}
          aria-label="Floor area"
          aria-orientation="horizontal"
          aria-valuemin={Math.round(MIN_AREA / factor)}
          aria-valuemax={Math.round(MAX_AREA / factor)}
          aria-valuenow={Math.round(area / factor)}
          aria-valuetext={`${shown} square ${unit === 'sqm' ? 'meters' : 'feet'}, ${band.label}`}
          onKeyDown={onKeyDown}
          {...dial}
          className="squircle-xl relative -mx-4 cursor-grab touch-none overflow-hidden select-none active:cursor-grabbing md:-mx-2"
          style={{ height: HEIGHT }}>
          <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,black_18%,black_82%,transparent)]">
            <motion.div
              className="absolute top-0 left-1/2"
              style={{ transform }}>
              <Ruler factor={factor} />
            </motion.div>
          </div>
          {/* The notch: fixed, the ruler slides under it */}
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 left-1/2 flex -translate-x-1/2 flex-col items-center">
            <svg viewBox="0 0 12 7" className="fill-brown w-3">
              <path d="M0 0H12L6 7Z" />
            </svg>
            <div className="bg-brown squircle-full h-9 w-0.5" />
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1">
          {BANDS.map((b) => {
            const on = b.id === band.id
            return (
              <button
                key={b.id}
                type="button"
                aria-current={on || undefined}
                onClick={() => moveTo(b.min)}
                className={cn(
                  'grid gap-0.5 squircle-lg px-1 py-1.5 text-center',
                  on && 'bg-fill-tertiary',
                )}>
                <span
                  className={cn(
                    'text-footnote font-medium whitespace-nowrap',
                    on ? 'text-label' : 'text-label-secondary',
                  )}>
                  {b.label}
                </span>
                <span className="text-caption-2 text-label-secondary tabular-nums">
                  {formatRange(b, factor)}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </MotionConfig>
  )
}

/** Static ticks and labels; only its transform changes while you drag */
function Ruler({ factor }: { factor: number }) {
  return (
    <svg
      aria-hidden
      width={WIDTH}
      height={HEIGHT}
      viewBox={`${-PAD} 0 ${WIDTH} ${HEIGHT}`}
      className="block"
      style={{ marginLeft: -PAD }}>
      <TickMarks ticks={ticks(factor)} />
      {/* Band boundaries, where the dial sticks */}
      {detentsBelow().map((x) => (
        <rect
          key={x}
          x={px(x - 1)}
          y={8}
          width={2}
          height={34}
          rx={1}
          className="fill-brown"
        />
      ))}
    </svg>
  )
}

/** Rounds a rendered position: log10 can differ in the last digit between server and browser */
const px = (n: number) => Math.round(n * 100) / 100

const TICK = {
  decade: { y2: 34, className: 'stroke-label', width: 1.5 },
  major: { y2: 28, className: 'stroke-label', width: 1.25 },
  mid: { y2: 22, className: 'stroke-label-secondary', width: 1 },
  minor: { y2: 17, className: 'stroke-label-tertiary', width: 1 },
} as const

function TickMarks({ ticks }: { ticks: Tick[] }) {
  return ticks.map((t) => {
    const style = TICK[t.kind]
    const labelled = t.kind === 'decade' || t.kind === 'major'
    return (
      <g key={t.x}>
        <line
          x1={t.x}
          x2={t.x}
          y1={10}
          y2={style.y2}
          className={style.className}
          strokeWidth={style.width}
        />
        {labelled && (
          <text
            x={t.x}
            y={HEIGHT - 8}
            textAnchor="middle"
            className={cn(
              'text-[11px] tabular-nums',
              t.kind === 'decade'
                ? 'fill-label font-semibold'
                : 'fill-label-secondary',
            )}>
            {formatCompact(t.value)}
          </text>
        )}
      </g>
    )
  })
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  const name = useId()
  return (
    <fieldset className="bg-fill-tertiary squircle-lg flex p-0.5">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            'text-footnote cursor-pointer squircle-md px-2.5 py-1 font-medium focus-ring-within',
            option.value === value
              ? 'bg-[light-dark(var(--color-white),var(--color-gray-2))] shadow-[0_1px_3px_rgb(0_0_0/0.12)]'
              : 'text-label-secondary',
          )}>
          <input
            type="radio"
            name={name}
            className="sr-only"
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  )
}

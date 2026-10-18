'use client'

import { cn } from '@/utils/cn'
import { motion, MotionConfig } from 'motion/react'
import { type PointerEvent, useEffect, useId, useRef, useState } from 'react'

/** Pixels between floor plates at rest */
const GAP = 26
/** Pixels between floor plates while the pointer is over the stack */
const EXPLODED_GAP = 40
/** Pixels the levels above the focused one rise to reveal it */
const LIFT = 116
const SPRING = { type: 'spring', duration: 0.45, bounce: 0.15 } as const
/** Ghosting and highlights: short, so a fast scrub never lags behind the finger */
const FADE = 'duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]'

type Level = {
  code: string
  name: string
  /** Metres from the ground floor */
  elevation: number
  area: number
  rooms: number
  /** Walls drawn in a 120×80 plan */
  walls: string
  /** Ducts and pipes, themed like the viewer's MEP categories */
  systems: string
}

/** Stairs and lift, in the same place on every floor */
const CORE =
  'M86 2V28H118M90 6H100M90 9.5H100M90 13H100M90 16.5H100M90 20H100M90 23.5H100M104 7H114V24H104ZM104 7L114 24M114 7L104 24'

/** Bottom to top */
const LEVELS: Level[] = [
  {
    code: 'B1',
    name: 'Basement',
    elevation: -3.6,
    area: 6120,
    rooms: 3,
    walls:
      'M14 2V18M26 2V18M38 2V18M50 2V18M62 2V18M14 78V62M26 78V62M38 78V62M50 78V62M62 78V62M74 78V62M86 50H118M86 50V58M86 70V78',
    systems: 'M92 56H112M92 61H112M92 66H108V72',
  },
  {
    code: 'L0',
    name: 'Ground Floor',
    elevation: 0,
    area: 5940,
    rooms: 6,
    walls:
      'M2 46H22M32 46H52M28 46V78M52 46V78M60 2V30M60 40V60M60 70V78M60 46H74M84 46H118M86 28V38',
    systems: 'M8 40H56M64 40H112V34',
  },
  {
    code: 'L1',
    name: 'Level 1',
    elevation: 4.2,
    area: 5120,
    rooms: 9,
    walls:
      'M2 36H40M50 36H118M2 46H70M80 46H118M28 2V26M58 2V36M28 46V78M58 46V78M88 46V78',
    systems: 'M8 41H112M20 41V30M48 41V30M74 41V52M100 41V52',
  },
  {
    code: 'L2',
    name: 'Level 2',
    elevation: 7.8,
    area: 4690,
    rooms: 5,
    walls:
      'M2 52H34M44 52H62M62 52V78M34 52V78M62 30V42M62 2V20M70 30H86M2 30H40',
    systems: 'M10 44H80V36M52 44V60',
  },
]

const TOTAL_AREA = LEVELS.reduce((sum, level) => sum + level.area, 0)

/** An exploded view of a building: pick a floor and the ones above lift off */
export function LevelStack() {
  const name = useId()
  // One state for hover, scrub, tap and keyboard: whatever you point at is the level
  const [active, setActive] = useState(1)
  const [exploded, setExploded] = useState(false)
  const level = LEVELS[active]

  const scrubbed = useRef<number | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)

  // The sheet listens for touches to page and dismiss; a scrub must not reach it
  useEffect(() => {
    const stop = (e: TouchEvent) => e.stopPropagation()
    const targets = [stage.current, list.current]
    for (const el of targets)
      el?.addEventListener('touchstart', stop, { passive: true })
    return () => {
      for (const el of targets) el?.removeEventListener('touchstart', stop)
    }
  }, [])

  /** Touch and pen: press and slide across floors or rows, as if hovering */
  const scrub = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.pointerType === 'mouse') return
      e.currentTarget.setPointerCapture(e.pointerId)
      scrubbed.current = null
      setExploded(true)
      track(e)
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) track(e)
    },
    onPointerUp: () => endScrub(),
    onPointerCancel: () => endScrub(),
  }

  function track(e: PointerEvent<HTMLElement>) {
    const target = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>('[data-level]')
    // Between floors keeps the last one, so the gaps never flicker
    if (!target) return
    const i = Number(target.dataset.level)
    if (i === scrubbed.current) return
    // A light tick per floor, where the browser supports it
    if (scrubbed.current !== null) navigator.vibrate?.(8)
    scrubbed.current = i
    setActive(i)
  }

  function endScrub() {
    scrubbed.current = null
    setExploded(false)
  }

  const gap = exploded ? EXPLODED_GAP : GAP
  const height =
    (LEVELS.length - 1) * gap + (active < LEVELS.length - 1 ? LIFT : 0)

  return (
    <MotionConfig reducedMotion="user" transition={SPRING}>
      <div className="grid w-full items-center gap-6 md:grid-cols-[1fr_15rem]">
        <div
          ref={stage}
          aria-hidden
          className="relative h-72 touch-none overflow-hidden select-none sm:h-88"
          style={{ perspective: 2400 }}
          {...scrub}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') setExploded(true)
          }}
          onPointerLeave={() => setExploded(false)}>
          <div
            className="absolute top-1/2 left-1/2 size-0 scale-75 sm:scale-100"
            style={{
              transformStyle: 'preserve-3d',
              transform: 'translateY(-0.75rem) rotateX(58deg) rotateZ(-38deg)',
            }}>
            <motion.div
              initial={false}
              animate={{
                transform: `translateZ(${-height / 2 - 28}px)`,
                opacity: exploded ? 0.6 : 1,
              }}
              className="absolute -top-28 -left-40 h-56 w-80 rounded-[50%] bg-[radial-gradient(closest-side,rgb(0_0_0/0.22),transparent)]"
            />
            {LEVELS.map((plate, i) => (
              <Plate
                key={plate.code}
                index={i}
                level={plate}
                z={i * gap + (i > active ? LIFT : 0) - height / 2}
                state={i === active ? 'focus' : i > active ? 'ghost' : 'rest'}
                onHover={() => setActive(i)}
              />
            ))}
          </div>
        </div>

        <fieldset className="grid gap-4">
          <legend className="text-subhead text-label-secondary mb-3 tabular-nums">
            {LEVELS.length} levels · {TOTAL_AREA.toLocaleString('en-US')} sq ft
          </legend>
          <div ref={list} className="grid touch-none select-none" {...scrub}>
            {LEVELS.map((row, i) => ({ row, i }))
              .toReversed()
              .map(({ row, i }) => (
                <label
                  key={row.code}
                  data-level={i}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') setActive(i)
                  }}
                  className="has-focus-visible:ring-teal relative isolate flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 has-focus-visible:ring-2">
                  <input
                    type="radio"
                    name={name}
                    className="sr-only"
                    checked={i === active}
                    onChange={() => setActive(i)}
                  />
                  {i === active && (
                    <span className="bg-fill-tertiary absolute inset-0 -z-10 rounded-xl" />
                  )}
                  <span
                    className={cn(
                      'text-caption-1 grid h-6 w-8 place-items-center rounded-md font-semibold tabular-nums',
                      i === active
                        ? 'bg-teal text-black'
                        : 'bg-fill-secondary text-label-secondary',
                    )}>
                    {row.code}
                  </span>
                  <span className="text-subhead flex-1 font-medium">
                    {row.name}
                  </span>
                  <span className="text-footnote text-label-secondary tabular-nums">
                    {formatElevation(row.elevation)}
                  </span>
                </label>
              ))}
          </div>

          <dl className="border-separator grid grid-cols-2 gap-3 border-t pt-4">
            <Readout
              label="Area"
              value={`${level.area.toLocaleString('en-US')} sq ft`}
            />
            <Readout label="Rooms" value={String(level.rooms)} />
          </dl>
        </fieldset>
      </div>
    </MotionConfig>
  )
}

type PlateState = 'focus' | 'rest' | 'ghost'

function Plate({
  index,
  level,
  z,
  state,
  onHover,
}: {
  index: number
  level: Level
  z: number
  state: PlateState
  onHover: () => void
}) {
  // Faces fade one by one: opacity on the plate itself would flatten its 3D edges
  const face = cn('transition-opacity', FADE, state === 'ghost' && 'opacity-20')

  return (
    // A full transform string runs on the compositor; the `z` shorthand would not
    <motion.div
      data-level={index}
      initial={false}
      animate={{ transform: `translateZ(${z}px)` }}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') onHover()
      }}
      className="absolute -top-20 -left-30 h-40 w-60"
      style={{ transformStyle: 'preserve-3d' }}>
      {/* Slab edges, hung under the floor */}
      <div
        className={cn(
          'bg-gray-3 absolute inset-x-0 top-full h-2 origin-top',
          face,
        )}
        style={{ transform: 'rotateX(-90deg)' }}
      />
      <div
        className={cn(
          'bg-gray-2 absolute inset-y-0 left-0 w-2 origin-left',
          face,
        )}
        style={{ transform: 'rotateY(90deg)' }}
      />
      <div
        className={cn(
          'absolute inset-0 rounded-[2px] bg-[light-dark(var(--color-gray-6),var(--color-gray-4))] shadow-[inset_0_0_0_1px_var(--color-separator)] transition-[box-shadow,opacity]',
          FADE,
          state === 'focus' && 'shadow-[inset_0_0_0_2px_var(--color-teal)]',
          face,
        )}>
        <svg
          viewBox="0 0 120 80"
          className="size-full"
          fill="none"
          strokeLinecap="square">
          <rect
            x="2"
            y="2"
            width="116"
            height="76"
            className="stroke-label"
            strokeWidth="2"
          />
          <path
            d={`${CORE}${level.walls}`}
            className={cn(
              'transition-colors',
              FADE,
              state === 'focus' ? 'stroke-label' : 'stroke-label-tertiary',
            )}
            strokeWidth="1.2"
          />
          <path
            d={level.systems}
            className={cn(
              'stroke-teal transition-opacity',
              FADE,
              state === 'focus' ? 'opacity-100' : 'opacity-0',
            )}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </motion.div>
  )
}

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-footnote text-label-secondary">{label}</dt>
      <dd className="text-subhead font-medium tabular-nums">{value}</dd>
    </div>
  )
}

function formatElevation(metres: number) {
  if (metres === 0) return '±0.00 m'
  return `${metres > 0 ? '+' : '−'}${Math.abs(metres).toFixed(2)} m`
}

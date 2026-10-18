'use client'

import { CheckIcon, PlayIcon, StopIcon } from '@/components/icon'
import { cn } from '@/utils/cn'
import { haptic } from '@/utils/haptics'
import * as RadixSlider from '@radix-ui/react-slider'
import { useReducedMotion } from 'motion/react'
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import {
  buildCloud,
  DISCIPLINES,
  easeInOutCubic,
  MAX_DELAY,
  type PlanLevel,
  pointProgress,
  SHADES,
  splitSubpaths,
} from './scan-to-plan-cloud'

/** Milliseconds per stage when Run plays the pipeline through */
const STAGE_MS = 1900
/** How quickly the scan catches up with the scrubber, in ms (time constant) */
const FOLLOW_MS = 140
/** Scrubber keyboard step, in stages */
const KEY_STEP = 0.25
/** The same scan on the server and every client */
const SEED = 2026

/** Braille Loader-style frames; paused on the first under reduced motion */
const SPINNER = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏'
const SPINNER_MS = 80

/** The viewer surface. Fixed dark, like the IPX viewer, so Model Colors read */
const VIEWER = '#141518'
/** Model Colors: viewer values, not UI tokens */
const MODEL = {
  architecture: [251, 251, 251],
  ducts: [101, 188, 253],
  piping: [237, 63, 63],
} as const
/** Raw scan intensities, darkest first */
const SCAN = [
  [84, 88, 96],
  [118, 123, 131],
  [158, 163, 170],
  [198, 202, 208],
] as const

/** The delivery timeline, in IPX's own words */
type Stage = { name: string; doing: string; detail: string }

/** Outer walls */
const OUTLINE = 'M2 2H118V78H2Z'
/** Stairs and lift, in the same place on every floor (from Level Stack) */
const CORE =
  'M86 2V28H118M90 6H100M90 9.5H100M90 13H100M90 16.5H100M90 20H100M90 23.5H100M104 7H114V24H104ZM104 7L114 24M114 7L104 24'

type Level = PlanLevel & { code: string; name: string; area: number }

/** The same building as Level Stack: its ground floor and Level 1 */
const LEVELS: Level[] = [
  {
    code: 'L0',
    name: 'Ground floor',
    area: 11240,
    walls: `${OUTLINE}${CORE}M2 46H22M32 46H52M28 46V78M52 46V78M60 2V30M60 40V60M60 70V78M60 46H74M84 46H118M86 28V38`,
    ducts: 'M8 40H56M64 40H112V34',
    piping: 'M6 52V74H24M90 74H114V52',
  },
  {
    code: 'L1',
    name: 'Level 1',
    area: 10630,
    walls: `${OUTLINE}${CORE}M2 36H40M50 36H118M2 46H70M80 46H118M28 2V26M58 2V36M28 46V78M58 46V78M88 46V78`,
    ducts: 'M8 41H112M20 41V30M48 41V30M74 41V52M100 41V52',
    piping: 'M6 74V52H22M84 74H64V56',
  },
]

const TOTAL_AREA = LEVELS.reduce((sum, level) => sum + level.area, 0)

const STAGES: Stage[] = [
  {
    name: 'Scan checked',
    doing: 'Checking the scan',
    detail: '1.2 GB · no gaps',
  },
  {
    name: 'Levels found',
    doing: 'Finding levels',
    detail: `${LEVELS.length} levels`,
  },
  {
    name: 'Model built',
    doing: 'Building the model',
    detail: 'Walls, ducts and piping',
  },
  {
    name: 'Floor plan drawn',
    doing: 'Drawing your floor plan',
    detail: `${LEVELS.length} levels · ${TOTAL_AREA.toLocaleString('en-US')} sq ft`,
  },
]
const LAST = STAGES.length - 1

type Kind = keyof typeof MODEL

/** Plan strokes, one per wall run, each with its turn to draw in */
const STROKES = LEVELS.map((level) => {
  const runs = (['architecture', 'ducts', 'piping'] as const).flatMap((kind) =>
    splitSubpaths(kind === 'architecture' ? level.walls : level[kind]).map(
      (d) => ({ d, kind }),
    ),
  )
  return runs.map((run, i) => ({
    ...run,
    delay: (i / runs.length) * MAX_DELAY,
  }))
})

const STROKE_WIDTH: Record<Kind, number> = {
  architecture: 1.1,
  ducts: 1.4,
  piping: 1.1,
}

const CLOUD = buildCloud(LEVELS, SEED)

/** Points grouped by colour, so a frame sets each fill once */
const BUCKETS = DISCIPLINES.flatMap((discipline, d) =>
  Array.from({ length: SHADES }, (_, shade) => {
    const indices: number[] = []
    for (let i = 0; i < CLOUD.count; i++)
      if (CLOUD.discipline[i] === d && CLOUD.shade[i] === shade) indices.push(i)
    return { discipline, shade, indices: Uint32Array.from(indices) }
  }),
)

/** A point cloud resolving into a floor plan, one pipeline stage at a time */
export function ScanToPlan() {
  const name = useId()
  // One state for the scrubber, hover, scrub, tap and keyboard: where the
  // pipeline is, from 0 (scan checked) to 3 (floor plan drawn)
  const [t, setT] = useState(0)
  /** When Run started, or null while you drive it yourself */
  const [runStart, setRunStart] = useState<number | null>(null)
  const running = runStart !== null
  /** The last finished stage, and the one the timeline points at */
  const done = running ? Math.floor(t) : Math.round(t)
  const active = running ? Math.min(LAST, done + 1) : done

  const scrubbed = useRef<number | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const slider = useRef<HTMLSpanElement>(null)

  // The sheet listens for touches to page and dismiss; a scrub must not reach it
  useEffect(() => {
    const stop = (e: TouchEvent) => e.stopPropagation()
    const targets = [list.current, slider.current]
    for (const el of targets)
      el?.addEventListener('touchstart', stop, { passive: true })
    return () => {
      for (const el of targets) el?.removeEventListener('touchstart', stop)
    }
  }, [])

  // Run: the pipeline at a believable pace, once, then hands back control
  useEffect(() => {
    if (runStart === null) return
    let frame = requestAnimationFrame(function tick(now) {
      const next = Math.min(LAST, Math.max(0, now - runStart) / STAGE_MS)
      setT(next)
      if (next < LAST) frame = requestAnimationFrame(tick)
      else setRunStart(null)
    })
    return () => cancelAnimationFrame(frame)
  }, [runStart])

  /** Anything you do yourself takes over from Run */
  function pick(next: number) {
    setRunStart(null)
    setT(next)
  }

  function play() {
    haptic()
    if (running) {
      setRunStart(null)
      return
    }
    setT(0)
    setRunStart(performance.now())
  }

  /** Touch and pen: press and slide across the stages, as if hovering */
  const scrub = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.pointerType === 'mouse') return
      e.currentTarget.setPointerCapture(e.pointerId)
      scrubbed.current = null
      track(e)
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) track(e)
    },
    onPointerUp() {
      scrubbed.current = null
    },
    onPointerCancel() {
      scrubbed.current = null
    },
  }

  function track(e: PointerEvent<HTMLElement>) {
    const target = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>('[data-stage]')
    // Between stages keeps the last one, so the gaps never flicker
    if (!target) return
    const i = Number(target.dataset.stage)
    if (i === scrubbed.current) return
    scrubbed.current = i
    if (i !== active) haptic()
    pick(i)
  }

  function onSliderKey(e: KeyboardEvent<HTMLElement>) {
    const steps: Record<string, number> = {
      ArrowRight: KEY_STEP,
      ArrowUp: KEY_STEP,
      ArrowLeft: -KEY_STEP,
      ArrowDown: -KEY_STEP,
    }
    const step = steps[e.key]
    if (step === undefined) return
    // Radix would step by 0.01; a quarter stage is a useful keyboard nudge
    e.preventDefault()
    const next = Math.round((t + step) / KEY_STEP) * KEY_STEP
    pick(Math.min(LAST, Math.max(0, next)))
  }

  return (
    <div className="grid w-full gap-5">
      <Viewer t={t} done={done} />

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={play}
          className="bg-fill-secondary focus-visible:ring-label text-subhead flex shrink-0 items-center gap-1.5 rounded-full py-1.5 pr-4 pl-3 font-medium outline-none focus-visible:ring-2">
          {running ? (
            <StopIcon weight="fill" className="size-4" />
          ) : (
            <PlayIcon weight="fill" className="size-4" />
          )}
          {running ? 'Stop' : 'Run'}
        </button>
        <RadixSlider.Root
          ref={slider}
          value={[t]}
          min={0}
          max={LAST}
          step={0.01}
          onValueChange={([value]) => {
            // A tick each time the scrubber crosses into another stage
            if (Math.round(value) !== Math.round(t)) haptic()
            pick(value)
          }}
          onKeyDown={onSliderKey}
          className="relative flex h-8 grow cursor-pointer touch-none items-center select-none">
          <RadixSlider.Track className="bg-fill-secondary relative h-1 grow rounded-full">
            <RadixSlider.Range className="bg-label absolute h-full rounded-full" />
          </RadixSlider.Track>
          <RadixSlider.Thumb
            aria-label="Pipeline"
            aria-valuetext={STAGES[active].name}
            className="focus-visible:ring-label block size-4 rounded-full bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_2px_6px_rgb(0_0_0/0.25)] outline-none focus-visible:ring-2"
          />
        </RadixSlider.Root>
      </div>

      <fieldset>
        <legend className="sr-only">Pipeline stage</legend>
        <div
          ref={list}
          className="grid touch-none gap-1 select-none sm:grid-cols-4"
          {...scrub}>
          {STAGES.map((stage, i) => {
            const status =
              i < active || (i === active && !running)
                ? 'done'
                : i === active
                  ? 'doing'
                  : 'pending'
            return (
              <label
                key={stage.name}
                data-stage={i}
                onPointerEnter={(e) => {
                  // Hover picks a stage, but never knocks Run off course
                  if (e.pointerType === 'mouse' && !running) pick(i)
                }}
                className="has-focus-visible:ring-label relative isolate flex cursor-pointer gap-2.5 rounded-xl px-3 py-2 has-focus-visible:ring-2">
                <input
                  type="radio"
                  name={name}
                  className="sr-only"
                  checked={i === active}
                  onChange={() => {
                    haptic()
                    pick(i)
                  }}
                />
                {i === active && (
                  <span className="bg-fill-tertiary absolute inset-0 -z-10 rounded-xl" />
                )}
                <span className="text-subhead grid h-[1lh] w-4 shrink-0 place-items-center">
                  {status === 'done' && (
                    <CheckIcon weight="bold" className="size-3.5" />
                  )}
                  {status === 'doing' && <Braille label={stage.doing} />}
                  {status === 'pending' && (
                    <span className="bg-label-tertiary size-1 rounded-full" />
                  )}
                </span>
                <span className="grid min-w-0">
                  <span
                    className={cn(
                      'text-subhead font-medium',
                      status === 'pending' && 'text-label-tertiary',
                    )}>
                    {status === 'doing' ? stage.doing : stage.name}
                  </span>
                  {/* Always laid out, so rows never shift under a scrubbing finger */}
                  <span
                    className={cn(
                      'text-footnote text-label-secondary tabular-nums',
                      status !== 'done' && 'invisible',
                    )}>
                    {stage.detail}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>
    </div>
  )
}

type Frame = { x: number; y: number; scale: number }

/** The canvas of points with the plan drawn over it; the only thing that moves */
function Viewer({ t, done }: { t: number; done: number }) {
  const reduced = useReducedMotion() ?? false
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const target = useRef(t)
  const wake = useRef(() => {})

  useEffect(() => {
    target.current = t
    wake.current()
  }, [t])

  // One rAF loop that eases the drawn stage toward `t`, then sleeps
  useEffect(() => {
    const el = box.current
    const ctx = canvas.current?.getContext('2d')
    if (!el || !ctx) return
    const plans = [...el.querySelectorAll<SVGSVGElement>('svg[data-plan]')]
    const strokes = [
      ...el.querySelectorAll<SVGPathElement>('path[data-delay]'),
    ].map((path) => ({ path, delay: Number(path.dataset.delay) }))

    let width = 0
    let height = 0
    let dpr = 1
    let frames: Frame[] = []
    /** Where the scan, every level on top of each other, sits */
    let centre: Frame = { x: 0, y: 0, scale: 1 }
    let shown = target.current
    let raf = 0
    let last = 0

    function measure() {
      if (!el || !ctx) return
      const bounds = el.getBoundingClientRect()
      width = bounds.width
      height = bounds.height
      dpr = Math.min(2, window.devicePixelRatio || 1)
      ctx.canvas.width = Math.round(width * dpr)
      ctx.canvas.height = Math.round(height * dpr)
      // Match the SVG's own `meet` fit, so points land under the plan lines
      frames = plans.map((svg) => {
        const r = svg.getBoundingClientRect()
        const scale = Math.min(r.width / 120, r.height / 80)
        return {
          x: r.left - bounds.left + (r.width - 120 * scale) / 2,
          y: r.top - bounds.top + (r.height - 80 * scale) / 2,
          scale,
        }
      })
      const [a, b] = frames
      centre = {
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
        scale: (a.scale + b.scale) / 2,
      }
    }

    /** Every point at a moment of the pipeline, at an opacity */
    function paint(stage: number, alpha: number) {
      if (!ctx) return
      const splitting = clamp01(stage)
      const settling = clamp01(stage - 1)
      const drawing = clamp01(stage - 2)
      const tint = easeInOutCubic(settling) * 0.9
      // Points step back once the plan lines take over
      const dim = alpha * (1 - 0.65 * easeInOutCubic(drawing))
      const { scan, split, settled, level, splitDelay, settleDelay } = CLOUD

      for (const { discipline, shade, indices } of BUCKETS) {
        const clutter = discipline === 'clutter'
        const base = SCAN[shade]
        const color = clutter ? base : mix(base, MODEL[discipline], tint)
        ctx.fillStyle = `rgb(${color[0]} ${color[1]} ${color[2]})`
        for (const i of indices) {
          const u2 = easeInOutCubic(pointProgress(settling, settleDelay[i]))
          // Segmentation: loose points are cleaned away as the model forms
          const a = clutter ? dim * (1 - u2) : dim
          if (a <= 0.01) continue
          const u1 = easeInOutCubic(pointProgress(splitting, splitDelay[i]))
          const f = frames[level[i]]
          const sx = centre.x + scan[i * 2] * centre.scale
          const sy = centre.y + scan[i * 2 + 1] * centre.scale
          const lx = f.x + split[i * 2] * f.scale
          const ly = f.y + split[i * 2 + 1] * f.scale
          const px = sx + (lx - sx) * u1
          const py = sy + (ly - sy) * u1
          const x = px + (f.x + settled[i * 2] * f.scale - px) * u2
          const y = py + (f.y + settled[i * 2 + 1] * f.scale - py) * u2
          const r = Math.max(1.2, f.scale * 0.55)
          ctx.globalAlpha = a
          ctx.fillRect(x - r / 2, y - r / 2, r, r)
        }
      }
      ctx.globalAlpha = 1
    }

    function draw() {
      if (!ctx || frames.length < 2) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      if (reduced) {
        // Crossfade between whole stages instead of moving points
        const from = Math.floor(shown)
        const f = shown - from
        paint(from, 1 - f)
        if (f > 0) paint(Math.min(LAST, from + 1), f)
      } else paint(shown, 1)

      const drawing = clamp01(shown - 2)
      for (const { path, delay } of strokes) {
        if (reduced) {
          path.style.strokeDashoffset = '0'
          path.style.opacity = String(drawing)
        } else {
          const u = easeInOutCubic(pointProgress(drawing, delay))
          path.style.strokeDashoffset = String(1 - u)
          path.style.opacity = u > 0 ? '1' : '0'
        }
      }
    }

    function tick(now: number) {
      const dt = last ? now - last : 16
      last = now
      const goal = target.current
      shown += (goal - shown) * (1 - Math.exp(-dt / FOLLOW_MS))
      if (Math.abs(goal - shown) < 0.001) shown = goal
      draw()
      if (shown === goal) {
        raf = 0
        last = 0
      } else raf = requestAnimationFrame(tick)
    }

    wake.current = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const observer = new ResizeObserver(() => {
      measure()
      draw()
    })
    observer.observe(el)
    measure()
    draw()
    wake.current()

    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf)
      wake.current = () => {}
    }
  }, [reduced])

  return (
    <div
      ref={box}
      aria-hidden
      className="relative grid aspect-[3/4] grid-rows-[1fr_1fr_auto] gap-x-6 gap-y-3 overflow-hidden rounded-xl p-4 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)] sm:aspect-[2/1] sm:grid-cols-2 sm:grid-rows-[1fr_auto] sm:p-6"
      style={{ background: VIEWER }}>
      <canvas
        ref={canvas}
        className="pointer-events-none absolute inset-0 size-full"
      />
      {LEVELS.map((level, i) => (
        <div
          key={level.code}
          className="relative flex min-h-0 flex-col gap-1.5">
          <svg
            data-plan
            viewBox="0 0 120 80"
            className="min-h-0 w-full flex-1"
            fill="none"
            strokeLinecap="square">
            {STROKES[i].map(({ d, kind, delay }) => (
              <path
                key={d}
                d={d}
                data-delay={delay}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1}
                opacity={0}
                stroke={`rgb(${MODEL[kind].join(' ')})`}
                strokeWidth={STROKE_WIDTH[kind]}
                strokeLinecap={kind === 'architecture' ? 'square' : 'round'}
                strokeLinejoin="round"
              />
            ))}
          </svg>
          <p className="text-caption-1 h-[1lh] text-white/55 tabular-nums">
            {done >= 1 && `${level.code} · ${level.name}`}
            {done === LAST && ` · ${level.area.toLocaleString('en-US')} sq ft`}
          </p>
        </div>
      ))}
      <ul
        className={cn(
          'text-caption-1 relative flex gap-4 text-white/55 sm:col-span-2',
          done < 2 && 'invisible',
        )}>
        {(Object.keys(MODEL) as Kind[]).map((kind) => (
          <li key={kind} className="flex items-center gap-1.5">
            <span
              className="size-1.5 rounded-full"
              style={{ background: `rgb(${MODEL[kind].join(' ')})` }}
            />
            {LEGEND[kind]}
          </li>
        ))}
      </ul>
    </div>
  )
}

const LEGEND: Record<Kind, string> = {
  architecture: 'Architecture',
  ducts: 'Ductwork',
  piping: 'Piping',
}

/** IPX's Braille Loader, as a glyph on the active stage line */
function Braille({ label }: { label: string }) {
  const reduced = useReducedMotion()
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    if (reduced) return
    const id = setInterval(
      () => setFrame((f) => (f + 1) % SPINNER.length),
      SPINNER_MS,
    )
    return () => clearInterval(id)
  }, [reduced])

  return (
    <span role="status">
      <span aria-hidden>{SPINNER[reduced ? 0 : frame]}</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value))
}

function mix(a: readonly number[], b: readonly number[], f: number) {
  return [0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * f))
}

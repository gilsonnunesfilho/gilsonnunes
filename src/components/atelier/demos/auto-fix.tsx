'use client'

import { cn } from '@/utils/cn'
import {
  animate,
  type AnimationPlaybackControls,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
} from 'motion/react'
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const
/** The cursor gliding across the stage */
const TRAVEL = { duration: 0.7, ease: EASE_IN_OUT }
/** The box being dragged or rotated back into place */
const SNAP = { type: 'spring', duration: 0.8, bounce: 0.2 } as const
/** How long the designer waits after a drop before stepping in */
const PATIENCE = 1000
/** Where the box starts on first view, so the designer has a reason to show up */
const MESS = { x: -40, y: 56, rotate: 8 }

/**
 * A heading you can drag anywhere. Let go, and a fake designer's cursor
 * flies in, grabs it, and puts it back exactly where it was.
 * Ported from the fluido.design hero
 */
export function AutoFix() {
  const stageRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const inView = useInView(stageRef, { amount: 0.6, once: true })
  const reduce = useReducedMotion()

  const x = useMotionValue(MESS.x)
  const y = useMotionValue(MESS.y)
  const rotate = useMotionValue(MESS.rotate)
  const opacity = useMotionValue(1)
  const cursorX = useMotionValue(0)
  const cursorY = useMotionValue(0)
  const cursorOpacity = useMotionValue(0)
  const cursorScale = useMotionValue(1)
  const ringScale = useMotionValue(0.5)
  const ringOpacity = useMotionValue(0)

  const [selected, setSelected] = useState(false)
  const [fixing, setFixing] = useState(false)

  /** Bumped on every interruption, so a stale sequence knows to bail */
  const run = useRef(0)
  const controls = useRef<AnimationPlaybackControls[]>([])
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pressing = useRef(false)

  function stop() {
    run.current++
    controls.current.forEach((c) => c.stop())
    controls.current = []
    clearTimeout(timer.current)
  }

  /** Runs animations together; resolves `false` when a newer run took over */
  async function play(id: number, ...animations: AnimationPlaybackControls[]) {
    controls.current = animations
    await Promise.all(animations.map((a) => a.finished))
    return id === run.current
  }

  function press(id: number) {
    return play(
      id,
      animate(ringScale, [0.5, 1], { duration: 0.15, ease: EASE_OUT }),
      animate(ringOpacity, [0, 1], { duration: 0.15, ease: EASE_OUT }),
      animate(cursorScale, 0.85, { duration: 0.15, ease: EASE_OUT }),
    )
  }

  function release(id: number) {
    return play(
      id,
      animate(ringScale, 1.8, { duration: 0.3, ease: EASE_OUT }),
      animate(ringOpacity, 0, { duration: 0.3, ease: EASE_OUT }),
      animate(cursorScale, 1, { duration: 0.15, ease: EASE_OUT }),
    )
  }

  function isDisplaced() {
    return Math.hypot(x.get(), y.get()) > 0.5 || Math.abs(rotate.get()) > 0.5
  }

  /** Box size and stage edges, relative to the box's current center */
  function measure() {
    const stage = stageRef.current?.getBoundingClientRect()
    const box = boxRef.current
    if (!stage || !box) return null
    const rect = box.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    return {
      width: box.offsetWidth,
      height: box.offsetHeight,
      offLeft: stage.left - centerX - 40,
      offRight: stage.right - centerX + 40,
      offBottom: stage.bottom - centerY + 40,
    }
  }

  async function fix() {
    stop()
    const id = run.current
    const start = measure()
    if (!start || !isDisplaced()) return
    setFixing(true)
    setSelected(true)

    if (reduce) {
      // No flying cursor: the box quietly fades back into place
      if (!(await play(id, animate(opacity, 0, { duration: 0.15 })))) return
      x.jump(0)
      y.jump(0)
      rotate.jump(0)
      if (!(await play(id, animate(opacity, 1, { duration: 0.2 })))) return
    } else {
      cursorX.jump(start.offLeft)
      cursorY.jump(start.offBottom)
      cursorOpacity.jump(1)

      if (Math.abs(rotate.get()) > 0.5) {
        const { width, height } = start
        const from = corner(width, height, rotate.get())
        if (
          !(await play(
            id,
            animate(cursorX, from.x, TRAVEL),
            animate(cursorY, from.y, TRAVEL),
          ))
        )
          return
        if (!(await press(id))) return
        const turning = animate(rotate, 0, {
          ...SNAP,
          // Keep the cursor pinned to the corner handle it grabbed
          onUpdate: (deg) => {
            const point = corner(width, height, deg)
            cursorX.set(point.x)
            cursorY.set(point.y)
          },
        })
        if (!(await play(id, turning))) return
        if (!(await release(id))) return
      }

      if (Math.hypot(x.get(), y.get()) > 0.5) {
        if (
          !(await play(
            id,
            animate(cursorX, 0, TRAVEL),
            animate(cursorY, 0, TRAVEL),
          ))
        )
          return
        if (!(await press(id))) return
        // The cursor lives inside the box, so it rides along
        if (!(await play(id, animate(x, 0, SNAP), animate(y, 0, SNAP)))) return
        if (!(await release(id))) return
      }

      const end = measure()
      if (!end) return
      if (
        !(await play(
          id,
          animate(cursorX, end.offRight, TRAVEL),
          animate(cursorY, end.offBottom, TRAVEL),
        ))
      )
        return
      cursorOpacity.jump(0)
    }

    setFixing(false)
    setSelected(false)
  }

  /** The user grabbed the box mid-fix: the designer backs off */
  function interrupt() {
    stop()
    setFixing(false)
    cursorScale.jump(1)
    ringOpacity.jump(0)
    controls.current = [
      animate(cursorOpacity, 0, { duration: 0.2, ease: EASE_OUT }),
      animate(opacity, 1, { duration: 0.15, ease: EASE_OUT }),
    ]
  }

  // Keep the opening mess inside the stage on narrow screens
  useLayoutEffect(() => {
    const stage = stageRef.current
    const box = boxRef.current
    if (!stage || !box) return
    const slack = (stage.clientWidth - box.offsetWidth) / 2 - 16
    x.jump(-Math.max(0, Math.min(-MESS.x, slack)))
  }, [x])

  const onEnterView = useEffectEvent(() => {
    timer.current = setTimeout(() => void fix(), 400)
  })

  useEffect(() => {
    if (inView) onEnterView()
  }, [inView])

  const onPointerDownAnywhere = useEffectEvent((event: PointerEvent) => {
    if (!fixing && !boxRef.current?.contains(event.target as Node)) {
      setSelected(false)
    }
  })

  const onPointerUpAnywhere = useEffectEvent(() => {
    if (!pressing.current) return
    pressing.current = false
    timer.current = setTimeout(() => {
      if (isDisplaced()) void fix()
    }, PATIENCE)
  })

  const onUnmount = useEffectEvent(stop)

  useEffect(() => {
    document.addEventListener('pointerdown', onPointerDownAnywhere)
    window.addEventListener('pointerup', onPointerUpAnywhere)
    window.addEventListener('pointercancel', onPointerUpAnywhere)
    return () => {
      document.removeEventListener('pointerdown', onPointerDownAnywhere)
      window.removeEventListener('pointerup', onPointerUpAnywhere)
      window.removeEventListener('pointercancel', onPointerUpAnywhere)
      onUnmount()
    }
  }, [])

  return (
    <div
      ref={stageRef}
      className="@container relative grid min-h-96 place-items-center overflow-hidden px-6 py-16">
      <div className="relative">
        {/* Where the box belongs, outlined while it is away */}
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-0 border border-dashed border-black/25 dark:border-white/25',
            selected || fixing ? 'opacity-100' : 'opacity-0',
          )}
        />
        <motion.div
          ref={boxRef}
          drag
          dragConstraints={stageRef}
          dragElastic={0.1}
          dragTransition={{ power: 0.15, timeConstant: 200 }}
          onPointerDown={() => {
            pressing.current = true
            clearTimeout(timer.current)
            setSelected(true)
            if (fixing) interrupt()
          }}
          style={{ x, y }}
          className="relative touch-none">
          <motion.div
            style={{ rotate, opacity }}
            className="group relative cursor-move px-3 py-2">
            <h2 className="max-w-[14ch] text-center text-[clamp(1.75rem,7cqw,3.25rem)] leading-none font-semibold tracking-tight text-balance select-none">
              Your layout will{' '}
              <span className="text-cyan-600 dark:text-cyan-400">never</span> be
              the same again
            </h2>
            <BoundingBox selected={selected || fixing} />
          </motion.div>

          <motion.div
            aria-hidden
            style={{ x: cursorX, y: cursorY, opacity: cursorOpacity }}
            className="pointer-events-none absolute top-1/2 left-1/2 z-10">
            <motion.div
              style={{ scale: ringScale, opacity: ringOpacity }}
              className="absolute -top-4 -left-4 size-8 rounded-full border-2 border-cyan-500 bg-cyan-500/15"
            />
            <motion.div
              style={{ scale: cursorScale }}
              className="origin-top-left">
              <CursorArrow />
              <span className="absolute top-5 left-3.5 rounded-md bg-cyan-600 px-1.5 py-0.5 text-xs font-medium whitespace-nowrap text-white dark:bg-cyan-400 dark:text-black">
                Designer
              </span>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      <p
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-4 text-center text-xs font-medium text-neutral-500 transition-opacity duration-150',
          selected || fixing ? 'opacity-0' : 'opacity-100',
        )}>
        Drag the heading anywhere
      </p>
    </div>
  )
}

/** Top-right corner of a `width × height` box rotated by `deg` around its center */
function corner(width: number, height: number, deg: number) {
  const t = (deg * Math.PI) / 180
  return {
    x: (width / 2) * Math.cos(t) + (height / 2) * Math.sin(t),
    y: (width / 2) * Math.sin(t) - (height / 2) * Math.cos(t),
  }
}

const handle =
  'absolute size-2 border border-blue-500 bg-white pointer-events-auto'

/** Figma-style selection: hover outline, corner handles and a size label */
function BoundingBox({ selected }: { selected: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      setSize({
        width: Math.round(element.offsetWidth),
        height: Math.round(element.offsetHeight),
      })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 border',
        selected
          ? 'border-blue-500'
          : 'border-transparent group-hover:border-blue-500',
      )}>
      {selected && (
        <>
          <div className={cn(handle, '-top-1 -left-1 cursor-nwse-resize')} />
          <div className={cn(handle, '-top-1 -right-1 cursor-nesw-resize')} />
          <div
            className={cn(handle, '-right-1 -bottom-1 cursor-nwse-resize')}
          />
          <div className={cn(handle, '-bottom-1 -left-1 cursor-nesw-resize')} />
          <div className="absolute top-full left-1/2 mt-2 -translate-x-1/2 rounded-sm bg-blue-500 px-1 py-px text-[0.625rem] leading-tight font-medium whitespace-nowrap text-white tabular-nums">
            {size.width} × {size.height}
          </div>
        </>
      )}
    </div>
  )
}

/** A multiplayer cursor whose tip sits at the origin */
function CursorArrow() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="absolute -top-[2.5px] -left-[2.5px] size-6 overflow-visible drop-shadow-sm"
      aria-hidden>
      <path
        d="M2.5 2.5 19.6 9.2c.9.35.86 1.64-.06 1.93l-6.7 2.07-2.1 6.68c-.29.92-1.58.96-1.93.06Z"
        className="fill-cyan-600 stroke-white dark:fill-cyan-400"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  )
}

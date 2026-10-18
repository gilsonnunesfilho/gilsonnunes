'use client'

import { XIcon } from '@/components/icon'
import { cn } from '@/utils/cn'
import { haptic } from '@/utils/haptics'
import {
  animate,
  AnimatePresence,
  motion,
  MotionConfig,
  type MotionValue,
  motionValue,
  useMotionValue,
  useReducedMotion,
} from 'motion/react'
import {
  type ComponentProps,
  type KeyboardEvent,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  holeRadius,
  padRect,
  parseRadius,
  placeCard,
  type Rect,
  relativeRect,
  type Side,
} from './tour-spotlight-geometry'

/** Pixels between a target and the edge of the cutout around it */
const PADDING = 6
/** Corner radius of the mock app, where the cutout starts when a tour begins */
const FRAME_RADIUS = 12
/** The cutout: it moves first, so the eye has somewhere to go */
const SPRING = { type: 'spring', duration: 0.45, bounce: 0.15 } as const
/** Seconds the card waits behind the cutout when it starts from rest */
const STAGGER = 0.06
/** Dim layer in and out, and the cutout crossfade under reduced motion */
const FADE = { duration: 0.2, ease: [0.23, 1, 0.32, 1] } as const
/** Light tick per step: a nudge, not a buzz */
const TICK = 10

type Step = {
  /** Matches a `data-tour-id` inside the mock app */
  target: string
  title: string
  body: string
  /** Where the card goes if it fits there */
  side?: Side
  /** Opens the member drawer on the way in, like IPX's `onEnter` */
  drawer?: boolean
}

const STEPS: Step[] = [
  {
    target: 'member-row',
    title: 'Your members',
    body: 'One row per person, with only the access you gave them directly.',
  },
  {
    target: 'role-chip',
    title: 'Roles at a glance',
    body: 'Admin, Editor or Viewer. For most people the chip says it all.',
  },
  {
    target: 'drawer-grants',
    title: 'Explicit grants',
    body: 'Open someone and their own grants come first, in the same shape as the table.',
    side: 'left',
    drawer: true,
  },
  {
    target: 'invite',
    title: 'Invite someone',
    body: 'Pick a role as you invite. You can change it from the table any time.',
  },
]

type Role = 'Admin' | 'Editor' | 'Viewer'

const ROLE_CHIP: Record<Role, string> = {
  Admin: 'bg-indigo/15 text-indigo',
  Editor: 'bg-blue/15 text-blue',
  Viewer: 'bg-fill-secondary text-label-secondary',
}

const MEMBERS: { name: string; email: string; role: Role; seen: string }[] = [
  {
    name: 'Alex Cohen',
    email: 'alex.cohen@acme.com',
    role: 'Admin',
    seen: '1 w ago',
  },
  {
    name: 'Priya Raman',
    email: 'priya@acme.com',
    role: 'Editor',
    seen: '2 h ago',
  },
  {
    name: 'Marcus Lee',
    email: 'marcus@acme.com',
    role: 'Editor',
    seen: '5 min ago',
  },
  {
    name: 'Sofia Alves',
    email: 'sofia@acme.com',
    role: 'Viewer',
    seen: 'Yesterday',
  },
  {
    name: 'Jonah Weiss',
    email: 'jonah@acme.com',
    role: 'Viewer',
    seen: '3 d ago',
  },
]

/** A rounded rect that lives outside React: springs write straight to it */
type Shape = Record<
  'x' | 'y' | 'width' | 'height' | 'radius' | 'opacity',
  MotionValue<number>
>

/** A guided tour over a small Members app, with one cutout that travels */
export function TourSpotlight() {
  const [running, setRunning] = useState(false)
  const [step, setStep] = useState(0)
  const [toured, setToured] = useState(false)
  // The tour opens the drawer for its step, so it is derived, never stored
  const drawer = running && STEPS[step].drawer === true
  const current = STEPS[step]

  const reduce = useReducedMotion()
  const titleId = useId()
  const bodyId = useId()
  const hole = useShape()
  // Under reduced motion the old cutout fades out here while the new one fades in
  const ghost = useShape(0)
  const cardX = useMotionValue(0)
  const cardY = useMotionValue(0)

  const frame = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const startButton = useRef<HTMLButtonElement>(null)
  /** Whether the spotlight is already on screen, so the next aim moves it */
  const shown = useRef(false)

  /**
   * Measures the current target and sends the cutout and card there.
   * `enter` opens from the whole frame, `move` springs between steps,
   * `follow` keeps up with a resize or scroll
   */
  const aim = useEffectEvent((mode: 'enter' | 'move' | 'follow') => {
    const root = frame.current
    const box = card.current
    const target = root?.querySelector<HTMLElement>(
      `[data-tour-id="${current.target}"]`,
    )
    if (!root || !box || !target) return

    const frameRect = root.getBoundingClientRect()
    const bounds = {
      x: 0,
      y: 0,
      width: frameRect.width,
      height: frameRect.height,
    }
    const rect = padRect(
      relativeRect(
        target.getBoundingClientRect(),
        frameRect,
        inFlight(target, root),
      ),
      PADDING,
      bounds,
    )
    const radius = holeRadius(
      parseRadius(getComputedStyle(target).borderTopLeftRadius),
      PADDING,
      rect,
    )
    const spot = placeCard({
      hole: rect,
      // Layout size, so the card's own transform never skews the measurement
      card: { width: box.offsetWidth, height: box.offsetHeight },
      bounds,
      prefer: current.side,
    })

    // A tour ended mid-crossfade must not leave a faint second hole behind
    if (mode === 'enter') ghost.opacity.jump(0)

    if (reduce) {
      if (mode === 'move') {
        // Crossfade: the old cutout fades where it was, the new one fades in
        jumpShape(ghost, shapeOf(hole), hole.opacity.get())
        animate(ghost.opacity, 0, FADE)
        jumpShape(hole, { ...rect, radius }, 0)
        animate(hole.opacity, 1, FADE)
      } else jumpShape(hole, { ...rect, radius }, 1)
      cardX.jump(spot.x)
      cardY.jump(spot.y)
      return
    }

    if (mode === 'enter') {
      // Open like an iris: the cutout starts as the whole frame and closes in
      jumpShape(hole, { ...bounds, radius: FRAME_RADIUS }, 1)
      cardX.jump(spot.x)
      cardY.jump(spot.y)
    }
    // A resize while nothing moves just snaps; mid-flight it retargets the spring
    if (mode === 'follow' && !hole.x.isAnimating()) {
      jumpShape(hole, { ...rect, radius }, 1)
      cardX.jump(spot.x)
      cardY.jump(spot.y)
      return
    }

    // `animate` on a motion value starts from where it is with the velocity it
    // has, so hammering Next bends the path instead of restarting it
    springShape(hole, { ...rect, radius })
    if (mode === 'enter') return
    // The card trails the hole, but only from rest: delaying a card already in
    // flight would stall it for a beat on every press
    const delay = cardX.isAnimating() ? 0 : STAGGER
    animate(cardX, spot.x, { ...SPRING, delay })
    animate(cardY, spot.y, { ...SPRING, delay })
  })

  // Every step change aims before paint, so the hole never shows a stale frame
  useLayoutEffect(() => {
    if (!running) {
      if (shown.current) startButton.current?.focus({ preventScroll: true })
      shown.current = false
      return
    }
    aim(shown.current ? 'move' : 'enter')
    shown.current = true
    // Focus lands on the card; a press on Next keeps focus on Next
    if (!card.current?.contains(document.activeElement))
      card.current?.focus({ preventScroll: true })
  }, [running, step])

  // Live geometry: the frame or the target resizing, or anything scrolling
  useEffect(() => {
    const root = frame.current
    if (!running || !root) return
    const target = root.querySelector(`[data-tour-id="${STEPS[step].target}"]`)
    const sizes = new WeakMap<Element, string>()
    const observer = new ResizeObserver((entries) => {
      let changed = false
      for (const { target: el, contentRect } of entries) {
        const size = `${contentRect.width}×${contentRect.height}`
        // The first report is just the size at subscribe time, not a change
        if (sizes.has(el) && sizes.get(el) !== size) changed = true
        sizes.set(el, size)
      }
      if (changed) aim('follow')
    })
    observer.observe(root)
    if (target) observer.observe(target)
    const onScroll = () => aim('follow')
    window.addEventListener('scroll', onScroll, {
      capture: true,
      passive: true,
    })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll, { capture: true })
    }
  }, [running, step])

  function start() {
    setStep(0)
    setRunning(true)
    haptic(TICK)
  }

  function end() {
    setRunning(false)
    setToured(true)
  }

  function go(next: number) {
    if (next < 0) return
    if (next >= STEPS.length) return end()
    setStep(next)
    haptic(TICK)
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (!running) return
    const onButton = e.target instanceof HTMLButtonElement
    if (e.key === 'Escape') end()
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') go(step + 1)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') go(step - 1)
    // On a button, Enter is that button's own click
    else if (e.key === 'Enter' && !onButton) go(step + 1)
    else return
    e.preventDefault()
    // The sheet pages and closes on these keys from `window`; the tour has them
    e.stopPropagation()
  }

  return (
    <MotionConfig reducedMotion="user" transition={SPRING}>
      <div className="w-full" onKeyDown={onKeyDown}>
        <div
          ref={frame}
          className="relative isolate overflow-hidden rounded-xl bg-[light-dark(var(--color-white),var(--color-gray-6))] text-left shadow-[0_0_0_1px_var(--color-separator)]">
          <div inert={running}>
            <div className="bg-blue/10 flex items-center gap-3 px-4 py-2.5">
              <p className="text-footnote flex-1">
                Permissions got simpler. Here’s the short version.
              </p>
              <button
                ref={startButton}
                type="button"
                onClick={start}
                className="text-footnote text-blue focus-visible:ring-blue -my-1 shrink-0 rounded-md px-2 py-1 font-semibold outline-none focus-visible:ring-2">
                {toured ? 'Replay tour' : 'Start tour'}
              </button>
            </div>

            <div className="flex items-center gap-3 px-4 pt-4 pb-2">
              <div className="flex-1">
                <h3 className="text-headline font-semibold">Members</h3>
                <p className="text-footnote text-label-secondary">
                  {MEMBERS.length} people · Acme Properties
                </p>
              </div>
              <span
                data-tour-id="invite"
                className="text-footnote bg-blue rounded-lg px-3 py-1.5 font-semibold text-white">
                Invite
              </span>
            </div>

            <div className="px-2 pb-2">
              <table className="w-full">
                <thead className="text-caption-1 text-label-secondary">
                  <tr>
                    <th className="px-2 py-2 text-left font-medium">Name</th>
                    <th className="px-2 py-2 text-left font-medium">Role</th>
                    <th className="hidden px-2 py-2 text-right font-medium sm:table-cell">
                      Last seen
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {MEMBERS.map((member, i) => (
                    <tr
                      key={member.email}
                      data-tour-id={i === 0 ? 'member-row' : undefined}
                      className="border-separator border-t">
                      <td className="px-2 py-2">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={member.name} />
                          <div className="min-w-0">
                            <div className="text-subhead truncate font-medium">
                              {member.name}
                            </div>
                            <div className="text-caption-1 text-label-secondary hidden truncate sm:block">
                              {member.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-2">
                        <RoleChip
                          role={member.role}
                          data-tour-id={i === 0 ? 'role-chip' : undefined}
                        />
                      </td>
                      <td className="text-footnote text-label-secondary hidden px-2 py-2 text-right tabular-nums sm:table-cell">
                        {member.seen}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <MemberDrawer open={drawer} />

          <AnimatePresence>
            {running && (
              <motion.div
                key="dim"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={FADE}
                // Keep focus on the card when the dim is clicked
                onPointerDown={(e) => e.preventDefault()}
                className="absolute inset-0 z-10">
                <Spotlight hole={hole} ghost={ghost} />
              </motion.div>
            )}
            {running && (
              <motion.div
                key="card"
                ref={card}
                role="dialog"
                aria-labelledby={titleId}
                aria-describedby={bodyId}
                tabIndex={-1}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={FADE}
                // Springs in JS, so the card can retarget mid-flight like the hole
                style={{ x: cardX, y: cardY }}
                className="focus-visible:ring-blue absolute top-0 left-0 z-20 w-60 max-w-[calc(100%-1.5rem)] rounded-2xl bg-[light-dark(var(--color-white),var(--color-gray-5))] p-4 shadow-[0_1px_2px_rgb(0_0_0/0.12),0_12px_32px_-8px_rgb(0_0_0/0.35)] outline-none focus-visible:ring-2">
                <div className="flex items-center justify-between">
                  {/* Instant, like every readout */}
                  <span className="text-caption-1 text-label-secondary font-medium tabular-nums">
                    {step + 1} of {STEPS.length}
                  </span>
                  <button
                    type="button"
                    onClick={end}
                    aria-label="End tour"
                    className="text-label-secondary hover:bg-fill-tertiary focus-visible:ring-blue -m-1.5 grid size-7 place-items-center rounded-full outline-none focus-visible:ring-2">
                    <XIcon size={14} weight="bold" />
                  </button>
                </div>
                <h4 id={titleId} className="text-subhead mt-1 font-semibold">
                  {current.title}
                </h4>
                <p
                  id={bodyId}
                  className="text-footnote text-label-secondary mt-1 text-pretty">
                  {current.body}
                </p>
                <div className="mt-3 flex justify-end gap-2">
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={() => go(step - 1)}
                      className="text-footnote hover:bg-fill-tertiary focus-visible:ring-blue rounded-lg px-3 py-1.5 font-semibold outline-none focus-visible:ring-2">
                      Back
                    </button>
                  )}
                  {/* One button for Next and Done, so focus stays put on the last step */}
                  <button
                    type="button"
                    onClick={() => go(step + 1)}
                    className="text-footnote bg-blue focus-visible:ring-blue rounded-lg px-3 py-1.5 font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-offset-2">
                    {step === STEPS.length - 1 ? 'Done' : 'Next'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p aria-live="polite" className="sr-only">
          {running ? `Step ${step + 1} of ${STEPS.length}` : ''}
        </p>
      </div>
    </MotionConfig>
  )
}

/**
 * The dim layer with a hole in it: an SVG mask over the frame, with one rect
 * cut out of it and a faint ring drawn on top.
 *
 * Why a mask and not a huge `box-shadow`: both repaint when the hole changes
 * size, since width, height and corner radius can't be expressed as a
 * transform without stretching the corners. A box-shadow can't crossfade
 * between two holes either (two shadows would double the dim where they
 * overlap), and a mask can, which is what reduced motion needs. The repaint
 * is bounded by the demo frame, a few hundred pixels square, so it stays
 * cheap.
 */
function Spotlight({ hole, ghost }: { hole: Shape; ghost: Shape }) {
  const mask = `tour-mask-${useId().replace(/[^\w-]/g, '')}`
  return (
    <svg className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <mask id={mask}>
          <rect width="100%" height="100%" fill="white" />
          <ShapeRect shape={ghost} fill="black" />
          <ShapeRect shape={hole} fill="black" />
        </mask>
      </defs>
      <rect
        width="100%"
        height="100%"
        mask={`url(#${mask})`}
        className="fill-black/50"
      />
      <ShapeRect
        shape={hole}
        fill="none"
        strokeWidth="1.5"
        className="stroke-white/40"
      />
    </svg>
  )
}

/** An SVG rect whose geometry follows a `Shape`, written outside React */
function ShapeRect({
  shape,
  ...props
}: { shape: Shape } & ComponentProps<'rect'>) {
  const ref = useRef<SVGRectElement>(null)

  // Layout effect, so the first frame already has the right geometry
  useLayoutEffect(() => {
    const rect = ref.current
    if (!rect) return
    // Springs overshoot a little; a negative size is an SVG error
    const bind = (
      value: MotionValue<number>,
      name: string,
      min = -Infinity,
    ) => {
      const write = (v: number) =>
        rect.setAttribute(name, String(Math.max(min, v)))
      write(value.get())
      return value.on('change', write)
    }
    const stops = [
      bind(shape.x, 'x'),
      bind(shape.y, 'y'),
      bind(shape.width, 'width', 0),
      bind(shape.height, 'height', 0),
      bind(shape.radius, 'rx', 0),
      bind(shape.opacity, 'opacity', 0),
    ]
    return () => {
      for (const stop of stops) stop()
    }
  }, [shape])

  return <rect ref={ref} {...props} />
}

function MemberDrawer({ open }: { open: boolean }) {
  return (
    // Slides with `transform`, which `inFlight` reads to aim where it lands.
    // Reduced motion keeps it in place and fades it instead
    <aside
      inert={!open}
      aria-label="Alex Cohen"
      className={cn(
        'border-separator absolute inset-y-0 right-0 w-64 max-w-[85%] border-l bg-[light-dark(var(--color-white),var(--color-gray-6))] p-4',
        'transition-[transform,opacity] duration-[260ms] ease-[cubic-bezier(0.23,1,0.32,1)]',
        open
          ? 'shadow-[-12px_0_32px_-12px_rgb(0_0_0/0.3)]'
          : '[transform:translateX(100%)] motion-reduce:opacity-0 motion-reduce:[transform:none]',
      )}>
      <div className="flex items-center gap-3">
        <Avatar name="Alex Cohen" />
        <div className="min-w-0 flex-1">
          <div className="text-subhead truncate font-semibold">Alex Cohen</div>
          <div className="text-caption-1 text-label-secondary truncate">
            alex.cohen@acme.com
          </div>
        </div>
      </div>

      <section
        data-tour-id="drawer-grants"
        className="bg-fill-quaternary mt-4 rounded-xl p-3">
        <h5 className="text-caption-1 text-label-secondary font-medium">
          Explicit grants
        </h5>
        <ul className="mt-2 grid gap-2">
          <li className="text-footnote flex items-center justify-between gap-2">
            <span className="truncate">Acme Portfolio</span>
            <RoleChip role="Admin" />
          </li>
          <li className="text-footnote flex items-center justify-between gap-2">
            <span className="truncate">210 King St</span>
            <RoleChip role="Editor" />
          </li>
        </ul>
      </section>

      <section className="mt-3 px-3">
        <h5 className="text-caption-1 text-label-secondary font-medium">
          Cascaded access
        </h5>
        <p className="text-footnote mt-1">
          12 locations and 31 levels, through Acme Portfolio.
        </p>
      </section>
    </aside>
  )
}

function RoleChip({ role, ...props }: { role: Role } & ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'text-caption-1 inline-block rounded-full px-2 py-0.5 font-medium',
        ROLE_CHIP[role],
      )}
      {...props}>
      {role}
    </span>
  )
}

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
  return (
    <span className="text-caption-2 bg-fill-secondary grid size-7 shrink-0 place-items-center rounded-full font-semibold">
      {initials}
    </span>
  )
}

/** Five motion values, made once and never re-created */
function useShape(opacity = 1): Shape {
  const [shape] = useState(() => ({
    x: motionValue(0),
    y: motionValue(0),
    width: motionValue(0),
    height: motionValue(0),
    radius: motionValue(0),
    opacity: motionValue(opacity),
  }))
  return shape
}

type Geometry = Rect & { radius: number }

function shapeOf(shape: Shape): Geometry {
  return {
    x: shape.x.get(),
    y: shape.y.get(),
    width: shape.width.get(),
    height: shape.height.get(),
    radius: shape.radius.get(),
  }
}

function jumpShape(shape: Shape, to: Geometry, opacity: number) {
  shape.x.jump(to.x)
  shape.y.jump(to.y)
  shape.width.jump(to.width)
  shape.height.jump(to.height)
  shape.radius.jump(to.radius)
  shape.opacity.jump(opacity)
}

function springShape(shape: Shape, to: Geometry) {
  animate(shape.x, to.x, SPRING)
  animate(shape.y, to.y, SPRING)
  animate(shape.width, to.width, SPRING)
  animate(shape.height, to.height, SPRING)
  animate(shape.radius, to.radius, SPRING)
}

/**
 * The translation of any ancestor still sliding into place, read from its
 * computed `transform` (which a CSS transition reports mid-flight). Taking it
 * off aims at where the target will settle, on the assumption that settled
 * means untransformed, as with the drawer
 */
function inFlight(target: HTMLElement, root: HTMLElement) {
  let x = 0
  let y = 0
  for (
    let node = target.parentElement;
    node && node !== root;
    node = node.parentElement
  ) {
    const { transform } = getComputedStyle(node)
    if (transform === 'none') continue
    const matrix = new DOMMatrixReadOnly(transform)
    x += matrix.m41
    y += matrix.m42
  }
  return { x, y }
}

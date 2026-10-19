'use client'

import * as Tooltip from '@radix-ui/react-tooltip'
import {
  animate,
  motion,
  type MotionValue,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react'
import { useRef } from 'react'

/** Max scale factor of an icon */
const SCALE = 2.25
/** Pixels before the pointer affects an icon */
const DISTANCE = 110
/** Pixels icons are pushed away from the pointer */
const NUDGE = 40
const SPRING = { mass: 0.1, stiffness: 170, damping: 12 }
const APPS = [
  'Safari',
  'Mail',
  'Messages',
  'Photos',
  'Notes',
  'Calendar',
  'Reminders',
  'Music',
]

/** The macOS Dock: icons magnify under the pointer and bounce on click */
export function MacosDock() {
  const mouseLeft = useMotionValue(-Infinity)
  const mouseRight = useMotionValue(-Infinity)
  const left = useTransform(mouseLeft, [0, 40], [0, -40])
  const right = useTransform(mouseRight, [0, 40], [0, -40])
  const leftSpring = useSpring(left, SPRING)
  const rightSpring = useSpring(right, SPRING)

  return (
    <>
      <Tooltip.Provider delayDuration={0}>
        <motion.div
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return
            const { left, right } = e.currentTarget.getBoundingClientRect()
            mouseLeft.set(e.clientX - left)
            mouseRight.set(right - e.clientX)
          }}
          onPointerLeave={() => {
            mouseLeft.set(-Infinity)
            mouseRight.set(-Infinity)
          }}
          className="relative isolate mx-auto hidden h-16 w-fit items-end gap-3 px-2 pb-3 sm:flex">
          <motion.div
            className="border-separator-opaque bg-gray-5 squircle-2xl absolute inset-y-0 -z-10 border"
            style={{ left: leftSpring, right: rightSpring }}
          />
          {APPS.map((app) => (
            <AppIcon key={app} mouseLeft={mouseLeft} label={app} />
          ))}
        </motion.div>
      </Tooltip.Provider>

      <div className="w-full min-w-0 sm:hidden">
        <div className="bg-gray-5 squircle-2xl mx-auto flex h-16 max-w-full items-end gap-4 overflow-x-auto px-4 pb-3">
          {APPS.map((app) => (
            <div
              key={app}
              className="bg-gray-6 squircle-full aspect-square w-10 shrink-0"
            />
          ))}
        </div>
        <p className="text-caption-1 text-label-secondary mt-4 text-center font-medium">
          The magnification follows a mouse,
          <br /> so try this one on a computer.
        </p>
      </div>
    </>
  )
}

function AppIcon({
  mouseLeft,
  label,
}: {
  mouseLeft: MotionValue<number>
  label: string
}) {
  const ref = useRef<HTMLButtonElement>(null)

  const distance = useTransform(() => {
    const x = ref.current?.offsetLeft ?? 0
    const width = ref.current?.offsetWidth ?? 0
    return mouseLeft.get() - x - width / 2
  })

  const scale = useTransform(distance, [-DISTANCE, 0, DISTANCE], [1, SCALE, 1])
  const x = useTransform(() => {
    const d = distance.get()
    if (d === -Infinity) return 0
    if (d < -DISTANCE || d > DISTANCE) return Math.sign(d) * -1 * NUDGE
    return (-d / DISTANCE) * NUDGE * scale.get()
  })

  const scaleSpring = useSpring(scale, SPRING)
  const xSpring = useSpring(x, SPRING)
  const y = useMotionValue(0)

  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <motion.button
          ref={ref}
          type="button"
          aria-label={label}
          style={{ x: xSpring, scale: scaleSpring, y }}
          onClick={() => {
            animate(y, [0, -40, 0], {
              repeat: 2,
              ease: [
                [0, 0, 0.2, 1],
                [0.8, 0, 1, 1],
              ],
              duration: 0.7,
            })
          }}
          className="squircle-full block aspect-square w-10 origin-bottom bg-white shadow"
        />
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={10}
          className="text-subhead border-separator-opaque bg-gray-5 z-50 rounded border px-2 py-1.5 font-medium text-white shadow shadow-black">
          {label}
          <Tooltip.Arrow className="fill-gray-5" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}

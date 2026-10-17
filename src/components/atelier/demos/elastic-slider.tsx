'use client'

import * as RadixSlider from '@radix-ui/react-slider'
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from 'motion/react'
import { useRef, useState } from 'react'

/** Max pixels the track stretches past its ends */
const MAX_OVERFLOW = 50

type Region = 'left' | 'middle' | 'right'

/** A volume slider that stretches like rubber when dragged past its ends */
export function ElasticSlider() {
  const [volume, setVolume] = useState(50)
  const ref = useRef<HTMLSpanElement>(null)
  const [region, setRegion] = useState<Region>('middle')
  const clientX = useMotionValue(0)
  const overflow = useMotionValue(0)
  const scale = useMotionValue(1)

  useMotionValueEvent(clientX, 'change', (latest) => {
    if (!ref.current) return
    const { left, right } = ref.current.getBoundingClientRect()
    let distance = 0

    if (latest < left) {
      setRegion('left')
      distance = left - latest
    } else if (latest > right) {
      setRegion('right')
      distance = latest - right
    } else {
      setRegion('middle')
    }

    overflow.jump(decay(distance, MAX_OVERFLOW))
  })

  const opacity = useTransform(scale, [1, 1.2], [0.7, 1])
  const leftX = useTransform(() =>
    region === 'left' ? -overflow.get() / scale.get() : 0,
  )
  const rightX = useTransform(() =>
    region === 'right' ? overflow.get() / scale.get() : 0,
  )
  const scaleX = useTransform(() => {
    const width = ref.current?.getBoundingClientRect().width
    return width ? 1 + overflow.get() / width : 1
  })
  const scaleY = useTransform(overflow, [0, MAX_OVERFLOW], [1, 0.8])
  const transformOrigin = useTransform(() => {
    if (!ref.current) return 'center'
    const { left, width } = ref.current.getBoundingClientRect()
    return clientX.get() < left + width / 2 ? 'right' : 'left'
  })
  const height = useTransform(scale, [1, 1.2], [6, 12])
  const margin = useTransform(scale, [1, 1.2], [0, -3])

  return (
    <motion.div
      onHoverStart={() => animate(scale, 1.2)}
      onHoverEnd={() => animate(scale, 1)}
      onTouchStart={() => animate(scale, 1.2)}
      onTouchEnd={() => animate(scale, 1)}
      style={{ scale, opacity }}
      className="flex w-full touch-none items-center justify-center gap-3 select-none">
      <motion.div
        animate={{
          scale: region === 'left' ? [1, 1.4, 1] : 1,
          transition: { duration: 0.25 },
        }}
        style={{ x: leftX }}>
        <SpeakerMutedIcon />
      </motion.div>

      <RadixSlider.Root
        ref={ref}
        value={[volume]}
        onValueChange={([v]) => setVolume(Math.floor(v))}
        step={0.01}
        aria-label="Volume"
        className="relative flex w-full max-w-[200px] grow cursor-grab touch-none items-center py-4 select-none active:cursor-grabbing"
        onPointerMove={(e) => {
          if (e.buttons > 0) clientX.jump(e.clientX)
        }}
        onLostPointerCapture={() => {
          animate(overflow, 0, { type: 'spring', bounce: 0.5 })
        }}>
        <motion.div
          style={{
            scaleX,
            scaleY,
            transformOrigin,
            height,
            marginTop: margin,
            marginBottom: margin,
          }}
          className="flex grow">
          <RadixSlider.Track className="relative isolate h-full grow overflow-hidden rounded-full bg-neutral-300 dark:bg-neutral-600">
            <RadixSlider.Range className="absolute h-full bg-neutral-900 dark:bg-white" />
          </RadixSlider.Track>
        </motion.div>
        <RadixSlider.Thumb aria-label="Volume" className="outline-none" />
      </RadixSlider.Root>

      <motion.div
        animate={{
          scale: region === 'right' ? [1, 1.4, 1] : 1,
          transition: { duration: 0.25 },
        }}
        style={{ x: rightX }}>
        <SpeakerWaveIcon />
      </motion.div>
    </motion.div>
  )
}

/** Sigmoid falloff: grows linearly at first, then eases toward `max` */
function decay(value: number, max: number) {
  if (max === 0) return 0
  const entry = value / max
  const sigmoid = 2 * (1 / (1 + Math.exp(-entry)) - 0.5)
  return sigmoid * max
}

const iconClass = 'size-5 text-neutral-900 dark:text-white'

function SpeakerMutedIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden
      className={iconClass}>
      <path d="M10.047 3.062a.75.75 0 0 1 .453.688v12.5a.75.75 0 0 1-1.264.546L5.203 13H2.667a.75.75 0 0 1-.7-.48A6.985 6.985 0 0 1 1.5 10c0-.887.165-1.737.468-2.52a.75.75 0 0 1 .7-.48h2.535l4.033-3.796a.75.75 0 0 1 .811-.142ZM13.78 7.22a.75.75 0 1 0-1.06 1.06L14.44 10l-1.72 1.72a.75.75 0 0 0 1.06 1.06l1.72-1.72 1.72 1.72a.75.75 0 1 0 1.06-1.06L16.56 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L15.5 8.94l-1.72-1.72Z" />
    </svg>
  )
}

function SpeakerWaveIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden
      className={iconClass}>
      <path d="M10.5 3.75a.75.75 0 0 0-1.264-.546L5.203 7H2.667a.75.75 0 0 0-.7.48A6.985 6.985 0 0 0 1.5 10c0 .887.165 1.737.468 2.52.111.29.39.48.7.48h2.535l4.033 3.796a.75.75 0 0 0 1.264-.546V3.75ZM16.45 5.05a.75.75 0 0 0-1.06 1.061 5.5 5.5 0 0 1 0 7.778.75.75 0 0 0 1.06 1.06 7 7 0 0 0 0-9.899Z" />
      <path d="M14.329 7.172a.75.75 0 0 0-1.061 1.06 2.5 2.5 0 0 1 0 3.536.75.75 0 0 0 1.06 1.06 4 4 0 0 0 0-5.656Z" />
    </svg>
  )
}

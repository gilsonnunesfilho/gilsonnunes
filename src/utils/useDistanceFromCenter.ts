import { MotionValue, useMotionValue, useTransform } from 'framer-motion'
import { useLayoutEffect, useRef, useState } from 'react'

type MotionValueCoordinates = {
  x: MotionValue<number> | null
  y: MotionValue<number> | null
}

export function useDistanceFromCenter({ x, y }: MotionValueCoordinates) {
  const ref = useRef<HTMLButtonElement>(null)
  const [bounds, setBounds] = useState(() => getBoundingRect(ref.current))
  const mouseX = useMotionValue(Infinity)
  const mouseY = useMotionValue(Infinity)
  const safeX = x ?? mouseX ?? 0
  const safeY = y ?? mouseY ?? 0

  useLayoutEffect(() => {
    setBounds(getBoundingRect(ref.current))

    const handler = () => {
      setBounds(getBoundingRect(ref.current))
    }
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [ref])

  const xDistance: MotionValue<number> = useTransform(safeX, (val) => {
    return val - bounds.x - bounds.width / 2
  })

  const yDistance: MotionValue<number> = useTransform(safeY, (val) => {
    return val - bounds.y - bounds.height / 2
  })

  const distanceFromCenter = useTransform(
    [xDistance, yDistance],
    ([x, y]: number[]) => Math.sqrt(x * x + y * y),
  )

  return { ref, distanceFromCenter }
}

function getBoundingRect(element?: Element | null) {
  if (!element) {
    return {
      x: 0,
      width: 0,
      y: 0,
      height: 0,
    }
  }
  return element.getBoundingClientRect()
}

import { MotionValue } from 'motion/react'
import { createContext } from 'react'

export const TilesContext = createContext<{
  x: MotionValue<number> | null
  y: MotionValue<number> | null
}>({
  x: null,
  y: null,
})

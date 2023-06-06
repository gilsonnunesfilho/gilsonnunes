import { CSSProperties } from 'react'

declare global {
  type CSSWithVars = CSSProperties | Record<`--${string}`, string | number>
}

import { CSSProperties } from 'react'
import { SVGProps } from 'react'

declare global {
  type CSSWithVars = CSSProperties | Record<`--${string}`, string | number>
  type IllustrationProps = SVGProps<SVGSVGElement> & {
    isOpen?: boolean
  }
}

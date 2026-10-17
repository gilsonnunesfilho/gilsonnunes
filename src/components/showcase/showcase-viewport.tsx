import { cn } from '@/utils/cn'
import { motion } from 'motion/react'
import { ComponentProps } from 'react'

type Props = ComponentProps<typeof motion.div> & {}

export function Viewport({ ...props }: Props) {
  return (
    <motion.div
      layoutId="content"
      className={cn('h-full', 'relative isolate')}
      {...props}
    />
  )
}

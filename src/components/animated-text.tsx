'use client'

import { cn } from '@/utils/cn'
import { motion } from 'motion/react'
import { ComponentProps } from 'react'

type Tag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div'

type Props = ComponentProps<typeof motion.h1> & {
  tag?: Tag
}

const tags = {
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  h4: motion.h4,
  h5: motion.h5,
  h6: motion.h6,
  p: motion.p,
  span: motion.span,
  div: motion.div,
}

export function AnimatedText({ className, tag = 'h2', ...props }: Props) {
  const Tag = tags[tag]

  return (
    <Tag
      className={cn(
        '-my-4 bg-linear-to-r from-orange-500 bg-clip-text py-4 text-transparent',
        className,
      )}
      {...props}
    />
  )
}

'use client'

import { cn } from '@/utils/cn'
import { motion } from 'framer-motion'
import { ComponentProps, forwardRef } from 'react'

type Tag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div'

type Props = ComponentProps<typeof motion.h1> & {
  tag?: Tag
}

function getTag(tag: Tag) {
  switch (tag) {
    case 'h6':
      return motion.h6
    case 'h5':
      return motion.h5
    case 'h4':
      return motion.h4
    case 'h3':
      return motion.h3
    case 'h2':
      return motion.h2
    case 'h1':
      return motion.h1
    case 'p':
      return motion.p
    case 'span':
      return motion.span
    case 'div':
      return motion.div
  }
}

export const AnimatedText = forwardRef<
  React.ElementRef<typeof motion.h1>,
  Props
>(function ({ className, tag = 'h2', ...props }, forwardedRef) {
  const Tag = getTag(tag)

  return (
    <Tag
      className={cn(
        '-my-4 bg-gradient-to-r from-orange-500 bg-clip-text py-4 text-transparent',
        className,
      )}
      ref={forwardedRef}
      {...props}
    />
  )
})

AnimatedText.displayName = 'AnimatedText'

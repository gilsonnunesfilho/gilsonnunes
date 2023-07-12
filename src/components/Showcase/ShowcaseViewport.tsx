import { cn } from '@/utils/cn'
import { motion } from 'framer-motion'
import { ComponentPropsWithoutRef, ElementRef, forwardRef } from 'react'

type Props = ComponentPropsWithoutRef<typeof motion.div> & {}

export const Viewport = forwardRef<ElementRef<typeof motion.div>, Props>(
  function ({ ...props }, forwardedRef) {
    return (
      <motion.div
        layoutId="content"
        className={cn('h-full', 'relative isolate')}
        ref={forwardedRef}
        {...props}
      />
    )
  },
)

Viewport.displayName = 'ShowcaseViewport'

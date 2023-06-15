'use client'

import { cn } from '@/utils/cn'
import { motion } from 'framer-motion'

export function Square({ isBig }: { isBig: boolean }) {
  return (
    <motion.div
      layoutId="quadrado"
      transition={{
        type: 'spring',
      }}
      className={cn('bg-yellow-600', isBig ? 'h-80 w-80' : 'h-20 w-20')}
    />
  )
}

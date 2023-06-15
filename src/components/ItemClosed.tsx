'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { LayoutGroup, motion } from 'framer-motion'
import { cn } from '@/utils/cn'

type ItemProps = {
  slug: string
}

export function ItemClosed({ slug }: ItemProps) {
  const [isClosing, setIsClosing] = useState(false)
  const router = useRouter()

  return (
    <>
      <button
        onClick={() => {
          router.push(`/works/${slug}`)
        }}
        className="absolute inset-0 z-30"
      />
      <div className={cn('h-full', isClosing && 'z-20')}>
        <LayoutGroup id={slug}>
          <motion.div
            layoutId="item"
            onLayoutAnimationStart={() => setIsClosing(true)}
            onLayoutAnimationComplete={() => setIsClosing(false)}
            style={{
              borderRadius: 10,
            }}
            className="relative h-full w-full overflow-hidden bg-white dark:bg-neutral-900">
            <motion.div
              layoutId="intro"
              className={cn(
                'h-full p-5 text-white',
                'bg-blue-800',
                isClosing ? 'bg-pink-800' : 'bg-blue-800',
              )}>
              <motion.div layoutRoot layoutId="content" className="relative">
                <motion.div layoutId="header" className="overflow-hidden">
                  <motion.h2
                    layout="position"
                    className="truncate text-xl font-bold leading-normal">
                    {slug}
                  </motion.h2>
                </motion.div>

                <motion.div layoutId="paragraph" className="overflow-hidden">
                  <motion.p layout="position" className="truncate">
                    Lorem, ipsum dolor sit amet consectetur adipisicing elit.
                  </motion.p>
                </motion.div>
              </motion.div>
            </motion.div>
          </motion.div>
        </LayoutGroup>
      </div>
    </>
  )
}

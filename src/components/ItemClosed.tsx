'use client'

import { Client } from '@/data/clients'
import { cn } from '@/utils/cn'
import { rememberScrollPosition } from '@/utils/scrollMemory'
import { LayoutGroup, MotionConfig, motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type ItemProps = {
  client: Client
}

export function ItemClosed({ client }: ItemProps) {
  const [isClosing, setIsClosing] = useState(false)
  const router = useRouter()

  return (
    <>
      <MotionConfig
        transition={{
          type: 'spring',
          mass: 0.5,
          damping: 12,
          stiffness: 100,
        }}>
        <button
          onClick={() => {
            rememberScrollPosition()
            router.push(`/works/${client.slug}`)
          }}
          className="absolute inset-0 z-20"
        />
        <div className={cn('relative h-full', isClosing && 'z-10')}>
          <LayoutGroup id={client.slug}>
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
                  'bg-slate-600',
                  // isClosing ? 'bg-pink-800' : 'bg-blue-800',
                )}>
                <motion.div layoutRoot layoutId="content" className="relative">
                  <motion.div layoutId="header" className="overflow-hidden">
                    <motion.h2
                      layout="position"
                      className="truncate text-xl font-bold leading-normal">
                      {client.name}
                    </motion.h2>
                  </motion.div>

                  <motion.div layoutId="paragraph" className="overflow-hidden">
                    {/* <motion.p layout="position" className="truncate">
                    Lorem, ipsum dolor sit amet consectetur adipisicing elit.
                  </motion.p> */}
                  </motion.div>
                </motion.div>
              </motion.div>
            </motion.div>
          </LayoutGroup>
        </div>
      </MotionConfig>
    </>
  )
}

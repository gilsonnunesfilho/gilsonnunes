'use client'

import { Client } from '@/data/clients'
import { cn } from '@/utils/cn'
import { rememberScrollPosition } from '@/utils/scrollMemory'
import { LayoutGroup, MotionConfig, motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'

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
        <Dialog.Trigger asChild>
          <button
            onClick={() => {
              rememberScrollPosition()
              router.push(`/works/${client.slug}`)
            }}
            className="absolute inset-0 z-20"
          />
        </Dialog.Trigger>
        <div className={cn('relative h-full', isClosing && 'z-[11]')}>
          <LayoutGroup id={client.slug}>
            <motion.div
              layoutId="item"
              onLayoutAnimationStart={() => setIsClosing(true)}
              onLayoutAnimationComplete={() => setIsClosing(false)}
              style={
                {
                  '--rounded-t': '10px',
                  '--rounded-b': '10px',
                } as CSSWithVars
              }
              className="relative h-full w-full overflow-hidden rounded-b-[--rounded-b] rounded-t-[--rounded-t] bg-white dark:bg-neutral-900">
              <motion.div
                layoutId="intro"
                style={
                  {
                    '--bg-light': client.themes?.light?.background,
                    '--fg-light': client.themes?.light?.foreground,
                    '--accent-light': client.themes?.light?.accent,
                    '--bg-dark': client.themes?.dark?.background,
                    '--fg-dark': client.themes?.dark?.foreground,
                    '--accent-dark': client.themes?.dark?.accent,
                  } as CSSWithVars
                }
                className={cn(
                  client.themes?.light && 'bg-[--bg-light] text-[--fg-light]',
                  client.themes?.dark &&
                    'dark:bg-[--bg-dark] dark:text-[--fg-dark]',
                  'h-full p-5',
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
                    Lorem, ipsum dolor sit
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

'use client'

import * as Card from '@/components/Card'
import { clientSchema, clients } from '@/data/clients'
import { cn } from '@/utils/cn'
import * as Dialog from '@radix-ui/react-dialog'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

type TileProps = React.ComponentProps<typeof motion.button> & {
  client: (typeof clients)[number]
  contrast: number
  href: string
  index: number
  level: number
}

function getLevelBase(level: number) {
  let className: string
  switch (level) {
    case 1:
      return (className = 'col-[span_1] row-[span_1]')
    case 2:
      return (className = 'col-[span_2] row-[span_1]')
    case 3:
      return (className = 'col-[span_2] row-[span_2]')
    case 4:
      return (className = 'col-[span_3] row-[span_2]')
    case 5:
      return (className = 'col-[span_3] row-[span_3]')
  }
}

function getLevelMd(level: number) {
  let className: string
  switch (level) {
    case 1:
      return (className = 'md:col-[span_2] md:row-[span_1]')
    case 2:
      return (className = 'md:col-[span_4] md:row-[span_1]')
    case 3:
      return (className = 'md:col-[span_4] md:row-[span_2]')
    case 4:
      return (className = 'md:col-[span_4] md:row-[span_3]')
    case 5:
      return (className = 'md:col-[span_6] md:row-[span_3]')
  }
}

function getLevelLg(level: number) {
  let className: string
  switch (level) {
    case 1:
      return (className = 'lg:col-span-1 lg:row-[span_2]')
    case 2:
      return (className = 'lg:col-span-2 lg:row-[span_2]')
    case 3:
      return (className = 'lg:col-span-2 lg:row-[span_3]')
    case 4:
      return (className = 'lg:col-span-2 lg:row-[span_4]')
    case 5:
      return (className = 'lg:col-span-2 lg:row-[span_5]')
  }
}

export function Tile({
  className,
  client,

  href,
  index,
  level,
  ...props
}: TileProps) {
  const [isLeaving, setIsLeaving] = useState(false)
  const router = useRouter()
  // const [isOpen, setIsOpen] = useState(false)

  const { name, slug } = clientSchema.parse(client)

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <motion.button
          onClick={() => router.push(`/works/${slug}`)}
          initial="resting"
          whileHover="hovering"
          whileTap="taping"
          variants={{
            resting: {
              zIndex: undefined,
              scale: 1,
            },
            hovering: {
              zIndex: 1,
              scale: 1.1,
            },
            taping: {
              zIndex: 1,
              scale: 1,
            },
          }}
          style={{
            zIndex: isLeaving ? 9990 : undefined,
          }}
          className={cn(
            getLevelBase(level),
            getLevelMd(level),
            getLevelLg(level),
            'relative flex min-h-[4rem] min-w-0 flex-col focus:outline-none',
            className,
          )}
          {...props}>
          <motion.div
            layoutId={slug}
            layoutRoot
            transition={{
              type: 'spring',
              bounce: 1,
              damping: 16,
              mass: 0.8,
              stiffness: 140,
            }}
            onLayoutAnimationStart={() => setIsLeaving(true)}
            onLayoutAnimationComplete={() => setIsLeaving(false)}
            className="h-full w-full">
            <Card.Root asChild>
              <motion.div layoutId={'root' + slug}>
                <Card.Header client={client} asChild>
                  <motion.header
                    layoutId={'header' + slug}
                    className="flex h-full flex-col">
                    <Card.Title className="mt-auto truncate text-xs">
                      {name}
                    </Card.Title>
                  </motion.header>
                </Card.Header>
              </motion.div>
            </Card.Root>
          </motion.div>
        </motion.button>
      </Dialog.Trigger>
    </Dialog.Root>
  )
}

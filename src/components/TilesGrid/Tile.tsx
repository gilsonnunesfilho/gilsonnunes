'use client'

import * as Card from '@/components/Card'
import { XCircle } from '@/components/Icon'
import { clientSchema, clients } from '@/data/clients'
import { cn } from '@/utils/cn'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'

type TileProps = React.ComponentProps<typeof motion.button> & {
  client: (typeof clients)[number]
  contrast: number
  href: string
  index: number
  level: number
}

export function Tile({
  className,
  client,
  contrast,
  href,
  index,
  level,
  ...props
}: TileProps) {
  const [isEntering, setIsEntering] = useState(false)
  const [isLeaving, setIsLeaving] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const { name, slug } = clientSchema.parse(client)

  function getLevelBase() {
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

  function getLevelMd() {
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

  function getLevelLg() {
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

  return (
    <Dialog.Root onOpenChange={setIsOpen}>
      <Dialog.Trigger asChild>
        <motion.button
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
            getLevelBase(),
            getLevelMd(),
            getLevelLg(),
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
                <Card.Header client={client} contrast={contrast} asChild>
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
      <AnimatePresence mode="wait">
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                exit={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="fixed inset-0 z-10 grid justify-center bg-black/5 backdrop-blur-xl">
                <Dialog.Content onPointerDownOutside={() => setIsOpen(false)}>
                  <motion.div
                    layoutId={slug}
                    layoutRoot
                    style={{
                      zIndex: isEntering ? 9991 : undefined,
                    }}
                    transition={{
                      type: 'spring',
                      bounce: 1,
                      damping: 16,
                      mass: 0.8,
                      stiffness: 140,
                    }}
                    onLayoutAnimationStart={() => setIsEntering(true)}
                    onLayoutAnimationComplete={() => setIsEntering(false)}
                    className="w-[100vw] max-w-screen-md">
                    <Card.Root asChild>
                      <motion.div
                        layoutId={'root' + slug}
                        className="max-h-[100dvh] rounded-b-none rounded-t-none md:mt-[5rem] md:max-h-[calc(100dvh_-_5rem)] md:rounded-t-3xl">
                        <div className="[overflow:overlay]">
                          <Card.Header
                            client={client}
                            contrast={contrast}
                            asChild>
                            <motion.header
                              layoutId={'header' + slug}
                              className="flex min-h-[18.5rem] flex-col">
                              <Dialog.Title asChild>
                                <Card.Title className="mt-auto truncate">
                                  {name}
                                </Card.Title>
                              </Dialog.Title>
                              <Dialog.Description>
                                Responsive Website
                              </Dialog.Description>
                            </motion.header>
                          </Card.Header>

                          <Card.Content className="space-y-4 p-5">
                            {Array(20)
                              .fill(null)
                              .map((_, i) => (
                                <p key={i}>
                                  Lorem ipsum, dolor sit amet consectetur
                                  adipisicing elit. Temporibus, cupiditate.
                                  Ratione laudantium, alias sunt dolore harum
                                  voluptates earum cupiditate incidunt
                                  inventore, magni odio voluptatem, quod
                                  excepturi nesciunt modi veniam minima.
                                </p>
                              ))}
                          </Card.Content>
                        </div>
                        <Dialog.Close className="group absolute right-5 top-5 rounded-full p-2">
                          <div className="absolute inset-0 rounded-full bg-current opacity-10" />
                          <XCircle
                            weight="fill"
                            size="2rem"
                            className="relative"
                          />
                        </Dialog.Close>
                      </motion.div>
                    </Card.Root>
                  </motion.div>
                </Dialog.Content>
              </motion.div>
            </Dialog.Overlay>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}

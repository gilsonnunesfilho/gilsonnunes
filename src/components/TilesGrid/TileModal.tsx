'use client'

import * as Card from '@/components/Card'
import { XCircle } from '@/components/Icon'
import { Client, Clients } from '@/data/clients'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type TileModalProps = {
  client: Client
  similars?: Clients
}

export function TileModal({ client, similars }: TileModalProps) {
  const [isEntering, setIsEntering] = useState(false)
  const router = useRouter()

  return (
    <Dialog.Root onOpenChange={() => router.push('/')}>
      <AnimatePresence mode="wait">
        <Dialog.Portal forceMount>
          <Dialog.Overlay asChild forceMount>
            <motion.div
              initial={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 z-10 grid justify-center bg-black/5 backdrop-blur-xl">
              <Dialog.Content onPointerDownOutside={() => router.push('/')}>
                <motion.div
                  layoutId={client.slug}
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
                      layoutId={'root' + client.slug}
                      className="max-h-[100dvh] rounded-b-none rounded-t-none md:mt-[5rem] md:max-h-[calc(100dvh_-_5rem)] md:rounded-t-3xl">
                      <div className="[overflow:overlay]">
                        <Card.Header client={client} asChild>
                          <motion.header
                            layoutId={'header' + client.slug}
                            className="flex min-h-[18.5rem] flex-col">
                            <Dialog.Title asChild>
                              <Card.Title className="mt-auto truncate">
                                {client.name}
                              </Card.Title>
                            </Dialog.Title>
                            <Dialog.Description>
                              Responsive Website
                            </Dialog.Description>
                          </motion.header>
                        </Card.Header>

                        <Card.Content className="space-y-4 p-4">
                          {Array(2)
                            .fill(null)
                            .map((_, i) => (
                              <p key={i}>
                                Lorem ipsum, dolor sit amet consectetur
                                adipisicing elit. Temporibus, cupiditate.
                                Ratione laudantium, alias sunt dolore harum
                                voluptates earum cupiditate incidunt inventore,
                                magni odio voluptatem, quod excepturi nesciunt
                                modi veniam minima.
                              </p>
                            ))}
                          <div className="flex flex-wrap gap-2">
                            {similars?.map((similar) => (
                              <button
                                key={similar.slug}
                                onClick={() =>
                                  router.push(`/works/${similar.slug}`)
                                }
                                className="rounded-md bg-slate-400 p-5 outline hover:bg-slate-500">
                                {similar.name}
                              </button>
                            ))}
                          </div>
                        </Card.Content>
                      </div>
                      <Dialog.Close
                        onClick={() => router.push('/')}
                        className="group absolute right-5 top-5 rounded-full bg-black/50 p-2 text-white backdrop-blur-xl">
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
      </AnimatePresence>
    </Dialog.Root>
  )
}

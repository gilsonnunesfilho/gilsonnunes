'use client'

import { Client, clients } from '@/data/clients'
import { cn } from '@/utils/cn'
import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
} from 'framer-motion'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { sortedClients } from './TilesGrid'

type ItemProps = {
  client: Client
}

export function ItemOpen({ client }: ItemProps) {
  const [isOpening, setIsOpening] = useState(false)
  const router = useRouter()
  const clientIndex = sortedClients.findIndex((c) => c.slug === client.slug)
  const prevClient =
    sortedClients[
      clientIndex === 0 ? sortedClients.length - 1 : clientIndex - 1
    ]
  const nextClient = sortedClients[(clientIndex + 1) % sortedClients.length]

  return (
    <>
      <MotionConfig
        transition={{
          type: 'spring',
          mass: 1.75,
          damping: 30,
          stiffness: 250,
        }}>
        <div className="fixed inset-0 z-50">
          <LayoutGroup id={client.slug}>
            <button
              onClick={() =>
                router.push('/test', {
                  forceOptimisticNavigation: true,
                })
              }>
              <motion.div
                initial={{
                  opacity: 0,
                }}
                exit={{
                  opacity: 0,
                }}
                animate={{
                  opacity: 1,
                }}
                className="absolute inset-0 "
              />
            </button>
            <motion.div
              onLayoutAnimationStart={() => setIsOpening(true)}
              onLayoutAnimationComplete={() => setIsOpening(false)}
              layoutId="item"
              style={
                {
                  '--rounded-t': '40px',
                  '--rounded-b': '0px',
                } as CSSWithVars
              }
              className="absolute inset-0 m-auto grid w-full max-w-3xl grid-rows-[24rem_1fr] bg-white [overflow:overlay] dark:bg-neutral-900 md:mt-10 md:rounded-b-[--rounded-b] md:rounded-t-[--rounded-t]">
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
                  'flex h-96 p-5',
                )}>
                <motion.div
                  layoutRoot
                  layoutId="content"
                  className="relative mt-auto grid">
                  <motion.div layoutId="header" className="overflow-hidden">
                    <motion.h2
                      layout="position"
                      className="truncate text-xl font-bold leading-normal">
                      {client.name}
                    </motion.h2>
                  </motion.div>

                  <motion.div layoutId="paragraph" className="overflow-hidden">
                    <motion.p layout="position" className="truncate">
                      Lorem, ipsum dolor sit
                    </motion.p>
                  </motion.div>
                </motion.div>
              </motion.div>
              <article className="pb-32">
                <div className="flex justify-between gap-5 p-5">
                  <button
                    onClick={() => router.push('/works/' + prevClient.slug)}>
                    Prev: {prevClient.name}
                  </button>
                  <button
                    onClick={() => router.push('/works/' + nextClient.slug)}>
                    Next: {nextClient.name}
                  </button>
                </div>
                {Array(3)
                  .fill(null)
                  .map((_, i) => (
                    <section key={i} className="space-y-4 p-5">
                      <p>
                        Lorem ipsum dolor, sit amet consectetur adipisicing
                        elit. Rerum officia repellat harum, necessitatibus
                        deserunt perspiciatis est magni veniam! Blanditiis
                        recusandae ut error iure neque dolore exercitationem
                        magnam optio non accusantium.
                      </p>
                      <p>
                        Lorem ipsum, dolor sit amet consectetur adipisicing
                        elit. Modi illo expedita perferendis maxime provident.
                        Alias, illo at, ab consectetur deserunt dolor culpa
                        cumque repellat odio harum commodi pariatur inventore
                        corrupti.
                      </p>
                      <p>
                        Lorem ipsum dolor, sit amet consectetur adipisicing
                        elit. Eius laudantium, deleniti enim necessitatibus rem
                        vel aut nobis delectus officia molestias distinctio
                        maiores corrupti accusantium atque fugiat nam? Tenetur,
                        earum inventore!
                      </p>
                      <p>
                        Lorem ipsum dolor sit amet consectetur, adipisicing
                        elit. Odio minima autem facilis quos est voluptatum
                        animi recusandae inventore earum unde, ad dolorem
                        tempora reprehenderit. Tempore veniam temporibus
                        doloribus commodi eaque.
                      </p>
                    </section>
                  ))}
              </article>
            </motion.div>
          </LayoutGroup>
        </div>
      </MotionConfig>
    </>
  )
}

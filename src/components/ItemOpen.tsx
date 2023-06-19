'use client'

import { Client } from '@/data/clients'
import { cn } from '@/utils/cn'
import { LayoutGroup, MotionConfig, motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { sortedClients } from './TilesGrid'
import * as Dialog from '@radix-ui/react-dialog'
import { XCircle } from '@/components/Icon'

type ItemProps = {
  client: Client
}

export function ItemOpen({ client }: ItemProps) {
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
        <Dialog.DialogContent asChild forceMount aria-describedby={undefined}>
          <div className="fixed inset-0 z-50">
            <Dialog.Close className="absolute right-4 top-4">
              <XCircle weight="fill" className="text-[2rem]" />
            </Dialog.Close>
            <LayoutGroup id={client.slug}>
              {/* <button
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
                  </button> */}
              <motion.div
                layoutId="item"
                style={
                  {
                    '--rounded-t': '40px',
                    '--rounded-b': '0px',
                  } as CSSWithVars
                }
                className={cn(
                  'absolute inset-0 m-auto grid w-full max-w-3xl overflow-hidden bg-white dark:bg-neutral-900 md:mt-10 md:rounded-b-[--rounded-b] md:rounded-t-[--rounded-t]',
                )}>
                <div
                  className={cn(
                    'grid grid-rows-[24rem_1fr] [overflow:overlay]',
                    'scrollbar:w-3.5',
                    'scrollbar-track:border-0 scrollbar-track:border-l scrollbar-track:border-solid',
                    'scrollbar-thumb:rounded-full scrollbar-thumb:border-2 scrollbar-thumb:border-solid scrollbar-thumb:bg-clip-content',
                    'scrollbar-track:border-neutral-300 scrollbar-track:bg-neutral-100',
                    'dark:scrollbar-track:border-neutral-700 dark:scrollbar-track:bg-neutral-900',
                    'scrollbar-thumb:bg-neutral-500 hover:scrollbar-thumb:bg-neutral-600',
                    'dark:scrollbar-thumb:bg-neutral-500 dark:hover:scrollbar-thumb:bg-neutral-400',
                    'scrollbar-thumb:border-[transparent]',
                  )}>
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
                      client.themes?.light &&
                        'bg-[--bg-light] text-[--fg-light]',
                      client.themes?.dark &&
                        'dark:bg-[--bg-dark] dark:text-[--fg-dark]',
                      'flex h-96 p-5',
                    )}>
                    <motion.div
                      layoutRoot
                      layoutId="content"
                      className="relative mt-auto grid">
                      <motion.div layoutId="header" className="overflow-hidden">
                        <Dialog.Title asChild>
                          <motion.h2
                            layout="position"
                            className="truncate text-xl font-bold leading-normal">
                            {client.name}
                          </motion.h2>
                        </Dialog.Title>
                      </motion.div>

                      <motion.div
                        layoutId="paragraph"
                        className="overflow-hidden">
                        <motion.p layout="position" className="truncate">
                          Lorem, ipsum dolor sit
                        </motion.p>
                      </motion.div>
                    </motion.div>
                  </motion.div>
                  <article className="pb-32">
                    <div className="flex justify-between gap-5 p-5">
                      <button
                        onClick={() =>
                          router.push('/works/' + prevClient.slug)
                        }>
                        Prev: {prevClient.name}
                      </button>
                      <button
                        onClick={() =>
                          router.push('/works/' + nextClient.slug)
                        }>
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
                            elit. Modi illo expedita perferendis maxime
                            provident. Alias, illo at, ab consectetur deserunt
                            dolor culpa cumque repellat odio harum commodi
                            pariatur inventore corrupti.
                          </p>
                          <p>
                            Lorem ipsum dolor, sit amet consectetur adipisicing
                            elit. Eius laudantium, deleniti enim necessitatibus
                            rem vel aut nobis delectus officia molestias
                            distinctio maiores corrupti accusantium atque fugiat
                            nam? Tenetur, earum inventore!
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
                </div>
              </motion.div>
            </LayoutGroup>
          </div>
        </Dialog.DialogContent>
      </MotionConfig>
    </>
  )
}

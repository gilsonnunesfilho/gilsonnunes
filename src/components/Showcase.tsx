'use client'

import { Client } from '@/data/clients'
import { cn } from '@/utils/cn'
import { LayoutGroup, MotionConfig, motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import {
  ComponentPropsWithoutRef,
  ElementRef,
  forwardRef,
  useState,
} from 'react'
import { sortedClients } from './TilesGrid'

type Props = ComponentPropsWithoutRef<typeof motion.div> & {
  client: Client
  isOpen?: boolean
}

export const Showcase = forwardRef<ElementRef<typeof motion.div>, Props>(
  function ({ client, isOpen, ...props }: Props, forwardedRef) {
    const router = useRouter()
    const [isAnimating, setIsAnimating] = useState(false)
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
            // duration: 10,
          }}>
          <LayoutGroup id={client.slug}>
            <motion.div
              style={
                {
                  '--rounded-t': isOpen ? 40 : 12,
                  '--rounnded-b': isOpen ? 0 : 12,
                  '--bg-light': client.themes?.light?.background,
                  '--fg-light': client.themes?.light?.foreground,
                  '--accent-light': client.themes?.light?.accent,
                  '--bg-dark': client.themes?.dark?.background,
                  '--fg-dark': client.themes?.dark?.foreground,
                  '--accent-dark': client.themes?.dark?.accent,
                } as CSSWithVars
              }
              animate={{
                '--rounded-t': isOpen ? 40 : 12,
                '--rounnded-b': isOpen ? 0 : 12,
              }}
              layoutId="showcase"
              className={cn(
                'absolute inset-0',
                'h-full',
                // isOpen ? 'h-full' : 'h-[240px]',
                'overflow-hidden',
                'bg-white dark:bg-neutral-900 md:rounded-t-[--rounded-t] md:rounded-b-[--rounded-b]',
              )}>
              <motion.div
                layoutId="scroll"
                className={cn(
                  isOpen && '[scrollbar-gutter:stable]',
                  isOpen
                    ? 'overflow-y-auto overflow-x-hidden'
                    : 'overflow-hidden',
                  'absolute inset-0',
                  'scrollbar:w-3.5',
                  'scrollbar-track:border-0 scrollbar-track:border-l scrollbar-track:border-solid',
                  'scrollbar-track:border-neutral-200 dark:scrollbar-track:border-neutral-700',
                  'scrollbar-track:bg-neutral-50 dark:scrollbar-track:bg-neutral-950',
                  'scrollbar-thumb:rounded-full scrollbar-thumb:border-2 scrollbar-thumb:border-solid scrollbar-thumb:bg-clip-content',
                  'scrollbar-thumb:bg-neutral-500 hover:scrollbar-thumb:bg-[--accent-light]',
                  'dark:scrollbar-thumb:bg-neutral-600 dark:hover:scrollbar-thumb:bg-[--accent-dark]',
                  'scrollbar-thumb:border-[transparent]',
                )}
                ref={forwardedRef}
                {...props}>
                <motion.div
                  layoutId="content"
                  className={cn('h-full', 'relative isolate')}>
                  <motion.div
                    layoutId="intro"
                    className={cn('relative flex p-5', 'h-full max-h-80')}>
                    <motion.div
                      layoutId="bgColor"
                      className={cn(
                        client.themes?.light &&
                          'bg-[--bg-light] text-[--fg-light]',
                        client.themes?.dark &&
                          'dark:bg-[--bg-dark] dark:text-[--fg-dark]',
                        'absolute inset-0',
                      )}
                    />
                    <motion.div
                      layoutId="labels"
                      className="relative mt-auto grid">
                      <motion.div layoutId="header" className="overflow-hidden">
                        <motion.h2
                          layout="position"
                          className="truncate text-xl font-bold leading-normal">
                          {client.name}
                        </motion.h2>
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
                  {isOpen && (
                    <motion.article
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      layout="position"
                      className="pb-32">
                      <div className="-z-10 flex justify-between gap-5 p-5">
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
                              Lorem ipsum dolor, sit amet consectetur
                              adipisicing elit. Rerum officia repellat harum,
                              necessitatibus deserunt perspiciatis est magni
                              veniam! Blanditiis recusandae ut error iure neque
                              dolore exercitationem magnam optio non
                              accusantium.
                            </p>
                            <p>
                              Lorem ipsum, dolor sit amet consectetur
                              adipisicing elit. Modi illo expedita perferendis
                              maxime provident. Alias, illo at, ab consectetur
                              deserunt dolor culpa cumque repellat odio harum
                              commodi pariatur inventore corrupti.
                            </p>
                            <p>
                              Lorem ipsum dolor, sit amet consectetur
                              adipisicing elit. Eius laudantium, deleniti enim
                              necessitatibus rem vel aut nobis delectus officia
                              molestias distinctio maiores corrupti accusantium
                              atque fugiat nam? Tenetur, earum inventore!
                            </p>
                            <p>
                              Lorem ipsum dolor sit amet consectetur,
                              adipisicing elit. Odio minima autem facilis quos
                              est voluptatum animi recusandae inventore earum
                              unde, ad dolorem tempora reprehenderit. Tempore
                              veniam temporibus doloribus commodi eaque.
                            </p>
                          </section>
                        ))}
                    </motion.article>
                  )}
                </motion.div>
              </motion.div>
            </motion.div>
          </LayoutGroup>
        </MotionConfig>
      </>
    )
  },
)

Showcase.displayName = 'Showcase'

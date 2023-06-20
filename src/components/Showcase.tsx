'use client'

import * as Illustrations from '@/components/Illustrations'
import { Client } from '@/data/clients'
import { cn } from '@/utils/cn'
import { LayoutGroup, motion } from 'framer-motion'
import Link from 'next/link'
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
  function ({ client, isOpen, className, ...props }: Props, forwardedRef) {
    const [isAnimating, setIsAnimating] = useState(false)
    const clientIndex = sortedClients.findIndex((c) => c.slug === client.slug)
    const prevClient =
      sortedClients[
        clientIndex === 0 ? sortedClients.length - 1 : clientIndex - 1
      ]
    const nextClient = sortedClients[(clientIndex + 1) % sortedClients.length]
    const Illustration = client.componentName
      ? Illustrations[client.componentName]
      : null

    return (
      <LayoutGroup id={client.slug}>
        <motion.div
          style={
            {
              '--rounded-t': isOpen ? '40px' : '12px',
              '--rounded-b': isOpen ? '0px' : '12px',
              '--bg-light': client.themes?.light?.background,
              '--fg-light': client.themes?.light?.foreground,
              '--accent-light': client.themes?.light?.accent,
              '--bg-dark': client.themes?.dark?.background,
              '--fg-dark': client.themes?.dark?.foreground,
              '--accent-dark': client.themes?.dark?.accent,
            } as CSSWithVars
          }
          layoutId="showcase"
          onLayoutAnimationStart={() => setIsAnimating(true)}
          onLayoutAnimationComplete={() => setIsAnimating(false)}
          className={cn(
            'absolute inset-0',
            'h-full',
            'overflow-hidden',
            'bg-white dark:bg-neutral-900 md:rounded-b-[--rounded-b] md:rounded-t-[--rounded-t]',
            'border border-black/10 dark:border-white/10',
            !isOpen && 'rounded-xl',
            isAnimating && 'z-20',
            className,
          )}>
          <motion.div
            layoutId="scroll"
            className={cn(
              isOpen && '[scrollbar-gutter:stable]',
              isOpen ? 'overflow-y-auto overflow-x-hidden' : 'overflow-hidden',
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
                className={cn(
                  'relative flex p-5',
                  'h-full max-h-80',
                  client.themes?.light && 'bg-[--bg-light] text-[--fg-light]',
                  client.themes?.dark &&
                    'dark:bg-[--bg-dark] dark:text-[--fg-dark]',
                )}>
                <motion.div
                  layoutId="imagesContainer"
                  className={cn('absolute inset-0')}>
                  {client.imgSrcBg && (
                    <motion.div
                      layoutId="bgImg"
                      style={
                        {
                          '--bg-img-light': client.imgSrcBg.light
                            ? `url(${client.imgSrcBg.light})`
                            : undefined,
                          '--bg-img-dark': client.imgSrcBg.dark
                            ? `url(${client.imgSrcBg.dark})`
                            : undefined,
                          backgroundRepeat: 'repeat',
                          backgroundSize: client.imgSrcBg.size ?? '320px',
                          backgroundPosition: 'center',
                        } as CSSWithVars
                      }
                      className={cn(
                        'absolute inset-0',
                        client.imgSrcBg?.light && 'bg-[image:--bg-img-light]',
                        client.imgSrcBg?.dark &&
                          'dark:bg-[image:--bg-img-dark]',
                      )}
                    />
                  )}
                  {client.imgSrcFg && (
                    <motion.div
                      layoutId="fgImg"
                      layout="preserve-aspect"
                      className={cn(
                        'relative max-w-fit p-5',
                        isOpen && 'mx-auto',
                      )}>
                      <img src={client.imgSrcFg} alt="" />
                    </motion.div>
                  )}
                  {client.componentName && Illustration && (
                    <motion.div
                      layoutId="component"
                      layout="preserve-aspect"
                      className="h-full p-5">
                      <Illustration
                        isOpen={isOpen}
                        className="relative h-full w-full"
                      />
                    </motion.div>
                  )}
                </motion.div>
                <motion.div
                  layoutId="labels"
                  className="relative mx-auto mt-auto grid w-full max-w-3xl">
                  <motion.div layoutId="header" className="overflow-hidden">
                    {isOpen || !client.componentName ? (
                      <motion.h2
                        layout="position"
                        className="truncate text-xl font-bold leading-normal">
                        {client.name}
                      </motion.h2>
                    ) : null}
                  </motion.div>

                  <motion.div layoutId="paragraph" className="overflow-hidden">
                    {isOpen && client.description && (
                      <motion.p layout="position" className="truncate">
                        {client.description}
                      </motion.p>
                    )}
                  </motion.div>
                </motion.div>
              </motion.div>
              {isOpen && (
                <motion.article
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  layout="position"
                  className="mx-auto w-full max-w-3xl pb-32">
                  <div className="flex justify-between gap-5 p-5">
                    <Link scroll={false} href={`/works/${prevClient.slug}`}>
                      Prev: {prevClient.name}
                    </Link>
                    <Link scroll={false} href={`/works/${nextClient.slug}`}>
                      Next: {nextClient.name}
                    </Link>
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
                </motion.article>
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      </LayoutGroup>
    )
  },
)

Showcase.displayName = 'Showcase'

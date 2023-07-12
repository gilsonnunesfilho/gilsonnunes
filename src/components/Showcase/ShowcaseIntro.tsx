import { Client } from '@/data/clients'
import { cn } from '@/utils/cn'
import { motion } from 'framer-motion'
import { ComponentPropsWithoutRef, ElementRef, forwardRef } from 'react'
import * as Banners from '@/components/Banners'

type Props = ComponentPropsWithoutRef<typeof motion.div> & {
  client: Client
  isOpen?: boolean
}

export const Intro = forwardRef<ElementRef<typeof motion.div>, Props>(
  function ({ client, isOpen }) {
    const Banner = client.componentName ? Banners[client.componentName] : null
    return (
      <motion.div
        layoutId="intro"
        className={cn(
          'relative flex p-5',
          'h-full',
          isOpen && 'h-80 xl:h-[30rem]',
          client.themes?.light && 'bg-[--bg-light] text-[--fg-light]',
          client.themes?.dark && 'dark:bg-[--bg-dark] dark:text-[--fg-dark]',
        )}>
        {client.componentName && Banner && (
          <motion.div
            layoutId="component"
            className="absolute inset-0 grid h-full w-full place-content-center">
            <motion.div layoutId="imagem" className="h-full overflow-hidden">
              <Banner isOpen={isOpen} />
            </motion.div>
          </motion.div>
        )}
      </motion.div>
    )
  },
)

Intro.displayName = 'ShowcaseIntro'

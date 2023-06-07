'use client'

import { clients } from '@/data/clients'
import { cn } from '@/utils/cn'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useState } from 'react'

let items = [4, 2, 2, 2, 4, 5, 2, 5, 2, 4, 2, 2, 2, 3, 3, 4, 1, 1, 4, 2, 2, 2]

const sortedClients = clients
  .map((client) => client)
  .sort((a, b) => {
    if (a.name === '' || b.name === '') {
      return 1
    }
    if (b.name.toLowerCase() > a.name.toLowerCase()) {
      return -1
    }
    if (a.name.toLowerCase() > b.name.toLowerCase()) {
      return 1
    }
    return 0
  })

const cards = items.map((level, i) => {
  return {
    level,
    client: sortedClients[i % sortedClients.length],
  }
})

export function PortfolioGrid() {
  return (
    <motion.section
      transition={{ duration: 1 }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
      }}
      className="mx-auto max-w-screen-2xl">
      <Tiles22>
        {cards.map(({ level, client }, i) => {
          const contrast = i % 23
          const safeContrast = (contrast % 5) + 1
          return (
            <Tile
              key={i + 1}
              level={level}
              client={client}
              contrast={safeContrast}>
              <Link href={`/works/${client.slug}`} className="absolute inset-0">
                <div className="p-4">
                  <header className="">
                    <motion.h3
                      transition={{
                        duration: 1,
                      }}
                      layoutId={client?.slug + '_heading'}
                      className="text-xs font-bold leading-normal">
                      {client.name}
                    </motion.h3>
                  </header>
                  <div className="flex items-end justify-end p-4"></div>
                </div>
              </Link>
            </Tile>
          )
        })}
      </Tiles22>
    </motion.section>
  )
}

type TileProps = React.ComponentProps<typeof motion.div> & {
  level: number
  client: (typeof clients)[number]
  contrast: number
}

export function Tile({
  className,
  level,
  contrast,
  client,
  ...props
}: TileProps) {
  const [isAnimating, setIsAnimating] = useState(false)

  function getLevelBase() {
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

  function getLevelMd() {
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

  function getLevelLg() {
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

  function getContrastLight() {
    let className: string
    switch (contrast) {
      case 1:
        return (className = 'bg-neutral-50')
      case 2:
        return (className = 'bg-neutral-100')
      case 3:
        return (className = 'bg-neutral-200')
      case 4:
        return (className = 'bg-neutral-300')
      case 5:
        return (className = 'bg-neutral-400')
    }
  }

  function getContrastDark() {
    let className: string
    switch (contrast) {
      case 1:
        return (className = 'dark:bg-neutral-950')
      case 2:
        return (className = 'dark:bg-neutral-900')
      case 3:
        return (className = 'dark:bg-neutral-800')
      case 4:
        return (className = 'dark:bg-neutral-700')
      case 5:
        return (className = 'dark:bg-neutral-600')
    }
  }

  return (
    <motion.div
      layoutId={client.slug}
      transition={{
        duration: 1,
      }}
      onLayoutAnimationStart={() => {
        setIsAnimating(true)
      }}
      onLayoutAnimationComplete={() => {
        setIsAnimating(false)
      }}
      className={cn(
        isAnimating ? 'z-20' : 'z-auto',
        'relative isolate min-h-[4rem] rounded-lg',
        getContrastLight(),
        getContrastDark(),
        client.themes.light.background && 'bg-[--bg-light]',
        client.themes.light.foreground && 'text-[--fg-light]',
        client.themes.dark.background && 'dark:bg-[--bg-dark]',
        client.themes.dark.foreground && 'dark:text-[--fg-dark]',
        getLevelBase(),
        getLevelMd(),
        getLevelLg(),
        className,
      )}
      style={
        {
          '--bg-light': client.themes.light.background,
          '--fg-light': client.themes.light.foreground,
          '--accent-light': client.themes.light.accent,
          '--bg-dark': client.themes.dark.background,
          '--fg-dark': client.themes.dark.foreground,
          '--accent-dark': client.themes.dark.accent,
        } as CSSWithVars
      }
      {...props}
    />
  )
}

type TilesProps = React.ComponentProps<'div'> & {}

export function Tiles({ className, ...props }: TilesProps) {
  return (
    <div
      className={cn(
        'grid grid-flow-dense p-5',
        'gap-1.5 md:gap-2 lg:gap-2.5',
        'grid-cols-[repeat(5,_1fr)]',
        'md:grid-cols-[repeat(12,_1fr)]',
        'lg:grid-cols-[repeat(10,_1fr)] lg:grid-rows-[repeat(12,_1fr)]',
        className,
      )}
      {...props}
    />
  )
}

type Tiles22Props = TilesProps & {}

export function Tiles22({ className, ...props }: Tiles22Props) {
  return (
    <Tiles
      className={cn('aspect-[9/16] lg:aspect-video', className)}
      {...props}
    />
  )
}

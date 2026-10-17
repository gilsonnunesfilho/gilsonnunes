'use client'

import { Client, clients } from '@/data/clients'
import { cn } from '@/utils/cn'
import * as Dialog from '@radix-ui/react-dialog'
import { MotionConfig } from 'motion/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Showcase } from '../showcase/showcase'
import { Tiles22 } from '../tiles-grid/tiles'

let items = [4, 2, 2, 2, 4, 5, 2, 5, 2, 4, 2, 2, 2, 3, 3, 4, 1, 1, 4, 2, 2, 2]

const sortedClients = clients
  .map((client) => client)
  .sort((a, b) => {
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

export function Project() {
  return (
    <Tiles22 className="relative container mx-auto">
      {cards.map(({ client, level }) => (
        <Item key={client.slug} level={level} client={client} />
      ))}
    </Tiles22>
  )
}

type ItemProps = {
  client: Client
  level: number
}

// Keeps the card on top of its siblings until its shrink animation ends
let lastOpenedSlug: string | null = null

function Item({ client, level }: ItemProps) {
  const pathname = usePathname()
  const isOpen = pathname === '/works/' + client.slug
  // The whole tree remounts on route change (see DialogWrapper), so the
  // last opened card is tracked outside of component state.
  const [isClosing, setIsClosing] = useState(
    !isOpen && lastOpenedSlug === client.slug,
  )

  useEffect(() => {
    if (isOpen) {
      lastOpenedSlug = client.slug
    } else if (lastOpenedSlug === client.slug) {
      lastOpenedSlug = null
    }
  }, [isOpen, client.slug])

  return (
    <div
      className={cn(
        isClosing && 'z-[15]',
        getLevelBase(level),
        getLevelMd(level),
        getLevelLg(level),
        'relative grid min-w-0',
      )}>
      {pathname !== '/works/' + client.slug ? (
        <Dialog.Trigger asChild>
          <Link
            // scroll={false}
            href={`/works/${client.slug}`}
            className="relative select-none"
            aria-label={client.name}>
            <MotionConfig
              transition={{
                type: 'tween',
                ease: 'easeInOut',
              }}>
              <Showcase
                aria-hidden
                client={client}
                onSettled={() => setIsClosing(false)}
              />
            </MotionConfig>
          </Link>
        </Dialog.Trigger>
      ) : null}
    </div>
  )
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

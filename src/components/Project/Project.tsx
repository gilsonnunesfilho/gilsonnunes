'use client'

import { Client, clients } from '@/data/clients'
import { cn } from '@/utils/cn'
import * as Dialog from '@radix-ui/react-dialog'
import { MotionConfig, motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Showcase } from '../Showcase'
import { Tiles22 } from '../TilesGrid/Tiles'

const MotionLink = motion(Link)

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
    <Tiles22 className="container relative mx-auto">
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

function Item({ client, level }: ItemProps) {
  const pathname = usePathname()

  return (
    <div
      className={cn(
        getLevelBase(level),
        getLevelMd(level),
        getLevelLg(level),
        'relative grid min-w-0',
      )}>
      {pathname !== '/works/' + client.slug ? (
        <Dialog.Trigger asChild>
          <MotionLink
            scroll={false}
            href={`/works/${client.slug}`}
            className="relative select-none"
            aria-label={client.name}
            initial={{
              scale: 1,
            }}
            whileTap={{
              scale: 0.95,
            }}
            whileHover={{
              scale: 1.02,
            }}>
            <MotionConfig
              transition={{
                type: 'tween',
                ease: 'easeInOut',
              }}>
              <Showcase aria-hidden client={client} className="select-none" />
            </MotionConfig>
          </MotionLink>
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

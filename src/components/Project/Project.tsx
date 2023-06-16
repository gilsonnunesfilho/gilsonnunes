'use client'

import { ItemClosed } from '@/components/ItemClosed'
import { Client, clients } from '@/data/clients'
import { cn } from '@/utils/cn'
import { MotionConfig } from 'framer-motion'
import { Tiles22 } from '../TilesGrid/Tiles'
import { usePathname } from 'next/navigation'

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
    <Tiles22 className="mx-auto max-w-screen-2xl">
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
    <>
      <div
        className={cn(
          getLevelBase(level),
          getLevelMd(level),
          getLevelLg(level),
          'relative min-w-0',
        )}>
        <MotionConfig transition={{ type: 'spring', duration: 5 }}>
          {pathname !== `/works/${client.slug}` ? (
            <ItemClosed client={client} />
          ) : null}
        </MotionConfig>
      </div>
    </>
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

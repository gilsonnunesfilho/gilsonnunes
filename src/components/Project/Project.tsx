'use client'

import { Client, clients } from '@/data/clients'
import { cn } from '@/utils/cn'
import { usePathname, useRouter } from 'next/navigation'
import { Tiles22 } from '../TilesGrid/Tiles'
import { Showcase } from '../Showcase'
import * as Dialog from '@radix-ui/react-dialog'
import { rememberScrollPosition } from '@/utils/scrollMemory'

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
    <Tiles22 className="relative mx-auto max-w-screen-2xl">
      {/* <div
        className={cn(
          '[--line-color:rgb(0_0_0_/_.15)]',
          'dark:[--line-color:rgb(255_255_255_/_.15)]',
          '[background:linear-gradient(to_right,var(--line-color),var(--line-color)_50%,transparent_0,transparent)]',
          '[background-size:5px_1px]',
          'absolute -left-40 -right-40 top-0 h-px bg-white',
        )}
      />
      <div
        className={cn(
          '[--line-color:rgb(0_0_0_/_.15)]',
          'dark:[--line-color:rgb(255_255_255_/_.15)]',
          '[background:linear-gradient(to_right,var(--line-color),var(--line-color)_50%,transparent_0,transparent)]',
          '[background-size:5px_1px]',
          'absolute -left-40 -right-40 bottom-0 h-px bg-white',
        )}
      />
      <div
        className={cn(
          '[--line-color:rgb(0_0_0_/_.15)]',
          'dark:[--line-color:rgb(255_255_255_/_.15)]',
          '[background:linear-gradient(to_bottom,var(--line-color),var(--line-color)_50%,transparent_0,transparent)]',
          '[background-size:1px_5px]',
          'absolute -bottom-40 -top-40 left-0 w-px bg-white',
        )}
      />
      <div
        className={cn(
          '[--line-color:rgb(0_0_0_/_.15)]',
          'dark:[--line-color:rgb(255_255_255_/_.15)]',
          '[background:linear-gradient(to_bottom,var(--line-color),var(--line-color)_50%,transparent_0,transparent)]',
          '[background-size:1px_5px]',
          'absolute -bottom-40 -top-40 right-0 w-px bg-white',
        )}
      /> */}
      {cards.map(({ client, level }, index) => (
        <Item key={client.slug} level={level} index={index} client={client} />
      ))}
    </Tiles22>
  )
}

type ItemProps = {
  client: Client
  level: number
  index: number
}

function Item({ client, level, index }: ItemProps) {
  const pathname = usePathname()
  const router = useRouter()
  return (
    <>
      <Dialog.Trigger
        onClick={() => {
          rememberScrollPosition()
          router.push('/works/' + client.slug)
        }}
        className={cn(
          getLevelBase(level),
          getLevelMd(level),
          getLevelLg(level),
          'relative min-w-0 text-start',
        )}>
        {pathname !== `/works/${client.slug}` ? (
          <Showcase client={client} />
        ) : // <ItemClosed client={client} />
        null}
      </Dialog.Trigger>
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

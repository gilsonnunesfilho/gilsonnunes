'use client'

import { clients } from '@/data/clients'
import { motion } from 'framer-motion'
import { Tile } from './Tile'
import { Tiles22 } from './Tiles'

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

export function TilesGrid() {
  return (
    <motion.section className="mx-auto max-w-screen-2xl">
      <Tiles22>
        {cards.map(({ level, client }, i) => {
          const contrast = i % 23
          const safeContrast = (contrast % 5) + 1
          return (
            <Tile
              key={i + 1}
              href={`/works/${client.slug}`}
              level={level}
              client={client}
              index={i}
              contrast={safeContrast}
            />
          )
        })}
      </Tiles22>
    </motion.section>
  )
}

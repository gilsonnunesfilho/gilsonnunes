'use client'

import { Showcase } from '@/components/Showcase'
import { clients } from '@/data/clients'
import { cn } from '@/utils/cn'
import { useState } from 'react'

export default function Page() {
  const [isBig, setIsBig] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [clientIndex, setClientIndex] = useState(0)

  return (
    <div className="relative grid min-h-screen grid-cols-2 overflow-hidden bg-[#888]">
      <div className="fixed bottom-0 left-0 flex gap-px">
        <button
          onClick={() => setIsBig((a) => !a)}
          className="bg-neutral-500 px-4 py-2">
          Size
        </button>
        <button
          onClick={() => setIsOpen((a) => !a)}
          className="bg-neutral-500 px-4 py-2">
          Open
        </button>
        <button
          onClick={() =>
            setClientIndex((i) => (i < clients.length - 1 ? i + 1 : 0))
          }
          className="bg-neutral-500 px-4 py-2">
          Client {clientIndex}
        </button>
      </div>

      <div
        data-container
        className={cn(
          'sticky top-10',
          'grid',
          'mx-auto mt-10 h-[800px] w-[375px]',
        )}>
        {!isBig && <Showcase isOpen={isOpen} client={clients[clientIndex]} />}
      </div>
      {isBig && <Showcase isOpen={isOpen} client={clients[clientIndex]} />}
    </div>
  )
}

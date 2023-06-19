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
    <div className="relative">
      <div className="grid min-h-screen grid-cols-2 overflow-hidden bg-[#888]">
        <div className="fixed bottom-0 left-0 z-[9999] flex gap-px">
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
            'outline',
            'mx-auto mt-10 h-[80svh] w-[375px]',
          )}>
          {!isBig && <Showcase isOpen={isOpen} client={clients[clientIndex]} />}
        </div>
        <div className="relative h-full outline">
          {isBig && <Showcase isOpen={true} client={clients[clientIndex]} />}
        </div>
      </div>
      <div className="col-span-2 min-h-screen bg-neutral-800 text-white">
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Omnis eaque a
        quidem est distinctio placeat consequuntur repellat, molestiae enim,
        ducimus aperiam quis libero voluptatibus odio cupiditate eligendi
        aliquam ex quas exercitationem odit debitis vero itaque? Error voluptate
        iste molestias vero?
      </div>
    </div>
  )
}

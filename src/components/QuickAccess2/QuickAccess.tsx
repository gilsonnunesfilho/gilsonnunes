'use client'

import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from '@/components/DropdownMenu'
import {
  CaretCircleDown,
  Envelope,
  HandHeart,
  IdentificationBadge,
  Layout,
  ShoppingBagOpen,
  TextColumns,
} from '@/components/Icon'
import { AnimatePresence, motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import AVATAR from './avatar.webp'

const quickAccessLinks = [
  { href: '/works', label: 'Works', icon: Layout, shortcut: 'W' },
  { href: '/writting', label: 'Writting', icon: TextColumns, shortcut: 'R' },
  { href: '/consulting', label: 'Consulting', icon: HandHeart, shortcut: 'O' },
  { href: '/goodies', label: 'Goodies', icon: ShoppingBagOpen, shortcut: 'G' },
  { href: '/about', label: 'About', icon: IdentificationBadge, shortcut: 'A' },
  { href: '/contact', label: 'Contact', icon: Envelope, shortcut: 'C' },
]

export function QuickAccess() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <motion.div>
      <DropdownMenuRoot onOpenChange={setIsOpen}>
        <DropdownMenuTrigger className="flex items-center p-2">
          <Image
            src={AVATAR}
            width={160}
            height={160}
            alt=""
            className="h-10 w-10 rounded-xl"
          />
          <div className="px-2 text-start">
            <div className="font-bold">Gilson</div>
            <div className="text-xs">
              Quick access <kbd>/</kbd>
            </div>
          </div>
          <motion.div
            variants={{
              hidden: {
                rotate: 0,
              },
              visible: {
                rotate: -180,
              },
            }}
            className="p-2">
            <CaretCircleDown weight="fill" size="1.5rem" />
          </motion.div>
        </DropdownMenuTrigger>
        <AnimatePresence>
          {isOpen && (
            <DropdownMenuPortal forceMount>
              <DropdownMenuContent forceMount className="bg-black text-white">
                <DropdownMenuItem className="grid justify-items-center">
                  <motion.div
                    className="relative grid place-content-center overflow-hidden"
                    initial={{
                      width: 0,
                      height: 0,
                    }}
                    animate={{
                      width: 'var(--radix-navigation-menu-viewport-width)',
                      height: 'var(--radix-navigation-menu-viewport-height)',
                    }}
                    exit={{
                      width: 0,
                      height: 0,
                    }}>
                    <ul className="grid w-[30rem] grid-cols-3 gap-2 p-4">
                      {quickAccessLinks.map(
                        ({ label, href, shortcut, icon: Icon }) => (
                          <li key={href} className="grid">
                            <Link
                              href={href}
                              className="grid justify-items-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 hover:bg-white/10">
                              <Icon size="2rem" />
                              <span>
                                {label} <kbd>{shortcut}</kbd>
                              </span>
                            </Link>
                          </li>
                        ),
                      )}
                    </ul>
                  </motion.div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenuPortal>
          )}
        </AnimatePresence>
      </DropdownMenuRoot>
    </motion.div>
  )
}

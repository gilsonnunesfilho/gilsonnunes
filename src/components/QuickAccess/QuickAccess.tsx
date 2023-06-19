'use client'

import {
  CaretCircleDown,
  Envelope,
  IdentificationCard,
  CursorClick,
  Shapes,
  FileText,
  Users,
  StarFour,
} from '@/components/Icon'
import {
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuRoot,
  NavigationMenuTrigger,
} from '@/components/NavigationMenu'
import { AnimatePresence, motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import AVATAR from './avatar.webp'

const quickAccessLinks = [
  { href: '/works', label: 'Works', icon: CursorClick, shortcut: 'W' },
  { href: '/writting', label: 'Writting', icon: FileText, shortcut: 'r' },
  { href: '/consulting', label: 'Consulting', icon: Users, shortcut: 'o' },
  { href: '/goodies', label: 'Goodies', icon: Shapes, shortcut: 'G' },
  { href: '/about', label: 'About', icon: IdentificationCard, shortcut: 'A' },
  { href: '/contact', label: 'Contact', icon: Envelope, shortcut: 'C' },
]

export function QuickAccess() {
  const [currentOpen, setCurrentOpen] = useState<string | undefined>(undefined)

  function renderLabelWithShortcut(label: string, shortcut: string) {
    const index = label.indexOf(shortcut)
    if (index !== -1) {
      const before = label.slice(0, index)
      const character = label.slice(index, index + 1)
      const after = label.slice(index + 1)
      return (
        <>
          {before}
          <span className="underline">{character}</span>
          {after}
        </>
      )
    }
    return label
  }

  const today = new Date()

  return (
    <NavigationMenuRoot
      asChild
      onValueChange={setCurrentOpen}
      delayDuration={0}>
      <motion.nav className="grid w-full place-content-center">
        <NavigationMenuList className="rounded-3xl bg-black text-white dark:bg-white dark:text-black">
          <NavigationMenuItem
            value="quickAccess"
            className="flex max-lg:flex-col-reverse lg:flex-col">
            <NavigationMenuTrigger className="pointer-events-auto mx-auto flex p-2">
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
                  Quick access <kbd className="sr-only">/</kbd>
                </div>
              </div>
              <motion.div
                animate={{
                  rotate: currentOpen === 'quickAccess' ? -180 : 0,
                }}
                className="p-2">
                <CaretCircleDown
                  weight="fill"
                  className="text-2xl leading-none max-md:rotate-180"
                />
              </motion.div>
            </NavigationMenuTrigger>

            <AnimatePresence>
              {currentOpen === 'quickAccess' && (
                <NavigationMenuContent forceMount>
                  <motion.div
                    className="pointer-events-auto relative grid overflow-hidden"
                    variants={{
                      hidden: { width: 0, height: 0 },
                      visible: {
                        width: 'var(--radix-navigation-menu-viewport-width)',
                        height: 'var(--radix-navigation-menu-viewport-height)',
                      },
                    }}
                    transition={{
                      staggerChildren: 0.05,
                      delayChildren: 0.1,
                    }}
                    initial="hidden"
                    animate="visible"
                    exit="hidden">
                    <ul className="grid w-[min(100vw_-_2.5rem,_25.5rem)] grid-cols-[repeat(auto-fit,_minmax(7.5rem,_1fr))] gap-2 p-4">
                      {quickAccessLinks.map(
                        ({ label, href, shortcut, icon: Icon }) => (
                          <motion.li
                            key={href}
                            className="grid"
                            variants={{
                              hidden: {
                                y: 10,
                                opacity: 0,
                                scale: 0.25,
                              },
                              visible: {
                                y: 0,
                                opacity: 1,
                                scale: 1,
                              },
                            }}>
                            <NavigationMenuLink asChild>
                              <Link
                                href={href}
                                className="grid justify-items-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 hover:bg-white/10 dark:hover:bg-black/10">
                                <Icon className="text-[2rem]" />
                                <div className="lg:hidden">{label}</div>
                                <div
                                  className="max-lg:hidden"
                                  aria-label={label}>
                                  {renderLabelWithShortcut(label, shortcut)}
                                </div>
                              </Link>
                            </NavigationMenuLink>
                          </motion.li>
                        ),
                      )}
                    </ul>
                    <div className="flex items-center justify-center gap-2 pb-3">
                      <StarFour weight="bold" />
                      <span>Available to work</span>
                      <span>•</span>
                      <span>
                        {today.getMonth()} / {today.getFullYear()}
                      </span>
                    </div>
                  </motion.div>
                </NavigationMenuContent>
              )}
            </AnimatePresence>
          </NavigationMenuItem>
        </NavigationMenuList>
      </motion.nav>
    </NavigationMenuRoot>
  )
}

'use client'

import {
  CaretCircleDownIcon,
  EnvelopeIcon,
  IdentificationCardIcon,
  CursorClickIcon,
  ShapesIcon,
  FileTextIcon,
  FlaskIcon,
  UsersIcon,
  StarFourIcon,
} from '@/components/icon'
import {
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuRoot,
  NavigationMenuTrigger,
} from '@/components/navigation-menu'
import { AnimatePresence, motion } from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import { Suspense, useState } from 'react'
import AVATAR from './avatar.jpg'

const quickAccessLinks = [
  { href: '/atelier', label: 'Atelier', icon: FlaskIcon, shortcut: 'A' },
  { href: '/works', label: 'Works', icon: CursorClickIcon, shortcut: 'W' },
  { href: '/writting', label: 'Writting', icon: FileTextIcon, shortcut: 'r' },
  { href: '/consulting', label: 'Consulting', icon: UsersIcon, shortcut: 'o' },
  { href: '/goodies', label: 'Goodies', icon: ShapesIcon, shortcut: 'G' },
  // {
  //   href: '/about',
  //   label: 'About',
  //   icon: IdentificationCardIcon,
  //   shortcut: 'A',
  // },
  { href: '/contact', label: 'Contact', icon: EnvelopeIcon, shortcut: 'C' },
]

function CurrentMonthYear() {
  const today = new Date()

  return (
    <span suppressHydrationWarning>
      {today.getMonth() + 1} / {today.getFullYear()}
    </span>
  )
}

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
                <CaretCircleDownIcon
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
                    <ul className="grid w-[min(100vw-2.5rem,25.5rem)] grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-2 p-4">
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
                                className="grid justify-items-center gap-1 rounded-lg px-3 py-2 whitespace-nowrap hover:bg-white/10 dark:hover:bg-black/10">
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
                      <StarFourIcon weight="bold" />
                      <span>Available to work</span>
                      <span>•</span>
                      <Suspense fallback={<span>- / ----</span>}>
                        <CurrentMonthYear />
                      </Suspense>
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

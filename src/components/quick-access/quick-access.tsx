'use client'

import {
  CaretCircleDownIcon,
  EnvelopeIcon,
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
import { useRouter } from 'next/navigation'
import { Suspense, useEffect, useRef, useState } from 'react'
import AVATAR from './avatar.jpg'

const quickAccessLinks = [
  { href: '/atelier', label: 'Atelier', icon: FlaskIcon, shortcut: 'A' },
  { href: '/works', label: 'Works', icon: CursorClickIcon, shortcut: 'W' },
  { href: '/writing', label: 'Writing', icon: FileTextIcon, shortcut: 'r' },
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

function isEditable(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches('input, textarea, select'))
  )
}

/**
 * The menu also renders inside Atelier sheets, which can stack, so only the
 * one on top answers: not inert, and inside the topmost open modal if any.
 */
function ownsShortcuts(nav: HTMLElement) {
  if (nav.closest('[inert]')) return false
  const modal = Array.from(document.querySelectorAll('[aria-modal="true"]')).at(
    -1,
  )
  return !modal || modal.contains(nav)
}

function CurrentMonthYear() {
  const today = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    year: 'numeric',
  }).format(new Date())

  return <span suppressHydrationWarning>{today}</span>
}

export function QuickAccess() {
  const [currentOpen, setCurrentOpen] = useState('')
  const isOpen = currentOpen === 'quickAccess'
  const navRef = useRef<HTMLElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const router = useRouter()

  // `/` toggles the menu; while it's open, the underlined letter follows a link
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat) return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isEditable(event.target)) return
      if (!navRef.current || !ownsShortcuts(navRef.current)) return

      if (event.key === '/') {
        event.preventDefault()
        if (isOpen) {
          setCurrentOpen('')
        } else {
          setCurrentOpen('quickAccess')
          triggerRef.current?.focus()
        }
        return
      }

      if (!isOpen) return
      const link = quickAccessLinks.find(
        ({ shortcut }) => shortcut.toLowerCase() === event.key.toLowerCase(),
      )
      if (!link) return
      event.preventDefault()
      setCurrentOpen('')
      router.push(link.href)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, router])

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
      value={currentOpen}
      onValueChange={setCurrentOpen}
      delayDuration={0}>
      <motion.nav
        ref={navRef}
        className="@container grid w-[min(100vw-2.5rem,25.5rem)] place-content-center">
        <NavigationMenuList className="bg-label text-background squircle-4xl">
          <NavigationMenuItem
            value="quickAccess"
            className="flex max-lg:flex-col-reverse lg:flex-col">
            <NavigationMenuTrigger
              ref={triggerRef}
              aria-keyshortcuts="/"
              className="pointer-events-auto mx-auto flex p-2">
              <Image
                src={AVATAR}
                width={160}
                height={160}
                alt=""
                className="squircle-2xl h-10 w-10"
              />
              <div className="flex flex-col justify-center px-2 text-start">
                <div className="text-callout font-bold">Gilson</div>
                <div className="text-caption-1">Menu</div>
              </div>
              <motion.div
                animate={{
                  rotate: isOpen ? -180 : 0,
                }}
                className="grid size-10 place-content-center">
                <CaretCircleDownIcon
                  weight="fill"
                  className="text-title-2 leading-none max-md:rotate-180"
                />
              </motion.div>
            </NavigationMenuTrigger>

            <AnimatePresence>
              {isOpen && (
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
                                aria-keyshortcuts={shortcut.toUpperCase()}
                                className="text-caption-1 hover:bg-background/10 squircle-2xl grid justify-items-center gap-1 px-3 py-2 whitespace-nowrap">
                                <Icon className="text-title-1" />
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
                    <div className="text-callout flex items-center justify-center gap-2 pb-3">
                      <StarFourIcon weight="bold" />
                      <span>Available for work</span>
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

'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { usePathname } from 'next/navigation'
import { ReactNode, Suspense } from 'react'
import { NavigationEvents } from './NavigationEvents'

type Props = {
  children: ReactNode
  details: ReactNode
}

export default function Layout({ children, details }: Props) {
  const pathname = usePathname()

  return (
    <>
      <Suspense fallback={null}>
        <NavigationEvents />
      </Suspense>
      {children}
      <AnimatePresence>
        {pathname !== '/test' && (
          <motion.div
            initial={{
              opacity: 0,
            }}
            exit={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            className="fixed inset-0 z-10 bg-neutral-500/80 dark:bg-black/80 "
          />
        )}
      </AnimatePresence>

      {details}
    </>
  )
}

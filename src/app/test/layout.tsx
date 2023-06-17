'use client'

import { ReactNode, Suspense } from 'react'
import { NavigationEvents } from './NavigationEvents'
import { AnimatePresence, motion } from 'framer-motion'
import { usePathname } from 'next/navigation'

export default function Layout({
  children,
  details,
}: {
  children: ReactNode
  details: ReactNode
}) {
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
            className="fixed inset-0 z-10 bg-white/80 dark:bg-black/80 "
          />
        )}
      </AnimatePresence>
      {details}
    </>
  )
}

'use client'

import { usePathname, useRouter } from 'next/navigation'
import { ReactNode, Suspense } from 'react'
import { NavigationEvents } from './NavigationEvents'
import * as Dialog from '@radix-ui/react-dialog'

type Props = {
  children: ReactNode
  details: ReactNode
}

export default function Layout({ children, details }: Props) {
  const pathname = usePathname()
  const router = useRouter()

  function handleOpenChange() {
    if (pathname !== '/test') {
      router.push('/test', {
        forceOptimisticNavigation: true,
      })
    }
  }

  return (
    <>
      <Dialog.Root onOpenChange={handleOpenChange}>
        <Suspense fallback={null}>
          <NavigationEvents />
        </Suspense>
        {children}
        {details}
      </Dialog.Root>
    </>
  )
}

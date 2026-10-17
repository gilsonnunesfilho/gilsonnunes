'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { NavigationEvents } from '@/components/navigation-events'
import { ReactNode, Suspense } from 'react'
import { usePathname, useRouter } from 'next/navigation'

type Props = {
  children: ReactNode
}

export function DialogWrapper({ children }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const client = pathname.replace('/works/', '')

  function handleOpenChange() {
    if (pathname !== '/') {
      router.back()
    }
  }
  return (
    <Dialog.Root
      key={client}
      open={pathname !== '/'}
      onOpenChange={handleOpenChange}>
      <Suspense fallback={null}>
        <NavigationEvents />
      </Suspense>
      {children}
    </Dialog.Root>
  )
}

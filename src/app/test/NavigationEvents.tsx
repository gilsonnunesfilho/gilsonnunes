'use client'

import { restoreScrollPosition } from '@/utils/scrollMemory'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'

export function NavigationEvents() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    restoreScrollPosition()
  }, [pathname, searchParams])

  return null
}

'use client'

import {
  clearScrollPosition,
  rememberScrollPosition,
  restoreScrollPosition,
} from '@/utils/scroll-memory'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'

export function NavigationEvents() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    restoreScrollPosition()
    if (pathname === '/') {
      clearScrollPosition()
    } else {
      rememberScrollPosition()
    }

    return () => {}
  }, [pathname, searchParams])

  return null
}

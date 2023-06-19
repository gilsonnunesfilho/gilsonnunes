'use client'

import {
  rememberScrollPosition,
  restoreScrollPosition,
} from '@/utils/scrollMemory'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'

export function NavigationEvents() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    if (pathname === '/') {
      restoreScrollPosition()
    } else {
      rememberScrollPosition()
    }
    return () => {}
  }, [pathname, searchParams])

  return null
}

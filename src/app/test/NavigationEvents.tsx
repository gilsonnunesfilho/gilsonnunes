'use client'

import {
  restoreScrollPosition,
  getScrollPosition,
  rememberScrollPosition,
} from '@/utils/scrollMemory'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'

export function NavigationEvents() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    if (pathname === '/test') {
      restoreScrollPosition()
      console.log('restore?', getScrollPosition())
    } else {
      rememberScrollPosition()
    }
    return () => {}
  }, [pathname, searchParams])

  return null
}

'use client'

import { useEffect } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import {
  hasSameScrollPosition,
  restoreScrollPosition,
} from '@/utils/scrollMemory'

export function NavigationEvents() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    if (!hasSameScrollPosition()) {
      restoreScrollPosition()
    }
    const url = `${pathname}?${searchParams}`
  }, [pathname, searchParams])

  return null
}

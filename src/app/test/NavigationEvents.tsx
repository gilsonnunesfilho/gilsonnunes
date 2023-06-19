'use client'

import {
  clearScrollPosition,
  getScrollPosition,
  hasSameScrollPosition,
  restoreScrollPosition,
  rememberScrollPosition,
} from '@/utils/scrollMemory'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'

export function NavigationEvents() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    // rememberScrollPosition()
    console.log('initial position: ', getScrollPosition())
    if (pathname === '/test') {
      restoreScrollPosition()
      console.log('test position: ', getScrollPosition())
    } else {
      restoreScrollPosition()
      console.log('modal position: ', getScrollPosition())
    }
    return () => {
      // clearScrollPosition()
      // console.log('cleared')
    }
  }, [pathname, searchParams])

  useEffect(() => {
    const { scrollX, scrollY } = window
    console.log('window position: ', { scrollX, scrollY })
  }, [pathname, searchParams])

  return null
}

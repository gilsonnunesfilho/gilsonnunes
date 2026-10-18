import { FloatingQuickAccess } from '@/components/floating-quick-access'
import { ReactNode } from 'react'

type Props = {
  children: ReactNode
}

/** Every page with the quick access; the bottom padding keeps content clear of it */
export default function SiteLayout({ children }: Props) {
  return (
    <>
      <main className="pb-48">{children}</main>

      <FloatingQuickAccess />
    </>
  )
}

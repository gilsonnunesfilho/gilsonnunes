import { ReactNode, Suspense } from 'react'
import { NavigationEvents } from './NavigationEvents'

export default function Layout({
  children,
  details,
}: {
  children: ReactNode
  details: ReactNode
}) {
  return (
    <>
      <Suspense fallback={null}>
        <NavigationEvents />
      </Suspense>
      {children}
      {details}
    </>
  )
}

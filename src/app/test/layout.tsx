import { ReactNode } from 'react'

export default function Layout({
  children,
  details,
}: {
  children: ReactNode
  details: ReactNode
}) {
  return (
    <>
      {children}
      {details}
    </>
  )
}

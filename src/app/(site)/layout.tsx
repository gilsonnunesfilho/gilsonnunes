import { ReactNode } from 'react'

type Props = {
  children: ReactNode
}

export default function SiteLayout({ children }: Props) {
  return <main>{children}</main>
}

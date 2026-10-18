import Link from 'next/link'
import { ReactNode } from 'react'

type Props = {
  title: string
  /** Intro copy under the title */
  children?: ReactNode
}

/** Title block for the pages under home, with a way back to it */
export function PageHeader({ title, children }: Props) {
  return (
    <header className="mx-auto max-w-[36rem] px-4 pt-24 pb-16 md:pt-40">
      <Link
        href="/"
        className="text-label-secondary hover:text-label transition-colors">
        Gilson Nunes
      </Link>
      <h1 className="text-large-title font-medium">{title}</h1>
      {children && (
        <div className="text-label-secondary mt-6 space-y-5 leading-relaxed text-pretty">
          {children}
        </div>
      )}
    </header>
  )
}

import { ArrowUpRightIcon } from '@/components/icon'
import { ReactNode } from 'react'

/** Underlined link in running text, for internal links too */
export const textLinkClassName =
  'text-label decoration-separator underline underline-offset-4 transition-colors hover:decoration-current'

type Props = {
  href: string
  children: ReactNode
}

/** Text link with an arrow; anything but `mailto:` opens in a new tab */
export function ExternalLink({ href, children }: Props) {
  const isMail = href.startsWith('mailto:')

  return (
    <a
      href={href}
      className={textLinkClassName}
      {...(!isMail && { target: '_blank', rel: 'noopener noreferrer' })}>
      {children}
      <ArrowUpRightIcon
        aria-hidden
        weight="bold"
        className="ml-0.5 inline align-baseline text-[length:1cap]"
      />
      {!isMail && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  )
}

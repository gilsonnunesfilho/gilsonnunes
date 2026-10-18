import { ExternalLink, textLinkClassName } from '@/components/ui/external-link'
import { InlineTooltip } from '@/components/ui/inline-tooltip'
import Link from 'next/link'

export default function Page() {
  return (
    <div className="mx-auto max-w-xl px-4 pt-24 md:pt-40">
      <h1 className="text-title-3 font-semibold">Gilson Nunes</h1>
      <p className="text-label-secondary text-subhead">Design Engineer</p>
      <div className="text-label-secondary text-body mt-10 space-y-5 text-pretty">
        <p>
          I work where interaction design meets frontend engineering. For over a
          decade, I&rsquo;ve led the teams behind{' '}
          <InlineTooltip content="Previously at Ford, Volkswagen, HP, Huawei, and a few I can’t name">
            global products
          </InlineTooltip>
          .
        </p>
        <p>
          I care about how an interface looks, feels, and behaves, from the
          design system down to the code that ships.
        </p>
        <p>
          My current work and experiments live in the{' '}
          <Link href="/atelier" className={textLinkClassName}>
            Atelier
          </Link>
          .
        </p>
        <p>
          Say hi on <ExternalLink href="https://x.com/gbnfilho">X</ExternalLink>{' '}
          or at{' '}
          <ExternalLink href="mailto:hi@gilsonnunes.com">
            hi@gilsonnunes.com
          </ExternalLink>
          .
        </p>
      </div>
    </div>
  )
}

import { Atelier } from '@/components/atelier/atelier'
import { ExternalLink } from '@/components/ui/external-link'
import { InlineTooltip } from '@/components/ui/inline-tooltip'

export default function Page() {
  return (
    <>
      <div className="mx-auto max-w-xl px-4 pt-24 md:pt-40">
        {/* Word by word, so each word keeps its own kerning */}
        <h1 className="text-title-3 font-semibold">
          <span className="enter-text inline-block">Gilson</span>{' '}
          <span className="enter-text inline-block [--enter-delay:60ms]">
            Nunes
          </span>
        </h1>
        <p className="text-label-secondary text-subhead enter-text [--enter-delay:140ms]">
          Design Engineer
        </p>
        <div className="text-label-secondary text-body mt-10 space-y-5 text-pretty">
          <p className="enter-text [--enter-delay:240ms]">
            I work where interaction design meets frontend engineering. For over
            a decade, I&rsquo;ve led the teams behind{' '}
            <InlineTooltip content="Previously at Ford, Volkswagen, HP, Huawei, and a few I can’t name">
              global products
            </InlineTooltip>
            .
          </p>
          <p className="enter-text [--enter-delay:300ms]">
            I care about how an interface looks, feels, and behaves, from the
            design system down to the code that ships.
          </p>
          <p className="enter-text [--enter-delay:360ms]">
            Say hi on{' '}
            <ExternalLink href="https://x.com/gbnfilho">X</ExternalLink> or at{' '}
            <ExternalLink href="mailto:gilsinho.nunes@gmail.com">
              gilsinho.nunes@gmail.com
            </ExternalLink>
            .
          </p>
        </div>
      </div>
      <div className="mx-auto mt-24 max-w-5xl px-4 pb-24 md:pb-40">
        <Atelier />
      </div>
    </>
  )
}

import { PageHeader } from '@/components/page-header'
import { ExternalLink } from '@/components/ui/external-link'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Gilson Nunes, Design Engineer, about roles and collaborations.',
}

const channels = [
  {
    label: 'Email',
    href: 'mailto:hi@gilsonnunes.com',
    handle: 'hi@gilsonnunes.com',
  },
  { label: 'X', href: 'https://x.com/gbnfilho', handle: '@gbnfilho' },
  {
    label: 'GitHub',
    href: 'https://github.com/gilsonnunesfilho',
    handle: 'gilsonnunesfilho',
  },
]

export default function Page() {
  return (
    <PageHeader title="Contact">
      <p>
        I&rsquo;m a Design Engineer, open to talking about new roles and
        collaborations. Email is the quickest way to reach me.
      </p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        {channels.map(({ label, href, handle }) => (
          <div key={href} className="col-span-2 grid grid-cols-subgrid">
            <dt>{label}</dt>
            <dd>
              <ExternalLink href={href}>{handle}</ExternalLink>
            </dd>
          </div>
        ))}
      </dl>
    </PageHeader>
  )
}
